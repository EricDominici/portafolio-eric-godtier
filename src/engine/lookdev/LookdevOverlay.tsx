'use client';

import { useEffect, useRef, useState } from 'react';
import type { LookdevPreset } from '@/config/lookdev-presets';
import type { PolymathEngine } from '@/engine/PolymathEngine';

interface LookdevOverlayProps {
  engine: PolymathEngine;
}

interface BindablePane {
  dispose: () => void;
  addBinding: (
    target: LookdevPreset,
    key: keyof LookdevPreset,
    opts: { min: number; max: number; step: number },
  ) => { on: (event: 'change', cb: (ev: { value: number }) => void) => void };
}

function isBindablePane(candidate: object): candidate is BindablePane {
  return 'addBinding' in candidate && typeof candidate.addBinding === 'function';
}

/**
 * Harness dev/lazy (?lookdev=1, 0 KB en carga inicial de producción):
 * - Tweakpane en vivo para calibrar luz rasante, exposición AgX, niebla y agua
 * - Sin assets pesados en public/ (kv01 vive en dev-assets/)
 */
export function LookdevOverlay({ engine }: LookdevOverlayProps) {
  const paneHostRef = useRef<HTMLDivElement>(null);
  const [presetText, setPresetText] = useState<string | null>(null);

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
      });
      paneInstance = pane;

      if (!isBindablePane(pane)) return;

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
      <div className="pointer-events-auto fixed bottom-4 right-4 flex flex-col gap-2 items-end">
        <div className="flex items-center gap-2 bg-territory/92 border border-monet/60 px-3 py-2 text-xs mono-tabular text-ink">
          <button
            type="button"
            onClick={() => engine.freezeCanonicalFrame()}
            className="border border-[var(--surface-border-strong)] px-2.5 py-1.5 hover:border-monet cursor-pointer"
          >
            Congelar t=0
          </button>
          <button
            type="button"
            onClick={() => engine.triggerWave(0, 4.8)}
            className="border border-[var(--surface-border-strong)] px-2.5 py-1.5 hover:border-monet cursor-pointer"
          >
            Onda
          </button>
          <button
            type="button"
            onClick={() =>
              setPresetText(JSON.stringify(engine.getPreset(), null, 2))
            }
            className="border border-[var(--surface-border-strong)] px-2.5 py-1.5 hover:border-monet cursor-pointer"
          >
            Exportar JSON
          </button>
        </div>
        {presetText && (
          <pre className="w-72 max-h-40 overflow-auto bg-territory/95 border border-monet/50 p-2 text-[10px] mono-tabular text-ink-secondary">
            {presetText}
          </pre>
        )}
        <div ref={paneHostRef} className="w-72" />
      </div>
    </div>
  );
}
