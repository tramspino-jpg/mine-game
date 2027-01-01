import { isLamp50Block, LAMP_BY_ID } from './lamps50';
import { isLilyPadBlock, isNonSolidFlora } from './noise';
import { BLOCKS, BlockId, ItemId } from './types';

export function isShovelTool(toolId: ItemId | null): boolean {
  return (
    toolId === 'shovel' ||
    toolId === 'copper_shovel' ||
    toolId === 'gold_shovel' ||
    toolId === 'diamond_shovel'
  );
}

export function requiresShovelForDrop(blockId: BlockId): boolean {
  return blockId === BLOCKS.SNOW;
}

export function canBlockDropWithTool(blockId: BlockId, toolId: ItemId | null): boolean {
  if (requiresShovelForDrop(blockId)) return isShovelTool(toolId);
  return true;
}

export function getDropItemForBlock(blockId: BlockId): ItemId {
  switch (blockId) {
    case BLOCKS.BEEHIVE:
      return 'honeycomb';
    case BLOCKS.SEASHELL:
      return 'pearl';
    case BLOCKS.MOSSY_LOG_Z:
      return BLOCKS.MOSSY_LOG_X;
    case BLOCKS.SLEEP_LOG_Z:
      return BLOCKS.SLEEP_LOG_X;
    case BLOCKS.COAL_ORE:
      return 'coal';
    case BLOCKS.IRON_ORE:
    case BLOCKS.DEEPSLATE_IRON_ORE:
      return 'raw_iron';
    case BLOCKS.GOLD_ORE:
    case BLOCKS.DEEPSLATE_GOLD_ORE:
      return 'raw_gold';
    case BLOCKS.COPPER_ORE:
      return 'raw_copper';
    case BLOCKS.FIRE_ORE:
      return 'fire_shard';
    case BLOCKS.REDSTONE_ORE:
      return 'redstone';
    case BLOCKS.LAPIS_ORE:
      return 'lapis';
    case BLOCKS.AMETHYST_BLOCK:
    case BLOCKS.AMETHYST_CLUSTER:
      return 'amethyst_shard';
    case BLOCKS.DIAMOND_ORE:
    case BLOCKS.DEEPSLATE_DIAMOND_ORE:
      return 'diamond';
    case BLOCKS.EMERALD_ORE:
      return 'emerald';
    case BLOCKS.FALLEN_LEAF:
      return 'fallen_leaf';
    case BLOCKS.FURNACE_LIT:
      return BLOCKS.FURNACE;
    case BLOCKS.DEEPSLATE:
      return BLOCKS.COBBLED_DEEPSLATE;
    case BLOCKS.SILVER_ORE:
      return 'raw_silver';
    case BLOCKS.TITANIUM_ORE:
      return 'raw_titanium';
    case BLOCKS.SULFUR_ORE:
      return 'sulfur';
    case BLOCKS.DARK_CRYSTAL_ORE:
      return 'dark_crystal';
    case BLOCKS.WOOD_DOOR_OPEN:
      return BLOCKS.WOOD_DOOR;
    case BLOCKS.WALL_TORCH_N:
    case BLOCKS.WALL_TORCH_S:
    case BLOCKS.WALL_TORCH_E:
    case BLOCKS.WALL_TORCH_W:
      return BLOCKS.TORCH;
    case BLOCKS.WOOL_WHITE:
      return 'wool';
    case BLOCKS.FARMLAND:
    case BLOCKS.FARMLAND_WET:
      return BLOCKS.DIRT;
    case BLOCKS.WHEAT_0:
    case BLOCKS.WHEAT_1:
    case BLOCKS.WHEAT_2:
      return 'wheat_seeds';
    case BLOCKS.WHEAT_3:
      return 'wheat';
    case BLOCKS.QUARTZ_ORE:
      return BLOCKS.QUARTZ_BLOCK;
    default:
      return blockId;
  }
}

