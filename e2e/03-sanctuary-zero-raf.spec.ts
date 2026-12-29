import { test, expect } from '@playwright/test';

test.describe('03 — Prueba Binaria #3: Santuario en 0 rAF + Hard Reload sin 404', () => {
  test('congela rAF en 0 al abrir @sanctuary y responde 200 OK en hard reload', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a Desktop Chromium WebGL2',
    );

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="webgl2"]', {
      timeout: 20_000,
    });

    // Abrir obra en @sanctuary
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();

    // Verificar 0 rAF durante 550ms con Santuario abierto
    await page.evaluate(() => window.__continuum?.resetRafCounter());
    await page.waitForTimeout(550);
    const stats = await page.evaluate(() => window.__continuum?.getStats());
    expect(stats?.paused).toBe(true);
    expect(stats?.rafFrames).toBe(0);

    // Hard reload sobre ruta canónica -> 200 OK (cero 404)
    const reloadResp = await page.reload();
    expect(reloadResp?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();

    // Hard load de lente e intento pending (404 esperado)
    const lensResp = await page.goto('/influencias/monet');
    expect(lensResp?.status()).toBe(200);
    const pendingResp = await page.request.get('/obras/daily-intel');
    expect(pendingResp.status()).toBe(404);
  });
});
