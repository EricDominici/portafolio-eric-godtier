import { test, expect } from '@playwright/test';

test.describe('04 — Prueba Binaria #5a: Cero Fugas GPU + CDP DOM Listeners (30 ciclos)', () => {
  test('30 ciclos de navegación mantienen delta 0 en renderer.info.memory y < 5% DOM listeners', async ({
    page,
    context,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a Desktop Chromium WebGL2 con CDP',
    );

    test.setTimeout(180_000);

    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="layered-kv01"]', {
      timeout: 15_000,
    });

    const getListenersCount = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      const { metrics } = await cdp.send('Performance.getMetrics');
      return metrics.find((m) => m.name === 'JSEventListeners')?.value ?? 0;
    };

    const baseline = await page.evaluate(() => window.__continuum?.getStats());
    expect(baseline).toBeTruthy();

    const cardLink = page.getByRole('link', { name: /CitizenAudit/i }).first();
    await cardLink.scrollIntoViewIfNeeded();

    // Warmup 2 ciclos antes de medir listeners base
    for (let i = 0; i < 2; i += 1) {
      await cardLink.click();
      await expect(page.getByRole('dialog', { name: /CitizenAudit/i })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: /CitizenAudit/i })).toBeHidden();
    }
    const listenersBefore = await getListenersCount();

    // 30 ciclos completos de apertura/cierre de @sanctuary
    for (let i = 0; i < 30; i += 1) {
      await cardLink.click();
      await expect(page.getByRole('dialog', { name: /CitizenAudit/i })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: /CitizenAudit/i })).toBeHidden();
    }

    const listenersAfter = await getListenersCount();
    const after = await page.evaluate(() => window.__continuum?.getStats());

    expect(after?.geometries).toBe(baseline?.geometries);
    expect(after?.textures).toBe(baseline?.textures);
    expect(after?.drawCalls).toBeLessThanOrEqual(10);

    if (listenersBefore > 0) {
      const growthRatio = (listenersAfter - listenersBefore) / listenersBefore;
      expect(
        growthRatio,
        `Crecimiento de JSEventListeners (${listenersBefore} -> ${listenersAfter}) debe ser < 5%`,
      ).toBeLessThan(0.05);
    }
  });
});
