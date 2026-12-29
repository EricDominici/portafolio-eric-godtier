import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const ARTIFACT_DIR =
  '/Users/intellisys/.gemini/antigravity/brain/e330181f-6e05-43d4-94b0-6d707ea4eca8';

test.describe('F2 — Relieve WebGL2 + AgX, 0 bytes 3D en móvil y Lookdev vs kv01', () => {
  test('móvil < 768px descarga 0 bytes del chunk 3D y renderiza MobileMiradorCanvas', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile-390',
      'Solo aplica a viewport móvil < 768px',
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
    expect(threeHits.length, '0 bytes del chunk 3D en móvil < 768px').toBe(0);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'f2_mobile_mirador_390x844.png'),
    });
  });

  test('reduced-motion cae a Tier 0 y descarga 0 bytes del chunk 3D', async ({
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
  });

  test('Desktop 1344x756: WebGL2 + AgX <= 10 draw calls, 0 rAF en @sanctuary y captura canónica + métricas vs kv01', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Solo aplica a Desktop 1344x756',
    );

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await page.waitForSelector('[data-engine-mode="webgl2"]', {
      timeout: 20_000,
    });

    // Esperar unos frames para medir FPS y congelar frame canónico t=0
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      window.__continuum?.freezeCanonicalFrame();
    });
    await page.waitForTimeout(150);

    const stats = await page.evaluate(() => window.__continuum?.getStats());
    expect(stats).toBeTruthy();
    expect(stats?.backend).toBe('webgl2');
    expect(stats?.tier).toBe(2);
    expect(stats?.drawCalls).toBeGreaterThan(0);
    expect(stats?.drawCalls).toBeLessThanOrEqual(10);

    const canonicalPath = path.join(ARTIFACT_DIR, 'f2_canonical_1344x756.png');
    await page.screenshot({ path: canonicalPath });

    // Calcular ΔE (6 puntos clave) y SSIM luminancia real contra /lookdev/kv01.jpg
    const metrics = await page.evaluate(
      async ({ capturedBase64 }) => {
        const loadImg = (src: string) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
          });

        const [refImg, capImg] = await Promise.all([
          loadImg('/lookdev/kv01.jpg'),
          loadImg(`data:image/png;base64,${capturedBase64}`),
        ]);

        const W = 336;
        const H = 189;
        const readPixels = (img: HTMLImageElement) => {
          const c = document.createElement('canvas');
          c.width = W;
          c.height = H;
          const ctx = c.getContext('2d')!;
          ctx.drawImage(img, 0, 0, W, H);
          return ctx.getImageData(0, 0, W, H).data;
        };

        const refData = readPixels(refImg);
        const capData = readPixels(capImg);

        const srgbToLab = (r8: number, g8: number, b8: number) => {
          const lin = (v: number) => {
            const s = v / 255;
            return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          const r = lin(r8);
          const g = lin(g8);
          const b = lin(b8);
          let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
          let y = r * 0.2126 + g * 0.7152 + b * 0.0722;
          let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
          const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
          x = f(x);
          y = f(y);
          z = f(z);
          return [116 * y - 16, 500 * (x - y), 200 * (y - z)] as const;
        };

        const samplePatch = (data: Uint8ClampedArray, ux: number, uy: number) => {
          const cx = Math.floor(ux * W);
          const cy = Math.floor(uy * H);
          let r = 0;
          let g = 0;
          let b = 0;
          let n = 0;
          for (let dy = -3; dy <= 3; dy += 1) {
            for (let dx = -3; dx <= 3; dx += 1) {
              const px = Math.min(Math.max(cx + dx, 0), W - 1);
              const py = Math.min(Math.max(cy + dy, 0), H - 1);
              const idx = (py * W + px) * 4;
              r += data[idx]!;
              g += data[idx + 1]!;
              b += data[idx + 2]!;
              n += 1;
            }
          }
          return [r / n, g / n, b / n] as const;
        };

        const points = [
          { name: 'cielo_cenit', ux: 0.5, uy: 0.08 },
          { name: 'bruma_horizonte', ux: 0.5, uy: 0.36 },
          { name: 'luz_rasante_derecha', ux: 0.84, uy: 0.31 },
          { name: 'basalto_sombra', ux: 0.1, uy: 0.48 },
          { name: 'menisco_agua', ux: 0.31, uy: 0.54 },
          { name: 'reflejo_agua_central', ux: 0.5, uy: 0.62 },
        ];

        const samples = points.map((pt) => {
          const rRgb = samplePatch(refData, pt.ux, pt.uy);
          const cRgb = samplePatch(capData, pt.ux, pt.uy);
          const rLab = srgbToLab(rRgb[0], rRgb[1], rRgb[2]);
          const cLab = srgbToLab(cRgb[0], cRgb[1], cRgb[2]);
          const deltaE = Math.hypot(
            rLab[0] - cLab[0],
            rLab[1] - cLab[1],
            rLab[2] - cLab[2],
          );
          return {
            name: pt.name,
            deltaE: Number(deltaE.toFixed(2)),
          };
        });

        // SSIM global de luminancia
        const totalPx = W * H;
        let meanR = 0;
        let meanC = 0;
        const lumR = new Float32Array(totalPx);
        const lumC = new Float32Array(totalPx);
        for (let i = 0; i < totalPx; i += 1) {
          const idx = i * 4;
          const lr =
            0.2126 * refData[idx]! +
            0.7152 * refData[idx + 1]! +
            0.0722 * refData[idx + 2]!;
          const lc =
            0.2126 * capData[idx]! +
            0.7152 * capData[idx + 1]! +
            0.0722 * capData[idx + 2]!;
          lumR[i] = lr;
          lumC[i] = lc;
          meanR += lr;
          meanC += lc;
        }
        meanR /= totalPx;
        meanC /= totalPx;

        let varR = 0;
        let varC = 0;
        let cov = 0;
        for (let i = 0; i < totalPx; i += 1) {
          const dr = lumR[i]! - meanR;
          const dc = lumC[i]! - meanC;
          varR += dr * dr;
          varC += dc * dc;
          cov += dr * dc;
        }
        varR /= totalPx;
        varC /= totalPx;
        cov /= totalPx;
        const c1 = 6.5025;
        const c2 = 58.5225;
        const ssim =
          ((2 * meanR * meanC + c1) * (2 * cov + c2)) /
          ((meanR * meanR + meanC * meanC + c1) * (varR + varC + c2));

        const meanDeltaE =
          samples.reduce((acc, s) => acc + s.deltaE, 0) / samples.length;

        return {
          ssim: Number(ssim.toFixed(4)),
          meanDeltaE: Number(meanDeltaE.toFixed(2)),
          samples,
        };
      },
      { capturedBase64: fs.readFileSync(canonicalPath).toString('base64') },
    );

    fs.writeFileSync(
      path.join(ARTIFACT_DIR, 'f2_lookdev_metrics.json'),
      JSON.stringify({ stats, metrics }, null, 2),
      'utf8',
    );

    // Verificar Santuario en 0 rAF al abrir /obras/citizenaudit
    await page.getByRole('link', { name: /CitizenAudit/i }).first().click();
    await expect(
      page.getByRole('dialog', { name: /CitizenAudit/i }),
    ).toBeVisible();
    await page.evaluate(() => window.__continuum?.resetRafCounter());
    await page.waitForTimeout(550);
    const pausedStats = await page.evaluate(() => window.__continuum?.getStats());
    expect(pausedStats?.paused).toBe(true);
    expect(pausedStats?.rafFrames).toBe(0);

    expect(consoleErrors).toEqual([]);
  });
});
