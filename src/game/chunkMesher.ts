import * as THREE from 'three';
import { EXTRA_BLOCK_IDS, isCarpetBlock } from './decorExpansion';
import { getFluidKind, getFluidSurfaceHeight } from './fluids';
import { LAMP_BY_ID } from './lamps50';
import { hash2D, isNonSolidFlora, isWaterBlock } from './noise';
import { BlockFacing, rotateBoxForFacing } from './progression';
import { BLOCK_UVS, getBlockFaceCoord, getUV } from './textures';
import { BLOCKS, CHUNK_HEIGHT, CHUNK_SIZE, WATER_LEVEL } from './types';
import { ChunkData, blockIndex } from './worldGen';

export type BlockGetter = (gx: number, gy: number, gz: number) => number;
export type FluidLevelGetter = (gx: number, gy: number, gz: number) => number;

interface MeshBuffers {
  pos: number[];
  norm: number[];
  uv: number[];
  col: number[];
  sway: number[];
  idx: number[];
  vCount: number;
}

function createBuffers(): MeshBuffers {
  return { pos: [], norm: [], uv: [], col: [], sway: [], idx: [], vCount: 0 };
}

function isOpaqueForAO(blockId: number): boolean {
  if (blockId === BLOCKS.AIR) return false;
  if (isWaterBlock(blockId) || blockId === BLOCKS.LAVA || isNonSolidFlora(blockId)) return false;
  if (
    blockId === BLOCKS.LEAVES ||
    blockId === BLOCKS.BIRCH_LEAVES ||
    blockId === BLOCKS.SLEEP_LEAVES_YELLOW ||
    blockId === BLOCKS.SLEEP_LEAVES_ORANGE ||
    blockId === BLOCKS.SLEEP_LEAVES_RED ||
    blockId === BLOCKS.SNOW_LEAVES ||
    blockId === BLOCKS.PALM_LEAVES ||
    blockId === BLOCKS.SAKURA_LEAVES ||
    blockId === BLOCKS.SWAMP_LEAVES ||
    blockId === BLOCKS.SPRUCE_LEAVES ||
    blockId === BLOCKS.DARK_OAK_LEAVES ||
    blockId === BLOCKS.ACACIA_LEAVES ||
    blockId === BLOCKS.ICE ||
    blockId === BLOCKS.GLASS ||
    blockId === BLOCKS.CUSHION ||
    blockId === BLOCKS.COBWEB ||
    blockId === BLOCKS.CAMPFIRE ||
    blockId === BLOCKS.ICE_SPIKE ||
    blockId === BLOCKS.NETHER_PORTAL ||
    blockId === BLOCKS.ENCHANT_TABLE ||
    blockId === BLOCKS.FARMLAND ||
    blockId === BLOCKS.FARMLAND_WET ||
    blockId === BLOCKS.OAK_SLAB ||
    blockId === BLOCKS.STONE_SLAB ||
    blockId === BLOCKS.COBBLESTONE_WALL ||
    blockId === BLOCKS.WOOD_FENCE ||
    blockId === BLOCKS.WOOD_STAIRS ||
    blockId === BLOCKS.STONE_STAIRS ||
    blockId === BLOCKS.WINDOW_FRAME ||
    blockId === BLOCKS.CARPET_RED ||
    blockId === BLOCKS.LAMP_POST ||
    blockId === BLOCKS.SIGN_POST ||
    blockId === BLOCKS.RAIL ||
    blockId === BLOCKS.WOOD_CHAIR ||
    blockId === BLOCKS.WOOD_TABLE ||
    blockId === BLOCKS.STONE_BENCH ||
    blockId === EXTRA_BLOCK_IDS.JUNGLE_LEAVES ||
    isCarpetBlock(blockId) ||
    blockId === EXTRA_BLOCK_IDS.BRICK_SLAB ||
    blockId === EXTRA_BLOCK_IDS.MARBLE_SLAB ||
    blockId === EXTRA_BLOCK_IDS.SAKURA_SLAB ||
    blockId === EXTRA_BLOCK_IDS.SPRUCE_SLAB ||
    blockId === EXTRA_BLOCK_IDS.BRICK_STAIRS ||
    blockId === EXTRA_BLOCK_IDS.MARBLE_STAIRS ||
    blockId === EXTRA_BLOCK_IDS.SAKURA_STAIRS ||
    blockId === EXTRA_BLOCK_IDS.SPRUCE_STAIRS ||
    blockId === EXTRA_BLOCK_IDS.OAK_PILLAR ||
    blockId === EXTRA_BLOCK_IDS.STONE_PILLAR ||
    blockId === EXTRA_BLOCK_IDS.OAK_ARCH ||
    blockId === EXTRA_BLOCK_IDS.STONE_ARCH ||
    blockId === EXTRA_BLOCK_IDS.GLASS_PANE ||
    blockId === EXTRA_BLOCK_IDS.IRON_BARS ||
    blockId === EXTRA_BLOCK_IDS.FLOWER_POT
  ) return false;
  if (
    blockId === BLOCKS.LILY_PAD ||
    blockId === BLOCKS.LILY_LOTUS ||
    blockId === BLOCKS.FALLEN_LEAF ||
    blockId === BLOCKS.FALLEN_PETAL
  ) return false;
  return true;
}

function vertexAO(side1: boolean, side2: boolean, corner: boolean): number {
  if (side1 && side2) return 0.64;
  const occ = (side1 ? 1 : 0) + (side2 ? 1 : 0) + (corner ? 1 : 0);
  if (occ === 0) return 1.0;
  if (occ === 1) return 0.89;
  if (occ === 2) return 0.77;
  return 0.64;
}

function pushQuad(
  buf: MeshBuffers,
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  nx: number,
  ny: number,
  nz: number,
  u: [number, number, number, number, number, number, number, number],
  c0: [number, number, number],
  c1: [number, number, number],
  c2: [number, number, number],
  c3: [number, number, number],
  swayTop = 0,
  swayBottom = 0,
  flipDiag = false
) {
  const v = buf.vCount;
  buf.pos.push(...p0, ...p1, ...p2, ...p3);
  buf.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
  buf.uv.push(u[0], u[1], u[2], u[3], u[4], u[5], u[6], u[7]);
  buf.col.push(...c0, ...c1, ...c2, ...c3);
  buf.sway.push(swayTop, swayTop, swayBottom, swayBottom);
  if (flipDiag) {
    buf.idx.push(v, v + 2, v + 3, v, v + 3, v + 1);
  } else {
    buf.idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
  }
  buf.vCount += 4;
}