export function getBlockHardness(blockId: BlockId): number {
  if (blockId === BLOCKS.BEDROCK || blockId === BLOCKS.LAVA || blockId === BLOCKS.WATER || blockId === BLOCKS.SWAMP_WATER) {
    return Infinity;
  }
  if (blockId === BLOCKS.FALLEN_LEAF || blockId === BLOCKS.FALLEN_PETAL) return 0.1;
  if (isLamp50Block(blockId)) return 0.4;
  if (
    isNonSolidFlora(blockId) ||
    isLilyPadBlock(blockId) ||
    blockId === BLOCKS.TORCH ||
    blockId === BLOCKS.WALL_TORCH_N ||
    blockId === BLOCKS.WALL_TORCH_S ||
    blockId === BLOCKS.WALL_TORCH_E ||
    blockId === BLOCKS.WALL_TORCH_W ||
    blockId === BLOCKS.LANTERN ||
    blockId === BLOCKS.SILVER_LANTERN
  ) {
    if (blockId === BLOCKS.COBWEB) return 1.25;
    if (blockId === BLOCKS.CAMPFIRE) return 0.65;
    return 0.12;
  }
  switch (blockId) {
    case BLOCKS.LADDER:
      return 0.4;
    case BLOCKS.STALACTITE:
    case BLOCKS.STALAGMITE:
      return 0.65;
    case BLOCKS.DARK_CRYSTAL_LAMP:
    case BLOCKS.TITANIUM_BEACON:
      return 0.55;
    case BLOCKS.LEAVES:
    case BLOCKS.BIRCH_LEAVES:
    case BLOCKS.SLEEP_LEAVES_YELLOW:
    case BLOCKS.SLEEP_LEAVES_ORANGE:
    case BLOCKS.SLEEP_LEAVES_RED:
    case BLOCKS.SNOW_LEAVES:
    case BLOCKS.PALM_LEAVES:
    case BLOCKS.SAKURA_LEAVES:
    case BLOCKS.SWAMP_LEAVES:
    case BLOCKS.SPRUCE_LEAVES:
    case BLOCKS.DARK_OAK_LEAVES:
    case BLOCKS.ACACIA_LEAVES:
      return 0.25;
    case BLOCKS.CUSHION:
    case BLOCKS.BEEHIVE:
      return 0.55;
    case BLOCKS.GLASS:
    case BLOCKS.GLOWSTONE:
    case BLOCKS.SEA_LANTERN:
      return 0.3;
    case BLOCKS.WOOL_WHITE:
    case BLOCKS.WOOL_RED:
    case BLOCKS.WOOL_ORANGE:
    case BLOCKS.WOOL_YELLOW:
    case BLOCKS.WOOL_GREEN:
    case BLOCKS.WOOL_BLUE:
    case BLOCKS.WOOL_PURPLE:
    case BLOCKS.WOOL_BLACK:
    case BLOCKS.BED:
    case BLOCKS.HAY_BALE:
      return 0.4;
    case BLOCKS.SNOW:
    case BLOCKS.SAND:
    case BLOCKS.RED_SAND:
    case BLOCKS.GRAVEL:
    case BLOCKS.CLAY:
    case BLOCKS.MUD:
    case BLOCKS.DIRT:
    case BLOCKS.SLEEP_DIRT:
    case BLOCKS.GRASS:
    case BLOCKS.SAKURA_GRASS:
    case BLOCKS.SLEEP_GRASS_RED:
    case BLOCKS.SLEEP_GRASS_ORANGE:
    case BLOCKS.SWAMP_GRASS:
    case BLOCKS.SNOW_GRASS:
    case BLOCKS.MOSS_BLOCK:
    case BLOCKS.FARMLAND:
    case BLOCKS.FARMLAND_WET:
    case BLOCKS.SOUL_SAND:
      return 0.45;
    case BLOCKS.NETHER_PORTAL:
      return 0.5;
    case BLOCKS.ENCHANT_TABLE:
      return 3.4;
    case BLOCKS.NETHERRACK:
      return 0.55;
    case BLOCKS.NETHER_BRICKS:
    case BLOCKS.QUARTZ_ORE:
      return 1.75;
    case BLOCKS.TNT:
    case BLOCKS.CACTUS:
    case BLOCKS.ICE:
    case BLOCKS.PUMPKIN:
    case BLOCKS.CORAL_PINK:
    case BLOCKS.CORAL_BLUE:
      return 0.35;
    case BLOCKS.PLANKS:
    case BLOCKS.SLEEP_PLANKS:
    case BLOCKS.WOOD:
    case BLOCKS.BIRCH_WOOD:
    case BLOCKS.SLEEP_WOOD:
    case BLOCKS.MOSSY_LOG_X:
    case BLOCKS.MOSSY_LOG_Z:
    case BLOCKS.SLEEP_LOG_X:
    case BLOCKS.SLEEP_LOG_Z:
    case BLOCKS.CRAFTING_TABLE:
    case BLOCKS.BOOKSHELF:
    case BLOCKS.CHEST:
    case BLOCKS.WOOD_DOOR:
    case BLOCKS.WOOD_DOOR_OPEN:
      return 1.1;
    case BLOCKS.STONE:
    case BLOCKS.GRANITE:
    case BLOCKS.HOA_CUONG:
    case BLOCKS.POLISHED_HOA_CUONG:
    case BLOCKS.DIORITE:
    case BLOCKS.ANDESITE:
    case BLOCKS.TUFF:
    case BLOCKS.CALCITE:
    case BLOCKS.DRIPSTONE:
    case BLOCKS.SANDSTONE:
    case BLOCKS.TERRACOTTA:
    case BLOCKS.BASALT:
    case BLOCKS.BRICKS:
    case BLOCKS.STONE_BRICKS:
    case BLOCKS.MOSSY_STONE_BRICKS:
    case BLOCKS.CRACKED_STONE_BRICKS:
    case BLOCKS.POLISHED_GRANITE:
    case BLOCKS.POLISHED_DIORITE:
    case BLOCKS.POLISHED_ANDESITE:
    case BLOCKS.QUARTZ_BLOCK:
    case BLOCKS.PRISMARINE:
    case BLOCKS.FURNACE:
    case BLOCKS.FURNACE_LIT:
    case BLOCKS.COAL_ORE:
    case BLOCKS.MAGMA_BLOCK:
      return 1.6;
    case BLOCKS.GNEISS:
    case BLOCKS.QUARTZITE:
    case BLOCKS.SULFUR_ORE:
      return 1.95;
    case BLOCKS.COPPER_ORE:
    case BLOCKS.LAPIS_ORE:
    case BLOCKS.REDSTONE_ORE:
    case BLOCKS.AMETHYST_BLOCK:
    case BLOCKS.AMETHYST_CLUSTER:
    case 302:
    case 303:
    case 304:
    case 305:
    case 306:
    case 307:
    case 308:
    case 309:
    case 310:
    case 311:
    case 312:
    case 313:
    case 314:
    case 315: // BELL
    case 316: // SCULK_SOIL
    case 317: // SCULK_STONE
    case 318: // SCULK_LANTERN
    case 326: case 327: case 328: case 329: case 330: case 331: case 332: case 336: // Stone/metal stairs
      return 1.85;
    case 319: case 320: case 321: case 322: case 323: case 324: case 325: // Wood stairs
      return 1.1;
    case 333: case 334: case 335: // Ice stairs
      return 0.75;
    case BLOCKS.DEEPSLATE:
    case BLOCKS.COBBLED_DEEPSLATE:
    case BLOCKS.IRON_ORE:
    case BLOCKS.GOLD_ORE:
    case BLOCKS.FIRE_ORE:
    case BLOCKS.COPPER_BLOCK:
    case BLOCKS.IRON_BLOCK:
    case BLOCKS.GOLD_BLOCK:
    case BLOCKS.SILVER_BLOCK:
    case BLOCKS.TITANIUM_BLOCK:
    case BLOCKS.CRYSTAL_PILLAR:
      return 2.2;
    case BLOCKS.DEEPSLATE_IRON_ORE:
    case BLOCKS.DEEPSLATE_GOLD_ORE:
    case BLOCKS.SILVER_ORE:
    case BLOCKS.TITANIUM_ORE:
    case BLOCKS.DARK_CRYSTAL_ORE:
    case BLOCKS.DIAMOND_ORE:
    case BLOCKS.DEEPSLATE_DIAMOND_ORE:
    case BLOCKS.EMERALD_ORE:
    case BLOCKS.DIAMOND_BLOCK:
    case BLOCKS.EMERALD_BLOCK:
      return 2.8;
    case BLOCKS.OBSIDIAN:
      return 5.5;
    case BLOCKS.PACKED_ICE:
      return 0.75;
    case BLOCKS.BLUE_ICE:
      return 1.65;
    case BLOCKS.ABYSS_SLATE:
      return 3.2;
    case BLOCKS.MOSSY_PRISMARINE:
    case BLOCKS.DARK_PRISMARINE:
      return 1.85;
    case BLOCKS.PALM_WOOD:
    case BLOCKS.SAKURA_WOOD:
    case BLOCKS.SAKURA_PLANKS:
    case BLOCKS.SHIPWRECK_WOOD:
    case BLOCKS.SWAMP_WOOD:
    case BLOCKS.SPRUCE_WOOD:
    case BLOCKS.DARK_OAK_WOOD:
    case BLOCKS.ACACIA_WOOD:
      return 1.1;
    default:
      return 0.8;
  }
}

