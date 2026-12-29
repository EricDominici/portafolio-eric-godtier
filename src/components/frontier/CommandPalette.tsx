'use client';

import { useEffect, useRef } from 'react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  getVerifiedInfluences,
  getVerifiedWorks,
} from '@/data/continuum';
import snapshotData from '@/data/essays-index.json';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenXRay: () => void;
}

interface SnapshotEssayRef {
  slug: string;
  title: string;
  pubDate: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Paleta de comandos (cmdk · Cmd+K):
 * - font-size: 16px obligatorio en móvil para prevenir auto-zoom en iOS Safari.
 * - Focus trap real + inert sobre #app-shell detrás del modal.
 * - Busca obras verificadas, ensayos de Substack, lentes M4 y acciones.
 */
export function CommandPalette({
  open,
  onOpenChange,
  onOpenXRay,
}: CommandPaletteProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const works = getVerifiedWorks();
  const influences = getVerifiedInfluences();
  const essays = snapshotData as SnapshotEssayRef[];

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.setAttribute('inert', '');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange(false);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (appShell) appShell.removeAttribute('inert');
      previousFocusRef.current?.focus();
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const navigateTo = (href: Route) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 sm:pt-24"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Buscador rápido de El Continuo"
        className="w-full max-w-xl border border-[var(--surface-border-strong)] bg-sanctuary text-ink shadow-2xl overflow-hidden"
      >
        <Command label="Buscar obras, ensayos, lentes y acciones">
          <div className="flex items-center border-b border-[var(--surface-border)] px-4">
            <Command.Input
              autoFocus
              placeholder="Buscar obra, ensayo, lente o acción…"
              className="w-full bg-transparent py-3.5 text-base text-ink placeholder:text-ink-muted outline-none"
              style={{ fontSize: '16px' }}
            />
            <button
              type="button"
              aria-label="Cerrar buscador"
              onClick={() => onOpenChange(false)}
              className="mono-tabular text-xs text-ink-muted hover:text-ink px-3 py-2 min-h-[44px] cursor-pointer"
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
                  onSelect={() => navigateTo(`/obras/${work.slug}` as Route)}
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
              heading="Ensayos (Substack)"
              className="mono-tabular text-[11px] uppercase tracking-wider text-ink-muted px-2 pt-2"
            >
              {essays.map((essay) => (
                <Command.Item
                  key={essay.slug}
                  value={`ensayo substack ${essay.title}`}
                  onSelect={() =>
                    navigateTo(`/escritos/${essay.slug}` as Route)
                  }
                  className="mt-0.5 flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-sans normal-case tracking-normal text-ink aria-selected:bg-monet/20 cursor-pointer min-h-[44px]"
                >
                  <span className="truncate">{essay.title}</span>
                  <span className="mono-tabular text-xs text-ink-muted shrink-0">
                    Ensayo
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
                  onSelect={() =>
                    navigateTo(`/influencias/${lens.slug}` as Route)
                  }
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
