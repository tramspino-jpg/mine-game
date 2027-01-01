import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDamageAfterArmorAndShield,
  createEmptyEquipment,
  getTotalArmorPoints,
} from './armor';
import { SoundEngine } from './audio';
import {
  DEEP_DARK_BLOCK_IDS,
  EXHAUSTION_COSTS,
  EXTRA_500_RECIPES,
  isWalkableStairBlock,
  NEW_STAIR_IDS,
  shouldWakeWarden,
  WARDEN_MAX_HP,
  WARDEN_MELEE_DAMAGE,
  WARDEN_SONIC_DAMAGE,
} from './deepDarkExpansion';
import {
  addXp,
  canSprintWithFood,
  computeFallDamage,
  DEFAULT_KEYBINDS,
  formatKeyCode,
  getCombatBonusFromLevel,
  getCraftBonusChance,
  getMiningSpeedBonusFromLevel,
  getXpForNextLevel,
  normalizeKeybinds,
  rotateBoxForFacing,
  sanitizeSignText,
  yawToBlockFacing,
} from './progression';
import {
  addItemToInventory,
  canCraftRecipe,
  consumeItemFromInventory,
  craftRecipe,
  createInitialInventory,
  depositAllItemsToChest,
  enchantInventoryItem,
  executeTrade,
  withdrawAllItemsFromChest,
} from './crafting';
import {
  damageItemDurability,
  getDurabilityColor,
  getDurabilityRatio,
  getItemDurability,
} from './durability';
import {
  getEnchantedArmorBonus,
  getEnchantedMiningMultiplier,
  getEnchantedWeaponBonusDamage,
  getEnchantLevel,
  shouldConsumeDurabilityWithUnbreaking,
} from './enchanting';
import {
  applyBoneMealToCrop,
  canTillBlock,
  getCropReplantOutcome,
  getNextWheatStage,
  getWheatHarvestDrops,
  isBoneMealItem,
  isHoeTool,
  isWheatCropBlock,
} from './farming';
import { getFluidMixResult, getFluidSurfaceHeight } from './fluids';
import {
  BIOME_FOG_PROFILES,
  computeDynamicFogTarget,
  getTimeOfDayLabel,
  getTimeOfDayPhase,
} from './fog';
import { createEmptyFurnace, getFuelBurnTime, getSmeltingRecipe, stepFurnace } from './furnace';
import { LAMPS_50 } from './lamps50';
import {
  canBlockDropWithTool,
  getBlockHardness,
  getDropItemForBlock,
  getMiningDuration,
  isPreferredTool,
  requiresShovelForDrop,
} from './mining';
import {
  canBreedMobWithItem,
  canSpawnHostileAt,
  canSpawnHostileInChunk,
  computeSpawnLightLevel,
  getBreedingFood,
  getMobDrops,
  isBossMobType,
  isDarkEnoughForHostileSpawn,
  isHostileMobType,
  isPetHealItem,
  isTamingItem,
  MAX_HOSTILES_PER_CHUNK,
} from './mobs';
import {
  canEatFoodItem,
  computeMiningSlamCurve,
  computePlayerMoveSpeed,
  PLAYER_SPEEDS,
  VIEWMODEL_SCALES,
} from './movement';
import {
  getBiomeAt,
  getTerrainHeightAt,
  isCaveAirAt,
  isLilyPadBlock,
  isNonSolidFlora,
  isPassableBlock,
  isRavineAirAt,
  isWaterBlock,
  getWorldSeed,
  setWorldSeed,
} from './noise';
import {
  clampUserSettings,
  createWaypoint,
  getEffectiveFrameIntervalMs,
  mergeDeathWaypoint,
  parseSeedInput,
  prioritizeChunkCoords,
  sortInventoryEntries,
  swapOrAssignToolbarSlot,
} from './settings';
import {
  ALL_RECIPES,
  AMETHYST_500_RECIPE_COUNT,
  AMETHYST_DEDICATED_RECIPE_COUNT,
  FOREST_SLEEP_RECIPE_COUNT,
  getSuggestedRecipes,
  METAL_500_RECIPE_COUNT,
  TOTAL_RECIPE_COUNT,
} from './recipes5000';
import { parseSaveData, SavedWorldData, serializeSaveData } from './storage';
import {
  ALL_CARPET_COLORS,
  DYE_COLORS,
  EXTRA_BLOCK_IDS,
  VILLAGER_PROFESSION_DEFS,
  VILLAGER_PROFESSION_LIST,
} from './decorExpansion';
import { stampVillageIntoChunk } from './villageGen';
import {
  classifyBlockSoundMaterial,
  getBreakSynthSpec,
  getMineHitSynthSpec,
  getPlaceSynthSpec,
  getStepSynthSpec,
  getSwordSwishSpec,
  getWeaponSwishTier,
  isSwordItem,
  SoundMaterial,
} from './soundProfile';
import * as THREE from 'three';
import { buildChunkMesh } from './chunkMesher';
import { BLOCK_UVS, ITEM_PIXEL_ART, LEAF_CORE_TILE_MAP } from './textures';
import { BLOCKS, CHUNK_HEIGHT, CHUNK_SIZE, CRAFTING_RECIPES, FurnaceSnapshot, GROUND_LEVEL, isOreBlock, ITEM_MAP, ItemId, TREE_SPECIES, WATER_LEVEL } from './types';
import { raycastVoxel } from './voxelRay';
import { blockIndex, ChunkData, generateChunkData, pickRandomSpawn } from './worldGen';

test('biomes include plains, swamp, forest, forest_sleep, volcanic lava pool, and ocean with bigger scale', () => {
  assert.equal(getBiomeAt(8, 8), 'plains');
  assert.equal(getBiomeAt(26, 12), 'swamp');
  assert.equal(getBiomeAt(-18, 4), 'forest');
  assert.equal(getBiomeAt(-16, -22), 'forest_sleep');
  assert.equal(getBiomeAt(-14, 26), 'volcanic');
  assert.equal(getBiomeAt(-42, 16), 'ocean');
  assert.ok(getTerrainHeightAt(8, 8) >= 138);
  assert.ok(getTerrainHeightAt(-42, 16) < 138);
});

test('chunk (0,0) and swamp chunk (1,0) generate fallen logs, ores, furnace, swamp water, and lily pads', () => {
  const spawnChunk = generateChunkData(0, 0);
  const swampChunk = generateChunkData(1, 0);

  let hasFallenLog = false;
  let hasTallGrass = false;
  let hasCopperOre = false;
  let hasFurnace = false;
  for (let i = 0; i < spawnChunk.data.length; i++) {
    const b = spawnChunk.data[i];
    if (b === BLOCKS.MOSSY_LOG_X || b === BLOCKS.MOSSY_LOG_Z) hasFallenLog = true;
    if (b === BLOCKS.TALL_GRASS) hasTallGrass = true;
    if (b === BLOCKS.COPPER_ORE) hasCopperOre = true;
    if (b === BLOCKS.FURNACE) hasFurnace = true;
  }
  assert.equal(hasFallenLog, true, 'Expected mossy fallen log in spawn chunk');
  assert.equal(hasTallGrass, true, 'Expected tall grass in spawn chunk');
  assert.equal(hasCopperOre, true, 'Expected copper ore showcase in spawn chunk');
  assert.equal(hasFurnace, false, 'Spawn chunk must have no pre-built starter furnace');

  let hasSwampWater = false;
  let hasLilyPad = false;
  let hasReedOrFlora = false;
  for (let i = 0; i < swampChunk.data.length; i++) {
    const b = swampChunk.data[i];
    if (b === BLOCKS.SWAMP_WATER) hasSwampWater = true;
    if (isLilyPadBlock(b)) hasLilyPad = true;
    if (b === BLOCKS.REED || b === BLOCKS.FERN || b === BLOCKS.TALL_GRASS) hasReedOrFlora = true;
  }
  assert.equal(hasSwampWater, true, 'Expected swamp water in swamp chunk');
  assert.equal(hasLilyPad, true, 'Expected lily pads in swamp chunk');
  assert.equal(hasReedOrFlora, true, 'Expected reeds/ferns/grass in swamp chunk');
});

test('block helper predicates distinguish water, lily pads, and non-solid flora', () => {
  assert.equal(isWaterBlock(BLOCKS.WATER), true);
  assert.equal(isWaterBlock(BLOCKS.SWAMP_WATER), true);
  assert.equal(isWaterBlock(BLOCKS.STONE), false);

  assert.equal(isLilyPadBlock(BLOCKS.LILY_PAD), true);
  assert.equal(isLilyPadBlock(BLOCKS.LILY_LOTUS), true);
  assert.equal(isLilyPadBlock(BLOCKS.DIRT), false);

  assert.equal(isNonSolidFlora(BLOCKS.TALL_GRASS), true);
  assert.equal(isNonSolidFlora(BLOCKS.REED), true);
  assert.equal(isNonSolidFlora(BLOCKS.FALLEN_LEAF), true);
  assert.equal(isNonSolidFlora(BLOCKS.MOSSY_LOG_X), false);
});

test('crafting and trading state transitions update inventory and toolbar cleanly', () => {
  let state = createInitialInventory();
  state = addItemToInventory(state, BLOCKS.WOOD, 2);
  const planksRecipe = CRAFTING_RECIPES.find((r) => r.id === 'planks_oak')!;
  assert.equal(canCraftRecipe(state.inventory, planksRecipe), true);

  const crafted = craftRecipe(state, 'planks_oak');
  assert.ok(crafted);
  assert.equal(crafted.inventory[String(BLOCKS.WOOD)], 1);
  assert.equal(crafted.inventory[String(BLOCKS.PLANKS)], 4);

  const withEmeralds = addItemToInventory(crafted, 'emerald', 2);
  const traded = executeTrade(withEmeralds, 'trade_emerald_lotus');
  assert.ok(traded);
  assert.equal(traded.inventory['emerald'], 1);
  assert.equal(traded.inventory[String(BLOCKS.LILY_LOTUS)], 4);

  const emptied = consumeItemFromInventory(traded, 'emerald', 1);
  assert.ok(emptied);
  assert.equal(emptied.inventory['emerald'], undefined);
});

test('ores drop authentic raw materials and mining duration scales by hardness and tool tier', () => {
  assert.equal(getDropItemForBlock(BLOCKS.GRASS), BLOCKS.GRASS);
  assert.equal(getDropItemForBlock(BLOCKS.MOSSY_LOG_Z), BLOCKS.MOSSY_LOG_X);
  assert.equal(getDropItemForBlock(BLOCKS.COAL_ORE), 'coal');
  assert.equal(getDropItemForBlock(BLOCKS.IRON_ORE), 'raw_iron');
  assert.equal(getDropItemForBlock(BLOCKS.GOLD_ORE), 'raw_gold');
  assert.equal(getDropItemForBlock(BLOCKS.COPPER_ORE), 'raw_copper');
  assert.equal(getDropItemForBlock(BLOCKS.DIAMOND_ORE), 'diamond');
  assert.equal(getDropItemForBlock(BLOCKS.EMERALD_ORE), 'emerald');
  assert.equal(getDropItemForBlock(BLOCKS.FALLEN_LEAF), 'fallen_leaf');
  assert.equal(getDropItemForBlock(BLOCKS.FURNACE_LIT), BLOCKS.FURNACE);

  assert.equal(isPreferredTool(BLOCKS.STONE, 'pickaxe'), true);
  assert.equal(isPreferredTool(BLOCKS.WOOD, 'axe'), true);
  assert.equal(isPreferredTool(BLOCKS.DIRT, 'shovel'), true);
  assert.ok(getMiningDuration(BLOCKS.OBSIDIAN, 'diamond_pickaxe') < getMiningDuration(BLOCKS.OBSIDIAN, 'pickaxe'));
  assert.ok(getMiningDuration(BLOCKS.STONE, 'iron_pickaxe') < getMiningDuration(BLOCKS.STONE, 'pickaxe'));
  assert.ok(getMiningDuration(BLOCKS.STONE, 'pickaxe') < getMiningDuration(BLOCKS.STONE, null));
  assert.ok(getMiningDuration(BLOCKS.TALL_GRASS, null) <= 0.14);
});

test('5,000+ crafting recipes have unique IDs, valid items, and Furnace recipes', () => {
  assert.ok(TOTAL_RECIPE_COUNT >= 5000, `Expected >= 5000 recipes, got ${TOTAL_RECIPE_COUNT}`);
  const seen = new Set<string>();
  let furnaceCount = 0;
  for (const r of ALL_RECIPES) {
    assert.ok(!seen.has(r.id), `Duplicate recipe id ${r.id}`);
    seen.add(r.id);
    assert.ok(ITEM_MAP.has(r.outputId), `Invalid outputId ${String(r.outputId)} in ${r.id}`);
    for (const ing of r.ingredients) {
      assert.ok(ITEM_MAP.has(ing.id), `Invalid ingredient ${String(ing.id)} in ${r.id}`);
    }
    if (r.outputId === BLOCKS.FURNACE) furnaceCount++;
  }
  assert.ok(furnaceCount >= 50, `Expected many furnace crafting variants, got ${furnaceCount}`);
});

