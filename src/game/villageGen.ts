import { EXTRA_BLOCK_IDS, VillagerProfession } from './decorExpansion';
import { getBiomeAt, getTerrainHeightAt, hash2D } from './noise';
import { BLOCKS, CHUNK_SIZE, WATER_LEVEL } from './types';
import { blockIndex, LootChestData, MobSpawnPoint, setLocalBlock } from './worldGen';

export interface VillageHouseSpec {
  ox: number;
  oz: number;
  w: number;
  d: number;
  wallH: number;
  doorSide: 'n' | 's' | 'e' | 'w';
  roofBlock: number;
  carpetBlock: number;
  profession: VillagerProfession;
  hasChest: boolean;
  hasCrafting: boolean;
  hasBed: boolean;
  hasFurnace?: boolean;
  hasBookshelves?: boolean;
}

export interface VillagePlan {
  cx: number;
  cz: number;
  baseY: number;
  houses: VillageHouseSpec[];
  lampCoords: [number, number][];
}

const VILLAGE_REGION_SIZE = 160;

export function getNearbyVillagePlan(chunkMinX: number, chunkMinZ: number): VillagePlan | null {
  const chunkCenterX = chunkMinX + CHUNK_SIZE / 2;
  const chunkCenterZ = chunkMinZ + CHUNK_SIZE / 2;

  // Deterministic village at (8, 40) (far from random wilderness spawn)
  if (Math.abs(chunkCenterX - 8) <= 36 && Math.abs(chunkCenterZ - 40) <= 36) {
    return buildVillagePlan(8, 40, Math.max(WATER_LEVEL + 2, getTerrainHeightAt(8, 40)));
  }

  // Procedural outer villages every 160x160 region
  const rx = Math.floor(chunkCenterX / VILLAGE_REGION_SIZE);
  const rz = Math.floor(chunkCenterZ / VILLAGE_REGION_SIZE);
  for (let drx = -1; drx <= 1; drx++) {
    for (let drz = -1; drz <= 1; drz++) {
      const crx = rx + drx;
      const crz = rz + drz;
      if (crx === 0 && crz === 0) continue;
      if (hash2D(crx, crz, 9127) > 0.65) continue;
      const vx = crx * VILLAGE_REGION_SIZE + 40 + Math.floor(hash2D(crx, crz, 9131) * 80);
      const vz = crz * VILLAGE_REGION_SIZE + 40 + Math.floor(hash2D(crx, crz, 9137) * 80);
      if (Math.abs(chunkCenterX - vx) > 36 || Math.abs(chunkCenterZ - vz) > 36) continue;
      const biome = getBiomeAt(vx, vz);
      if (
        biome !== 'plains' &&
        biome !== 'sakura_glade' &&
        biome !== 'forest' &&
        biome !== 'spruce_forest'
      ) continue;
      const baseY = getTerrainHeightAt(vx, vz, biome);
      if (baseY < WATER_LEVEL + 2) continue;
      return buildVillagePlan(vx, vz, baseY);
    }
  }
  return null;
}

