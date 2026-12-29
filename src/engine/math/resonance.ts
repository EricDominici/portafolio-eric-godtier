export interface WavePulse {
  originX: number;
  originZ: number;
  elapsedSec: number;
  durationSec: number;
  amplitude: number;
}

/**
 * Onda física de interferencia: sin(d*k - w*t) * exp(-d*alpha) con envolvente temporal.
 */
export function evaluateResonanceWave(
  x: number,
  z: number,
  pulse: WavePulse,
): number {
  if (pulse.elapsedSec <= 0 || pulse.elapsedSec >= pulse.durationSec) {
    return 0;
  }

  const dx = x - pulse.originX;
  const dz = z - pulse.originZ;
  const dist = Math.hypot(dx, dz);

  const speed = 16.0;
  const waveFront = pulse.elapsedSec * speed;
  if (dist > waveFront + 3.0) {
    return 0;
  }

  const envelope = Math.sin((pulse.elapsedSec / pulse.durationSec) * Math.PI);
  const spatialDecay = Math.exp(-dist * 0.085);
  const ring = Math.exp(-Math.pow((dist - waveFront) * 0.35, 2));
  const oscillation = Math.sin(dist * 1.4 - pulse.elapsedSec * 9.5);

  return pulse.amplitude * envelope * spatialDecay * (0.45 * oscillation + 0.55) * ring;
}
