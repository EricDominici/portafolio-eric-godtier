import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('06 — Prueba Binaria #7: WCAG 2.2 AA, APCA, Reflow 320px y Zoom 200%', () => {
  test('0 violaciones críticas/serias en axe-core en / y /obras', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium' &&
        testInfo.project.name !== 'mobile-390',
      'Audita desktop y mobile',
    );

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
