import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  CANONICAL_LOOKDEV_PRESET,
  type LookdevPreset,
} from '@/config/lookdev-presets';
import { evaluateCameraRig } from '@/engine/math/cameraRig';
import { generateBasaltStrataLayout } from '@/engine/math/layout';
import { buildSpatialPickingGrid, type SpatialPickingGrid } from '@/engine/math/picking';
import { stepCriticallyDampedSpring, type SpringState } from '@/engine/math/spring';
import {
  createPerfGuard,
  stepPerfGuard,
  type PerfGuardState,
} from '@/engine/math/tier';
import { createBasaltMaterial, type BasaltUniforms } from '@/engine/shaders/basalt';
import { createFilmicOverlayPass, type PostUniforms } from '@/engine/shaders/post';
import { createSkyMaterial, type SkyUniforms } from '@/engine/shaders/sky';
import { createWaterMaterial, type WaterUniforms } from '@/engine/shaders/water';
import type { EngineStats, GraphicsTier } from '@/lib/engineBridge';

const LAYER_REFLECTED = 0;
const LAYER_MAIN_ONLY = 1;
const PLANAR_SCALE = 0.45;

export interface PolymathEngineCallbacks {
  onStats?: (stats: Partial<EngineStats>) => void;
  onContextLost?: () => void;
}

function sunDirectionFromAngles(azimuth: number, elevation: number): THREE.Vector3 {
  const cosEl = Math.cos(elevation);
  return new THREE.Vector3(
    Math.sin(azimuth) * cosEl,
    Math.sin(elevation),
    -Math.cos(azimuth) * cosEl,
  ).normalize();
}

/**
 * Motor WebGL2 imperativo de «El Continuo» (Three.js 0.184.0).
 * - AgXToneMapping + SRGBColorSpace (cero ACESFilmic, cero WebGPU/TSL, cero EffectComposer)
 * - 1 InstancedMesh biselado (RoundedBoxGeometry) + onBeforeCompile
 * - Reflejo planar selectivo 0.45x a 30Hz en Tier 2 / analítico en Tier 1 (solo uniforms)
 * - Idempotente bajo React StrictMode, 0 rAF en pause(), 0 leaks en dispose()
 */
