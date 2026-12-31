import { BLOCKS, FurnaceSnapshot, ItemId } from './types';

export interface SmeltingRecipe {
  id: string;
  inputId: ItemId;
  outputId: ItemId;
  outputCount: number;
  duration: number; // seconds to smelt 1 item
}

/**
 * Distinct burn durations (in seconds) for every combustible fuel in the game.
 * Players can burn fallen leaves, autumn leaves, planks, logs, fire shards, charcoal, coal, or lava buckets!
 */
export const FUEL_BURN_TIMES: Readonly<Record<string, number>> = {
  fallen_leaf: 2.5,
  [BLOCKS.FALLEN_LEAF]: 2.5,
  [BLOCKS.LEAVES]: 3.0,
  [BLOCKS.BIRCH_LEAVES]: 3.0,
  [BLOCKS.SNOW_LEAVES]: 3.0,
  [BLOCKS.PALM_LEAVES]: 3.0,
  [BLOCKS.SAKURA_LEAVES]: 3.0,
  [BLOCKS.SWAMP_LEAVES]: 3.0,
  [BLOCKS.SPRUCE_LEAVES]: 3.0,
  [BLOCKS.DARK_OAK_LEAVES]: 3.0,
  [BLOCKS.ACACIA_LEAVES]: 3.0,
  [BLOCKS.FALLEN_PETAL]: 2.5,
  [BLOCKS.TUMBLEWEED]: 3.0,
  [BLOCKS.SLEEP_LEAVES_YELLOW]: 3.2,
  [BLOCKS.SLEEP_LEAVES_ORANGE]: 3.2,
  [BLOCKS.SLEEP_LEAVES_RED]: 3.2,
  [BLOCKS.TALL_GRASS]: 3.0,
  [BLOCKS.SLEEP_GRASS_YELLOW]: 3.0,
  [BLOCKS.SLEEP_GRASS_ORANGE_FLORA]: 3.0,
  [BLOCKS.SLEEP_GRASS_RED_FLORA]: 3.0,
  [BLOCKS.FERN]: 3.0,
  [BLOCKS.DEAD_BUSH]: 3.0,
  [BLOCKS.VINES]: 3.0,
  [BLOCKS.LILY_PAD]: 3.0,
  [BLOCKS.LILY_LOTUS]: 3.0,
  [BLOCKS.REED]: 3.5,
  stick: 4.0,
  [BLOCKS.PLANKS]: 10.0,
  [BLOCKS.SLEEP_PLANKS]: 12.0,
  [BLOCKS.SAKURA_PLANKS]: 10.0,
  [BLOCKS.WOOD]: 15.0,
  [BLOCKS.BIRCH_WOOD]: 15.0,
  [BLOCKS.PALM_WOOD]: 15.0,
  [BLOCKS.SAKURA_WOOD]: 15.0,
  [BLOCKS.SWAMP_WOOD]: 15.0,
  [BLOCKS.SPRUCE_WOOD]: 15.0,
  [BLOCKS.DARK_OAK_WOOD]: 16.0,
  [BLOCKS.ACACIA_WOOD]: 15.0,
  [BLOCKS.SHIPWRECK_WOOD]: 15.0,
  [BLOCKS.MOSSY_LOG_X]: 15.0,
  [BLOCKS.MOSSY_LOG_Z]: 15.0,
  [BLOCKS.SLEEP_WOOD]: 18.0,
  [BLOCKS.SLEEP_LOG_X]: 18.0,
  [BLOCKS.SLEEP_LOG_Z]: 18.0,
  [BLOCKS.CRAFTING_TABLE]: 15.0,
  [BLOCKS.BOOKSHELF]: 16.0,
  sulfur: 24.0,
  charcoal: 40.0,
  coal: 48.0,
  fire_shard: 60.0,
  lava_bucket: 120.0,
};

