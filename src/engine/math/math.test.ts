import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createPerfGuard,
  resolveInitialTier,
  stepPerfGuard,
} from '@/engine/math/tier';
import { stepCriticallyDampedSpring } from '@/engine/math/spring';
import { evaluateCameraRig } from '@/engine/math/cameraRig';
import { generateBasaltStrataLayout } from '@/engine/math/layout';
import { buildSpatialPickingGrid, pickInstanceAtXZ } from '@/engine/math/picking';
import { evaluateResonanceWave } from '@/engine/math/resonance';

describe('engine/math/tier — Capacidad e Histéresis', () => {
  it('asigna Tier 0 en móvil < 768px, reduced-motion o sin WebGL2', () => {
    assert.equal(
      resolveInitialTier({
        viewportWidth: 390,
        coarsePointer: true,
        prefersReducedMotion: false,
        webgl2Supported: true,
      }),
      0,
    );
    assert.equal(
      resolveInitialTier({
        viewportWidth: 1440,
        coarsePointer: false,
        prefersReducedMotion: true,
        webgl2Supported: true,
      }),
      0,
    );
    assert.equal(
      resolveInitialTier({
        viewportWidth: 1440,
        coarsePointer: false,
        prefersReducedMotion: false,
        webgl2Supported: false,
      }),
      0,
    );
  });

  it('asigna Tier 1 en tablet >= 768px coarse y Tier 2 en desktop GPU', () => {
    assert.equal(
      resolveInitialTier({
        viewportWidth: 1024,
        coarsePointer: true,
        prefersReducedMotion: false,
        webgl2Supported: true,
      }),
      1,
    );
    assert.equal(
      resolveInitialTier({
        viewportWidth: 1344,
        coarsePointer: false,
        prefersReducedMotion: false,
        webgl2Supported: true,
      }),
      2,
    );
  });

  it('degrada Tier 2 -> Tier 1 tras >22ms sostenidos 1.5s y recupera tras <15.5ms por 5s (máx 2 transiciones)', () => {
    let state = createPerfGuard(2);
    // 1.5s a 25ms/frame = 60 frames
    for (let i = 0; i < 65; i += 1) {
      state = stepPerfGuard(state, 25).nextState;
    }
    assert.equal(state.currentTier, 1);
    assert.equal(state.transitions, 1);

    // 5.0s a 12ms/frame = ~420 frames
    for (let i = 0; i < 425; i += 1) {
      state = stepPerfGuard(state, 12).nextState;
    }
    assert.equal(state.currentTier, 2);
    assert.equal(state.transitions, 2);

    // Tercer intento bloqueado por tope MAX_TRANSITIONS = 2
    for (let i = 0; i < 80; i += 1) {
      state = stepPerfGuard(state, 30).nextState;
    }
    assert.equal(state.currentTier, 2);
    assert.equal(state.transitions, 2);
  });
});

describe('engine/math/spring — Resorte críticamente amortiguado', () => {
  it('converge al objetivo sin overshoot y entra en sleep-on-settle', () => {
    let state = { value: 0, velocity: 0 };
    let settled = false;
    for (let i = 0; i < 180; i += 1) {
      const res = stepCriticallyDampedSpring(state, 1.0, 1 / 60, 10.0);
      state = res.next;
      assert.ok(state.value <= 1.0001, `Overshoot inesperado: ${state.value}`);
      if (res.settled) {
        settled = true;
        break;
      }
    }
    assert.equal(settled, true);
    assert.equal(state.value, 1.0);
    assert.equal(state.velocity, 0);
  });
});

describe('engine/math/cameraRig — Spline sobre scrollY nativo', () => {
  it('fija el encuadre canónico kv01 en t=0 y avanza en Z al descender', () => {
    const start = evaluateCameraRig(0);
    const end = evaluateCameraRig(1);
    assert.equal(start.position.x, 0);
    assert.ok(start.position.z > 10);
    assert.ok(end.position.z < start.position.z);
  });
});

describe('engine/math/layout & picking — Estratos deterministas y grid CPU', () => {
  it('genera layout determinista con luminancia acotada ±6% y resuelve picking', () => {
    const l1 = generateBasaltStrataLayout(1829);
    const l2 = generateBasaltStrataLayout(1829);
    assert.equal(l1.instances.length, l2.instances.length);
    assert.ok(l1.instances.length > 120 && l1.instances.length < 1500);

    for (const inst of l1.instances) {
      assert.ok(inst.shade >= 0.94 && inst.shade <= 1.06);
    }

    const grid = buildSpatialPickingGrid(l1.instances);
    const sample = l1.instances[0]!;
    const hit = pickInstanceAtXZ(grid, sample.x, sample.z);
    assert.ok(hit !== null);
    assert.equal(hit.plateauSlug, sample.plateauSlug);
  });
});

describe('engine/math/resonance — Onda física de interferencia', () => {
  it('retorna 0 fuera de ventana temporal y produce pulso atenuado dentro del frente', () => {
    assert.equal(
      evaluateResonanceWave(0, 0, {
        originX: 0,
        originZ: 0,
        elapsedSec: 0,
        durationSec: 1.5,
        amplitude: 0.4,
      }),
      0,
    );

    const near = evaluateResonanceWave(4, 0, {
      originX: 0,
      originZ: 0,
      elapsedSec: 0.25,
      durationSec: 1.5,
      amplitude: 0.5,
    });
    assert.ok(Math.abs(near) > 0.01);
  });
});