function getBiomeFoliageTint(gx: number, gz: number, blockId: number): [number, number, number] {
  const variation = (hash2D(gx, gz, 901) - 0.5) * 0.08;
  if (
    blockId === BLOCKS.SLEEP_GRASS_YELLOW ||
    blockId === BLOCKS.SLEEP_GRASS_ORANGE_FLORA ||
    blockId === BLOCKS.SLEEP_GRASS_RED_FLORA
  ) {
    return [1.0 + variation * 0.5, 0.96 + variation * 0.4, 0.92];
  }
  if (blockId === BLOCKS.KELP || blockId === BLOCKS.SEAGRASS) {
    return [0.78, 1.0 + variation * 0.4, 0.96];
  }
  if (blockId === BLOCKS.SWAMP_GRASS || blockId === BLOCKS.REED || blockId === BLOCKS.VINES) {
    return [0.88 + variation, 0.96 + variation, 0.78];
  }
  if (blockId === BLOCKS.FERN) {
    return [0.86 + variation, 1.0, 0.84];
  }
  return [0.96 + variation, 1.0 + variation * 0.5, 0.92];
}

export interface BuiltChunkMaterials {
  opaque: THREE.Material;
  cutout: THREE.Material;
  water: THREE.Material;
  lava?: THREE.Material;
}

