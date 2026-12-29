'use client';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="min-h-screen w-full bg-[#050505] text-white flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-orange mb-4">
        [ Error de ejecución ]
      </p>
      <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
        Algo falló al renderizar esta vista.
      </h1>
      <p className="text-sm md:text-base text-white/60 max-w-md mb-8 font-mono">
        {error.message || 'Ocurrió un error inesperado en el cliente.'}
      </p>
      <button
        type="button"
        onClick={reset}
        className="px-6 py-3 border border-brand-cyan text-brand-cyan font-mono text-xs uppercase tracking-[0.2em] hover:bg-brand-cyan hover:text-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cyan"
      >
        Reintentar
      </button>
    </main>
  );
}
