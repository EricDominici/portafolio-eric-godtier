'use client';

import { useSyncExternalStore } from 'react';

export type GraphicsTier = 0 | 1 | 2;

export interface EngineStats {
  tier: GraphicsTier;
  paused: boolean;
  rafFrames: number;
  drawCalls: number;
  geometries: number;
  textures: number;
  fps: number;
  backend: 'tier0-dom' | 'canvas2d-mobile' | 'webgl2' | 'layered-kv01';
}

export interface ContinuumState {
  sanctuaryDepth: number;
  visitedSlugs: string[];
  resonanceCount: number;
  activeResonanceSlug: string | null;
  tierOverride: GraphicsTier | null;
  stats: EngineStats;
}

const INITIAL_STATS: EngineStats = {
  tier: 0,
  paused: false,
  rafFrames: 0,
  drawCalls: 0,
  geometries: 0,
  textures: 0,
  fps: 0,
  backend: 'tier0-dom',
};

let state: ContinuumState = {
  sanctuaryDepth: 0,
  visitedSlugs: ['mirador'],
  resonanceCount: 0,
  activeResonanceSlug: null,
  tierOverride: null,
  stats: INITIAL_STATS,
};

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ContinuumState {
  return state;
}

export const continuumStore = {
  getState: (): ContinuumState => state,
  enterSanctuary: (slug?: string): void => {
    const visitedSlugs =
      slug && !state.visitedSlugs.includes(slug)
        ? [...state.visitedSlugs, slug]
        : state.visitedSlugs;
    state = {
      ...state,
      sanctuaryDepth: state.sanctuaryDepth + 1,
      visitedSlugs,
      stats: { ...state.stats, paused: true },
    };
    emit();
  },
  leaveSanctuary: (): void => {
    const nextDepth = Math.max(0, state.sanctuaryDepth - 1);
    state = {
      ...state,
      sanctuaryDepth: nextDepth,
      stats: { ...state.stats, paused: nextDepth > 0 },
    };
    emit();
  },
  markVisited: (slug: string): void => {
    if (state.visitedSlugs.includes(slug)) return;
    state = { ...state, visitedSlugs: [...state.visitedSlugs, slug] };
    emit();
  },
  triggerResonance: (slug: string | null): void => {
    state = {
      ...state,
      activeResonanceSlug: slug,
      resonanceCount: slug ? state.resonanceCount + 1 : state.resonanceCount,
    };
    emit();
  },
  setTierOverride: (tier: GraphicsTier | null): void => {
    state = { ...state, tierOverride: tier };
    emit();
  },
  updateStats: (partial: Partial<EngineStats>): void => {
    state = { ...state, stats: { ...state.stats, ...partial } };
    emit();
  },
};

export function useContinuumSelector<T>(
  selector: (snapshot: ContinuumState) => T,
): T {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return selector(snapshot);
}
