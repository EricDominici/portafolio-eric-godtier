'use client';

import { useEffect, useRef } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import {
  RESONANCE_THREADS,
  getInfluenceBySlug,
  getWorkBySlug,
  type ResonanceThread,
} from '@/data/continuum';
import { continuumStore, useContinuumSelector } from '@/lib/engineBridge';
import {
  bridgeNavigate,
  type BridgeNavigationHandle,
} from '@/lib/navigation';

const NODE_COORDS: Record<string, { x: number; z: number }> = {
  citizenaudit: { x: -4.2, z: 4.8 },
  'datahub-judicial': { x: 4.2, z: 4.8 },
  'citi-bot-dusa': { x: -3.8, z: -7.5 },
  'ptd-cincinnatus': { x: 3.8, z: -7.5 },
  monet: { x: -3.2, z: -18.5 },
  'filosofia-lucida': { x: 3.2, z: -18.5 },
};

function resolveNodeHref(slug: string): Route {
  if (getWorkBySlug(slug)) return `/obras/${slug}` as Route;
  if (getInfluenceBySlug(slug)) return `/influencias/${slug}` as Route;
  return '/obras';
}

function buildHarmonicWavePath(
  phaseShift: number,
  amplitude: number,
  frequency: number,
): string {
  const points: string[] = [];
  const steps = 32;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Number((t * 640).toFixed(1));
    const envelope = Math.sin(t * Math.PI);
    const y = Number(
      (
        24 -
        Math.sin(t * Math.PI * frequency + phaseShift) * amplitude * envelope
      ).toFixed(1),
    );
    points.push(`${i === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return points.join(' ');
}

function resolveNodeLabel(slug: string): string {
  return getWorkBySlug(slug)?.name ?? getInfluenceBySlug(slug)?.name ?? slug;
}

/**
 * Estaciones estáticas de resonancia (cero jitter por instancia móvil)
 * + Barra de síntesis (fase Accumbens) con salto bridgeNavigate() cancelable.
 */
export function PlateauAnchors() {
  const router = useRouter();
  const activeSlug = useContinuumSelector((s) => s.activeResonanceSlug);
  const sanctuaryOpen = useContinuumSelector((s) => s.sanctuaryDepth > 0);
  const activeFlightRef = useRef<BridgeNavigationHandle | null>(null);

  const activeThreadIndex = activeSlug
    ? RESONANCE_THREADS.findIndex(
        (t) => t.id === activeSlug || t.nodeSlugs.includes(activeSlug),
      )
    : -1;
  const activeThread: ResonanceThread | undefined =
    activeThreadIndex >= 0 ? RESONANCE_THREADS[activeThreadIndex] : undefined;

  useEffect(() => {
    return () => {
      activeFlightRef.current?.cancel();
      activeFlightRef.current = null;
    };
  }, []);

  const emitWave = (thread: ResonanceThread) => {
    const firstSlug = thread.nodeSlugs[0] ?? 'citizenaudit';
    const coords = NODE_COORDS[firstSlug] ?? { x: 0, z: 4.8 };
    continuumStore.triggerResonance(thread.id);
    window.dispatchEvent(
      new CustomEvent('continuum:wave', { detail: coords }),
    );
  };

  const handleJump = (slug: string) => {
    activeFlightRef.current?.cancel();
    const href = resolveNodeHref(slug);
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.innerWidth < 768;

    activeFlightRef.current = bridgeNavigate({
      href,
      navigate: (target) => router.push(target as Route),
      isMobileOrReducedMotion: reduced,
      flightDurationMs: 280,
      onStartFlight: () => {
        const coords = NODE_COORDS[slug] ?? { x: 0, z: 4.8 };
        window.dispatchEvent(
          new CustomEvent('continuum:wave', { detail: coords }),
        );
      },
    });
  };

  return (
    <section
      aria-labelledby="resonancias-heading"
      inert={sanctuaryOpen || undefined}
      className="border border-[var(--surface-border-strong)] bg-territory/76 backdrop-blur-md p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mono-tabular text-xs uppercase tracking-[0.2em] text-monet">
            ◎ Ondas de Interferencia · 5 Hilos Estructurales
          </p>
          <h2
            id="resonancias-heading"
            className="mt-1 font-serif text-2xl sm:text-3xl text-ink"
          >
            Cómo se entrelazan las disciplinas
          </h2>
        </div>
        {activeThread && (
          <button
            type="button"
            onClick={() => continuumStore.triggerResonance(null)}
            className="mono-tabular text-xs uppercase tracking-wider text-ink-muted hover:text-ink border border-[var(--surface-border)] px-3 py-2 min-h-[40px] cursor-pointer"
          >
            Limpiar onda
          </button>
        )}
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Emitir onda de resonancia"
      >
        {RESONANCE_THREADS.map((thread) => {
          const isActive = activeThread?.id === thread.id;
          return (
            <button
              key={thread.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => emitWave(thread)}
              className={`mono-tabular px-3 py-2 text-xs border transition-colors cursor-pointer min-h-[44px] ${
                isActive
                  ? 'border-monet bg-monet/20 text-ink'
                  : 'border-[var(--surface-border)] text-ink-secondary hover:border-monet hover:text-ink'
              }`}
            >
              ◎ {thread.title}
            </button>
          );
        })}
      </div>

      {activeThread && (
        <div className="pt-1" aria-hidden="true">
          <svg
            key={activeThread.id}
            data-resonance-wave="true"
            viewBox="0 0 640 48"
            preserveAspectRatio="none"
            className="w-full h-12 block overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="24"
              x2="640"
              y2="24"
              stroke="var(--surface-border)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <path
              d={buildHarmonicWavePath(
                activeThreadIndex * 0.75 + 1.1,
                14,
                3.2,
              )}
              fill="none"
              stroke="var(--accent-monet)"
              strokeOpacity="0.38"
              strokeWidth="1.15"
              strokeLinecap="round"
              className="resonance-wave-path"
            />
            <path
              d={buildHarmonicWavePath(activeThreadIndex * 0.65, 19, 2.5)}
              fill="none"
              stroke="var(--accent-monet)"
              strokeOpacity="0.92"
              strokeWidth="1.85"
              strokeLinecap="round"
              className="resonance-wave-path"
            />
            {activeThread.nodeSlugs.map((slug, idx) => {
              const count = Math.max(activeThread.nodeSlugs.length, 2);
              const t = 0.16 + (idx / (count - 1)) * 0.68;
              const cx = Number((t * 640).toFixed(1));
              const envelope = Math.sin(t * Math.PI);
              const cy = Number(
                (
                  24 -
                  Math.sin(t * Math.PI * 2.5 + activeThreadIndex * 0.65) *
                    19 *
                    envelope
                ).toFixed(1),
              );
              return (
                <g key={slug}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="8"
                    fill="var(--accent-monet)"
                    fillOpacity="0.18"
                    className="resonance-wave-halo"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r="3.2"
                    fill="var(--accent-monet)"
                    stroke="var(--surface-territory)"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <div
        className="border-t border-[var(--surface-border)] pt-4 flex flex-wrap items-center justify-between gap-4"
        aria-live="polite"
      >
        {activeThread ? (
          <>
            <div className="max-w-2xl space-y-1">
              <p className="mono-tabular text-xs uppercase tracking-wider text-monet">
                {activeThread.title}
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {activeThread.synthesis}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeThread.nodeSlugs.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => handleJump(slug)}
                  className="mono-tabular border border-monet/60 px-3 py-2 text-xs text-ink hover:bg-monet/15 transition-colors cursor-pointer min-h-[44px]"
                >
                  Abrir {resolveNodeLabel(slug)} →
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="text-xs sm:text-sm text-ink-muted">
            Selecciona cualquier hilo para emitir una onda dorada sobre el
            relieve de basalto y revelar las conexiones reales entre obras y
            lentes.
          </p>
        )}
      </div>
    </section>
  );
}
