'use client';

import { Canvas } from '@react-three/fiber';
import { Preload, PerformanceMonitor } from '@react-three/drei';
import { Suspense, useEffect, useState } from 'react';
import HeroParticles from '@/components/canvas/HeroParticles';
import { useWebGLCapability } from '@/lib/useWebGLSupport';
import { useStore } from '@/store/useStore';

export default function Scene() {
  const [dpr, setDpr] = useState<number>(1.5);
  const [contextLost, setContextLost] = useState(false);
  const [isHeroActive, setIsHeroActive] = useState(true);
  const { checked, supported, prefersReducedMotion } = useWebGLCapability();

  useEffect(() => {
    const syncHeroActive = (progress: number) => {
      const nextActive = progress < 0.32;
      setIsHeroActive((current) => (current === nextActive ? current : nextActive));
    };

    syncHeroActive(useStore.getState().scrollProgress);
    return useStore.subscribe((state) => {
      syncHeroActive(state.scrollProgress);
    });
  }, []);

  // Fallback limpio cuando WebGL no está disponible, perdió contexto o el usuario pide reducir movimiento
  if (!checked || !supported || prefersReducedMotion || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_35%,rgba(0,240,255,0.12),rgba(5,5,5,0)_55%)]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        frameloop={isHeroActive ? 'always' : 'demand'}
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={dpr}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const domElement = gl.domElement;
          const handleContextLost = (event: Event) => {
            event.preventDefault();
            setContextLost(true);
          };
          domElement.addEventListener('webglcontextlost', handleContextLost, {
            once: true,
          });
        }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(1.5)}
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={['#050505', 5, 40]} />
            <HeroParticles />
            <Preload all />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
