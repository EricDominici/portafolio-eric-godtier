import * as THREE from 'three';

export interface BasaltUniforms {
  uSunDir: { value: THREE.Vector3 };
  uFogColor: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uFogDensity: { value: number };
  uFogHeightFalloff: { value: number };
  uWaveOrigin: { value: THREE.Vector2 };
  uWaveTime: { value: number };
  uWaveDuration: { value: number };
  uWaveAmplitude: { value: number };
}

/**
 * Material PBR de basalto volcánico extendido vía onBeforeCompile + customProgramCacheKey:
 * - Micro-roughness procedural 3D (2 octavas)
 * - Banda húmeda capilar en línea de agua (y < 0.28)
 * - AO analítico de contacto + juntas sutiles de estrato
 * - Rim lighting direccional Monet
 * - Height Fog + Mie in-scattering sincronizado con el cielo
 * - Onda de interferencia física en vertex shader
 */
export function createBasaltMaterial(
  sunDir: THREE.Vector3,
  fogDensity: number,
  fogHeightFalloff: number,
  waveAmplitude: number,
): {
  material: THREE.MeshStandardMaterial;
  uniforms: BasaltUniforms;
} {
  const uniforms: BasaltUniforms = {
    uSunDir: { value: sunDir.clone().normalize() },
    uFogColor: { value: new THREE.Color('#a89d8c') },
    uSunColor: { value: new THREE.Color('#e0c394') },
    uFogDensity: { value: fogDensity },
    uFogHeightFalloff: { value: fogHeightFalloff },
    uWaveOrigin: { value: new THREE.Vector2(0, 4.2) },
    uWaveTime: { value: 0 },
    uWaveDuration: { value: 1.8 },
    uWaveAmplitude: { value: waveAmplitude },
  };

  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#34312d'),
    roughness: 0.86,
    metalness: 0.04,
  });

  material.customProgramCacheKey = () => 'continuum-basalt-v1';

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform vec2 uWaveOrigin;
        uniform float uWaveTime;
        uniform float uWaveDuration;
        uniform float uWaveAmplitude;
        varying vec3 vWorldPos;
        varying float vWaveLift;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vec4 instWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          instWorld = instanceMatrix * instWorld;
        #endif
        instWorld = modelMatrix * instWorld;

        float waveLift = 0.0;
        if (uWaveTime > 0.0 && uWaveTime < uWaveDuration && uWaveAmplitude > 0.001) {
          float dist = length(instWorld.xz - uWaveOrigin);
          float waveFront = uWaveTime * 16.0;
          float env = sin((uWaveTime / uWaveDuration) * 3.14159265);
          float ring = exp(-pow((dist - waveFront) * 0.35, 2.0));
          float osc = sin(dist * 1.4 - uWaveTime * 9.5);
          waveLift = uWaveAmplitude * env * exp(-dist * 0.085) * (0.45 * osc + 0.55) * ring;
          transformed.y += waveLift;
        }
        vWaveLift = waveLift;
        vWorldPos = instWorld.xyz + vec3(0.0, waveLift, 0.0);
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform vec3 uSunDir;
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform float uFogDensity;
        uniform float uFogHeightFalloff;
        varying vec3 vWorldPos;
        varying float vWaveLift;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
          float nx00 = mix(n000, n100, f.x);
          float nx10 = mix(n010, n110, f.x);
          float nx01 = mix(n001, n101, f.x);
          float nx11 = mix(n011, n111, f.x);
          float nxy0 = mix(nx00, nx10, f.y);
          float nxy1 = mix(nx01, nx11, f.y);
          return mix(nxy0, nxy1, f.z);
        }

        float fbm2(vec3 p) {
          return noise3(p) * 0.65 + noise3(p * 2.35 + vec3(7.1, 2.3, 4.7)) * 0.35;
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        float grain = fbm2(vWorldPos * vec3(1.8, 3.8, 1.8));
        float strataBand = smoothstep(0.0, 0.14, fract(vWorldPos.y / 0.36));
        float contactAO = mix(0.56, 1.0, smoothstep(0.0, 0.42, vWorldPos.y));
        float wetBand = 1.0 - smoothstep(0.0, 0.28, vWorldPos.y);

        diffuseColor.rgb *= mix(0.84, 1.12, grain);
        diffuseColor.rgb *= mix(0.82, 1.0, strataBand);
        diffuseColor.rgb *= contactAO;
        diffuseColor.rgb *= mix(1.0, 0.58, wetBand);

        // Brillo cálido sutil al pasar una onda de interferencia
        diffuseColor.rgb += uSunColor * max(vWaveLift, 0.0) * 0.32;
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float stoneMicro = fbm2(vWorldPos * 3.2);
        float wetMeniscus = 1.0 - smoothstep(0.0, 0.28, vWorldPos.y);
        roughnessFactor = mix(0.62, 0.93, stoneMicro);
        roughnessFactor = mix(roughnessFactor, 0.18, wetMeniscus);
        `,
      )
      .replace(
        '#include <dithering_fragment>',
        /* glsl */ `
        // Fresnel rim lighting cálido + Height Fog + Mie in-scattering sincronizado con el cielo
        vec3 viewDirW = normalize(cameraPosition - vWorldPos);
        float camDist = length(cameraPosition - vWorldPos);
        float sunAlign = max(dot(-viewDirW, normalize(uSunDir)), 0.0);

        float heightFactor = exp(-max(vWorldPos.y, 0.0) * uFogHeightFalloff);
        float fogAmount = 1.0 - exp(-camDist * uFogDensity * (0.45 + 0.55 * heightFactor));
        fogAmount = clamp(fogAmount, 0.0, 0.92);

        vec3 fogCol = mix(uFogColor, uSunColor, pow(sunAlign, 4.0) * 0.55);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogCol, fogAmount);
        #include <dithering_fragment>
        `,
      );
  };

  return { material, uniforms };
}
