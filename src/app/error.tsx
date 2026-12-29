'use client';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="min-h-[100svh] w-full bg-territory text-ink flex flex-col items-center justify-center px-6 text-center">
      <p className="mono-tabular text-xs uppercase tracking-[0.24em] text-monet mb-4">
        Error de ejecución
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl tracking-tight mb-4">
        Algo falló al renderizar esta vista.
      </h1>
      <p className="text-sm sm:text-base text-ink-secondary max-w-md mb-8">
        {error.message || 'Ocurrió un error inesperado al cargar el contenido.'}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mono-tabular px-6 py-3 border border-monet text-ink text-xs uppercase tracking-[0.18em] hover:bg-monet/20 transition-colors cursor-pointer min-h-[44px]"
      >
        Reintentar
      </button>
    </main>
  );
}
