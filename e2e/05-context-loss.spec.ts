import { test, expect } from '@playwright/test';

test.describe('05 — Prueba Binaria #5b: Resiliencia ante WEBGL_lose_context', () => {
  test('degrada limpiamente a Tier 0 sin pantalla blanca ni errores no capturados', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a Desktop Chromium WebGL2',
    );

    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="layered-kv01"]', {
      timeout: 15_000,
    });

    const triggered = await page.evaluate(
      () => window.__continuum?.simulateContextLoss() ?? false,
    );
    expect(triggered).toBe(true);

    // Debe degradar a MobileMiradorCanvas (Tier 0) y mantener la UI viva
    await page.waitForSelector('[data-engine-mode="mobile-canvas"]', {
      timeout: 10_000,
    });
    await expect(
      page.getByRole('heading', { level: 1, name: 'Eric Dominici' }),
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
