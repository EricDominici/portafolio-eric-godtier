'use client';

import { useEffect, useRef, useState } from 'react';
import {
  applyLedgerSabotage,
  createInitialLedgerState,
  type LedgerState,
  type SabotageType,
} from '@/components/frontier/ledgerEngine';

const PIPELINE_STAGES = [
  '1. Ingesta',
  '2. Cuarentena',
  '3. Idempotencia',
  '4. Commit Atómico',
] as const;

/**
 * Artefacto ejecutable V1.0 — ZeroLossLedger (CitizenAudit · 2009–2023).
 * - Motor puro determinista (ledgerEngine.ts)
 * - Canvas2D HiDPI con sleep-on-settle (0% CPU en reposo) y re-render al cambiar tema/resize
 * - Tokens semánticos calibrados APCA tanto en Dark Editorial como en Modo Papel
 */
export function ZeroLossLedger() {
  const [ledger, setLedger] = useState<LedgerState>(() =>
    createInitialLedgerState(),
  );
  const [themeTick, setThemeTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onThemeChange = () => setThemeTick((n) => n + 1);
    const onResize = () => setThemeTick((n) => n + 1);
    window.addEventListener('continuum-reading-mode-change', onThemeChange);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('continuum-reading-mode-change', onThemeChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = window.getComputedStyle(canvas);
    const isPaper =
      document.documentElement.dataset.readingMode === 'paper' &&
      canvas.closest('.folio-ramp') !== null;

    const labelColor =
      styles.getPropertyValue('--ink-muted').trim() ||
      (isPaper ? '#58534B' : '#BCB7AE');
    const verifiedFill = isPaper ? '#9C7338' : '#D9B682';
    const quarantineFill = isPaper ? '#A85832' : '#C87D55';
    const replayFill = isPaper ? '#36649B' : '#5E8FC9';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(canvas.clientWidth || 520, 260);
    const height = 92;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);
    const gap = 6;
    const count = ledger.batches.length;
    const colW = (width - gap * (count - 1)) / count;

    for (let i = 0; i < count; i += 1) {
      const batch = ledger.batches[i]!;
      const x = i * (colW + gap);
      const ratio = batch.expectedRecords / 27_000;
      const barH = Math.max(22, Math.round(ratio * (height - 24)));
      const y = height - 20 - barH;

      ctx.fillStyle =
        batch.status === 'quarantined'
          ? quarantineFill
          : batch.status === 'replayed'
            ? replayFill
            : verifiedFill;
      ctx.globalAlpha = batch.status === 'verified' ? 0.78 : 0.98;
      ctx.fillRect(x, y, colW, barH);
      ctx.globalAlpha = 1;

      ctx.fillStyle = labelColor;
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      if (i % 3 === 0 || i === count - 1) {
        ctx.fillText(String(batch.year).slice(2), x + colW * 0.5, height - 5);
      }
    }
  }, [ledger, themeTick]);

  const handleSabotage = (type: SabotageType) => {
    setLedger((prev) => applyLedgerSabotage(prev, type));
  };

  return (
    <section
      aria-labelledby="zero-loss-ledger-title"
      className="border border-[var(--surface-border-strong)] bg-[var(--surface-elevated)]/82 p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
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
          <p className="text-xs sm:text-sm text-ink-secondary">
            Inyecta un fallo real para comprobar cuarentena, idempotencia y
            rollback atómico sobre 15 lotes históricos sin pérdida.
          </p>
        </div>

        <div
          aria-live="polite"
          data-ledger-delta={ledger.delta.toFixed(2)}
          className="mono-tabular border px-3 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--status-ok-bg)',
            color: 'var(--status-ok-ink)',
            borderColor: 'var(--status-ok-border)',
          }}
        >
          DELTA: {ledger.delta.toFixed(2)} · {ledger.batches.length}/15 LOTES OK
        </div>
      </div>

      {/* Flujo técnico visible: Ingesta -> Cuarentena -> Idempotencia -> Commit Atómico */}
      <ol
        aria-label="Etapas del pipeline de reconciliación"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-[11px] mono-tabular text-ink-secondary"
      >
        {PIPELINE_STAGES.map((stage) => (
          <li
            key={stage}
            className="border border-[var(--surface-border)] px-2.5 py-1.5 text-center"
          >
            {stage}
          </li>
        ))}
      </ol>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Distribución de los 15 lotes anuales verificados del ZeroLossLedger. Delta actual: ${ledger.delta.toFixed(2)}.`}
        className="w-full h-[92px] block"
      >
        15 lotes históricos (2009–2023) verificados con delta {ledger.delta.toFixed(2)}.
      </canvas>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleSabotage('encoding')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-m1 transition-colors cursor-pointer min-h-[44px]"
        >
          1. Inyectar encoding corrupto
        </button>
        <button
          type="button"
          onClick={() => handleSabotage('duplicate')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-m2 transition-colors cursor-pointer min-h-[44px]"
        >
          2. Forzar 2ª corrida duplicada
        </button>
        <button
          type="button"
          onClick={() => handleSabotage('mid-tx-drop')}
          className="mono-tabular border border-[var(--surface-border-strong)] px-3 py-2 text-xs text-ink hover:border-monet transition-colors cursor-pointer min-h-[44px]"
        >
          3. Cortar a mitad de transacción
        </button>
        <button
          type="button"
          onClick={() => setLedger(createInitialLedgerState())}
          className="mono-tabular border border-[var(--surface-border)] px-3 py-2 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer min-h-[44px]"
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
