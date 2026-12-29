import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ARTIFACT_DIR =
  '/Users/intellisys/.gemini/antigravity/brain/e330181f-6e05-43d4-94b0-6d707ea4eca8';

async function expectZeroSevereAxe(
  page: import('@playwright/test').Page,
  label: string,
) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const severe = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(severe, `Violaciones axe críticas/serias en ${label}`).toEqual([]);
}

test.describe('06 — Prueba Binaria #7: WCAG 2.2 AA, APCA, Modo Papel, Modales, 0 botones vacíos y Reflow', () => {
  test('audita axe en todas las rutas, @sanctuary Dark + Modo Papel, cmdk, X-Ray, Dock y 0 botones vacíos', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium' &&
        testInfo.project.name !== 'iphone-14-webkit',
      'Audita Desktop Chromium e iPhone 14 WebKit',
    );
    test.setTimeout(120_000);

    // 1. Rutas canónicas SSR
    for (const route of [
      '/',
      '/obras',
      '/obras/citizenaudit',
      '/escritos/lo-inagotable-y-quien-indaga',
    ]) {
      await page.goto(route);
      await expectZeroSevereAxe(page, route);
    }

    // 2. Verificar 0 botones vacíos sin nombre accesible en /
    await page.goto('/');
    const emptyButtons = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons
        .filter((btn) => {
          const text = (btn.textContent ?? '').trim();
          const aria = (btn.getAttribute('aria-label') ?? '').trim();
          const labelledBy = (btn.getAttribute('aria-labelledby') ?? '').trim();
          return text.length === 0 && aria.length === 0 && labelledBy.length === 0;
        })
        .map((b) => b.outerHTML.slice(0, 120));
    });
    expect(emptyButtons, '0 botones vacíos sin nombre accesible').toEqual([]);

    if (testInfo.project.name === 'desktop-chromium') {
      // 3. @sanctuary en Dark Editorial + Modo Papel + captura visual
      await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
      const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
      await expect(dialog).toBeVisible();
      await expectZeroSevereAxe(page, '@sanctuary Dark Editorial');

      await dialog.getByRole('button', { name: 'Modo Papel' }).click();
      // Esperar a que la rampa fotópica de 750ms termine de asentar el fondo claro (#EDE6DA / lab(91.6% ...) / oklch(0.927...))
      await expect
        .poll(
          async () => {
            const bg = await dialog.evaluate(
              (el) => window.getComputedStyle(el).backgroundColor,
            );
            const nums = bg.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0];
            const first = nums[0] ?? 0;
            if (bg.startsWith('lab(')) return first > 90;
            if (bg.startsWith('oklch(') || bg.startsWith('oklab(')) return first > 0.91;
            return first > 230;
          },
          { timeout: 5_000 },
        )
        .toBe(true);
      await expectZeroSevereAxe(page, '@sanctuary Modo Papel');
      // Verificar aislamiento estricto: data-reading-mode="paper" SOLO en el folio del santuario, nunca en <html> ni afectando "/"
      const isolation = await page.evaluate(() => {
        const htmlAttr = document.documentElement.dataset.readingMode ?? null;
        const dialogAttr =
          document
            .querySelector('[role="dialog"]')
            ?.getAttribute('data-reading-mode') ?? null;
        const homeH1 = document.querySelector('#app-shell h1');
        const homeH1Color = homeH1
          ? window.getComputedStyle(homeH1).color
          : '';
        return { htmlAttr, dialogAttr, homeH1Color };
      });
      expect(isolation.htmlAttr).toBeNull();
      expect(isolation.dialogAttr).toBe('paper');
      // #EDE6DA (tinta clara en Dark Editorial) debe seguir siendo clara en "/" detrás del scrim
      const homeNums = isolation.homeH1Color.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0];
      const homeFirst = homeNums[0] ?? 0;
      const isHomeStillLight = isolation.homeH1Color.startsWith('lab(')
        ? homeFirst > 85
        : isolation.homeH1Color.startsWith('oklch(') ||
            isolation.homeH1Color.startsWith('oklab(')
          ? homeFirst > 0.85
          : homeFirst > 210;
      expect(
        isHomeStillLight,
        `El texto de "/" se oscureció con Modo Papel abierto: ${isolation.homeH1Color}`,
      ).toBe(true);

      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'final_sanctuary_paper_mode.png'),
      });

      // Cerrar Santuario y comprobar que "/" NO heredó tinta oscura sobre fondo oscuro
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expectZeroSevereAxe(page, '/ tras cerrar Modo Papel');

      // 4. CommandPalette abierto
      await page.getByRole('button', { name: /Buscar/i }).click();
      await expect(
        page.getByRole('dialog', { name: /Buscador rápido/i }),
      ).toBeVisible();
      await expectZeroSevereAxe(page, 'CommandPalette');
      await page.keyboard.press('Escape');

      // 5. XRayPanel abierto
      await page.getByRole('button', { name: /X-Ray/i }).click();
      await expect(page.locator('[data-xray-panel="open"]')).toBeVisible();
      await expectZeroSevereAxe(page, 'XRayPanel');
      await page.keyboard.press('Escape');
    }

    if (testInfo.project.name === 'iphone-14-webkit') {
      // MobileDock Contacto Dialog
      await page
        .getByRole('navigation', { name: /Navegación rápida móvil/i })
        .getByRole('button', { name: 'Contacto' })
        .click();
      await expect(
        page.getByRole('heading', { name: 'Contacto Directo' }),
      ).toBeVisible();
      await expectZeroSevereAxe(page, 'MobileDock Contacto Dialog');
    }
  });

  test('reflow limpio sin overflow horizontal en 320x568 y zoom 200%', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'reflow-320x568' &&
        testInfo.project.name !== 'zoom-200',
      'Solo aplica a reflow-320x568 y zoom-200',
    );

    await page.goto('/');
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Eric Dominici' }),
    ).toBeVisible();
  });
});
