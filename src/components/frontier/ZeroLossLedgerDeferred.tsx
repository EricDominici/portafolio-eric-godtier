'use client';

import dynamic from 'next/dynamic';

function ZeroLossLedgerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando simulador interactivo ZeroLossLedger"
      className="border border-[var(--surface-border-strong)] bg-[var(--surface-elevated)]/88 p-4 sm:p-6 space-y-5 min-h-[428px] sm:min-h-[392px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2 flex-1 min-w-[220px]">
          <div className="h-4 w-72 max-w-full bg-[var(--surface-border)] animate-pulse motion-reduce:animate-none" />
          <div className="h-4 w-96 max-w-full bg-[var(--surface-border)]/70 animate-pulse motion-reduce:animate-none" />
        </div>
        <div className="h-7 w-52 bg-[var(--surface-border)] animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="h-8 border border-[var(--surface-border)] bg-[var(--surface-border)]/40" />
        <div className="h-8 border border-[var(--surface-border)] bg-[var(--surface-border)]/40" />
        <div className="h-8 border border-[var(--surface-border)] bg-[var(--surface-border)]/40" />
        <div className="h-8 border border-[var(--surface-border)] bg-[var(--surface-border)]/40" />
      </div>
      <div className="h-[92px] w-full bg-[var(--surface-border)]/35 animate-pulse motion-reduce:animate-none" />
      <div className="flex flex-wrap gap-2">
        <div className="h-11 w-48 border border-[var(--surface-border)] bg-[var(--surface-border)]/35" />
        <div className="h-11 w-52 border border-[var(--surface-border)] bg-[var(--surface-border)]/35" />
        <div className="h-11 w-56 border border-[var(--surface-border)] bg-[var(--surface-border)]/35" />
      </div>
      <div className="border-t border-[var(--surface-border)] pt-3 space-y-2">
        <div className="h-3.5 w-full bg-[var(--surface-border)]/35" />
        <div className="h-3.5 w-4/5 bg-[var(--surface-border)]/30" />
      </div>
    </div>
  );
}

const LazyZeroLossLedger = dynamic(
  () =>
    import('@/components/frontier/ZeroLossLedger').then(
      (mod) => mod.ZeroLossLedger,
    ),
  {
    ssr: false,
    loading: () => <ZeroLossLedgerSkeleton />,
  },
);

export function ZeroLossLedgerDeferred() {
  return <LazyZeroLossLedger />;
}
