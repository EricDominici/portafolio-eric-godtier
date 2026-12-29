'use client';

import { useEffect, useRef, useState } from 'react';
import {
  applyLedgerSabotage,
  createInitialLedgerState,
  type LedgerState,
  type SabotageType,
} from '@/components/frontier/ledgerEngine';

/**
 * Artefacto ejecutable V1.0 — ZeroLossLedger (CitizenAudit · 2009–2023).
 * - Motor puro determinista (ledgerEngine.ts)
 * - Canvas2D HiDPI con sleep-on-settle (0% CPU en reposo)
 * - Etiqueta explícita de simulación determinista + ARIA live region
 */
export function ZeroLossLedger() {
  const [ledger, setLedger] = useState<LedgerState>(() =>
    createInitialLedgerState(),
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(canvas.clientWidth || 520, 260);
    const height = 84;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Render único determinista (sleep-on-settle: 0 rAF continuo cuando está en calma)
    ctx.clearRect(0, 0, width, height);
    const gap = 6;
    const count = ledger.batches.length;
    const colW = (width - gap * (count - 1)) / count;

    for (let i = 0; i < count; i += 1) {
      const batch = ledger.batches[i]!;
      const x = i * (colW + gap);
      const ratio = batch.expectedRecords / 27_000;
      const barH = Math.max(20, Math.round(ratio * (height - 22)));
      const y = height - 18 - barH;

      ctx.fillStyle =
        batch.status === 'quarantined'
          ? '#C87D55'
          : batch.status === 'replayed'
            ? '#5E8FC9'
            : '#D9B682';
      ctx.globalAlpha = batch.status === 'verified' ? 0.72 : 0.96;
      ctx.fillRect(x, y, colW, barH);
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#BCB7AE';
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      if (i % 3 === 0 || i === count - 1) {
        ctx.fillText(String(batch.year).slice(2), x + colW * 0.5, height - 4);
      }
    }
  }, [ledger]);

  const handleSabotage = (type: SabotageType) => {
    setLedger((prev) => applyLedgerSabotage(prev, type));
  };

  return (
    <section
      aria-labelledby="zero-loss-ledger-title"
      className="border border-[var(--surface-border-strong)] bg-[var(--surface-elevated)]/70 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id="zero-loss-ledger-title"
              className="mono-tabular text-xs uppercase tracking-[0.18em] text-monet"
            >
              Artefacto Ejecutable · ZeroLossLedger (2009–2023)
            </h3>
            <span className="mono-tabular border border-[var(--surface-border)] px-2 py-0.5 text-[11px] text-ink-muted">
              Simulación determinista · Arquitectura CitizenAudit
            </span>
          </div>
          <p className="text-xs text-ink-secondary">
            Inyecta un fallo real para comprobar cuarentena, idempotencia y
            rollback atómico sin pérdida de registros.
          </p>
        </div>

        <div
          aria-live="polite"
          data-ledger-delta={ledger.delta.toFixed(2)}
          className="mono-tabular border border-emerald-500/50 bg-emerald-950/30 px-3 py-1.5 text-xs text-emerald-300"
        >
          DELTA: {ledger.delta.toFixed(2)} · {ledger.batches.length}/15 LOTES OK
        </div>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Distribución de los 15 lotes anuales verificados del ZeroLossLedger"
        className="w-full h-[84px] block"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleSabotage('encoding')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-m1 transition-colors cursor-pointer min-h-[40px]"
        >
          1. Inyectar encoding corrupto
        </button>
        <button
          type="button"
          onClick={() => handleSabotage('duplicate')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-m2 transition-colors cursor-pointer min-h-[40px]"
        >
          2. Forzar 2ª corrida duplicada
        </button>
        <button
          type="button"
          onClick={() => handleSabotage('mid-tx-drop')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-monet transition-colors cursor-pointer min-h-[40px]"
        >
          3. Cortar a mitad de transacción
        </button>
        <button
          type="button"
          onClick={() => setLedger(createInitialLedgerState())}
          className="mono-tabular border border-[var(--surface-border)] px-3 py-2 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer min-h-[40px]"
        >
          Reiniciar
        </button>
      </div>

      <ul
        aria-label="Registro de reconciliación"
        className="space-y-1.5 border-t border-[var(--surface-border)] pt-3 text-xs mono-tabular text-ink-secondary"
      >
        {ledger.log.slice(0, 3).map((evt) => (
          <li key={evt.id} className="leading-relaxed">
            <span className="text-monet">[{evt.batchId}]</span> {evt.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
