'use client';

import { useEffect, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'continuum-reading-mode';
const EVENT_NAME = 'continuum-reading-mode-change';

type ReadingMode = 'dark' | 'paper';

function readStoredMode(): ReadingMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'paper' ? 'paper' : 'dark';
  } catch {
    return 'dark';
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener('storage', callback);
  };
}

export function PaperModeToggle() {
  const mode = useSyncExternalStore<ReadingMode>(
    subscribe,
    readStoredMode,
    () => 'dark',
  );

  useEffect(() => {
    document.documentElement.dataset.readingMode = mode;
  }, [mode]);

  const toggleMode = () => {
    const next: ReadingMode = mode === 'dark' ? 'paper' : 'dark';
    document.documentElement.dataset.readingMode = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignorar errores de cuota/privacidad
    }
    window.dispatchEvent(new Event(EVENT_NAME));
  };

  const isPaper = mode === 'paper';

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-pressed={isPaper}
      className="mono-tabular inline-flex items-center gap-2 border border-[var(--surface-border-strong)] px-3 py-1.5 text-xs tracking-wider uppercase text-ink hover:border-monet transition-colors cursor-pointer min-h-[36px]"
    >
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full"
        style={{
          backgroundColor: isPaper ? '#161513' : '#EDE6DA',
        }}
      />
      {isPaper ? 'Dark Editorial' : 'Modo Papel'}
    </button>
  );
}
