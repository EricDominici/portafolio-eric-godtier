import { createSeededRandom } from '@/lib/random';

export interface BasaltSlabInstance {
  id: number;
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  shade: number; // Derivación de luminancia contenida ±6% [0.94..1.06]
  plateauSlug: string | null;
}

interface PyramidSpec {
  side: -1 | 1;
  zCenter: number;
  baseInnerX: number;
  depthZ: number;
  widthX: number;
  tiers: number;
  tierHeight: number;
  plateauSlug: string;
}

/**
 * Configuración espacial fiel a kv01:
 * 3 pares simétricos de pirámides escalonadas de basalto flanqueando
 * un canal de agua central en fuga rafaelesca hacia el horizonte.
 */
const PYRAMID_SPECS: readonly PyramidSpec[] = [
  // Par 1 (primer plano, izquierda y derecha — dejan espejo de agua libre abajo como kv01)
  { side: -1, zCenter: 4.8, baseInnerX: 2.45, depthZ: 7.2, widthX: 13.5, tiers: 10, tierHeight: 0.28, plateauSlug: 'citizenaudit' },
  { side: 1, zCenter: 4.8, baseInnerX: 2.45, depthZ: 7.2, widthX: 13.5, tiers: 10, tierHeight: 0.28, plateauSlug: 'datahub-judicial' },
  // Par 2 (plano medio)
  { side: -1, zCenter: -7.5, baseInnerX: 2.05, depthZ: 6.0, widthX: 9.8, tiers: 7, tierHeight: 0.28, plateauSlug: 'citi-bot-dusa' },
  { side: 1, zCenter: -7.5, baseInnerX: 2.05, depthZ: 6.0, widthX: 9.8, tiers: 7, tierHeight: 0.28, plateauSlug: 'ptd-cincinnatus' },
  // Par 3 (horizonte lejano)
  { side: -1, zCenter: -18.5, baseInnerX: 1.75, depthZ: 5.0, widthX: 7.6, tiers: 5, tierHeight: 0.27, plateauSlug: 'monet' },
  { side: 1, zCenter: -18.5, baseInnerX: 1.75, depthZ: 5.0, widthX: 7.6, tiers: 5, tierHeight: 0.27, plateauSlug: 'filosofia-lucida' },
];

/**
 * Genera bloques escalonados de basalto deterministas para 1 único InstancedMesh.
 * Cada peldaño se subdivide en losas discretas con juntas sutiles y variación ±6%.
 */
export function generateBasaltStrataLayout(seed = 1829): {
  instances: BasaltSlabInstance[];
  instanceToSlug: Map<number, string>;
} {
  const rand = createSeededRandom(seed);
  const instances: BasaltSlabInstance[] = [];
  const instanceToSlug = new Map<number, string>();
  let nextId = 0;

  for (const spec of PYRAMID_SPECS) {
    for (let tier = 0; tier < spec.tiers; tier += 1) {
      const stepInsetX = tier * 0.44;
      const stepInsetZ = tier * 0.28;
      const tierDepthZ = Math.max(1.8, spec.depthZ - stepInsetZ * 2);
      const innerEdgeX = spec.baseInnerX + stepInsetX;
      const outerEdgeX = spec.baseInnerX + spec.widthX;
      const tierSpanX = Math.max(1.5, outerEdgeX - innerEdgeX);

      // Dividir cada estrato en losas arquitectónicas de basalto para leer juntas reales
      const colsX = Math.max(2, Math.round(tierSpanX / 1.9));
      const colsZ = Math.max(2, Math.round(tierDepthZ / 1.55));
      const slabW = tierSpanX / colsX;
      const slabD = tierDepthZ / colsZ;

      const yCenter = tier * spec.tierHeight + spec.tierHeight * 0.5 - 0.04;

      for (let ix = 0; ix < colsX; ix += 1) {
        for (let iz = 0; iz < colsZ; iz += 1) {
          // Solo generamos superficie exterior + borde superior para ahorrar instancias internas
          const isTopTier = tier === spec.tiers - 1;
          const isInnerFace = ix === 0;
          const isFrontOrBack = iz === 0 || iz === colsZ - 1;
          if (!isTopTier && !isInnerFace && !isFrontOrBack) continue;

          const localX = innerEdgeX + (ix + 0.5) * slabW;
          const localZ =
            spec.zCenter - tierDepthZ * 0.5 + (iz + 0.5) * slabD;

          const jitterY = (rand() - 0.5) * 0.012;
          const shade = 0.94 + rand() * 0.12; // ±6% luminancia contenida

          const id = nextId++;
          instances.push({
            id,
            x: spec.side * localX,
            y: yCenter + jitterY,
            z: localZ,
            scaleX: slabW * 0.985,
            scaleY: spec.tierHeight * 0.96,
            scaleZ: slabD * 0.985,
            shade,
            plateauSlug: spec.plateauSlug,
          });
          instanceToSlug.set(id, spec.plateauSlug);
        }
      }
    }
  }

  return { instances, instanceToSlug };
}
