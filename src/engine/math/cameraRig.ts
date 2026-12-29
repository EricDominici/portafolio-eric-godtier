export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraPose {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
}

/**
 * Puntos de control de la spline de cámara sobre scrollY nativo [0..1].
 * t = 0 corresponde exactamente al frame canónico kv01 (El Mirador):
 * horizonte al ~37% superior, fuga central rafaelesca, canal de agua frontal.
 */
const POSITION_KNOTS: readonly Vec3[] = [
  { x: 0.0, y: 2.65, z: 22.8 }, // t = 0.00: Escala 0 — El Mirador (kv01: canal de agua amplio abajo)
  { x: -1.6, y: 3.1, z: 8.5 },  // t = 0.33: Meseta M1 / M2
  { x: 1.5, y: 3.3, z: -5.5 },  // t = 0.66: Meseta M3 / M4
  { x: 0.0, y: 4.1, z: -18.0 }, // t = 1.00: Horizonte "En Formación"
];

const LOOKAT_KNOTS: readonly Vec3[] = [
  { x: 0.0, y: 2.25, z: -24.0 }, // t = 0.00: horizonte al ~48% y cumbres al ~37% como kv01
  { x: -0.6, y: 2.1, z: -16.0 },
  { x: 0.5, y: 2.0, z: -28.0 },
  { x: 0.0, y: 2.7, z: -48.0 },
];

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleSpline(knots: readonly Vec3[], progress: number): Vec3 {
  const clamped = Math.min(Math.max(progress, 0), 1);
  const segments = knots.length - 1;
  const scaled = clamped * segments;
  const idx = Math.min(Math.floor(scaled), segments - 1);
  const localT = scaled - idx;

  const p0 = knots[Math.max(0, idx - 1)]!;
  const p1 = knots[idx]!;
  const p2 = knots[Math.min(knots.length - 1, idx + 1)]!;
  const p3 = knots[Math.min(knots.length - 1, idx + 2)]!;

  return {
    x: catmullRom(p0.x, p1.x, p2.x, p3.x, localT),
    y: catmullRom(p0.y, p1.y, p2.y, p3.y, localT),
    z: catmullRom(p0.z, p1.z, p2.z, p3.z, localT),
  };
}

export function evaluateCameraRig(
  scrollProgress: number,
  pointerOffsetX = 0,
  pointerOffsetY = 0,
): CameraPose {
  const pos = sampleSpline(POSITION_KNOTS, scrollProgress);
  const target = sampleSpline(LOOKAT_KNOTS, scrollProgress);

  const clampedX = Math.min(Math.max(pointerOffsetX, -1), 1);
  const clampedY = Math.min(Math.max(pointerOffsetY, -1), 1);

  return {
    position: {
      x: pos.x + clampedX * 0.45,
      y: pos.y + clampedY * 0.18,
      z: pos.z,
    },
    lookAt: target,
    fov: 38,
  };
}
