import type { BasaltSlabInstance } from '@/engine/math/layout';

export interface SpatialPickingGrid {
  cellSize: number;
  cells: Map<string, BasaltSlabInstance[]>;
}

function cellKey(cx: number, cz: number): string {
  return `${cx}:${cz}`;
}

/**
 * Grid espacial CPU (cero GPU readback) para picking rápido instanceId -> slug.
 */
export function buildSpatialPickingGrid(
  instances: readonly BasaltSlabInstance[],
  cellSize = 2.0,
): SpatialPickingGrid {
  const cells = new Map<string, BasaltSlabInstance[]>();

  for (const inst of instances) {
    const cx = Math.floor(inst.x / cellSize);
    const cz = Math.floor(inst.z / cellSize);
    const key = cellKey(cx, cz);
    const bucket = cells.get(key);
    if (bucket) {
      bucket.push(inst);
    } else {
      cells.set(key, [inst]);
    }
  }

  return { cellSize, cells };
}

export function pickInstanceAtXZ(
  grid: SpatialPickingGrid,
  worldX: number,
  worldZ: number,
  maxRadius = 2.2,
): BasaltSlabInstance | null {
  const cx = Math.floor(worldX / grid.cellSize);
  const cz = Math.floor(worldZ / grid.cellSize);

  let best: BasaltSlabInstance | null = null;
  let bestDistSq = maxRadius * maxRadius;

  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const bucket = grid.cells.get(cellKey(cx + dx, cz + dz));
      if (!bucket) continue;
      for (const inst of bucket) {
        const distSq =
          (inst.x - worldX) * (inst.x - worldX) +
          (inst.z - worldZ) * (inst.z - worldZ);
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          best = inst;
        }
      }
    }
  }

  return best;
}
