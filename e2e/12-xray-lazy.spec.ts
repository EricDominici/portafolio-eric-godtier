import { test, expect } from '@playwright/test';

test.describe('12 — Panel </> X-Ray Lazy (0 KB antes de abrir, métricas reales al abrir)', () => {
  test('no descarga XRayPanel en carga inicial y muestra métricas reales al abrir', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a desktop-chromium',
    );

    const initialJsBodies: string[] = [];
    let trackingInitial = true;
    page.on('response', async (resp) => {
      if (
        trackingInitial &&
        resp.url().includes('/_next/static/chunks/') &&
        resp.url().endsWith('.js')
      ) {
        try {
          initialJsBodies.push(await resp.text());
        } catch {
          // Ignorar
        }
      }
    });

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="webgl2"]', {
      timeout: 20_000,
    });
    trackingInitial = false;

    const xrayBefore = initialJsBodies.filter(
      (body) => body.includes('ADR-01:') || body.includes('startLiveTelemetry'),
    );
    expect(xrayBefore.length, '0 KB de XRayPanel en carga inicial').toBe(0);

    // Abrir </> X-Ray desde botón visible en header
    await page.getByRole('button', { name: /X-Ray/i }).click();
    const panel = page.locator('[data-xray-panel="open"]');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('webgl2');
    await expect(panel).toContainText('Web Vitals v5');
    await expect(panel).toContainText('ADR-01');
  });
});