export const SMELTING_RECIPES: SmeltingRecipe[] = [
  // Ores & Metals (raw ores MUST be smelted to ingots!)
  { id: 'smelt_raw_copper', inputId: 'raw_copper', outputId: 'copper_ingot', outputCount: 1, duration: 4.0 },
  { id: 'smelt_copper_ore', inputId: BLOCKS.COPPER_ORE, outputId: 'copper_ingot', outputCount: 1, duration: 4.5 },
  { id: 'smelt_raw_iron', inputId: 'raw_iron', outputId: 'iron_ingot', outputCount: 1, duration: 6.0 },
  { id: 'smelt_iron_ore', inputId: BLOCKS.IRON_ORE, outputId: 'iron_ingot', outputCount: 1, duration: 6.5 },
  { id: 'smelt_ds_iron_ore', inputId: BLOCKS.DEEPSLATE_IRON_ORE, outputId: 'iron_ingot', outputCount: 1, duration: 6.5 },
  { id: 'smelt_raw_gold', inputId: 'raw_gold', outputId: 'gold_ingot', outputCount: 1, duration: 8.0 },
  { id: 'smelt_gold_ore', inputId: BLOCKS.GOLD_ORE, outputId: 'gold_ingot', outputCount: 1, duration: 8.5 },
  { id: 'smelt_ds_gold_ore', inputId: BLOCKS.DEEPSLATE_GOLD_ORE, outputId: 'gold_ingot', outputCount: 1, duration: 8.5 },
  { id: 'smelt_fire_ore', inputId: BLOCKS.FIRE_ORE, outputId: 'fire_shard', outputCount: 1, duration: 5.5 },
  { id: 'smelt_redstone_ore', inputId: BLOCKS.REDSTONE_ORE, outputId: 'redstone', outputCount: 2, duration: 4.5 },
  { id: 'smelt_lapis_ore', inputId: BLOCKS.LAPIS_ORE, outputId: 'lapis', outputCount: 2, duration: 4.5 },
  { id: 'smelt_diamond_ore', inputId: BLOCKS.DIAMOND_ORE, outputId: 'diamond', outputCount: 1, duration: 10.0 },
  { id: 'smelt_ds_diamond_ore', inputId: BLOCKS.DEEPSLATE_DIAMOND_ORE, outputId: 'diamond', outputCount: 1, duration: 10.0 },
  { id: 'smelt_emerald_ore', inputId: BLOCKS.EMERALD_ORE, outputId: 'emerald', outputCount: 1, duration: 9.0 },
  { id: 'smelt_coal_ore', inputId: BLOCKS.COAL_ORE, outputId: 'coal', outputCount: 1, duration: 4.0 },
  { id: 'smelt_raw_silver', inputId: 'raw_silver', outputId: 'silver_ingot', outputCount: 1, duration: 6.5 },
  { id: 'smelt_silver_ore', inputId: BLOCKS.SILVER_ORE, outputId: 'silver_ingot', outputCount: 1, duration: 7.0 },
  { id: 'smelt_raw_titanium', inputId: 'raw_titanium', outputId: 'titanium_ingot', outputCount: 1, duration: 9.0 },
  { id: 'smelt_titanium_ore', inputId: BLOCKS.TITANIUM_ORE, outputId: 'titanium_ingot', outputCount: 1, duration: 9.5 },
  { id: 'smelt_sulfur_ore', inputId: BLOCKS.SULFUR_ORE, outputId: 'sulfur', outputCount: 2, duration: 4.0 },
  { id: 'smelt_dark_crystal_ore', inputId: BLOCKS.DARK_CRYSTAL_ORE, outputId: 'dark_crystal', outputCount: 1, duration: 8.5 },
  { id: 'smelt_quartz_ore', inputId: BLOCKS.QUARTZ_ORE, outputId: BLOCKS.QUARTZ_BLOCK, outputCount: 1, duration: 4.5 },
  { id: 'smelt_netherrack', inputId: BLOCKS.NETHERRACK, outputId: BLOCKS.NETHER_BRICKS, outputCount: 1, duration: 4.0 },

  // Building & Charcoal
  { id: 'smelt_sand_glass', inputId: BLOCKS.SAND, outputId: BLOCKS.GLASS, outputCount: 1, duration: 3.5 },
  { id: 'smelt_red_sand_glass', inputId: BLOCKS.RED_SAND, outputId: BLOCKS.GLASS, outputCount: 1, duration: 3.5 },
  { id: 'smelt_clay_terracotta', inputId: BLOCKS.CLAY, outputId: BLOCKS.TERRACOTTA, outputCount: 1, duration: 4.0 },
  { id: 'smelt_stone_bricks', inputId: BLOCKS.STONE, outputId: BLOCKS.BRICKS, outputCount: 1, duration: 4.5 },
  { id: 'smelt_dirt_bricks', inputId: BLOCKS.DIRT, outputId: BLOCKS.BRICKS, outputCount: 1, duration: 4.0 },
  { id: 'smelt_wood_charcoal', inputId: BLOCKS.WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_birch_charcoal', inputId: BLOCKS.BIRCH_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_sleep_charcoal', inputId: BLOCKS.SLEEP_WOOD, outputId: 'charcoal', outputCount: 2, duration: 4.5 },
  { id: 'smelt_mossy_charcoal', inputId: BLOCKS.MOSSY_LOG_X, outputId: 'charcoal', outputCount: 1, duration: 5.0 },
  { id: 'smelt_swamp_charcoal', inputId: BLOCKS.SWAMP_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_spruce_charcoal', inputId: BLOCKS.SPRUCE_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_dark_oak_charcoal', inputId: BLOCKS.DARK_OAK_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_acacia_charcoal', inputId: BLOCKS.ACACIA_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_sakura_charcoal', inputId: BLOCKS.SAKURA_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },
  { id: 'smelt_palm_charcoal', inputId: BLOCKS.PALM_WOOD, outputId: 'charcoal', outputCount: 1, duration: 4.5 },

  // Raw Meats (must be smelted to cook!)
  { id: 'smelt_meat', inputId: 'raw_meat', outputId: 'cooked_meat', outputCount: 1, duration: 5.0 },
  { id: 'smelt_mutton', inputId: 'raw_mutton', outputId: 'cooked_mutton', outputCount: 1, duration: 5.0 },
  { id: 'smelt_beef', inputId: 'raw_beef', outputId: 'cooked_beef', outputCount: 1, duration: 5.5 },
  { id: 'smelt_pork', inputId: 'raw_pork', outputId: 'cooked_pork', outputCount: 1, duration: 5.5 },
  { id: 'smelt_chicken', inputId: 'raw_chicken', outputId: 'cooked_chicken', outputCount: 1, duration: 4.5 },
  { id: 'smelt_fish', inputId: 'raw_fish', outputId: 'cooked_fish', outputCount: 1, duration: 4.5 },
];

