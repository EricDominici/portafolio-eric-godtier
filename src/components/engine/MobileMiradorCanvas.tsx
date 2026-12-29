'use client';

import { useEffect, useRef } from 'react';
import { useContinuumStore } from '@/lib/engineBridge';

interface MobileMiradorCanvasProps {
  paused: boolean;
  reducedMotion: boolean;
}

/**
 * Mirador Canvas2D ultra-ligero (<= 12 KB gz, 0 bytes de Three.js) para móvil < 768px
 * y Tier 0 con paridad cromática directa respecto a kv01_el_mirador.
 */
export function MobileMiradorCanvas({
  paused,
  reducedMotion,
}: MobileMiradorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    useContinuumStore.getState().updateStats({
      tier: 0,
      backend: 'canvas2d-mobile',
      drawCalls: 0,
    });

    let rafId: number | null = null;
    let frameCount = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(canvas.clientWidth || window.innerWidth, 320);
      const h = Math.max(canvas.clientHeight || window.innerHeight, 320);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let dims = resize();

    const drawSteppedTerrace = (
      side: -1 | 1,
      baseY: number,
      width: number,
      height: number,
      tiers: number,
      litAlpha: number,
    ) => {
      const cx = dims.w * 0.5;
      const tierH = height / tiers;
      for (let i = 0; i < tiers; i += 1) {
        const inset = i * (width * 0.065);
        const y = baseY - (i + 1) * tierH;
        const innerX = side === -1 ? cx - dims.w * 0.1 - inset : cx + dims.w * 0.1 + inset;
        const outerX = side === -1 ? 0 : dims.w;
        const x = Math.min(innerX, outerX);
        const w = Math.abs(outerX - innerX);

        ctx.fillStyle = i % 2 === 0 ? '#23201d' : '#1d1b18';
        ctx.fillRect(x, y, w, tierH + 0.5);

        // Arista rasante dorada Monet en el escalón expuesto al canal central
        ctx.fillStyle = `rgba(217, 182, 130, ${litAlpha * (0.55 + 0.45 * (i / tiers))})`;
        const rimW = Math.max(3, width * 0.045);
        ctx.fillRect(side === -1 ? innerX - rimW : innerX, y, rimW, tierH);
      }
    };

    const drawFrame = (timeSec: number) => {
      const { w, h } = dims;
      const horizonY = h * 0.38;

      // 1. Cielo atmosférico Monet (paridad cromática kv01)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#5a5b58');
      skyGrad.addColorStop(0.55, '#9d9485');
      skyGrad.addColorStop(1, '#d7c3a2');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, horizonY + 2);

      // Halo solar rasante derecho
      const sunGrad = ctx.createRadialGradient(
        w * 0.64,
        horizonY * 0.96,
        4,
        w * 0.64,
        horizonY * 0.96,
        w * 0.68,
      );
      sunGrad.addColorStop(0, 'rgba(236, 211, 169, 0.55)');
      sunGrad.addColorStop(0.55, 'rgba(217, 182, 130, 0.18)');
      sunGrad.addColorStop(1, 'rgba(217, 182, 130, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, horizonY + 2);

      // 2. Agua oscura reflectante
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      waterGrad.addColorStop(0, '#998b75');
      waterGrad.addColorStop(0.16, '#3c362e');
      waterGrad.addColorStop(0.45, '#191714');
      waterGrad.addColorStop(1, '#100f0d');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Reflejo solar central en el canal
      const colGrad = ctx.createRadialGradient(
        w * 0.5,
        horizonY + h * 0.14,
        6,
        w * 0.5,
        horizonY + h * 0.16,
        w * 0.42,
      );
      colGrad.addColorStop(0, 'rgba(217, 182, 130, 0.34)');
      colGrad.addColorStop(0.6, 'rgba(217, 182, 130, 0.08)');
      colGrad.addColorStop(1, 'rgba(217, 182, 130, 0)');
      ctx.fillStyle = colGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // 3. Estratos escalonados simétricos (fuga central)
      drawSteppedTerrace(-1, horizonY + h * 0.05, w * 0.36, h * 0.14, 7, 0.58);
      drawSteppedTerrace(1, horizonY + h * 0.05, w * 0.36, h * 0.14, 7, 0.32);

      // Ondas calmas horizontales en el agua
      ctx.strokeStyle = 'rgba(217, 182, 130, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i += 1) {
        const ry = horizonY + 18 + i * ((h - horizonY) * 0.09);
        const shift = Math.sin(timeSec * 0.7 + i * 1.1) * 14;
        ctx.beginPath();
        ctx.moveTo(w * 0.25 + shift, ry);
        ctx.lineTo(w * 0.75 + shift, ry);
        ctx.stroke();
      }
    };

    drawFrame(0);

    if (paused || reducedMotion) {
      return;
    }

    let last = 0;
    const loop = (now: number) => {
      if (now - last >= 33) {
        last = now;
        frameCount += 1;
        drawFrame(now * 0.001);
        if (frameCount % 30 === 0) {
          useContinuumStore.getState().updateStats({ rafFrames: frameCount });
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    const onResize = () => {
      dims = resize();
      drawFrame(performance.now() * 0.001);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [paused, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-mobile-mirador="canvas2d"
      className="h-full w-full block"
    />
  );
}
