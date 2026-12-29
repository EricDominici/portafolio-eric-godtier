'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  getVerifiedInfluences,
  getVerifiedWorks,
} from '@/data/continuum';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenXRay: () => void;
}

/**
 * Paleta de comandos (cmdk · Cmd+K) con font-size: 16px obligatorio en móvil
 * para prevenir el auto-zoom forzado de iOS Safari / LinkedIn WebView.
 */
export function CommandPalette({
  open,
  onOpenChange,
  onOpenXRay,
}: CommandPaletteProps) {
  const router = useRouter();
  const works = getVerifiedWorks();
  const influences = getVerifiedInfluences();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const navigateTo = (href: string) => {
    onOpenChange(false);
    router.push(href as never);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/72 p-4 pt-16 sm:pt-24"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscador rápido de El Continuo"
        className="w-full max-w-xl border border-[var(--surface-border-strong)] bg-sanctuary text-ink shadow-2xl overflow-hidden"
      >
        <Command label="Buscar obras, lentes y acciones">
          <div className="flex items-center border-b border-[var(--surface-border)] px-4">
            <Command.Input
              autoFocus
              placeholder="Buscar obra, lente o acción…"
              className="w-full bg-transparent py-3.5 text-base text-ink placeholder:text-ink-muted outline-none"
              style={{ fontSize: '16px' }}
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mono-tabular text-xs text-ink-muted hover:text-ink px-2 py-1 cursor-pointer"
            >
              Esc
            </button>
          </div>

          <Command.List className="max-h-[55vh] overflow-y-auto p-2 space-y-2">
            <Command.Empty className="p-6 text-center text-sm text-ink-muted">
              No se encontraron coincidencias verificadas.
            </Command.Empty>

            <Command.Group
              heading="Accesos Directos"
              className="mono-tabular text-[11px] uppercase tracking-wider text-ink-muted px-2 pt-2"
            >
              <Command.Item
                value="dossier ejecutivo obras 60s"
                onSelect={() => navigateTo('/obras')}
                className="mt-1 flex items-center justify-between px-3 py-2.5 text-sm font-sans normal-case tracking-normal text-ink rounded-none aria-selected:bg-monet/20 cursor-pointer min-h-[44px]"
              >
                <span>Dossier Ejecutivo (18 obras verificadas)</span>
                <span className="mono-tabular text-xs text-monet">/obras</span>
              </Command.Item>
              <Command.Item
                value="xray telemetria ingenieria rendimiento"
                onSelect={() => {
                  onOpenChange(false);
                  onOpenXRay();
                }}
                className="flex items-center justify-between px-3 py-2.5 text-sm font-sans normal-case tracking-normal text-ink aria-selected:bg-monet/20 cursor-pointer min-h-[44px]"
              >
                <span>Abrir Panel &lt;/&gt; X-Ray (Telemetría y Tiers)</span>
                <span className="mono-tabular text-xs text-ink-muted">⌘⇧X</span>
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Obras Verificadas"
              className="mono-tabular text-[11px] uppercase tracking-wider text-ink-muted px-2 pt-2"
            >
              {works.map((work) => (
                <Command.Item
                  key={work.slug}
                  value={`${work.name} ${work.sector} ${work.role} ${work.tech.join(' ')}`}
                  onSelect={() => navigateTo(`/obras/${work.slug}`)}
                  className="mt-0.5 flex items-center justify-between px-3 py-2.5 text-sm font-sans normal-case tracking-normal text-ink aria-selected:bg-monet/20 cursor-pointer min-h-[44px]"
                >
                  <span>{work.name}</span>
                  <span className="mono-tabular text-xs text-ink-muted">
                    {work.sector} · {work.year}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Lentes · Meseta M4"
              className="mono-tabular text-[11px] uppercase tracking-wider text-ink-muted px-2 pt-2"
            >
              {influences.map((lens) => (
                <Command.Item
                  key={lens.slug}
                  value={`${lens.name} ${lens.subtitle}`}
                  onSelect={() => navigateTo(`/influencias/${lens.slug}`)}
                  className="mt-0.5 flex items-center justify-between px-3 py-2.5 text-sm font-sans normal-case tracking-normal text-ink aria-selected:bg-monet/20 cursor-pointer min-h-[44px]"
                >
                  <span>{lens.name}</span>
                  <span className="mono-tabular text-xs text-ink-muted">Lente</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
