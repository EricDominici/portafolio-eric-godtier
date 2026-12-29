'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';
import { createSeededRandom } from '@/lib/random';

const PARTICLE_COUNT = 8000;

const vertexShader = `
uniform float uProgress;
uniform float uTime;
attribute vec3 aTargetPosition;
varying float vProgress;

void main() {
  vec3 pos = position;

  // Caos controlado basado en tiempo que se aplaca al ordenar la estructura
  pos.x += sin(uTime * 0.5 + position.y * 5.0) * 0.1 * (1.0 - uProgress);
  pos.y += cos(uTime * 0.3 + position.x * 5.0) * 0.1 * (1.0 - uProgress);
  pos.z += sin(uTime * 0.4 + position.z * 5.0) * 0.1 * (1.0 - uProgress);

  vec3 finalPos = mix(pos, aTargetPosition, uProgress);
  vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);

  gl_PointSize = (15.0 / max(-mvPosition.z, 0.5)) * (1.0 + uProgress * 1.5);
  gl_Position = projectionMatrix * mvPosition;

  vProgress = uProgress;
}
`;

const fragmentShader = `
varying float vProgress;
uniform float uOpacity;

void main() {
  vec3 colorChaos = vec3(0.4, 0.4, 0.4);
  vec3 colorOrder = vec3(0.0, 0.94, 1.0);

  vec3 finalColor = mix(colorChaos, colorOrder, vProgress);

  float distanceToCenter = max(distance(gl_PointCoord, vec2(0.5)), 0.001);
  if (distanceToCenter > 0.5) discard;

  float alpha = clamp(0.05 / distanceToCenter - 0.1, 0.0, 1.0);
  gl_FragColor = vec4(finalColor, alpha * uOpacity);
}
`;

export default function HeroParticles() {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, targetPositions] = useMemo(() => {
    const rand = createSeededRandom(42);
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const target = new Float32Array(PARTICLE_COUNT * 3);

    const gridSize = Math.floor(Math.cbrt(PARTICLE_COUNT));
    const spacing = 0.16;
    const offset = (gridSize * spacing) / 2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Posición inicial: esfera dispersa (caos)
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(rand() * 2 - 1);
      const r = 2 + rand() * 4;

      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // Posición objetivo: cubo estructurado (orden)
      const x = i % gridSize;
      const y = Math.floor(i / gridSize) % gridSize;
      const z = Math.floor(i / (gridSize * gridSize));

      target[i * 3 + 0] = x * spacing - offset;
      target[i * 3 + 1] = y * spacing - offset;
      target[i * 3 + 2] = z * spacing - offset;
    }

    return [pos, target];
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uOpacity: { value: 1 },
    }),
    [],
  );

  useFrame((state) => {
    const shader = shaderRef.current;
    const group = groupRef.current;
    const points = pointsRef.current;
    if (!shader || !group || !points) return;

    const rawProgress = useStore.getState().scrollProgress;
    const targetOpacity = rawProgress < 0.28 ? 1.0 - rawProgress / 0.28 : 0.0;

    shader.uniforms.uOpacity.value +=
      (targetOpacity - shader.uniforms.uOpacity.value) * 0.1;

    // Evitar trabajo innecesario de GPU cuando el Hero ya salió de pantalla
    const isVisible = shader.uniforms.uOpacity.value > 0.005;
    points.visible = isVisible;
    if (!isVisible) return;

    shader.uniforms.uTime.value = state.clock.elapsedTime;

    const localProgress = Math.min(rawProgress * 4.0, 1.0);
    shader.uniforms.uProgress.value +=
      (localProgress - shader.uniforms.uProgress.value) * 0.05;

    group.rotation.y = state.clock.elapsedTime * 0.05;
    group.rotation.x = state.clock.elapsedTime * 0.02;
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute
            attach="attributes-aTargetPosition"
            args={[targetPositions, 3]}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={shaderRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
