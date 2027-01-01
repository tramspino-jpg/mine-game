import { BiomeType, BLOCKS, CHUNK_HEIGHT, GROUND_LEVEL, WATER_LEVEL } from './types';

function createPermutation(seed: number): Uint8Array {
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed >>> 0;
  for (let i = 255; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
  }
  return perm;
}

let CURRENT_SEED = 20261229;
let PERM = createPermutation(CURRENT_SEED);

export function setWorldSeed(seed: number): void {
  const clean = (Math.abs(Math.floor(seed)) % 2147483647) || 20261229;
  if (clean === CURRENT_SEED) return;
  CURRENT_SEED = clean;
  PERM = createPermutation(clean);
}

export function getWorldSeed(): number {
  return CURRENT_SEED;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(t: number, a: number, b: number): number {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number, z: number): number {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

export function noise3D(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);
  const u = fade(x);
  const v = fade(y);
  const w = fade(z);
  const A = PERM[X] + Y;
  const AA = PERM[A] + Z;
  const AB = PERM[A + 1] + Z;
  const B = PERM[X + 1] + Y;
  const BA = PERM[B] + Z;
  const BB = PERM[B + 1] + Z;
  return lerp(
    w,
    lerp(
      v,
      lerp(u, grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z)),
      lerp(u, grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z))
    ),
    lerp(
      v,
      lerp(u, grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1)),
      lerp(u, grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1))
    )
  );
}

export function fbm2D(x: number, z: number, octaves = 3): number {
  let value = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += noise3D(x * freq, 0, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return value / norm;
}

export function hash2D(x: number, z: number, salt = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(salt | 0, 1442695041)) | 0;
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177) | 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

/**
 * Selects biome with MUCH BIGGER natural territories (frequency 0.0038)
 * and a rich showcase around spawn featuring Plains, Swamp, Forest,
 * Forest Sleep (autumn red/orange ground & yellow/orange/red trees),
 * Volcanic Lava Pool, and Deep Ocean Coral Reef!
 */
export function getBiomeAt(gx: number, gz: number): BiomeType {
  // Spawn showcase regions (preserved & enlarged for dramatic exploration!)
  if (Math.hypot(gx - 6, gz - 8) < 14) return 'plains';
  if (Math.hypot(gx - 28, gz - 14) < 22) return 'swamp';
  if (Math.hypot(gx + 16, gz + 22) < 24) return 'forest_sleep';
  if (Math.hypot(gx + 18, gz - 30) < 16) return 'volcanic';
  if (Math.hypot(gx + 48, gz - 14) < 26) return 'ocean';
  if (Math.hypot(gx + 26, gz - 6) < 22) return 'forest';
  if (Math.hypot(gx - 36, gz + 30) < 20) return 'sakura_glade';
  if (Math.hypot(gx - 8, gz + 48) < 25) return 'snow';
  if (Math.hypot(gx - 48, gz - 42) < 22) return 'desert';
  if (Math.hypot(gx + 44, gz - 46) < 18) return 'deep_dark';

  // Winding river bands outside spawn showcase
  const riverVal = Math.abs(noise3D(gx * 0.0072 + 19.3, 0.4, gz * 0.0072 - 27.1));
  if (riverVal < 0.048 && Math.hypot(gx - 6, gz - 8) > 18) {
    return 'river';
  }

  // Much larger continental biome territories (frequency ~0.0024)
  const temp = fbm2D(gx * 0.0024 + 13.7, gz * 0.0024 - 5.2, 2);
  const moisture = fbm2D(gx * 0.0026 - 41.3, gz * 0.0026 + 27.1, 2);
  const continent = fbm2D(gx * 0.0022 + 71.4, gz * 0.0022 - 33.1, 2);

  if (continent < -0.22) return 'ocean';
  if (temp > 0.28 && moisture < -0.05 && hash2D(Math.floor(gx / 64), Math.floor(gz / 64), 701) < 0.34) {
    return 'volcanic';
  }
  if (temp < -0.08 && moisture < -0.14 && hash2D(Math.floor(gx / 80), Math.floor(gz / 80), 919) < 0.26) {
    return 'deep_dark';
  }
  if (temp < -0.18) return 'snow';
  if (temp < -0.05 && moisture > 0.02) return 'spruce_forest';
  if (temp > 0.14 && moisture > 0.14) return 'jungle';
  if (temp > 0.2 && moisture < 0.05) return 'desert';
  if (moisture > 0.18) return 'swamp';
  if (temp > -0.06 && temp < 0.14 && moisture > 0.04 && moisture <= 0.18) return 'sakura_glade';
  if (temp > -0.12 && temp < 0.22 && moisture > -0.06 && moisture <= 0.18) return 'forest_sleep';
  if (moisture > 0.0) return 'forest';
  return 'plains';
}

