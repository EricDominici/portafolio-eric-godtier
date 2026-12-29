import * as THREE from 'three';

export interface WaterUniforms extends Record<string, THREE.IUniform> {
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
 * Agua oscura de basalto en espacio lineal HDR con AgXToneMapping + sRGB unificados:
 * - Tier 2: reflejo planar RT HalfFloat 0.45x a 30Hz + depth-blur
 * - Tier 1: reflejo analítico con silueta de terrazas + canal dorado (cero recompilación)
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
    uSunColor: { value: new THREE.Color('#e6c998') },
    uHorizonColor: { value: new THREE.Color('#bfb099') },
    uDeepColor: { value: new THREE.Color('#0c0b0a') },
    uPlanarMap: { value: null },
    uTextureMatrix: { value: new THREE.Matrix4() },
    uUsePlanar: { value: 1.0 },
    uRippleStrength: { value: rippleStrength },
    uFresnelPower: { value: fresnelPower },
  };

  const material = new THREE.ShaderMaterial({
    toneMapped: true,
    uniforms,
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

      vec2 waterRipples(vec2 xz, float t) {
        float w1 = sin(xz.y * 2.8 + t * 0.45 + sin(xz.x * 0.65) * 1.1);
        float w2 = cos(xz.y * 5.4 - t * 0.32 + xz.x * 0.9);
        return vec2(
          (w1 * 0.35 + w2 * 0.25) * uRippleStrength,
          (w1 * 0.65 + w2 * 0.45) * uRippleStrength
        );
      }

      void main() {
        vec3 viewVec = cameraPosition - vWorldPos;
        float dist = length(viewVec);
        vec3 V = normalize(viewVec);

        vec2 ripple = waterRipples(vWorldPos.xz, uTime);
        vec3 N = normalize(vec3(ripple.x * 1.4, 1.0, ripple.y * 2.2));

        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = 0.025 + (1.0 - 0.025) * pow(1.0 - ndotv, uFresnelPower);
        float channelFactor = smoothstep(5.8, 1.4, abs(vWorldPos.x));

        vec3 reflColor;
        if (uUsePlanar > 0.5) {
          vec2 projUv = vReflectUv.xy / max(vReflectUv.w, 0.0001);
          float distAtten = clamp(dist / 28.0, 0.18, 1.0);
          vec2 distortedUv = clamp(projUv + ripple * (0.55 + 0.65 * distAtten), 0.002, 0.998);
          float blur = 0.002 * distAtten;
          vec3 r0 = texture2D(uPlanarMap, distortedUv).rgb;
          vec3 r1 = texture2D(uPlanarMap, clamp(distortedUv + vec2(blur, 0.0), 0.002, 0.998)).rgb;
          vec3 r2 = texture2D(uPlanarMap, clamp(distortedUv - vec2(blur, 0.0), 0.002, 0.998)).rgb;
          reflColor = (r0 * 0.5 + r1 * 0.25 + r2 * 0.25);
        } else {
          // Tier 1 analítico: silueta oscura bajo las pirámides + cielo reflejado en el canal central
          float horizonMix = smoothstep(4.0, 32.0, dist);
          vec3 canalSky = mix(uDeepColor * 2.4, uHorizonColor * 0.85, horizonMix);
          reflColor = mix(uDeepColor * 0.65, canalSky, channelFactor);
        }

        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 76.0) * 0.65;
        float broadGlow = pow(max(dot(N, H), 0.0), 10.0) * 0.24;

        vec3 baseWater = mix(uDeepColor * 0.55, uDeepColor * 0.95, channelFactor);
        vec3 color = mix(baseWater, reflColor, clamp(fresnel * 0.88 + 0.30, 0.0, 0.92));
        color += uSunColor * (spec * 0.78 + broadGlow * channelFactor);

        float horizonFog = smoothstep(26.0, 62.0, dist);
        color = mix(color, uHorizonColor * 0.92, horizonFog * 0.78);

        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
      }
    `,
  });

  return { material, uniforms };
}
