import { test, expect } from '@playwright/test';

test.describe('13 — Prueba Binaria #8: Experiencia Explorador (Resonancias, Trazo sin /24, Papel, ZeroLossLedger)', () => {
  test('emite resonancia, verifica Trazo activo sin /24, sabotea ZeroLossLedger y alterna Modo Papel', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a desktop-chromium',
    );

    await page.goto('/');

    // 1. Verificar indicador "Trazo activo" sin denominador finito /24
    const trace = page.getByText(/Trazo activo/i);
    await expect(trace).toBeVisible();
    await expect(trace).not.toContainText('/24');

    // 2. Emitir onda de resonancia
    const threadBtn = page.getByRole('button', {
      name: /Filosofía Lúcida ↔ CitizenAudit/i,
    });
    await threadBtn.click();
    await expect(threadBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(trace).toContainText('1 resonancias');

    // 3. Abrir CitizenAudit y ejecutar los 3 sabotajes del ZeroLossLedger
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    const dialog = page.getByRole('dialog', { name: /CitizenAudit/i });
    await expect(dialog).toBeVisible();

    await dialog
      .getByRole('button', { name: /1\. Inyectar encoding corrupto/i })
      .click();
    await dialog
      .getByRole('button', { name: /2\. Forzar 2ª corrida duplicada/i })
      .click();
    await dialog
      .getByRole('button', { name: /3\. Cortar a mitad de transacción/i })
      .click();

    await expect(dialog.locator('[data-ledger-delta="0.00"]')).toBeVisible();

    // 4. Alternar Dark Editorial <-> Modo Papel
    await dialog.getByRole('button', { name: /Modo Papel/i }).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-reading-mode',
      'paper',
    );
  });
});
