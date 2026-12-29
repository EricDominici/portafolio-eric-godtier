import * as THREE from 'three';

export interface PostUniforms {
  uTime: { value: number };
  uGrainStrength: { value: number };
  uVignetteStrength: { value: number };
}

/**
 * Pasada única de acabado fílmico (viñeta suave + grano modulado por luminancia + dither)
 * sin EffectComposer: 1 solo draw call aditivo/multiplicativo en pantalla completa.
 */
export function createFilmicOverlayPass(
  grainStrength: number,
  vignetteStrength: number,
): {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  uniforms: PostUniforms;
} {
  const uniforms: PostUniforms = {
    uTime: { value: 0 },
    uGrainStrength: { value: grainStrength },
    uVignetteStrength: { value: vignetteStrength },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uGrainStrength;
      uniform float uVignetteStrength;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        // Viñeta suave solo en bordes inferiores/laterales para no oscurecer el cielo pizarra de kv01
        float lowerWeight = smoothstep(0.95, 0.15, vUv.y);
        float distSq = dot(centered * vec2(0.85, 1.0), centered * vec2(0.85, 1.0));
        float vignette = smoothstep(0.45, 1.65, distSq) * uVignetteStrength * (0.35 + 0.65 * lowerWeight);

        // Oscurecimiento sutil inferior para legibilidad APCA de "Eric Dominici"
        float bottomScrim = smoothstep(0.34, 0.0, vUv.y) * 0.28;

        float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.0) * 100.0) - 0.5) * uGrainStrength;
        float alpha = clamp(vignette + bottomScrim + abs(grain), 0.0, 0.65);

        vec3 tint = grain > 0.0 ? vec3(0.16, 0.15, 0.13) : vec3(0.06, 0.055, 0.05);
        gl_FragColor = vec4(tint, alpha);
      }
    `,
  });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  return { scene, camera, geometry, material, uniforms };
}