const SMELT_BY_INPUT = new Map<string, SmeltingRecipe>(
  SMELTING_RECIPES.map((r) => [String(r.inputId), r])
);

export function getFuelBurnTime(id: ItemId | null): number {
  if (id === null) return 0;
  return FUEL_BURN_TIMES[String(id)] ?? 0;
}

export function isCombustibleFuel(id: ItemId | null): boolean {
  return getFuelBurnTime(id) > 0;
}

export function getSmeltingRecipe(inputId: ItemId | null): SmeltingRecipe | null {
  if (inputId === null) return null;
  return SMELT_BY_INPUT.get(String(inputId)) ?? null;
}

export function createEmptyFurnace(key: string): FurnaceSnapshot {
  return {
    key,
    inputId: null,
    inputCount: 0,
    fuelId: null,
    fuelCount: 0,
    outputId: null,
    outputCount: 0,
    burnRemaining: 0,
    burnTotal: 0,
    smeltProgress: 0,
    smeltDuration: 0,
    isLit: false,
  };
}

export interface FurnaceStepResult {
  next: FurnaceSnapshot;
  completedItem: boolean;
  consumedFuelId: ItemId | null;
}

export function stepFurnace(state: FurnaceSnapshot, dt: number): FurnaceStepResult {
  const next: FurnaceSnapshot = { ...state };
  let completedItem = false;
  let consumedFuelId: ItemId | null = null;

  const recipe = getSmeltingRecipe(next.inputId);
  const canSmelt =
    recipe !== null &&
    next.inputCount > 0 &&
    (next.outputId === null || (next.outputId === recipe.outputId && next.outputCount + recipe.outputCount <= 64));

  next.smeltDuration = recipe ? recipe.duration : 0;

  if (canSmelt && next.burnRemaining <= 0 && next.fuelId !== null && next.fuelCount > 0) {
    const burn = getFuelBurnTime(next.fuelId);
    if (burn > 0) {
      consumedFuelId = next.fuelId;
      next.burnRemaining = burn;
      next.burnTotal = burn;
      next.fuelCount -= 1;
      if (next.fuelCount <= 0) {
        next.fuelCount = 0;
        next.fuelId = null;
      }
    }
  }

  const wasBurning = next.burnRemaining > 0;
  if (next.burnRemaining > 0) {
    next.burnRemaining = Math.max(0, next.burnRemaining - dt);
  }

  if (canSmelt && recipe && wasBurning) {
    next.smeltProgress += dt;
    while (next.smeltProgress >= recipe.duration && next.inputCount > 0) {
      if (next.outputId !== null && next.outputId !== recipe.outputId) break;
      if (next.outputCount + recipe.outputCount > 64) break;

      next.smeltProgress -= recipe.duration;
      next.inputCount -= 1;
      if (next.inputCount <= 0) {
        next.inputCount = 0;
        next.inputId = null;
        next.smeltProgress = 0;
      }
      next.outputId = recipe.outputId;
      next.outputCount += recipe.outputCount;
      completedItem = true;
    }
  } else if (!canSmelt) {
    next.smeltProgress = 0;
  }

  next.isLit = next.burnRemaining > 0;
  return { next, completedItem, consumedFuelId };
}
