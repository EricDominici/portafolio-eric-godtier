import { test, expect } from '@playwright/test';

test.describe('12 — Panel </> X-Ray Lazy (0 KB antes de abrir, métricas reales Web Vitals v6 al abrir)', () => {
  test('no descarga XRayPanel en carga inicial y muestra métricas reales al abrir', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a desktop-chromium',
    );

    const pendingInitial: Array<Promise<string>> = [];
    let trackingInitial = true;
    page.on('response', (resp) => {
      if (
        trackingInitial &&
        resp.url().includes('/_next/static/chunks/') &&
        resp.url().endsWith('.js')
      ) {
        pendingInitial.push(resp.text().catch(() => ''));
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-engine-mode="layered-kv01"]', {
      timeout: 15_000,
    });
    trackingInitial = false;

    const initialJsBodies = await Promise.all(pendingInitial);
    const xrayBefore = initialJsBodies.filter(
      (body) => body.includes('ADR-01:') || body.includes('startLiveTelemetry'),
    );
    expect(xrayBefore.length, '0 KB de XRayPanel en carga inicial').toBe(0);

    await page.getByRole('button', { name: /X-Ray/i }).click();
    const panel = page.locator('[data-xray-panel="open"]');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('layered-kv01');
    await expect(panel).toContainText('Web Vitals v6');
    await expect(panel).toContainText('ADR-01');
  });
});
