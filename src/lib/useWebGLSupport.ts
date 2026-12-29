'use client';

import { useEffect, useState } from 'react';

interface WebGLCapability {
  checked: boolean;
  supported: boolean;
  prefersReducedMotion: boolean;
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext('webgl');
    return context !== null;
  } catch {
    return false;
  }
}

export function useWebGLCapability(): WebGLCapability {
  const [capability, setCapability] = useState<WebGLCapability>({
    checked: false,
    supported: false,
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const supported = detectWebGLSupport();

    const sync = () => {
      setCapability({
        checked: true,
        supported,
        prefersReducedMotion: motionQuery.matches,
      });
    };

    sync();
    motionQuery.addEventListener('change', sync);
    return () => {
      motionQuery.removeEventListener('change', sync);
    };
  }, []);

  return capability;
}
