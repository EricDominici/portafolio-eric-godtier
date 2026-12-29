'use client';

import {
  type ComponentRef,
  type MouseEvent,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, QuadraticBezierLine, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useScroll } from 'framer-motion';
import { createSeededRandom } from '@/lib/random';
import { useWebGLCapability } from '@/lib/useWebGLSupport';

type Vec3Tuple = [number, number, number];
type LineInstance =
  | ComponentRef<typeof Line>
  | ComponentRef<typeof QuadraticBezierLine>;

interface ClusterNode {
  id: string;
  label: string;
  pos: Vec3Tuple;
  hemisphere: 'logical' | 'creative';
  color: string;
}

const CLUSTERS: readonly ClusterNode[] = [
  // LÓGICOS (Izquierda) - Cyan
  { id: 'l10', label: 'Patrones de Diseño', pos: [-7, 6, -1], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l1', label: 'Arquitectura de Sistemas', pos: [-5, 4.5, 1], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l8', label: 'DevOps & CI/CD', pos: [-8.5, 3, 0], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l2', label: 'Estructuras de Datos', pos: [-6, 1.5, 2], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l6', label: 'Bases de Datos Relacionales', pos: [-9, 0, -1], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l3', label: 'Algoritmos CORE', pos: [-5.5, -1.5, 0], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l4', label: 'Sistemas Escalables', pos: [-8, -3, 1], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l11', label: 'Seguridad & Criptografía', pos: [-10, -4.5, -1], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l5', label: 'Ingeniería de Software', pos: [-6, -6, 2], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l7', label: 'Infraestructura Cloud', pos: [-8.5, -7.5, 0], hemisphere: 'logical', color: '#00ffff' },
  { id: 'l9', label: 'Optimización de Rendimiento', pos: [-5, -9, 1], hemisphere: 'logical', color: '#00ffff' },

  // CREATIVOS (Derecha) - Naranja
  { id: 'c10', label: 'Identidad de Marca', pos: [7, 6, -1], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c1', label: 'Estética Visual', pos: [5, 4.5, 1], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c8', label: 'Microinteracciones', pos: [8.5, 3, 0], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c6', label: 'Dirección de Arte', pos: [6, 1.5, -2], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c2', label: 'Narrativa Expandida', pos: [9, 0, 1], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c11', label: 'Composición Espacial', pos: [5.5, -1.5, 0], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c3', label: 'Diseño UI/UX', pos: [8, -3, -1], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c4', label: 'Psicología del Usuario', pos: [10, -4.5, 1], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c9', label: 'Pensamiento Lateral', pos: [6, -6, -2], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c7', label: 'Teoría del Color', pos: [8.5, -7.5, 0], hemisphere: 'creative', color: '#ff5a00' },
  { id: 'c5', label: 'Caos Fértil', pos: [5, -9, 1], hemisphere: 'creative', color: '#ff5a00' },
];

const BG_PARTICLES = 1500;

const BG_VERTEX_SHADER = `
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float snoise(vec3 v){
    const vec2  C = vec2(1.0/6.0, 1.0/3.0);
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  attribute float randoms;
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    float speed = 0.2 + (randoms * 0.3);
    pos.y += uTime * speed;
    pos.y = mod(pos.y + 20.0, 40.0) - 20.0;

    float noiseVal = snoise(vec3(pos.x * 0.05, pos.y * 0.05, uTime * 0.05));
    pos.x += noiseVal * 3.0;

    float blend = smoothstep(-5.0, 5.0, pos.x);
    vec3 colorLeft = mix(vec3(0.0, 0.4, 0.8), vec3(0.0, 0.9, 1.0), randoms);
    vec3 colorRight = mix(vec3(0.8, 0.1, 0.0), vec3(1.0, 0.5, 0.0), randoms);
    vColor = mix(colorLeft, colorRight, blend);

    vec2 diff = pos.xy - uMouse;
    float distToMouse = length(diff);
    float repulsion = smoothstep(5.0, 0.0, distToMouse);

    float distToCenter = length(pos.xy);
    float coreProtection = smoothstep(0.0, 3.0, distToCenter);

    vec2 dir = distToMouse > 0.0001 ? diff / distToMouse : vec2(0.0);
    pos.xy += dir * repulsion * 3.0 * coreProtection;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

    float baseSize = 35.0 + (randoms * 40.0);
    gl_PointSize = (baseSize / max(-mvPosition.z, 1.0)) * (1.0 + repulsion * 0.5);

    float fadeY = smoothstep(20.0, 15.0, abs(pos.y));
    float fadeX = smoothstep(20.0, 10.0, abs(pos.x));
    vAlpha = fadeY * fadeX;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BG_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);

    if (dist > 0.5) discard;

    float intensity = smoothstep(0.5, 0.0, dist);
    intensity = pow(intensity, 1.2);

    gl_FragColor = vec4(vColor, clamp(intensity * vAlpha * 1.6, 0.0, 1.0));
  }
`;

function BackgroundParticles() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, randoms } = useMemo(() => {
    const rand = createSeededRandom(1337);
    const pos = new Float32Array(BG_PARTICLES * 3);
    const rnd = new Float32Array(BG_PARTICLES);

    for (let i = 0; i < BG_PARTICLES; i++) {
      pos[i * 3] = (rand() - 0.5) * 40;
      pos[i * 3 + 1] = (rand() - 0.5) * 40;
      pos[i * 3 + 2] = (rand() - 0.5) * 15;
      rnd[i] = rand();
    }

    return { positions: pos, randoms: rnd };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    [],
  );

  useFrame((state) => {
    const material = materialRef.current;
    if (!material) return;

    material.uniforms.uTime.value = state.clock.elapsedTime;
    const targetX = state.pointer.x * 15.0;
    const targetY = state.pointer.y * 15.0;
    material.uniforms.uMouse.value.x +=
      (targetX - material.uniforms.uMouse.value.x) * 0.1;
    material.uniforms.uMouse.value.y +=
      (targetY - material.uniforms.uMouse.value.y) * 0.1;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-randoms" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={BG_VERTEX_SHADER}
        fragmentShader={BG_FRAGMENT_SHADER}
      />
    </points>
  );
}

interface ForegroundNetworkProps {
  scrollRef: RefObject<number>;
  mouseXRef: RefObject<number>;
  instructionRef: RefObject<HTMLDivElement | null>;
}

function ForegroundNetwork({
  scrollRef,
  mouseXRef,
  instructionRef,
}: ForegroundNetworkProps) {
  const lineRefs = useRef<Array<LineInstance | null>>([]);
  const nodeMats = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const htmlRefs = useRef<Array<HTMLDivElement | null>>([]);
  const groupRef = useRef<THREE.Group>(null);

  const smoothProgress = useRef(0);
  const smoothMouseX = useRef(0.5);

  useFrame((state) => {
    smoothProgress.current +=
      (scrollRef.current - smoothProgress.current) * 0.08;
    smoothMouseX.current += (mouseXRef.current - smoothMouseX.current) * 0.05;

    const p = Math.min(1, smoothProgress.current * 1.5);
    const dashOffset = 16 - p * 16;

    for (const line of lineRefs.current) {
      if (line?.material) {
        line.material.dashOffset = dashOffset;
      }
    }

    const elementOpacity = Math.max(0.35, Math.min(1, 0.35 + p * 0.9));
    for (const mat of nodeMats.current) {
      if (mat) mat.opacity = elementOpacity;
    }

    for (const el of htmlRefs.current) {
      if (el) {
        el.style.opacity = elementOpacity.toString();
        el.style.transform = `scale(${0.8 + elementOpacity * 0.2})`;
      }
    }

    if (instructionRef.current) {
      instructionRef.current.style.opacity = Math.max(0, 1.0 - p * 5).toString();
    }

    if (groupRef.current) {
      groupRef.current.rotation.y = (smoothMouseX.current - 0.5) * 0.2;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.2} wireframe />
      </mesh>

      <Html position={[0, -1.2, 0]} center className="pointer-events-none z-50">
        <div className="flex flex-col items-center bg-black/50 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10">
          <div className="text-white text-sm md:text-lg font-serif italic tracking-widest uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.9)] whitespace-nowrap">
            Núcleo de Procesamiento
          </div>
          <div className="text-white/60 text-[8px] md:text-[10px] font-mono tracking-[0.2em] uppercase mt-2 text-center w-48 border-t border-white/20 pt-2 whitespace-nowrap">
            Convergencia Analítico-Creativa
          </div>
        </div>
      </Html>

      {CLUSTERS.map((cluster, index) => {
        const isLogical = cluster.hemisphere === 'logical';
        const midPoint: Vec3Tuple = [
          cluster.pos[0] * 0.5,
          cluster.pos[1] * 0.5 + 4,
          cluster.pos[2] * 0.5,
        ];
        const logicalPoints: Vec3Tuple[] = [
          [0, 0, 0],
          [cluster.pos[0], 0, 0],
          cluster.pos,
        ];

        return (
          <group key={cluster.id}>
            {isLogical ? (
              <Line
                ref={(el) => {
                  lineRefs.current[index] = el;
                }}
                points={logicalPoints}
                color={cluster.color}
                lineWidth={1.5}
                transparent
                opacity={0.8}
                dashed
                dashSize={25}
                gapSize={25}
              />
            ) : (
              <QuadraticBezierLine
                ref={(el) => {
                  lineRefs.current[index] = el;
                }}
                start={[0, 0, 0]}
                end={cluster.pos}
                mid={midPoint}
                color={cluster.color}
                lineWidth={1.5}
                transparent
                opacity={0.8}
                dashed
                dashSize={25}
                gapSize={25}
              />
            )}

            <mesh position={cluster.pos}>
              {isLogical ? (
                <boxGeometry args={[0.2, 0.2, 0.2]} />
              ) : (
                <sphereGeometry args={[0.15, 16, 16]} />
              )}
              <meshBasicMaterial
                ref={(el) => {
                  nodeMats.current[index] = el;
                }}
                color={cluster.color}
                transparent
                opacity={0}
              />
            </mesh>

            <Html position={cluster.pos} className="pointer-events-none z-10">
              <div
                ref={(el) => {
                  htmlRefs.current[index] = el;
                }}
                style={{ opacity: 0 }}
                className={`whitespace-nowrap backdrop-blur-md px-3 py-1.5 absolute top-1/2 -translate-y-1/2 ${
                  isLogical
                    ? 'right-full mr-4 text-brand-cyan font-mono text-[10px] md:text-xs uppercase tracking-widest bg-[#00ffff]/10 border border-brand-cyan/30'
                    : 'left-full ml-4 text-brand-orange font-serif text-[13px] md:text-base italic tracking-wide bg-[#ff5a00]/10 border border-brand-orange/40 rounded-r-full border-l-2 border-y-0 border-r-0'
                }`}
              >
                {isLogical ? `[ ${cluster.label} ]` : cluster.label}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

function CreatorConsoleFallback() {
  const logicalNodes = CLUSTERS.filter((node) => node.hemisphere === 'logical');
  const creativeNodes = CLUSTERS.filter((node) => node.hemisphere === 'creative');

  return (
    <section
      aria-label="Convergencia Analítico-Creativa"
      className="w-full bg-[#030303] relative z-20 border-y border-white/10 py-24 px-4 md:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-white/50 text-xs font-mono tracking-[0.25em] uppercase mb-3">
            Convergencia Analítico-Creativa
          </p>
          <h2 className="text-3xl md:text-5xl font-serif italic text-white">
            Núcleo de Procesamiento
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-brand-cyan/30 bg-brand-cyan/5 p-6 md:p-8">
            <h3 className="text-brand-cyan font-mono text-xs tracking-[0.35em] uppercase mb-2">
              Hemisferio Izquierdo
            </h3>
            <p className="text-white/50 text-xs font-mono uppercase tracking-widest mb-6">
              Lógica, Estructura & Ingeniería
            </p>
            <ul className="flex flex-wrap gap-2">
              {logicalNodes.map((node) => (
                <li
                  key={node.id}
                  className="text-brand-cyan font-mono text-xs uppercase tracking-wider px-3 py-1.5 border border-brand-cyan/30 bg-black/40"
                >
                  [ {node.label} ]
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-brand-orange/30 bg-brand-orange/5 p-6 md:p-8">
            <h3 className="text-brand-orange font-serif italic text-xl tracking-wide mb-2">
              Hemisferio Derecho
            </h3>
            <p className="text-white/50 text-xs font-mono uppercase tracking-widest mb-6">
              Creatividad, Intuición & Caos Fértil
            </p>
            <ul className="flex flex-wrap gap-2">
              {creativeNodes.map((node) => (
                <li
                  key={node.id}
                  className="text-brand-orange font-serif italic text-base px-3 py-1.5 border border-brand-orange/30 bg-black/40"
                >
                  {node.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CreatorConsole() {
  const containerRef = useRef<HTMLDivElement>(null);
  const instructionRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);
  const mouseXRef = useRef<number>(0.5);

  const [isInView, setIsInView] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const { checked, supported, prefersReducedMotion } = useWebGLCapability();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      scrollRef.current = latest;
    });
  }, [scrollYProgress]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const syncViewport = () => setIsDesktop(media.matches);
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (window.innerWidth > 0) {
      mouseXRef.current = event.clientX / window.innerWidth;
    }
  };

  // En mobile, sin WebGL o con movimiento reducido mostramos la vista editorial estructurada
  if (!checked || !supported || prefersReducedMotion || contextLost || !isDesktop) {
    return <CreatorConsoleFallback />;
  }

  return (
    <section
      ref={containerRef}
      aria-label="Consola del Creador: Hemisferio Izquierdo y Derecho"
      className="h-[250vh] w-full bg-[#030303] relative z-20 font-mono border-y border-white/10"
      onMouseMove={handleMouseMove}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute top-8 left-8 z-20 pointer-events-none">
          <div className="flex items-center space-x-3 opacity-80">
            <div className="w-16 h-[1px] bg-brand-cyan/50" />
            <div>
              <h2 className="text-brand-cyan font-mono text-[10px] tracking-[0.4em] uppercase drop-shadow-md">
                Hemisferio Izquierdo
              </h2>
              <p className="text-white/40 text-[9px] font-mono tracking-widest uppercase mt-1">
                Lógica, Estructura & Ingeniería
              </p>
            </div>
          </div>
        </div>

        <div className="absolute top-8 right-8 z-20 pointer-events-none text-right">
          <div className="flex items-center justify-end space-x-3 opacity-80">
            <div>
              <h2 className="text-brand-orange font-serif italic text-base tracking-[0.15em] drop-shadow-md">
                Hemisferio Derecho
              </h2>
              <p className="text-white/40 text-[9px] font-mono tracking-widest uppercase mt-1">
                Creatividad, Intuición & Caos Fértil
              </p>
            </div>
            <div className="w-16 h-[1px] bg-brand-orange/50" />
          </div>
        </div>

        <div className="absolute inset-0 z-0">
          <Canvas
            frameloop={isInView ? 'always' : 'demand'}
            camera={{ position: [0, 0, 16], fov: 60 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                'webglcontextlost',
                (event) => {
                  event.preventDefault();
                  setContextLost(true);
                },
                { once: true },
              );
            }}
          >
            <color attach="background" args={['#020202']} />
            <BackgroundParticles />
            <ForegroundNetwork
              scrollRef={scrollRef}
              mouseXRef={mouseXRef}
              instructionRef={instructionRef}
            />
          </Canvas>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 shadow-[inset_0_0_200px_rgba(0,0,0,0.95)]"
        />

        <div
          ref={instructionRef}
          className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none"
        >
          <div className="animate-bounce border border-white/20 bg-black/50 backdrop-blur-md px-6 py-2 rounded-full">
            <span className="text-white/60 text-[10px] md:text-xs uppercase tracking-[0.2em]">
              ↓ Desplázate para mapear la red ↓
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