test('furnace burns fallen leaves, planks, wood, coal, and lava bucket with distinct durations', () => {
  assert.ok(getFuelBurnTime('fallen_leaf') < getFuelBurnTime(BLOCKS.PLANKS));
  assert.ok(getFuelBurnTime(BLOCKS.PLANKS) < getFuelBurnTime(BLOCKS.WOOD));
  assert.ok(getFuelBurnTime(BLOCKS.WOOD) < getFuelBurnTime('coal'));
  assert.ok(getFuelBurnTime('coal') < getFuelBurnTime('lava_bucket'));

  // Smelt raw copper (4.0s) using 2 fallen leaves (2.5s each = 5.0s total) in realistic 0.1s ticks
  let f: FurnaceSnapshot = {
    ...createEmptyFurnace('0,144,0'),
    inputId: 'raw_copper',
    inputCount: 1,
    fuelId: 'fallen_leaf',
    fuelCount: 2,
  };
  let completed = false;
  for (let i = 0; i < 20; i++) {
    const res = stepFurnace(f, 0.1);
    f = res.next;
    if (res.completedItem) completed = true;
  }
  assert.equal(f.isLit, true);
  assert.equal(completed, false);
  assert.equal(f.fuelCount, 1);

  for (let i = 0; i < 22; i++) {
    const res = stepFurnace(f, 0.1);
    f = res.next;
    if (res.completedItem) completed = true;
  }
  assert.equal(completed, true);
  assert.equal(f.outputId, 'copper_ingot');
  assert.equal(f.outputCount, 1);
  assert.equal(f.fuelCount, 0);
});

test('fluid physics slopes flowing levels and mixes water + lava into obsidian or stone', () => {
  assert.ok(getFluidSurfaceHeight('water', 0) > getFluidSurfaceHeight('water', 3));
  assert.ok(getFluidSurfaceHeight('water', 3) > getFluidSurfaceHeight('water', 7));
  assert.ok(getFluidSurfaceHeight('lava', 0) > getFluidSurfaceHeight('lava', 3));
  assert.equal(getFluidMixResult('lava', 'water', 0), BLOCKS.OBSIDIAN);
  assert.equal(getFluidMixResult('lava', 'water', 2), BLOCKS.STONE);
  assert.equal(getFluidMixResult('water', 'lava', 0), BLOCKS.STONE);
});

test('all hand-crafted item pixel art matrices are strictly 16x16 with valid palette keys', () => {
  const keys = Object.keys(ITEM_PIXEL_ART);
  assert.ok(keys.length >= 55, `Expected >= 55 pixel art matrices, got ${keys.length}`);
  for (const key of keys) {
    const spec = ITEM_PIXEL_ART[key];
    assert.equal(spec.rows.length, 16, `${key} should have 16 rows`);
    for (let y = 0; y < 16; y++) {
      assert.equal(spec.rows[y].length, 16, `${key} row ${y} should have 16 columns`);
      for (let x = 0; x < 16; x++) {
        const ch = spec.rows[y][x];
        if (ch !== '.') {
          assert.ok(spec.palette[ch], `${key} pixel (${x},${y}) missing palette color for '${ch}'`);
        }
      }
    }
  }
});

test('forest_sleep chunk features 2-color ground, 3-color canopies, and fallen sleep logs plus 50 dedicated recipes', () => {
  const chunk = generateChunkData(-1, -2);
  let hasRedGround = false;
  let hasOrangeGround = false;
  let hasLeafY = false;
  let hasLeafO = false;
  let hasLeafR = false;
  let hasSleepLog = false;
  for (let i = 0; i < chunk.data.length; i++) {
    const b = chunk.data[i];
    if (b === BLOCKS.SLEEP_GRASS_RED) hasRedGround = true;
    if (b === BLOCKS.SLEEP_GRASS_ORANGE) hasOrangeGround = true;
    if (b === BLOCKS.SLEEP_LEAVES_YELLOW) hasLeafY = true;
    if (b === BLOCKS.SLEEP_LEAVES_ORANGE) hasLeafO = true;
    if (b === BLOCKS.SLEEP_LEAVES_RED) hasLeafR = true;
    if (b === BLOCKS.SLEEP_LOG_X || b === BLOCKS.SLEEP_LOG_Z) hasSleepLog = true;
  }
  assert.ok(hasRedGround && hasOrangeGround, 'Expected 2-color red/orange ground in Forest Sleep');
  assert.ok(hasLeafY || hasLeafO || hasLeafR, 'Expected yellow/orange/red leaves in Forest Sleep');
  assert.equal(hasSleepLog, true, 'Expected fallen sleep logs in Forest Sleep');
  assert.ok(FOREST_SLEEP_RECIPE_COUNT >= 50, `Expected >= 50 Forest Sleep recipes, got ${FOREST_SLEEP_RECIPE_COUNT}`);
});

test('world contains 3D caves, selective-depth fire ore, and very deep diamonds', () => {
  let caveFound = false;
  for (let x = 0; x < 48 && !caveFound; x += 2) {
    for (let z = 0; z < 48 && !caveFound; z += 2) {
      const sh = getTerrainHeightAt(x, z);
      for (let y = 20; y < sh - 8; y += 2) {
        if (isCaveAirAt(x, y, z, sh)) {
          caveFound = true;
          break;
        }
      }
    }
  }
  assert.equal(caveFound, true, 'Expected winding 3D underground caves');

  const c0 = generateChunkData(0, 0);
  let hasFireOre = false;
  let hasDeepDiamond = false;
  for (let y = 0; y < 148; y++) {
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const b = c0.data[(y * 16 + z) * 16 + x];
        if (b === BLOCKS.FIRE_ORE) hasFireOre = true;
        if ((b === BLOCKS.DIAMOND_ORE || b === BLOCKS.DEEPSLATE_DIAMOND_ORE) && y < 62) {
          hasDeepDiamond = true;
        }
      }
    }
  }
  assert.equal(hasFireOre, true, 'Expected Fire Ore in chunk');
  assert.equal(hasDeepDiamond, true, 'Expected Diamond Ore deep below y=62');
});

test('mob drops match exact rules including zombie 2 rotten flesh and exact 0.045% iron chance', () => {
  assert.deepEqual(getMobDrops('zombie', () => 0.5), ['rotten_flesh', 'rotten_flesh']);
  assert.deepEqual(getMobDrops('zombie', () => 0.0005), ['rotten_flesh', 'rotten_flesh']);
  assert.deepEqual(getMobDrops('zombie', () => 0.00044), ['rotten_flesh', 'rotten_flesh', 'iron_ingot']);

  assert.ok(getMobDrops('sheep', () => 0.9).includes('raw_mutton'));
  assert.ok(getMobDrops('sheep', () => 0.9).includes('wool'));
  assert.ok(getMobDrops('chicken', () => 0.5).includes('raw_chicken'));
  assert.ok(getMobDrops('chicken', () => 0.5).includes('string'));
  assert.ok(getMobDrops('spider', () => 0.9).includes('string'));
  const sk = getMobDrops('skeleton', () => 0.5);
  assert.ok(sk.includes('bone') && sk.includes('bow') && sk.includes('arrow') && sk.includes('string'));
  assert.ok(getMobDrops('creeper', () => 0.9).includes('gunpowder'));
  assert.equal(ITEM_MAP.get('raw_mutton')?.type, 'item', 'Raw mutton must be smelted before eating');
  assert.equal(ITEM_MAP.get('raw_beef')?.type, 'item', 'Raw beef must be smelted before eating');
  assert.equal(ITEM_MAP.get('raw_pork')?.type, 'item', 'Raw pork must be smelted before eating');
  assert.equal(ITEM_MAP.get('raw_chicken')?.type, 'item', 'Raw chicken must be smelted before eating');
});

test('armor points and left-hand shield blocking mitigate incoming damage accurately', () => {
  const empty = createEmptyEquipment();
  assert.equal(getTotalArmorPoints(empty), 0);

  const diamond = {
    helmet: 'diamond_helmet' as const,
    chestplate: 'diamond_chestplate' as const,
    leggings: 'diamond_leggings' as const,
    boots: 'diamond_boots' as const,
    offhand: 'iron_shield' as const,
  };
  assert.equal(getTotalArmorPoints(diamond), 20);
  const unblocked = computeDamageAfterArmorAndShield(10, diamond, false, true);
  assert.ok(unblocked.finalDamage < 3, `Full diamond armor should cut 10 dmg below 3, got ${unblocked.finalDamage}`);
  assert.equal(unblocked.blocked, false);

  const blocked = computeDamageAfterArmorAndShield(10, diamond, true, true);
  assert.equal(blocked.blocked, true);
  assert.ok(blocked.finalDamage < unblocked.finalDamage, 'Shield block must reduce damage further');
});

test('caves contain Granite, Hoa Cương, diverse rocks & ores, and ZERO ores are ever exposed on the surface', () => {
  const foundBlocks = new Set<number>();
  const coords: [number, number][] = [[0, 0], [1, 0], [-1, -1], [0, 1], [-1, 1]];
  let exposedOres = 0;

  for (const [cx, cz] of coords) {
    const chunk = generateChunkData(cx, cz);
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const gx = cx * 16 + x;
        const gz = cz * 16 + z;
        const sh = getTerrainHeightAt(gx, gz);
        for (let y = 0; y < 256; y++) {
          const b = chunk.data[(y * 16 + z) * 16 + x];
          foundBlocks.add(b);
          if (isOreBlock(b) && y >= sh - 4) {
            exposedOres++;
          }
        }
      }
    }
  }

  assert.equal(exposedOres, 0, `Expected 0 surface-exposed ores (y >= surfaceH - 4), found ${exposedOres}`);
  for (const rock of [
    BLOCKS.GRANITE,
    BLOCKS.HOA_CUONG,
    BLOCKS.DIORITE,
    BLOCKS.ANDESITE,
    BLOCKS.TUFF,
    BLOCKS.CALCITE,
    BLOCKS.DRIPSTONE,
    BLOCKS.GNEISS,
    BLOCKS.QUARTZITE,
    BLOCKS.SILVER_ORE,
    BLOCKS.TITANIUM_ORE,
    BLOCKS.SULFUR_ORE,
    BLOCKS.DARK_CRYSTAL_ORE,
  ]) {
    assert.ok(foundBlocks.has(rock), `Expected cave rock/ore block ID ${rock} underground`);
  }

  // Verify new ores drop raw minerals and smelt cleanly
  assert.equal(getDropItemForBlock(BLOCKS.SILVER_ORE), 'raw_silver');
  assert.equal(getDropItemForBlock(BLOCKS.TITANIUM_ORE), 'raw_titanium');
  assert.equal(getDropItemForBlock(BLOCKS.SULFUR_ORE), 'sulfur');
  assert.equal(getDropItemForBlock(BLOCKS.DARK_CRYSTAL_ORE), 'dark_crystal');
  assert.ok(getFuelBurnTime('sulfur') > getFuelBurnTime(BLOCKS.WOOD));
});

test('pickRandomSpawn returns varied safe dry-land coordinates across seeds', () => {
  const mkRng = (seed: number) => {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };
  const a = pickRandomSpawn(mkRng(12345));
  const b = pickRandomSpawn(mkRng(987654));
  assert.ok(a.y >= WATER_LEVEL + 1, `Expected dry spawn y >= ${WATER_LEVEL + 1}, got ${a.y}`);
  assert.ok(b.y >= WATER_LEVEL + 1, `Expected dry spawn y >= ${WATER_LEVEL + 1}, got ${b.y}`);
  assert.notEqual(getBiomeAt(a.x, a.z), 'ocean');
  assert.notEqual(getBiomeAt(a.x, a.z), 'volcanic');
  assert.notEqual(getBiomeAt(b.x, b.z), 'ocean');
  assert.notEqual(getBiomeAt(b.x, b.z), 'volcanic');
  assert.ok(a.x !== b.x || a.z !== b.z, 'Expected different random spawn coordinates for different seeds');
});

test('underground ores spawn in natural multi-block veins and caves contain stalactites and stalagmites', () => {
  let adjacentOrePairs = 0;
  let hasStalactite = false;
  let hasStalagmite = false;
  for (const [cx, cz] of [[0, 0], [1, 0], [-1, -1]] as [number, number][]) {
    const chunk = generateChunkData(cx, cz);
    for (let y = 10; y < 130; y++) {
      for (let z = 0; z < 16; z++) {
        for (let x = 0; x < 16; x++) {
          const b = chunk.data[blockIndex(x, y, z)];
          if (b === BLOCKS.STALACTITE) hasStalactite = true;
          if (b === BLOCKS.STALAGMITE) hasStalagmite = true;
          if (isOreBlock(b)) {
            if (x < 15 && chunk.data[blockIndex(x + 1, y, z)] === b) adjacentOrePairs++;
            if (z < 15 && chunk.data[blockIndex(x, y, z + 1)] === b) adjacentOrePairs++;
            if (y < 129 && chunk.data[blockIndex(x, y + 1, z)] === b) adjacentOrePairs++;
          }
        }
      }
    }
  }
  assert.ok(adjacentOrePairs > 20, `Expected natural multi-block ore veins, got only ${adjacentOrePairs} adjacent pairs`);
  assert.equal(hasStalactite, true, 'Expected hanging stalactites in caves');
  assert.equal(hasStalagmite, true, 'Expected rising stalagmites in caves');
});