export function getTerrainHeightAt(gx: number, gz: number, biome?: BiomeType): number {
  const b = biome ?? getBiomeAt(gx, gz);
  const continent = fbm2D(gx * 0.008, gz * 0.008, 3);
  const detail = fbm2D(gx * 0.058 + 100, gz * 0.058 - 100, 2);

  let h: number;
  if (b === 'ocean') {
    const bed = noise3D(gx * 0.04, 0.2, gz * 0.04) * 4.5 + detail * 2.0;
    h = Math.floor(WATER_LEVEL - 10.5 + bed);
  } else if (b === 'river') {
    const bank = Math.abs(noise3D(gx * 0.0072 + 19.3, 0.4, gz * 0.0072 - 27.1)) / 0.048;
    const dip = (1 - Math.min(1, bank)) * 3.8;
    h = Math.floor(WATER_LEVEL + 0.6 - dip + detail * 0.8);
  } else if (b === 'volcanic') {
    const rimDist = Math.hypot(gx + 18, gz - 30);
    if (rimDist < 15) {
      const bowl = Math.max(0, (rimDist - 5.2) / 7.5);
      h = Math.floor(WATER_LEVEL - 2 + bowl * bowl * 6.5 + detail * 1.4);
    } else {
      h = Math.floor(GROUND_LEVEL - 2 + detail * 4.5);
    }
  } else if (b === 'swamp') {
    const marsh = noise3D(gx * 0.075, 0.5, gz * 0.075) * 3.8 + noise3D(gx * 0.15, 1.1, gz * 0.15) * 1.4;
    h = Math.floor(WATER_LEVEL - 0.5 + marsh);
  } else if (b === 'forest_sleep') {
    h = Math.floor(GROUND_LEVEL + 1 + continent * 14 + detail * 4.2);
  } else if (b === 'sakura_glade') {
    h = Math.floor(GROUND_LEVEL + 2 + continent * 9 + detail * 2.8);
  } else if (b === 'plains') {
    // Rare random inland lakes with sand shores
    const lake = noise3D(gx * 0.036 + 12, 0.8, gz * 0.036 - 19);
    const lakeDip = lake < -0.36 ? (lake + 0.36) * 20 : 0;
    h = Math.floor(GROUND_LEVEL + continent * 11 + detail * 3.5 + lakeDip);
  } else if (b === 'forest') {
    h = Math.floor(GROUND_LEVEL + 2 + continent * 16 + detail * 5);
  } else if (b === 'jungle') {
    h = Math.floor(GROUND_LEVEL + 1 + continent * 14 + detail * 4.8);
  } else if (b === 'spruce_forest') {
    h = Math.floor(GROUND_LEVEL + 3 + continent * 15 + detail * 4.5);
  } else if (b === 'deep_dark') {
    h = Math.floor(GROUND_LEVEL - 2 + detail * 2.2);
  } else if (b === 'desert') {
    const dunes = Math.abs(noise3D(gx * 0.03, 0, gz * 0.03)) * 12;
    h = Math.floor(GROUND_LEVEL - 1 + dunes + detail * 3);
  } else {
    // Snow & high ice peaks with large frozen lake basins underneath thick ice!
    const lake = noise3D(gx * 0.028 - 31, 0.3, gz * 0.028 + 14);
    if (lake < -0.22) {
      h = Math.floor(WATER_LEVEL - 4.5 + detail * 1.6);
    } else {
      const peakNoise = Math.max(0, fbm2D(gx * 0.026 + 5, gz * 0.026 - 7, 2) - 0.12);
      const peakBoost = peakNoise * peakNoise * 68;
      h = Math.floor(GROUND_LEVEL + 4 + continent * 16 + peakBoost + detail * 5.5);
    }
  }

  const spawnDist = Math.hypot(gx - 8, gz - 8);
  if (spawnDist < 6) {
    const target = GROUND_LEVEL - 1;
    const t = Math.max(0, 1 - spawnDist / 6);
    h = Math.round(lerp(t, h, target));
  }

  return Math.max(6, Math.min(CHUNK_HEIGHT - 12, h));
}

/**
 * Winding vertical tectonic Stone Ravines cutting deep through rock with water pools at bottom.
 */
export function getRavineFloorY(gx: number, gz: number): number {
  const n = noise3D(gx * 0.025 + 11.4, 0.2, gz * 0.025 - 19.8);
  return Math.floor(WATER_LEVEL - 16 + n * 4);
}

export function isRavineAirAt(
  gx: number,
  gy: number,
  gz: number,
  surfaceH: number,
  precomputedFloorY?: number
): boolean {
  if (gy <= 10 || gy > surfaceH) return false;
  if (gx > -6 && gx < 22 && gz > -6 && gz < 22 && Math.hypot(gx - 8, gz - 8) < 14) return false;
  const floorY = precomputedFloorY ?? getRavineFloorY(gx, gz);
  if (gy < floorY) return false;
  const w1 = noise3D(gx * 0.019 + 5.7, 0.3, gz * 0.019 - 8.2);
  if (Math.abs(w1) > 0.14) return false;
  const w2 = noise3D(gx * 0.038 - 23.1, gy * 0.02, gz * 0.038 + 41.9);
  const widthBand = 0.02 + (gy > surfaceH - 4 ? 0.008 : 0.004);
  return Math.abs(w1 + w2 * 0.22) < widthBand;
}

