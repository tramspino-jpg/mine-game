import type { VillagerProfession } from './decorExpansion';
import { getBiomeAt, getRavineFloorY, getTerrainHeightAt, hash2D, isCaveAirAt, isNonSolidFlora, isRavineAirAt, noise3D } from './noise';
import { BiomeType, BLOCKS, CHUNK_HEIGHT, CHUNK_SIZE, DimensionType, GROUND_LEVEL, isOreBlock, WATER_LEVEL } from './types';
import { stampVillageIntoChunk } from './villageGen';

/**
 * Pick a safe random dry-land spawn coordinate across the world.
 * Avoids oceans, volcanic lava pools, and submerged lowlands.
 */
export function pickRandomSpawn(rng: () => number = Math.random): {
  x: number;
  y: number;
  z: number;
  yaw: number;
} {
  for (let attempt = 0; attempt < 320; attempt++) {
    const x = Math.floor((rng() * 2 - 1) * 420);
    const z = Math.floor((rng() * 2 - 1) * 420);
    // Avoid pre-existing showcase village so spawn feels truly untouched wilderness
    if (Math.hypot(x - 8, z - 40) < 55 || Math.hypot(x - 8, z - 8) < 28) continue;
    const biome = getBiomeAt(x, z);
    if (biome === 'ocean' || biome === 'volcanic') continue;
    const h = getTerrainHeightAt(x, z, biome);
    if (h >= WATER_LEVEL + 1) {
      return { x, y: h, z, yaw: rng() * Math.PI * 2 };
    }
  }
  const fallbackY = getTerrainHeightAt(120, 120, 'plains');
  return { x: 120, y: fallbackY, z: 120, yaw: rng() * Math.PI * 2 };
}

export interface MobSpawnPoint {
  x: number;
  y: number;
  z: number;
  type:
    | 'villager'
    | 'golem'
    | 'frog'
    | 'sheep'
    | 'cow'
    | 'pig'
    | 'chicken'
    | 'wolf'
    | 'fox'
    | 'dolphin'
    | 'fish'
    | 'elder_guardian'
    | 'lava_overlord';
  variant?: BiomeType;
  profession?: VillagerProfession;
}

export interface LootChestData {
  x: number;
  y: number;
  z: number;
  items: Record<string, number>;
}

export interface DarkHostileSeed {
  x: number;
  y: number;
  z: number;
  type: 'zombie' | 'skeleton' | 'spider' | 'creeper';
}

export interface ChunkData {
  cx: number;
  cz: number;
  data: Uint16Array;
  biome: BiomeType;
  minY: number;
  maxY: number;
  spawns: MobSpawnPoint[];
  darkHostiles: DarkHostileSeed[];
  chestsLoot: LootChestData[];
}

export function blockIndex(lx: number, ly: number, lz: number): number {
  return lx + lz * CHUNK_SIZE + ly * CHUNK_SIZE * CHUNK_SIZE;
}

export type ChunkBlockArray = Uint16Array | Uint8Array;

export function getLocalBlock(data: ChunkBlockArray, lx: number, ly: number, lz: number): number {
  if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || ly < 0 || ly >= CHUNK_HEIGHT) {
    return BLOCKS.AIR;
  }
  return data[blockIndex(lx, ly, lz)];
}

export function setLocalBlock(data: ChunkBlockArray, lx: number, ly: number, lz: number, id: number): void {
  if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || ly < 0 || ly >= CHUNK_HEIGHT) {
    return;
  }
  data[blockIndex(lx, ly, lz)] = id;
}

function placeOakTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number, isSwamp: boolean) {
  const height = isSwamp ? 5 + Math.floor(hash2D(gx, gz, 11) * 2) : 4 + Math.floor(hash2D(gx, gz, 11) * 3);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.WOOD);
  }
  const rad = isSwamp ? 3 : 2;
  const canopyBottom = baseY + height - 2;
  const canopyTop = baseY + height + 1;
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dy = canopyBottom; dy <= canopyTop; dy++) {
        const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) * 0.9;
        if (dist <= rad + 1.4 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.LEAVES);
        }
      }
    }
  }
  if (isSwamp) {
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        const edge = Math.abs(dx) === rad || Math.abs(dz) === rad;
        if (!edge) continue;
        if (getLocalBlock(data, lx + dx, canopyBottom, lz + dz) === BLOCKS.LEAVES && hash2D(gx + dx, gz + dz, 33) < 0.48) {
          const vineLen = 2 + Math.floor(hash2D(gx + dx, gz + dz, 34) * 3);
          for (let vy = 1; vy <= vineLen; vy++) {
            const ty = canopyBottom - vy;
            if (ty > WATER_LEVEL && getLocalBlock(data, lx + dx, ty, lz + dz) === BLOCKS.AIR) {
              setLocalBlock(data, lx + dx, ty, lz + dz, BLOCKS.VINES);
            } else {
              break;
            }
          }
        }
      }
    }
  }
}

function placeSleepTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 211) * 3);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.SLEEP_WOOD);
  }
  const colorRoll = hash2D(gx, gz, 212);
  const leafBlock =
    colorRoll < 0.34
      ? BLOCKS.SLEEP_LEAVES_YELLOW
      : colorRoll < 0.67
        ? BLOCKS.SLEEP_LEAVES_ORANGE
        : BLOCKS.SLEEP_LEAVES_RED;

  const rad = 2;
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dy = baseY + height - 2; dy <= baseY + height + 1; dy++) {
        const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) * 0.85;
        if (dist <= 3.6 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          // Occasional dappled leaf mixing across the 3 autumn colors!
          const mix = hash2D(gx + dx, gz + dz, dy + 300);
          const pick =
            mix < 0.14
              ? BLOCKS.SLEEP_LEAVES_YELLOW
              : mix < 0.28
                ? BLOCKS.SLEEP_LEAVES_ORANGE
                : mix < 0.4
                  ? BLOCKS.SLEEP_LEAVES_RED
                  : leafBlock;
          setLocalBlock(data, lx + dx, dy, lz + dz, pick);
        }
      }
    }
  }
}

function placeBirchTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 21) * 2);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.BIRCH_WOOD);
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dy = baseY + height - 2; dy <= baseY + height + 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) <= 3) {
          if (getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
            setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.BIRCH_LEAVES);
          }
        }
      }
    }
  }
}

function placeSwampTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 111) * 2);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.SWAMP_WOOD);
  }
  // Mangrove/swamp buttress roots at base
  const rootDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [rx, rz] of rootDirs) {
    if (hash2D(gx + rx, gz + rz, 113) < 0.55) {
      if (getLocalBlock(data, lx + rx, baseY, lz + rz) === BLOCKS.AIR) {
        setLocalBlock(data, lx + rx, baseY, lz + rz, BLOCKS.SWAMP_WOOD);
      }
    }
  }
  const rad = 3;
  const canopyBottom = baseY + height - 2;
  const canopyTop = baseY + height + 1;
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dy = canopyBottom; dy <= canopyTop; dy++) {
        const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) * 0.9;
        if (dist <= rad + 1.4 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.SWAMP_LEAVES);
        }
      }
    }
  }
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      const edge = Math.abs(dx) === rad || Math.abs(dz) === rad;
      if (!edge) continue;
      if (getLocalBlock(data, lx + dx, canopyBottom, lz + dz) === BLOCKS.SWAMP_LEAVES && hash2D(gx + dx, gz + dz, 33) < 0.52) {
        const vineLen = 2 + Math.floor(hash2D(gx + dx, gz + dz, 34) * 3);
        for (let vy = 1; vy <= vineLen; vy++) {
          const ty = canopyBottom - vy;
          if (ty > WATER_LEVEL && getLocalBlock(data, lx + dx, ty, lz + dz) === BLOCKS.AIR) {
            setLocalBlock(data, lx + dx, ty, lz + dz, BLOCKS.VINES);
          } else {
            break;
          }
        }
      }
    }
  }
}

function placePineTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number, snowy = false) {
  const height = 6 + Math.floor(hash2D(gx, gz, 41) * 3);
  const leafId = snowy ? BLOCKS.SNOW_LEAVES : BLOCKS.SPRUCE_LEAVES;
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.SPRUCE_WOOD);
  }
  for (let dy = 2; dy <= height + 1; dy++) {
    const r = dy === height + 1 ? 0 : dy >= height - 1 ? 1 : dy % 2 === 0 ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 1 && getLocalBlock(data, lx + dx, baseY + dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, baseY + dy, lz + dz, leafId);
        }
      }
    }
  }
}

function placeSpruceTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 7 + Math.floor(hash2D(gx, gz, 45) * 3);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.SPRUCE_WOOD);
  }
  for (let dy = 2; dy <= height + 1; dy++) {
    const tier = height + 1 - dy;
    const r = dy === height + 1 ? 0 : tier <= 1 ? 1 : tier % 2 === 0 ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 1 && getLocalBlock(data, lx + dx, baseY + dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, baseY + dy, lz + dz, BLOCKS.SPRUCE_LEAVES);
        }
      }
    }
  }
}

function placeDarkOakTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 511) * 2);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.DARK_OAK_WOOD);
    setLocalBlock(data, lx + 1, baseY + ty, lz, BLOCKS.DARK_OAK_WOOD);
    setLocalBlock(data, lx, baseY + ty, lz + 1, BLOCKS.DARK_OAK_WOOD);
    setLocalBlock(data, lx + 1, baseY + ty, lz + 1, BLOCKS.DARK_OAK_WOOD);
  }
  for (let dx = -2; dx <= 3; dx++) {
    for (let dz = -2; dz <= 3; dz++) {
      for (let dy = baseY + height - 2; dy <= baseY + height + 1; dy++) {
        const cx = dx - 0.5;
        const cz = dz - 0.5;
        const dist = Math.hypot(cx, cz) + Math.abs(dy - (baseY + height - 1)) * 0.7;
        if (dist <= 3.35 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.DARK_OAK_LEAVES);
        }
      }
    }
  }
}

function placeAcaciaTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 611) * 2);
  const leanX = hash2D(gx, gz, 612) < 0.5 ? 1 : -1;
  const leanZ = hash2D(gx, gz, 613) < 0.5 ? 1 : -1;
  let tx = lx;
  let tz = lz;
  for (let ty = 0; ty < height; ty++) {
    if (ty === Math.floor(height * 0.5)) {
      if (tx + leanX >= 3 && tx + leanX <= 12) tx += leanX;
      if (tz + leanZ >= 3 && tz + leanZ <= 12) tz += leanZ;
    }
    setLocalBlock(data, tx, baseY + ty, tz, BLOCKS.ACACIA_WOOD);
  }
  // Flat savanna parasol canopy
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= 3.1 && getLocalBlock(data, tx + dx, baseY + height - 1, tz + dz) === BLOCKS.AIR) {
        setLocalBlock(data, tx + dx, baseY + height - 1, tz + dz, BLOCKS.ACACIA_LEAVES);
      }
      if (d <= 1.8 && getLocalBlock(data, tx + dx, baseY + height, tz + dz) === BLOCKS.AIR) {
        setLocalBlock(data, tx + dx, baseY + height, tz + dz, BLOCKS.ACACIA_LEAVES);
      }
    }
  }
}

function placePalmTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 311) * 3);
  const leanX = hash2D(gx, gz, 312) < 0.5 ? 1 : -1;
  let tx = lx;
  for (let ty = 0; ty < height; ty++) {
    if (ty === Math.floor(height * 0.55) && tx + leanX >= 2 && tx + leanX <= 13) {
      setLocalBlock(data, tx, baseY + ty, lz, BLOCKS.PALM_WOOD);
      tx += leanX;
    }
    setLocalBlock(data, tx, baseY + ty, lz, BLOCKS.PALM_WOOD);
  }
  const topY = baseY + height;
  setLocalBlock(data, tx, topY, lz, BLOCKS.PALM_LEAVES);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  for (const [dx, dz] of dirs) {
    const len = Math.abs(dx) + Math.abs(dz) === 1 ? 3 : 2;
    for (let step = 1; step <= len; step++) {
      const py = step === len ? topY - 1 : topY;
      setLocalBlock(data, tx + dx * step, py, lz + dz * step, BLOCKS.PALM_LEAVES);
    }
  }
}

function placeSakuraTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 5 + Math.floor(hash2D(gx, gz, 411) * 3);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.SAKURA_WOOD);
  }
  const rad = 3;
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dy = baseY + height - 2; dy <= baseY + height + 1; dy++) {
        const d = Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) * 0.9;
        if (d <= 4.1 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.SAKURA_LEAVES);
        }
      }
    }
  }
}

function placeJungleTree(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  const height = 7 + Math.floor(hash2D(gx, gz, 711) * 4);
  for (let ty = 0; ty < height; ty++) {
    setLocalBlock(data, lx, baseY + ty, lz, BLOCKS.WOOD);
    if (ty >= 1 && ty <= height - 2) {
      if (hash2D(gx + ty, gz, 712) < 0.45 && getLocalBlock(data, lx + 1, baseY + ty, lz) === BLOCKS.AIR) {
        setLocalBlock(data, lx + 1, baseY + ty, lz, BLOCKS.VINES);
      }
      if (hash2D(gx, gz + ty, 713) < 0.45 && getLocalBlock(data, lx, baseY + ty, lz + 1) === BLOCKS.AIR) {
        setLocalBlock(data, lx, baseY + ty, lz + 1, BLOCKS.VINES);
      }
    }
  }
  const rad = 3;
  const canopyBottom = baseY + height - 2;
  const canopyTop = baseY + height + 2;
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dy = canopyBottom; dy <= canopyTop; dy++) {
        const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy - (baseY + height - 1)) * 0.85;
        if (dist <= rad + 1.2 && getLocalBlock(data, lx + dx, dy, lz + dz) === BLOCKS.AIR) {
          setLocalBlock(data, lx + dx, dy, lz + dz, BLOCKS.LEAVES);
        }
      }
    }
  }
  for (let dx = -rad; dx <= rad; dx++) {
    for (let dz = -rad; dz <= rad; dz++) {
      if (Math.abs(dx) === rad || Math.abs(dz) === rad) {
        if (getLocalBlock(data, lx + dx, canopyBottom, lz + dz) === BLOCKS.LEAVES && hash2D(gx + dx, gz + dz, 714) < 0.55) {
          const vineLen = 3 + Math.floor(hash2D(gx + dx, gz + dz, 715) * 4);
          for (let vy = 1; vy <= vineLen; vy++) {
            const ty = canopyBottom - vy;
            if (ty > WATER_LEVEL && getLocalBlock(data, lx + dx, ty, lz + dz) === BLOCKS.AIR) {
              setLocalBlock(data, lx + dx, ty, lz + dz, BLOCKS.VINES);
            } else {
              break;
            }
          }
        }
      }
    }
  }
}

function isSandySurfaceBlock(id: number): boolean {
  return id === BLOCKS.SAND || id === BLOCKS.RED_SAND || id === BLOCKS.SANDSTONE;
}

function hasNearbyWater(data: ChunkBlockArray, lx: number, lz: number, radius = 3): boolean {
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const nx = lx + dx;
      const nz = lz + dz;
      if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) continue;
      if (getLocalBlock(data, nx, WATER_LEVEL, nz) === BLOCKS.WATER) {
        return true;
      }
    }
  }
  return false;
}

function maybeAttachBeehive(data: ChunkBlockArray, lx: number, baseY: number, lz: number, gx: number, gz: number) {
  if (hash2D(gx, gz, 919) > 0.34) return;
  let flowersNear = 0;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dy = -1; dy <= 1; dy++) {
        const b = getLocalBlock(data, lx + dx, baseY + dy, lz + dz);
        if (b === BLOCKS.FLOWER_POPPY || b === BLOCKS.FLOWER_DANDELION || b === BLOCKS.FLOWER_BLUEBELL || b === BLOCKS.FALLEN_PETAL) {
          flowersNear++;
        }
      }
    }
  }
  if (flowersNear >= 2 && getLocalBlock(data, lx + 1, baseY + 2, lz) === BLOCKS.AIR) {
    setLocalBlock(data, lx + 1, baseY + 2, lz, BLOCKS.BEEHIVE);
  }
}

function placeFallenLog(
  data: ChunkBlockArray,
  heights: Uint8Array,
  lx: number,
  lz: number,
  gx: number,
  gz: number,
  axis: 'x' | 'z',
  sleepVariant = false
) {
  const len = 3 + (hash2D(gx, gz, 61) > 0.4 ? 1 : 0);
  const logBlock = sleepVariant
    ? axis === 'x' ? BLOCKS.SLEEP_LOG_X : BLOCKS.SLEEP_LOG_Z
    : axis === 'x' ? BLOCKS.MOSSY_LOG_X : BLOCKS.MOSSY_LOG_Z;
  const baseH = heights[lx + lz * CHUNK_SIZE];
  if (baseH < WATER_LEVEL) return;

  for (let i = 0; i < len; i++) {
    const cx = axis === 'x' ? lx + i : lx;
    const cz = axis === 'z' ? lz + i : lz;
    if (cx < 0 || cx >= CHUNK_SIZE || cz < 0 || cz >= CHUNK_SIZE) break;
    const h = heights[cx + cz * CHUNK_SIZE];
    if (Math.abs(h - baseH) > 1 || h < WATER_LEVEL) break;

    const targetY = baseH + 1;
    if (getLocalBlock(data, cx, targetY, cz) === BLOCKS.AIR) {
      setLocalBlock(data, cx, targetY, cz, logBlock);
      const decoRoll = hash2D(gx + i, gz + i, 65);
      if (decoRoll < 0.36) {
        setLocalBlock(data, cx, targetY + 1, cz, decoRoll < 0.18 ? BLOCKS.MUSHROOM_RED : BLOCKS.MUSHROOM_BROWN);
      }
    }
  }
}

/**
 * Depth-stratified underground rock strata & ore picker (ALWAYS strictly buried below h - 4):
 * - Diverse rock pockets via smooth 3D noise: Granite, Hoa Cương, Diorite, Andesite, Tuff, Calcite, Dripstone, Gneiss, Quartzite
 * - Coal: y = 36..h-5
 * - Copper: y = 55..h-5
 * - Iron / Deepslate Iron: y = 18..128
 * - Silver: y = 26..106
 * - Gold / Deepslate Gold: y = 14..98
 * - Sulfur: y = 30..104
 * - FIRE_ORE (Quặng Lửa): chosen deep strata y = 46..108 (plus volcanic areas)
 * - Lapis: y = 18..88
 * - Redstone: y = 12..78
 * - Titanium: very deep y = 10..68
 * - Dark Crystal Ore: very deep glowing purple veins y = 8..60
 * - DIAMOND_ORE / DEEPSLATE_DIAMOND_ORE: VERY DEEP (y = 8..62)!
 */
