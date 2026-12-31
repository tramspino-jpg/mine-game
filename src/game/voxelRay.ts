export interface VoxelRayHit {
  bx: number;
  by: number;
  bz: number;
  nx: number;
  ny: number;
  nz: number;
  px: number;
  py: number;
  pz: number;
  blockId: number;
  dist: number;
}

/**
 * Zero-allocation 3D Amanatides & Woo DDA voxel raycaster.
 * Walks grid cells directly in O(maxDist) time instead of testing chunk triangle meshes.
 */
export function raycastVoxel(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  maxDist: number,
  getBlock: (x: number, y: number, z: number) => number,
  isTargetable: (blockId: number) => boolean
): VoxelRayHit | null {
  const lenSq = dx * dx + dy * dy + dz * dz;
  if (lenSq < 1e-10) return null;
  const invLen = 1 / Math.sqrt(lenSq);
  const rx = dx * invLen;
  const ry = dy * invLen;
  const rz = dz * invLen;

  let x = Math.floor(ox);
  let y = Math.floor(oy);
  let z = Math.floor(oz);

  const stepX = rx > 0 ? 1 : rx < 0 ? -1 : 0;
  const stepY = ry > 0 ? 1 : ry < 0 ? -1 : 0;
  const stepZ = rz > 0 ? 1 : rz < 0 ? -1 : 0;

  const tDeltaX = stepX !== 0 ? Math.abs(1 / rx) : Infinity;
  const tDeltaY = stepY !== 0 ? Math.abs(1 / ry) : Infinity;
  const tDeltaZ = stepZ !== 0 ? Math.abs(1 / rz) : Infinity;

  let tMaxX = stepX > 0 ? (x + 1 - ox) * tDeltaX : stepX < 0 ? (ox - x) * tDeltaX : Infinity;
  let tMaxY = stepY > 0 ? (y + 1 - oy) * tDeltaY : stepY < 0 ? (oy - y) * tDeltaY : Infinity;
  let tMaxZ = stepZ > 0 ? (z + 1 - oz) * tDeltaZ : stepZ < 0 ? (oz - z) * tDeltaZ : Infinity;

  let nx = 0;
  let ny = 0;
  let nz = 0;
  let t = 0;

  // Check starting voxel only if non-empty (skip inside camera block if desired — handled by caller)
  const maxSteps = Math.ceil(maxDist * 3) + 4;
  for (let i = 0; i < maxSteps; i++) {
    if (t > maxDist) break;

    if (i > 0) {
      const bId = getBlock(x, y, z);
      if (isTargetable(bId)) {
        return {
          bx: x,
          by: y,
          bz: z,
          nx,
          ny,
          nz,
          px: ox + rx * t,
          py: oy + ry * t,
          pz: oz + rz * t,
          blockId: bId,
          dist: t,
        };
      }
    }

    if (tMaxX < tMaxY) {
      if (tMaxX < tMaxZ) {
        t = tMaxX;
        tMaxX += tDeltaX;
        x += stepX;
        nx = -stepX;
        ny = 0;
        nz = 0;
      } else {
        t = tMaxZ;
        tMaxZ += tDeltaZ;
        z += stepZ;
        nx = 0;
        ny = 0;
        nz = -stepZ;
      }
    } else {
      if (tMaxY < tMaxZ) {
        t = tMaxY;
        tMaxY += tDeltaY;
        y += stepY;
        nx = 0;
        ny = -stepY;
        nz = 0;
      } else {
        t = tMaxZ;
        tMaxZ += tDeltaZ;
        z += stepZ;
        nx = 0;
        ny = 0;
        nz = -stepZ;
      }
    }
  }

  return null;
}