/**
 * 3D cave carving predicate — creates winding subterranean tunnels, huge caverns, and ancient deep forest caves.
 */
export function isCaveAirAt(
  gx: number,
  gy: number,
  gz: number,
  surfaceH: number,
  biome?: BiomeType
): boolean {
  if (gy <= 8 || gy >= surfaceH - 4) return false;
  const n1 = noise3D(gx * 0.068, gy * 0.088, gz * 0.068);
  if (n1 * n1 < 0.023) {
    const n2 = noise3D(gx * 0.068 + 47.3, gy * 0.088 - 19.7, gz * 0.068 + 81.1);
    if (n1 * n1 + n2 * n2 < 0.023) return true;
  }
  // Colossal deep subterranean caverns ("hang động cực lớn")
  if (gy >= 20 && gy <= 102) {
    const giantCavern = noise3D(gx * 0.022 - 11.4, gy * 0.042 + 7.2, gz * 0.022 + 29.8);
    if (giantCavern > 0.43) return true;
  }
  // Winding tubular "worm caves" snaking organically through deep stone
  const warpX = gx + noise3D(gx * 0.018, gy * 0.022, gz * 0.018) * 14;
  const warpZ = gz + noise3D(gx * 0.018 + 53.7, gy * 0.022 - 17.3, gz * 0.018 + 9.1) * 14;
  const wA = noise3D(warpX * 0.042, gy * 0.068 + 13.5, warpZ * 0.042);
  const wB = noise3D(warpX * 0.042 - 31.2, gy * 0.068 - 29.4, warpZ * 0.042 + 71.8);
  if (wA * wA + wB * wB < 0.016) return true;

  // Extra grottoes beneath Ancient Forests & Jungles
  if (gy >= 58 && gy < surfaceH - 5) {
    const b = biome ?? getBiomeAt(gx, gz);
    if (b === 'forest' || b === 'jungle') {
      const forestGrotto = noise3D(gx * 0.034 + 63.1, gy * 0.058 - 14.5, gz * 0.034 - 22.9);
      if (forestGrotto > 0.41) return true;
    }
  }
  return false;
}

export function isNonSolidFlora(blockId: number): boolean {
  return (
    blockId === BLOCKS.TALL_GRASS ||
    blockId === BLOCKS.FERN ||
    blockId === BLOCKS.FLOWER_POPPY ||
    blockId === BLOCKS.FLOWER_DANDELION ||
    blockId === BLOCKS.FLOWER_BLUEBELL ||
    blockId === BLOCKS.REED ||
    blockId === BLOCKS.MUSHROOM_RED ||
    blockId === BLOCKS.MUSHROOM_BROWN ||
    blockId === BLOCKS.DEAD_BUSH ||
    blockId === BLOCKS.VINES ||
    blockId === BLOCKS.TORCH ||
    blockId === BLOCKS.WALL_TORCH_N ||
    blockId === BLOCKS.WALL_TORCH_S ||
    blockId === BLOCKS.WALL_TORCH_E ||
    blockId === BLOCKS.WALL_TORCH_W ||
    blockId === BLOCKS.LANTERN ||
    blockId === BLOCKS.SILVER_LANTERN ||
    blockId === BLOCKS.FALLEN_LEAF ||
    blockId === BLOCKS.FALLEN_PETAL ||
    blockId === BLOCKS.SLEEP_GRASS_YELLOW ||
    blockId === BLOCKS.SLEEP_GRASS_ORANGE_FLORA ||
    blockId === BLOCKS.SLEEP_GRASS_RED_FLORA ||
    blockId === BLOCKS.KELP ||
    blockId === BLOCKS.SEAGRASS ||
    blockId === BLOCKS.STALACTITE ||
    blockId === BLOCKS.STALAGMITE ||
    blockId === BLOCKS.CAMPFIRE ||
    blockId === BLOCKS.COBWEB ||
    blockId === BLOCKS.SEA_SNAIL ||
    blockId === BLOCKS.SEASHELL ||
    blockId === BLOCKS.TUMBLEWEED ||
    blockId === BLOCKS.ICE_SPIKE ||
    blockId === BLOCKS.WHEAT_0 ||
    blockId === BLOCKS.WHEAT_1 ||
    blockId === BLOCKS.WHEAT_2 ||
    blockId === BLOCKS.WHEAT_3 ||
    blockId === BLOCKS.CARPET_RED
  );
}

export function isPassableBlock(blockId: number): boolean {
  return (
    blockId === BLOCKS.AIR ||
    blockId === BLOCKS.LADDER ||
    blockId === BLOCKS.WOOD_DOOR_OPEN ||
    blockId === BLOCKS.NETHER_PORTAL ||
    isWaterBlock(blockId) ||
    blockId === BLOCKS.LAVA ||
    isNonSolidFlora(blockId)
  );
}

export function isWaterBlock(blockId: number): boolean {
  return blockId === BLOCKS.WATER || blockId === BLOCKS.SWAMP_WATER;
}

export function isLilyPadBlock(blockId: number): boolean {
  return blockId === BLOCKS.LILY_PAD || blockId === BLOCKS.LILY_LOTUS;
}
