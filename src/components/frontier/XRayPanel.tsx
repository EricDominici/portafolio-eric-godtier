'use client';

import { useEffect, useState } from 'react';
import {
  continuumStore,
  useContinuumSelector,
  type GraphicsTier,
} from '@/lib/engineBridge';
import {
  startLiveTelemetry,
  type TelemetrySnapshot,
} from '@/lib/telemetry';

interface XRayPanelProps {
  onClose: () => void;
}

const ADRS = [
  'ADR-01: Plan B Contingencia (Gate R2) — Escenario Atmosférico kv01 + onda dorada 60 FPS (0 KB 3D).',
  'ADR-02: Móvil <768px descarga 0 bytes de 3D (poster kv01 21 KB, 0 rAF continuo).',
  'ADR-03: Parallel Routes @sanctuary + [...catchAll] (0 rAF en lectura, 0 404 en hard reload).',
  'ADR-04: Tokens oklch() calibrados APCA + Modo Papel acotado a .folio-ramp (rampa 750ms).',
];

/**
 * Panel </> X-Ray cargado 100% lazy (0 KB en carga inicial de producción).
 */
export function XRayPanel({ onClose }: XRayPanelProps) {
  const stats = useContinuumSelector((s) => s.stats);
  const tierOverride = useContinuumSelector((s) => s.tierOverride);
  const setTierOverride = continuumStore.setTierOverride;

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    lcpMs: null,
    inpMs: null,
    cls: null,
    longFramesCount: 0,
    maxFrameBlockMs: 0,
    frameMetricSource: 'rAF delta (LoAF N/D en este motor)',
  });

  useEffect(() => {
    const stop = startLiveTelemetry(setTelemetry);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      stop();
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const selectTier = (tier: GraphicsTier) => {
    setTierOverride(tier);
  };

  return (
    <aside
      role="dialog"
      aria-label="Panel X-Ray de telemetría e ingeniería"
      data-xray-panel="open"
      className="fixed bottom-20 md:bottom-4 right-4 z-50 w-[min(92vw,26rem)] border border-monet/70 bg-territory/96 p-4 text-xs mono-tabular text-ink shadow-2xl space-y-4"
    >
      <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-2.5">
        <span className="uppercase tracking-[0.18em] text-monet">
          &lt;/&gt; X-Ray · Telemetría Real
        </span>
        <button
          type="button"
          onClick={onClose}
          className="border border-[var(--surface-border-strong)] px-2.5 py-1 text-[11px] uppercase text-ink hover:border-monet cursor-pointer"
        >
          Cerrar Esc
        </button>
      </div>

      {/* Renderer & GPU Info */}
      <div className="grid grid-cols-2 gap-2">
        <div className="border border-[var(--surface-border)] p-2">
          <p className="text-ink-muted">Backend / Tier</p>
          <p className="text-ink mt-0.5">
            {stats.backend} · T{stats.tier}
          </p>
        </div>
        <div className="border border-[var(--surface-border)] p-2">
          <p className="text-ink-muted">FPS / Draw Calls</p>
          <p className="text-ink mt-0.5">
            {stats.fps} fps · {stats.drawCalls} calls
          </p>
        </div>
        <div className="border border-[var(--surface-border)] p-2">
          <p className="text-ink-muted">Memoria WebGL</p>
          <p className="text-ink mt-0.5">
            {stats.geometries} geo · {stats.textures} tex
          </p>
        </div>
        <div className="border border-[var(--surface-border)] p-2">
          <p className="text-ink-muted">Canal M (rAF)</p>
          <p className="text-monet mt-0.5">
            {stats.paused ? 'PAUSED (0 rAF)' : 'ACTIVE'}
          </p>
        </div>
      </div>

      {/* Web Vitals v5 + LoAF / rAF fallback */}
      <div className="border border-[var(--surface-border)] p-2.5 space-y-1">
        <p className="text-monet uppercase tracking-wider text-[11px]">
          Web Vitals v6 &amp; {telemetry.frameMetricSource}
        </p>
        <p className="text-ink-secondary">
          LCP: {telemetry.lcpMs !== null ? `${telemetry.lcpMs} ms` : 'midiendo…'} · INP:{' '}
          {telemetry.inpMs !== null ? `${telemetry.inpMs} ms` : 'esperando input'} · CLS:{' '}
          {telemetry.cls !== null ? telemetry.cls : '0.0000'}
        </p>
        <p className="text-ink-muted">
          Frames &gt;50ms: {telemetry.longFramesCount} (máx: {telemetry.maxFrameBlockMs} ms)
        </p>
      </div>

      {/* Selector manual de Tier */}
      <div className="space-y-1.5">
        <p className="text-ink-muted uppercase tracking-wider text-[11px]">
          Selector manual de Tier gráfico
        </p>
        <div className="flex gap-2">
          {([2, 1, 0] as const).map((tier) => {
            const active = (tierOverride ?? stats.tier) === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => selectTier(tier)}
                aria-pressed={active}
                className={`flex-1 border py-1.5 uppercase cursor-pointer transition-colors ${
                  active
                    ? 'border-monet bg-monet/20 text-ink'
                    : 'border-[var(--surface-border)] text-ink-secondary hover:border-monet'
                }`}
              >
                Tier {tier}
              </button>
            );
          })}
        </div>
      </div>

      {/* ADRs resumidos */}
      <div className="border-t border-[var(--surface-border)] pt-2.5 space-y-1">
        <p className="text-ink-muted uppercase tracking-wider text-[11px]">
          Decisiones de Arquitectura (ADRs)
        </p>
        <ul className="space-y-1 text-[11px] text-ink-secondary leading-snug">
          {ADRS.map((adr) => (
            <li key={adr}>{adr}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