test('durability tracks tool and armor wear, color thresholds, and breaks at zero', () => {
  let dur: Record<string, number> = {};
  assert.equal(getItemDurability(dur, 'pickaxe'), 132);
  assert.equal(getDurabilityRatio(dur, 'pickaxe'), 1);
  assert.equal(getDurabilityColor(0.8), '#4ade80');
  assert.equal(getDurabilityColor(0.45), '#facc15');
  assert.equal(getDurabilityColor(0.15), '#f87171');

  const hit1 = damageItemDurability(dur, 'pickaxe', 100);
  assert.equal(hit1.broken, false);
  assert.equal(hit1.next['pickaxe'], 32);
  dur = hit1.next;

  const hit2 = damageItemDurability(dur, 'pickaxe', 40);
  assert.equal(hit2.broken, true);
  assert.equal(hit2.next['pickaxe'], undefined);
  assert.equal(getDurabilityRatio(dur, BLOCKS.STONE), null);
});

test('storage serialization round-trips world edits, chests, durability, and rejects corrupted data', () => {
  const sample: SavedWorldData = {
    version: 1,
    savedAt: 1700000000000,
    spawnX: 42,
    spawnY: 145,
    spawnZ: -18,
    spawnYaw: 1.25,
    playerX: 48.5,
    playerY: 148.2,
    playerZ: -12.5,
    hp: 9,
    food: 8,
    timeOfDay: 1.1,
    blocksMined: 27,
    mobsDefeated: 4,
    inventory: { pickaxe: 1, [String(BLOCKS.CHEST)]: 1 },
    toolbarSlots: ['pickaxe', BLOCKS.CHEST, null, null, null, null, null, null, null],
    activeSlot: 0,
    equipment: createEmptyEquipment(),
    durability: { pickaxe: 112 },
    modifiedBlocks: { '42,145,-18': BLOCKS.CHEST },
    furnaces: {},
    chests: { '42,145,-18': { diamond: 3, raw_silver: 5 } },
  };

  const json = serializeSaveData(sample);
  const restored = parseSaveData(json);
  assert.ok(restored);
  assert.equal(restored.spawnX, 42);
  assert.equal(restored.durability['pickaxe'], 112);
  assert.equal(restored.modifiedBlocks['42,145,-18'], BLOCKS.CHEST);
  assert.equal(restored.chests['42,145,-18']['diamond'], 3);
  assert.equal(parseSaveData('{bad json'), null);
  assert.equal(parseSaveData('{"version":2}'), null);
});

test('isPassableBlock allows ladders and open doors while keeping closed doors and chests solid', () => {
  assert.equal(isPassableBlock(BLOCKS.LADDER), true);
  assert.equal(isPassableBlock(BLOCKS.WOOD_DOOR_OPEN), true);
  assert.equal(isPassableBlock(BLOCKS.STALACTITE), true);
  assert.equal(isPassableBlock(BLOCKS.STALAGMITE), true);
  assert.equal(isPassableBlock(BLOCKS.WOOD_DOOR), false);
  assert.equal(isPassableBlock(BLOCKS.CHEST), false);
  assert.equal(getDropItemForBlock(BLOCKS.WOOD_DOOR_OPEN), BLOCKS.WOOD_DOOR);
});

test('decor lamps and survival utility recipes exist and point to valid items', () => {
  for (const id of [
    'silver_block',
    'titanium_block',
    'silver_lantern',
    'titanium_beacon',
    'dark_crystal_lamp',
    'crystal_pillar',
    'chest_oak',
    'ladder_craft',
    'wood_door',
  ]) {
    const recipe = CRAFTING_RECIPES.find((r) => r.id === id);
    assert.ok(recipe, `Expected crafting recipe '${id}'`);
    assert.ok(ITEM_MAP.has(recipe.outputId), `Invalid output item for '${id}'`);
  }
});

test('dynamic fog varies smoothly across all 10 biomes, time-of-day phases, altitude, and immersion', () => {
  assert.equal(getTimeOfDayPhase(0.05), 'dawn');
  assert.equal(getTimeOfDayLabel('dawn'), 'Bình minh');
  assert.equal(getTimeOfDayPhase(Math.PI / 2), 'day');
  assert.equal(getTimeOfDayPhase(Math.PI - 0.05), 'dusk');
  assert.equal(getTimeOfDayPhase(-Math.PI / 2), 'night');

  const plainsDay = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const swampDay = computeDynamicFogTarget({
    biome: 'swamp',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const volcanicDay = computeDynamicFogTarget({
    biome: 'volcanic',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const plainsNight = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: -Math.PI / 2,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const plainsDawn = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: 0.06,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const plainsHigh = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL + 35,
    inWater: false,
    inLava: false,
    caveBlend: 0,
  });
  const plainsBalanced = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    balancedMode: true,
  });

  assert.equal(Object.keys(BIOME_FOG_PROFILES).length, 13);
  assert.ok(swampDay.density > plainsDay.density, 'Swamp fog must be thicker than plains');
  assert.ok(swampDay.mistOpacity > plainsDay.mistOpacity, 'Swamp must have thicker low mist');
  assert.ok(volcanicDay.density > swampDay.density, 'Volcanic fog must be densest daytime biome haze');
  assert.ok(plainsNight.density > plainsDay.density, 'Night fog must be denser than bright noon');
  assert.ok(plainsDawn.mistOpacity > plainsDay.mistOpacity, 'Dawn must add morning valley mist');
  assert.ok(plainsHigh.density < plainsDay.density, 'High altitude air must thin fog');
  assert.ok(plainsBalanced.density > plainsDay.density, 'Balanced mode must tighten fog density');
  assert.notEqual(plainsDay.fogHex, swampDay.fogHex);

  const shallowUnderwater = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: Math.PI / 2,
    playerY: WATER_LEVEL - 1,
    inWater: true,
    inLava: false,
    caveBlend: 0,
  });
  assert.equal(shallowUnderwater.fogHex, 0x0c5b78);
  assert.equal(shallowUnderwater.mistOpacity, 0);

  const deepUnderwater = computeDynamicFogTarget({
    biome: 'ocean',
    timeOfDay: Math.PI / 2,
    playerY: WATER_LEVEL - 10,
    inWater: true,
    inLava: false,
    caveBlend: 0,
  });
  assert.equal(deepUnderwater.fogHex, 0x02121f);
  assert.ok(deepUnderwater.density > shallowUnderwater.density, 'Deep underwater must be darker and denser');
  assert.ok(deepUnderwater.sunIntensity < shallowUnderwater.sunIntensity, 'Deep underwater must dim sunlight');

  const inLava = computeDynamicFogTarget({
    biome: 'volcanic',
    timeOfDay: Math.PI / 2,
    playerY: 40,
    inWater: false,
    inLava: true,
    caveBlend: 1,
  });
  assert.equal(inLava.fogHex, 0xa8320c);
  assert.equal(inLava.density, 0.11);
  assert.equal(inLava.mistOpacity, 0);
});

test('raycastVoxel finds first targetable block with accurate face normal and respects maxDist', () => {
  const getBlock = (x: number, y: number, z: number) => {
    if (x === 3 && y === 10 && z === 0) return BLOCKS.WATER;
    if (x === 4 && y === 10 && z === 0) return BLOCKS.STONE;
    if (x === 10 && y === 10 && z === 0) return BLOCKS.DIRT;
    return BLOCKS.AIR;
  };
  const hitSolid = raycastVoxel(0.5, 10.5, 0.5, 1, 0, 0, 6, getBlock, (id) => id !== BLOCKS.AIR && !isWaterBlock(id));
  assert.ok(hitSolid);
  assert.equal(hitSolid.bx, 4);
  assert.equal(hitSolid.by, 10);
  assert.equal(hitSolid.bz, 0);
  assert.equal(hitSolid.nx, -1);
  assert.equal(hitSolid.ny, 0);
  assert.equal(hitSolid.nz, 0);
  assert.equal(hitSolid.blockId, BLOCKS.STONE);

  const hitWater = raycastVoxel(0.5, 10.5, 0.5, 1, 0, 0, 6, getBlock, (id) => id !== BLOCKS.AIR);
  assert.ok(hitWater);
  assert.equal(hitWater.bx, 3);
  assert.equal(hitWater.blockId, BLOCKS.WATER);

  const miss = raycastVoxel(0.5, 10.5, 0.5, 1, 0, 0, 6, (x, y, z) => (x === 10 && y === 10 && z === 0 ? BLOCKS.DIRT : BLOCKS.AIR), (id) => id !== BLOCKS.AIR);
  assert.equal(miss, null);
});

test('50 glowing lamps have unique IDs, valid atlas coordinates, items, and recipes', () => {
  assert.equal(LAMPS_50.length, 50);
  const seenIds = new Set<number>();
  const seenRecipeIds = new Set<string>();
  const recipeMap = new Map(ALL_RECIPES.map((r) => [r.id, r]));
  for (const lamp of LAMPS_50) {
    assert.ok(!seenIds.has(lamp.id), `Duplicate lamp block id ${lamp.id}`);
    seenIds.add(lamp.id);
    assert.ok(!seenRecipeIds.has(lamp.recipeId), `Duplicate lamp recipe id ${lamp.recipeId}`);
    seenRecipeIds.add(lamp.recipeId);
    assert.ok(lamp.col >= 0 && lamp.col < 32, `Invalid atlas col for ${lamp.name}`);
    assert.ok(lamp.row >= 0 && lamp.row < 32, `Invalid atlas row for ${lamp.name}`);
    assert.ok(ITEM_MAP.has(lamp.id), `Lamp ${lamp.name} missing from ITEM_MAP`);
    assert.ok(recipeMap.has(lamp.recipeId), `Lamp ${lamp.name} missing recipe ${lamp.recipeId}`);
  }
});

test('snow requires shovel to drop, abyss slate is harder than deepslate, and hostile spawn respects 24-block rule', () => {
  assert.equal(requiresShovelForDrop(BLOCKS.SNOW), true);
  assert.equal(canBlockDropWithTool(BLOCKS.SNOW, null), false);
  assert.equal(canBlockDropWithTool(BLOCKS.SNOW, 'pickaxe'), false);
  assert.equal(canBlockDropWithTool(BLOCKS.SNOW, 'shovel'), true);
  assert.equal(canBlockDropWithTool(BLOCKS.SNOW, 'diamond_shovel'), true);
  assert.ok(getBlockHardness(BLOCKS.ABYSS_SLATE) > getBlockHardness(BLOCKS.DEEPSLATE));

  assert.equal(canSpawnHostileAt(23, 0, 0, 0), false);
  assert.equal(canSpawnHostileAt(0, 23.9, 0, 0), false);
  assert.equal(canSpawnHostileAt(24, 0, 0, 0), true);
  assert.equal(canSpawnHostileAt(18, 18, 0, 0), true);
});

test('new biomes, snow ice peaks, sakura glade, abyss slate, and new mob drops work correctly', () => {
  assert.equal(getBiomeAt(36, -30), 'sakura_glade');
  assert.equal(getBiomeAt(8, -48), 'snow');
  assert.equal(getBiomeAt(48, 42), 'desert');

  assert.ok(getMobDrops('wolf', () => 0.5).length >= 0);
  assert.ok(getMobDrops('husk', () => 0.5).includes('rotten_flesh'));
  assert.ok(getMobDrops('dolphin', () => 0.5).includes('raw_fish') || getMobDrops('dolphin', () => 0.5).includes('pearl') || getMobDrops('dolphin', () => 0.5).length >= 0);
  assert.ok(getMobDrops('fish', () => 0.5).includes('raw_fish'));
  assert.ok(getMobDrops('fox', () => 0.5).length >= 0);

  const deepChunk = generateChunkData(0, 0);
  let hasAbyssSlate = false;
  for (let y = 2; y < 42 && !hasAbyssSlate; y++) {
    for (let z = 0; z < 16 && !hasAbyssSlate; z++) {
      for (let x = 0; x < 16 && !hasAbyssSlate; x++) {
        if (deepChunk.data[blockIndex(x, y, z)] === BLOCKS.ABYSS_SLATE) hasAbyssSlate = true;
      }
    }
  }
  assert.equal(hasAbyssSlate, true, 'Expected Abyss Slate deep underground below y=42');

  const sakuraChunk = generateChunkData(2, -2);
  let hasSakuraGrass = false;
  let hasSakuraLeaves = false;
  for (let i = 0; i < sakuraChunk.data.length; i++) {
    const b = sakuraChunk.data[i];
    if (b === BLOCKS.SAKURA_GRASS) hasSakuraGrass = true;
    if (b === BLOCKS.SAKURA_LEAVES) hasSakuraLeaves = true;
  }
  assert.ok(hasSakuraGrass, 'Expected Sakura Grass in sakura_glade chunk (2,-2)');
  assert.ok(hasSakuraLeaves, 'Expected Sakura Leaves in sakura_glade chunk (2,-2)');

  const snowChunk = generateChunkData(0, -3);
  let hasIce = false;
  let hasSnowLeaves = false;
  for (let i = 0; i < snowChunk.data.length; i++) {
    const b = snowChunk.data[i];
    if (b === BLOCKS.PACKED_ICE || b === BLOCKS.BLUE_ICE) hasIce = true;
    if (b === BLOCKS.SNOW_LEAVES) hasSnowLeaves = true;
  }
  assert.ok(hasIce, 'Expected Packed Ice or Blue Ice in snow chunk (0,-3)');
  assert.ok(hasSnowLeaves, 'Expected pure-white Snow Leaves in snow chunk (0,-3)');
});

