'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  continuumStore,
  useContinuumSelector,
  type EngineStats,
  type GraphicsTier,
} from '@/lib/engineBridge';

declare global {
  interface Window {
    __continuum?: {
      getStats: () => EngineStats;
      resetRafCounter: () => void;
      setTier: (tier: GraphicsTier) => void;
      triggerWave: (x?: number, z?: number) => void;
      freezeCanonicalFrame: () => void;
      simulateContextLoss: () => boolean;
    };
  }
}

/**
 * Contenedor persistente montado en layout.tsx (jamás se desmonta en soft nav).
 * Plan B de Contingencia activado tras Gate R2 (Regla Anti-Bucle):
 * - Desktop (>= 768px, sin reduced-motion): LayeredMiradorStage (kv01 + parallax GPU + onda dorada 60 FPS)
 * - Móvil (< 768px) o reduced-motion: MobileMiradorCanvas (asset kv01 21 KB, 0 bytes de 3D, 0 rAF)
 * - Si pathname !== '/': pausado en 0 rAF detrás de rutas canónicas opacas.
 */
export function EngineHost() {
  const pathname = usePathname();
  const isHomeRoute = pathname === '/';
  const paused = useContinuumSelector((s) => s.sanctuaryDepth > 0);
  const tierOverride = useContinuumSelector((s) => s.tierOverride);

  const [mode, setMode] = useState<'poster' | 'mobile-canvas' | 'layered-kv01'>(
    'poster',
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [MobileCanvasComp, setMobileCanvasComp] = useState<
    React.ComponentType<{ paused: boolean; reducedMotion: boolean }> | null
  >(null);
  const [DesktopStageComp, setDesktopStageComp] = useState<
    React.ComponentType<{ paused: boolean; reducedMotion: boolean }> | null
  >(null);

  useEffect(() => {
    let cancelled = false;
    const isReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isMobileViewport = window.innerWidth < 768;

    const effectiveTier: GraphicsTier =
      tierOverride !== null
        ? tierOverride
        : isMobileViewport || isReduced
          ? 0
          : 2;

    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setReducedMotion(isReduced);

      if (effectiveTier === 0) {
        const mod = await import('@/components/engine/MobileMiradorCanvas');
        if (!cancelled) {
          setMobileCanvasComp(() => mod.MobileMiradorCanvas);
          setMode('mobile-canvas');
          continuumStore.updateStats({
            tier: 0,
            backend: 'canvas2d-mobile',
            drawCalls: 0,
            fps: 60,
            paused: paused || !isHomeRoute,
          });
        }
        return;
      }

      const mod = await import('@/components/engine/LayeredMiradorStage');
      if (!cancelled) {
        setDesktopStageComp(() => mod.LayeredMiradorStage);
        setMode('layered-kv01');
        continuumStore.updateStats({
          tier: effectiveTier,
          backend: 'layered-kv01',
          drawCalls: 1,
          fps: 60,
          paused: paused || !isHomeRoute,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tierOverride, isHomeRoute, paused]);

  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_E2E === '1' ||
      process.env.NODE_ENV !== 'production'
    ) {
      window.__continuum = {
        getStats: () => continuumStore.getState().stats,
        resetRafCounter: () => {
          continuumStore.updateStats({ rafFrames: 0 });
        },
        setTier: (tier) => {
          continuumStore.setTierOverride(tier);
        },
        triggerWave: (x, z) => {
          window.dispatchEvent(
            new CustomEvent('continuum:wave', { detail: { x, z } }),
          );
        },
        freezeCanonicalFrame: () => {},
        simulateContextLoss: () => {
          continuumStore.setTierOverride(0);
          return true;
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
      data-engine-mode={mode}
      data-engine-paused={paused || !isHomeRoute ? 'true' : 'false'}
      className="fixed inset-0 z-0 h-[100dvh] w-full overflow-hidden pointer-events-none select-none"
      style={{
        background:
          'linear-gradient(180deg, #6b6f74 0%, #9b958b 22%, #c9bca5 35%, #d9c5a3 40%, #24211d 42%, #161513 72%, #100f0e 100%)',
      }}
    >
      {mode === 'layered-kv01' && DesktopStageComp ? (
        <DesktopStageComp
          paused={paused || !isHomeRoute}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {mode === 'mobile-canvas' && MobileCanvasComp ? (
        <MobileCanvasComp
          paused={paused || !isHomeRoute}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </div>
  );
}
