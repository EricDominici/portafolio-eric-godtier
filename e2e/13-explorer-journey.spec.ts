import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const ARTIFACT_DIR =
  '/Users/intellisys/.gemini/antigravity/brain/e330181f-6e05-43d4-94b0-6d707ea4eca8';

test.describe('13 — Prueba Binaria #8: Experiencia Explorador + Capturas Visuales R2/R3', () => {
  test('captura Hero 1344x756, emite resonancia, sabotea ZeroLossLedger en portada, verifica Peak-End y telemetría', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a desktop-chromium',
    );

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-engine-mode="layered-kv01"]', {
      timeout: 15_000,
    });
    await page.waitForTimeout(400);

    const stats = await page.evaluate(() => window.__continuum?.getStats());
    expect(stats?.backend).toBe('layered-kv01');
    expect(stats?.fps).toBeGreaterThanOrEqual(55);
    expect(stats?.drawCalls).toBeLessThanOrEqual(10);

    // Captura 1: Desktop Hero 1344x756
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'final_desktop_hero_1344x756.png'),
    });

    // Verificar Trazo activo sin /24
    const trace = page.getByText(/Trazo activo/i);
    await expect(trace).toBeVisible();
    await expect(trace).not.toContainText('/24');

    // Emitir onda de resonancia
    const threadBtn = page.getByRole('button', {
      name: /Filosofía Lúcida ↔ CitizenAudit/i,
    });
    await threadBtn.scrollIntoViewIfNeeded();
    await threadBtn.click();
    await expect(threadBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(trace).toContainText('1 resonancia');
    await expect(trace).not.toContainText('1 resonancias');
    await expect(page.locator('[data-resonance-wave="true"]')).toBeVisible();

    // Captura 2: Desktop Scroll + Onda + Mesetas abiertas
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'final_desktop_scroll_wave.png'),
    });

    // Probar ZeroLossLedger directamente promovido en portada "/"
    const ledgerSection = page.locator('#zero-loss-ledger-title').locator('..').locator('..').locator('..');
    await ledgerSection.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /1\. Inyectar encoding corrupto/i }).click();
    await page.getByRole('button', { name: /2\. Forzar 2ª corrida duplicada/i }).click();
    await page.getByRole('button', { name: /3\. Cortar a mitad de transacción/i }).click();
    await expect(page.locator('[data-ledger-delta="0.00"]').first()).toBeVisible();

    // Verificar que M3 muestra PTD Cincinnatus y NO existe el cartel "En formación"
    await expect(page.getByText(/Horizonte · En formación/i)).toHaveCount(0);
    await expect(page.getByRole('link', { name: /PTD Cincinnatus/i }).first()).toBeVisible();

    // Verificar Cierre Peak-End Trazo Espejo
    await expect(page.getByText('TRAZO ESPEJO')).toBeVisible();

    // Captura 3: ZeroLossLedger + Peak-End
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'final_desktop_ledger_peakend.png'),
    });

    // Guardar telemetría real
    fs.writeFileSync(
      path.join(ARTIFACT_DIR, 'final_telemetry.json'),
      JSON.stringify({ stats }, null, 2),
      'utf8',
    );
  });
});
