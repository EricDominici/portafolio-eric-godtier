'use client';

import { create } from 'zustand';

export type GraphicsTier = 0 | 1 | 2;

export interface EngineStats {
  tier: GraphicsTier;
  paused: boolean;
  rafFrames: number;
  drawCalls: number;
  geometries: number;
  textures: number;
  fps: number;
  backend: 'tier0-dom' | 'canvas2d-mobile' | 'webgl2';
}

interface ContinuumState {
  sanctuaryDepth: number;
  visitedSlugs: string[];
  resonanceCount: number;
  activeResonanceSlug: string | null;
  tierOverride: GraphicsTier | null;
  stats: EngineStats;
  enterSanctuary: (slug?: string) => void;
  leaveSanctuary: () => void;
  markVisited: (slug: string) => void;
  triggerResonance: (slug: string | null) => void;
  setTierOverride: (tier: GraphicsTier | null) => void;
  updateStats: (partial: Partial<EngineStats>) => void;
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

export const useContinuumStore = create<ContinuumState>((set) => ({
  sanctuaryDepth: 0,
  visitedSlugs: ['mirador'],
  resonanceCount: 0,
  activeResonanceSlug: null,
  tierOverride: null,
  stats: INITIAL_STATS,
  enterSanctuary: (slug) =>
    set((state) => {
      const nextVisited =
        slug && !state.visitedSlugs.includes(slug)
          ? [...state.visitedSlugs, slug]
          : state.visitedSlugs;
      return {
        sanctuaryDepth: state.sanctuaryDepth + 1,
        visitedSlugs: nextVisited,
        stats: { ...state.stats, paused: true },
      };
    }),
  leaveSanctuary: () =>
    set((state) => {
      const nextDepth = Math.max(0, state.sanctuaryDepth - 1);
      return {
        sanctuaryDepth: nextDepth,
        stats: { ...state.stats, paused: nextDepth > 0 },
      };
    }),
  markVisited: (slug) =>
    set((state) =>
      state.visitedSlugs.includes(slug)
        ? state
        : { visitedSlugs: [...state.visitedSlugs, slug] },
    ),
  triggerResonance: (slug) =>
    set((state) => ({
      activeResonanceSlug: slug,
      resonanceCount: slug ? state.resonanceCount + 1 : state.resonanceCount,
    })),
  setTierOverride: (tier) => set({ tierOverride: tier }),
  updateStats: (partial) =>
    set((state) => ({
      stats: { ...state.stats, ...partial },
    })),
}));
