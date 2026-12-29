import { test, expect } from '@playwright/test';

test.describe('02 — Prueba Binaria #2: Dossier Ejecutivo < 35s y <= 3 taps (LinkedIn 390x680)', () => {
  test('llega desde / a obra verificada y contacto directo en <= 3 taps y < 35s', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'linkedin-390x680',
      'Solo aplica a WebView LinkedIn 390x680',
    );

    const started = Date.now();
    await page.goto('/');

    // Tap 1: Ver Obras de Impacto -> /obras
    await page.getByRole('link', { name: /Ver Obras de Impacto/i }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Dossier Ejecutivo' }),
    ).toBeVisible();

    // Tap 2: Abrir CitizenAudit
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();

    // Tap 3 disponible: enlace directo de contacto visible (Email o LinkedIn)
    const emailLink = page.getByRole('link', { name: /Email directo/i }).first();
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', /^mailto:/);

    const elapsedMs = Date.now() - started;
    expect(elapsedMs).toBeLessThan(35_000);
  });
});
