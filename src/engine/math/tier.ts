import type { GraphicsTier } from '@/lib/engineBridge';

export interface TierCapabilities {
  viewportWidth: number;
  coarsePointer: boolean;
  prefersReducedMotion: boolean;
  webgl2Supported: boolean;
  saveData?: boolean;
  deviceMemoryGb?: number;
}

/**
 * Regla de capacidad SSOT:
 * - < 768px, reduced-motion, saveData o sin WebGL2 -> Tier 0 (0 bytes de 3D)
 * - >= 768px con pointer coarse (tablet/iPad) o <= 4GB RAM -> Tier 1 (sin planar RT)
 * - >= 768px desktop pointer fine con WebGL2 -> Tier 2 (planar RT 0.45x a 30Hz)
 */
export function resolveInitialTier(cap: TierCapabilities): GraphicsTier {
  if (
    cap.viewportWidth < 768 ||
    cap.prefersReducedMotion ||
    !cap.webgl2Supported ||
    cap.saveData === true
  ) {
    return 0;
  }

  if (cap.coarsePointer || (cap.deviceMemoryGb !== undefined && cap.deviceMemoryGb <= 4)) {
    return 1;
  }

  return 2;
}

export interface PerfGuardState {
  currentTier: GraphicsTier;
  highFrameTimeMs: number;
  lowFrameTimeMs: number;
  transitions: number;
}

const DOWNGRADE_THRESHOLD_MS = 22.0;
const DOWNGRADE_HOLD_MS = 1500;
const UPGRADE_THRESHOLD_MS = 15.5;
const UPGRADE_HOLD_MS = 5000;
const MAX_TRANSITIONS = 2;

export function createPerfGuard(initialTier: GraphicsTier): PerfGuardState {
  return {
    currentTier: initialTier,
    highFrameTimeMs: 0,
    lowFrameTimeMs: 0,
    transitions: 0,
  };
}

/**
 * Histéresis estricta:
 * - Baja Tier 2 -> Tier 1 si frametime > 22ms durante 1.5s continuos.
 * - Sube Tier 1 -> Tier 2 solo si frametime < 15.5ms durante 5.0s continuos.
 * - Máximo 2 transiciones para evitar oscilación infinita.
 * - Nunca cambia shaders en caliente; solo uniforms / flag de planar RT.
 */
export function stepPerfGuard(
  state: PerfGuardState,
  frameDeltaMs: number,
  maxAllowedTier: GraphicsTier = 2,
): { nextState: PerfGuardState; changed: boolean } {
  if (state.currentTier === 0 || state.transitions >= MAX_TRANSITIONS) {
    return { nextState: state, changed: false };
  }

  const clampedDt = Math.min(Math.max(frameDeltaMs, 0), 100);
  let { currentTier, highFrameTimeMs, lowFrameTimeMs, transitions } = state;
  let changed = false;

  if (currentTier === 2) {
    if (clampedDt > DOWNGRADE_THRESHOLD_MS) {
      highFrameTimeMs += clampedDt;
      lowFrameTimeMs = 0;
      if (highFrameTimeMs >= DOWNGRADE_HOLD_MS) {
        currentTier = 1;
        highFrameTimeMs = 0;
        transitions += 1;
        changed = true;
      }
    } else {
      highFrameTimeMs = 0;
    }
  } else if (currentTier === 1 && maxAllowedTier === 2) {
    if (clampedDt < UPGRADE_THRESHOLD_MS) {
      lowFrameTimeMs += clampedDt;
      highFrameTimeMs = 0;
      if (lowFrameTimeMs >= UPGRADE_HOLD_MS) {
        currentTier = 2;
        lowFrameTimeMs = 0;
        transitions += 1;
        changed = true;
      }
    } else {
      lowFrameTimeMs = 0;
    }
  }

  return {
    nextState: { currentTier, highFrameTimeMs, lowFrameTimeMs, transitions },
    changed,
  };
}
