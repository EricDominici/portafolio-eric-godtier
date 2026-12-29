import path from 'node:path';
import { test, expect } from '@playwright/test';

const ARTIFACT_DIR =
  '/Users/intellisys/.gemini/antigravity/brain/e330181f-6e05-43d4-94b0-6d707ea4eca8';

test.describe('01 — Prueba Binaria #1: Cero 3D en móvil (< 768px, WebKit iPhone 14 + LinkedIn)', () => {
  test('descarga 0 bytes del chunk 3D y renderiza MobileMiradorCanvas sin colisión de Dock', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'iphone-14-webkit' &&
        testInfo.project.name !== 'linkedin-390x680',
      'Solo aplica a viewports móviles < 768px (WebKit iPhone 14 y LinkedIn 390x680)',
    );

    // Sin race condition: esperamos todas las promesas de lectura de chunks JS
    const pendingReads: Array<Promise<string>> = [];
    page.on('response', (resp) => {
      const url = resp.url();
      if (url.includes('/_next/static/chunks/') && url.endsWith('.js')) {
        pendingReads.push(resp.text().catch(() => ''));
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-engine-mode="mobile-canvas"]');
    await expect(
      page.locator('[data-mobile-mirador="canvas2d"]'),
    ).toBeVisible();

    const downloadedJsBodies = await Promise.all(pendingReads);
    const threeHits = downloadedJsBodies.filter(
      (body) =>
        body.includes('WebGLRenderer') ||
        body.includes('AgXToneMapping') ||
        body.includes('RoundedBoxGeometry'),
    );
    expect(threeHits.length, '0 bytes del chunk 3D en < 768px').toBe(0);

    // Aserción geométrica anti-colisión: MobileDock NO intersecta con CTA principal
    const ctaBox = await page.locator('[data-primary-cta="true"]').boundingBox();
    const dockBox = await page.locator('[data-mobile-dock="true"]').boundingBox();
    expect(ctaBox).toBeTruthy();
    expect(dockBox).toBeTruthy();
    if (ctaBox && dockBox) {
      expect(
        ctaBox.y + ctaBox.height,
        'CTA "VER OBRAS DE IMPACTO" debe quedar libre sobre MobileDock',
      ).toBeLessThanOrEqual(dockBox.y - 4);
    }

    if (testInfo.project.name === 'iphone-14-webkit') {
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'final_mobile_hero_390x844.png'),
      });
      await page.evaluate(() => window.scrollTo(0, 720));
      await page.waitForTimeout(300);
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'final_mobile_scroll_390x844.png'),
      });
    }
  });
});
