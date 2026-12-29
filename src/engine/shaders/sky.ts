import * as THREE from 'three';

export interface SkyUniforms {
  uSunDir: { value: THREE.Vector3 };
  uZenithColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunGlowColor: { value: THREE.Color };
  uMistColor: { value: THREE.Color };
}

/**
 * Domo atmosférico Monet con scattering Mie, siluetas suaves de cordillera
 * en el horizonte y dithering IGN para cero banding de 8 bits.
 */
export function createSkyMaterial(sunDir: THREE.Vector3): {
  material: THREE.ShaderMaterial;
  uniforms: SkyUniforms;
} {
  const uniforms: SkyUniforms = {
    uSunDir: { value: sunDir.clone().normalize() },
    uZenithColor: { value: new THREE.Color('#777c82') },
    uHorizonColor: { value: new THREE.Color('#ddd0bc') },
    uSunGlowColor: { value: new THREE.Color('#ecd6b0') },
    uMistColor: { value: new THREE.Color('#b0aaa0') },
  };

  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunGlowColor;
      uniform vec3 uMistColor;

      varying vec3 vWorldDir;

      float ign(vec2 p) {
        return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
      }

      float ridgeNoise(float x) {
        return sin(x * 3.1) * 0.45 + sin(x * 7.3 + 1.4) * 0.25 + sin(x * 13.7 + 2.9) * 0.12;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, 0.0, 1.0);

        // Degradado atmosférico calibrado a kv01 (pizarra arriba -> bruma dorada en horizonte)
        float horizonBand = pow(1.0 - elev, 2.35);
        vec3 sky = mix(uZenithColor, uMistColor, smoothstep(0.0, 0.65, horizonBand));
        sky = mix(sky, uHorizonColor, smoothstep(0.42, 1.0, horizonBand));

        // Mie in-scattering cálido hacia el sol rasante Monet
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float wideGlow = pow(sunDot, 2.4) * 0.42 * (0.4 + 0.6 * horizonBand);
        float coreGlow = pow(sunDot, 12.0) * 0.45 * horizonBand;
        sky += uSunGlowColor * (wideGlow + coreGlow);

        // Cordilleras suaves distantes en perspectiva atmosférica sobre el horizonte
        float azimuth = atan(dir.x, -dir.z);
        float farRidge = 0.036 + 0.022 * ridgeNoise(azimuth * 1.4 + 0.6);
        float nearRidge = 0.018 + 0.015 * ridgeNoise(azimuth * 2.1 - 0.8);

        if (dir.y > 0.0 && dir.y < farRidge) {
          float ridgeFade = smoothstep(farRidge, farRidge - 0.008, dir.y);
          vec3 farColor = mix(uMistColor * 0.88, uHorizonColor * 0.92, 0.45 + 0.35 * sunDot);
          sky = mix(sky, farColor, ridgeFade * 0.55);
        }
        if (dir.y > 0.0 && dir.y < nearRidge) {
          float ridgeFade2 = smoothstep(nearRidge, nearRidge - 0.006, dir.y);
          vec3 nearColor = mix(uMistColor * 0.72, uHorizonColor * 0.78, 0.3 + 0.35 * sunDot);
          sky = mix(sky, nearColor, ridgeFade2 * 0.68);
        }

        // Dithering azul/IGN anti-banding
        float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;
        gl_FragColor = vec4(sky + dither, 1.0);
      }
    `,
  });

  return { material, uniforms };
}
