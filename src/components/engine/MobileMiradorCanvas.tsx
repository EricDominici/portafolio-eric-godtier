'use client';

import { useEffect } from 'react';
import { continuumStore } from '@/lib/engineBridge';

interface MobileMiradorCanvasProps {
  paused: boolean;
  reducedMotion: boolean;
}

/**
 * Mirador Móvil / Tier 0 (<= 12 KB gz, 0 bytes de Three.js):
 * - Usa el asset optimizado derivado directamente de kv01 (/mirador-kv01.jpg)
 *   para paridad 100% museo e instant LCP, con scrim atmosférico inferior.
 * - Cero loop rAF infinito drenando batería (0% CPU en reposo).
 */
export function MobileMiradorCanvas({
  paused,
  reducedMotion,
}: MobileMiradorCanvasProps) {
  useEffect(() => {
    continuumStore.updateStats({
      tier: 0,
      backend: 'canvas2d-mobile',
      drawCalls: 0,
      paused,
      rafFrames: 0,
    });
  }, [paused, reducedMotion]);

  return (
    <div
      data-mobile-mirador="canvas2d"
      className="relative h-full w-full overflow-hidden bg-territory"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mirador-kv01.jpg"
        alt=""
        fetchPriority="high"
        decoding="async"
        className="h-full w-full object-cover object-[50%_38%]"
      />
      {/* Scrim suave inferior para garantizar legibilidad APCA de "Eric Dominici" y CTAs */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,21,19,0.28) 0%, rgba(22,21,19,0.06) 36%, rgba(22,21,19,0.52) 68%, rgba(22,21,19,0.94) 100%)',
        }}
      />
    </div>
  );
}
