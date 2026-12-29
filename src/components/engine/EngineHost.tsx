'use client';

import { useEffect, useRef, useState } from 'react';
import { resolveInitialTier } from '@/engine/math/tier';
import {
  useContinuumStore,
  type EngineStats,
  type GraphicsTier,
} from '@/lib/engineBridge';
import type { PolymathEngine } from '@/engine/PolymathEngine';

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

function detectWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    });
    return gl !== null;
  } catch {
    return false;
  }
}

/**
 * Contenedor persistente montado en layout.tsx (jamás se desmonta en soft nav).
 * - < 768px / reduced-motion / sin WebGL2: 0 bytes del chunk 3D (solo MobileMiradorCanvas <= 12 KB)
 * - >= 768px con WebGL2: dynamic import lazy de PolymathEngine (Three.js 0.184 WebGL2 + AgX)
 * - ?lookdev=1: dynamic import lazy de LookdevOverlay + Tweakpane (0 KB en prod normal)
 */
export function EngineHost() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PolymathEngine | null>(null);
  const paused = useContinuumStore((s) => s.sanctuaryDepth > 0);
  const tierOverride = useContinuumStore((s) => s.tierOverride);

  const [mode, setMode] = useState<'poster' | 'mobile-canvas' | 'webgl2'>('poster');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [MobileCanvasComp, setMobileCanvasComp] = useState<
    React.ComponentType<{ paused: boolean; reducedMotion: boolean }> | null
  >(null);
  const [lookdevComponent, setLookdevComponent] = useState<
    React.ComponentType<{ engine: PolymathEngine }> | null
  >(null);
  const [activeEngine, setActiveEngine] = useState<PolymathEngine | null>(null);

  useEffect(() => {
    let cancelled = false;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };

    const isReduced = motionQuery.matches;
    const detectedTier =
      tierOverride ??
      resolveInitialTier({
        viewportWidth: window.innerWidth,
        coarsePointer: coarseQuery.matches,
        prefersReducedMotion: isReduced,
        webgl2Supported: window.innerWidth >= 768 ? detectWebGL2() : false,
        saveData: nav.connection?.saveData,
        deviceMemoryGb: nav.deviceMemory,
      });

    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setReducedMotion(isReduced);

      const loadMobileCanvas = async () => {
        const mod = await import('@/components/engine/MobileMiradorCanvas');
        if (!cancelled) {
          setMobileCanvasComp(() => mod.MobileMiradorCanvas);
          setMode('mobile-canvas');
        }
      };

      if (detectedTier === 0) {
        useContinuumStore.getState().updateStats({
          tier: 0,
          backend: 'canvas2d-mobile',
          drawCalls: 0,
        });
        await loadMobileCanvas();
        return;
      }

      // Solo >= 768px y Tier 1/2 descargan el chunk 3D de forma asíncrona
      const { PolymathEngine: EngineClass } = await import(
        '@/engine/PolymathEngine'
      );
      if (cancelled || !containerRef.current) return;

      const engine = new EngineClass(containerRef.current, detectedTier, {
        onStats: (partial) => {
          useContinuumStore.getState().updateStats(partial);
        },
        onContextLost: () => {
          void loadMobileCanvas();
          useContinuumStore.getState().updateStats({
            tier: 0,
            backend: 'canvas2d-mobile',
            drawCalls: 0,
          });
        },
      });

      const ok = engine.init();
      if (!ok || cancelled) {
        engine.dispose();
        if (!cancelled) await loadMobileCanvas();
        return;
      }

      engineRef.current = engine;
      setActiveEngine(engine);
      setMode('webgl2');

      if (useContinuumStore.getState().sanctuaryDepth > 0) {
        engine.pause();
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('lookdev') === '1') {
        const { LookdevOverlay } = await import(
          '@/engine/lookdev/LookdevOverlay'
        );
        if (!cancelled) {
          setLookdevComponent(() => LookdevOverlay);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
      setActiveEngine(null);
    };
  }, [tierOverride]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (paused) {
      engine.pause();
    } else {
      engine.resume();
    }
  }, [paused]);

  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_E2E === '1' ||
      process.env.NODE_ENV !== 'production'
    ) {
      window.__continuum = {
        getStats: () => useContinuumStore.getState().stats,
        resetRafCounter: () => {
          useContinuumStore.getState().updateStats({ rafFrames: 0 });
        },
        setTier: (tier) => {
          useContinuumStore.getState().setTierOverride(tier);
          engineRef.current?.setTier(tier);
        },
        triggerWave: (x, z) => {
          engineRef.current?.triggerWave(x, z);
        },
        freezeCanonicalFrame: () => {
          engineRef.current?.freezeCanonicalFrame();
        },
        simulateContextLoss: () => {
          const canvas = containerRef.current?.querySelector('canvas');
          const gl = canvas?.getContext('webgl2');
          const ext = gl?.getExtension('WEBGL_lose_context');
          if (!ext) return false;
          ext.loseContext();
          return true;
        },
      };
    }
    const onWave = (event: Event) => {
      const detail = (event as CustomEvent<{ x?: number; z?: number }>).detail;
      engineRef.current?.triggerWave(detail?.x ?? 0, detail?.z ?? 4.8);
    };
    window.addEventListener('continuum:wave', onWave);

    return () => {
      window.removeEventListener('continuum:wave', onWave);
      if (window.__continuum) {
        delete window.__continuum;
      }
    };
  }, []);

  const LookdevUI = lookdevComponent;

  return (
    <>
      <div
        aria-hidden="true"
        data-engine-host="persistent"
        data-engine-mode={mode}
        data-engine-paused={paused ? 'true' : 'false'}
        className="fixed inset-0 z-0 h-[100lvh] w-full overflow-hidden pointer-events-none select-none"
        style={{
          background:
            'linear-gradient(180deg, #5a5955 0%, #7d7970 18%, #b3a48e 34%, #d4be9c 37.5%, #24211d 38%, #161513 68%, #100f0e 100%)',
        }}
      >
        <div ref={containerRef} className="absolute inset-0 h-full w-full" />
        {mode === 'mobile-canvas' && MobileCanvasComp ? (
          <MobileCanvasComp paused={paused} reducedMotion={reducedMotion} />
        ) : null}
      </div>
      {LookdevUI && activeEngine ? <LookdevUI engine={activeEngine} /> : null}
    </>
  );
}