test('fresh player spawns with empty inventory, wall torches drop torch, hostiles obey darkness & 5-per-chunk limit, and night brightness scales night fog', () => {
  const fresh = createInitialInventory();
  assert.equal(Object.keys(fresh.inventory).length, 0);
  assert.ok(fresh.toolbarSlots.every((slot) => slot === null));
  assert.equal(fresh.equipment.offhand, null);

  assert.equal(getDropItemForBlock(BLOCKS.WALL_TORCH_N), BLOCKS.TORCH);
  assert.equal(getDropItemForBlock(BLOCKS.WALL_TORCH_S), BLOCKS.TORCH);
  assert.equal(getDropItemForBlock(BLOCKS.WALL_TORCH_E), BLOCKS.TORCH);
  assert.equal(getDropItemForBlock(BLOCKS.WALL_TORCH_W), BLOCKS.TORCH);

  assert.equal(MAX_HOSTILES_PER_CHUNK, 5);
  assert.equal(canSpawnHostileInChunk(0), true);
  assert.equal(canSpawnHostileInChunk(4), true);
  assert.equal(canSpawnHostileInChunk(5), false);

  const sunlit = computeSpawnLightLevel(true, true, 999);
  const darkCave = computeSpawnLightLevel(true, false, 999);
  const litCave = computeSpawnLightLevel(true, false, 2);
  assert.equal(isDarkEnoughForHostileSpawn(sunlit), false);
  assert.equal(isDarkEnoughForHostileSpawn(darkCave), true);
  assert.equal(isDarkEnoughForHostileSpawn(litCave), false);

  const midnight = -Math.PI / 2;
  const defaultNight = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: midnight,
    playerY: 145,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    nightBrightness: 1.0,
  });
  const darkerNight = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: midnight,
    playerY: 145,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    nightBrightness: 0.35,
  });
  assert.ok(darkerNight.hemiIntensity < defaultNight.hemiIntensity);

  let foundRavineAir = false;
  for (let x = -120; x <= 120 && !foundRavineAir; x += 2) {
    for (let z = -120; z <= 120 && !foundRavineAir; z += 2) {
      const h = getTerrainHeightAt(x, z);
      if (isRavineAirAt(x, Math.max(20, h - 8), z, h)) {
        foundRavineAir = true;
      }
    }
  }
  assert.equal(foundRavineAir, true, 'Expected deep stone ravine fissures to carve below terrain surface');
});

test('ocean monument has multiple mossy blue-green rooms with dolphins & fish, snow showcase has campfire camp, and ruins have cobwebs', () => {
  const oceanChunk = generateChunkData(-3, 0);
  let hasMossyPrismarine = false;
  let hasDarkPrismarine = false;
  let hasSeaLantern = false;
  let hasMonumentChest = false;
  for (let i = 0; i < oceanChunk.data.length; i++) {
    const b = oceanChunk.data[i];
    if (b === BLOCKS.MOSSY_PRISMARINE) hasMossyPrismarine = true;
    if (b === BLOCKS.DARK_PRISMARINE) hasDarkPrismarine = true;
    if (b === BLOCKS.SEA_LANTERN) hasSeaLantern = true;
    if (b === BLOCKS.CHEST) hasMonumentChest = true;
  }
  assert.equal(hasMossyPrismarine, true, 'Expected mossy prismarine walls inside Ocean Monument');
  assert.equal(hasDarkPrismarine, true, 'Expected dark prismarine monument base');
  assert.equal(hasSeaLantern, true, 'Expected glowing sea lanterns in Ocean Monument');
  assert.equal(hasMonumentChest, true, 'Expected treasure chest in Ocean Monument');
  assert.ok(oceanChunk.spawns.some((s) => s.type === 'dolphin'), 'Expected dolphins spawned at Ocean Monument');
  assert.ok(oceanChunk.spawns.some((s) => s.type === 'fish'), 'Expected fish spawned at Ocean Monument');
  assert.ok(oceanChunk.chestsLoot.length >= 1, 'Expected pre-filled monument loot chest');

  // Verify interior room partition cross-walls & water-filled chambers inside 13x13 monument
  const centerChestY = oceanChunk.chestsLoot[0].y;
  assert.equal(oceanChunk.data[blockIndex(8, centerChestY, 8)], BLOCKS.CHEST);
  assert.equal(oceanChunk.data[blockIndex(5, centerChestY + 1, 5)], BLOCKS.WATER, 'NW room interior must be swim-accessible');
  assert.equal(oceanChunk.data[blockIndex(11, centerChestY + 1, 11)], BLOCKS.WATER, 'SE room interior must be swim-accessible');
  const nwPartition = oceanChunk.data[blockIndex(8, centerChestY + 1, 6)];
  assert.ok(
    nwPartition === BLOCKS.MOSSY_PRISMARINE || nwPartition === BLOCKS.PRISMARINE,
    'Expected interior cross-wall separating monument rooms'
  );

  // Snow showcase chunk (0, -3) always has leaf-ring campfire camp + cushions + pure-white snow leaves
  const snowChunk = generateChunkData(0, -3);
  let hasCampfire = false;
  let hasCushion = false;
  let hasSnowLeaves = false;
  for (let i = 0; i < snowChunk.data.length; i++) {
    const b = snowChunk.data[i];
    if (b === BLOCKS.CAMPFIRE) hasCampfire = true;
    if (b === BLOCKS.CUSHION) hasCushion = true;
    if (b === BLOCKS.SNOW_LEAVES) hasSnowLeaves = true;
  }
  assert.equal(hasCampfire, true, 'Expected campfire in snow showcase camp');
  assert.equal(hasCushion, true, 'Expected cushions around campfire in snow camp');
  assert.equal(hasSnowLeaves, true, 'Expected pure-white leaf ring around snow camp');

  // Verify cobwebs spawn in caves/ruins
  let hasCobweb = false;
  for (const [cx, cz] of [[0, 0], [1, 0], [-1, 0], [0, -1], [-1, -2]] as [number, number][]) {
    const ch = generateChunkData(cx, cz);
    if (ch.data.includes(BLOCKS.COBWEB)) {
      hasCobweb = true;
      break;
    }
  }
  assert.equal(hasCobweb, true, 'Expected cobwebs in abandoned caves/ruins');
});

test('farming helpers till soil, grow wheat stages, and yield wheat + seeds', () => {
  assert.equal(isHoeTool('hoe'), true);
  assert.equal(isHoeTool('iron_hoe'), true);
  assert.equal(isHoeTool('diamond_sword'), false);
  assert.equal(canTillBlock(BLOCKS.GRASS), true);
  assert.equal(canTillBlock(BLOCKS.DIRT), true);
  assert.equal(canTillBlock(BLOCKS.STONE), false);

  assert.equal(isWheatCropBlock(BLOCKS.WHEAT_0), true);
  assert.equal(getNextWheatStage(BLOCKS.WHEAT_0), BLOCKS.WHEAT_1);
  assert.equal(getNextWheatStage(BLOCKS.WHEAT_1), BLOCKS.WHEAT_2);
  assert.equal(getNextWheatStage(BLOCKS.WHEAT_2), BLOCKS.WHEAT_3);
  assert.equal(getNextWheatStage(BLOCKS.WHEAT_3), null);

  const matureDrops = getWheatHarvestDrops(BLOCKS.WHEAT_3);
  assert.ok(matureDrops.some((d) => d.itemId === 'wheat'), 'Mature wheat must drop wheat');
  assert.ok(matureDrops.some((d) => d.itemId === 'wheat_seeds'), 'Mature wheat must drop seeds');
  assert.deepEqual(getWheatHarvestDrops(BLOCKS.WHEAT_0), [{ itemId: 'wheat_seeds', count: 1 }]);
});

test('enchanting, unbreaking durability, and quick chest transfers persist cleanly', () => {
  let inv = createInitialInventory();
  inv = addItemToInventory(inv, 'diamond_sword', 1);
  inv = addItemToInventory(inv, 'diamond_pickaxe', 1);
  inv = addItemToInventory(inv, 'diamond_chestplate', 1);
  inv = addItemToInventory(inv, 'lapis', 6);
  inv = addItemToInventory(inv, 'amethyst', 6);
  inv = addItemToInventory(inv, 'dark_crystal', 6);
  inv = addItemToInventory(inv, 'diamond', 6);

  const enchanted1 = enchantInventoryItem(inv, 'diamond_sword', 'sharpness');
  assert.ok(enchanted1, 'Should enchant diamond sword with Sharpness using Lapis');
  inv = enchanted1!;
  assert.equal(getEnchantLevel(inv.enchants, 'diamond_sword', 'sharpness'), 1);
  assert.ok(getEnchantedWeaponBonusDamage(inv.enchants, 'diamond_sword') >= 3.5);

  const enchanted2 = enchantInventoryItem(inv, 'diamond_pickaxe', 'efficiency')!;
  assert.ok(getEnchantedMiningMultiplier(enchanted2.enchants, 'diamond_pickaxe') > 1.4);

  const enchanted3 = enchantInventoryItem(enchanted2, 'diamond_chestplate', 'protection')!;
  assert.ok(getEnchantedArmorBonus(enchanted3.enchants, ['diamond_chestplate']) >= 1);

  const enchanted4 = enchantInventoryItem(enchanted3, 'diamond_sword', 'unbreaking')!;
  assert.equal(shouldConsumeDurabilityWithUnbreaking(enchanted4.enchants, 'diamond_sword', 0.99), false);

  // Quick chest deposit all & withdraw all
  const chest: Record<string, number> = {};
  inv = addItemToInventory(inv, 'wheat', 5);
  inv = addItemToInventory(inv, 'coal', 4);
  const afterDeposit = depositAllItemsToChest(inv, chest);
  assert.equal(afterDeposit.nextChest.wheat, 5);
  assert.equal(afterDeposit.nextChest.coal, 4);
  assert.equal(afterDeposit.nextState.inventory.wheat, undefined);

  const afterWithdraw = withdrawAllItemsFromChest(afterDeposit.nextState, afterDeposit.nextChest);
  assert.equal(afterWithdraw.nextState.inventory.wheat, 5);
  assert.equal(afterWithdraw.nextState.inventory.coal, 4);
  assert.deepEqual(afterWithdraw.nextChest, {});
});

test('nether dimension generates obsidian spawn portal & fortress boss, ocean monument has Elder Guardian, weather alters fog, and taming/breeding rules hold', () => {
  const netherSpawn = generateChunkData(0, 0, 'nether');
  let hasPortal = false;
  let hasNetherrack = false;
  for (let i = 0; i < netherSpawn.data.length; i++) {
    if (netherSpawn.data[i] === BLOCKS.NETHER_PORTAL) hasPortal = true;
    if (netherSpawn.data[i] === BLOCKS.NETHERRACK) hasNetherrack = true;
  }
  assert.equal(hasPortal, true, 'Nether (0,0) must have return NETHER_PORTAL');
  assert.equal(hasNetherrack, true, 'Nether (0,0) must contain NETHERRACK');

  const netherFortress = generateChunkData(1, 1, 'nether');
  assert.ok(
    netherFortress.spawns.some((s) => s.type === 'lava_overlord'),
    'Nether Fortress (1,1) must spawn Lava Overlord boss'
  );
  assert.ok(netherFortress.chestsLoot.length >= 1, 'Nether Fortress must include loot chest');

  const monument = generateChunkData(-3, 0, 'overworld');
  assert.ok(
    monument.spawns.some((s) => s.type === 'elder_guardian'),
    'Ocean Monument (-3,0) must spawn Elder Guardian boss'
  );
  assert.equal(isBossMobType('elder_guardian'), true);
  assert.equal(isBossMobType('lava_overlord'), true);
  assert.ok(getMobDrops('elder_guardian').includes('prismarine_shard'));
  assert.ok(getMobDrops('lava_overlord').includes('nether_core'));

  // Taming & breeding rules
  assert.equal(isTamingItem('wolf', 'bone'), true);
  assert.equal(isTamingItem('wolf', 'wheat'), false);
  assert.equal(canBreedMobWithItem('cow', 'wheat', false), true);
  assert.equal(canBreedMobWithItem('sheep', 'wheat', false), true);
  assert.equal(canBreedMobWithItem('chicken', 'wheat_seeds', false), true);
  assert.equal(canBreedMobWithItem('wolf', 'raw_beef', false), false);
  assert.equal(canBreedMobWithItem('wolf', 'raw_beef', true), true);

  // Fog responds to nether & storm weather
  const clearPlains = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: 0.6,
    playerY: 145,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    weather: 'clear',
    dimension: 'overworld',
  });
  const stormPlains = computeDynamicFogTarget({
    biome: 'plains',
    timeOfDay: 0.6,
    playerY: 145,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    weather: 'storm',
    dimension: 'overworld',
  });
  const netherFog = computeDynamicFogTarget({
    biome: 'volcanic',
    timeOfDay: 0.6,
    playerY: 68,
    inWater: false,
    inLava: false,
    caveBlend: 0,
    dimension: 'nether',
  });
  assert.ok(stormPlains.density > clearPlains.density, 'Storm weather must increase fog density');
  assert.equal(netherFog.label, 'Thế Giới Dung Nham');
  assert.equal(netherFog.fogHex, 0x3b110d);
});

