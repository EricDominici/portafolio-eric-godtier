import { test, expect } from '@playwright/test';

test.describe('07 — Reduced Motion: Tier 0 inmediato y sin rampa fotópica 750ms', () => {
  test('cae a Tier 0 (0 bytes 3D sin race condition) y desactiva transición 750ms en .folio-ramp', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'reduced-motion',
      'Solo aplica a proyecto reduced-motion',
    );

    const pendingReads: Array<Promise<string>> = [];
    page.on('response', (resp) => {
      if (resp.url().includes('/_next/static/chunks/') && resp.url().endsWith('.js')) {
        pendingReads.push(resp.text().catch(() => ''));
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-engine-mode="mobile-canvas"]');

    const downloadedJsBodies = await Promise.all(pendingReads);
    const threeHits = downloadedJsBodies.filter(
      (body) =>
        body.includes('WebGLRenderer') ||
        body.includes('AgXToneMapping') ||
        body.includes('RoundedBoxGeometry'),
    );
    expect(threeHits.length).toBe(0);

    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();
    const duration = await dialog.evaluate(
      (el) => window.getComputedStyle(el).transitionDuration,
    );
    expect(duration).toBe('0s');
  });
});
