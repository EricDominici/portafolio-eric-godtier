'use client';

import { useEffect } from 'react';
import { useContinuumStore, type EngineStats } from '@/lib/engineBridge';

declare global {
  interface Window {
    __continuum?: {
      getStats: () => EngineStats;
      resetRafCounter: () => void;
    };
  }
}

/**
 * Contenedor persistente montado en layout.tsx (jamás se desmonta en soft nav).
 * En F1 opera en Tier 0 DOM-first (0 bytes de Three.js, poster atmosférico kv01).
 * En F2 cargará lazy PolymathEngine (WebGL2 >=768px) o MobileMiradorCanvas (<768px).
 */
export function EngineHost() {
  const paused = useContinuumStore((s) => s.sanctuaryDepth > 0);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_E2E === '1' || process.env.NODE_ENV !== 'production') {
      window.__continuum = {
        getStats: () => useContinuumStore.getState().stats,
        resetRafCounter: () => {
          useContinuumStore.getState().updateStats({ rafFrames: 0 });
        },
      };
    }
    return () => {
      if (window.__continuum) {
        delete window.__continuum;
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-engine-host="persistent"
      data-engine-paused={paused ? 'true' : 'false'}
      className="fixed inset-0 -z-10 h-[100lvh] w-full overflow-hidden pointer-events-none select-none"
      style={{
        background:
          'linear-gradient(180deg, #5a5955 0%, #7d7970 18%, #b3a48e 34%, #d4be9c 37.5%, #24211d 38%, #161513 68%, #100f0e 100%)',
      }}
    >
      {/* Horizonte atmosférico cálido Monet (#D9B682) a ~37% */}
      <div
        className="absolute inset-x-0 top-[24%] h-[28%] opacity-65"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 48%, rgba(217, 182, 130, 0.52) 0%, rgba(217, 182, 130, 0.14) 52%, transparent 80%)',
        }}
      />
      {/* Silueta arquitectónica mínima de estratos en calma (Tier 0 SSR) */}
      <svg
        viewBox="0 0 1344 756"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <linearGradient id="basaltShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1d1b18" />
            <stop offset="82%" stopColor="#26231f" />
            <stop offset="100%" stopColor="#8d7658" />
          </linearGradient>
          <linearGradient id="basaltShadeR" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#1b1917" />
            <stop offset="82%" stopColor="#25221e" />
            <stop offset="100%" stopColor="#7a674d" />
          </linearGradient>
          <linearGradient id="waterMirror" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6f6350" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#1b1917" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#11100e" stopOpacity="0.98" />
          </linearGradient>
        </defs>
        {/* Agua reflejante bajo el horizonte (~38%) */}
        <rect x="0" y="378" width="1344" height="378" fill="url(#waterMirror)" />
        {/* Estratos escalonados izquierda (fuga central) */}
        <polygon points="0,285 268,285 492,418 0,418" fill="url(#basaltShade)" />
        <polygon points="365,332 496,332 586,386 365,386" fill="#2c2823" opacity="0.72" />
        {/* Estratos escalonados derecha (simetría rafaelesca) */}
        <polygon points="1344,285 1076,285 852,418 1344,418" fill="url(#basaltShadeR)" />
        <polygon points="979,332 848,332 758,386 979,386" fill="#2a2621" opacity="0.72" />
        {/* Brillo central rasante en agua */}
        <ellipse cx="672" cy="485" rx="220" ry="72" fill="#D9B682" opacity="0.16" />
      </svg>
    </div>
  );
}
