import { test, expect } from '@playwright/test';

test.describe('11 — Paleta cmdk + MobileDock (>= 48px, input 16px anti-zoom iOS)', () => {
  test('abre cmdk desde MobileDock en iPhone 14 WebKit, verifica input 16px y busca ensayos + obras', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'iphone-14-webkit',
      'Solo aplica a iPhone 14 WebKit',
    );

    await page.goto('/');

    const searchBtn = page
      .getByRole('navigation', { name: /Navegación rápida móvil/i })
      .getByRole('button', { name: 'Buscar' });
    await expect(searchBtn).toBeVisible();

    const box = await searchBtn.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);

    await searchBtn.click();
    const input = page.getByPlaceholder(/Buscar obra, ensayo, lente o acción/i);
    await expect(input).toBeVisible();

    const fontSize = await input.evaluate(
      (el) => window.getComputedStyle(el).fontSize,
    );
    expect(fontSize).toBe('16px');

    await input.fill('CitizenAudit');
    await page.getByRole('option', { name: /CitizenAudit/i }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'CitizenAudit' }),
    ).toBeVisible();
  });
});
