'use client';

/**
 * Botones discretos del header superior alineados a kv01:
 * Buscar ⌘K y </> X-Ray visibles sin memorizar atajos.
 */
export function HeaderFrontierTriggers() {
  return (
    <>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event('continuum:open-cmdk'))}
        className="hidden sm:inline-flex items-center gap-1 hover:text-ink transition-colors py-1 cursor-pointer"
      >
        Buscar <span className="mono-tabular text-xs opacity-75">⌘K</span>
      </button>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event('continuum:open-xray'))}
        className="hidden sm:inline-flex items-center gap-1 hover:text-monet transition-colors py-1 cursor-pointer mono-tabular text-xs"
      >
        &lt;/&gt; X-Ray
      </button>
    </>
  );
}