export class PolymathEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: PolymathEngineCallbacks;
  private preset: LookdevPreset = { ...CANONICAL_LOOKDEV_PRESET };
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private reflectCamera: THREE.PerspectiveCamera | null = null;
  private planarRt: THREE.WebGLRenderTarget | null = null;

  private skyUniforms: SkyUniforms | null = null;
  private basaltUniforms: BasaltUniforms | null = null;
  private waterUniforms: WaterUniforms | null = null;
  private postUniforms: PostUniforms | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private postPass: ReturnType<typeof createFilmicOverlayPass> | null = null;
  private pickingGrid: SpatialPickingGrid | null = null;

  private readonly disposables: Array<{ dispose: () => void }> = [];

  private rafId: number | null = null;
  private disposed = false;
  private paused = false;
  private frozenCanonical = false;

  private tier: GraphicsTier = 2;
  private maxTier: GraphicsTier = 2;
  private perfGuard: PerfGuardState = createPerfGuard(2);

  private elapsedSec = 0;
  private lastTimestamp = 0;
  private frameCounter = 0;
  private rafFrames = 0;
  private fpsSamples = 0;
  private fpsAccumSec = 0;
  private measuredFps = 60;

  private scrollSpring: SpringState = { value: 0, velocity: 0 };
  private pointerXSpring: SpringState = { value: 0, velocity: 0 };
  private pointerYSpring: SpringState = { value: 0, velocity: 0 };
  private targetScroll = 0;
  private targetPointerX = 0;
  private targetPointerY = 0;

  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastWidth = 0;

  private readonly boundResize = () => this.scheduleResize();
  private readonly boundScroll = () => this.syncScrollTarget();
  private readonly boundPointerMove = (e: PointerEvent) => this.onPointerMove(e);
  private readonly boundContextLost = (e: Event) => this.handleContextLost(e);
  private readonly boundContextRestored = () => this.handleContextRestored();

  constructor(
    container: HTMLElement,
    initialTier: GraphicsTier,
    callbacks: PolymathEngineCallbacks = {},
  ) {
    this.container = container;
    this.tier = initialTier === 0 ? 1 : initialTier;
    this.maxTier = this.tier;
    this.perfGuard = createPerfGuard(this.tier);
    this.callbacks = callbacks;
  }

  public init(): boolean {
    if (this.disposed || this.renderer) return true;

    const width = Math.max(this.container.clientWidth || window.innerWidth, 320);
    const height = Math.max(this.container.clientHeight || window.innerHeight, 320);
    this.lastWidth = width;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        depth: true,
      });
    } catch {
      return false;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = this.preset.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    this.container.appendChild(canvas);

    canvas.addEventListener('webglcontextlost', this.boundContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.boundContextRestored, false);

    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.2, 160);
    camera.layers.enable(LAYER_REFLECTED);
    camera.layers.enable(LAYER_MAIN_ONLY);
    this.camera = camera;

    const reflectCamera = new THREE.PerspectiveCamera(38, width / height, 0.2, 160);
    reflectCamera.layers.set(LAYER_REFLECTED);
    this.reflectCamera = reflectCamera;

    const sunDir = sunDirectionFromAngles(
      this.preset.sunAzimuth,
      this.preset.sunElevation,
    );

    // 1. Iluminación Monet (luz rasante cálida + hemisférica pizarra/basalto)
    const sunLight = new THREE.DirectionalLight('#f0d3a2', this.preset.sunIntensity);
    sunLight.position.copy(sunDir).multiplyScalar(32);
    sunLight.layers.enableAll();
    scene.add(sunLight);
    this.sunLight = sunLight;

    const fillLight = new THREE.DirectionalLight('#6b727a', 0.55);
    fillLight.position.set(-18, 9, 10);
    fillLight.layers.enableAll();
    scene.add(fillLight);

    const hemiLight = new THREE.HemisphereLight(
      '#b8aa95',
      '#1e1c19',
      this.preset.ambientIntensity,
    );
    hemiLight.layers.enableAll();
    scene.add(hemiLight);
    this.hemiLight = hemiLight;

    // 2. Domo atmosférico (1 draw call, capa reflejada)
    const skyGeo = new THREE.SphereGeometry(95, 32, 20);
    const { material: skyMat, uniforms: skyUniforms } = createSkyMaterial(sunDir);
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.layers.set(LAYER_REFLECTED);
    scene.add(skyMesh);
    this.skyUniforms = skyUniforms;
    this.disposables.push(skyGeo, skyMat);

    // 3. Estratos de basalto biselados en 1 único InstancedMesh (1 draw call)
    const { instances } = generateBasaltStrataLayout(1829);
    this.pickingGrid = buildSpatialPickingGrid(instances, 2.0);

    const slabGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.055);
    const { material: basaltMat, uniforms: basaltUniforms } = createBasaltMaterial(
      sunDir,
      this.preset.fogDensity,
      this.preset.fogHeightFalloff,
      this.preset.waveAmplitude,
    );
    const instancedBasalt = new THREE.InstancedMesh(
      slabGeo,
      basaltMat,
      instances.length,
    );
    instancedBasalt.layers.set(LAYER_REFLECTED);
    instancedBasalt.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < instances.length; i += 1) {
      const inst = instances[i]!;
      dummy.position.set(inst.x, inst.y, inst.z);
      dummy.scale.set(inst.scaleX, inst.scaleY, inst.scaleZ);
      dummy.updateMatrix();
      instancedBasalt.setMatrixAt(i, dummy.matrix);

      const s = inst.shade;
      color.setRGB(0.22 * s, 0.205 * s, 0.188 * s);
      instancedBasalt.setColorAt(i, color);
    }
    instancedBasalt.instanceMatrix.needsUpdate = true;
    if (instancedBasalt.instanceColor) {
      instancedBasalt.instanceColor.needsUpdate = true;
    }

    scene.add(instancedBasalt);
    this.basaltUniforms = basaltUniforms;
    this.disposables.push(slabGeo, basaltMat);

    // 4. Planar Reflection RenderTarget 0.45x (solo activo en Tier 2 a 30Hz)
    const rtW = Math.max(128, Math.floor(width * PLANAR_SCALE));
    const rtH = Math.max(128, Math.floor(height * PLANAR_SCALE));
    const planarRt = new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
    });
    this.planarRt = planarRt;
    this.disposables.push(planarRt);

    // 5. Plano de agua basalto (1 draw call, LAYER_MAIN_ONLY para no auto-reflejarse)
    const waterGeo = new THREE.PlaneGeometry(140, 140);
    waterGeo.rotateX(-Math.PI / 2);
    const { material: waterMat, uniforms: waterUniforms } = createWaterMaterial(
      sunDir,
      this.preset.waterRippleStrength,
      this.preset.waterFresnelPower,
    );
    waterUniforms.uPlanarMap.value = planarRt.texture;
    waterUniforms.uUsePlanar.value = this.tier === 2 ? 1.0 : 0.0;

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = 0;
    waterMesh.layers.set(LAYER_MAIN_ONLY);
    scene.add(waterMesh);
    this.waterUniforms = waterUniforms;
    this.disposables.push(waterGeo, waterMat);

    // 6. Haz de luz rasante Monet aditivo barato (1 draw call)
    const beamGeo = new THREE.PlaneGeometry(16, 7);
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#e2c493') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float horiz = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
          float vert = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float alpha = horiz * vert * 0.065;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(1.8, 2.4, -14.0);
    beamMesh.layers.set(LAYER_MAIN_ONLY);
    scene.add(beamMesh);
    this.disposables.push(beamGeo, beamMat);

    // 7. Pasada única de acabado fílmico (viñeta + grano + scrim inferior, 1 draw call)
    const postPass = createFilmicOverlayPass(
      this.preset.grainStrength,
      this.preset.vignetteStrength,
    );
    this.postPass = postPass;
    this.postUniforms = postPass.uniforms;
    this.disposables.push(postPass.geometry, postPass.material);

    // Listeners de scroll nativo, puntero y resize debounced
    window.addEventListener('resize', this.boundResize, { passive: true });
    window.addEventListener('scroll', this.boundScroll, { passive: true });
    window.addEventListener('pointermove', this.boundPointerMove, { passive: true });
    this.syncScrollTarget();

    // Render inmediato del frame inicial (t = 0) para evitar flash vacío
    this.renderFrame(0.016, true);
    this.emitStats();

    if (!this.paused) {
      this.startLoop();
    }

    return true;
  }

  public getPreset(): LookdevPreset {
    return { ...this.preset };
  }

  public setPreset(partial: Partial<LookdevPreset>): void {
    this.preset = { ...this.preset, ...partial };
    const sunDir = sunDirectionFromAngles(
      this.preset.sunAzimuth,
      this.preset.sunElevation,
    );

    if (this.renderer) {
      this.renderer.toneMappingExposure = this.preset.exposure;
    }
    if (this.sunLight) {
      this.sunLight.intensity = this.preset.sunIntensity;
      this.sunLight.position.copy(sunDir).multiplyScalar(32);
    }
    if (this.hemiLight) {
      this.hemiLight.intensity = this.preset.ambientIntensity;
    }
    if (this.skyUniforms) {
      this.skyUniforms.uSunDir.value.copy(sunDir);
    }
    if (this.basaltUniforms) {
      this.basaltUniforms.uSunDir.value.copy(sunDir);
      this.basaltUniforms.uFogDensity.value = this.preset.fogDensity;
      this.basaltUniforms.uFogHeightFalloff.value = this.preset.fogHeightFalloff;
      this.basaltUniforms.uWaveAmplitude.value = this.preset.waveAmplitude;
    }
    if (this.waterUniforms) {
      this.waterUniforms.uSunDir.value.copy(sunDir);
      this.waterUniforms.uRippleStrength.value = this.preset.waterRippleStrength;
      this.waterUniforms.uFresnelPower.value = this.preset.waterFresnelPower;
    }
    if (this.postUniforms) {
      this.postUniforms.uGrainStrength.value = this.preset.grainStrength;
      this.postUniforms.uVignetteStrength.value = this.preset.vignetteStrength;
    }

    if (this.frozenCanonical || this.paused) {
      this.renderFrame(0, true);
    }
  }

  public setTier(nextTier: GraphicsTier): void {
    if (nextTier === 0) {
      this.pause();
      return;
    }
    this.tier = nextTier;
    if (this.waterUniforms) {
      this.waterUniforms.uUsePlanar.value = nextTier === 2 ? 1.0 : 0.0;
    }
    this.emitStats();
  }

  public triggerWave(originX = 0, originZ = 4.2): void {
    if (!this.basaltUniforms) return;
    this.basaltUniforms.uWaveOrigin.value.set(originX, originZ);
    this.basaltUniforms.uWaveTime.value = 0.001;
  }

  /**
   * Congela el motor en el frame canónico exacto t = 0 (kv01) para QA/Lookdev A/B.
   */
  public freezeCanonicalFrame(): void {
    this.frozenCanonical = true;
    this.elapsedSec = 0;
    this.scrollSpring = { value: 0, velocity: 0 };
    this.pointerXSpring = { value: 0, velocity: 0 };
    this.pointerYSpring = { value: 0, velocity: 0 };
    this.targetScroll = 0;
    this.targetPointerX = 0;
    this.targetPointerY = 0;
    if (this.waterUniforms) {
      this.waterUniforms.uTime.value = 0;
    }
    if (this.postUniforms) {
      this.postUniforms.uTime.value = 0;
    }
    this.renderFrame(0, true);
    this.emitStats();
  }

  public pause(): void {
    this.paused = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.emitStats();
  }

  public resume(): void {
    if (this.disposed) return;
    this.paused = false;
    this.lastTimestamp = 0;
    this.startLoop();
    this.emitStats();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.pause();

    if (this.resizeTimer) {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('scroll', this.boundScroll);
    window.removeEventListener('pointermove', this.boundPointerMove);

    for (const item of this.disposables) {
      item.dispose();
    }
    this.disposables.length = 0;

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('webglcontextlost', this.boundContextLost);
      canvas.removeEventListener('webglcontextrestored', this.boundContextRestored);
      this.renderer.dispose();
      canvas.remove();
      this.renderer = null;
    }

    this.scene = null;
    this.camera = null;
    this.reflectCamera = null;
    this.planarRt = null;
    this.pickingGrid = null;
  }

  private startLoop(): void {
    if (this.rafId !== null || this.paused || this.disposed) return;
    const tick = (now: number) => {
      if (this.paused || this.disposed) {
        this.rafId = null;
        return;
      }

      const rawDtMs = this.lastTimestamp > 0 ? now - this.lastTimestamp : 16.67;
      this.lastTimestamp = now;
      const dtSec = Math.min(Math.max(rawDtMs / 1000, 0.001), 0.05);

      this.rafFrames += 1;
      this.fpsSamples += 1;
      this.fpsAccumSec += dtSec;
      if (this.fpsAccumSec >= 0.5) {
        this.measuredFps = Math.round(this.fpsSamples / this.fpsAccumSec);
        this.fpsSamples = 0;
        this.fpsAccumSec = 0;
        this.emitStats();
      }

      // Histéresis automática Tier 2 <-> Tier 1 sin recompilar shaders
      if (!this.frozenCanonical) {
        const guardRes = stepPerfGuard(this.perfGuard, rawDtMs, this.maxTier);
        this.perfGuard = guardRes.nextState;
        if (guardRes.changed) {
          this.setTier(this.perfGuard.currentTier);
        }
      }

      this.renderFrame(dtSec, false);
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private renderFrame(dtSec: number, forcePlanar: boolean): void {
    const renderer = this.renderer;
    const scene = this.scene;
    const camera = this.camera;
    const reflectCamera = this.reflectCamera;
    const planarRt = this.planarRt;
    if (!renderer || !scene || !camera || !reflectCamera || !planarRt) return;

    if (!this.frozenCanonical) {
      this.elapsedSec += dtSec;
      this.scrollSpring = stepCriticallyDampedSpring(
        this.scrollSpring,
        this.targetScroll,
        dtSec,
        7.5,
      ).next;
      this.pointerXSpring = stepCriticallyDampedSpring(
        this.pointerXSpring,
        this.targetPointerX,
        dtSec,
        5.5,
      ).next;
      this.pointerYSpring = stepCriticallyDampedSpring(
        this.pointerYSpring,
        this.targetPointerY,
        dtSec,
        5.5,
      ).next;
    }

    const pose = evaluateCameraRig(
      this.scrollSpring.value,
      this.pointerXSpring.value,
      this.pointerYSpring.value,
    );
    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    camera.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);
    camera.updateMatrixWorld();

    if (this.waterUniforms) {
      this.waterUniforms.uTime.value = this.elapsedSec;
    }
    if (this.postUniforms) {
      this.postUniforms.uTime.value = this.elapsedSec;
    }
    if (this.basaltUniforms && this.basaltUniforms.uWaveTime.value > 0) {
      this.basaltUniforms.uWaveTime.value += dtSec;
      if (
        this.basaltUniforms.uWaveTime.value >=
        this.basaltUniforms.uWaveDuration.value
      ) {
        this.basaltUniforms.uWaveTime.value = 0;
      }
    }

    renderer.info.autoReset = false;
    renderer.info.reset();

    // Pasada planar selectiva (Tier 2: 0.45x a 30Hz = cada 2 frames)
    const shouldRenderPlanar =
      this.tier === 2 && (forcePlanar || this.frameCounter % 2 === 0);

    if (shouldRenderPlanar && this.waterUniforms) {
      reflectCamera.fov = camera.fov;
      reflectCamera.aspect = camera.aspect;
      reflectCamera.position.set(
        camera.position.x,
        -camera.position.y,
        camera.position.z,
      );
      reflectCamera.lookAt(pose.lookAt.x, -pose.lookAt.y, pose.lookAt.z);
      reflectCamera.updateProjectionMatrix();
      reflectCamera.updateMatrixWorld();

      const bias = new THREE.Matrix4().set(
        0.5, 0.0, 0.0, 0.5,
        0.0, 0.5, 0.0, 0.5,
        0.0, 0.0, 0.5, 0.5,
        0.0, 0.0, 0.0, 1.0,
      );
      bias.multiply(reflectCamera.projectionMatrix);
      bias.multiply(reflectCamera.matrixWorldInverse);
      this.waterUniforms.uTextureMatrix.value.copy(bias);

      renderer.setRenderTarget(planarRt);
      renderer.clear(true, true, false);
      renderer.render(scene, reflectCamera);
      renderer.setRenderTarget(null);
    }

    // Pasada principal
    renderer.clear(true, true, false);
    renderer.render(scene, camera);

    // Pasada única de acabado fílmico (viñeta + grano + scrim inferior)
    if (this.postPass) {
      renderer.render(this.postPass.scene, this.postPass.camera);
    }

    this.frameCounter += 1;
  }

  private emitStats(): void {
    const info = this.renderer?.info;
    this.callbacks.onStats?.({
      tier: this.tier,
      paused: this.paused,
      rafFrames: this.rafFrames,
      drawCalls: info ? info.render.calls : 0,
      geometries: info ? info.memory.geometries : 0,
      textures: info ? info.memory.textures : 0,
      fps: this.measuredFps,
      backend: 'webgl2',
    });
  }

  private syncScrollTarget(): void {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    this.targetScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  }

  private onPointerMove(e: PointerEvent): void {
    if (e.pointerType !== 'mouse') return;
    this.targetPointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    this.targetPointerY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
  }

  private scheduleResize(): void {
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      if (this.disposed || !this.renderer || !this.camera || !this.planarRt) {
        return;
      }
      const width = Math.max(this.container.clientWidth || window.innerWidth, 320);
      const height = Math.max(this.container.clientHeight || window.innerHeight, 320);
      // Evita realocar framebuffers en cambios menores de altura por barra URL
      if (Math.abs(width - this.lastWidth) < 2 && height < window.innerHeight) {
        return;
      }
      this.lastWidth = width;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.planarRt.setSize(
        Math.max(128, Math.floor(width * PLANAR_SCALE)),
        Math.max(128, Math.floor(height * PLANAR_SCALE)),
      );
      this.renderFrame(0, true);
    }, 150);
  }

  private handleContextLost(e: Event): void {
    e.preventDefault();
    this.pause();
    this.callbacks.onContextLost?.();
  }

  private handleContextRestored(): void {
    if (!this.disposed) {
      this.renderFrame(0, true);
      this.resume();
    }
  }
}