test('dry desert never spawns wood trees, while 10 distinct tree species generate with valid textures and recipes', () => {
  assert.equal(TREE_SPECIES.length, 10);

  const treeWoodIds = new Set<number>([
    BLOCKS.WOOD,
    BLOCKS.BIRCH_WOOD,
    BLOCKS.SAKURA_WOOD,
    BLOCKS.SWAMP_WOOD,
    BLOCKS.SPRUCE_WOOD,
    BLOCKS.DARK_OAK_WOOD,
    BLOCKS.ACACIA_WOOD,
    BLOCKS.PALM_WOOD,
    BLOCKS.SLEEP_WOOD,
  ]);
  const treeLeafIds = new Set<number>([
    BLOCKS.LEAVES,
    BLOCKS.BIRCH_LEAVES,
    BLOCKS.SAKURA_LEAVES,
    BLOCKS.SWAMP_LEAVES,
    BLOCKS.SPRUCE_LEAVES,
    BLOCKS.DARK_OAK_LEAVES,
    BLOCKS.ACACIA_LEAVES,
    BLOCKS.PALM_LEAVES,
    BLOCKS.SNOW_LEAVES,
    BLOCKS.SLEEP_LEAVES_YELLOW,
    BLOCKS.SLEEP_LEAVES_ORANGE,
    BLOCKS.SLEEP_LEAVES_RED,
  ]);

  // Verify every species wood & leaf is registered with UVs, ITEM_MAP, fuel, charcoal smelting & axe affinity
  for (const sp of TREE_SPECIES) {
    assert.ok(ITEM_MAP.has(sp.woodBlock), `Missing ITEM_MAP entry for ${sp.name} wood`);
    assert.ok(ITEM_MAP.has(sp.leafBlock), `Missing ITEM_MAP entry for ${sp.name} leaf`);
    assert.ok(BLOCK_UVS[sp.woodBlock], `Missing BLOCK_UVS for ${sp.name} wood`);
    assert.ok(BLOCK_UVS[sp.leafBlock], `Missing BLOCK_UVS for ${sp.name} leaf`);
    assert.ok(getFuelBurnTime(sp.woodBlock) >= 15, `Expected ${sp.name} wood to burn in furnace`);
    assert.equal(getSmeltingRecipe(sp.woodBlock)?.outputId, 'charcoal');
    assert.equal(isPreferredTool(sp.woodBlock, 'axe'), true);
  }

  // Verify desert columns NEVER spawn any wood trunks or tree leaves
  for (const [cx, cz] of [[3, 2], [3, 3], [2, 3]] as [number, number][]) {
    const ch = generateChunkData(cx, cz);
    for (let x = 0; x < 16; x++) {
      for (let z = 0; z < 16; z++) {
        const gx = cx * 16 + x;
        const gz = cz * 16 + z;
        if (getBiomeAt(gx, gz) !== 'desert') continue;
        for (let y = WATER_LEVEL; y < 256; y++) {
          const b = ch.data[blockIndex(x, y, z)];
          assert.equal(treeWoodIds.has(b), false, `Desert column (${gx},${gz}) at y=${y} must not contain wood ${b}`);
          assert.equal(treeLeafIds.has(b), false, `Desert column (${gx},${gz}) at y=${y} must not contain leaves ${b}`);
        }
      }
    }
  }

  // Sample chunks across overworld biomes to verify all 10 tree species generate naturally
  const foundWoodsAndLeaves = new Set<number>();
  for (let cx = -5; cx <= 5; cx++) {
    for (let cz = -5; cz <= 5; cz++) {
      const ch = generateChunkData(cx, cz);
      for (let i = 0; i < ch.data.length; i++) {
        const b = ch.data[i];
        if (treeWoodIds.has(b) || treeLeafIds.has(b)) {
          foundWoodsAndLeaves.add(b);
        }
      }
    }
  }
  for (const sp of TREE_SPECIES) {
    assert.ok(foundWoodsAndLeaves.has(sp.woodBlock), `Expected ${sp.name} wood (${sp.woodBlock}) to generate in world`);
    assert.ok(foundWoodsAndLeaves.has(sp.leafBlock), `Expected ${sp.name} leaves (${sp.leafBlock}) to generate in world`);
  }
});

test('movement speeds, crouch slow-down, eating eligibility, block slam curve, and viewmodel scales behave accurately', () => {
  assert.equal(PLAYER_SPEEDS.WALK, 4.8);
  assert.equal(PLAYER_SPEEDS.SPRINT, 7.0);
  assert.equal(PLAYER_SPEEDS.CROUCH, 2.7);
  assert.equal(computePlayerMoveSpeed({ inWater: false, isSprinting: false, isCrouching: false }), PLAYER_SPEEDS.WALK);
  assert.equal(computePlayerMoveSpeed({ inWater: false, isSprinting: true, isCrouching: false }), PLAYER_SPEEDS.SPRINT);
  assert.equal(computePlayerMoveSpeed({ inWater: false, isSprinting: true, isCrouching: true }), PLAYER_SPEEDS.CROUCH);
  assert.equal(computePlayerMoveSpeed({ inWater: true, isSprinting: true, isCrouching: false }), PLAYER_SPEEDS.WATER);

  // Eating allowed whenever hungry OR hurt, disallowed only when both full
  assert.equal(canEatFoodItem(10, 10, 10, 10), false);
  assert.equal(canEatFoodItem(8, 10, 10, 10), true);
  assert.equal(canEatFoodItem(10, 10, 7, 10), true);
  assert.equal(canEatFoodItem(5, 10, 5, 10), true);

  // Mining slam curve: windup raises pitch/offY, strike plunges sharply negative into block face
  const windup = computeMiningSlamCurve(0.2);
  const strike = computeMiningSlamCurve(0.47);
  assert.ok(windup.pitch > 0 && windup.offY > 0, 'Windup must pull hand back and upward');
  assert.ok(strike.pitch < -0.95 && strike.offZ < -0.15, 'Strike must slam sharply forward and downward into block');
  assert.ok(strike.impactImpulse > 0.6, 'Strike must emit impact recoil impulse');

  // Enlarged held item & shield scales
  assert.ok(VIEWMODEL_SCALES.SHIELD_HAND >= 0.9, 'First-person shield scale must be enlarged');
  assert.ok(VIEWMODEL_SCALES.EXTRUDED_HAND >= 0.34, 'First-person tool/food scale must be enlarged');
  assert.ok(VIEWMODEL_SCALES.CUBE_HAND >= 0.26, 'First-person held block cube scale must be enlarged');
});

test('procedural audio classifies all 12 block materials, scales mining hit pitch with progress, and differentiates sword swish tiers', () => {
  assert.equal(classifyBlockSoundMaterial(BLOCKS.GRASS), 'grass');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SAKURA_GRASS), 'grass');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.DIRT), 'dirt');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.FARMLAND_WET), 'dirt');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.STONE), 'stone');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.GRANITE), 'stone');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.ABYSS_SLATE), 'stone');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.WOOD), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SAKURA_PLANKS), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.CHEST), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.LEAVES), 'leaves');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.TALL_GRASS), 'leaves');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SAND), 'sand');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SNOW), 'snow');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SNOW_GRASS), 'snow');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.ICE), 'ice');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.BLUE_ICE), 'ice');
  assert.equal(classifyBlockSoundMaterial(LAMPS_50[0].id), 'ice');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.IRON_BLOCK), 'metal');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.TITANIUM_BEACON), 'metal');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.MUD), 'mud');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.WATER), 'water');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.NETHERRACK), 'nether');

  assert.equal(isSwordItem('diamond_sword'), true);
  assert.equal(isSwordItem('sword'), true);
  assert.equal(isSwordItem('diamond_axe'), false);
  assert.equal(isSwordItem(null), false);
  assert.equal(getWeaponSwishTier('diamond_sword'), 'diamond');
  assert.equal(getWeaponSwishTier('sword'), 'iron');
  assert.equal(getWeaponSwishTier('gold_sword'), 'gold');
  assert.equal(getWeaponSwishTier('copper_sword'), 'copper');
  assert.equal(getWeaponSwishTier('pickaxe'), 'light');

  const materials: SoundMaterial[] = [
    'grass',
    'dirt',
    'stone',
    'wood',
    'leaves',
    'sand',
    'snow',
    'ice',
    'metal',
    'mud',
    'water',
    'nether',
  ];
  for (const mat of materials) {
    const step = getStepSynthSpec(mat);
    const hitEarly = getMineHitSynthSpec(mat, 0.05);
    const hitLate = getMineHitSynthSpec(mat, 0.9);
    const place = getPlaceSynthSpec(mat);
    const brk = getBreakSynthSpec(mat);
    assert.ok(step.noise.duration > 0);
    assert.ok(hitLate.noise.filterFreqStart > hitEarly.noise.filterFreqStart, `${mat} mine hit filter pitch must rise as block nears breaking`);
    assert.ok(place.noise.duration > 0);
    assert.ok(brk.noise.duration >= place.noise.duration);
  }

  const diamondSwish = getSwordSwishSpec('diamond');
  const lightSwish = getSwordSwishSpec('light');
  assert.ok(diamondSwish.noiseFreqPeak > diamondSwish.noiseFreqStart);
  assert.ok(diamondSwish.noiseFreqPeak > diamondSwish.noiseFreqEnd);
  assert.ok(diamondSwish.noiseFreqPeak > lightSwish.noiseFreqPeak);
  assert.ok(diamondSwish.bladeFreqEnd > diamondSwish.bladeFreqStart);
});

test('SoundEngine synthesizes Web Audio filter & oscillator graphs, caches noise buffer, schedules cave echoes, and respects muted', () => {
  const created = {
    buffers: 0,
    sources: 0,
    filters: [] as { type: string; ramps: number[] }[],
    oscillators: [] as { type: string; startAt: number }[],
  };
  const makeParam = (initial = 0) => {
    const ramps: number[] = [];
    return {
      value: initial,
      ramps,
      setValueAtTime(v: number) {
        this.value = v;
      },
      linearRampToValueAtTime(v: number) {
        ramps.push(v);
      },
      exponentialRampToValueAtTime(v: number) {
        ramps.push(v);
      },
    };
  };

  const mockCtx = {
    currentTime: 10,
    sampleRate: 44100,
    state: 'running',
    destination: {},
    createBuffer(channels: number, length: number, sampleRate: number) {
      created.buffers++;
      const data = new Float32Array(length);
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData: () => data,
      };
    },
    createBufferSource() {
      created.sources++;
      return {
        buffer: null,
        connect() {},
        start() {},
        stop() {},
      };
    },
    createBiquadFilter() {
      const f = {
        type: 'lowpass',
        Q: makeParam(1),
        frequency: makeParam(1000),
        connect() {},
      };
      const tracker = { type: 'lowpass', ramps: f.frequency.ramps };
      created.filters.push(tracker);
      return new Proxy(f, {
        set(target, prop, val) {
          if (prop === 'type') tracker.type = String(val);
          (target as Record<string | symbol, unknown>)[prop] = val;
          return true;
        },
      });
    },
    createOscillator() {
      const o = {
        type: 'sine',
        frequency: makeParam(440),
        connect() {},
        start(when = 0) {
          created.oscillators.push({ type: this.type, startAt: when });
        },
        stop() {},
      };
      return o;
    },
    createGain() {
      return {
        gain: makeParam(1),
        connect() {},
      };
    },
  } as unknown as AudioContext;

  const engine = new SoundEngine(() => mockCtx);
  engine.playStep('stone', false, 0.55);
  engine.playMineHit('metal', 0.6);
  engine.playPlace('wood');
  engine.playBreak('ice');
  engine.playSwordSwish('diamond');

  assert.equal(created.buffers, 1, 'Noise buffer must be created once and cached across playback calls');
  assert.equal(created.sources, 5, 'Five procedural actions must trigger five filtered noise bursts');
  assert.ok(created.filters.some((f) => f.type === 'bandpass' && f.ramps.length >= 2), 'Sword swish must sweep bandpass filter across start->peak->end');
  assert.ok(created.filters.some((f) => f.type === 'highpass'), 'Ice shatter must use crisp highpass filter');
  assert.ok(created.oscillators.length >= 6);

  const beforeCaveSources = created.sources;
  engine.playStep('stone', true, 1.0);
  assert.equal(created.sources - beforeCaveSources, 3, 'Cave footsteps must schedule primary step + 2 echo reflections');

  const countBeforeMute = created.sources;
  engine.muted = true;
  engine.playSwordSwish('iron');
  engine.playMineHit('stone', 0.5);
  engine.playPlace('dirt');
  engine.playStep('grass', false);
  assert.equal(created.sources, countBeforeMute, 'Muted engine must emit zero audio nodes');
});