function pickUndergroundBlock(gx: number, y: number, gz: number, biome: BiomeType, surfaceH: number): number {
  const isAbyss = y < 42;
  const isDeep = y < 104;
  const r = hash2D(gx + y * 7, gz - y * 13, 99);

  // Strict non-exposure rule: ores NEVER spawn within 4 blocks of the open surface!
  // Richer natural multi-block ore veins throughout deep stone & Abyss Slate.
  if (y < surfaceH - 4) {
    const vein = noise3D(gx * 0.25 + 13.4, y * 0.29 - 7.1, gz * 0.25 + 31.8);
    if (vein > 0.26) {
      const sel = Math.max(0, Math.min(0.999, (noise3D(gx * 0.14 + 41.2, y * 0.16 + 19.7, gz * 0.14 - 28.4) + 0.72) / 1.44));
      if (y < 66 && sel < 0.085) return isDeep ? BLOCKS.DEEPSLATE_DIAMOND_ORE : BLOCKS.DIAMOND_ORE;
      if (y < 64 && sel < 0.16) return BLOCKS.DARK_CRYSTAL_ORE;
      if (y < 72 && sel < 0.24) return BLOCKS.TITANIUM_ORE;
      if (y >= 44 && y <= 112 && sel < (biome === 'volcanic' ? 0.40 : 0.32)) return BLOCKS.FIRE_ORE;
      if (y >= 10 && y <= 82 && sel < 0.40) return BLOCKS.REDSTONE_ORE;
      if (y >= 16 && y <= 92 && sel < 0.48) return BLOCKS.LAPIS_ORE;
      if (y >= 26 && y <= 108 && sel < 0.56) return BLOCKS.SULFUR_ORE;
      if (y < 80 && sel < 0.62) return BLOCKS.EMERALD_ORE;
      if (y >= 24 && y <= 110 && sel < 0.70) return BLOCKS.SILVER_ORE;
      if (y < 102 && sel < 0.79) return isDeep ? BLOCKS.DEEPSLATE_GOLD_ORE : BLOCKS.GOLD_ORE;
      if (y >= 16 && y <= 130 && sel < 0.89) return isDeep ? BLOCKS.DEEPSLATE_IRON_ORE : BLOCKS.IRON_ORE;
      if (y >= 52 && sel < 0.94) return BLOCKS.COPPER_ORE;
      if (y >= 34) return BLOCKS.COAL_ORE;
      return isDeep ? BLOCKS.DEEPSLATE_IRON_ORE : BLOCKS.IRON_ORE;
    }
  }

  if (y < 32 && r > 0.95) return BLOCKS.MAGMA_BLOCK;
  if (y > 42 && y < 78 && r > 0.985) return BLOCKS.AMETHYST_BLOCK;

  // Geological 3D noise pockets for diverse natural cave rock strata!
  const n1 = noise3D(gx * 0.085, y * 0.11, gz * 0.085);
  const n2 = noise3D(gx * 0.07 + 41.3, y * 0.095 - 19.7, gz * 0.07 + 23.1);

  if (isAbyss && n1 < 0.35) return BLOCKS.ABYSS_SLATE;
  if (n1 > 0.42 && n2 > 0.18) return BLOCKS.HOA_CUONG;
  if (n1 > 0.34 && n2 <= 0.18) return BLOCKS.GRANITE;
  if (n1 < -0.38 && n2 > 0.22) return BLOCKS.DIORITE;
  if (n1 < -0.32 && n2 <= -0.18) return BLOCKS.ANDESITE;
  if (n2 > 0.44 && y < 118) return BLOCKS.CALCITE;
  if (n2 < -0.44 && y < 126) return BLOCKS.DRIPSTONE;
  if (n1 > 0.2 && n2 < -0.32 && y < 96) return BLOCKS.GNEISS;
  if (n1 < -0.16 && n2 > 0.36 && y < 112) return BLOCKS.QUARTZITE;
  if (y < 116 && Math.abs(n1 + n2) < 0.08) return BLOCKS.TUFF;

  if (biome === 'volcanic') return BLOCKS.BASALT;
  return isAbyss ? BLOCKS.ABYSS_SLATE : isDeep ? BLOCKS.DEEPSLATE : BLOCKS.STONE;
}

function generateNetherChunkData(cx: number, cz: number): ChunkData {
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  const gxOffset = cx * CHUNK_SIZE;
  const gzOffset = cz * CHUNK_SIZE;
  const spawns: MobSpawnPoint[] = [];
  const darkHostiles: DarkHostileSeed[] = [];
  const chestsLoot: LootChestData[] = [];

  const NETHER_SEA_Y = 132;
  const NETHER_CEIL_Y = 178;
  const minY = 112;
  const maxY = 182;

  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = gxOffset + x;
      const gz = gzOffset + z;
      const floorN = noise3D(gx * 0.042, 0.2, gz * 0.042);
      const ridgeN = noise3D(gx * 0.09 + 14.3, 0.6, gz * 0.09 - 9.7);
      const floorH = Math.round(138 + floorN * 14 + ridgeN * 5);
      const ceilH = Math.round(168 - Math.abs(floorN) * 10 - ridgeN * 4);
      const isSoulPatch = noise3D(gx * 0.07 - 21.1, 0.1, gz * 0.07 + 13.7) > 0.24;

      for (let y = 112; y <= NETHER_CEIL_Y; y++) {
        const idx = blockIndex(x, y, z);
        if (y === 112 || y === NETHER_CEIL_Y) {
          data[idx] = BLOCKS.BEDROCK;
          continue;
        }
        if (y <= floorH) {
          if (y === floorH && isSoulPatch && floorH <= NETHER_SEA_Y + 7 && floorH >= NETHER_SEA_Y) {
            data[idx] = BLOCKS.SOUL_SAND;
          } else if (y === floorH && floorH <= NETHER_SEA_Y + 1) {
            data[idx] = hash2D(gx, gz, y + 7) < 0.3 ? BLOCKS.MAGMA_BLOCK : BLOCKS.BASALT;
          } else if (y < floorH - 2) {
            const oreN = noise3D(gx * 0.22 + 5.1, y * 0.24, gz * 0.22 - 8.4);
            if (oreN > 0.42) data[idx] = BLOCKS.QUARTZ_ORE;
            else if (oreN < -0.45 && y < 140) data[idx] = BLOCKS.FIRE_ORE;
            else data[idx] = BLOCKS.NETHERRACK;
          } else {
            data[idx] = BLOCKS.NETHERRACK;
          }
        } else if (y >= ceilH) {
          if (y === ceilH && hash2D(gx, gz, 412) < 0.045) {
            data[idx] = BLOCKS.GLOWSTONE;
            if (y - 1 > floorH + 4) setLocalBlock(data, x, y - 1, z, BLOCKS.GLOWSTONE);
          } else {
            data[idx] = BLOCKS.NETHERRACK;
          }
        } else if (y <= NETHER_SEA_Y) {
          data[idx] = BLOCKS.LAVA;
        }
      }
    }
  }

  // Chunk (0,0): Guaranteed safe Obsidian arrival platform + return Nether Portal!
  if (cx === 0 && cz === 0) {
    const platY = GROUND_LEVEL - 1;
    for (let px = 4; px <= 12; px++) {
      for (let pz = 4; pz <= 12; pz++) {
        for (let py = 128; py < platY; py++) {
          setLocalBlock(data, px, py, pz, BLOCKS.NETHERRACK);
        }
        setLocalBlock(data, px, platY, pz, BLOCKS.OBSIDIAN);
        for (let airY = platY + 1; airY <= platY + 6; airY++) {
          setLocalBlock(data, px, airY, pz, BLOCKS.AIR);
        }
      }
    }
    // Framed return Nether Portal at (7..10, 144..147, 11)
    for (let fx = 7; fx <= 10; fx++) {
      setLocalBlock(data, fx, platY + 1, 11, BLOCKS.OBSIDIAN);
      setLocalBlock(data, fx, platY + 5, 11, BLOCKS.OBSIDIAN);
    }
    for (let fy = platY + 2; fy <= platY + 4; fy++) {
      setLocalBlock(data, 7, fy, 11, BLOCKS.OBSIDIAN);
      setLocalBlock(data, 10, fy, 11, BLOCKS.OBSIDIAN);
      setLocalBlock(data, 8, fy, 11, BLOCKS.NETHER_PORTAL);
      setLocalBlock(data, 9, fy, 11, BLOCKS.NETHER_PORTAL);
    }
    setLocalBlock(data, 5, platY + 1, 6, BLOCKS.GLOWSTONE);
    setLocalBlock(data, 11, platY + 1, 6, BLOCKS.GLOWSTONE);
  } else if ((cx === 1 && cz === 1) || hash2D(cx, cz, 666) < 0.14) {
    // Nether Fortress citadel with Lava Overlord boss & treasure chest!
    const fx = 8;
    const fz = 8;
    const fy = GROUND_LEVEL;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        for (let sy = fy - 8; sy < fy; sy++) {
          if (Math.abs(dx) === 5 && Math.abs(dz) === 5) {
            setLocalBlock(data, fx + dx, sy, fz + dz, BLOCKS.NETHER_BRICKS);
          }
        }
        setLocalBlock(data, fx + dx, fy, fz + dz, BLOCKS.NETHER_BRICKS);
        for (let py = 1; py <= 5; py++) {
          const isWall = Math.abs(dx) === 5 || Math.abs(dz) === 5 || py === 5;
          const isDoor = dx >= -1 && dx <= 1 && Math.abs(dz) === 5 && py >= 1 && py <= 3;
          if (isWall && !isDoor) {
            setLocalBlock(data, fx + dx, fy + py, fz + dz, py === 3 && (dx + dz) % 2 === 0 ? BLOCKS.GLOWSTONE : BLOCKS.NETHER_BRICKS);
          } else {
            setLocalBlock(data, fx + dx, fy + py, fz + dz, BLOCKS.AIR);
          }
        }
      }
    }
    setLocalBlock(data, fx, fy + 1, fz - 3, BLOCKS.CHEST);
    chestsLoot.push({
      x: gxOffset + fx,
      y: fy + 1,
      z: gzOffset + fz - 3,
      items: {
        nether_core: 2,
        diamond: 4,
        gold_ingot: 8,
        fire_shard: 6,
        [BLOCKS.QUARTZ_BLOCK]: 12,
        [BLOCKS.OBSIDIAN]: 6,
      },
    });
    spawns.push({ x: gxOffset + fx + 0.5, y: fy + 1.4, z: gzOffset + fz + 0.5, type: 'lava_overlord' });
    darkHostiles.push({ x: gxOffset + fx - 3, y: fy + 1.2, z: gzOffset + fz, type: 'skeleton' });
    darkHostiles.push({ x: gxOffset + fx + 3, y: fy + 1.2, z: gzOffset + fz, type: 'skeleton' });
  }

  return { cx, cz, data, biome: 'volcanic', minY, maxY, spawns, darkHostiles, chestsLoot };
}

