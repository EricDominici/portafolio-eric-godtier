'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { PaperModeToggle } from '@/components/continuum/PaperModeToggle';
import { continuumStore } from '@/lib/engineBridge';

interface SanctuaryShellProps {
  slug: string;
  label: string;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Contenedor modal/panel accesible para rutas interceptadas en @sanctuary.
 * - Congela el motor 3D (0 rAF) al montarse y restaura motor/foco al cerrarse.
 * - Focus trap real + inert sobre #app-shell detrás del modal.
 */
export function SanctuaryShell({ slug, label, children }: SanctuaryShellProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    continuumStore.enterSanctuary(slug);

    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.setAttribute('inert', '');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        router.back();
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
      continuumStore.leaveSanctuary();
      previousFocusRef.current?.focus();
    };
  }, [router, slug]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-3 sm:p-6 md:p-10 sanctuary-enter"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          router.back();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="folio-ramp relative w-full max-w-3xl border border-[var(--surface-border-strong)] shadow-2xl outline-none my-auto"
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-border)] bg-[var(--surface-sanctuary)] px-5 py-3.5 sm:px-8">
          <span className="mono-tabular text-xs uppercase tracking-[0.18em] text-ink-muted">
            Santuario · Motor en reposo
          </span>
          <div className="flex items-center gap-2">
            <PaperModeToggle />
            <button
              type="button"
              onClick={() => router.back()}
              className="mono-tabular inline-flex items-center gap-1.5 border border-[var(--surface-border-strong)] px-3.5 py-2 text-xs uppercase tracking-wider text-ink hover:border-monet transition-colors cursor-pointer min-h-[44px]"
            >
              Cerrar <span aria-hidden="true">Esc</span>
            </button>
          </div>
        </div>
        <div className="px-5 py-7 sm:px-8 sm:py-10">{children}</div>
      </div>
    </div>
  );
}