export function getToolSpeedMultiplier(blockId: BlockId, toolId: ItemId | null): number {
  if (!toolId) return 1.0;

  const isPickaxeTarget =
    blockId === BLOCKS.STONE ||
    blockId === BLOCKS.DEEPSLATE ||
    blockId === BLOCKS.COBBLED_DEEPSLATE ||
    blockId === BLOCKS.BASALT ||
    blockId === BLOCKS.BRICKS ||
    blockId === BLOCKS.STONE_BRICKS ||
    blockId === BLOCKS.MOSSY_STONE_BRICKS ||
    blockId === BLOCKS.CRACKED_STONE_BRICKS ||
    blockId === BLOCKS.POLISHED_GRANITE ||
    blockId === BLOCKS.POLISHED_DIORITE ||
    blockId === BLOCKS.POLISHED_ANDESITE ||
    blockId === BLOCKS.SANDSTONE ||
    blockId === BLOCKS.TERRACOTTA ||
    blockId === BLOCKS.QUARTZ_BLOCK ||
    blockId === BLOCKS.PRISMARINE ||
    blockId === BLOCKS.MAGMA_BLOCK ||
    blockId === BLOCKS.AMETHYST_BLOCK ||
    blockId === BLOCKS.AMETHYST_CLUSTER ||
    (blockId >= 302 && blockId <= 318) ||
    (blockId >= 326 && blockId <= 336) ||
    blockId === BLOCKS.FURNACE ||
    blockId === BLOCKS.FURNACE_LIT ||
    blockId === BLOCKS.COAL_ORE ||
    blockId === BLOCKS.COPPER_ORE ||
    blockId === BLOCKS.IRON_ORE ||
    blockId === BLOCKS.GOLD_ORE ||
    blockId === BLOCKS.FIRE_ORE ||
    blockId === BLOCKS.REDSTONE_ORE ||
    blockId === BLOCKS.LAPIS_ORE ||
    blockId === BLOCKS.DIAMOND_ORE ||
    blockId === BLOCKS.DEEPSLATE_IRON_ORE ||
    blockId === BLOCKS.DEEPSLATE_GOLD_ORE ||
    blockId === BLOCKS.DEEPSLATE_DIAMOND_ORE ||
    blockId === BLOCKS.EMERALD_ORE ||
    blockId === BLOCKS.GRANITE ||
    blockId === BLOCKS.HOA_CUONG ||
    blockId === BLOCKS.POLISHED_HOA_CUONG ||
    blockId === BLOCKS.DIORITE ||
    blockId === BLOCKS.ANDESITE ||
    blockId === BLOCKS.TUFF ||
    blockId === BLOCKS.CALCITE ||
    blockId === BLOCKS.DRIPSTONE ||
    blockId === BLOCKS.GNEISS ||
    blockId === BLOCKS.QUARTZITE ||
    blockId === BLOCKS.SILVER_ORE ||
    blockId === BLOCKS.TITANIUM_ORE ||
    blockId === BLOCKS.SULFUR_ORE ||
    blockId === BLOCKS.DARK_CRYSTAL_ORE ||
    blockId === BLOCKS.COPPER_BLOCK ||
    blockId === BLOCKS.IRON_BLOCK ||
    blockId === BLOCKS.GOLD_BLOCK ||
    blockId === BLOCKS.DIAMOND_BLOCK ||
    blockId === BLOCKS.EMERALD_BLOCK ||
    blockId === BLOCKS.OBSIDIAN ||
    blockId === BLOCKS.ICE ||
    blockId === BLOCKS.PACKED_ICE ||
    blockId === BLOCKS.BLUE_ICE ||
    blockId === BLOCKS.ABYSS_SLATE ||
    blockId === BLOCKS.MOSSY_PRISMARINE ||
    blockId === BLOCKS.DARK_PRISMARINE ||
    blockId === BLOCKS.NETHERRACK ||
    blockId === BLOCKS.NETHER_BRICKS ||
    blockId === BLOCKS.QUARTZ_ORE ||
    blockId === BLOCKS.ENCHANT_TABLE;

  const isAxeTarget =
    blockId === BLOCKS.WOOD ||
    blockId === BLOCKS.BIRCH_WOOD ||
    blockId === BLOCKS.SLEEP_WOOD ||
    blockId === BLOCKS.PALM_WOOD ||
    blockId === BLOCKS.SAKURA_WOOD ||
    blockId === BLOCKS.SAKURA_PLANKS ||
    blockId === BLOCKS.SHIPWRECK_WOOD ||
    blockId === BLOCKS.SWAMP_WOOD ||
    blockId === BLOCKS.SPRUCE_WOOD ||
    blockId === BLOCKS.DARK_OAK_WOOD ||
    blockId === BLOCKS.ACACIA_WOOD ||
    blockId === BLOCKS.MOSSY_LOG_X ||
    blockId === BLOCKS.MOSSY_LOG_Z ||
    blockId === BLOCKS.SLEEP_LOG_X ||
    blockId === BLOCKS.SLEEP_LOG_Z ||
    blockId === BLOCKS.PLANKS ||
    blockId === BLOCKS.SLEEP_PLANKS ||
    blockId === BLOCKS.CRAFTING_TABLE ||
    blockId === BLOCKS.BOOKSHELF ||
    blockId === BLOCKS.CHEST ||
    blockId === BLOCKS.WOOD_DOOR ||
    blockId === BLOCKS.WOOD_DOOR_OPEN ||
    blockId === BLOCKS.LADDER ||
    blockId === BLOCKS.BEEHIVE ||
    blockId === BLOCKS.CAMPFIRE ||
    blockId === BLOCKS.PUMPKIN;

  const isShovelTarget =
    blockId === BLOCKS.DIRT ||
    blockId === BLOCKS.SLEEP_DIRT ||
    blockId === BLOCKS.GRASS ||
    blockId === BLOCKS.SAKURA_GRASS ||
    blockId === BLOCKS.SLEEP_GRASS_RED ||
    blockId === BLOCKS.SLEEP_GRASS_ORANGE ||
    blockId === BLOCKS.SWAMP_GRASS ||
    blockId === BLOCKS.SNOW_GRASS ||
    blockId === BLOCKS.SAND ||
    blockId === BLOCKS.RED_SAND ||
    blockId === BLOCKS.GRAVEL ||
    blockId === BLOCKS.CLAY ||
    blockId === BLOCKS.MUD ||
    blockId === BLOCKS.SNOW ||
    blockId === BLOCKS.FARMLAND ||
    blockId === BLOCKS.FARMLAND_WET ||
    blockId === BLOCKS.SOUL_SAND;

  if (isPickaxeTarget) {
    if (toolId === 'diamond_pickaxe') return 6.2;
    if (toolId === 'gold_pickaxe') return 5.5;
    if (toolId === 'iron_pickaxe') return 4.4;
    if (toolId === 'copper_pickaxe') return 3.6;
    if (toolId === 'pickaxe') return 2.9;
  }
  if (isAxeTarget) {
    if (toolId === 'diamond_axe') return 6.0;
    if (toolId === 'gold_axe') return 5.4;
    if (toolId === 'iron_axe') return 4.8;
    if (toolId === 'copper_axe') return 3.7;
    if (toolId === 'axe') return 3.1;
  }
  if (isShovelTarget) {
    if (toolId === 'diamond_shovel') return 6.2;
    if (toolId === 'gold_shovel') return 5.6;
    if (toolId === 'shovel') return 4.5;
    if (toolId === 'copper_shovel') return 3.4;
  }
  if (
    (toolId === 'sword' || toolId === 'copper_sword' || toolId === 'gold_sword' || toolId === 'diamond_sword') &&
    (blockId === BLOCKS.LEAVES ||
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
      blockId === BLOCKS.COBWEB ||
      isNonSolidFlora(blockId))
  ) {
    return 3.5;
  }
  return 1.0;
}

