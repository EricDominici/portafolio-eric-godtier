import { test, expect } from '@playwright/test';

test.describe('01 — Prueba Binaria #1: Cero 3D en móvil (< 768px)', () => {
  test('descarga 0 bytes del chunk 3D y renderiza MobileMiradorCanvas', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile-390' &&
        testInfo.project.name !== 'linkedin-390x680',
      'Solo aplica a viewports móviles < 768px',
    );

    const downloadedJsBodies: string[] = [];
    page.on('response', async (resp) => {
      const url = resp.url();
      if (url.includes('/_next/static/chunks/') && url.endsWith('.js')) {
        try {
          downloadedJsBodies.push(await resp.text());
        } catch {
          // Ignorar respuestas abortadas
        }
      }
    });

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="mobile-canvas"]');
    await expect(
      page.locator('canvas[data-mobile-mirador="canvas2d"]'),
    ).toBeVisible();

    const threeHits = downloadedJsBodies.filter(
      (body) =>
        body.includes('WebGLRenderer') ||
        body.includes('AgXToneMapping') ||
        body.includes('RoundedBoxGeometry'),
    );
    expect(threeHits.length, '0 bytes del chunk 3D en < 768px').toBe(0);
  });
});
