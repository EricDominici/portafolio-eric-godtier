import * as THREE from 'three';

export interface WaterUniforms {
  uTime: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uDeepColor: { value: THREE.Color };
  uPlanarMap: { value: THREE.Texture | null };
  uTextureMatrix: { value: THREE.Matrix4 };
  uUsePlanar: { value: number }; // 1.0 en Tier 2, 0.0 en Tier 1 (cero recompilación de shader)
  uRippleStrength: { value: number };
  uFresnelPower: { value: number };
}

/**
 * Agua oscura de basalto con soporte dual Tier 2 (planar RT 0.45x a 30Hz)
 * y Tier 1 (reflejo analítico + distorsión sin recompilar shaders).
 */
export function createWaterMaterial(
  sunDir: THREE.Vector3,
  rippleStrength: number,
  fresnelPower: number,
): {
  material: THREE.ShaderMaterial;
  uniforms: WaterUniforms;
} {
  const uniforms: WaterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDir.clone().normalize() },
    uSunColor: { value: new THREE.Color('#e2c493') },
    uHorizonColor: { value: new THREE.Color('#b6a58c') },
    uDeepColor: { value: new THREE.Color('#0f0e0c') },
    uPlanarMap: { value: null },
    uTextureMatrix: { value: new THREE.Matrix4() },
    uUsePlanar: { value: 1.0 },
    uRippleStrength: { value: rippleStrength },
    uFresnelPower: { value: fresnelPower },
  };

  const material = new THREE.ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: /* glsl */ `
      uniform mat4 uTextureMatrix;
      varying vec3 vWorldPos;
      varying vec4 vReflectUv;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vReflectUv = uTextureMatrix * worldPos;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uDeepColor;
      uniform sampler2D uPlanarMap;
      uniform float uUsePlanar;
      uniform float uRippleStrength;
      uniform float uFresnelPower;

      varying vec3 vWorldPos;
      varying vec4 vReflectUv;

      float ign(vec2 p) {
        return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
      }

      // Perturbación suave de 2 octavas horizontales (ondas calmas de kv01)
      vec2 waterRipples(vec2 xz, float t) {
        float w1 = sin(xz.y * 2.8 + t * 0.45 + sin(xz.x * 0.65) * 1.1);
        float w2 = cos(xz.y * 5.4 - t * 0.32 + xz.x * 0.9);
        float nx = (w1 * 0.35 + w2 * 0.25) * uRippleStrength;
        float nz = (w1 * 0.65 + w2 * 0.45) * uRippleStrength;
        return vec2(nx, nz);
      }

      void main() {
        vec3 viewVec = cameraPosition - vWorldPos;
        float dist = length(viewVec);
        vec3 V = normalize(viewVec);

        vec2 ripple = waterRipples(vWorldPos.xz, uTime);
        vec3 N = normalize(vec3(ripple.x * 1.4, 1.0, ripple.y * 2.2));

        // Fresnel de Schlick (F0 = 0.025 para agua calma)
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = 0.025 + (1.0 - 0.025) * pow(1.0 - ndotv, uFresnelPower);

        // Reflejo planar real (Tier 2) o analítico (Tier 1)
        vec3 reflColor;
        if (uUsePlanar > 0.5) {
          vec2 projUv = vReflectUv.xy / max(vReflectUv.w, 0.0001);
          float distAtten = clamp(dist / 28.0, 0.18, 1.0);
          vec2 distortedUv = clamp(projUv + ripple * (0.55 + 0.65 * distAtten), 0.002, 0.998);
          // Suavizado ligero dependiente de distancia (depth-blur barato en 3 taps)
          float blur = 0.0022 * distAtten;
          vec3 r0 = texture2D(uPlanarMap, distortedUv).rgb;
          vec3 r1 = texture2D(uPlanarMap, clamp(distortedUv + vec2(blur, 0.0), 0.002, 0.998)).rgb;
          vec3 r2 = texture2D(uPlanarMap, clamp(distortedUv - vec2(blur, 0.0), 0.002, 0.998)).rgb;
          reflColor = (r0 * 0.5 + r1 * 0.25 + r2 * 0.25);
        } else {
          float horizonMix = smoothstep(4.0, 34.0, dist);
          reflColor = mix(uDeepColor * 1.8, uHorizonColor * 0.72, horizonMix);
        }

        // Columna especular solar alargada Monet (#D9B682) por el canal central
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 72.0) * 0.55;
        float broadGlow = pow(max(dot(N, H), 0.0), 10.0) * 0.22;

        // Oscurecimiento natural en bordes laterales (absorción bajo los estratos)
        float channelFactor = smoothstep(6.2, 1.4, abs(vWorldPos.x));
        vec3 baseWater = mix(uDeepColor * 0.55, uDeepColor * 0.95, channelFactor);

        vec3 color = mix(baseWater, reflColor, clamp(fresnel * 0.86 + 0.34, 0.0, 0.92));
        color += uSunColor * (spec * 0.75 + broadGlow * channelFactor);

        // Niebla de horizonte solo en agua muy lejana para preservar reflejos oscuros en primer plano
        float horizonFog = smoothstep(26.0, 62.0, dist);
        color = mix(color, uHorizonColor * 0.92, horizonFog * 0.78);

        float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;
        gl_FragColor = vec4(color + dither, 1.0);
      }
    `,
  });

  return { material, uniforms };
}