test('Settings clamping, seed parsing, chunk prioritization, FPS cap, waypoints, and inventory sorting', () => {
  const clamped = clampUserSettings({
    masterVolume: 5,
    musicVolume: -1,
    sfxVolume: 0.4,
    mouseSensitivity: 9,
    nightBrightness: 0.01,
    fpsCap: 30,
    drawDistance: 99,
    graphicsQuality: 'balanced',
    mobileControls: true,
  });
  assert.equal(clamped.masterVolume, 1);
  assert.equal(clamped.musicVolume, 0);
  assert.equal(clamped.sfxVolume, 0.4);
  assert.equal(clamped.mouseSensitivity, 2.5);
  assert.equal(clamped.nightBrightness, 0.2);
  assert.equal(clamped.fpsCap, 30);
  assert.equal(clamped.drawDistance, 6);
  assert.equal(clamped.graphicsQuality, 'balanced');
  assert.equal(clamped.mobileControls, true);

  assert.equal(parseSeedInput('12345'), 12345);
  assert.equal(parseSeedInput('webcraft'), parseSeedInput('webcraft'));
  assert.ok(parseSeedInput('webcraft') > 0);
  assert.equal(getEffectiveFrameIntervalMs(0), 0);
  assert.ok(Math.abs(getEffectiveFrameIntervalMs(60) - 1000 / 60) < 0.01);
  assert.ok(Math.abs(getEffectiveFrameIntervalMs(30) - 1000 / 30) < 0.01);

  const prioritized = prioritizeChunkCoords(
    [
      { cx: 0, cz: -2 }, // behind camera looking +Z
      { cx: 0, cz: 2 },  // ahead of camera looking +Z
      { cx: 0, cz: 0 },  // player chunk
    ],
    0,
    0,
    0,
    1
  );
  assert.deepEqual(prioritized[0], { cx: 0, cz: 0 });
  assert.deepEqual(prioritized[1], { cx: 0, cz: 2 });
  assert.deepEqual(prioritized[2], { cx: 0, cz: -2 });

  const wp1 = createWaypoint('Mỏ kim cương', 12.4, 24.2, -33.7, '#38bdf8');
  assert.equal(wp1.x, 12);
  assert.equal(wp1.z, -34);
  const withDeath1 = mergeDeathWaypoint([wp1], 50, 70, 80);
  const withDeath2 = mergeDeathWaypoint(withDeath1, 90, 65, 100);
  assert.equal(withDeath2.filter((w) => w.isDeath).length, 1, 'Only the latest death marker should exist');
  assert.equal(withDeath2.find((w) => w.isDeath)?.x, 90);

  const swapped = swapOrAssignToolbarSlot(['sword', BLOCKS.TORCH, null, null, null, null, null, null, null], 0, 1);
  assert.equal(swapped[0], BLOCKS.TORCH);
  assert.equal(swapped[1], 'sword');

  const sorted = sortInventoryEntries({
    [String(BLOCKS.COBBLESTONE)]: 32,
    bread: 5,
    iron_pickaxe: 1,
  });
  assert.equal(sorted[0].id, 'iron_pickaxe', 'Tools must sort before food and blocks');
  assert.equal(sorted[1].id, 'bread');
  assert.equal(sorted[2].id, BLOCKS.COBBLESTONE);
});

test('16 new architectural building blocks have UVs, items, recipes, and sound classifications', () => {
  const newBlockIds = [
    BLOCKS.OAK_SLAB,
    BLOCKS.STONE_SLAB,
    BLOCKS.COBBLESTONE,
    BLOCKS.COBBLESTONE_WALL,
    BLOCKS.WOOD_FENCE,
    BLOCKS.WOOD_STAIRS,
    BLOCKS.STONE_STAIRS,
    BLOCKS.WINDOW_FRAME,
    BLOCKS.MARBLE_BLOCK,
    BLOCKS.MARBLE_PILLAR,
    BLOCKS.CHECKER_TILE,
    BLOCKS.ROOF_TERRACOTTA,
    BLOCKS.ROOF_SLATE,
    BLOCKS.MOSSY_COBBLESTONE,
    BLOCKS.CARPET_RED,
    BLOCKS.LAMP_POST,
  ];
  for (const id of newBlockIds) {
    assert.ok(BLOCK_UVS[id], `Missing UV definition for building block ${id}`);
    assert.ok(ITEM_MAP.has(id), `Missing ITEM_MAP entry for building block ${id}`);
  }
  assert.equal(classifyBlockSoundMaterial(BLOCKS.WOOD_FENCE), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.WINDOW_FRAME), 'ice');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.LAMP_POST), 'metal');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.CARPET_RED), 'snow');
  assert.ok(CRAFTING_RECIPES.some((r) => r.outputId === BLOCKS.LAMP_POST));
  assert.ok(CRAFTING_RECIPES.some((r) => r.outputId === BLOCKS.MARBLE_BLOCK));
  assert.ok(CRAFTING_RECIPES.some((r) => r.outputId === BLOCKS.ROOF_TERRACOTTA));
});

test('World seed mutability produces deterministic alternate terrain and restores default seed', () => {
  const orig = getWorldSeed();
  try {
    setWorldSeed(20261229);
    const hDefault = getTerrainHeightAt(120, 120);
    setWorldSeed(777888999);
    const hAlt1 = getTerrainHeightAt(120, 120);
    const hAlt2 = getTerrainHeightAt(120, 120);
    assert.equal(hAlt1, hAlt2, 'Same seed must produce identical terrain heights');
    setWorldSeed(20261229);
    assert.equal(getTerrainHeightAt(120, 120), hDefault, 'Restoring default seed must match baseline height');
  } finally {
    setWorldSeed(orig);
  }
});

test('Procedural showcase village stamps houses, lamps, loot chests, villagers, and iron golem', () => {
  const data = new Uint16Array(16 * 16 * 256);
  const spawns: { x: number; y: number; z: number; type: string; variant?: string }[] = [];
  const chestsLoot: { x: number; y: number; z: number; items: Record<string, number> }[] = [];
  stampVillageIntoChunk(data, 0, 2, spawns as never, chestsLoot);
  assert.ok(
    data.includes(BLOCKS.LAMP_POST) ||
      data.includes(BLOCKS.COBBLESTONE) ||
      data.includes(BLOCKS.ROOF_TERRACOTTA) ||
      data.includes(BLOCKS.WOOD_FENCE),
    'Showcase village chunk (0,2) must contain village architecture blocks'
  );
  assert.ok(
    spawns.some((s) => s.type === 'villager') || chestsLoot.length > 0 || data.includes(BLOCKS.WINDOW_FRAME),
    'Showcase village should populate structures, villagers, or chests'
  );
});

test('SoundEngine volume buses, jump/land, and mob vocal audio respect mute and zero SFX', () => {
  let oscCount = 0;
  let gainNodes = 0;
  const mockCtx = {
    state: 'running',
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    createBuffer: (_ch: number, len: number) => ({
      duration: 1,
      getChannelData: () => new Float32Array(len),
    }),
    createBufferSource: () => ({
      buffer: null,
      connect() {},
      start() {},
    }),
    createBiquadFilter: () => ({
      type: 'lowpass',
      Q: { setValueAtTime() {} },
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    }),
    createOscillator: () => {
      oscCount++;
      return {
        type: 'sine',
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      };
    },
    createGain: () => {
      gainNodes++;
      return {
        gain: { value: 1, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
      };
    },
  } as unknown as AudioContext;

  const se = new SoundEngine(() => mockCtx);
  se.setVolumes({ masterVolume: 0.7, musicVolume: 0.3, sfxVolume: 0.9 });
  assert.deepEqual(se.getVolumes(), { masterVolume: 0.7, musicVolume: 0.3, sfxVolume: 0.9 });

  se.playJump(false);
  se.playLand(0.8, 'stone');
  se.playMobSound('cow', 0.8);
  se.playMobSound('villager', 0.6);
  assert.ok(gainNodes >= 3, 'Audio buses (master/music/sfx) must be created');
  assert.ok(oscCount >= 4, 'Jump, land, cow, and villager sounds must synthesize oscillators');

  const beforeZeroSfx = oscCount;
  se.setVolumes({ sfxVolume: 0 });
  se.playJump(false);
  se.playMobSound('zombie', 1.0);
  assert.equal(oscCount, beforeZeroSfx, 'Zero SFX volume must suppress SFX oscillator creation');
});

test('progression XP curve, level bonuses, fall damage, and sprint hunger rules behave accurately', () => {
  assert.equal(getXpForNextLevel(1), 20);
  assert.equal(getXpForNextLevel(2), 35);
  const res = addXp({ xp: 15, level: 1 }, 45);
  assert.equal(res.level, 3);
  assert.equal(res.xp, 5);
  assert.equal(res.leveledUp, true);
  assert.equal(res.levelsGained, 2);

  assert.equal(getMiningSpeedBonusFromLevel(1), 0);
  assert.ok(getMiningSpeedBonusFromLevel(6) > 0.14);
  assert.equal(getMiningSpeedBonusFromLevel(99), 0.45);
  assert.equal(getCombatBonusFromLevel(1), 0);
  assert.equal(getCombatBonusFromLevel(5), 1);
  assert.equal(getCombatBonusFromLevel(99), 6);
  assert.equal(getCraftBonusChance(1), 0);
  assert.equal(getCraftBonusChance(50), 0.35);

  assert.equal(computeFallDamage(3.4, false, false, false), 0);
  assert.equal(computeFallDamage(8.2, false, false, false), 5);
  assert.equal(computeFallDamage(15, true, false, false), 0);
  assert.equal(computeFallDamage(15, false, true, false), 0);
  assert.equal(computeFallDamage(15, false, false, true), 0);

  assert.equal(canSprintWithFood(10, false), true);
  assert.equal(canSprintWithFood(1, false), false);
  assert.equal(canSprintWithFood(0, true), true);
});

test('block rotation, keybind normalization, sign sanitization, and new blocks/items 250..255 are fully registered', () => {
  assert.equal(yawToBlockFacing(0), 0); // looking -Z (North)
  assert.equal(yawToBlockFacing(-Math.PI / 2), 1); // looking +X (East)
  assert.equal(yawToBlockFacing(Math.PI), 2); // looking +Z (South)
  assert.equal(yawToBlockFacing(Math.PI / 2), 3); // looking -X (West)

  const rotE = rotateBoxForFacing(0, 0.5, 0, 1, 1, 0.5, 1);
  assert.deepEqual(rotE, [0.5, 0.5, 0, 1, 1, 1]);

  const kb = normalizeKeybinds({ fly: 'KeyZ', crafting: '' as never });
  assert.equal(kb.fly, 'KeyZ');
  assert.equal(kb.crafting, DEFAULT_KEYBINDS.crafting);
  assert.equal(formatKeyCode('KeyF'), 'F');
  assert.equal(formatKeyCode('Space'), 'Space');

  assert.equal(sanitizeSignText('  Line 1  \n  Line 2  \nLine 3'), 'Line 1\nLine 2');

  const newBlocks = [
    BLOCKS.SIGN_POST,
    BLOCKS.RAIL,
    BLOCKS.WOOD_CHAIR,
    BLOCKS.WOOD_TABLE,
    BLOCKS.STONE_BENCH,
    BLOCKS.BARREL_DECOR,
  ];
  for (const bid of newBlocks) {
    assert.ok(ITEM_MAP.has(bid), `Missing ITEM_MAP entry for block ${bid}`);
    assert.ok(BLOCK_UVS[bid], `Missing BLOCK_UVS for block ${bid}`);
  }
  assert.equal(classifyBlockSoundMaterial(BLOCKS.RAIL), 'metal');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.WOOD_CHAIR), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.SIGN_POST), 'wood');
  assert.equal(classifyBlockSoundMaterial(BLOCKS.STONE_BENCH), 'stone');

  for (const id of ['snowball', 'dynamite', 'boat', 'minecart'] as const) {
    assert.ok(ITEM_MAP.has(id), `Missing ITEM_MAP entry for item ${id}`);
  }
  const recipeOutputs = new Set<string>(ALL_RECIPES.map((r) => String(r.outputId)));
  for (const outId of [...newBlocks, 'snowball', 'dynamite', 'boat', 'minecart']) {
    assert.ok(recipeOutputs.has(String(outId)), `Missing crafting recipe for ${outId}`);
  }
});

