import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';
import { continuumStore } from '@/lib/engineBridge';

export interface TelemetrySnapshot {
  lcpMs: number | null;
  inpMs: number | null;
  cls: number | null;
  longFramesCount: number;
  maxFrameBlockMs: number;
  frameMetricSource: 'LoAF (Chromium)' | 'rAF delta (LoAF N/D en este motor)';
}

/**
 * Suscripción a web-vitals v5 + LoAF (Chromium) con fallback honesto a rAF delta
 * en Safari/Firefox. Se carga únicamente cuando el usuario abre </> X-Ray.
 */
export function startLiveTelemetry(
  onUpdate: (snapshot: TelemetrySnapshot) => void,
): () => void {
  const state: TelemetrySnapshot = {
    lcpMs: null,
    inpMs: null,
    cls: null,
    longFramesCount: 0,
    maxFrameBlockMs: 0,
    frameMetricSource: 'rAF delta (LoAF N/D en este motor)',
  };

  const emit = () => onUpdate({ ...state });

  const handleVital = (metric: Metric) => {
    if (metric.name === 'LCP') state.lcpMs = Math.round(metric.value);
    if (metric.name === 'INP') state.inpMs = Math.round(metric.value);
    if (metric.name === 'CLS') state.cls = Number(metric.value.toFixed(4));
    emit();
  };

  onLCP(handleVital, { reportAllChanges: true });
  onINP(handleVital, { reportAllChanges: true });
  onCLS(handleVital, { reportAllChanges: true });

  let loafObserver: PerformanceObserver | null = null;
  let rafId: number | null = null;

  const supportsLoaf =
    typeof PerformanceObserver !== 'undefined' &&
    Array.isArray(PerformanceObserver.supportedEntryTypes) &&
    PerformanceObserver.supportedEntryTypes.includes('long-animation-frame');

  if (supportsLoaf) {
    state.frameMetricSource = 'LoAF (Chromium)';
    try {
      loafObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            state.longFramesCount += 1;
            state.maxFrameBlockMs = Math.max(
              state.maxFrameBlockMs,
              Math.round(entry.duration),
            );
          }
        }
        emit();
      });
      loafObserver.observe({ type: 'long-animation-frame', buffered: true });
    } catch {
      state.frameMetricSource = 'rAF delta (LoAF N/D en este motor)';
    }
  } else {
    let last = performance.now();
    const monitor = (now: number) => {
      if (continuumStore.getState().sanctuaryDepth === 0) {
        const delta = now - last;
        if (delta > 50) {
          state.longFramesCount += 1;
          state.maxFrameBlockMs = Math.max(
            state.maxFrameBlockMs,
            Math.round(delta),
          );
          emit();
        }
      }
      last = now;
      rafId = requestAnimationFrame(monitor);
    };
    rafId = requestAnimationFrame(monitor);
  }

  emit();

  return () => {
    loafObserver?.disconnect();
    if (rafId !== null) cancelAnimationFrame(rafId);
  };
}