function buildVillagePlan(vx: number, vz: number, baseY: number): VillagePlan {
  return {
    cx: vx,
    cz: vz,
    baseY,
    houses: [
      {
        ox: -13, oz: -13, w: 8, d: 8, wallH: 4, doorSide: 's',
        roofBlock: BLOCKS.ROOF_TERRACOTTA, carpetBlock: EXTRA_BLOCK_IDS.CARPET_GREEN,
        profession: 'farmer', hasChest: true, hasCrafting: true, hasBed: true,
      },
      {
        ox: 5, oz: -13, w: 9, d: 8, wallH: 4, doorSide: 's',
        roofBlock: BLOCKS.ROOF_SLATE, carpetBlock: EXTRA_BLOCK_IDS.CARPET_GRAY,
        profession: 'blacksmith', hasChest: true, hasCrafting: true, hasBed: true, hasFurnace: true,
      },
      {
        ox: -13, oz: 5, w: 8, d: 8, wallH: 4, doorSide: 'n',
        roofBlock: BLOCKS.ROOF_SLATE, carpetBlock: EXTRA_BLOCK_IDS.CARPET_BLUE,
        profession: 'librarian', hasChest: false, hasCrafting: false, hasBed: true, hasBookshelves: true,
      },
      {
        ox: 5, oz: 5, w: 8, d: 8, wallH: 4, doorSide: 'n',
        roofBlock: BLOCKS.ROOF_TERRACOTTA, carpetBlock: BLOCKS.CARPET_RED,
        profession: 'butcher', hasChest: true, hasCrafting: false, hasBed: true, hasFurnace: true,
      },
      {
        ox: -4, oz: -23, w: 9, d: 7, wallH: 4, doorSide: 's',
        roofBlock: BLOCKS.ROOF_TERRACOTTA, carpetBlock: EXTRA_BLOCK_IDS.CARPET_CYAN,
        profession: 'architect', hasChest: true, hasCrafting: true, hasBed: true, hasBookshelves: true,
      },
    ],
    lampCoords: [
      [vx - 4, vz - 4],
      [vx + 4, vz - 4],
      [vx - 4, vz + 4],
      [vx + 4, vz + 4],
      [vx, vz - 13],
      [vx, vz + 13],
      [vx - 14, vz],
      [vx + 14, vz],
    ],
  };
}

/**
 * Stamps detailed villages with BIG furnished houses (pitched overhanging roofs,
 * gable beams, interior/exterior torches, doors, carpets, flower pots), central well,
 * fenced wheat/pumpkin farm plot, street lamps, and ALL 5 villager professions!
 */