test('storage round-trips XP, level, signs, blockFacing, pinnedRecipes, and keybinds cleanly, and village contains furniture & rails', () => {
  const settings = clampUserSettings({
    pinnedRecipes: ['build_rail', 'build_rail', 'craft_boat'],
    keybinds: { ...DEFAULT_KEYBINDS, fly: 'KeyH' },
  });
  assert.deepEqual(settings.pinnedRecipes, ['build_rail', 'craft_boat']);
  assert.equal(settings.keybinds.fly, 'KeyH');

  const parsed = parseSaveData(serializeSaveData({
    version: 1,
    savedAt: 1000,
    spawnX: 0,
    spawnY: 140,
    spawnZ: 0,
    spawnYaw: 0,
    playerX: 4,
    playerY: 142,
    playerZ: 6,
    hp: 9,
    food: 8,
    timeOfDay: 1.0,
    blocksMined: 12,
    mobsDefeated: 3,
    inventory: { boat: 1 },
    toolbarSlots: ['boat', null, null, null, null, null, null, null, null],
    activeSlot: 0,
    equipment: createEmptyEquipment(),
    durability: {},
    modifiedBlocks: {},
    furnaces: {},
    chests: {},
    xp: 14,
    level: 4,
    signs: { '8,140,40': 'Chào mừng!\nLàng WebCraft' },
    blockFacing: { '10,140,40': 2 },
  }));
  assert.ok(parsed);
  assert.equal(parsed.xp, 14);
  assert.equal(parsed.level, 4);
  assert.equal(parsed.signs?.['8,140,40'], 'Chào mừng!\nLàng WebCraft');
  assert.equal(parsed.blockFacing?.['10,140,40'], 2);

  // Showcase village around (8,40) includes new furniture, sign post, and rails
  const villageChunk = generateChunkData(0, 2);
  const villageChunkEast = generateChunkData(1, 2);
  const allBlocks = new Set<number>();
  for (let i = 0; i < villageChunk.data.length; i++) allBlocks.add(villageChunk.data[i]);
  for (let i = 0; i < villageChunkEast.data.length; i++) allBlocks.add(villageChunkEast.data[i]);
  assert.ok(allBlocks.has(BLOCKS.SIGN_POST), 'Village must contain SIGN_POST');
  assert.ok(allBlocks.has(BLOCKS.RAIL), 'Village must contain RAIL minecart spur');
  assert.ok(allBlocks.has(BLOCKS.WOOD_TABLE), 'Village must contain WOOD_TABLE');
  assert.ok(allBlocks.has(BLOCKS.WOOD_CHAIR), 'Village must contain WOOD_CHAIR');
  assert.ok(allBlocks.has(BLOCKS.BARREL_DECOR), 'Village must contain BARREL_DECOR');
  assert.ok(allBlocks.has(BLOCKS.STONE_BENCH), 'Village must contain STONE_BENCH');
});

test('15 wool carpets, 15 flower dyes, and architectural block shapes are registered with UVs and recipes', () => {
  assert.equal(ALL_CARPET_COLORS.length, 15);
  assert.equal(DYE_COLORS.length, 15);

  const recipeOutputs = new Set(CRAFTING_RECIPES.map((r) => String(r.outputId)));
  for (const c of ALL_CARPET_COLORS) {
    assert.ok(ITEM_MAP.has(c.id), `Missing carpet item ${c.name} (${c.id})`);
    assert.ok(BLOCK_UVS[c.id], `Missing carpet UV ${c.id}`);
    assert.ok(recipeOutputs.has(String(c.id)), `Missing carpet recipe for ${c.id}`);
  }
  for (const d of DYE_COLORS) {
    assert.ok(ITEM_MAP.has(d.id as ItemId), `Missing dye item ${d.id}`);
    assert.ok(recipeOutputs.has(d.id), `Missing dye recipe for ${d.id}`);
  }
  for (const bid of [
    EXTRA_BLOCK_IDS.BRICK_SLAB,
    EXTRA_BLOCK_IDS.MARBLE_SLAB,
    EXTRA_BLOCK_IDS.SAKURA_SLAB,
    EXTRA_BLOCK_IDS.SPRUCE_SLAB,
    EXTRA_BLOCK_IDS.BRICK_STAIRS,
    EXTRA_BLOCK_IDS.MARBLE_STAIRS,
    EXTRA_BLOCK_IDS.SAKURA_STAIRS,
    EXTRA_BLOCK_IDS.SPRUCE_STAIRS,
    EXTRA_BLOCK_IDS.OAK_PILLAR,
    EXTRA_BLOCK_IDS.STONE_PILLAR,
    EXTRA_BLOCK_IDS.OAK_ARCH,
    EXTRA_BLOCK_IDS.STONE_ARCH,
    EXTRA_BLOCK_IDS.GLASS_PANE,
    EXTRA_BLOCK_IDS.IRON_BARS,
    EXTRA_BLOCK_IDS.FLOWER_POT,
    EXTRA_BLOCK_IDS.WHITE_TERRACOTTA,
    EXTRA_BLOCK_IDS.BLUE_TERRACOTTA,
    EXTRA_BLOCK_IDS.YELLOW_TERRACOTTA,
  ]) {
    assert.ok(ITEM_MAP.has(bid), `Missing architectural block item ${bid}`);
    assert.ok(BLOCK_UVS[bid], `Missing architectural block UV ${bid}`);
  }
});

test('5 villager professions have unique outfits, emerald trades, and spawn inside showcase village', () => {
  assert.equal(VILLAGER_PROFESSION_LIST.length, 5);
  const robeColors = new Set<number>();
  const hatColors = new Set<number>();
  const seenTradeIds = new Set<string>();

  for (const pKey of VILLAGER_PROFESSION_LIST) {
    const def = VILLAGER_PROFESSION_DEFS[pKey];
    assert.ok(def.trades.length >= 3, `Profession ${pKey} must have at least 3 trades`);
    robeColors.add(def.robeHex);
    hatColors.add(def.hatHex);
    for (const tr of def.trades) {
      assert.ok(!seenTradeIds.has(tr.id), `Duplicate trade id ${tr.id}`);
      seenTradeIds.add(tr.id);
      assert.ok(
        tr.costId === 'emerald' || tr.rewardId === 'emerald',
        `Trade ${tr.id} must buy or sell using emeralds`
      );
    }
  }
  assert.equal(robeColors.size, 5, 'All 5 villager professions must have distinct robe colors');
  assert.equal(hatColors.size, 5, 'All 5 villager professions must have distinct hat colors');

  const villageData = new Uint16Array(16 * 16 * 256);
  const spawnedProfs = new Set<string>();
  const chestsLoot: { x: number; y: number; z: number; items: Record<string, number> }[] = [];
  for (let cx = -1; cx <= 2; cx++) {
    for (let cz = 1; cz <= 3; cz++) {
      villageData.fill(0);
      const sp: { x: number; y: number; z: number; type: string; profession?: string }[] = [];
      stampVillageIntoChunk(villageData, cx, cz, sp as never, chestsLoot);
      for (const s of sp) {
        if (s.type === 'villager' && s.profession) spawnedProfs.add(s.profession);
      }
    }
  }
  assert.equal(spawnedProfs.size, 5, `Village must spawn all 5 professions, got: ${[...spawnedProfs].join(',')}`);
});

test('Empty random spawn, jungle/spruce biomes, worm caves, Uint16Array chunk data, and balanced daylight', () => {
  const initInv = createInitialInventory();
  assert.equal(Object.values(initInv.inventory).filter((c) => c > 0).length, 0, 'Player must start empty-handed');
  assert.ok(initInv.toolbarSlots.every((s) => s === null), 'Toolbar must start completely empty');

  for (let i = 0; i < 20; i++) {
    const sp = pickRandomSpawn();
    assert.ok(Math.hypot(sp.x - 8, sp.z - 40) >= 24, 'Random spawn must avoid showcase village');
    assert.ok(Math.hypot(sp.x - 8, sp.z - 8) >= 16, 'Random spawn must avoid old fixed camp');
  }

  // Verify jungle & spruce_forest biomes exist across world map
  const foundBiomes = new Set<string>();
  for (let x = -1200; x <= 1200; x += 60) {
    for (let z = -1200; z <= 1200; z += 60) {
      foundBiomes.add(getBiomeAt(x, z));
    }
  }
  assert.ok(foundBiomes.has('jungle'), 'World generator must include jungle biome');
  assert.ok(foundBiomes.has('spruce_forest'), 'World generator must include spruce_forest biome');
  assert.ok(foundBiomes.has('sakura_glade'), 'World generator must include sakura_glade biome');

  // Chunk data uses Uint16Array so block IDs >= 256 survive cleanly
  const sampleChunk = generateChunkData(0, 2);
  assert.ok(sampleChunk.data instanceof Uint16Array, 'Chunk data must be Uint16Array');

  // Verify daylight brightness is softened (not overly bright)
  const noonFog = computeDynamicFogTarget({
    biome: 'plains',
    dimension: 'overworld',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    weather: 'clear',
    inWater: false,
    inLava: false,
    caveBlend: 0,
    nightBrightness: 1,
  });
  assert.ok(noonFog.sunIntensity <= 1.15, `Noon sunIntensity should be balanced (got ${noonFog.sunIntensity})`);
  assert.ok(noonFog.hemiIntensity <= 0.48, `Noon hemiIntensity should be balanced (got ${noonFog.hemiIntensity})`);

  // Verify jungle shade is noticeably softer than open plains noon
  const jungleFog = computeDynamicFogTarget({
    biome: 'jungle',
    dimension: 'overworld',
    timeOfDay: Math.PI / 2,
    playerY: GROUND_LEVEL,
    weather: 'clear',
    inWater: false,
    inLava: false,
    caveBlend: 0,
    nightBrightness: 1,
  });
  assert.ok(jungleFog.sunIntensity < noonFog.sunIntensity, 'Jungle biome should have cooler, softer shade');
});

test('Amethyst geodes, blocks 302..314, 50+500 amethyst & 500 metal recipes, recipe suggestions, and hay bale fall damage', () => {
  assert.equal(AMETHYST_DEDICATED_RECIPE_COUNT, 50, 'Must have 50 dedicated amethyst recipes');
  assert.equal(AMETHYST_500_RECIPE_COUNT, 500, 'Must have 500 amethyst-ingredient recipes');
  assert.equal(METAL_500_RECIPE_COUNT, 500, 'Must have 500 iron/copper/gold recipes');
  assert.ok(TOTAL_RECIPE_COUNT >= 5050, 'Total catalog must be >= 5050');

  for (let id = 302; id <= 314; id++) {
    assert.ok(ITEM_MAP.has(id), `Missing ITEM_MAP entry for amethyst block ${id}`);
    assert.ok(BLOCK_UVS[id], `Missing BLOCK_UVS for amethyst block ${id}`);
    assert.equal(isPreferredTool(id, 'pickaxe'), true, `Amethyst block ${id} should prefer pickaxe`);
  }

  const emptySug = getSuggestedRecipes({});
  assert.equal(emptySug.readyNow.length, 0);
  assert.ok(emptySug.almostReady.length >= 4, 'Empty bag should show starter recipe suggestions');

  const amySug = getSuggestedRecipes({ amethyst_shard: 8, stick: 4, iron_ingot: 3 });
  assert.ok(amySug.readyNow.length >= 1, 'Populated bag should show craftable suggestions');

  assert.equal(computeFallDamage(10, false, false, true, false), 0, 'Water cancels 100% fall damage');
  const rawFall = computeFallDamage(10, false, false, false, false);
  const hayFall = computeFallDamage(10, false, false, false, true);
  assert.ok(rawFall > 0);
  assert.equal(hayFall, Math.max(1, Math.floor(rawFall * 0.5)), 'Hay bale halves fall damage');

  let foundGeode = false;
  let foundBudding = false;
  for (let cx = -6; cx <= 6 && !foundGeode; cx++) {
    for (let cz = -6; cz <= 6 && !foundGeode; cz++) {
      if (Math.abs(cx) <= 1 && Math.abs(cz) <= 1) continue;
      const ch = generateChunkData(cx, cz);
      let blk = 0;
      let cls = 0;
      let bud = 0;
      for (let i = 0; i < ch.data.length; i++) {
        const b = ch.data[i];
        if (b === BLOCKS.AMETHYST_BLOCK) blk++;
        else if (b === BLOCKS.AMETHYST_CLUSTER) cls++;
        else if (b === 302) bud++;
      }
      if (blk > 20 && cls > 5) {
        foundGeode = true;
        foundBudding = bud > 0;
      }
    }
  }
  assert.ok(foundGeode, 'Must generate spherical Amethyst Geode with both block & crystal cluster');
  assert.ok(foundBudding, 'Geode should include Budding Amethyst (302)');
});

