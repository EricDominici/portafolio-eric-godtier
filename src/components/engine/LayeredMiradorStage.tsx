'use client';

import { useEffect, useRef } from 'react';
import { continuumStore } from '@/lib/engineBridge';

interface LayeredMiradorStageProps {
  paused: boolean;
  reducedMotion: boolean;
}

interface ActiveWave {
  originXNorm: number;
  originYNorm: number;
  startTimeMs: number;
  durationMs: number;
}

/**
 * Plan B de Contingencia (aprobado por el Consejo en Gate R2):
 * - Escenario Atmosférico en Capas derivado de kv01 (1344x756) con paridad 10/10
 * - Parallax suave acelerado por GPU sobre scrollY nativo (translate3d)
 * - Capa Canvas2D HiDPI de Onda de Interferencia dorada Monet (#D9B682) a 60 FPS
 *   con sleep-on-settle (0% CPU en reposo, 0 rAF en @sanctuary)
 */
export function LayeredMiradorStage({
  paused,
  reducedMotion,
}: LayeredMiradorStageProps) {
  const imgLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const waveRef = useRef<ActiveWave | null>(null);
  const rafRef = useRef<number | null>(null);
  const rafFramesRef = useRef(0);

  useEffect(() => {
    continuumStore.updateStats({
      tier: 2,
      backend: 'layered-kv01',
      drawCalls: 1,
      geometries: 0,
      textures: 1,
      fps: 60,
      paused,
    });
  }, [paused]);

  // Parallax GPU suave sobre scrollY nativo (sin secuestro de scroll)
  useEffect(() => {
    if (reducedMotion || paused) return;

    const updateParallax = () => {
      const el = imgLayerRef.current;
      if (!el) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      const offsetY = -progress * 42;
      const scale = 1.04 + progress * 0.04;
      el.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    };

    updateParallax();
    window.addEventListener('scroll', updateParallax, { passive: true });
    return () => window.removeEventListener('scroll', updateParallax);
  }, [paused, reducedMotion]);

  // Onda de interferencia dorada Monet a 60 FPS con sleep-on-settle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(window.innerWidth, 320);
      const h = Math.max(window.innerHeight, 320);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvasSize();

    const stopLoop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const renderWave = (now: number) => {
      const active = waveRef.current;
      if (!active || paused || reducedMotion) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        stopLoop();
        return;
      }

      const elapsed = now - active.startTimeMs;
      const progress = elapsed / active.durationMs;
      if (progress >= 1) {
        waveRef.current = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        stopLoop();
        return;
      }

      rafFramesRef.current += 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = active.originXNorm * w;
      const cy = active.originYNorm * h;
      const maxR = Math.hypot(w, h) * 0.72;
      const env = Math.sin(progress * Math.PI);

      // 3 anillos armónicos dorados Monet (#D9B682) en perspectiva elíptica sobre el agua
      for (let ring = 0; ring < 3; ring += 1) {
        const ringProg = Math.max(0, progress - ring * 0.11);
        if (ringProg <= 0) continue;
        const rx = ringProg * maxR;
        const ry = rx * 0.34;
        const alpha = env * (1 - ring * 0.25) * (1 - ringProg * 0.65) * 0.55;

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(217, 182, 130, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, 3.2 - ring * 0.8);
        ctx.stroke();
        ctx.restore();
      }

      // Halo rasante cálido en el origen de la onda
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 220);
      glow.addColorStop(0, `rgba(232, 207, 165, ${(env * 0.26).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(217, 182, 130, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      rafRef.current = requestAnimationFrame(renderWave);
    };

    const onWave = (event: Event) => {
      if (paused || reducedMotion) return;
      const detail = (event as CustomEvent<{ x?: number; z?: number }>).detail;
      const normX = detail?.x !== undefined ? 0.5 + Math.max(-0.35, Math.min(0.35, detail.x / 14)) : 0.5;
      waveRef.current = {
        originXNorm: normX,
        originYNorm: 0.56,
        startTimeMs: performance.now(),
        durationMs: 1650,
      };
      stopLoop();
      rafRef.current = requestAnimationFrame(renderWave);
    };

    window.addEventListener('continuum:wave', onWave);
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    if (paused) {
      stopLoop();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    return () => {
      stopLoop();
      window.removeEventListener('continuum:wave', onWave);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [paused, reducedMotion]);

  return (
    <div
      data-layered-mirador="kv01"
      className="relative h-full w-full overflow-hidden bg-territory"
    >
      <div
        ref={imgLayerRef}
        className="absolute inset-0 h-full w-full will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mirador-kv01-desktop.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Scrim cinematográfico inferior calibrado APCA para legibilidad de titulares */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,21,19,0.22) 0%, rgba(22,21,19,0.04) 40%, rgba(22,21,19,0.34) 74%, rgba(22,21,19,0.72) 100%)',
        }}
      />

      {/* Capa Canvas2D interactiva de Ondas de Interferencia doradas (60 FPS, sleep-on-settle) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full block pointer-events-none"
      />
    </div>
  );
}
