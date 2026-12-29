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
 * Material PBR de basalto volcánico (onBeforeCompile + customProgramCacheKey):
 * - 1 sola evaluación fbm2 por fragmento reutilizada para albedo, roughness y bump (dFdx/dFdy)
 * - Banda húmeda capilar en línea de agua (y < 0.28) + AO analítico de contacto
 * - Rim lighting direccional Monet real
 * - Height Fog + Mie in-scattering inyectado ANTES de AgXToneMapping (#include <fog_fragment>)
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
    uWaveOrigin: { value: new THREE.Vector2(0, 4.8) },
    uWaveTime: { value: 0 },
    uWaveDuration: { value: 1.8 },
    uWaveAmplitude: { value: waveAmplitude },
  };

  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#34312d'),
    roughness: 0.85,
    metalness: 0.05,
  });

  material.customProgramCacheKey = () => 'continuum-basalt-v2-agx';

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
          float n000 = hash31(i);
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
          return mix(
            mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
            mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
            f.z
          );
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
        // 1 sola evaluación de fbm2 por fragmento reutilizada en albedo, roughness y bump
        float basaltGrain = fbm2(vWorldPos * vec3(1.9, 3.6, 1.9));
        float strataBand = smoothstep(0.0, 0.14, fract(vWorldPos.y / 0.28));
        float contactAO = mix(0.54, 1.0, smoothstep(0.0, 0.42, vWorldPos.y));
        float wetBand = 1.0 - smoothstep(0.0, 0.28, vWorldPos.y);

        diffuseColor.rgb *= mix(0.84, 1.14, basaltGrain);
        diffuseColor.rgb *= mix(0.80, 1.0, strataBand);
        diffuseColor.rgb *= contactAO;
        diffuseColor.rgb *= mix(1.0, 0.56, wetBand);
        diffuseColor.rgb += uSunColor * max(vWaveLift, 0.0) * 0.55;
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = mix(0.56, 0.92, basaltGrain);
        roughnessFactor = mix(roughnessFactor, 0.16, wetBand);
        `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        #include <normal_fragment_maps>
        // Micro-relieve / bump procedural usando derivadas en espacio pantalla sin lookups extra
        vec3 dPosX = dFdx(vWorldPos);
        vec3 dPosY = dFdy(vWorldPos);
        float dGrainX = dFdx(basaltGrain);
        float dGrainY = dFdy(basaltGrain);
        normal = normalize(normal - (dPosX * dGrainX + dPosY * dGrainY) * 0.45);
        `,
      )
      .replace(
        '#include <fog_fragment>',
        /* glsl */ `
        // Rim lighting direccional Monet + Height Fog ANTES de AgXToneMapping
        vec3 viewDirW = normalize(cameraPosition - vWorldPos);
        float camDist = length(cameraPosition - vWorldPos);
        float sunAlign = max(dot(-viewDirW, normalize(uSunDir)), 0.0);

        float fresnelRim = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
        gl_FragColor.rgb += uSunColor * fresnelRim * (0.08 + 0.18 * sunAlign);

        float heightFactor = exp(-max(vWorldPos.y, 0.0) * uFogHeightFalloff);
        float fogAmount = 1.0 - exp(-camDist * uFogDensity * (0.45 + 0.55 * heightFactor));
        fogAmount = clamp(fogAmount, 0.0, 0.90);

        vec3 fogCol = mix(uFogColor, uSunColor, pow(sunAlign, 4.0) * 0.48);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogCol, fogAmount);
        #include <fog_fragment>
        `,
      );
  };

  return { material, uniforms };
}
