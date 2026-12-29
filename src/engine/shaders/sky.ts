import * as THREE from 'three';

export interface SkyUniforms extends Record<string, THREE.IUniform> {
  uSunDir: { value: THREE.Vector3 };
  uZenithColor: { value: THREE.Color };
  uHorizonColor: { value: THREE.Color };
  uSunGlowColor: { value: THREE.Color };
  uMistColor: { value: THREE.Color };
}

/**
 * Domo atmosférico Monet en espacio lineal HDR con scattering Mie,
 * cordilleras suaves en perspectiva atmosférica, AgXToneMapping y sRGB unificados.
 */
export function createSkyMaterial(sunDir: THREE.Vector3): {
  material: THREE.ShaderMaterial;
  uniforms: SkyUniforms;
} {
  const uniforms: SkyUniforms = {
    uSunDir: { value: sunDir.clone().normalize() },
    uZenithColor: { value: new THREE.Color('#6f747a') },
    uHorizonColor: { value: new THREE.Color('#d8cab4') },
    uSunGlowColor: { value: new THREE.Color('#f0d8af') },
    uMistColor: { value: new THREE.Color('#a69f95') },
  };

  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: true,
    uniforms,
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

        float horizonBand = pow(1.0 - elev, 2.35);
        vec3 sky = mix(uZenithColor, uMistColor, smoothstep(0.0, 0.65, horizonBand));
        sky = mix(sky, uHorizonColor, smoothstep(0.42, 1.0, horizonBand));

        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float wideGlow = pow(sunDot, 2.5) * 0.36 * (0.4 + 0.6 * horizonBand);
        float coreGlow = pow(sunDot, 12.0) * 0.55 * horizonBand;
        sky += uSunGlowColor * (wideGlow + coreGlow);

        float azimuth = atan(dir.x, -dir.z);
        float farRidge = 0.036 + 0.022 * ridgeNoise(azimuth * 1.4 + 0.6);
        float nearRidge = 0.018 + 0.015 * ridgeNoise(azimuth * 2.1 - 0.8);

        if (dir.y > 0.0 && dir.y < farRidge) {
          float ridgeFade = smoothstep(farRidge, farRidge - 0.008, dir.y);
          vec3 farColor = mix(uMistColor * 0.84, uHorizonColor * 0.90, 0.45 + 0.35 * sunDot);
          sky = mix(sky, farColor, ridgeFade * 0.58);
        }
        if (dir.y > 0.0 && dir.y < nearRidge) {
          float ridgeFade2 = smoothstep(nearRidge, nearRidge - 0.006, dir.y);
          vec3 nearColor = mix(uMistColor * 0.68, uHorizonColor * 0.76, 0.3 + 0.35 * sunDot);
          sky = mix(sky, nearColor, ridgeFade2 * 0.70);
        }

        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
      }
    `,
  });

  return { material, uniforms };
}