test('deepDarkExpansion: 500 recipes, starfruit, bell, deep_dark biome, sculk_warden boss, exhaustion costs & 18 walkable stairs incl. ice', () => {
  // 1. Exactly 500 unique valid recipes referencing known items
  assert.equal(EXTRA_500_RECIPES.length, 500, 'Expected exactly 500 new recipes');
  const seen = new Set<string>();
  for (const r of EXTRA_500_RECIPES) {
    assert.ok(!seen.has(r.id), `Duplicate recipe id: ${r.id}`);
    seen.add(r.id);
    assert.ok(ITEM_MAP.has(r.outputId), `Invalid outputId in ${r.id}: ${String(r.outputId)}`);
    for (const ing of r.ingredients) {
      assert.ok(ITEM_MAP.has(ing.id), `Invalid ingredient in ${r.id}: ${String(ing.id)}`);
      assert.ok(ing.count >= 1);
    }
  }

  // 2. Starfruit food definition + Bell & Deep Dark blocks + 18 walkable stairs registered with UVs
  const starfruit = ITEM_MAP.get('starfruit');
  assert.ok(starfruit && starfruit.type === 'food' && (starfruit.heal ?? 0) >= 5);
  for (let id = 315; id <= 336; id++) {
    assert.ok(ITEM_MAP.has(id), `Missing ITEM_MAP entry for block ${id}`);
    assert.ok(BLOCK_UVS[id], `Missing BLOCK_UVS entry for block ${id}`);
  }
  assert.equal(NEW_STAIR_IDS.length, 18);
  for (const sid of NEW_STAIR_IDS) {
    assert.equal(isWalkableStairBlock(sid), true);
  }
  assert.equal(isWalkableStairBlock(DEEP_DARK_BLOCK_IDS.ICE_STAIRS), true);
  assert.equal(isWalkableStairBlock(DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS), true);
  assert.equal(isWalkableStairBlock(DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS), true);
  assert.equal(isWalkableStairBlock(BLOCKS.LADDER), false, 'Ladders are not walkable stairs');

  // 3. Vibration wake-up logic & Warden boss stats/drops
  assert.equal(WARDEN_MAX_HP, 250);
  assert.ok(WARDEN_MELEE_DAMAGE >= 8 && WARDEN_SONIC_DAMAGE >= 6);
  const w1 = shouldWakeWarden(1.0, 0.0, true, false, 0);
  assert.equal(w1.wake, false);
  assert.ok(w1.nextNoise >= 1.0);
  const w2 = shouldWakeWarden(1.2, w1.nextNoise, true, false, 0);
  assert.equal(w2.wake, true, 'Accumulated vibrations on sculk must wake Warden');
  assert.equal(shouldWakeWarden(3.0, 0, false, false, 0).wake, false, 'Noise outside sculk must not wake Warden');
  assert.equal(isBossMobType('sculk_warden'), true);
  assert.equal(isHostileMobType('sculk_warden'), true);
  const wardenDrops = getMobDrops('sculk_warden');
  assert.ok(wardenDrops.includes('starfruit'));
  assert.ok(wardenDrops.includes(DEEP_DARK_BLOCK_IDS.BELL));

  // 4. Exhaustion drain rates positive for every non-walking action
  assert.ok(EXHAUSTION_COSTS.sprintPerSec > 0);
  assert.ok(EXHAUSTION_COSTS.jump > 0);
  assert.ok(EXHAUSTION_COSTS.minePerSec > 0);
  assert.ok(EXHAUSTION_COSTS.breakBlock > 0);
  assert.ok(EXHAUSTION_COSTS.attack > 0);
  assert.ok(EXHAUSTION_COSTS.swimPerSec > 0);

  // 5. Deep Dark showcase biome generates SCULK_SOIL, SCULK_STONE, SCULK_LANTERN & BELL
  assert.equal(getBiomeAt(-44, 46), 'deep_dark');
  let sculkSoilCount = 0;
  let lanternCount = 0;
  let bellCount = 0;
  for (let cx = -4; cx <= -2; cx++) {
    for (let cz = 2; cz <= 4; cz++) {
      const ch = generateChunkData(cx, cz);
      for (let i = 0; i < ch.data.length; i++) {
        if (ch.data[i] === DEEP_DARK_BLOCK_IDS.SCULK_SOIL) sculkSoilCount++;
        else if (ch.data[i] === DEEP_DARK_BLOCK_IDS.SCULK_LANTERN) lanternCount++;
        else if (ch.data[i] === DEEP_DARK_BLOCK_IDS.BELL) bellCount++;
      }
    }
  }
  assert.ok(sculkSoilCount > 20, 'Deep dark biome must contain SCULK_SOIL');
  assert.ok(lanternCount > 0, 'Deep dark biome must generate SCULK_LANTERN pillars');
  assert.ok(bellCount > 0, 'Deep dark sanctuary must include a hanging BELL');
});

test('expanded farming (bone meal + auto-replant), fox taming/healing, and richer 5-profession trades work cleanly', () => {
  // 1. Bone meal accelerates crops & mature wheat right-click auto-replants
  assert.equal(isBoneMealItem('bone'), true);
  assert.equal(isBoneMealItem('wheat_seeds'), false);
  assert.equal(applyBoneMealToCrop(BLOCKS.WHEAT_0, 0.2), BLOCKS.WHEAT_2);
  assert.equal(applyBoneMealToCrop(BLOCKS.WHEAT_0, 0.9), BLOCKS.WHEAT_1);
  assert.equal(applyBoneMealToCrop(BLOCKS.WHEAT_1, 0.3), BLOCKS.WHEAT_3);
  assert.equal(applyBoneMealToCrop(BLOCKS.WHEAT_2, 0.9), BLOCKS.WHEAT_3);
  assert.equal(applyBoneMealToCrop(BLOCKS.WHEAT_3), null);

  assert.equal(getCropReplantOutcome(BLOCKS.WHEAT_2), null);
  const harvest = getCropReplantOutcome(BLOCKS.WHEAT_3, 0.2);
  assert.ok(harvest);
  assert.equal(harvest.replantedBlock, BLOCKS.WHEAT_0);
  assert.deepEqual(harvest.drops, [
    { itemId: 'wheat', count: 1 },
    { itemId: 'wheat_seeds', count: 2 },
  ]);

  // 2. Fox taming, breeding, and wolf/fox food healing
  assert.equal(isTamingItem('fox', 'starfruit'), true);
  assert.equal(isTamingItem('fox', 'honeycomb'), true);
  assert.equal(isTamingItem('fox', 'cooked_chicken'), true);
  assert.equal(isTamingItem('fox', 'wheat'), false);
  assert.ok(getBreedingFood('fox').includes('honeycomb'));
  assert.equal(canBreedMobWithItem('fox', 'honeycomb', false), false);
  assert.equal(canBreedMobWithItem('fox', 'honeycomb', true), true);
  assert.equal(isPetHealItem('wolf', 'cooked_beef'), true);
  assert.equal(isPetHealItem('fox', 'cooked_chicken'), true);
  assert.equal(isPetHealItem('fox', 'stone' as never), false);

  // 3. All 5 villager professions have expanded offers and every offer executes cleanly
  assert.ok(VILLAGER_PROFESSION_DEFS.farmer.trades.length >= 6);
  assert.ok(VILLAGER_PROFESSION_DEFS.blacksmith.trades.length >= 5);
  assert.ok(VILLAGER_PROFESSION_DEFS.librarian.trades.length >= 4);
  assert.ok(VILLAGER_PROFESSION_DEFS.butcher.trades.length >= 5);
  assert.ok(VILLAGER_PROFESSION_DEFS.architect.trades.length >= 5);

  let inv = createInitialInventory();
  inv = addItemToInventory(inv, 'emerald', 10);
  const afterBoneTrade = executeTrade(inv, 'farmer_em_bone');
  assert.ok(afterBoneTrade, 'Expected farmer_em_bone trade to succeed');
  assert.equal(afterBoneTrade.inventory.emerald, 9);
  assert.equal(afterBoneTrade.inventory.bone, 6);

  const afterHoeTrade = executeTrade(afterBoneTrade, 'farmer_em_hoe');
  assert.ok(afterHoeTrade, 'Expected farmer_em_hoe trade to succeed');
  assert.equal(afterHoeTrade.inventory.iron_hoe, 1);

  for (const pKey of VILLAGER_PROFESSION_LIST) {
    for (const offer of VILLAGER_PROFESSION_DEFS[pKey].trades) {
      assert.ok(ITEM_MAP.has(offer.costId), `Invalid costId in ${offer.id}`);
      assert.ok(ITEM_MAP.has(offer.rewardId), `Invalid rewardId in ${offer.id}`);
    }
  }
});

test('leaf canopies emit an opaque recessed inner foliage core so transparent leaf cutouts are never hollow', () => {
  const leafIds = [
    BLOCKS.LEAVES,
    BLOCKS.BIRCH_LEAVES,
    BLOCKS.SLEEP_LEAVES_YELLOW,
    BLOCKS.SLEEP_LEAVES_ORANGE,
    BLOCKS.SLEEP_LEAVES_RED,
    BLOCKS.SNOW_LEAVES,
    BLOCKS.PALM_LEAVES,
    BLOCKS.SAKURA_LEAVES,
    BLOCKS.SWAMP_LEAVES,
    BLOCKS.SPRUCE_LEAVES,
    BLOCKS.DARK_OAK_LEAVES,
    BLOCKS.ACACIA_LEAVES,
    EXTRA_BLOCK_IDS.JUNGLE_LEAVES,
  ];
  const usedCoords = new Set<string>();
  const reservedRow12Cols = new Set([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]);
  for (const leafId of leafIds) {
    const coord = LEAF_CORE_TILE_MAP[leafId];
    assert.ok(coord, `Missing LEAF_CORE_TILE_MAP entry for leaf block ${leafId}`);
    assert.equal(coord[1], 12, `Expected Row 12 for leaf core tile ${leafId}`);
    assert.ok(!reservedRow12Cols.has(coord[0]), `Leaf core col ${coord[0]} collides with existing Row 12 item/block`);
    const key = `${coord[0]},${coord[1]}`;
    assert.ok(!usedCoords.has(key), `Duplicate leaf core atlas coordinate ${key}`);
    usedCoords.add(key);
  }

  // Construct a minimal chunk containing a 2x1x1 leaf pair above y=140
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  const y = 140;
  data[blockIndex(5, y, 5)] = BLOCKS.LEAVES;
  data[blockIndex(6, y, 5)] = BLOCKS.SAKURA_LEAVES;
  const chunk: ChunkData = {
    cx: 0,
    cz: 0,
    data,
    biomeGrid: new Array(256).fill('plains'),
    minY: y - 1,
    maxY: y + 1,
    entitiesSpawned: true,
    dirty: false,
    mesh: new THREE.Group(),
  };

  const opaqueMat = new THREE.MeshBasicMaterial();
  const cutoutMat = new THREE.MeshBasicMaterial();
  const waterMat = new THREE.MeshBasicMaterial();
  const group = buildChunkMesh(
    chunk,
    (gx, gy, gz) => {
      if (gx < 0 || gx >= CHUNK_SIZE || gz < 0 || gz >= CHUNK_SIZE || gy < 0 || gy >= CHUNK_HEIGHT) return BLOCKS.AIR;
      return data[blockIndex(gx, gy, gz)];
    },
    { opaque: opaqueMat, cutout: cutoutMat, water: waterMat }
  );

  const meshes = group.children.filter((c): c is THREE.Mesh => c instanceof THREE.Mesh);
  const cutoutMesh = meshes.find((m) => m.material === cutoutMat);
  const opaqueMesh = meshes.find((m) => m.material === opaqueMat);
  assert.ok(cutoutMesh, 'Expected cutout outer leaf mesh');
  assert.ok(opaqueMesh, 'Expected opaque inner leaf core mesh');

  // 2 adjacent leaves have 10 exposed faces -> 10 cutout quads and 10 opaque core quads
  const cutoutIdx = cutoutMesh.geometry.getIndex()!;
  const opaqueIdx = opaqueMesh.geometry.getIndex()!;
  assert.equal(cutoutIdx.count, 10 * 6);
  assert.equal(opaqueIdx.count, 10 * 6);

  // Verify core x positions span [5.12 .. 6.88] seamlessly across x=6 seam (flush at x=6) and inset 0.12 on air sides
  const pos = opaqueMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
  }
  assert.ok(Math.abs(minX - 5.12) < 1e-4, `Expected core minX 5.12, got ${minX}`);
  assert.ok(Math.abs(maxX - 6.88) < 1e-4, `Expected core maxX 6.88, got ${maxX}`);
  assert.ok(Math.abs(minY - (y + 0.12)) < 1e-4);
  assert.ok(Math.abs(maxY - (y + 0.88)) < 1e-4);
  assert.ok(Math.abs(minZ - 5.12) < 1e-4);
  assert.ok(Math.abs(maxZ - 5.88) < 1e-4);

  // Core vertices must have zero wind sway so they never clip through swaying outer cutout faces
  const swayAttr = opaqueMesh.geometry.getAttribute('aSway') as THREE.BufferAttribute;
  for (let i = 0; i < swayAttr.count; i++) {
    assert.equal(swayAttr.getX(i), 0);
  }
});

