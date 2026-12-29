'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  PROJECT_SECTORS,
  type ProjectSector,
  type WorkItem,
} from '@/data/continuum';

interface WorksDossierClientProps {
  works: readonly WorkItem[];
}

type SectorFilter = 'Todos' | ProjectSector;

export function WorksDossierClient({ works }: WorksDossierClientProps) {
  const [selectedSector, setSelectedSector] = useState<SectorFilter>('Todos');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filtered =
    selectedSector === 'Todos'
      ? works
      : works.filter((work) => work.sector === selectedSector);

  const filters: readonly SectorFilter[] = ['Todos', ...PROJECT_SECTORS];

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (index + delta + filters.length) % filters.length;
    setSelectedSector(filters[nextIdx]!);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Filtrar obras por sector"
        className="flex flex-wrap gap-2"
      >
        {filters.map((sector, idx) => {
          const active = selectedSector === sector;
          return (
            <button
              key={sector}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`sector-tab-${sector}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="sector-works-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => setSelectedSector(sector)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`mono-tabular px-3 py-2 text-xs uppercase tracking-wider border transition-colors cursor-pointer min-h-[44px] ${
                active
                  ? 'border-monet bg-monet/15 text-ink'
                  : 'border-[var(--surface-border)] text-ink-secondary hover:border-[var(--surface-border-strong)] hover:text-ink'
              }`}
            >
              {sector}
            </button>
          );
        })}
      </div>

      <div
        id="sector-works-panel"
        role="tabpanel"
        aria-labelledby={`sector-tab-${selectedSector}`}
      >
        {filtered.length === 0 ? (
          <p className="border border-[var(--surface-border)] p-6 text-sm text-ink-muted">
            No hay obras registradas para este sector.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((work) => (
              <li key={work.slug}>
                <Link
                  href={`/obras/${work.slug}`}
                  className="group block h-full border border-[var(--surface-border)] bg-[var(--surface-sanctuary)]/90 p-5 transition-colors hover:border-monet"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mono-tabular text-ink-muted">
                    <span>
                      {work.kind} · {work.sector}
                    </span>
                    <span>{work.year}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-ink group-hover:text-monet transition-colors">
                    {work.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                    {work.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--surface-border)] pt-3 text-xs mono-tabular">
                    <span className="text-monet">{work.impact}</span>
                    <span className="text-ink-muted">{work.role}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
