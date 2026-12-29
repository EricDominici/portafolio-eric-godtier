'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CONTACT_CHANNELS } from '@/data/continuum';

interface MobileDockProps {
  onOpenSearch: () => void;
  onOpenXRay: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Dock móvil en zona del pulgar (< 768px):
 * - Objetivos táctiles >= 48px
 * - Respeta env(safe-area-inset-bottom)
 * - touch-action: pan-y (nunca bloquea el scroll nativo)
 * - Diálogo de contacto nativo accesible (cero focus-guards sin nombre accesible)
 * - Al abrir </> X-Ray cierra primero el diálogo de Contacto (cero z-50 sobre z-50)
 */
export function MobileDock({ onOpenSearch, onOpenXRay }: MobileDockProps) {
  const [contactOpen, setContactOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!contactOpen) return;

    const triggerEl = triggerRef.current;
    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.setAttribute('inert', '');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setContactOpen(false);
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
      triggerEl?.focus();
    };
  }, [contactOpen]);

  return (
    <>
      <nav
        aria-label="Navegación rápida móvil"
        data-mobile-dock="true"
        className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-[var(--surface-border-strong)] bg-territory/96 backdrop-blur-md"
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
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setContactOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={contactOpen}
            className="mono-tabular flex flex-col items-center justify-center min-h-[48px] text-[11px] uppercase tracking-wider text-ink-secondary hover:text-ink cursor-pointer"
          >
            Contacto
          </button>
        </div>
      </nav>

      {contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 md:hidden"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setContactOpen(false);
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-contact-title"
            aria-describedby="mobile-contact-desc"
            tabIndex={-1}
            className="w-full border border-[var(--surface-border-strong)] bg-sanctuary p-5 text-ink shadow-2xl space-y-4 outline-none"
          >
            <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-3">
              <h2 id="mobile-contact-title" className="font-serif text-2xl text-ink">
                Contacto Directo
              </h2>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="mono-tabular border border-[var(--surface-border)] px-3.5 py-2 text-xs uppercase text-ink-secondary min-h-[44px] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <p id="mobile-contact-desc" className="text-sm text-ink-secondary">
              Canales directos verificados de Eric Dominici.
            </p>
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
              onClick={() => {
                setContactOpen(false);
                onOpenXRay();
              }}
              className="mono-tabular w-full border border-[var(--surface-border)] py-3 text-xs uppercase tracking-wider text-ink-muted hover:text-monet min-h-[48px] cursor-pointer"
            >
              Abrir &lt;/&gt; X-Ray
            </button>
          </div>
        </div>
      )}
    </>
  );
}
