import { test, expect } from '@playwright/test';

test.describe('04 — Prueba Binaria #5a: Cero Fugas de Memoria GPU (30 ciclos)', () => {
  test('30 ciclos de navegación mantienen delta 0 en renderer.info.memory', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a Desktop Chromium WebGL2',
    );

    test.setTimeout(150_000);

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="webgl2"]', {
      timeout: 20_000,
    });

    const baseline = await page.evaluate(() => window.__continuum?.getStats());
    expect(baseline).toBeTruthy();

    const cardLink = page.getByRole('link', { name: /CitizenAudit/i }).first();
    await cardLink.scrollIntoViewIfNeeded();

    // 30 ciclos de apertura/cierre de @sanctuary sin desmontar EngineHost
    for (let i = 0; i < 30; i += 1) {
      await cardLink.click();
      await expect(
        page.getByRole('dialog', { name: /CitizenAudit/i }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(
        page.getByRole('dialog', { name: /CitizenAudit/i }),
      ).toBeHidden();
    }

    const after = await page.evaluate(() => window.__continuum?.getStats());
    expect(after?.geometries).toBe(baseline?.geometries);
    expect(after?.textures).toBe(baseline?.textures);
    expect(after?.drawCalls).toBeLessThanOrEqual(10);
  });
});
