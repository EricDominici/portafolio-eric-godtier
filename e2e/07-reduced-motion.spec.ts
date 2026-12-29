import { test, expect } from '@playwright/test';

test.describe('07 — Reduced Motion: Tier 0 inmediato y sin rampa fotópica 750ms', () => {
  test('cae a Tier 0 (0 bytes 3D) y desactiva transición 750ms en .folio-ramp', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'reduced-motion',
      'Solo aplica a proyecto reduced-motion',
    );

    const downloadedJsBodies: string[] = [];
    page.on('response', async (resp) => {
      if (resp.url().includes('/_next/static/chunks/') && resp.url().endsWith('.js')) {
        try {
          downloadedJsBodies.push(await resp.text());
        } catch {
          // Ignorar
        }
      }
    });

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="mobile-canvas"]');
    const threeHits = downloadedJsBodies.filter(
      (body) =>
        body.includes('WebGLRenderer') || body.includes('AgXToneMapping'),
    );
    expect(threeHits.length).toBe(0);

    // Abrir Santuario y verificar que transition-duration es 0s
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();
    const duration = await dialog.evaluate(
      (el) => window.getComputedStyle(el).transitionDuration,
    );
    expect(duration).toBe('0s');
  });
});