export function isPreferredTool(blockId: BlockId, toolId: ItemId | null): boolean {
  return getToolSpeedMultiplier(blockId, toolId) > 1.0;
}

export function getMiningDuration(blockId: BlockId, toolId: ItemId | null): number {
  const base = getBlockHardness(blockId);
  if (!Number.isFinite(base)) return Infinity;
  if (base <= 0.14) return base;
  const mult = getToolSpeedMultiplier(blockId, toolId);
  return Math.max(0.2, base / mult);
}

export function getBlockSampleColor(blockId: BlockId): [number, number, number] {
  switch (blockId) {
    case BLOCKS.GRASS:
      return [0.36, 0.69, 0.25];
    case BLOCKS.SLEEP_GRASS_RED:
    case BLOCKS.SLEEP_LEAVES_RED:
    case BLOCKS.SLEEP_GRASS_RED_FLORA:
      return [0.78, 0.22, 0.18];
    case BLOCKS.SLEEP_GRASS_ORANGE:
    case BLOCKS.SLEEP_LEAVES_ORANGE:
    case BLOCKS.SLEEP_GRASS_ORANGE_FLORA:
    case BLOCKS.PUMPKIN:
      return [0.92, 0.48, 0.14];
    case BLOCKS.SLEEP_LEAVES_YELLOW:
    case BLOCKS.SLEEP_GRASS_YELLOW:
    case BLOCKS.HAY_BALE:
      return [0.95, 0.8, 0.18];
    case BLOCKS.SLEEP_DIRT:
      return [0.56, 0.28, 0.2];
    case BLOCKS.SLEEP_WOOD:
    case BLOCKS.SLEEP_LOG_X:
    case BLOCKS.SLEEP_LOG_Z:
    case BLOCKS.SLEEP_PLANKS:
      return [0.54, 0.22, 0.18];
    case BLOCKS.SWAMP_GRASS:
      return [0.32, 0.49, 0.24];
    case BLOCKS.SNOW_GRASS:
    case BLOCKS.SNOW:
    case BLOCKS.QUARTZ_BLOCK:
      return [0.92, 0.96, 1.0];
    case BLOCKS.DIRT:
      return [0.52, 0.36, 0.23];
    case BLOCKS.CLAY:
      return [0.62, 0.65, 0.7];
    case BLOCKS.GRAVEL:
      return [0.5, 0.48, 0.46];
    case BLOCKS.MUD:
      return [0.24, 0.2, 0.17];
    case BLOCKS.SAND:
    case BLOCKS.SANDSTONE:
      return [0.87, 0.78, 0.54];
    case BLOCKS.RED_SAND:
    case BLOCKS.TERRACOTTA:
      return [0.78, 0.38, 0.22];
    case BLOCKS.DEEPSLATE:
    case BLOCKS.COBBLED_DEEPSLATE:
    case BLOCKS.DEEPSLATE_IRON_ORE:
    case BLOCKS.DEEPSLATE_GOLD_ORE:
    case BLOCKS.DEEPSLATE_DIAMOND_ORE:
      return [0.28, 0.3, 0.35];
    case BLOCKS.FIRE_ORE:
    case BLOCKS.MAGMA_BLOCK:
    case BLOCKS.LAVA:
      return [0.98, 0.42, 0.1];
    case BLOCKS.AMETHYST_BLOCK:
    case BLOCKS.AMETHYST_CLUSTER:
    case 302:
    case 303:
    case 304:
    case 305:
    case 306:
    case 307:
    case 308:
    case 309:
    case 310:
    case 311:
    case 312:
    case 313:
    case 314:
      return [0.66, 0.36, 0.92];
    case 315: // BELL
      return [0.92, 0.76, 0.24];
    case 316: // SCULK_SOIL
    case 317: // SCULK_STONE
      return [0.08, 0.28, 0.34];
    case 318: // SCULK_LANTERN
      return [0.18, 0.86, 0.94];
    case 319: case 320: case 321: case 322: case 323: case 324: case 325:
      return [0.58, 0.42, 0.24];
    case 326: case 327: case 328: case 329: case 330: case 331: case 332: case 336:
      return [0.52, 0.54, 0.58];
    case 333: case 334: case 335:
      return [0.62, 0.88, 0.98];
    case BLOCKS.PRISMARINE:
    case BLOCKS.SEA_LANTERN:
      return [0.38, 0.78, 0.76];
    case BLOCKS.CORAL_PINK:
      return [0.95, 0.45, 0.66];
    case BLOCKS.CORAL_BLUE:
      return [0.24, 0.58, 0.95];
    case BLOCKS.KELP:
    case BLOCKS.SEAGRASS:
      return [0.18, 0.58, 0.38];
    case BLOCKS.STONE:
    case BLOCKS.STONE_BRICKS:
    case BLOCKS.MOSSY_STONE_BRICKS:
    case BLOCKS.CRACKED_STONE_BRICKS:
    case BLOCKS.POLISHED_ANDESITE:
    case BLOCKS.COAL_ORE:
    case BLOCKS.IRON_ORE:
    case BLOCKS.GOLD_ORE:
    case BLOCKS.COPPER_ORE:
    case BLOCKS.REDSTONE_ORE:
    case BLOCKS.LAPIS_ORE:
    case BLOCKS.DIAMOND_ORE:
    case BLOCKS.EMERALD_ORE:
    case BLOCKS.FURNACE:
    case BLOCKS.FURNACE_LIT:
      return [0.52, 0.54, 0.56];
    case BLOCKS.GRANITE:
    case BLOCKS.POLISHED_GRANITE:
      return [0.68, 0.44, 0.36];
    case BLOCKS.HOA_CUONG:
    case BLOCKS.POLISHED_HOA_CUONG:
      return [0.76, 0.58, 0.54];
    case BLOCKS.DIORITE:
    case BLOCKS.POLISHED_DIORITE:
      return [0.82, 0.82, 0.84];
    case BLOCKS.ANDESITE:
      return [0.56, 0.58, 0.6];
    case BLOCKS.TUFF:
      return [0.42, 0.45, 0.4];
    case BLOCKS.CALCITE:
    case BLOCKS.QUARTZITE:
      return [0.88, 0.87, 0.82];
    case BLOCKS.DRIPSTONE:
      return [0.6, 0.48, 0.36];
    case BLOCKS.GNEISS:
      return [0.36, 0.36, 0.4];
    case BLOCKS.SILVER_ORE:
      return [0.72, 0.78, 0.86];
    case BLOCKS.TITANIUM_ORE:
      return [0.45, 0.56, 0.7];
    case BLOCKS.SULFUR_ORE:
      return [0.9, 0.8, 0.2];
    case BLOCKS.DARK_CRYSTAL_ORE:
    case BLOCKS.DARK_CRYSTAL_LAMP:
      return [0.55, 0.25, 0.85];
    case BLOCKS.SILVER_BLOCK:
    case BLOCKS.SILVER_LANTERN:
    case BLOCKS.CRYSTAL_PILLAR:
      return [0.8, 0.86, 0.94];
    case BLOCKS.TITANIUM_BLOCK:
    case BLOCKS.TITANIUM_BEACON:
      return [0.46, 0.68, 0.88];
    case BLOCKS.CHEST:
    case BLOCKS.LADDER:
    case BLOCKS.WOOD_DOOR:
    case BLOCKS.WOOD_DOOR_OPEN:
      return [0.64, 0.44, 0.22];
    case BLOCKS.STALACTITE:
    case BLOCKS.STALAGMITE:
      return [0.58, 0.46, 0.34];
    case BLOCKS.BASALT:
      return [0.24, 0.25, 0.29];
    case BLOCKS.OBSIDIAN:
      return [0.14, 0.08, 0.22];
    case BLOCKS.BRICKS:
      return [0.68, 0.32, 0.24];
    case BLOCKS.GLASS:
      return [0.78, 0.92, 0.98];
    case BLOCKS.FALLEN_LEAF:
      return [0.76, 0.48, 0.22];
    case BLOCKS.WOOD:
    case BLOCKS.MOSSY_LOG_X:
    case BLOCKS.MOSSY_LOG_Z:
      return [0.42, 0.29, 0.18];
    case BLOCKS.BIRCH_WOOD:
      return [0.86, 0.84, 0.8];
    case BLOCKS.PLANKS:
    case BLOCKS.CRAFTING_TABLE:
    case BLOCKS.BOOKSHELF:
      return [0.68, 0.52, 0.31];
    case BLOCKS.COPPER_BLOCK:
      return [0.85, 0.48, 0.28];
    case BLOCKS.IRON_BLOCK:
      return [0.84, 0.86, 0.89];
    case BLOCKS.GOLD_BLOCK:
    case BLOCKS.GLOWSTONE:
      return [0.98, 0.82, 0.2];
    case BLOCKS.DIAMOND_BLOCK:
      return [0.25, 0.9, 0.94];
    case BLOCKS.EMERALD_BLOCK:
      return [0.16, 0.84, 0.38];
    case BLOCKS.LEAVES:
    case BLOCKS.BIRCH_LEAVES:
    case BLOCKS.MOSS_BLOCK:
    case BLOCKS.LILY_PAD:
    case BLOCKS.TALL_GRASS:
    case BLOCKS.FERN:
    case BLOCKS.VINES:
    case BLOCKS.REED:
      return [0.32, 0.63, 0.24];
    case BLOCKS.LILY_LOTUS:
      return [0.94, 0.5, 0.74];
    case BLOCKS.FLOWER_POPPY:
    case BLOCKS.MUSHROOM_RED:
    case BLOCKS.TNT:
    case BLOCKS.BED:
      return [0.86, 0.2, 0.18];
    case BLOCKS.FLOWER_DANDELION:
      return [0.98, 0.82, 0.15];
    case BLOCKS.FLOWER_BLUEBELL:
      return [0.25, 0.72, 0.96];
    case BLOCKS.MUSHROOM_BROWN:
      return [0.58, 0.4, 0.27];
    case BLOCKS.ICE:
      return [0.64, 0.86, 0.98];
    case BLOCKS.CACTUS:
      return [0.24, 0.56, 0.26];
    case BLOCKS.TORCH:
    case BLOCKS.WALL_TORCH_N:
    case BLOCKS.WALL_TORCH_S:
    case BLOCKS.WALL_TORCH_E:
    case BLOCKS.WALL_TORCH_W:
    case BLOCKS.LANTERN:
    case BLOCKS.CAMPFIRE:
      return [0.98, 0.72, 0.25];
    case BLOCKS.PACKED_ICE:
      return [0.58, 0.82, 0.96];
    case BLOCKS.BLUE_ICE:
    case BLOCKS.ICE_SPIKE:
      return [0.42, 0.72, 0.99];
    case BLOCKS.SNOW_LEAVES:
      return [0.95, 0.98, 1.0];
    case BLOCKS.ABYSS_SLATE:
      return [0.12, 0.14, 0.18];
    case BLOCKS.CUSHION:
      return [0.82, 0.26, 0.34];
    case BLOCKS.COBWEB:
      return [0.92, 0.92, 0.94];
    case BLOCKS.BEEHIVE:
      return [0.88, 0.68, 0.24];
    case BLOCKS.SEA_SNAIL:
    case BLOCKS.SEASHELL:
      return [0.94, 0.86, 0.78];
    case BLOCKS.PALM_WOOD:
      return [0.56, 0.42, 0.28];
    case BLOCKS.PALM_LEAVES:
      return [0.36, 0.64, 0.26];
    case BLOCKS.TUMBLEWEED:
      return [0.68, 0.56, 0.32];
    case BLOCKS.MOSSY_PRISMARINE:
      return [0.22, 0.52, 0.46];
    case BLOCKS.DARK_PRISMARINE:
      return [0.14, 0.34, 0.32];
    case BLOCKS.SAKURA_WOOD:
      return [0.36, 0.24, 0.28];
    case BLOCKS.SAKURA_PLANKS:
      return [0.84, 0.58, 0.64];
    case BLOCKS.SAKURA_LEAVES:
    case BLOCKS.FALLEN_PETAL:
      return [0.98, 0.68, 0.8];
    case BLOCKS.SAKURA_GRASS:
      return [0.52, 0.76, 0.38];
    case BLOCKS.SHIPWRECK_WOOD:
      return [0.34, 0.26, 0.18];
    case BLOCKS.SWAMP_WOOD:
      return [0.28, 0.24, 0.16];
    case BLOCKS.SWAMP_LEAVES:
      return [0.26, 0.48, 0.18];
    case BLOCKS.SPRUCE_WOOD:
      return [0.26, 0.16, 0.1];
    case BLOCKS.SPRUCE_LEAVES:
      return [0.16, 0.36, 0.22];
    case BLOCKS.DARK_OAK_WOOD:
      return [0.2, 0.13, 0.08];
    case BLOCKS.DARK_OAK_LEAVES:
      return [0.18, 0.42, 0.14];
    case BLOCKS.ACACIA_WOOD:
      return [0.54, 0.48, 0.42];
    case BLOCKS.ACACIA_LEAVES:
      return [0.5, 0.66, 0.2];
    case BLOCKS.FARMLAND:
      return [0.46, 0.3, 0.18];
    case BLOCKS.FARMLAND_WET:
      return [0.3, 0.19, 0.11];
    case BLOCKS.WHEAT_0:
    case BLOCKS.WHEAT_1:
      return [0.42, 0.72, 0.24];
    case BLOCKS.WHEAT_2:
    case BLOCKS.WHEAT_3:
      return [0.92, 0.78, 0.24];
    case BLOCKS.ENCHANT_TABLE:
      return [0.52, 0.18, 0.85];
    case BLOCKS.NETHER_PORTAL:
      return [0.68, 0.22, 0.96];
    case BLOCKS.NETHERRACK:
    case BLOCKS.QUARTZ_ORE:
      return [0.54, 0.16, 0.16];
    case BLOCKS.NETHER_BRICKS:
      return [0.28, 0.12, 0.14];
    case BLOCKS.SOUL_SAND:
      return [0.32, 0.24, 0.2];
    default: {
      const lamp = LAMP_BY_ID.get(blockId);
      if (lamp) return [lamp.r, lamp.g, lamp.b];
      return [0.6, 0.6, 0.6];
    }
  }
}