export function generateChunkData(cx: number, cz: number, dimension: DimensionType = 'overworld'): ChunkData {
  if (dimension === 'nether') {
    return generateNetherChunkData(cx, cz);
  }
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  const gxOffset = cx * CHUNK_SIZE;
  const gzOffset = cz * CHUNK_SIZE;
  const centerBiome = getBiomeAt(gxOffset + 8, gzOffset + 8);
  const heights = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE);
  const biomes: BiomeType[] = new Array(CHUNK_SIZE * CHUNK_SIZE);
  const spawns: MobSpawnPoint[] = [];
  const darkHostiles: DarkHostileSeed[] = [];
  const chestsLoot: LootChestData[] = [];

  let minY = 0;
  let maxY = GROUND_LEVEL + 16;

  // Precompute optional spherical Amethyst Geode once per chunk (big perf win vs per-voxel hashing!)
  const hasGeode = hash2D(cx * 19, cz * 37, 777) < 0.14;
  const geodeX = gxOffset + 8;
  const geodeZ = gzOffset + 8;
  const geodeY = 48 + Math.floor(hash2D(cx, cz, 778) * 42);
  const geodeR = 6.2;

  // 1. Base Terrain, 3D Caves, Deepslate Strata & Depth-Stratified Ores
  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = gxOffset + x;
      const gz = gzOffset + z;
      const biome = getBiomeAt(gx, gz);
      const h = getTerrainHeightAt(gx, gz, biome);
      const rFloor = getRavineFloorY(gx, gz);
      const nearSpawn = Math.hypot(gx - 8, gz - 8) < 5;
      heights[x + z * CHUNK_SIZE] = h;
      biomes[x + z * CHUNK_SIZE] = biome;
      if (h + 12 > maxY) maxY = Math.min(CHUNK_HEIGHT - 1, h + 12);

      for (let y = 0; y <= Math.max(h, WATER_LEVEL); y++) {
        const idx = blockIndex(x, y, z);
        if (y === 0) {
          data[idx] = BLOCKS.BEDROCK;
          continue;
        }
        if (y < h) {
          // Carve Stone Ravines (fissures with bottom water & deep ore veins) + colossal underground 3D caves
          if (!nearSpawn && isRavineAirAt(gx, y, gz, h, rFloor)) {
            if (y <= rFloor + 2) data[idx] = BLOCKS.WATER;
            else data[idx] = BLOCKS.AIR;
            continue;
          }
          // Spherical underground Amethyst Geode (hollow cavern with outer basalt, amethyst+budding wall & sparkling clusters)
          if (hasGeode && !nearSpawn) {
            const dyG = y - geodeY;
            if (dyG >= -geodeR && dyG <= geodeR) {
              const distSq = (gx - geodeX) * (gx - geodeX) + dyG * dyG + (gz - geodeZ) * (gz - geodeZ);
              if (distSq <= geodeR * geodeR) {
                const dist = Math.sqrt(distSq);
                if (dist >= geodeR - 1.35) {
                  data[idx] = BLOCKS.BASALT;
                } else if (dist >= geodeR - 2.65) {
                  data[idx] = hash2D(gx, gz, y + 779) < 0.14 ? 302 : BLOCKS.AMETHYST_BLOCK;
                } else if (dist >= geodeR - 3.65 && hash2D(gx, gz, y + 781) < 0.44) {
                  data[idx] = BLOCKS.AMETHYST_CLUSTER;
                } else {
                  data[idx] = BLOCKS.AIR;
                }
                continue;
              }
            }
          }

          if (!nearSpawn && isCaveAirAt(gx, y, gz, h, biome)) {
            if (y <= 18) data[idx] = BLOCKS.LAVA;
            else if (biome === 'forest' && y > 62 && y < h - 8 && hash2D(gx, gz, y + 313) < 0.08) {
              data[idx] = BLOCKS.VINES;
            } else {
              data[idx] = BLOCKS.AIR;
            }
            continue;
          }

          if (y < h - 4) {
            data[idx] = pickUndergroundBlock(gx, y, gz, biome, h);
          } else {
            data[idx] =
              biome === 'desert'
                ? hash2D(gx, gz, 24) < 0.25 ? BLOCKS.SANDSTONE : BLOCKS.SAND
                : biome === 'ocean'
                  ? hash2D(gx, gz, 25) < 0.35 ? BLOCKS.CLAY : BLOCKS.SAND
                  : biome === 'swamp'
                    ? BLOCKS.MUD
                    : biome === 'forest_sleep'
                      ? BLOCKS.SLEEP_DIRT
                      : biome === 'volcanic'
                        ? BLOCKS.BASALT
                        : biome === 'deep_dark'
                          ? 317
                          : BLOCKS.DIRT;
          }
        } else if (y === h) {
          if (!nearSpawn && isRavineAirAt(gx, y, gz, h, rFloor)) {
            data[idx] = BLOCKS.AIR;
            continue;
          }
          if (h < WATER_LEVEL) {
            if (biome === 'volcanic') {
              data[idx] = hash2D(gx, gz, 81) < 0.28 ? BLOCKS.OBSIDIAN : hash2D(gx, gz, 82) < 0.45 ? BLOCKS.MAGMA_BLOCK : BLOCKS.BASALT;
            } else if (biome === 'ocean') {
              const or = hash2D(gx, gz, 51);
              data[idx] = or < 0.08 ? BLOCKS.CORAL_PINK : or < 0.16 ? BLOCKS.CORAL_BLUE : or < 0.22 ? BLOCKS.PRISMARINE : or < 0.45 ? BLOCKS.GRAVEL : or < 0.62 ? BLOCKS.CLAY : BLOCKS.SAND;
            } else {
              const wr = hash2D(gx, gz, 52);
              data[idx] = biome === 'swamp' ? (wr < 0.35 ? BLOCKS.CLAY : BLOCKS.MUD) : biome === 'desert' ? BLOCKS.SAND : wr < 0.35 ? BLOCKS.SAND : wr < 0.6 ? BLOCKS.GRAVEL : BLOCKS.CLAY;
            }
          } else {
            if (biome === 'desert') data[idx] = hash2D(gx, gz, 61) < 0.18 ? BLOCKS.RED_SAND : BLOCKS.SAND;
            else if (biome === 'ocean') data[idx] = BLOCKS.SAND;
            else if (biome === 'river') data[idx] = h <= WATER_LEVEL + 1 ? BLOCKS.SAND : BLOCKS.GRASS;
            else if (biome === 'plains' && h <= WATER_LEVEL + 1) data[idx] = BLOCKS.SAND;
            else if (biome === 'snow') {
              const iceSpot = noise3D(gx * 0.06 + 5, 0.2, gz * 0.06 - 9);
              data[idx] = h > WATER_LEVEL + 14 || iceSpot > 0.38 ? BLOCKS.BLUE_ICE : iceSpot > 0.12 ? BLOCKS.PACKED_ICE : BLOCKS.SNOW_GRASS;
            }
            else if (biome === 'swamp') data[idx] = hash2D(gx, gz, 17) < 0.28 ? BLOCKS.MUD : BLOCKS.SWAMP_GRASS;
            else if (biome === 'sakura_glade') data[idx] = BLOCKS.SAKURA_GRASS;
            else if (biome === 'jungle') data[idx] = BLOCKS.JUNGLE_GRASS;
            else if (biome === 'spruce_forest') data[idx] = BLOCKS.SPRUCE_GRASS;
            else if (biome === 'forest_sleep') {
              // 2-color smooth red/orange autumn ground transition!
              const band = noise3D(gx * 0.09, 0.3, gz * 0.09);
              data[idx] = band > 0 ? BLOCKS.SLEEP_GRASS_RED : BLOCKS.SLEEP_GRASS_ORANGE;
            } else if (biome === 'volcanic') {
              const vr = hash2D(gx, gz, 91);
              data[idx] = vr < 0.12 ? BLOCKS.MAGMA_BLOCK : vr < 0.22 ? BLOCKS.TUFF : vr < 0.34 ? BLOCKS.OBSIDIAN : BLOCKS.BASALT;
            } else if (biome === 'deep_dark') {
              data[idx] = hash2D(gx, gz, 94) < 0.16 ? 317 : 316;
            } else data[idx] = BLOCKS.GRASS;
          }
        } else if (y <= WATER_LEVEL) {
          if (biome === 'volcanic') {
            data[idx] = BLOCKS.LAVA;
          } else if (biome === 'snow') {
            const thickSpot = noise3D(gx * 0.08 - 4, 0.4, gz * 0.08 + 11) > 0.12;
            const glacierShelf = noise3D(gx * 0.048 + 17, 0.7, gz * 0.048 - 13) > 0.24;
            const iceDepth = glacierShelf ? 4 : thickSpot ? 2 : 1;
            if (y === WATER_LEVEL) data[idx] = thickSpot || glacierShelf ? BLOCKS.BLUE_ICE : BLOCKS.PACKED_ICE;
            else if (y >= WATER_LEVEL - iceDepth && y > h) {
              data[idx] = y === WATER_LEVEL - 1 && glacierShelf ? BLOCKS.BLUE_ICE : BLOCKS.PACKED_ICE;
            } else data[idx] = BLOCKS.WATER;
          } else if (biome === 'swamp') {
            data[idx] = BLOCKS.SWAMP_WATER;
          } else {
            data[idx] = BLOCKS.WATER;
          }
        }
      }
    }
  }

  // 1a. Reduced air exposure for Diamond Ore (50% removed when exposed directly to air)
  for (let x = 1; x < CHUNK_SIZE - 1; x++) {
    for (let z = 1; z < CHUNK_SIZE - 1; z++) {
      const h = heights[x + z * CHUNK_SIZE];
      const topCheck = Math.min(68, h - 5);
      for (let y = 6; y < topCheck; y++) {
        const idx = blockIndex(x, y, z);
        const b = data[idx];
        if (b !== BLOCKS.DIAMOND_ORE && b !== BLOCKS.DEEPSLATE_DIAMOND_ORE) continue;
        const exposed =
          data[blockIndex(x + 1, y, z)] === BLOCKS.AIR ||
          data[blockIndex(x - 1, y, z)] === BLOCKS.AIR ||
          data[blockIndex(x, y + 1, z)] === BLOCKS.AIR ||
          data[blockIndex(x, y - 1, z)] === BLOCKS.AIR ||
          data[blockIndex(x, y, z + 1)] === BLOCKS.AIR ||
          data[blockIndex(x, y, z - 1)] === BLOCKS.AIR;
        if (exposed && hash2D(gxOffset + x, gzOffset + z, y * 13 + 911) < 0.5) {
          data[idx] = b === BLOCKS.DEEPSLATE_DIAMOND_ORE ? BLOCKS.DEEPSLATE : BLOCKS.STONE;
        }
      }
    }
  }

  // 1b. Cave Stalactites (hanging from cave ceilings) & Stalagmites (rising from cave floors)
  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = gxOffset + x;
      const gz = gzOffset + z;
      const h = heights[x + z * CHUNK_SIZE];
      const topCaveY = Math.min(CHUNK_HEIGHT - 2, h - 6);
      for (let y = 22; y <= topCaveY; y++) {
        if (data[blockIndex(x, y, z)] !== BLOCKS.AIR) continue;
        const above = data[blockIndex(x, y + 1, z)];
        const below = data[blockIndex(x, y - 1, z)];
        if (
          above !== BLOCKS.AIR &&
          above !== BLOCKS.WATER &&
          above !== BLOCKS.SWAMP_WATER &&
          above !== BLOCKS.LAVA &&
          above !== BLOCKS.STALACTITE &&
          above !== BLOCKS.STALAGMITE &&
          below === BLOCKS.AIR &&
          hash2D(gx, gz, y + 701) < 0.085
        ) {
          data[blockIndex(x, y, z)] = BLOCKS.STALACTITE;
        } else if (
          below !== BLOCKS.AIR &&
          below !== BLOCKS.WATER &&
          below !== BLOCKS.SWAMP_WATER &&
          below !== BLOCKS.LAVA &&
          below !== BLOCKS.STALACTITE &&
          below !== BLOCKS.STALAGMITE &&
          above === BLOCKS.AIR &&
          hash2D(gx, gz, y + 702) < 0.075
        ) {
          data[blockIndex(x, y, z)] = BLOCKS.STALAGMITE;
        } else if (y < 95 && above !== BLOCKS.AIR && hash2D(gx, gz, y + 799) < 0.018) {
          // Abandoned cave cobwebs!
          data[blockIndex(x, y, z)] = BLOCKS.COBWEB;
        }
        // Dark cave / colossal cavern monster seeds (strictly capped at 5 per chunk!)
        if (
          darkHostiles.length < 5 &&
          y > 22 &&
          y < h - 8 &&
          above === BLOCKS.AIR &&
          below !== BLOCKS.AIR &&
          !isNonSolidFlora(below) &&
          below !== BLOCKS.LAVA &&
          hash2D(gx, gz, y + 907) < 0.028
        ) {
          const rHost = hash2D(gx, gz, y + 909);
          darkHostiles.push({
            x: gx + 0.5,
            y: y + 0.1,
            z: gz + 0.5,
            type: rHost < 0.34 ? 'zombie' : rHost < 0.62 ? 'skeleton' : rHost < 0.84 ? 'spider' : 'creeper',
          });
        }
      }
      // Lush moss carpet inside Ancient Forest underground caves!
      if (biomes[x + z * CHUNK_SIZE] === 'forest') {
        for (let y = 58; y < topCaveY; y++) {
          if (
            data[blockIndex(x, y, z)] === BLOCKS.AIR &&
            data[blockIndex(x, y - 1, z)] !== BLOCKS.AIR &&
            data[blockIndex(x, y - 1, z)] !== BLOCKS.LAVA &&
            hash2D(gx, gz, y + 511) < 0.38
          ) {
            data[blockIndex(x, y - 1, z)] = BLOCKS.MOSS_BLOCK;
          }
        }
      }
    }
  }

  // Pure untouched survival wilderness — ZERO pre-placed starter furnace/table/bed!
  if (cx === 0 && cz === 0) {
    spawns.push({ x: 10.5, y: heights[10 + 10 * CHUNK_SIZE] + 1.2, z: 10.5, type: 'sheep' });
    spawns.push({ x: 12.5, y: heights[12 + 12 * CHUNK_SIZE] + 1.2, z: 12.5, type: 'chicken' });
  }

  // 3. Vegetation, Underwater Reefs, Fallen Logs, Trees & Forest Sleep
  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = gxOffset + x;
      const gz = gzOffset + z;
      if (Math.hypot(gx - 8, gz - 8) < 2.2) continue;

      const h = heights[x + z * CHUNK_SIZE];
      const biome = biomes[x + z * CHUNK_SIZE];
      const r1 = hash2D(gx, gz, 1);
      const r2 = hash2D(gx, gz, 2);

      // Underwater life: Dark deep kelp forest clusters, Seagrass, Dolphin & Fish!
      if (h < WATER_LEVEL) {
        if (biome === 'ocean' || biome === 'river' || biome === 'plains' || biome === 'swamp') {
          if (h < WATER_LEVEL - 1) {
            const kelpCluster = noise3D(gx * 0.16, 0.2, gz * 0.16);
            if (biome === 'ocean' && kelpCluster > 0.12 && r1 < 0.45) {
              const kelpH = Math.min(WATER_LEVEL - h - 1, 3 + Math.floor(r2 * 5));
              for (let ky = 1; ky <= kelpH; ky++) {
                setLocalBlock(data, x, h + ky, z, BLOCKS.KELP);
              }
            } else if (r1 < 0.16) {
              const kelpH = Math.min(WATER_LEVEL - h - 1, 1 + Math.floor(r2 * 4));
              for (let ky = 1; ky <= kelpH; ky++) {
                setLocalBlock(data, x, h + ky, z, BLOCKS.KELP);
              }
            } else if (r1 < 0.34) {
              setLocalBlock(data, x, h + 1, z, BLOCKS.SEAGRASS);
            } else if (biome === 'ocean' && r1 > 0.992) {
              setLocalBlock(data, x, h + 1, z, BLOCKS.SEA_LANTERN);
            }
          }
          if (biome === 'ocean' && r1 > 0.985 && spawns.length < 3) {
            spawns.push({ x: gx + 0.5, y: Math.min(WATER_LEVEL - 1, h + 2.5), z: gz + 0.5, type: r2 < 0.45 ? 'dolphin' : 'fish', variant: 'ocean' });
          } else if (biome === 'river' && r1 > 0.975 && spawns.length < 2) {
            spawns.push({ x: gx + 0.5, y: Math.max(h + 1.0, WATER_LEVEL - 0.8), z: gz + 0.5, type: 'fish', variant: 'river' });
          }
        }
        if (biome === 'swamp') {
          const cluster = Math.sin(gx * 0.42) * Math.cos(gz * 0.42);
          if (cluster > 0.05 && r1 < 0.4) {
            setLocalBlock(data, x, WATER_LEVEL + 1, z, r2 < 0.3 ? BLOCKS.LILY_LOTUS : BLOCKS.LILY_PAD);
          } else if (r1 < 0.12) {
            setLocalBlock(data, x, WATER_LEVEL + 1, z, BLOCKS.LILY_PAD);
          }
          if (r1 > 0.985 && spawns.length < 2) {
            spawns.push({ x: gx + 0.5, y: WATER_LEVEL + 1.1, z: gz + 0.5, type: 'frog' });
          }
        }
        continue;
      }

      if (getLocalBlock(data, x, h + 1, z) !== BLOCKS.AIR) continue;

      if (biome === 'forest_sleep') {
        if (x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.048) {
          placeSleepTree(data, x, h + 1, z, gx, gz);
        } else if (x >= 2 && x <= 11 && z >= 2 && z <= 11 && r1 > 0.935) {
          // Many more fallen logs in Forest Sleep!
          placeFallenLog(data, heights, x, z, gx, gz, r2 > 0.5 ? 'x' : 'z', true);
        } else if (r1 < 0.16) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.FALLEN_LEAF);
        } else if (r1 < 0.48) {
          // 3 colors of autumn grass flora: yellow, orange, red!
          setLocalBlock(
            data,
            x,
            h + 1,
            z,
            r2 < 0.34
              ? BLOCKS.SLEEP_GRASS_YELLOW
              : r2 < 0.67
                ? BLOCKS.SLEEP_GRASS_ORANGE_FLORA
                : BLOCKS.SLEEP_GRASS_RED_FLORA
          );
        } else if (r1 < 0.5) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.PUMPKIN);
        }
      } else if (biome === 'swamp') {
        const surface = getLocalBlock(data, x, h, z);
        const nearWater = h <= WATER_LEVEL + 1;
        if (!isSandySurfaceBlock(surface) && x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.036) {
          placeSwampTree(data, x, h + 1, z, gx, gz);
        } else if (nearWater && r1 < 0.24) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.REED);
          if (r2 > 0.55) setLocalBlock(data, x, h + 2, z, BLOCKS.REED);
        } else if (!isSandySurfaceBlock(surface) && x >= 2 && x <= 11 && z >= 2 && z <= 11 && r1 > 0.978) {
          placeFallenLog(data, heights, x, z, gx, gz, r2 > 0.5 ? 'x' : 'z', false);
        } else if (r1 < 0.28) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.45 ? BLOCKS.TALL_GRASS : BLOCKS.FERN);
        } else if (r1 < 0.34) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.5 ? BLOCKS.FLOWER_BLUEBELL : r2 < 0.8 ? BLOCKS.MUSHROOM_BROWN : BLOCKS.MUSHROOM_RED);
        } else if (r1 < 0.38) {
          setLocalBlock(data, x, h, z, BLOCKS.MOSS_BLOCK);
        }
      } else if (biome === 'plains') {
        const surface = getLocalBlock(data, x, h, z);
        const farFromSpawn = Math.hypot(gx - 8, gz - 8) > 5.5;
        if (h <= WATER_LEVEL + 2 && surface === BLOCKS.SAND && farFromSpawn && x >= 3 && x <= 12 && z >= 3 && z <= 12 && hasNearbyWater(data, x, z, 3) && r1 < 0.048) {
          placePalmTree(data, x, h + 1, z, gx, gz);
        } else if (!isSandySurfaceBlock(surface) && farFromSpawn && x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.017) {
          if (r2 < 0.36) placeAcaciaTree(data, x, h + 1, z, gx, gz);
          else placeOakTree(data, x, h + 1, z, gx, gz, false);
          maybeAttachBeehive(data, x, h + 1, z, gx, gz);
        } else if (h <= WATER_LEVEL + 1 && r1 < 0.24) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.5 ? BLOCKS.SEA_SNAIL : BLOCKS.SEASHELL);
        } else if (!isSandySurfaceBlock(surface) && x >= 2 && x <= 11 && z >= 2 && z <= 11 && r1 > 0.99) {
          placeFallenLog(data, heights, x, z, gx, gz, r2 > 0.5 ? 'x' : 'z', false);
        } else if (r1 < 0.32) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.TALL_GRASS);
        } else if (r1 < 0.39) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.5 ? BLOCKS.FLOWER_POPPY : BLOCKS.FLOWER_DANDELION);
        }
      } else if (biome === 'river') {
        const surface = getLocalBlock(data, x, h, z);
        if (h <= WATER_LEVEL + 2 && surface === BLOCKS.SAND && x >= 3 && x <= 12 && z >= 3 && z <= 12 && hasNearbyWater(data, x, z, 3) && r1 < 0.045) {
          placePalmTree(data, x, h + 1, z, gx, gz);
        } else if (h <= WATER_LEVEL + 1 && r1 < 0.28) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.4 ? BLOCKS.REED : r2 < 0.72 ? BLOCKS.SEA_SNAIL : BLOCKS.SEASHELL);
        } else if (r1 < 0.26) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.TALL_GRASS);
        }
      } else if (biome === 'sakura_glade') {
        if (x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.045) {
          placeSakuraTree(data, x, h + 1, z, gx, gz);
          maybeAttachBeehive(data, x, h + 1, z, gx, gz);
        } else if (r1 < 0.32) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.FALLEN_PETAL);
        } else if (r1 < 0.48) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.4 ? BLOCKS.FLOWER_POPPY : r2 < 0.75 ? BLOCKS.TALL_GRASS : BLOCKS.FLOWER_BLUEBELL);
        }
        if (r1 > 0.992 && spawns.length < 2) {
          spawns.push({ x: gx + 0.5, y: h + 1.2, z: gz + 0.5, type: r2 < 0.55 ? 'fox' : 'sheep', variant: 'sakura_glade' });
        }
      } else if (biome === 'forest') {
        const surface = getLocalBlock(data, x, h, z);
        if (!isSandySurfaceBlock(surface) && x >= 3 && x <= 11 && z >= 3 && z <= 11 && r1 < 0.056) {
          if (r2 < 0.28) placeBirchTree(data, x, h + 1, z, gx, gz);
          else if (r2 < 0.54) placeOakTree(data, x, h + 1, z, gx, gz, true);
          else if (r2 < 0.78) placeSpruceTree(data, x, h + 1, z, gx, gz);
          else placeDarkOakTree(data, x, h + 1, z, gx, gz);
          maybeAttachBeehive(data, x, h + 1, z, gx, gz);
        } else if (!isSandySurfaceBlock(surface) && x >= 2 && x <= 11 && z >= 2 && z <= 11 && r1 > 0.962) {
          placeFallenLog(data, heights, x, z, gx, gz, r2 > 0.5 ? 'x' : 'z', false);
        } else if (r1 < 0.14) {
          setLocalBlock(data, x, h, z, BLOCKS.MOSS_BLOCK);
          if (r2 < 0.45) setLocalBlock(data, x, h + 1, z, BLOCKS.FERN);
        } else if (r1 < 0.28) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.FALLEN_LEAF);
        } else if (r1 < 0.48) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.5 ? BLOCKS.FERN : BLOCKS.TALL_GRASS);
        } else if (r1 < 0.58) {
          setLocalBlock(
            data,
            x,
            h + 1,
            z,
            r2 < 0.28 ? BLOCKS.FLOWER_POPPY : r2 < 0.56 ? BLOCKS.FLOWER_DANDELION : r2 < 0.84 ? BLOCKS.FLOWER_BLUEBELL : BLOCKS.MUSHROOM_RED
          );
        } else if (r1 > 0.955 && r2 > 0.75) {
          setLocalBlock(data, x, h + 1, z, BLOCKS.COBWEB);
        }
      } else if (biome === 'jungle') {
        const surface = getLocalBlock(data, x, h, z);
        if (!isSandySurfaceBlock(surface) && x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.088) {
          placeJungleTree(data, x, h + 1, z, gx, gz);
          maybeAttachBeehive(data, x, h + 1, z, gx, gz);
        } else if (r1 < 0.42) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.55 ? BLOCKS.FERN : BLOCKS.TALL_GRASS);
        } else if (r1 < 0.52) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.35 ? BLOCKS.FLOWER_POPPY : r2 < 0.7 ? BLOCKS.FLOWER_DANDELION : BLOCKS.FLOWER_BLUEBELL);
        } else if (r1 < 0.56) {
          setLocalBlock(data, x, h, z, BLOCKS.MOSS_BLOCK);
        }
      } else if (biome === 'spruce_forest') {
        const surface = getLocalBlock(data, x, h, z);
        if (!isSandySurfaceBlock(surface) && x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.064) {
          placeSpruceTree(data, x, h + 1, z, gx, gz);
        } else if (r1 < 0.32) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.6 ? BLOCKS.FERN : BLOCKS.TALL_GRASS);
        } else if (r1 < 0.39) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.45 ? BLOCKS.MUSHROOM_BROWN : r2 < 0.8 ? BLOCKS.MUSHROOM_RED : BLOCKS.FLOWER_BLUEBELL);
        } else if (r1 < 0.43) {
          setLocalBlock(data, x, h, z, BLOCKS.MOSS_BLOCK);
        }
        if (r1 > 0.992 && spawns.length < 2) {
          spawns.push({ x: gx + 0.5, y: h + 1.2, z: gz + 0.5, type: r2 < 0.5 ? 'fox' : 'wolf', variant: 'forest' });
        }
      } else if (biome === 'desert') {
        // Dry desert strictly spawns cacti, tumbleweeds & dead bushes — NO wood trees!
        if (r1 < 0.044) {
          const ch = 1 + Math.floor(r2 * 3);
          for (let cy = 1; cy <= ch; cy++) setLocalBlock(data, x, h + cy, z, BLOCKS.CACTUS);
        } else if (r1 < 0.09) {
          setLocalBlock(data, x, h + 1, z, r2 < 0.55 ? BLOCKS.TUMBLEWEED : BLOCKS.DEAD_BUSH);
        }
      } else if (biome === 'snow') {
        if (x >= 3 && x <= 12 && z >= 3 && z <= 12 && r1 < 0.036) {
          if (r2 < 0.34 && h <= WATER_LEVEL + 10) placeSpruceTree(data, x, h + 1, z, gx, gz);
          else placePineTree(data, x, h + 1, z, gx, gz, true);
        } else if (h > WATER_LEVEL + 10 && r1 > 0.92) {
          const spikeH = r2 > 0.45 ? 3 : 2;
          for (let iy = 1; iy <= spikeH; iy++) setLocalBlock(data, x, h + iy, z, BLOCKS.ICE_SPIKE);
        } else if (r1 < 0.68) {
          const driftNoise = noise3D(gx * 0.075, 0.7, gz * 0.075);
          const thick = driftNoise > 0.22 ? 3 + (r2 > 0.45 ? 1 : 0) : driftNoise > 0.0 ? 2 : 1;
          for (let sy = 1; sy <= thick; sy++) {
            setLocalBlock(data, x, h + sy, z, BLOCKS.SNOW);
          }
        }
        if (r1 > 0.99 && spawns.length < 2) {
          spawns.push({ x: gx + 0.5, y: h + 2.2, z: gz + 0.5, type: 'wolf', variant: 'snow' });
        }
      }
    }
  }

  // Random Pumpkin Patches in plains, forests & forest_sleep
  if ((centerBiome === 'plains' || centerBiome === 'forest' || centerBiome === 'forest_sleep') && hash2D(cx, cz, 8821) < 0.14) {
    const px = 4 + Math.floor(hash2D(cx, cz, 8822) * 8);
    const pz = 4 + Math.floor(hash2D(cx, cz, 8823) * 8);
    const pCount = 3 + Math.floor(hash2D(cx, cz, 8824) * 4);
    for (let i = 0; i < pCount; i++) {
      const ox = px + Math.floor((hash2D(cx + i, cz, 8831) - 0.5) * 5);
      const oz = pz + Math.floor((hash2D(cx, cz + i, 8832) - 0.5) * 5);
      if (ox < 1 || ox >= CHUNK_SIZE - 1 || oz < 1 || oz >= CHUNK_SIZE - 1) continue;
      const py = heights[ox + oz * CHUNK_SIZE];
      if (py < WATER_LEVEL + 1) continue;
      if (getLocalBlock(data, ox, py + 1, oz) === BLOCKS.AIR || getLocalBlock(data, ox, py + 1, oz) === BLOCKS.TALL_GRASS) {
        setLocalBlock(data, ox, py + 1, oz, BLOCKS.PUMPKIN);
      }
    }
  }

  // Natural fallen leaves & pink sakura petals directly beneath tree canopies
  if (
    centerBiome === 'plains' ||
    centerBiome === 'forest' ||
    centerBiome === 'forest_sleep' ||
    centerBiome === 'swamp' ||
    centerBiome === 'sakura_glade' ||
    centerBiome === 'jungle' ||
    centerBiome === 'spruce_forest'
  ) {
    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        const h = heights[x + z * CHUNK_SIZE];
        if (h < WATER_LEVEL) continue;
        if (getLocalBlock(data, x, h + 1, z) !== BLOCKS.AIR) continue;
        let hasCanopyAbove = false;
        let isSakuraUnder = false;
        for (let dy = 2; dy <= 7; dy++) {
          const b = getLocalBlock(data, x, h + dy, z);
          if (b === BLOCKS.SAKURA_LEAVES) {
            hasCanopyAbove = true;
            isSakuraUnder = true;
            break;
          }
          if (
            b === BLOCKS.LEAVES ||
            b === BLOCKS.BIRCH_LEAVES ||
            b === BLOCKS.SWAMP_LEAVES ||
            b === BLOCKS.SPRUCE_LEAVES ||
            b === BLOCKS.DARK_OAK_LEAVES ||
            b === BLOCKS.ACACIA_LEAVES ||
            b === BLOCKS.JUNGLE_LEAVES ||
            b === BLOCKS.SLEEP_LEAVES_YELLOW ||
            b === BLOCKS.SLEEP_LEAVES_ORANGE ||
            b === BLOCKS.SLEEP_LEAVES_RED
          ) {
            hasCanopyAbove = true;
            break;
          }
        }
        if (hasCanopyAbove && hash2D(gxOffset + x, gzOffset + z, 555) < (isSakuraUnder ? 0.78 : 0.45)) {
          setLocalBlock(data, x, h + 1, z, isSakuraUnder ? BLOCKS.FALLEN_PETAL : BLOCKS.FALLEN_LEAF);
        }
      }
    }
  }

  // 4. Structures: Villages, Desert Pyramids, Snow Leaf-Ring Camps, Ocean Monuments & Shipwrecks!
  const structRoll = hash2D(cx, cz, 888);
  if (centerBiome === 'plains' && (cx !== 0 || cz !== 0) && structRoll < 0.08) {
    const vx = 8;
    const vz = 8;
    const vy = heights[vx + vz * CHUNK_SIZE];
    if (vy >= WATER_LEVEL) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          for (let dy = 0; dy <= 4; dy++) {
            if (dy === 0) setLocalBlock(data, vx + dx, vy, vz + dz, BLOCKS.STONE_BRICKS);
            else if (dy === 4) setLocalBlock(data, vx + dx, vy + dy, vz + dz, BLOCKS.WOOD);
            else if (dx === -2 || dx === 2 || dz === -2 || dz === 2) {
              setLocalBlock(data, vx + dx, vy + dy, vz + dz, dy === 2 && (dx === 0 || dz === 0) ? BLOCKS.GLASS : BLOCKS.PLANKS);
            } else {
              setLocalBlock(data, vx + dx, vy + dy, vz + dz, BLOCKS.AIR);
            }
          }
        }
      }
      setLocalBlock(data, vx, vy + 1, vz - 2, BLOCKS.AIR);
      setLocalBlock(data, vx, vy + 2, vz - 2, BLOCKS.AIR);
      setLocalBlock(data, vx, vy + 1, vz, BLOCKS.CRAFTING_TABLE);
      setLocalBlock(data, vx + 1, vy + 1, vz, BLOCKS.FURNACE);
      setLocalBlock(data, vx - 1, vy + 1, vz + 1, BLOCKS.BED);
      setLocalBlock(data, vx - 1, vy + 2, vz - 3, BLOCKS.LANTERN);
      spawns.push({ x: gxOffset + vx + 0.5, y: vy + 1.2, z: gzOffset + vz - 3.5, type: 'villager', variant: 'plains' });
      spawns.push({ x: gxOffset + vx + 3.5, y: vy + 1.2, z: gzOffset + vz + 2.5, type: 'golem' });
    }
  } else if (centerBiome === 'desert' && structRoll < 0.06) {
    const px = 8;
    const pz = 8;
    const py = heights[px + pz * CHUNK_SIZE];
    for (let lvl = 0; lvl < 5; lvl++) {
      const w = 4 - lvl;
      for (let dx = -w; dx <= w; dx++) {
        for (let dz = -w; dz <= w; dz++) {
          setLocalBlock(data, px + dx, py + lvl, pz + dz, BLOCKS.SANDSTONE);
        }
      }
    }
    setLocalBlock(data, px, py + 1, pz, BLOCKS.TNT);
    setLocalBlock(data, px, py + 2, pz, BLOCKS.GOLD_BLOCK);
  } else if (centerBiome === 'snow' && ((cx === 0 && cz === -3) || structRoll < 0.24)) {
    // Leaf-ringed small snow camp clearing with open interior, central campfire, cushions & lantern!
    let mx = 8;
    let mz = 8;
    let my = heights[mx + mz * CHUNK_SIZE];
    if (my < WATER_LEVEL + 1) {
      for (let sx = 5; sx <= 10; sx++) {
        for (let sz = 5; sz <= 10; sz++) {
          if (heights[sx + sz * CHUNK_SIZE] >= WATER_LEVEL + 1) {
            mx = sx;
            mz = sz;
            my = heights[sx + sz * CHUNK_SIZE];
            break;
          }
        }
      }
    }
    if (my >= WATER_LEVEL + 1) {
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx, dz);
          if (d <= 2.6) {
            setLocalBlock(data, mx + dx, my + 1, mz + dz, BLOCKS.AIR);
            setLocalBlock(data, mx + dx, my + 2, mz + dz, BLOCKS.AIR);
            setLocalBlock(data, mx + dx, my + 3, mz + dz, BLOCKS.AIR);
          } else if (d >= 3.0 && d <= 4.3) {
            setLocalBlock(data, mx + dx, my + 1, mz + dz, BLOCKS.SNOW_LEAVES);
            setLocalBlock(data, mx + dx, my + 2, mz + dz, BLOCKS.SNOW_LEAVES);
            if (Math.abs(dx) >= 2 && Math.abs(dz) >= 2) {
              setLocalBlock(data, mx + dx, my + 3, mz + dz, BLOCKS.SNOW_LEAVES);
            }
          }
        }
      }
      setLocalBlock(data, mx, my + 1, mz, BLOCKS.CAMPFIRE);
      setLocalBlock(data, mx - 2, my + 1, mz, BLOCKS.CUSHION);
      setLocalBlock(data, mx + 2, my + 1, mz, BLOCKS.CUSHION);
      setLocalBlock(data, mx, my + 2, mz - 3, BLOCKS.LANTERN);
      if (structRoll < 0.08) {
        setLocalBlock(data, mx + 2, my + 1, mz + 2, BLOCKS.COBWEB);
      }
    }
  } else if (centerBiome === 'ocean' && ((cx === -3 && cz === 0) || structRoll < 0.16)) {
    // Multi-room mossy blue-green Ocean Monument (4 corner chambers + central sanctuary)!
    const ox = 8;
    const oz = 8;
    const baseY = Math.min(WATER_LEVEL - 8, Math.max(WATER_LEVEL - 12, heights[ox + oz * CHUNK_SIZE]));
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        setLocalBlock(data, ox + dx, baseY, oz + dz, (dx + dz) % 2 === 0 ? BLOCKS.DARK_PRISMARINE : BLOCKS.MOSSY_PRISMARINE);
        for (let dy = 1; dy <= 6; dy++) {
          const outerShell = Math.abs(dx) === 6 || Math.abs(dz) === 6 || dy === 6;
          const innerPartition = (dx === 0 || dz === 0) && Math.abs(dx) < 6 && Math.abs(dz) < 6;
          const isCentralHall = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy <= 4;
          const isDoorway =
            ((dx === 0 && (Math.abs(dz) === 3 || Math.abs(dz) === 4)) ||
              (dz === 0 && (Math.abs(dx) === 3 || Math.abs(dx) === 4))) &&
            dy >= 1 &&
            dy <= 3;

          if ((outerShell || (innerPartition && !isCentralHall && !isDoorway)) && dy <= 6) {
            const hMat =
              dy === 6 && (Math.abs(dx) === 3 || Math.abs(dz) === 3) && Math.abs(dx) === Math.abs(dz)
                ? BLOCKS.SEA_LANTERN
                : (dx + dy + dz) % 2 === 0
                  ? BLOCKS.MOSSY_PRISMARINE
                  : BLOCKS.PRISMARINE;
            setLocalBlock(data, ox + dx, baseY + dy, oz + dz, hMat);
          } else {
            setLocalBlock(data, ox + dx, baseY + dy, oz + dz, BLOCKS.WATER);
          }
        }
      }
    }
    // Front main entrance archways + room lanterns + central altar chest
    for (let ex = -1; ex <= 1; ex++) {
      for (let ey = 1; ey <= 3; ey++) {
        setLocalBlock(data, ox + ex, baseY + ey, oz + 6, BLOCKS.WATER);
      }
    }
    setLocalBlock(data, ox - 3, baseY + 5, oz - 3, BLOCKS.SEA_LANTERN);
    setLocalBlock(data, ox + 3, baseY + 5, oz - 3, BLOCKS.SEA_LANTERN);
    setLocalBlock(data, ox - 3, baseY + 5, oz + 3, BLOCKS.SEA_LANTERN);
    setLocalBlock(data, ox + 3, baseY + 5, oz + 3, BLOCKS.SEA_LANTERN);
    setLocalBlock(data, ox + 3, baseY + 1, oz - 3, BLOCKS.GOLD_BLOCK);
    setLocalBlock(data, ox - 3, baseY + 1, oz + 3, BLOCKS.SEA_LANTERN);
    setLocalBlock(data, ox, baseY + 1, oz, BLOCKS.CHEST);
    chestsLoot.push({
      x: gxOffset + ox,
      y: baseY + 1,
      z: gzOffset + oz,
      items: { pearl: 8, gold_ingot: 6, diamond: 3, [BLOCKS.SEA_LANTERN]: 6, [BLOCKS.MOSSY_PRISMARINE]: 16 },
    });
    spawns.push({ x: gxOffset + ox + 0.5, y: baseY + 2.5, z: gzOffset + oz + 0.5, type: 'elder_guardian', variant: 'ocean' });
    spawns.push({ x: gxOffset + ox + 3.5, y: baseY + 2.5, z: gzOffset + oz + 3.5, type: 'dolphin', variant: 'ocean' });
    spawns.push({ x: gxOffset + ox - 3.5, y: baseY + 2.5, z: gzOffset + oz + 3.5, type: 'dolphin', variant: 'ocean' });
    spawns.push({ x: gxOffset + ox - 3.5, y: baseY + 2.0, z: gzOffset + oz - 3.5, type: 'fish', variant: 'ocean' });
    spawns.push({ x: gxOffset + ox + 3.5, y: baseY + 2.0, z: gzOffset + oz - 3.5, type: 'fish', variant: 'ocean' });
  } else if (centerBiome === 'ocean' && structRoll >= 0.16 && structRoll < 0.29) {
    // Sunken Shipwreck with cobwebs & pre-filled loot chest!
    const sx = 8;
    const sz = 8;
    const sy = Math.max(WATER_LEVEL - 9, heights[sx + sz * CHUNK_SIZE]);
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        setLocalBlock(data, sx + dx, sy, sz + dz, BLOCKS.SHIPWRECK_WOOD);
        if (Math.abs(dx) === 2 || Math.abs(dz) === 5) {
          setLocalBlock(data, sx + dx, sy + 1, sz + dz, BLOCKS.SHIPWRECK_WOOD);
          setLocalBlock(data, sx + dx, sy + 2, sz + dz, BLOCKS.SHIPWRECK_WOOD);
        }
      }
    }
    for (let my = 1; my <= 6; my++) {
      setLocalBlock(data, sx, sy + my, sz, BLOCKS.SHIPWRECK_WOOD);
    }
    setLocalBlock(data, sx + 1, sy + 1, sz - 3, BLOCKS.COBWEB);
    setLocalBlock(data, sx - 1, sy + 1, sz - 3, BLOCKS.CHEST);
    chestsLoot.push({
      x: gxOffset + sx - 1,
      y: sy + 1,
      z: gzOffset + sz - 3,
      items: { iron_ingot: 8, emerald: 4, diamond: 3, gold_ingot: 6, bow: 1, arrow: 16, pearl: 4 },
    });
  } else if (
    (centerBiome === 'plains' || centerBiome === 'forest' || centerBiome === 'forest_sleep') &&
    (cx !== 0 || cz !== 0) &&
    structRoll >= 0.88
  ) {
    // Desolate abandoned mossy ruin draped in cobwebs!
    const rx = 8;
    const rz = 8;
    const ry = heights[rx + rz * CHUNK_SIZE];
    if (ry >= WATER_LEVEL + 1) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          setLocalBlock(data, rx + dx, ry, rz + dz, (dx + dz) % 2 === 0 ? BLOCKS.MOSSY_STONE_BRICKS : BLOCKS.CRACKED_STONE_BRICKS);
          const edge = Math.abs(dx) === 3 || Math.abs(dz) === 3;
          if (edge && !(dx === 0 && dz === 3)) {
            const wallH = (Math.abs(dx) === 3 && Math.abs(dz) === 3) ? 3 : ((dx + dz) & 1) === 0 ? 2 : 1;
            for (let dy = 1; dy <= wallH; dy++) {
              setLocalBlock(data, rx + dx, ry + dy, rz + dz, dy === 3 ? BLOCKS.MOSSY_STONE_BRICKS : BLOCKS.CRACKED_STONE_BRICKS);
            }
          } else {
            for (let dy = 1; dy <= 3; dy++) setLocalBlock(data, rx + dx, ry + dy, rz + dz, BLOCKS.AIR);
          }
        }
      }
      setLocalBlock(data, rx - 2, ry + 2, rz - 2, BLOCKS.COBWEB);
      setLocalBlock(data, rx + 2, ry + 2, rz - 2, BLOCKS.COBWEB);
      setLocalBlock(data, rx - 2, ry + 1, rz + 2, BLOCKS.COBWEB);
      setLocalBlock(data, rx, ry + 1, rz - 1, BLOCKS.CHEST);
      chestsLoot.push({
        x: gxOffset + rx,
        y: ry + 1,
        z: gzOffset + rz - 1,
        items: { iron_ingot: 4, string: 6, bread: 4, arrow: 10, emerald: 2, [BLOCKS.COBWEB]: 2 },
      });
    }
  } else if (centerBiome === 'deep_dark') {
    const px = 8;
    const pz = 8;
    const py = heights[px + pz * CHUNK_SIZE];
    if (py >= WATER_LEVEL - 4) {
      // Sculk Stone altar ring + glowing Sculk Lantern pillars + sanctuary Bell on showcase chunk
      for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]] as [number, number][]) {
        const lx = px + dx;
        const lz = pz + dz;
        const ly = heights[lx + lz * CHUNK_SIZE];
        setLocalBlock(data, lx, ly + 1, lz, 317);
        setLocalBlock(data, lx, ly + 2, lz, 317);
        setLocalBlock(data, lx, ly + 3, lz, 318);
      }
      if (Math.hypot(gxOffset + px + 44, gzOffset + pz - 46) < 14 || structRoll < 0.45) {
        setLocalBlock(data, px - 1, py + 1, pz, 317);
        setLocalBlock(data, px - 1, py + 2, pz, 317);
        setLocalBlock(data, px - 1, py + 3, pz, 317);
        setLocalBlock(data, px + 1, py + 1, pz, 317);
        setLocalBlock(data, px + 1, py + 2, pz, 317);
        setLocalBlock(data, px + 1, py + 3, pz, 317);
        setLocalBlock(data, px, py + 3, pz, 317);
        setLocalBlock(data, px, py + 2, pz, 315); // Resonant Bell hanging in arch!
        setLocalBlock(data, px, py + 1, pz, BLOCKS.AIR);
        setLocalBlock(data, px + 2, py + 1, pz, 318);
        setLocalBlock(data, px - 2, py + 1, pz, 318);
      }
    }
  }

  // 4b. Natural Cliff & Ravine Waterfalls ("thác nước")
  if (centerBiome !== 'desert' && centerBiome !== 'volcanic' && hash2D(cx, cz, 404) < 0.42) {
    let wfPlaced = false;
    for (let x = 2; x <= CHUNK_SIZE - 3 && !wfPlaced; x += 2) {
      for (let z = 2; z <= CHUNK_SIZE - 3 && !wfPlaced; z += 2) {
        const topH = heights[x + z * CHUNK_SIZE];
        if (topH < WATER_LEVEL + 5) continue;
        const nDirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dz] of nDirs) {
          const dropH = heights[(x + dx * 2) + (z + dz * 2) * CHUNK_SIZE];
          if (topH - dropH >= 5) {
            const wx = x + dx;
            const wz = z + dz;
            setLocalBlock(data, x, topH, z, BLOCKS.WATER);
            for (let wy = dropH + 1; wy <= topH; wy++) {
              setLocalBlock(data, wx, wy, wz, BLOCKS.WATER);
            }
            setLocalBlock(data, wx, Math.max(WATER_LEVEL, dropH), wz, BLOCKS.WATER);
            wfPlaced = true;
            break;
          }
        }
      }
    }
  }

  // 4c. Procedural Villages (houses, pitched roofs, windows, lamp posts, well, loot chests & villagers)
  stampVillageIntoChunk(data, cx, cz, spawns, chestsLoot);

  // 5. Final safety invariant: ensure NO ore block is ever exposed above y = surfaceH - 5
  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const h = heights[x + z * CHUNK_SIZE];
      const safeTop = Math.max(1, h - 4);
      for (let y = safeTop; y <= Math.min(CHUNK_HEIGHT - 1, h + 4); y++) {
        const idx = blockIndex(x, y, z);
        if (isOreBlock(data[idx])) {
          data[idx] = BLOCKS.STONE;
        }
      }
    }
  }

  return { cx, cz, data, biome: centerBiome, minY, maxY, spawns, darkHostiles, chestsLoot };
}
