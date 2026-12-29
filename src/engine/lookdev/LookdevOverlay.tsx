'use client';

import { useEffect, useRef, useState } from 'react';
import type { LookdevPreset } from '@/config/lookdev-presets';
import type { PolymathEngine } from '@/engine/PolymathEngine';

interface LookdevOverlayProps {
  engine: PolymathEngine;
}

/**
 * Harness dev/lazy (?lookdev=1, 0 KB en carga inicial de producción):
 * - Tweakpane en vivo para calibrar luz rasante, exposición AgX, niebla y agua
 * - Cortina A/B contra kv01 + exportación JSON de presets
 */
export function LookdevOverlay({ engine }: LookdevOverlayProps) {
  const paneHostRef = useRef<HTMLDivElement>(null);
  const [splitPercent, setSplitPercent] = useState(50);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    let disposed = false;
    let paneInstance: { dispose: () => void } | null = null;

    void (async () => {
      const { Pane } = await import('tweakpane');
      if (disposed || !paneHostRef.current) return;

      const params: LookdevPreset = engine.getPreset();
      const pane = new Pane({
        container: paneHostRef.current,
        title: 'Lookdev · El Mirador (AgX)',
      }) as unknown as {
        dispose: () => void;
        addBinding: (
          target: LookdevPreset,
          key: keyof LookdevPreset,
          opts: { min: number; max: number; step: number },
        ) => { on: (event: 'change', cb: (ev: { value: number }) => void) => void };
      };
      paneInstance = pane;

      const bind = (
        key: keyof LookdevPreset,
        min: number,
        max: number,
        step: number,
      ) => {
        pane.addBinding(params, key, { min, max, step }).on('change', (ev) => {
          engine.setPreset({ [key]: ev.value });
        });
      };

      bind('exposure', 0.6, 1.8, 0.02);
      bind('sunAzimuth', -1.5, 1.5, 0.02);
      bind('sunElevation', 0.08, 0.8, 0.01);
      bind('sunIntensity', 1.0, 7.0, 0.1);
      bind('ambientIntensity', 0.2, 2.0, 0.05);
      bind('fogDensity', 0.0, 0.06, 0.002);
      bind('fogHeightFalloff', 0.1, 1.2, 0.02);
      bind('waterRippleStrength', 0.0, 0.05, 0.002);
      bind('waterFresnelPower', 1.5, 6.0, 0.1);
      bind('grainStrength', 0.0, 0.05, 0.002);
      bind('vignetteStrength', 0.0, 0.5, 0.02);
    })();

    return () => {
      disposed = true;
      paneInstance?.dispose();
    };
  }, [engine]);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {showCompare && (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/lookdev/kv01.jpg"
            alt="Referencia canónica kv01"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="pointer-events-auto fixed bottom-4 right-4 flex flex-col gap-2 items-end">
        <div className="flex items-center gap-2 bg-territory/90 border border-monet/60 px-3 py-2 text-xs mono-tabular text-ink">
          <button
            type="button"
            onClick={() => engine.freezeCanonicalFrame()}
            className="border border-[var(--surface-border-strong)] px-2 py-1 hover:border-monet cursor-pointer"
          >
            Congelar t=0
          </button>
          <button
            type="button"
            onClick={() => engine.triggerWave(0, 4.2)}
            className="border border-[var(--surface-border-strong)] px-2 py-1 hover:border-monet cursor-pointer"
          >
            Onda
          </button>
          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            className="border border-[var(--surface-border-strong)] px-2 py-1 hover:border-monet cursor-pointer"
          >
            {showCompare ? 'Ocultar A/B' : 'Cortina A/B kv01'}
          </button>
          {showCompare && (
            <input
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              aria-label="Posición cortina A/B"
              className="w-24"
            />
          )}
        </div>
        <div ref={paneHostRef} className="w-72" />
      </div>
    </div>
  );
}
