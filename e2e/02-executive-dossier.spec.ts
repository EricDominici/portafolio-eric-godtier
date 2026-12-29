import { test, expect } from '@playwright/test';

test.describe('02 — Prueba Binaria #2: Dossier Ejecutivo < 35s y <= 3 taps (LinkedIn 390x680)', () => {
  test('llega desde / a obra verificada y contacto directo en <= 3 taps y < 35s sin colisión de Dock', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'linkedin-390x680',
      'Solo aplica a WebView LinkedIn 390x680',
    );

    const started = Date.now();
    await page.goto('/');

    // Verificar antes de clicar que el CTA es visible sin estar tapado por MobileDock
    const cta = page.locator('[data-primary-cta="true"]');
    const dock = page.locator('[data-mobile-dock="true"]');
    const ctaBox = await cta.boundingBox();
    const dockBox = await dock.boundingBox();
    expect(ctaBox && dockBox).toBeTruthy();
    if (ctaBox && dockBox) {
      expect(ctaBox.y + ctaBox.height).toBeLessThanOrEqual(dockBox.y - 2);
    }

    // Tap 1: Ver Obras de Impacto -> /obras
    await cta.click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Dossier Ejecutivo' }),
    ).toBeVisible();

    // Tap 2: Abrir CitizenAudit
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();

    // Tap 3 disponible: enlace directo de contacto visible (Email)
    const emailLink = page.getByRole('link', { name: /Email directo/i }).first();
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', /^mailto:/);

    const elapsedMs = Date.now() - started;
    expect(elapsedMs).toBeLessThan(35_000);
  });
});
