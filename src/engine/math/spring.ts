export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Integrador analítico de resorte críticamente amortiguado (zeta = 1).
 * Determinista, dt-clamped y con sleep-on-settle para 0% CPU en reposo.
 */
export function stepCriticallyDampedSpring(
  state: SpringState,
  target: number,
  dtSeconds: number,
  omega = 8.0,
  epsilon = 0.0005,
): { next: SpringState; settled: boolean } {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
  const delta = state.value - target;

  if (Math.abs(delta) < epsilon && Math.abs(state.velocity) < epsilon) {
    return {
      next: { value: target, velocity: 0 },
      settled: true,
    };
  }

  const exp = Math.exp(-omega * dt);
  const temp = (state.velocity + omega * delta) * dt;
  const nextVelocity = (state.velocity - omega * temp) * exp;
  const nextValue = target + (delta + temp) * exp;

  const settled =
    Math.abs(nextValue - target) < epsilon && Math.abs(nextVelocity) < epsilon;

  return {
    next: settled
      ? { value: target, velocity: 0 }
      : { value: nextValue, velocity: nextVelocity },
    settled,
  };
}