export function stampVillageIntoChunk(
  data: Uint16Array,
  chunkCx: number,
  chunkCz: number,
  spawns: MobSpawnPoint[],
  chestsLoot: LootChestData[]
): boolean {
  const minX = chunkCx * CHUNK_SIZE;
  const minZ = chunkCz * CHUNK_SIZE;
  const plan = getNearbyVillagePlan(minX, minZ);
  if (!plan) return false;

  const baseY = plan.baseY;
  let stamped = false;

  const put = (gx: number, gy: number, gz: number, blockId: number) => {
    const lx = gx - minX;
    const lz = gz - minZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || gy < 1 || gy >= 254) return;
    setLocalBlock(data, lx, gy, lz, blockId);
    stamped = true;
  };

  const clearColumnAbove = (gx: number, gz: number, fromY: number, toY: number) => {
    const lx = gx - minX;
    const lz = gz - minZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) return;
    for (let y = fromY; y <= toY; y++) {
      data[blockIndex(lx, y, lz)] = BLOCKS.AIR;
    }
  };

  const fillFoundation = (gx: number, gz: number, topY: number, blockId: number) => {
    const lx = gx - minX;
    const lz = gz - minZ;
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) return;
    for (let y = topY - 4; y <= topY; y++) {
      if (y >= 1) data[blockIndex(lx, y, lz)] = blockId;
    }
    stamped = true;
  };

  // 1. Crossroad cobblestone/mossy village roads + spacious central plaza
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -17; dz <= 16; dz++) {
      const gx = plan.cx + dx;
      const gz = plan.cz + dz;
      const onMainRoad = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
      const onPlaza = Math.abs(dx) <= 4 && Math.abs(dz) <= 4;
      if (!onMainRoad && !onPlaza) continue;
      const isMossy = hash2D(gx, gz, 4111) < 0.2;
      fillFoundation(gx, gz, baseY, isMossy ? BLOCKS.MOSSY_COBBLESTONE : BLOCKS.COBBLESTONE);
      clearColumnAbove(gx, gz, baseY + 1, baseY + 6);
    }
  }

  // 2. Ornate Central Village Well with water, stone pillars, pitched slab roof & lantern
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const gx = plan.cx + dx;
      const gz = plan.cz + dz;
      const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
      if (isRim) {
        put(gx, baseY + 1, gz, Math.abs(dx) === 2 && Math.abs(dz) === 2 ? BLOCKS.STONE_BRICKS : BLOCKS.COBBLESTONE);
      } else {
        put(gx, baseY, gz, BLOCKS.WATER);
        put(gx, baseY - 1, gz, BLOCKS.COBBLESTONE);
      }
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) {
        put(gx, baseY + 2, gz, EXTRA_BLOCK_IDS.OAK_PILLAR);
        put(gx, baseY + 3, gz, EXTRA_BLOCK_IDS.OAK_PILLAR);
      }
      if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
        put(gx, baseY + 4, gz, isRim ? BLOCKS.OAK_SLAB : BLOCKS.ROOF_TERRACOTTA);
      }
    }
  }
  put(plan.cx, baseY + 3, plan.cz, BLOCKS.LANTERN);

  // 3. Fenced Village Farm Plot (wheat + water irrigation + pumpkins + hay bales!)
  const fx0 = plan.cx - 8;
  const fz0 = plan.cz + 15;
  for (let dx = 0; dx <= 7; dx++) {
    for (let dz = 0; dz <= 6; dz++) {
      const gx = fx0 + dx;
      const gz = fz0 + dz;
      const edge = dx === 0 || dx === 7 || dz === 0 || dz === 6;
      fillFoundation(gx, gz, baseY, BLOCKS.DIRT);
      clearColumnAbove(gx, gz, baseY + 1, baseY + 4);
      if (edge) {
        if (dx === 3 && dz === 0) continue; // garden gate gap
        put(gx, baseY + 1, gz, BLOCKS.WOOD_FENCE);
        if ((dx === 0 && dz === 0) || (dx === 7 && dz === 6)) put(gx, baseY + 2, gz, BLOCKS.TORCH);
      } else if (dx === 3 || dx === 4) {
        put(gx, baseY, gz, BLOCKS.WATER);
      } else if (dz === 5 && (dx === 1 || dx === 6)) {
        put(gx, baseY + 1, gz, BLOCKS.PUMPKIN);
      } else {
        put(gx, baseY, gz, BLOCKS.FARMLAND_WET);
        put(gx, baseY + 1, gz, hash2D(gx, gz, 773) < 0.72 ? BLOCKS.WHEAT_3 : BLOCKS.WHEAT_2);
      }
    }
  }
  put(fx0 + 9, baseY + 1, fz0 + 1, BLOCKS.HAY_BALE);
  put(fx0 + 9, baseY + 1, fz0 + 2, BLOCKS.HAY_BALE);
  put(fx0 + 9, baseY + 2, fz0 + 1, BLOCKS.HAY_BALE);

  // 4. Street Lamp Posts along the roads
  for (const [lx, lz] of plan.lampCoords) {
    fillFoundation(lx, lz, baseY, BLOCKS.COBBLESTONE);
    clearColumnAbove(lx, lz, baseY + 1, baseY + 5);
    put(lx, baseY + 1, lz, EXTRA_BLOCK_IDS.STONE_PILLAR);
    put(lx, baseY + 2, lz, BLOCKS.WOOD_FENCE);
    put(lx, baseY + 3, lz, BLOCKS.LAMP_POST);
  }

  // 5. Large detailed multi-feature houses for all 5 Villager Professions
  for (const h of plan.houses) {
    const x0 = plan.cx + h.ox;
    const z0 = plan.cz + h.oz;
    const x1 = x0 + h.w - 1;
    const z1 = z0 + h.d - 1;
    const midX = Math.floor((x0 + x1) / 2);
    const midZ = Math.floor((z0 + z1) / 2);

    // Clear yard & lay cobblestone base + plank floor
    for (let gx = x0 - 1; gx <= x1 + 1; gx++) {
      for (let gz = z0 - 1; gz <= z1 + 1; gz++) {
        const inside = gx >= x0 && gx <= x1 && gz >= z0 && gz <= z1;
        if (inside) {
          fillFoundation(gx, gz, baseY, BLOCKS.COBBLESTONE);
          put(gx, baseY, gz, BLOCKS.PLANKS);
        }
        clearColumnAbove(gx, gz, baseY + 1, baseY + h.wallH + 6);
      }
    }

    // Walls with stone foundation trim, timber corners, wide glass windows, doors & gable tops
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const onXEdge = gx === x0 || gx === x1;
        const onZEdge = gz === z0 || gz === z1;
        if (!onXEdge && !onZEdge) continue;
        const isCorner = onXEdge && onZEdge;

        for (let dy = 1; dy <= h.wallH; dy++) {
          const isDoor =
            dy <= 2 &&
            ((h.doorSide === 's' && gz === z1 && gx === midX) ||
              (h.doorSide === 'n' && gz === z0 && gx === midX) ||
              (h.doorSide === 'e' && gx === x1 && gz === midZ) ||
              (h.doorSide === 'w' && gx === x0 && gz === midZ));
          if (isDoor) {
            put(gx, baseY + dy, gz, dy === 1 ? BLOCKS.WOOD_DOOR : BLOCKS.AIR);
            continue;
          }
          const isWindow =
            !isCorner &&
            (dy === 2 || dy === 3) &&
            ((onZEdge && (gx === midX - 2 || gx === midX + 2 || (dy === 2 && gx === midX))) ||
              (onXEdge && (gz === midZ - 1 || gz === midZ + 1)));
          if (isCorner) {
            put(gx, baseY + dy, gz, dy === 1 ? BLOCKS.STONE_BRICKS : BLOCKS.WOOD);
          } else if (isWindow) {
            put(gx, baseY + dy, gz, BLOCKS.WINDOW_FRAME);
          } else if (dy === 1) {
            put(gx, baseY + dy, gz, BLOCKS.COBBLESTONE);
          } else {
            put(gx, baseY + dy, gz, dy === h.wallH ? EXTRA_BLOCK_IDS.WHITE_TERRACOTTA : BLOCKS.PLANKS);
          }
        }
      }
    }

    // Exterior door torches & archway frame!
    if (h.doorSide === 's') {
      put(midX - 1, baseY + 2, z1 + 1, BLOCKS.TORCH);
      put(midX + 1, baseY + 2, z1 + 1, BLOCKS.TORCH);
      put(midX, baseY + 3, z1 + 1, EXTRA_BLOCK_IDS.OAK_ARCH);
    } else if (h.doorSide === 'n') {
      put(midX - 1, baseY + 2, z0 - 1, BLOCKS.TORCH);
      put(midX + 1, baseY + 2, z0 - 1, BLOCKS.TORCH);
      put(midX, baseY + 3, z0 - 1, EXTRA_BLOCK_IDS.OAK_ARCH);
    }

    // Stepped overhanging pitched roof (terracotta or slate) + gable fills!
    const halfD = Math.ceil(h.d / 2) + 1;
    for (let layer = 0; layer <= halfD; layer++) {
      const rz0 = z0 - 1 + layer;
      const rz1 = z1 + 1 - layer;
      if (rz0 > rz1) break;
      for (let gx = x0 - 1; gx <= x1 + 1; gx++) {
        put(gx, baseY + h.wallH + 1 + layer, rz0, h.roofBlock);
        put(gx, baseY + h.wallH + 1 + layer, rz1, h.roofBlock);
        // Solid gable walls on east/west sides under roof peak
        if ((gx === x0 || gx === x1) && rz0 + 1 <= rz1 - 1) {
          for (let gz = rz0 + 1; gz <= rz1 - 1; gz++) {
            put(gx, baseY + h.wallH + 1 + layer, gz, BLOCKS.PLANKS);
          }
        }
      }
    }

    // Cozy colored wool carpet runner across interior floor!
    for (let cx = x0 + 2; cx <= x1 - 2; cx++) {
      for (let cz = z0 + 2; cz <= z1 - 2; cz++) {
        put(cx, baseY + 1, cz, h.carpetBlock);
      }
    }

    // Interior ceiling lantern + corner wall torches
    put(midX, baseY + h.wallH, midZ, BLOCKS.LANTERN);
    put(x0 + 1, baseY + 3, z0 + 1, BLOCKS.TORCH);
    put(x1 - 1, baseY + 3, z0 + 1, BLOCKS.TORCH);

    // Rich furniture inside every house!
    if (h.hasBed) {
      put(x0 + 1, baseY + 1, z0 + 1, BLOCKS.BED);
      put(x0 + 2, baseY + 1, z0 + 1, BLOCKS.WOOD_TABLE);
      put(x0 + 2, baseY + 2, z0 + 1, EXTRA_BLOCK_IDS.FLOWER_POT);
    }
    if (h.hasCrafting) {
      put(x1 - 1, baseY + 1, z0 + 1, BLOCKS.CRAFTING_TABLE);
      put(x1 - 1, baseY + 1, z0 + 2, BLOCKS.BARREL_DECOR);
    }
    if (h.hasFurnace) {
      put(x1 - 2, baseY + 1, z0 + 1, BLOCKS.FURNACE);
    }
    if (h.hasBookshelves) {
      put(x0 + 1, baseY + 1, z0 + 2, BLOCKS.BOOKSHELF);
      put(x0 + 1, baseY + 2, z0 + 2, BLOCKS.BOOKSHELF);
      put(x0 + 1, baseY + 1, z0 + 3, BLOCKS.BOOKSHELF);
    }
    // Dining table + chairs in every house
    put(x0 + 2, baseY + 1, z1 - 2, BLOCKS.WOOD_TABLE);
    put(x0 + 1, baseY + 1, z1 - 2, BLOCKS.WOOD_CHAIR);
    put(x0 + 3, baseY + 1, z1 - 2, BLOCKS.WOOD_CHAIR);
    put(x0 + 2, baseY + 2, z1 - 2, EXTRA_BLOCK_IDS.FLOWER_POT);

    if (h.hasChest) {
      const chX = x1 - 1;
      const chZ = z1 - 1;
      put(chX, baseY + 1, chZ, BLOCKS.CHEST);
      const lx = chX - minX;
      const lz = chZ - minZ;
      if (lx >= 0 && lx < CHUNK_SIZE && lz >= 0 && lz < CHUNK_SIZE) {
        chestsLoot.push({
          x: chX,
          y: baseY + 1,
          z: chZ,
          items: {
            bread: 3,
            emerald: 3,
            wheat: 5,
            dynamite: 2,
            snowball: 8,
            minecart: 1,
            boat: 1,
            [String(BLOCKS.TORCH)]: 8,
            [String(EXTRA_BLOCK_IDS.CARPET_PINK)]: 6,
            [String(EXTRA_BLOCK_IDS.FLOWER_POT)]: 2,
            [String(BLOCKS.SIGN_POST)]: 2,
          },
        });
      }
    }

    // Spawn the house's dedicated Villager with its exact profession!
    const vx = midX - minX;
    const vz = midZ - minZ;
    if (vx >= 0 && vx < CHUNK_SIZE && vz >= 0 && vz < CHUNK_SIZE) {
      spawns.push({
        x: midX + 0.5,
        y: baseY + 1.05,
        z: midZ + 0.5,
        type: 'villager',
        variant: 'plains',
        profession: h.profession,
      });
    }
  }

  // Plaza benches, welcome sign post & barrels
  put(plan.cx - 4, baseY + 1, plan.cz, BLOCKS.STONE_BENCH);
  put(plan.cx + 4, baseY + 1, plan.cz, BLOCKS.STONE_BENCH);
  put(plan.cx, baseY + 1, plan.cz - 4, BLOCKS.SIGN_POST);
  put(plan.cx - 3, baseY + 1, plan.cz + 4, BLOCKS.BARREL_DECOR);

  // Scenic short minecart rail spur running along the east village road
  for (let rx = 5; rx <= 14; rx++) {
    const gx = plan.cx + rx;
    const gz = plan.cz;
    fillFoundation(gx, gz, baseY, BLOCKS.COBBLESTONE);
    clearColumnAbove(gx, gz, baseY + 1, baseY + 3);
    put(gx, baseY + 1, gz, BLOCKS.RAIL);
  }

  // Spawn an Iron Golem protecting the village well!
  const golemLx = plan.cx + 3 - minX;
  const golemLz = plan.cz + 3 - minZ;
  if (golemLx >= 0 && golemLx < CHUNK_SIZE && golemLz >= 0 && golemLz < CHUNK_SIZE) {
    spawns.push({ x: plan.cx + 3.5, y: baseY + 1.05, z: plan.cz + 3.5, type: 'golem', variant: 'plains' });
  }

  return stamped;
}
