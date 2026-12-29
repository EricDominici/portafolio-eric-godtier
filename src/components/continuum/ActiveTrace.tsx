'use client';

import { useContinuumSelector } from '@/lib/engineBridge';

/**
 * Indicador de profundidad explorada sin denominador finito (nunca /24).
 */
export function ActiveTrace() {
  const visitedCount = useContinuumSelector((s) => s.visitedSlugs.length);
  const resonanceCount = useContinuumSelector((s) => s.resonanceCount);

  return (
    <div
      aria-live="polite"
      className="mono-tabular inline-flex items-center gap-2 border border-[var(--surface-border)] bg-[var(--surface-territory)]/80 px-3 py-1.5 text-xs text-ink-secondary"
    >
      <span
        aria-hidden="true"
        className="inline-block h-1.5 w-1.5 rounded-full bg-monet"
      />
      <span>
        Trazo activo · {visitedCount}{' '}
        {visitedCount === 1 ? 'lugar' : 'lugares'}
        {resonanceCount > 0
          ? ` · ${resonanceCount} ${resonanceCount === 1 ? 'resonancia' : 'resonancias'}`
          : ''}
      </span>
    </div>
  );
}