export function buildChunkMesh(
  chunk: ChunkData,
  getGlobalBlock: BlockGetter,
  materials: BuiltChunkMaterials,
  getFluidLevel?: FluidLevelGetter,
  getFacing?: (gx: number, gy: number, gz: number) => number
): THREE.Group {
  const { cx, cz, data } = chunk;
  const opaqueBuf = createBuffers();
  const cutoutBuf = createBuffers();
  const waterBuf = createBuffers();
  const lavaBuf = createBuffers();

  const getB = (lx: number, y: number, lz: number): number => {
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCKS.AIR;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) {
      return getGlobalBlock(cx * CHUNK_SIZE + lx, y, cz * CHUNK_SIZE + lz);
    }
    return data[blockIndex(lx, y, lz)];
  };

  const yStart = Math.max(0, chunk.minY);
  const yEnd = Math.min(CHUNK_HEIGHT - 1, chunk.maxY + 4);

  // Precompute highest solid opaque block per column (for fast sky-occlusion darkness in caves)
  const skyTop = new Int16Array(CHUNK_SIZE * CHUNK_SIZE);
  // Precompute light emitters inside this chunk (torches, lanterns, lava, glowstone, fire ore, dark crystal)
  const emitters: { x: number; y: number; z: number; r: number; g: number; b: number; radius: number; power: number }[] = [];

  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      let topSolid = -1;
      for (let y = yEnd; y >= yStart; y--) {
        const bId = data[blockIndex(x, y, z)];
        if (topSolid === -1 && isOpaqueForAO(bId)) topSolid = y;
        if (
          bId === BLOCKS.TORCH ||
          bId === BLOCKS.WALL_TORCH_N ||
          bId === BLOCKS.WALL_TORCH_S ||
          bId === BLOCKS.WALL_TORCH_E ||
          bId === BLOCKS.WALL_TORCH_W
        ) {
          emitters.push({ x, y, z, r: 1.0, g: 0.78, b: 0.42, radius: 6.5, power: 1.05 });
        } else if (bId === BLOCKS.LANTERN || bId === BLOCKS.GLOWSTONE || bId === BLOCKS.FURNACE_LIT) {
          emitters.push({ x, y, z, r: 1.0, g: 0.82, b: 0.48, radius: 7.5, power: 1.15 });
        } else if (bId === BLOCKS.SILVER_LANTERN) {
          emitters.push({ x, y, z, r: 0.86, g: 0.93, b: 1.0, radius: 7.8, power: 1.18 });
        } else if (bId === BLOCKS.TITANIUM_BEACON) {
          emitters.push({ x, y, z, r: 0.52, g: 0.92, b: 1.0, radius: 9.5, power: 1.38 });
        } else if (bId === BLOCKS.DARK_CRYSTAL_LAMP) {
          emitters.push({ x, y, z, r: 0.78, g: 0.52, b: 1.0, radius: 8.2, power: 1.22 });
        } else if (bId === BLOCKS.SEA_LANTERN) {
          emitters.push({ x, y, z, r: 0.65, g: 0.96, b: 1.0, radius: 7.5, power: 1.1 });
        } else if (bId === BLOCKS.LAVA) {
          if ((x + y + z) % 2 === 0) {
            emitters.push({ x, y, z, r: 1.0, g: 0.48, b: 0.14, radius: 6.2, power: 0.92 });
          }
        } else if (bId === BLOCKS.FIRE_ORE || bId === BLOCKS.MAGMA_BLOCK) {
          emitters.push({ x, y, z, r: 1.0, g: 0.42, b: 0.12, radius: 3.6, power: 0.58 });
        } else if (bId === BLOCKS.REDSTONE_ORE) {
          emitters.push({ x, y, z, r: 0.95, g: 0.22, b: 0.2, radius: 3.2, power: 0.42 });
        } else if (bId === BLOCKS.DARK_CRYSTAL_ORE) {
          emitters.push({ x, y, z, r: 0.72, g: 0.32, b: 1.0, radius: 4.5, power: 0.72 });
        } else if (bId === BLOCKS.CAMPFIRE) {
          emitters.push({ x, y, z, r: 1.0, g: 0.68, b: 0.32, radius: 8.5, power: 1.28 });
        } else if (bId === BLOCKS.NETHER_PORTAL) {
          emitters.push({ x, y, z, r: 0.78, g: 0.32, b: 1.0, radius: 6.2, power: 1.0 });
        } else if (bId === BLOCKS.ENCHANT_TABLE) {
          emitters.push({ x, y, z, r: 0.52, g: 0.48, b: 1.0, radius: 4.8, power: 0.72 });
        } else if (bId === BLOCKS.LAMP_POST) {
          emitters.push({ x, y, z, r: 1.0, g: 0.86, b: 0.52, radius: 9.2, power: 1.32 });
        } else {
          const lamp = LAMP_BY_ID.get(bId);
          if (lamp) {
            emitters.push({
              x, y, z,
              r: lamp.r, g: lamp.g, b: lamp.b,
              radius: lamp.radius, power: lamp.power,
            });
          }
        }
      }
      skyTop[x + z * CHUNK_SIZE] = topSolid;
    }
  }

  const getCaveLight = (lx: number, y: number, lz: number): [number, number, number] => {
    const colIdx = lx + lz * CHUNK_SIZE;
    const topSolid = skyTop[colIdx];
    let solidAbove = 0;
    if (y < topSolid) {
      const scanEnd = Math.min(topSolid, y + 10);
      for (let sy = y + 1; sy <= scanEnd; sy++) {
        if (isOpaqueForAO(data[blockIndex(lx, sy, lz)])) {
          solidAbove++;
          if (solidAbove >= 4) break;
        }
      }
    }
    // Check adjacent open sky shafts (cave entrances stay naturally dim instead of pitch black)
    let sky = 1.0;
    if (solidAbove >= 1) {
      // Drop steeply underground so caves feel genuinely dark!
      sky = solidAbove === 1 ? 0.52 : solidAbove === 2 ? 0.28 : solidAbove === 3 ? 0.18 : 0.12;
      if (sky < 0.45 && y < topSolid - 2) {
        const nbrDirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dz] of nbrDirs) {
          const nx = lx + dx;
          const nz = lz + dz;
          if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) continue;
          if (y >= skyTop[nx + nz * CHUNK_SIZE]) {
            sky = Math.max(sky, 0.46);
            break;
          }
        }
      }
    }
    // Deep ocean kelp forests grow mysteriously dark unless lit by Sea Lanterns / lamps
    if (y < WATER_LEVEL - 4 && isWaterBlock(data[blockIndex(lx, Math.min(CHUNK_HEIGHT - 1, y + 2), lz)])) {
      const depth = WATER_LEVEL - 4 - y;
      sky = Math.min(sky, Math.max(0.14, 0.56 - depth * 0.065));
    }
    if (sky >= 0.99 || emitters.length === 0) {
      return [sky, sky, sky];
    }
    let lr = sky;
    let lg = sky;
    let lb = sky;
    for (let i = 0; i < emitters.length; i++) {
      const e = emitters[i];
      const dx = lx - e.x;
      if (dx > e.radius || dx < -e.radius) continue;
      const dz = lz - e.z;
      if (dz > e.radius || dz < -e.radius) continue;
      const dy = y - e.y;
      if (dy > e.radius || dy < -e.radius) continue;
      const dSq = dx * dx + dy * dy + dz * dz;
      const rSq = e.radius * e.radius;
      if (dSq >= rSq) continue;
      const d = Math.sqrt(dSq);
      const t = 1 - d / e.radius;
      const falloff = t * t * e.power;
      if (e.r * falloff > lr) lr = Math.min(1.08, lr + e.r * falloff * 0.85);
      if (e.g * falloff > lg) lg = Math.min(1.06, lg + e.g * falloff * 0.85);
      if (e.b * falloff > lb) lb = Math.min(1.06, lb + e.b * falloff * 0.85);
    }
    return [lr, lg, lb];
  };

  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = cx * CHUNK_SIZE + x;
      const gz = cz * CHUNK_SIZE + z;

      for (let y = yStart; y <= yEnd; y++) {
        const bId = getB(x, y, z);
        if (bId === BLOCKS.AIR) continue;
        const bCfg = BLOCK_UVS[bId];
        if (!bCfg) continue;

        const wx = gx;
        const wy = y;
        const wz = gz;

        // 1. Cross-plane Flora (Grass, Ferns, Flowers, Reeds, Mushrooms, Dead Bush)
        if (bCfg.cross) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const [tr, tg, tb] = getBiomeFoliageTint(gx, gz, bId);
          const jitterX = (hash2D(gx, gz, 401) - 0.5) * 0.22;
          const jitterZ = (hash2D(gx, gz, 402) - 0.5) * 0.22;
          const hScale =
            bId === BLOCKS.MUSHROOM_RED || bId === BLOCKS.MUSHROOM_BROWN
              ? 0.55
              : bId === BLOCKS.REED
                ? 1.15
                : bId === BLOCKS.TALL_GRASS
                  ? 0.78 + hash2D(gx, gz, 403) * 0.38
                  : 0.85;
          const swayAmt = bCfg.sway ? 0.14 : 0;
          const cx0 = wx + 0.5 + jitterX;
          const cz0 = wz + 0.5 + jitterZ;
          const r = 0.36;
          const y0 = wy;
          const y1 = wy + hScale;
          const topC: [number, number, number] = [tr, tg, tb];
          const botC: [number, number, number] = [tr * 0.72, tg * 0.72, tb * 0.72];

          pushQuad(
            cutoutBuf,
            [cx0 - r, y1, cz0 - r],
            [cx0 + r, y1, cz0 + r],
            [cx0 - r, y0, cz0 - r],
            [cx0 + r, y0, cz0 + r],
            0,
            0.85,
            0.5,
            u,
            topC,
            topC,
            botC,
            botC,
            swayAmt,
            0
          );
          pushQuad(
            cutoutBuf,
            [cx0 - r, y1, cz0 + r],
            [cx0 + r, y1, cz0 - r],
            [cx0 - r, y0, cz0 + r],
            [cx0 + r, y0, cz0 - r],
            0,
            0.85,
            -0.5,
            u,
            topC,
            topC,
            botC,
            botC,
            swayAmt,
            0
          );
          continue;
        }

        // 2. Floating Lily Pad & Lotus Flower (sits flush just above lowered water surface at y - 0.11)
        if (bCfg.lily) {
          const padUV = getUV(bCfg.lotus ? 27 : 26, 1);
          const py = wy - 0.11;
          const tint = 0.96 + (hash2D(gx, gz, 501) - 0.5) * 0.08;
          const col: [number, number, number] = [tint, Math.min(1, tint + 0.03), tint * 0.96];
          pushQuad(
            cutoutBuf,
            [wx + 0.04, py, wz + 0.04],
            [wx + 0.96, py, wz + 0.04],
            [wx + 0.04, py, wz + 0.96],
            [wx + 0.96, py, wz + 0.96],
            0,
            1,
            0,
            padUV,
            col,
            col,
            col,
            col,
            0.025,
            0.025
          );
          if (bCfg.lotus) {
            const lotusUV = getUV(20, 1);
            const lc: [number, number, number] = [1.0, 0.78, 0.92];
            const lcBot: [number, number, number] = [0.92, 0.58, 0.78];
            pushQuad(
              cutoutBuf,
              [wx + 0.27, py + 0.34, wz + 0.27],
              [wx + 0.73, py + 0.34, wz + 0.73],
              [wx + 0.27, py, wz + 0.27],
              [wx + 0.73, py, wz + 0.73],
              0,
              1,
              0,
              lotusUV,
              lc,
              lc,
              lcBot,
              lcBot,
              0.035,
              0.025
            );
            pushQuad(
              cutoutBuf,
              [wx + 0.27, py + 0.34, wz + 0.73],
              [wx + 0.73, py + 0.34, wz + 0.27],
              [wx + 0.27, py, wz + 0.73],
              [wx + 0.73, py, wz + 0.27],
              0,
              1,
              0,
              lotusUV,
              lc,
              lc,
              lcBot,
              lcBot,
              0.035,
              0.025
            );
          }
          continue;
        }

        // 3. Hanging Swamp Vines
        if (bCfg.vines) {
          const u = getUV(28, 1);
          const vc: [number, number, number] = [0.85, 0.96, 0.78];
          const swayAmt = 0.1;
          pushQuad(
            cutoutBuf,
            [wx + 0.15, wy + 1, wz + 0.5],
            [wx + 0.85, wy + 1, wz + 0.5],
            [wx + 0.15, wy, wz + 0.5],
            [wx + 0.85, wy, wz + 0.5],
            0,
            0,
            1,
            u,
            vc,
            vc,
            vc,
            vc,
            0,
            swayAmt
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.5, wy + 1, wz + 0.15],
            [wx + 0.5, wy + 1, wz + 0.85],
            [wx + 0.5, wy, wz + 0.15],
            [wx + 0.5, wy, wz + 0.85],
            1,
            0,
            0,
            u,
            vc,
            vc,
            vc,
            vc,
            0,
            swayAmt
          );
          continue;
        }

        // 4. Torch / Wall Torch / Silver Lantern Prop
        if (bCfg.torch || bCfg.wallTorch) {
          const coord = bCfg.all ?? [17, 1];
          const u = getUV(coord[0], coord[1]);
          const tc: [number, number, number] =
            bId === BLOCKS.SILVER_LANTERN ? [1.15, 1.22, 1.32] : [1.22, 1.06, 0.86];
          let oxTop = 0;
          let ozTop = 0;
          let oxBot = 0;
          let ozBot = 0;
          const yBot = bCfg.wallTorch ? wy + 0.16 : wy;
          const yTop = bCfg.wallTorch ? wy + 0.96 : wy + 0.85;
          if (bCfg.wallTorch === 'n') { ozBot = -0.44; ozTop = -0.16; }
          else if (bCfg.wallTorch === 's') { ozBot = 0.44; ozTop = 0.16; }
          else if (bCfg.wallTorch === 'e') { oxBot = 0.44; oxTop = 0.16; }
          else if (bCfg.wallTorch === 'w') { oxBot = -0.44; oxTop = -0.16; }
          pushQuad(
            cutoutBuf,
            [wx + 0.22 + oxTop, yTop, wz + 0.22 + ozTop],
            [wx + 0.78 + oxTop, yTop, wz + 0.78 + ozTop],
            [wx + 0.22 + oxBot, yBot, wz + 0.22 + ozBot],
            [wx + 0.78 + oxBot, yBot, wz + 0.78 + ozBot],
            0,
            1,
            0,
            u,
            tc,
            tc,
            tc,
            tc
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.22 + oxTop, yTop, wz + 0.78 + ozTop],
            [wx + 0.78 + oxTop, yTop, wz + 0.22 + ozTop],
            [wx + 0.22 + oxBot, yBot, wz + 0.78 + ozBot],
            [wx + 0.78 + oxBot, yBot, wz + 0.22 + ozBot],
            0,
            1,
            0,
            u,
            tc,
            tc,
            tc,
            tc
          );
          continue;
        }

        // 4a. Ladder (climbable double-sided cross-mounted rung sheet near north & center for crisp visibility)
        if (bCfg.ladder) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const lc: [number, number, number] = [0.95 * Math.max(0.28, bl[0]), 0.9 * Math.max(0.28, bl[1]), 0.84 * Math.max(0.28, bl[2])];
          pushQuad(
            cutoutBuf,
            [wx + 0.08, wy + 1, wz + 0.14],
            [wx + 0.92, wy + 1, wz + 0.14],
            [wx + 0.08, wy, wz + 0.14],
            [wx + 0.92, wy, wz + 0.14],
            0,
            0,
            1,
            u,
            lc,
            lc,
            lc,
            lc
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.08, wy + 1, wz + 0.86],
            [wx + 0.92, wy + 1, wz + 0.86],
            [wx + 0.08, wy, wz + 0.86],
            [wx + 0.92, wy, wz + 0.86],
            0,
            0,
            -1,
            u,
            lc,
            lc,
            lc,
            lc
          );
          continue;
        }

        // 4a2. Cave Stalactite (downward spike) & Stalagmite (upward spike)
        if (bCfg.spike) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const topC: [number, number, number] = [
            (bCfg.spike === 'down' ? 0.96 : 1.04) * Math.max(0.18, bl[0]),
            (bCfg.spike === 'down' ? 0.92 : 1.0) * Math.max(0.18, bl[1]),
            (bCfg.spike === 'down' ? 0.86 : 0.94) * Math.max(0.18, bl[2]),
          ];
          const botC: [number, number, number] = [
            (bCfg.spike === 'down' ? 0.82 : 0.78) * Math.max(0.14, bl[0]),
            (bCfg.spike === 'down' ? 0.78 : 0.74) * Math.max(0.14, bl[1]),
            (bCfg.spike === 'down' ? 0.72 : 0.68) * Math.max(0.14, bl[2]),
          ];
          const r = 0.34;
          const cx0 = wx + 0.5;
          const cz0 = wz + 0.5;
          pushQuad(
            cutoutBuf,
            [cx0 - r, wy + 1, cz0 - r],
            [cx0 + r, wy + 1, cz0 + r],
            [cx0 - r, wy, cz0 - r],
            [cx0 + r, wy, cz0 + r],
            0,
            0.35,
            0.85,
            u,
            topC,
            topC,
            botC,
            botC
          );
          pushQuad(
            cutoutBuf,
            [cx0 - r, wy + 1, cz0 + r],
            [cx0 + r, wy + 1, cz0 - r],
            [cx0 - r, wy, cz0 + r],
            [cx0 + r, wy, cz0 - r],
            0,
            0.35,
            -0.85,
            u,
            topC,
            topC,
            botC,
            botC
          );
          continue;
        }

        // 4a3. Open Wooden Door (swung flat along +X side so player walks straight through)
        if (bCfg.doorOpen) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const dc: [number, number, number] = [0.92 * Math.max(0.24, bl[0]), 0.88 * Math.max(0.24, bl[1]), 0.82 * Math.max(0.24, bl[2])];
          pushQuad(
            cutoutBuf,
            [wx + 0.9, wy + 1, wz + 0.04],
            [wx + 0.9, wy + 1, wz + 0.96],
            [wx + 0.9, wy, wz + 0.04],
            [wx + 0.9, wy, wz + 0.96],
            -1,
            0,
            0,
            u,
            dc,
            dc,
            dc,
            dc
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.96, wy + 1, wz + 0.96],
            [wx + 0.96, wy + 1, wz + 0.04],
            [wx + 0.96, wy, wz + 0.96],
            [wx + 0.96, wy, wz + 0.04],
            1,
            0,
            0,
            u,
            dc,
            dc,
            dc,
            dc
          );
          continue;
        }

        // 4b. Fallen Leaf Carpet (flat on ground, collectible fuel!)
        if (bCfg.leafCarpet) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const py = wy + 0.035;
          const tint = 0.92 + (hash2D(gx, gz, 512) - 0.5) * 0.14;
          const col: [number, number, number] = [tint, tint * 0.95, tint * 0.88];
          pushQuad(
            cutoutBuf,
            [wx + 0.02, py, wz + 0.02],
            [wx + 0.98, py, wz + 0.02],
            [wx + 0.02, py, wz + 0.98],
            [wx + 0.98, py, wz + 0.98],
            0,
            1,
            0,
            u,
            col,
            col,
            col,
            col,
            0.01,
            0.01
          );
          continue;
        }

        // 4c. Architectural Shaped Blocks (Slabs, Carpet, Fences/Walls, Lamp Posts, Stairs)
        const emitBox = (
          targetBuf: MeshBuffers,
          x0: number,
          y0: number,
          z0: number,
          x1: number,
          y1: number,
          z1: number,
          uvCoord: [number, number],
          brightMul = 1.0
        ) => {
          const u = getUV(uvCoord[0], uvCoord[1]);
          const bl = getCaveLight(x, y, z);
          const mkCol = (s: number): [number, number, number] => [
            s * bl[0] * brightMul,
            s * bl[1] * brightMul,
            s * bl[2] * brightMul,
          ];
          const cTop = mkCol(1.0);
          const cBot = mkCol(0.62);
          const cFB = mkCol(0.86);
          const cLR = mkCol(0.76);
          pushQuad(targetBuf, [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1], 0, 1, 0, u, cTop, cTop, cTop, cTop);
          pushQuad(targetBuf, [x0, y0, z1], [x1, y0, z1], [x0, y0, z0], [x1, y0, z0], 0, -1, 0, u, cBot, cBot, cBot, cBot);
          pushQuad(targetBuf, [x0, y1, z1], [x1, y1, z1], [x0, y0, z1], [x1, y0, z1], 0, 0, 1, u, cFB, cFB, cFB, cFB);
          pushQuad(targetBuf, [x1, y1, z0], [x0, y1, z0], [x1, y0, z0], [x0, y0, z0], 0, 0, -1, u, cFB, cFB, cFB, cFB);
          pushQuad(targetBuf, [x1, y1, z1], [x1, y1, z0], [x1, y0, z1], [x1, y0, z0], 1, 0, 0, u, cLR, cLR, cLR, cLR);
          pushQuad(targetBuf, [x0, y1, z0], [x0, y1, z1], [x0, y0, z0], [x0, y0, z1], -1, 0, 0, u, cLR, cLR, cLR, cLR);
        };

        if (isCarpetBlock(bId)) {
          emitBox(opaqueBuf, wx + 0.02, wy, wz + 0.02, wx + 0.98, wy + 0.08, wz + 0.98, bCfg.all ?? [26, 11]);
          continue;
        }
        if (
          bId === BLOCKS.OAK_SLAB ||
          bId === BLOCKS.STONE_SLAB ||
          bId === EXTRA_BLOCK_IDS.BRICK_SLAB ||
          bId === EXTRA_BLOCK_IDS.MARBLE_SLAB ||
          bId === EXTRA_BLOCK_IDS.SAKURA_SLAB ||
          bId === EXTRA_BLOCK_IDS.SPRUCE_SLAB
        ) {
          emitBox(opaqueBuf, wx, wy, wz, wx + 1, wy + 0.5, wz + 1, bCfg.all ?? [12, 11]);
          continue;
        }
        if (bId === BLOCKS.WOOD_FENCE || bId === BLOCKS.COBBLESTONE_WALL) {
          const isWall = bId === BLOCKS.COBBLESTONE_WALL;
          const r = isWall ? 0.25 : 0.14;
          const uv: [number, number] = isWall ? [15, 11] : [16, 11];
          emitBox(opaqueBuf, wx + 0.5 - r, wy, wz + 0.5 - r, wx + 0.5 + r, wy + 1, wz + 0.5 + r, uv);
          const connects = (nid: number) =>
            nid === bId || (nid !== BLOCKS.AIR && isOpaqueForAO(nid));
          const railW = isWall ? 0.19 : 0.07;
          const rTop = isWall ? 0.85 : 0.78;
          const rBot = isWall ? 0.05 : 0.35;
          if (connects(getB(x + 1, y, z))) emitBox(opaqueBuf, wx + 0.5, wy + rBot, wz + 0.5 - railW, wx + 1, wy + rTop, wz + 0.5 + railW, uv);
          if (connects(getB(x - 1, y, z))) emitBox(opaqueBuf, wx, wy + rBot, wz + 0.5 - railW, wx + 0.5, wy + rTop, wz + 0.5 + railW, uv);
          if (connects(getB(x, y, z + 1))) emitBox(opaqueBuf, wx + 0.5 - railW, wy + rBot, wz + 0.5, wx + 0.5 + railW, wy + rTop, wz + 1, uv);
          if (connects(getB(x, y, z - 1))) emitBox(opaqueBuf, wx + 0.5 - railW, wy + rBot, wz, wx + 0.5 + railW, wy + rTop, wz + 0.5, uv);
          continue;
        }
        const emitRotBox = (
          lx0: number,
          ly0: number,
          lz0: number,
          lx1: number,
          ly1: number,
          lz1: number,
          uvCoord: [number, number],
          facing: BlockFacing
        ) => {
          const [rx0, ry0, rz0, rx1, ry1, rz1] = rotateBoxForFacing(lx0, ly0, lz0, lx1, ly1, lz1, facing);
          emitBox(opaqueBuf, wx + rx0, wy + ry0, wz + rz0, wx + rx1, wy + ry1, wz + rz1, uvCoord);
        };
        const bFacing = (getFacing ? ((getFacing(gx, wy, gz) & 3) as BlockFacing) : 0) as BlockFacing;

        if (
          bId === BLOCKS.WOOD_STAIRS ||
          bId === BLOCKS.STONE_STAIRS ||
          bId === EXTRA_BLOCK_IDS.BRICK_STAIRS ||
          bId === EXTRA_BLOCK_IDS.MARBLE_STAIRS ||
          bId === EXTRA_BLOCK_IDS.SAKURA_STAIRS ||
          bId === EXTRA_BLOCK_IDS.SPRUCE_STAIRS
        ) {
          const uv: [number, number] = bCfg.all ?? [17, 11];
          emitBox(opaqueBuf, wx, wy, wz, wx + 1, wy + 0.5, wz + 1, uv);
          emitRotBox(0, 0.5, 0, 1, 1, 0.5, uv, bFacing);
          continue;
        }
        if (bId === EXTRA_BLOCK_IDS.OAK_PILLAR || bId === EXTRA_BLOCK_IDS.STONE_PILLAR) {
          const uv: [number, number] = bCfg.all ?? [14, 14];
          emitBox(opaqueBuf, wx + 0.22, wy, wz + 0.22, wx + 0.78, wy + 0.14, wz + 0.78, uv);
          emitBox(opaqueBuf, wx + 0.3, wy + 0.14, wz + 0.3, wx + 0.7, wy + 0.86, wz + 0.7, uv);
          emitBox(opaqueBuf, wx + 0.22, wy + 0.86, wz + 0.22, wx + 0.78, wy + 1.0, wz + 0.78, uv);
          continue;
        }
        if (bId === EXTRA_BLOCK_IDS.OAK_ARCH || bId === EXTRA_BLOCK_IDS.STONE_ARCH) {
          const uv: [number, number] = bCfg.all ?? [16, 14];
          emitRotBox(0, 0.72, 0.32, 1, 1, 0.68, uv, bFacing);
          emitRotBox(0, 0, 0.32, 0.22, 0.72, 0.68, uv, bFacing);
          emitRotBox(0.78, 0, 0.32, 1, 0.72, 0.68, uv, bFacing);
          emitRotBox(0.22, 0.58, 0.32, 0.36, 0.72, 0.68, uv, bFacing);
          emitRotBox(0.64, 0.58, 0.32, 0.78, 0.72, 0.68, uv, bFacing);
          continue;
        }
        if (bId === EXTRA_BLOCK_IDS.GLASS_PANE || bId === EXTRA_BLOCK_IDS.IRON_BARS) {
          const uv: [number, number] = bCfg.all ?? [18, 14];
          emitRotBox(0, 0, 0.44, 1, 1, 0.56, uv, bFacing);
          continue;
        }
        if (bId === EXTRA_BLOCK_IDS.FLOWER_POT) {
          emitBox(opaqueBuf, wx + 0.28, wy, wz + 0.28, wx + 0.72, wy + 0.4, wz + 0.72, [20, 14]);
          emitBox(opaqueBuf, wx + 0.42, wy + 0.4, wz + 0.42, wx + 0.58, wy + 0.72, wz + 0.58, [20, 14]);
          emitBox(opaqueBuf, wx + 0.34, wy + 0.68, wz + 0.34, wx + 0.66, wy + 0.9, wz + 0.66, [20, 1], 1.12);
          continue;
        }
        if (bId === BLOCKS.SIGN_POST) {
          emitBox(opaqueBuf, wx + 0.44, wy, wz + 0.44, wx + 0.56, wy + 0.62, wz + 0.56, [16, 11]);
          emitRotBox(0.08, 0.54, 0.42, 0.92, 0.96, 0.54, [0, 12], bFacing);
          continue;
        }
        if (bId === BLOCKS.RAIL) {
          const nR = getB(x, y, z - 1) === BLOCKS.RAIL;
          const sR = getB(x, y, z + 1) === BLOCKS.RAIL;
          const eR = getB(x + 1, y, z) === BLOCKS.RAIL;
          const wR = getB(x - 1, y, z) === BLOCKS.RAIL;
          const alongX = (eR || wR) && !(nR || sR) ? true : (nR || sR) ? false : bFacing === 1 || bFacing === 3;
          const railY0 = wy + 0.01;
          const railY1 = wy + 0.08;
          if (alongX) {
            emitBox(opaqueBuf, wx + 0.0, railY0, wz + 0.18, wx + 1.0, railY1, wz + 0.28, [1, 12]);
            emitBox(opaqueBuf, wx + 0.0, railY0, wz + 0.72, wx + 1.0, railY1, wz + 0.82, [1, 12]);
            for (const tx of [0.15, 0.48, 0.81]) {
              emitBox(opaqueBuf, wx + tx, wy, wz + 0.12, wx + tx + 0.12, wy + 0.04, wz + 0.88, [16, 11]);
            }
          } else {
            emitBox(opaqueBuf, wx + 0.18, railY0, wz + 0.0, wx + 0.28, railY1, wz + 1.0, [1, 12]);
            emitBox(opaqueBuf, wx + 0.72, railY0, wz + 0.0, wx + 0.82, railY1, wz + 1.0, [1, 12]);
            for (const tz of [0.15, 0.48, 0.81]) {
              emitBox(opaqueBuf, wx + 0.12, wy, wz + tz, wx + 0.88, wy + 0.04, wz + tz + 0.12, [16, 11]);
            }
          }
          continue;
        }
        if (bId === BLOCKS.WOOD_CHAIR) {
          // Four legs + seat + backrest rotated to face away from player
          emitRotBox(0.16, 0, 0.16, 0.28, 0.46, 0.28, [2, 12], bFacing);
          emitRotBox(0.72, 0, 0.16, 0.84, 0.46, 0.28, [2, 12], bFacing);
          emitRotBox(0.16, 0, 0.72, 0.28, 0.46, 0.84, [2, 12], bFacing);
          emitRotBox(0.72, 0, 0.72, 0.84, 0.46, 0.84, [2, 12], bFacing);
          emitRotBox(0.14, 0.44, 0.14, 0.86, 0.56, 0.86, [2, 12], bFacing);
          emitRotBox(0.14, 0.56, 0.14, 0.86, 1.0, 0.28, [2, 12], bFacing);
          continue;
        }
        if (bId === BLOCKS.WOOD_TABLE) {
          emitBox(opaqueBuf, wx + 0.12, wy, wz + 0.12, wx + 0.26, wy + 0.76, wz + 0.26, [16, 11]);
          emitBox(opaqueBuf, wx + 0.74, wy, wz + 0.12, wx + 0.88, wy + 0.76, wz + 0.26, [16, 11]);
          emitBox(opaqueBuf, wx + 0.12, wy, wz + 0.74, wx + 0.26, wy + 0.76, wz + 0.88, [16, 11]);
          emitBox(opaqueBuf, wx + 0.74, wy, wz + 0.74, wx + 0.88, wy + 0.76, wz + 0.88, [16, 11]);
          emitBox(opaqueBuf, wx + 0.02, wy + 0.76, wz + 0.02, wx + 0.98, wy + 0.94, wz + 0.98, [3, 12]);
          continue;
        }
        if (bId === BLOCKS.STONE_BENCH) {
          emitRotBox(0.1, 0, 0.25, 0.26, 0.4, 0.75, [4, 12], bFacing);
          emitRotBox(0.74, 0, 0.25, 0.9, 0.4, 0.75, [4, 12], bFacing);
          emitRotBox(0.04, 0.4, 0.2, 0.96, 0.56, 0.8, [4, 12], bFacing);
          continue;
        }
        if (bId === BLOCKS.LAMP_POST) {
          emitBox(opaqueBuf, wx + 0.4, wy, wz + 0.4, wx + 0.6, wy + 0.35, wz + 0.6, [16, 11]);
          emitBox(opaqueBuf, wx + 0.18, wy + 0.32, wz + 0.18, wx + 0.82, wy + 0.94, wz + 0.82, [27, 11], 1.28);
          continue;
        }

        // 5. Standard & Oriented Cubes (Opaque, Leaves/Glass Cutout, Water, Lava)
        const isLava = Boolean(bCfg.lava);
        const isTrans = Boolean(bCfg.trans);
        const isCutout = Boolean(bCfg.cutout);
        const buf = isLava ? lavaBuf : isTrans ? waterBuf : isCutout ? cutoutBuf : opaqueBuf;

        const topNbr = getB(x, y + 1, z);
        const botNbr = getB(x, y - 1, z);
        const frNbr = getB(x, y, z + 1);
        const bkNbr = getB(x, y, z - 1);
        const rtNbr = getB(x + 1, y, z);
        const lfNbr = getB(x - 1, y, z);

        const shouldDrawFace = (nbr: number): boolean => {
          if (nbr === BLOCKS.AIR) return true;
          if (isLava) return nbr !== bId;
          if (isTrans) return nbr !== bId && !isWaterBlock(nbr);
          if (isCutout) return !BLOCK_UVS[nbr]?.cutout;
          return BLOCK_UVS[nbr]?.trans || BLOCK_UVS[nbr]?.cutout || false;
        };

        // Fast early-out: skip buried blocks with 0 visible faces (>90% of chunk volume!)
        const drawTop = shouldDrawFace(topNbr);
        const drawBot = shouldDrawFace(botNbr);
        const drawFr = shouldDrawFace(frNbr);
        const drawBk = shouldDrawFace(bkNbr);
        const drawRt = shouldDrawFace(rtNbr);
        const drawLf = shouldDrawFace(lfNbr);
        if (!drawTop && !drawBot && !drawFr && !drawBk && !drawRt && !drawLf) continue;

        // Physical fluid top height slopes smoothly based on flow level (0=source, 1..N=flowing sheet)
        const fluidKind = getFluidKind(bId);
        const topY =
          fluidKind !== null && !getFluidKind(topNbr)
            ? wy + getFluidSurfaceHeight(fluidKind, getFluidLevel ? getFluidLevel(gx, wy, gz) : 0)
            : bId === BLOCKS.ENCHANT_TABLE
              ? wy + 0.75
              : bId === BLOCKS.FARMLAND || bId === BLOCKS.FARMLAND_WET
                ? wy + 0.9375
                : wy + 1;
        const botY = wy;
        const swayTop = bCfg.sway ? 0.05 : 0;
        const aoEnabled = isOpaqueForAO(bId);

        // Helper to resolve UVs via shared single source of truth (matches dropped & held cubes 1:1!)
        const getFaceUV = (dir: 'top' | 'bottom' | 'front' | 'back' | 'right' | 'left') => {
          const coord = getBlockFaceCoord(bId, dir);
          return getUV(coord[0], coord[1]);
        };

        const blockLight = getCaveLight(x, y, z);
        const aoColor = (shade: number, ao: number): [number, number, number] => {
          const v = shade * ao;
          if (bId === BLOCKS.SWAMP_WATER) return [v * 0.52 * blockLight[0], v * 0.96 * blockLight[1], v * 0.9 * blockLight[2]];
          if (bId === BLOCKS.WATER) return [v * 0.48 * blockLight[0], v * 0.92 * blockLight[1], v * 1.12 * blockLight[2]];
          if (bId === BLOCKS.NETHER_PORTAL) return [1.08, 0.58, 1.38];
          if (bId === BLOCKS.ENCHANT_TABLE) return [Math.max(0.55, v * blockLight[0] * 1.1), Math.max(0.45, v * blockLight[1]), Math.max(0.7, v * blockLight[2] * 1.25)];
          if (bId === BLOCKS.LAVA) return [1.15, 0.95, 0.85];
          if (bId === BLOCKS.SEA_LANTERN || bId === BLOCKS.GLOWSTONE) return [1.22, 1.22, 1.18];
          if (bId === BLOCKS.TITANIUM_BEACON) return [0.85, 1.28, 1.38];
          if (bId === BLOCKS.DARK_CRYSTAL_LAMP) return [1.12, 0.78, 1.35];
          if (bId === BLOCKS.DARK_CRYSTAL_ORE) return [Math.max(0.55, v * blockLight[0]), Math.max(0.28, v * blockLight[1]), Math.max(0.75, v * blockLight[2])];
          if (bId === BLOCKS.FIRE_ORE || bId === BLOCKS.MAGMA_BLOCK) return [Math.max(0.72, v * blockLight[0]), Math.max(0.36, v * blockLight[1]), Math.max(0.18, v * blockLight[2])];
          const lamp = LAMP_BY_ID.get(bId);
          if (lamp) return [1.18 * (0.4 + 0.6 * lamp.r), 1.18 * (0.4 + 0.6 * lamp.g), 1.18 * (0.4 + 0.6 * lamp.b)];
          return [v * blockLight[0], v * blockLight[1], v * blockLight[2]];
        };

        // TOP (+Y)
        if (drawTop) {
          const u = getFaceUV('top');
          const a0 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y + 1, z)), isOpaqueForAO(getB(x, y + 1, z - 1)), isOpaqueForAO(getB(x - 1, y + 1, z - 1)))
            : 1;
          const a1 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y + 1, z)), isOpaqueForAO(getB(x, y + 1, z - 1)), isOpaqueForAO(getB(x + 1, y + 1, z - 1)))
            : 1;
          const a2 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y + 1, z)), isOpaqueForAO(getB(x, y + 1, z + 1)), isOpaqueForAO(getB(x - 1, y + 1, z + 1)))
            : 1;
          const a3 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y + 1, z)), isOpaqueForAO(getB(x, y + 1, z + 1)), isOpaqueForAO(getB(x + 1, y + 1, z + 1)))
            : 1;
          pushQuad(
            buf,
            [wx, topY, wz],
            [wx + 1, topY, wz],
            [wx, topY, wz + 1],
            [wx + 1, topY, wz + 1],
            0,
            1,
            0,
            u,
            aoColor(1.0, a0),
            aoColor(1.0, a1),
            aoColor(1.0, a2),
            aoColor(1.0, a3),
            swayTop,
            swayTop,
            a0 + a3 > a1 + a2
          );
        }

        // BOTTOM (-Y)
        if (drawBot) {
          const u = getFaceUV('bottom');
          const c = aoColor(0.58, 1);
          pushQuad(
            buf,
            [wx, botY, wz + 1],
            [wx + 1, botY, wz + 1],
            [wx, botY, wz],
            [wx + 1, botY, wz],
            0,
            -1,
            0,
            u,
            c,
            c,
            c,
            c
          );
        }

        // FRONT (+Z)
        if (drawFr) {
          const u = getFaceUV('front');
          const a0 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z + 1)), isOpaqueForAO(getB(x, y + 1, z + 1)), isOpaqueForAO(getB(x - 1, y + 1, z + 1)))
            : 1;
          const a1 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z + 1)), isOpaqueForAO(getB(x, y + 1, z + 1)), isOpaqueForAO(getB(x + 1, y + 1, z + 1)))
            : 1;
          const a2 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z + 1)), isOpaqueForAO(getB(x, y - 1, z + 1)), isOpaqueForAO(getB(x - 1, y - 1, z + 1)))
            : 1;
          const a3 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z + 1)), isOpaqueForAO(getB(x, y - 1, z + 1)), isOpaqueForAO(getB(x + 1, y - 1, z + 1)))
            : 1;
          pushQuad(
            buf,
            [wx, topY, wz + 1],
            [wx + 1, topY, wz + 1],
            [wx, botY, wz + 1],
            [wx + 1, botY, wz + 1],
            0,
            0,
            1,
            u,
            aoColor(0.86, a0),
            aoColor(0.86, a1),
            aoColor(0.86, a2),
            aoColor(0.86, a3),
            swayTop,
            0,
            a0 + a3 > a1 + a2
          );
        }

        // BACK (-Z)
        if (drawBk) {
          const u = getFaceUV('back');
          const a0 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z - 1)), isOpaqueForAO(getB(x, y + 1, z - 1)), isOpaqueForAO(getB(x + 1, y + 1, z - 1)))
            : 1;
          const a1 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z - 1)), isOpaqueForAO(getB(x, y + 1, z - 1)), isOpaqueForAO(getB(x - 1, y + 1, z - 1)))
            : 1;
          const a2 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z - 1)), isOpaqueForAO(getB(x, y - 1, z - 1)), isOpaqueForAO(getB(x + 1, y - 1, z - 1)))
            : 1;
          const a3 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z - 1)), isOpaqueForAO(getB(x, y - 1, z - 1)), isOpaqueForAO(getB(x - 1, y - 1, z - 1)))
            : 1;
          pushQuad(
            buf,
            [wx + 1, topY, wz],
            [wx, topY, wz],
            [wx + 1, botY, wz],
            [wx, botY, wz],
            0,
            0,
            -1,
            u,
            aoColor(0.84, a0),
            aoColor(0.84, a1),
            aoColor(0.84, a2),
            aoColor(0.84, a3),
            swayTop,
            0,
            a0 + a3 > a1 + a2
          );
        }

        // RIGHT (+X)
        if (drawRt) {
          const u = getFaceUV('right');
          const a0 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z + 1)), isOpaqueForAO(getB(x + 1, y + 1, z)), isOpaqueForAO(getB(x + 1, y + 1, z + 1)))
            : 1;
          const a1 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z - 1)), isOpaqueForAO(getB(x + 1, y + 1, z)), isOpaqueForAO(getB(x + 1, y + 1, z - 1)))
            : 1;
          const a2 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z + 1)), isOpaqueForAO(getB(x + 1, y - 1, z)), isOpaqueForAO(getB(x + 1, y - 1, z + 1)))
            : 1;
          const a3 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x + 1, y, z - 1)), isOpaqueForAO(getB(x + 1, y - 1, z)), isOpaqueForAO(getB(x + 1, y - 1, z - 1)))
            : 1;
          pushQuad(
            buf,
            [wx + 1, topY, wz + 1],
            [wx + 1, topY, wz],
            [wx + 1, botY, wz + 1],
            [wx + 1, botY, wz],
            1,
            0,
            0,
            u,
            aoColor(0.76, a0),
            aoColor(0.76, a1),
            aoColor(0.76, a2),
            aoColor(0.76, a3),
            swayTop,
            0,
            a0 + a3 > a1 + a2
          );
        }

        // LEFT (-X)
        if (drawLf) {
          const u = getFaceUV('left');
          const a0 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z - 1)), isOpaqueForAO(getB(x - 1, y + 1, z)), isOpaqueForAO(getB(x - 1, y + 1, z - 1)))
            : 1;
          const a1 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z + 1)), isOpaqueForAO(getB(x - 1, y + 1, z)), isOpaqueForAO(getB(x - 1, y + 1, z + 1)))
            : 1;
          const a2 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z - 1)), isOpaqueForAO(getB(x - 1, y - 1, z)), isOpaqueForAO(getB(x - 1, y - 1, z - 1)))
            : 1;
          const a3 = aoEnabled
            ? vertexAO(isOpaqueForAO(getB(x - 1, y, z + 1)), isOpaqueForAO(getB(x - 1, y - 1, z)), isOpaqueForAO(getB(x - 1, y - 1, z + 1)))
            : 1;
          pushQuad(
            buf,
            [wx, topY, wz],
            [wx, topY, wz + 1],
            [wx, botY, wz],
            [wx, botY, wz + 1],
            -1,
            0,
            0,
            u,
            aoColor(0.78, a0),
            aoColor(0.78, a1),
            aoColor(0.78, a2),
            aoColor(0.78, a3),
            swayTop,
            0,
            a0 + a3 > a1 + a2
          );
        }
      }
    }
  }

  const group = new THREE.Group();
  const finalizeMesh = (buf: MeshBuffers, mat: THREE.Material, castShadow: boolean, receiveShadow: boolean) => {
    if (buf.pos.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.norm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
    geo.setAttribute('aSway', new THREE.Float32BufferAttribute(buf.sway, 1));
    geo.setIndex(buf.idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    group.add(mesh);
  };

  finalizeMesh(opaqueBuf, materials.opaque, true, true);
  finalizeMesh(cutoutBuf, materials.cutout, true, true);
  finalizeMesh(waterBuf, materials.water, false, true);
  finalizeMesh(lavaBuf, materials.lava ?? materials.opaque, false, false);

  return group;
}
