'use client';

import Link from 'next/link';
import { Dialog } from '@base-ui/react/dialog';
import { CONTACT_CHANNELS } from '@/data/continuum';

interface MobileDockProps {
  onOpenSearch: () => void;
  onOpenXRay: () => void;
}

/**
 * Dock móvil en zona del pulgar (< 768px) construido con @base-ui/react:
 * - Objetivos táctiles >= 48px
 * - Respeta env(safe-area-inset-bottom)
 * - touch-action: pan-y (nunca bloquea el scroll nativo)
 */
export function MobileDock({ onOpenSearch, onOpenXRay }: MobileDockProps) {
  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-[var(--surface-border-strong)] bg-territory/95 backdrop-blur-md"
      style={{
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        touchAction: 'pan-y',
      }}
    >
      <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
        <Link
          href="/"
          className="mono-tabular flex flex-col items-center justify-center min-h-[48px] text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink"
        >
          Relieve
        </Link>
        <Link
          href="/obras"
          className="mono-tabular flex flex-col items-center justify-center min-h-[48px] text-[11px] uppercase tracking-wider text-monet hover:text-ink"
        >
          Obras
        </Link>
        <button
          type="button"
          onClick={onOpenSearch}
          className="mono-tabular flex flex-col items-center justify-center min-h-[48px] text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink cursor-pointer"
        >
          Buscar
        </button>

        <Dialog.Root>
          <Dialog.Trigger className="mono-tabular flex flex-col items-center justify-center min-h-[48px] text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink cursor-pointer">
            Contacto
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/72" />
            <Dialog.Popup className="fixed inset-x-3 bottom-3 z-50 border border-[var(--surface-border-strong)] bg-sanctuary p-5 text-ink shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-3">
                <Dialog.Title className="font-serif text-2xl text-ink">
                  Contacto Directo
                </Dialog.Title>
                <Dialog.Close className="mono-tabular border border-[var(--surface-border)] px-3 py-1.5 text-xs uppercase text-ink-secondary min-h-[40px] cursor-pointer">
                  Cerrar
                </Dialog.Close>
              </div>
              <Dialog.Description className="text-sm text-ink-secondary">
                Canales directos verificados de Eric Dominici.
              </Dialog.Description>
              <ul className="space-y-2">
                {CONTACT_CHANNELS.map((ch) => (
                  <li key={ch.id}>
                    <a
                      href={ch.href}
                      target={ch.href.startsWith('https://') ? '_blank' : undefined}
                      rel={
                        ch.href.startsWith('https://')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="mono-tabular flex items-center justify-between border border-[var(--surface-border)] px-4 py-3 text-xs uppercase tracking-wider text-ink hover:border-monet min-h-[48px]"
                    >
                      <span>{ch.label}</span>
                      <span className="text-ink-muted">{ch.display}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onOpenXRay}
                className="mono-tabular w-full border border-[var(--surface-border)] py-3 text-xs uppercase tracking-wider text-ink-muted hover:text-monet min-h-[48px] cursor-pointer"
              >
                Abrir &lt;/&gt; X-Ray
              </button>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </nav>
  );
}
