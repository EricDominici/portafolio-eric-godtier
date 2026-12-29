import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('F1 — Tier 0 DOM-First, Parallel Routes y Accesibilidad', () => {
  test('renderiza El Mirador, intercepta @sanctuary, pausa motor y sobrevive hard reload sin 404', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Eric Dominici' }),
    ).toBeVisible();

    const engineHost = page.locator('[data-engine-host="persistent"]');
    await expect(engineHost).toHaveAttribute('data-engine-paused', 'false');

    // Soft navigation hacia una obra bandera -> debe abrir @sanctuary
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();
    await expect(engineHost).toHaveAttribute('data-engine-paused', 'true');

    // Toggle Dark Editorial <-> Modo Papel dentro del Santuario
    const paperBtn = dialog.getByRole('button', { name: /Modo Papel/i });
    await paperBtn.click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-reading-mode',
      'paper',
    );
    await dialog.getByRole('button', { name: /Dark Editorial/i }).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-reading-mode',
      'dark',
    );

    // Hard reload sobre ruta canónica -> 200 OK, cero 404
    const reloadResp = await page.reload();
    expect(reloadResp?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();

    // Verificar hard load de /obras y /influencias/monet
    const dossierResp = await page.goto('/obras');
    expect(dossierResp?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Dossier Ejecutivo' }),
    ).toBeVisible();

    const lensResp = await page.goto('/influencias/monet');
    expect(lensResp?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Claude Monet' }),
    ).toBeVisible();

    // Verificar cero errores de consola en todo el flujo válido
    expect(consoleErrors).toEqual([]);

    // Entradas pending NO deben existir como páginas verificadas (404 esperado)
    const pendingResp = await page.request.get('/obras/daily-intel');
    expect(pendingResp.status()).toBe(404);
  });

  test('auditoría @axe-core/playwright sin violaciones críticas ni serias en / y /obras', async ({
    page,
  }) => {
    for (const route of ['/', '/obras']) {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(severe, `Violaciones en ${route}`).toEqual([]);
    }
  });
});
