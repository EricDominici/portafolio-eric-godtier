import { test, expect } from '@playwright/test';

test.describe('03 — Prueba Binaria #3: Santuario en 0 rAF + Hard Reload sin 404 (obras, escritos, influencias)', () => {
  test('congela rAF en 0 al abrir @sanctuary, cierra modal al navegar a /obras y responde 200 OK en hard reload', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium' &&
        testInfo.project.name !== 'desktop-webkit' &&
        testInfo.project.name !== 'desktop-firefox',
      'Corre en Desktop Chromium, WebKit y Firefox',
    );

    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Eric Dominici' }),
    ).toBeVisible();

    // Verificar que "Contacto" en header NO está recortado fuera del viewport
    const contactNav = page
      .locator('[data-site-header="true"]')
      .getByRole('link', { name: 'Contacto' });
    const navBox = await contactNav.boundingBox();
    const vp = page.viewportSize();
    expect(navBox && vp).toBeTruthy();
    if (navBox && vp) {
      expect(navBox.x + navBox.width).toBeLessThanOrEqual(vp.width - 8);
    }

    // Abrir obra en @sanctuary
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();

    if (testInfo.project.name === 'desktop-chromium') {
      await page.evaluate(() => window.__continuum?.resetRafCounter());
      await page.waitForTimeout(550);
      const stats = await page.evaluate(() => window.__continuum?.getStats());
      expect(stats?.paused).toBe(true);
      expect(stats?.rafFrames).toBe(0);
    }

    // Hard reload sobre /obras/citizenaudit -> 200 OK
    const reloadResp = await page.reload();
    expect(reloadResp?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();

    // Hard reload sobre /escritos/[slug] -> 200 OK (obligatorio en SSOT)
    const essayResp = await page.goto('/escritos/lo-inagotable-y-quien-indaga');
    expect(essayResp?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Hard load de /influencias/monet -> 200 OK; pending -> 404
    const lensResp = await page.goto('/influencias/monet');
    expect(lensResp?.status()).toBe(200);
    const pendingResp = await page.request.get('/obras/daily-intel');
    expect(pendingResp.status()).toBe(404);
  });
});
