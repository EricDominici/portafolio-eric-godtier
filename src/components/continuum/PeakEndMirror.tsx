'use client';

import {
  CONTACT_CHANNELS,
  getInfluenceBySlug,
  getWorkBySlug,
} from '@/data/continuum';
import { useContinuumSelector } from '@/lib/engineBridge';

function labelForSlug(slug: string): string {
  if (slug === 'mirador') return 'El Mirador';
  return getWorkBySlug(slug)?.name ?? getInfluenceBySlug(slug)?.name ?? slug;
}

/**
 * Cierre Peak-End abierto al horizonte con Trazo Espejo dinámico
 * (lugares y resonancias exploradas por el visitante) + 3 puertas de conversación.
 */
export function PeakEndMirror() {
  const visitedSlugs = useContinuumSelector((s) => s.visitedSlugs);
  const resonanceCount = useContinuumSelector((s) => s.resonanceCount);

  const doors = CONTACT_CHANNELS.filter(
    (c) => c.id === 'email' || c.id === 'linkedin' || c.id === 'whatsapp',
  );

  return (
    <footer
      id="contacto"
      className="relative border-t border-[var(--surface-border-strong)] bg-territory/72 backdrop-blur-md px-5 pt-16 pb-32 sm:px-8 sm:pt-20 md:pb-16"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="mono-tabular text-xs uppercase tracking-[0.22em] text-monet">
              Cierre · Horizonte Abierto
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl text-ink leading-[1.04]">
              ¿Qué sistema crítico vale la pena construir ahora?
            </h2>
            <p className="max-w-xl text-sm sm:text-base text-ink-secondary leading-relaxed">
              Ingeniería de producto, arquitectura de datos sin pérdida e IA
              aplicada bajo estándares auditables. Tres puertas directas, sin
              intermediarios.
            </p>
          </div>

          {/* Trazo Espejo dinámico del recorrido real del visitante */}
          <div className="lg:col-span-5 border border-[var(--surface-border)] bg-sanctuary/80 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs mono-tabular text-monet">
              <span>TRAZO ESPEJO</span>
              <span>
                {visitedSlugs.length}{' '}
                {visitedSlugs.length === 1 ? 'lugar' : 'lugares'}
                {resonanceCount > 0
                  ? ` · ${resonanceCount} ${resonanceCount === 1 ? 'resonancia' : 'resonancias'}`
                  : ''}
              </span>
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Recorrido en esta sesión:{' '}
              <span className="text-ink">
                {visitedSlugs.map(labelForSlug).join(' → ')}
              </span>
            </p>
          </div>
        </div>

        {/* 3 Puertas de Conversación */}
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {doors.map((channel, index) => (
            <li key={channel.id}>
              <a
                href={channel.href}
                target={
                  channel.href.startsWith('https://') ? '_blank' : undefined
                }
                rel={
                  channel.href.startsWith('https://')
                    ? 'noopener noreferrer'
                    : undefined
                }
                className={`group flex flex-col justify-between gap-3 border p-5 transition-colors min-h-[96px] ${
                  index === 0
                    ? 'border-monet bg-monet/15 text-ink hover:bg-monet/25'
                    : 'border-[var(--surface-border-strong)] bg-sanctuary/75 text-ink hover:border-monet'
                }`}
              >
                <span className="mono-tabular text-[11px] uppercase tracking-[0.18em] text-monet">
                  Puerta 0{index + 1} · {channel.label}
                </span>
                <span className="mono-tabular text-sm text-ink group-hover:text-monet transition-colors">
                  {channel.display} ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
