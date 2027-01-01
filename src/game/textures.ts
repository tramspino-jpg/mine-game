import * as THREE from 'three';
import { DEEP_DARK_BLOCK_IDS, DEEP_DARK_STAIR_UV_MAP } from './deepDarkExpansion';
import { ALL_CARPET_COLORS, DYE_COLORS, EXTRA_BLOCK_IDS } from './decorExpansion';
import { LAMPS_50 } from './lamps50';
import { NEW_ITEM_PIXEL_ART } from './newPixelArt';
import { BLOCKS, BlockId, ItemId } from './types';

// Each tile in the 32x32 atlas grid is 32x32px, authored crisply at 16x16 authentic Minecraft pixel resolution (2x2 texels per pixel).
const PIXEL_RES = 16;
const SCALE = 2;
const TILE_SIZE = PIXEL_RES * SCALE; // 32
const GRID_COLS = 32;
const ATLAS_SIZE = TILE_SIZE * GRID_COLS; // 1024x1024

export interface BlockUVConfig {
  all?: [number, number];
  top?: [number, number];
  bottom?: [number, number];
  side?: [number, number];
  front?: [number, number];
  trans?: boolean;
  lava?: boolean;
  cutout?: boolean;
  cross?: boolean;
  lily?: boolean;
  lotus?: boolean;
  vines?: boolean;
  torch?: boolean;
  wallTorch?: 'n' | 's' | 'e' | 'w';
  leafCarpet?: boolean;
  logAxis?: 'x' | 'z';
  sway?: boolean;
  ladder?: boolean;
  spike?: 'down' | 'up';
  doorOpen?: boolean;
}

export const BLOCK_UVS: Record<number, BlockUVConfig> = {
  [BLOCKS.DIRT]: { all: [0, 0] },
  [BLOCKS.GRASS]: { top: [1, 0], side: [2, 0], bottom: [0, 0] },
  [BLOCKS.STONE]: { all: [3, 0] },
  [BLOCKS.WOOD]: { side: [4, 0], top: [5, 0], bottom: [5, 0] },
  [BLOCKS.LEAVES]: { all: [6, 0], cutout: true, sway: true },
  [BLOCKS.SAND]: { all: [7, 0] },
  [BLOCKS.WATER]: { all: [8, 0], trans: true },
  [BLOCKS.COAL_ORE]: { all: [9, 0] },
  [BLOCKS.IRON_ORE]: { all: [10, 0] },
  [BLOCKS.GOLD_ORE]: { all: [11, 0] },
  [BLOCKS.DIAMOND_ORE]: { all: [12, 0] },
  [BLOCKS.EMERALD_ORE]: { all: [13, 0] },
  [BLOCKS.BEDROCK]: { all: [14, 0] },
  [BLOCKS.CRAFTING_TABLE]: { top: [15, 0], side: [16, 0], bottom: [0, 1] },
  [BLOCKS.COPPER_ORE]: { all: [26, 0] },
  [BLOCKS.LAVA]: { all: [17, 0], lava: true, trans: true },
  [BLOCKS.BASALT]: { all: [18, 0] },
  [BLOCKS.OBSIDIAN]: { all: [19, 0] },
  [BLOCKS.FURNACE]: { front: [20, 0], side: [27, 0], top: [28, 0], bottom: [28, 0] },
  [BLOCKS.FURNACE_LIT]: { front: [21, 0], side: [27, 0], top: [28, 0], bottom: [28, 0] },
  [BLOCKS.GLASS]: { all: [22, 0], cutout: true },
  [BLOCKS.BRICKS]: { all: [23, 0] },
  [BLOCKS.GRAVEL]: { all: [24, 0] },
  [BLOCKS.FALLEN_LEAF]: { all: [25, 0], cutout: true, leafCarpet: true },
  [BLOCKS.PLANKS]: { all: [0, 1] },
  [BLOCKS.TNT]: { side: [2, 1], top: [3, 1], bottom: [4, 1] },
  [BLOCKS.SNOW]: { all: [5, 1] },
  [BLOCKS.SNOW_GRASS]: { top: [5, 1], side: [6, 1], bottom: [0, 0] },
  [BLOCKS.ICE]: { all: [7, 1], trans: true },
  [BLOCKS.CACTUS]: { side: [8, 1], top: [9, 1], bottom: [9, 1], cutout: true },
  [BLOCKS.DEAD_BUSH]: { all: [10, 1], cutout: true, cross: true },
  [BLOCKS.SWAMP_WATER]: { all: [11, 1], trans: true },
  [BLOCKS.SWAMP_GRASS]: { top: [12, 1], side: [29, 1], bottom: [13, 1] },
  [BLOCKS.MUD]: { all: [13, 1] },
  [BLOCKS.MOSSY_LOG_X]: { side: [14, 1], top: [14, 1], bottom: [4, 0], logAxis: 'x' },
  [BLOCKS.MOSSY_LOG_Z]: { side: [14, 1], top: [14, 1], bottom: [4, 0], logAxis: 'z' },
  [BLOCKS.MOSS_BLOCK]: { all: [15, 1] },
  [BLOCKS.BIRCH_WOOD]: { side: [16, 1], top: [31, 1], bottom: [31, 1] },
  [BLOCKS.BIRCH_LEAVES]: { all: [30, 1], cutout: true, sway: true },
  [BLOCKS.TORCH]: { all: [17, 1], cutout: true, torch: true },
  [BLOCKS.TALL_GRASS]: { all: [18, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.FERN]: { all: [19, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.FLOWER_POPPY]: { all: [20, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.FLOWER_DANDELION]: { all: [21, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.FLOWER_BLUEBELL]: { all: [22, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.REED]: { all: [23, 1], cutout: true, cross: true, sway: true },
  [BLOCKS.MUSHROOM_RED]: { all: [24, 1], cutout: true, cross: true },
  [BLOCKS.MUSHROOM_BROWN]: { all: [25, 1], cutout: true, cross: true },
  [BLOCKS.LILY_PAD]: { all: [26, 1], cutout: true, lily: true },
  [BLOCKS.LILY_LOTUS]: { all: [27, 1], cutout: true, lily: true, lotus: true },
  [BLOCKS.VINES]: { all: [28, 1], cutout: true, vines: true, sway: true },

  // Forest Sleep Biome (Row 3 cols 0..11)
  [BLOCKS.SLEEP_GRASS_RED]: { top: [0, 3], side: [30, 3], bottom: [2, 3] },
  [BLOCKS.SLEEP_GRASS_ORANGE]: { top: [1, 3], side: [31, 3], bottom: [2, 3] },
  [BLOCKS.SLEEP_DIRT]: { all: [2, 3] },
  [BLOCKS.SLEEP_WOOD]: { side: [3, 3], top: [28, 3], bottom: [28, 3] },
  [BLOCKS.SLEEP_LOG_X]: { side: [4, 3], top: [4, 3], bottom: [3, 3], logAxis: 'x' },
  [BLOCKS.SLEEP_LOG_Z]: { side: [4, 3], top: [4, 3], bottom: [3, 3], logAxis: 'z' },
  [BLOCKS.SLEEP_PLANKS]: { all: [5, 3] },
  [BLOCKS.SLEEP_LEAVES_YELLOW]: { all: [6, 3], cutout: true, sway: true },
  [BLOCKS.SLEEP_LEAVES_ORANGE]: { all: [7, 3], cutout: true, sway: true },
  [BLOCKS.SLEEP_LEAVES_RED]: { all: [8, 3], cutout: true, sway: true },
  [BLOCKS.SLEEP_GRASS_YELLOW]: { all: [9, 3], cutout: true, cross: true, sway: true },
  [BLOCKS.SLEEP_GRASS_ORANGE_FLORA]: { all: [10, 3], cutout: true, cross: true, sway: true },
  [BLOCKS.SLEEP_GRASS_RED_FLORA]: { all: [11, 3], cutout: true, cross: true, sway: true },

  // Deep Caves, Fire Ore & Deepslate (Row 3 cols 12..21)
  [BLOCKS.FIRE_ORE]: { all: [12, 3] },
  [BLOCKS.DEEPSLATE]: { all: [13, 3] },
  [BLOCKS.COBBLED_DEEPSLATE]: { all: [14, 3] },
  [BLOCKS.DEEPSLATE_DIAMOND_ORE]: { all: [15, 3] },
  [BLOCKS.DEEPSLATE_IRON_ORE]: { all: [16, 3] },
  [BLOCKS.DEEPSLATE_GOLD_ORE]: { all: [17, 3] },
  [BLOCKS.REDSTONE_ORE]: { all: [18, 3] },
  [BLOCKS.LAPIS_ORE]: { all: [19, 3] },
  [BLOCKS.AMETHYST_BLOCK]: { all: [20, 3] },
  [BLOCKS.AMETHYST_CLUSTER]: { all: [0, 15], cutout: true, cross: true },
  [BLOCKS.MAGMA_BLOCK]: { all: [21, 3] },

  // Underwater Reef & Aquatic Life (Row 3 cols 22..27)
  [BLOCKS.KELP]: { all: [22, 3], cutout: true, cross: true, sway: true },
  [BLOCKS.SEAGRASS]: { all: [23, 3], cutout: true, cross: true, sway: true },
  [BLOCKS.CORAL_PINK]: { all: [24, 3] },
  [BLOCKS.CORAL_BLUE]: { all: [25, 3] },
  [BLOCKS.PRISMARINE]: { all: [26, 3] },
  [BLOCKS.SEA_LANTERN]: { all: [27, 3] },

  // Beds, Wool, Masonry, Metals & Decor (Row 4 cols 0..29)
  [BLOCKS.BED]: { top: [0, 4], side: [30, 4], bottom: [0, 1] },
  [BLOCKS.WOOL_WHITE]: { all: [1, 4] },
  [BLOCKS.WOOL_RED]: { all: [2, 4] },
  [BLOCKS.WOOL_ORANGE]: { all: [3, 4] },
  [BLOCKS.WOOL_YELLOW]: { all: [4, 4] },
  [BLOCKS.WOOL_GREEN]: { all: [5, 4] },
  [BLOCKS.WOOL_BLUE]: { all: [6, 4] },
  [BLOCKS.WOOL_PURPLE]: { all: [7, 4] },
  [BLOCKS.WOOL_BLACK]: { all: [8, 4] },
  [BLOCKS.STONE_BRICKS]: { all: [9, 4] },
  [BLOCKS.MOSSY_STONE_BRICKS]: { all: [10, 4] },
  [BLOCKS.CRACKED_STONE_BRICKS]: { all: [11, 4] },
  [BLOCKS.POLISHED_GRANITE]: { all: [12, 4] },
  [BLOCKS.POLISHED_DIORITE]: { all: [13, 4] },
  [BLOCKS.POLISHED_ANDESITE]: { all: [14, 4] },
  [BLOCKS.SANDSTONE]: { all: [15, 4] },
  [BLOCKS.RED_SAND]: { all: [16, 4] },
  [BLOCKS.TERRACOTTA]: { all: [17, 4] },
  [BLOCKS.COPPER_BLOCK]: { all: [18, 4] },
  [BLOCKS.IRON_BLOCK]: { all: [19, 4] },
  [BLOCKS.GOLD_BLOCK]: { all: [20, 4] },
  [BLOCKS.DIAMOND_BLOCK]: { all: [21, 4] },
  [BLOCKS.EMERALD_BLOCK]: { all: [22, 4] },
  [BLOCKS.GLOWSTONE]: { all: [23, 4] },
  [BLOCKS.BOOKSHELF]: { top: [0, 1], side: [24, 4], bottom: [0, 1] },
  [BLOCKS.LANTERN]: { all: [25, 4], cutout: true, torch: true },
  [BLOCKS.HAY_BALE]: { side: [26, 4], top: [31, 4], bottom: [31, 4] },
  [BLOCKS.PUMPKIN]: { side: [27, 4], top: [29, 3], bottom: [29, 3] },
  [BLOCKS.QUARTZ_BLOCK]: { all: [28, 4] },
  [BLOCKS.CLAY]: { all: [29, 4] },

  // Cave Rocks, Granite, Hoa Cương & New Underground Ores (Row 5 cols 0..13)
  [BLOCKS.GRANITE]: { all: [0, 5] },
  [BLOCKS.HOA_CUONG]: { all: [1, 5] },
  [BLOCKS.POLISHED_HOA_CUONG]: { all: [2, 5] },
  [BLOCKS.DIORITE]: { all: [3, 5] },
  [BLOCKS.ANDESITE]: { all: [4, 5] },
  [BLOCKS.TUFF]: { all: [5, 5] },
  [BLOCKS.CALCITE]: { all: [6, 5] },
  [BLOCKS.DRIPSTONE]: { all: [7, 5] },
  [BLOCKS.GNEISS]: { all: [8, 5] },
  [BLOCKS.QUARTZITE]: { all: [9, 5] },
  [BLOCKS.SILVER_ORE]: { all: [10, 5] },
  [BLOCKS.TITANIUM_ORE]: { all: [11, 5] },
  [BLOCKS.SULFUR_ORE]: { all: [12, 5] },
  [BLOCKS.DARK_CRYSTAL_ORE]: { all: [13, 5] },

  // Silver/Titanium/Dark Crystal Decor & Lamps + Survival Utilities (Row 5 cols 14..26)
  [BLOCKS.SILVER_BLOCK]: { all: [14, 5] },
  [BLOCKS.TITANIUM_BLOCK]: { all: [15, 5] },
  [BLOCKS.SILVER_LANTERN]: { all: [16, 5], cutout: true, torch: true },
  [BLOCKS.TITANIUM_BEACON]: { all: [17, 5] },
  [BLOCKS.DARK_CRYSTAL_LAMP]: { all: [18, 5] },
  [BLOCKS.CRYSTAL_PILLAR]: { side: [19, 5], top: [14, 5], bottom: [14, 5] },
  [BLOCKS.CHEST]: { front: [21, 5], side: [20, 5], top: [22, 5], bottom: [22, 5] },
  [BLOCKS.LADDER]: { all: [23, 5], cutout: true, ladder: true },
  [BLOCKS.WOOD_DOOR]: { all: [24, 5], cutout: true },
  [BLOCKS.WOOD_DOOR_OPEN]: { all: [24, 5], cutout: true, doorOpen: true },
  [BLOCKS.STALACTITE]: { all: [25, 5], cutout: true, spike: 'down' },
  [BLOCKS.STALAGMITE]: { all: [26, 5], cutout: true, spike: 'up' },

  // === Snow Camps, Thick Ice, Abyss Slate, Structures & Sakura Glade (Row 8 cols 0..21) ===
  [BLOCKS.PACKED_ICE]: { all: [0, 8] },
  [BLOCKS.BLUE_ICE]: { all: [1, 8] },
  [BLOCKS.SNOW_LEAVES]: { all: [2, 8], cutout: true, sway: true },
  [BLOCKS.CAMPFIRE]: { all: [3, 8], cutout: true, cross: true },
  [BLOCKS.ABYSS_SLATE]: { all: [4, 8] },
  [BLOCKS.CUSHION]: { all: [5, 8], cutout: true },
  [BLOCKS.COBWEB]: { all: [6, 8], cutout: true, cross: true },
  [BLOCKS.BEEHIVE]: { all: [7, 8] },
  [BLOCKS.SEA_SNAIL]: { all: [8, 8], cutout: true, cross: true },
  [BLOCKS.SEASHELL]: { all: [9, 8], cutout: true, cross: true },
  [BLOCKS.PALM_WOOD]: { side: [10, 8], top: [21, 10], bottom: [21, 10] },
  [BLOCKS.PALM_LEAVES]: { all: [11, 8], cutout: true, sway: true },
  [BLOCKS.TUMBLEWEED]: { all: [12, 8], cutout: true, cross: true },
  [BLOCKS.MOSSY_PRISMARINE]: { all: [13, 8] },
  [BLOCKS.DARK_PRISMARINE]: { all: [14, 8] },
  [BLOCKS.SAKURA_WOOD]: { side: [15, 8], top: [22, 10], bottom: [22, 10] },
  [BLOCKS.SAKURA_PLANKS]: { all: [16, 8] },
  [BLOCKS.SAKURA_LEAVES]: { all: [17, 8], cutout: true, sway: true },
  [BLOCKS.SAKURA_GRASS]: { top: [18, 8], side: [18, 8], bottom: [0, 0] },
  [BLOCKS.FALLEN_PETAL]: { all: [19, 8], cutout: true, leafCarpet: true },
  [BLOCKS.SHIPWRECK_WOOD]: { all: [20, 8] },
  [BLOCKS.ICE_SPIKE]: { all: [21, 8], cutout: true, spike: 'up' },
  [BLOCKS.WALL_TORCH_N]: { all: [17, 1], cutout: true, wallTorch: 'n' },
  [BLOCKS.WALL_TORCH_S]: { all: [17, 1], cutout: true, wallTorch: 's' },
  [BLOCKS.WALL_TORCH_E]: { all: [17, 1], cutout: true, wallTorch: 'e' },
  [BLOCKS.WALL_TORCH_W]: { all: [17, 1], cutout: true, wallTorch: 'w' },

  // === Farming, Enchanting & Lava Dimension (Row 8 cols 22..31 & Row 10 cols 18..20) ===
  [BLOCKS.FARMLAND]: { top: [22, 8], side: [0, 0], bottom: [0, 0] },
  [BLOCKS.FARMLAND_WET]: { top: [23, 8], side: [0, 0], bottom: [0, 0] },
  [BLOCKS.WHEAT_0]: { all: [24, 8], cutout: true, cross: true, sway: true },
  [BLOCKS.WHEAT_1]: { all: [25, 8], cutout: true, cross: true, sway: true },
  [BLOCKS.WHEAT_2]: { all: [26, 8], cutout: true, cross: true, sway: true },
  [BLOCKS.WHEAT_3]: { all: [27, 8], cutout: true, cross: true, sway: true },
  [BLOCKS.ENCHANT_TABLE]: { top: [28, 8], side: [29, 8], bottom: [19, 0] },
  [BLOCKS.NETHER_PORTAL]: { all: [30, 8], trans: true },
  [BLOCKS.NETHERRACK]: { all: [31, 8] },
  [BLOCKS.NETHER_BRICKS]: { all: [18, 10] },
  [BLOCKS.SOUL_SAND]: { all: [19, 10] },
  [BLOCKS.QUARTZ_ORE]: { all: [20, 10] },

  // === 10 Distinct Tree Species Expansion (Row 11 cols 0..11) ===
  [BLOCKS.SWAMP_WOOD]: { side: [0, 11], top: [1, 11], bottom: [1, 11] },
  [BLOCKS.SWAMP_LEAVES]: { all: [2, 11], cutout: true, sway: true },
  [BLOCKS.SPRUCE_WOOD]: { side: [3, 11], top: [4, 11], bottom: [4, 11] },
  [BLOCKS.SPRUCE_LEAVES]: { all: [5, 11], cutout: true, sway: true },
  [BLOCKS.DARK_OAK_WOOD]: { side: [6, 11], top: [7, 11], bottom: [7, 11] },
  [BLOCKS.DARK_OAK_LEAVES]: { all: [8, 11], cutout: true, sway: true },
  [BLOCKS.ACACIA_WOOD]: { side: [9, 11], top: [10, 11], bottom: [10, 11] },
  [BLOCKS.ACACIA_LEAVES]: { all: [11, 11], cutout: true, sway: true },

  // === Architectural & Creative Building Blocks (Row 11 cols 12..27) ===
  [BLOCKS.OAK_SLAB]: { all: [12, 11] },
  [BLOCKS.STONE_SLAB]: { all: [13, 11] },
  [BLOCKS.COBBLESTONE]: { all: [14, 11] },
  [BLOCKS.COBBLESTONE_WALL]: { all: [15, 11], cutout: true },
  [BLOCKS.WOOD_FENCE]: { all: [16, 11], cutout: true },
  [BLOCKS.WOOD_STAIRS]: { all: [17, 11] },
  [BLOCKS.STONE_STAIRS]: { all: [18, 11] },
  [BLOCKS.WINDOW_FRAME]: { all: [19, 11], cutout: true },
  [BLOCKS.MARBLE_BLOCK]: { all: [20, 11] },
  [BLOCKS.MARBLE_PILLAR]: { all: [21, 11] },
  [BLOCKS.CHECKER_TILE]: { all: [22, 11] },
  [BLOCKS.ROOF_TERRACOTTA]: { all: [23, 11] },
  [BLOCKS.ROOF_SLATE]: { all: [24, 11] },
  [BLOCKS.MOSSY_COBBLESTONE]: { all: [25, 11] },
  [BLOCKS.CARPET_RED]: { all: [26, 11], cutout: true },
  [BLOCKS.LAMP_POST]: { all: [27, 11], cutout: true },

  // === Furniture, Signs & Rail Tracks (Row 12 cols 0..6) ===
  [BLOCKS.SIGN_POST]: { all: [0, 12], cutout: true },
  [BLOCKS.RAIL]: { all: [1, 12], cutout: true },
  [BLOCKS.WOOD_CHAIR]: { all: [2, 12], cutout: true },
  [BLOCKS.WOOD_TABLE]: { all: [3, 12], cutout: true },
  [BLOCKS.STONE_BENCH]: { all: [4, 12], cutout: true },
  [BLOCKS.BARREL_DECOR]: { side: [5, 12], top: [6, 12], bottom: [6, 12] },

  // === 14 New Wool Carpets (Row 13 cols 0..13) ===
  ...Object.fromEntries(
    ALL_CARPET_COLORS.filter((c) => c.id !== 248).map((c) => [c.id, { all: [c.col, c.row] as [number, number], cutout: true }])
  ),

  // === Jungle & Spruce Forest Biomes (Row 14 cols 0..5) ===
  [EXTRA_BLOCK_IDS.SPRUCE_PLANKS]: { all: [0, 14] },
  [EXTRA_BLOCK_IDS.SPRUCE_GRASS]: { top: [1, 14], side: [1, 14], bottom: [0, 0] },
  [EXTRA_BLOCK_IDS.JUNGLE_WOOD]: { side: [2, 14], top: [2, 14], bottom: [2, 14] },
  [EXTRA_BLOCK_IDS.JUNGLE_LEAVES]: { all: [3, 14], cutout: true, sway: true },
  [EXTRA_BLOCK_IDS.JUNGLE_GRASS]: { top: [4, 14], side: [4, 14], bottom: [0, 0] },
  [EXTRA_BLOCK_IDS.JUNGLE_PLANKS]: { all: [5, 14] },

  // === New Architectural Shapes & Colors (Row 14 cols 6..23) ===
  [EXTRA_BLOCK_IDS.BRICK_SLAB]: { all: [6, 14] },
  [EXTRA_BLOCK_IDS.MARBLE_SLAB]: { all: [7, 14] },
  [EXTRA_BLOCK_IDS.SAKURA_SLAB]: { all: [8, 14] },
  [EXTRA_BLOCK_IDS.SPRUCE_SLAB]: { all: [9, 14] },
  [EXTRA_BLOCK_IDS.BRICK_STAIRS]: { all: [10, 14] },
  [EXTRA_BLOCK_IDS.MARBLE_STAIRS]: { all: [11, 14] },
  [EXTRA_BLOCK_IDS.SAKURA_STAIRS]: { all: [12, 14] },
  [EXTRA_BLOCK_IDS.SPRUCE_STAIRS]: { all: [13, 14] },
  [EXTRA_BLOCK_IDS.OAK_PILLAR]: { all: [14, 14], cutout: true },
  [EXTRA_BLOCK_IDS.STONE_PILLAR]: { all: [15, 14], cutout: true },
  [EXTRA_BLOCK_IDS.OAK_ARCH]: { all: [16, 14], cutout: true },
  [EXTRA_BLOCK_IDS.STONE_ARCH]: { all: [17, 14], cutout: true },
  [EXTRA_BLOCK_IDS.GLASS_PANE]: { all: [18, 14], cutout: true },
  [EXTRA_BLOCK_IDS.IRON_BARS]: { all: [19, 14], cutout: true },
  [EXTRA_BLOCK_IDS.FLOWER_POT]: { all: [20, 14], cutout: true },
  [EXTRA_BLOCK_IDS.WHITE_TERRACOTTA]: { all: [21, 14] },
  [EXTRA_BLOCK_IDS.BLUE_TERRACOTTA]: { all: [22, 14] },
  [EXTRA_BLOCK_IDS.YELLOW_TERRACOTTA]: { all: [23, 14] },

  // === Amethyst Geode Blocks (Row 15 cols 11..23) ===
  [EXTRA_BLOCK_IDS.BUDDING_AMETHYST]: { all: [11, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_BRICKS]: { all: [12, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_PILLAR]: { all: [13, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_LAMP]: { all: [14, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_LANTERN]: { all: [15, 15], cutout: true },
  [EXTRA_BLOCK_IDS.AMETHYST_GLASS]: { all: [16, 15], cutout: true },
  [EXTRA_BLOCK_IDS.AMETHYST_STAIRS]: { all: [17, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_SLAB]: { all: [18, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_WALL]: { all: [19, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_TABLE]: { all: [20, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_CHAIR]: { all: [21, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_PEDESTAL]: { all: [22, 15] },
  [EXTRA_BLOCK_IDS.AMETHYST_CHANDELIER]: { all: [23, 15], cutout: true },

  // === Bell, Deep Dark Sanctuary & 18 Walkable Staircases (Row 15 cols 24..27 + base tile reuse) ===
  [DEEP_DARK_BLOCK_IDS.BELL]: { all: [24, 15], cutout: true },
  [DEEP_DARK_BLOCK_IDS.SCULK_SOIL]: { all: [25, 15] },
  [DEEP_DARK_BLOCK_IDS.SCULK_STONE]: { all: [26, 15] },
  [DEEP_DARK_BLOCK_IDS.SCULK_LANTERN]: { all: [27, 15] },
  ...Object.fromEntries(
    Object.entries(DEEP_DARK_STAIR_UV_MAP).map(([id, uv]) => [
      Number(id),
      { all: [uv.col, uv.row] as [number, number], ...(uv.cutout ? { cutout: true } : {}) },
    ])
  ),

  // === 50 Distinct Glowing Lamps (Row 9 cols 0..31 & Row 10 cols 0..17) ===
  ...Object.fromEntries(
    LAMPS_50.map((l) => [l.id, { all: [l.col, l.row] as [number, number] }])
  ),
};

// Opaque shaded interior leaf core atlas slots (Row 12 cols 12..24) so transparent leaf cutouts show dense inner foliage instead of hollow air
export const LEAF_CORE_TILE_MAP: Record<number, [number, number]> = {
  [BLOCKS.LEAVES]: [12, 12],
  [BLOCKS.BIRCH_LEAVES]: [13, 12],
  [BLOCKS.SLEEP_LEAVES_YELLOW]: [14, 12],
  [BLOCKS.SLEEP_LEAVES_ORANGE]: [15, 12],
  [BLOCKS.SLEEP_LEAVES_RED]: [16, 12],
  [BLOCKS.SNOW_LEAVES]: [17, 12],
  [BLOCKS.PALM_LEAVES]: [18, 12],
  [BLOCKS.SAKURA_LEAVES]: [19, 12],
  [BLOCKS.SWAMP_LEAVES]: [20, 12],
  [BLOCKS.SPRUCE_LEAVES]: [21, 12],
  [BLOCKS.DARK_OAK_LEAVES]: [22, 12],
  [BLOCKS.ACACIA_LEAVES]: [23, 12],
  [EXTRA_BLOCK_IDS.JUNGLE_LEAVES]: [24, 12],
};

export function getUV(col: number, row: number): [number, number, number, number, number, number, number, number] {
  const pad = 0.0005;
  const u0 = col / GRID_COLS + pad;
  const u1 = (col + 1) / GRID_COLS - pad;
  const v0 = 1.0 - (row + 1) / GRID_COLS + pad;
  const v1 = 1.0 - row / GRID_COLS - pad;
  // top-left, top-right, bottom-left, bottom-right
  return [u0, v1, u1, v1, u0, v0, u1, v0];
}

export function getBlockFaceCoord(
  blockId: number,
  face: 'top' | 'bottom' | 'front' | 'back' | 'right' | 'left'
): [number, number] {
  const cfg = BLOCK_UVS[blockId];
  if (!cfg) return [0, 0];
  if (cfg.logAxis === 'x') {
    const isSleep = blockId === BLOCKS.SLEEP_LOG_X;
    if (face === 'left' || face === 'right') return isSleep ? [28, 3] : [5, 0];
    return isSleep ? [4, 3] : [14, 1];
  }
  if (cfg.logAxis === 'z') {
    const isSleep = blockId === BLOCKS.SLEEP_LOG_Z;
    if (face === 'front' || face === 'back') return isSleep ? [28, 3] : [5, 0];
    return isSleep ? [4, 3] : [14, 1];
  }
  if (cfg.all) return cfg.all;
  if (face === 'front' && cfg.front) return cfg.front;
  if (face === 'top') return cfg.top ?? cfg.side ?? [0, 0];
  if (face === 'bottom') return cfg.bottom ?? cfg.side ?? [0, 0];
  return cfg.side ?? cfg.top ?? [0, 0];
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToLum(hex: string): number {
  if (!hex.startsWith('#') || hex.length < 7) return 128;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return Math.round(r * 0.299 + g * 0.587 + b * 0.114);
}

// Hand-crafted 16x16 authentic Minecraft-style pixel-art matrices for ALL items & tools!
// Exported so both 2D atlas AND 3D extruded held/dropped meshes share exact pixel-for-pixel truth.
export interface PixelArtSpec {
  palette: Record<string, string>;
  rows: string[]; // 16 rows of 16 chars
}

export const ITEM_PIXEL_ART: Record<string, PixelArtSpec> = {
  ...NEW_ITEM_PIXEL_ART,
  pickaxe: {
    palette: {
      O: '#1e1f24',
      S: '#8f969e',
      L: '#bcc3ca',
      W: '#f0f4f8',
      D: '#5d636b',
      b: '#4a2e16',
      w: '#7d5027',
      h: '#a6703c',
    },
    rows: [
      '................',
      '......OOOOO.....',
      '.....OLWWWLOO...',
      '....OSLSSLWSLO..',
      '....ODSOOOSLLSO.',
      '....OO...ODShLO.',
      '.........OwbDSO.',
      '........OwbOSSO.',
      '.......OwbO.ODO.',
      '......OwbO..OSO.',
      '.....OwbO...ODO.',
      '....OwbO....OO..',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
    ],
  },
  axe: {
    palette: {
      O: '#1e1f24',
      S: '#8c939b',
      L: '#b9c1c9',
      W: '#eef3f7',
      D: '#5c626a',
      b: '#4a2e16',
      w: '#7d5027',
      h: '#a6703c',
    },
    rows: [
      '................',
      '........OOOOO...',
      '.......OLWWLLO..',
      '......OLWWSSSLO.',
      '......OSLSSDSLO.',
      '......OOhwOSLSO.',
      '.......OwbOSDSO.',
      '......OwbOOOSO..',
      '.....OwbO..OOO..',
      '....OwbO........',
      '...OwbO.........',
      '..OwbO..........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
      '................',
    ],
  },
  sword: {
    palette: {
      O: '#1c2026',
      B: '#cbd5e1',
      W: '#ffffff',
      M: '#94a3b8',
      D: '#475569',
      g: '#3f6212',
      G: '#64748b',
      b: '#452611',
      w: '#7c4b23',
      h: '#a86f3a',
    },
    rows: [
      '.............OOO',
      '............OBWO',
      '...........OBWBO',
      '..........OBWBMO',
      '.........OBWBMO.',
      '........OBWBMO..',
      '.......OBWBMO...',
      '..OO..OBWBMO....',
      '..OGOOBWBMO.....',
      '...OGGMBMO......',
      '...ODGGMO.......',
      '...OwbGGO.......',
      '..OwhbOGGO......',
      '.OwbO..OGDO.....',
      'ODGO....OO......',
      'OOO.............',
    ],
  },
  emerald: {
    palette: {
      O: '#06331b',
      D: '#04783a',
      M: '#10b958',
      L: '#4ade80',
      W: '#d1fae5',
    },
    rows: [
      '................',
      '......OOOO......',
      '.....OMLLMO.....',
      '....OMLWWMDO....',
      '...OMLWLLLMDO...',
      '...OMLLLLLMDO...',
      '...OMLLMMMDDO...',
      '...OMLMMMMDDO...',
      '...OMMMMMDDDO...',
      '...ODMMMMDDDO...',
      '....ODMMDDDO....',
      '.....ODDDDO.....',
      '......OOOO......',
      '................',
      '................',
      '................',
    ],
  },
  diamond: {
    palette: {
      O: '#0c3b47',
      D: '#0891b2',
      M: '#22d3ee',
      L: '#67e8f9',
      W: '#ecfeff',
    },
    rows: [
      '................',
      '......OOOO......',
      '....OOMLLLOO....',
      '...OMLWWWLLMO...',
      '..OMLWLLLLLMDO..',
      '..OMLLLLLLMMDO..',
      '..OMLLMMMMMDDO..',
      '..ODMMMMMMMDDO..',
      '...ODMMMMMDDO...',
      '....ODMMMMDO....',
      '.....ODDMDO.....',
      '......ODDO......',
      '.......OO.......',
      '................',
      '................',
      '................',
    ],
  },
  stick: {
    palette: {
      O: '#2e1a0b',
      b: '#4f3016',
      w: '#7a4d24',
      h: '#a16b36',
    },
    rows: [
      '................',
      '............OO..',
      '...........OwhO.',
      '..........OwhbO.',
      '.........OwhbO..',
      '........OwhbO...',
      '.......OwhbO....',
      '......OwhbO.....',
      '.....OwhbO......',
      '....OwhbO.......',
      '...OwhbO........',
      '..OwhbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
      '................',
    ],
  },
  coal: {
    palette: {
      O: '#0d0e11',
      D: '#1d1f26',
      M: '#2d313b',
      L: '#474d5c',
      H: '#656d80',
    },
    rows: [
      '................',
      '.....OOOOOO.....',
      '....OMMMMLOO....',
      '...OMMLHLMDOO...',
      '..OMLHLMMMDMDO..',
      '..OMMMMMMMDMDO..',
      '..ODMMMMDDDMDO..',
      '..ODMMDDDDMMDO..',
      '..ODDDDDDMDDDO..',
      '...ODDDMMDDDDO..',
      '....ODDDDDDOO...',
      '.....OOOOOO.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  iron_ingot: {
    palette: {
      O: '#36393f',
      D: '#7f8691',
      M: '#b6bcc4',
      L: '#dde2e8',
      W: '#ffffff',
    },
    rows: [
      '................',
      '................',
      '................',
      '.......OOOOO....',
      '.....OOMLLWLO...',
      '...OOMLWWWWLMO..',
      '..OMLWWLLLMMMO..',
      '..OMLLLLMMMMDO..',
      '..ODMMMMMMMDDO..',
      '..ODMMMDDDDDDO..',
      '...ODDDDDDDOO...',
      '....OOOOOOO.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  raw_meat: {
    palette: {
      O: '#33170b',
      B: '#f5ead6',
      b: '#d6c5a9',
      D: '#5e2412',
      M: '#9c3e1b',
      L: '#cf5c2c',
      H: '#ed8953',
      F: '#f3d1bf',
    },
    rows: [
      '................',
      '................',
      '......OOOOOO....',
      '....OOMHHHLMO...',
      '...OMHLLLMLDMO..',
      '..OMLLMMMLLDMDO.',
      '..OMLMMFFMDMMDO.',
      '.OBOMMMFFMMMDDO.',
      'OBbOMMMDDMMMDO..',
      'OBBOODDDDDDDO...',
      '.OO..OOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  cooked_meat: {
    palette: {
      O: '#261108', B: '#e8d8bc', b: '#bfb094', D: '#401c0e', M: '#6e3116', L: '#9c4a21', H: '#c97136',
    },
    rows: [
      '................',
      '................',
      '......OOOOOO....',
      '....OOMHHHLMO...',
      '...OMHLLLMLDMO..',
      '..OMLLMMMLLDMDO.',
      '..OMLMMLLMDMMDO.',
      '.OBOMMMMMMMMDDO.',
      'OBbOMMMDDMMMDO..',
      'OBBOODDDDDDDO...',
      '.OO..OOOOOOO....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  raw_iron: {
    palette: { O: '#3b2e26', D: '#8c6e5b', M: '#c4a38a', L: '#e6cfc0', W: '#fff5ee' },
    rows: [
      '................',
      '.....OOOO.......',
      '....OMLLMO.OO...',
      '...OMLWLLMMLLO..',
      '..OMLLMMMLWLMDO.',
      '..ODMMOOOMMMMDO.',
      '...OO.OMLLMMDDO.',
      '..OO.OMLWLMMDDO.',
      '.OMLOMMMMMMDDDO.',
      '.ODMMMMMMMMDDO..',
      '..ODDDMMDDDDO...',
      '...OOODDDDOO....',
      '.....OOOOOO.....',
      '................',
      '................',
      '................',
    ],
  },
  raw_gold: {
    palette: { O: '#4a3104', D: '#b0780c', M: '#f0b41f', L: '#ffe066', W: '#fffbe0' },
    rows: [
      '................',
      '.....OOOO.......',
      '....OMLLMO.OO...',
      '...OMLWLLMMLLO..',
      '..OMLLMMMLWLMDO.',
      '..ODMMOOOMMMMDO.',
      '...OO.OMLLMMDDO.',
      '..OO.OMLWLMMDDO.',
      '.OMLOMMMMMMDDDO.',
      '.ODMMMMMMMMDDO..',
      '..ODDDMMDDDDO...',
      '...OOODDDDOO....',
      '.....OOOOOO.....',
      '................',
      '................',
      '................',
    ],
  },
  raw_copper: {
    palette: { O: '#3d1d12', D: '#964728', M: '#d96e3d', L: '#f59e67', G: '#49a892' },
    rows: [
      '................',
      '.....OOOO.......',
      '....OMGLMO.OO...',
      '...OMLLLLMMGLO..',
      '..OMLLMMMLLLMDO.',
      '..ODMMOOOMMMMDO.',
      '...OO.OMLGMMDDO.',
      '..OO.OMLLLMMDDO.',
      '.OMLOMMMMMMDDDO.',
      '.ODMMMGMMMMDDO..',
      '..ODDDMMDDDDO...',
      '...OOODDDDOO....',
      '.....OOOOOO.....',
      '................',
      '................',
      '................',
    ],
  },
  gold_ingot: {
    palette: { O: '#523402', D: '#b57c05', M: '#f2b818', L: '#ffe366', W: '#fffce0' },
    rows: [
      '................',
      '................',
      '................',
      '.......OOOOO....',
      '.....OOMLLWLO...',
      '...OOMLWWWWLMO..',
      '..OMLWWLLLMMMO..',
      '..OMLLLLMMMMDO..',
      '..ODMMMMMMMDDO..',
      '..ODMMMDDDDDDO..',
      '...ODDDDDDDOO...',
      '....OOOOOOO.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  copper_ingot: {
    palette: { O: '#421d10', D: '#944324', M: '#cf6d3e', L: '#f09b6c', W: '#ffd2b8' },
    rows: [
      '................',
      '................',
      '................',
      '.......OOOOO....',
      '.....OOMLLWLO...',
      '...OOMLWWWWLMO..',
      '..OMLWWLLLMMMO..',
      '..OMLLLLMMMMDO..',
      '..ODMMMMMMMDDO..',
      '..ODMMMDDDDDDO..',
      '...ODDDDDDDOO...',
      '....OOOOOOO.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  charcoal: {
    palette: { O: '#120e0b', D: '#241c17', M: '#3a2e25', L: '#574638', H: '#78604e' },
    rows: [
      '................',
      '.....OOOOOO.....',
      '....OMMMMLOO....',
      '...OMMLHLMDOO...',
      '..OMLHLMMMDMDO..',
      '..OMMMMMMMDMDO..',
      '..ODMMMMDDDMDO..',
      '..ODMMDDDDMMDO..',
      '..ODDDDDDMDDDO..',
      '...ODDDMMDDDDO..',
      '....ODDDDDDOO...',
      '.....OOOOOO.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  fallen_leaf: {
    palette: { O: '#3b210e', D: '#783f15', M: '#b5631e', L: '#e08e2d', Y: '#f5be47', G: '#6b8c2a' },
    rows: [
      '................',
      '...........OO...',
      '.........OOYLO..',
      '.......OOYLLMO..',
      '.....OOMYLLMMO..',
      '....OMMLLMDMDO..',
      '...OMGLMMDMDO...',
      '..OMMGLDMDDO....',
      '..ODMMMDMDO.....',
      '..ODDDMDDO......',
      '...OOMDDO.......',
      '...OMOOO........',
      '..OO............',
      '.OO.............',
      '................',
      '................',
    ],
  },
  bucket: {
    palette: { O: '#2b2f36', D: '#6d7480', M: '#a5adb8', L: '#d7dde5', W: '#f8fafc', I: '#464b54' },
    rows: [
      '................',
      '................',
      '....OOOOOOOO....',
      '...OMWWWWWWMO...',
      '..OMLIIIIIIIMO..',
      '..OMDLIIIIILDMO.',
      '..OMDDLLLLLDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMLLMMDMDO.',
      '...ODMMMMMMDDO..',
      '...ODMMDDDDDDO..',
      '....ODDDDDDDO...',
      '.....OOOOOOO....',
      '................',
      '................',
    ],
  },
  water_bucket: {
    palette: { O: '#2b2f36', D: '#6d7480', M: '#a5adb8', L: '#d7dde5', W: '#f8fafc', b: '#1e6fd9', B: '#4ca6ff', c: '#a6dcff' },
    rows: [
      '................',
      '................',
      '....OOOOOOOO....',
      '...OMWWWWWWMO...',
      '..OMLBBccBBBMO..',
      '..OMDLbbbbLBDMO.',
      '..OMDDLLLLLDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMLLMMDMDO.',
      '...ODMMMMMMDDO..',
      '...ODMMDDDDDDO..',
      '....ODDDDDDDO...',
      '.....OOOOOOO....',
      '................',
      '................',
    ],
  },
  lava_bucket: {
    palette: { O: '#2b2f36', D: '#6d7480', M: '#a5adb8', L: '#d7dde5', W: '#f8fafc', r: '#b52205', o: '#ff6600', y: '#ffde38' },
    rows: [
      '................',
      '................',
      '....OOOOOOOO....',
      '...OMWWWWWWMO...',
      '..OMLooyyoooMO..',
      '..OMDLrroorLDMO.',
      '..OMDDLLLLLDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMMMMMDMDO.',
      '..OMDMMLLMMDMDO.',
      '...ODMMMMMMDDO..',
      '...ODMMDDDDDDO..',
      '....ODDDDDDDO...',
      '.....OOOOOOO....',
      '................',
      '................',
    ],
  },
  copper_pickaxe: {
    palette: { O: '#2e140b', S: '#cc6839', L: '#f09565', W: '#ffd0b3', D: '#8c3f1d', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '......OOOOO.....',
      '.....OLWWWLOO...',
      '....OSLSSLWSLO..',
      '....ODSOOOSLLSO.',
      '....OO...ODShLO.',
      '.........OwbDSO.',
      '........OwbOSSO.',
      '.......OwbO.ODO.',
      '......OwbO..OSO.',
      '.....OwbO...ODO.',
      '....OwbO....OO..',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
    ],
  },
  iron_pickaxe: {
    palette: { O: '#1f2329', S: '#aeb6bf', L: '#dce2e8', W: '#ffffff', D: '#6b727d', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '......OOOOO.....',
      '.....OLWWWLOO...',
      '....OSLSSLWSLO..',
      '....ODSOOOSLLSO.',
      '....OO...ODShLO.',
      '.........OwbDSO.',
      '........OwbOSSO.',
      '.......OwbO.ODO.',
      '......OwbO..OSO.',
      '.....OwbO...ODO.',
      '....OwbO....OO..',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
    ],
  },
  gold_pickaxe: {
    palette: { O: '#3d2702', S: '#eab308', L: '#fde047', W: '#fefce8', D: '#a16207', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '......OOOOO.....',
      '.....OLWWWLOO...',
      '....OSLSSLWSLO..',
      '....ODSOOOSLLSO.',
      '....OO...ODShLO.',
      '.........OwbDSO.',
      '........OwbOSSO.',
      '.......OwbO.ODO.',
      '......OwbO..OSO.',
      '.....OwbO...ODO.',
      '....OwbO....OO..',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
    ],
  },
  diamond_pickaxe: {
    palette: { O: '#083344', S: '#06b6d4', L: '#67e8f9', W: '#ecfeff', D: '#0e7490', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '......OOOOO.....',
      '.....OLWWWLOO...',
      '....OSLSSLWSLO..',
      '....ODSOOOSLLSO.',
      '....OO...ODShLO.',
      '.........OwbDSO.',
      '........OwbOSSO.',
      '.......OwbO.ODO.',
      '......OwbO..OSO.',
      '.....OwbO...ODO.',
      '....OwbO....OO..',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
    ],
  },
  iron_axe: {
    palette: { O: '#1f2329', S: '#aeb6bf', L: '#dce2e8', W: '#ffffff', D: '#6b727d', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '........OOOOO...',
      '.......OLWWLLO..',
      '......OLWWSSSLO.',
      '......OSLSSDSLO.',
      '......OOhwOSLSO.',
      '.......OwbOSDSO.',
      '......OwbOOOSO..',
      '.....OwbO..OOO..',
      '....OwbO........',
      '...OwbO.........',
      '..OwbO..........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
      '................',
    ],
  },
  shovel: {
    palette: { O: '#1f2329', S: '#aeb6bf', L: '#dce2e8', W: '#ffffff', D: '#6b727d', b: '#4a2e16', w: '#7d5027', h: '#a6703c' },
    rows: [
      '................',
      '...........OOO..',
      '..........OLWWO.',
      '.........OSLWWLO',
      '.........OSLLSLO',
      '.........ODSSLO.',
      '........OwbOOO..',
      '.......OwbO.....',
      '......OwbO......',
      '.....OwbO.......',
      '....OwbO........',
      '...OwbO.........',
      '..OwbO..........',
      '..ObO...........',
      '..OO............',
      '................',
    ],
  },
  gold_sword: {
    palette: { O: '#3b2602', B: '#fde047', W: '#fefce8', M: '#eab308', D: '#a16207', G: '#ca8a04', b: '#452611', w: '#7c4b23', h: '#a86f3a' },
    rows: [
      '.............OOO',
      '............OBWO',
      '...........OBWBO',
      '..........OBWBMO',
      '.........OBWBMO.',
      '........OBWBMO..',
      '.......OBWBMO...',
      '..OO..OBWBMO....',
      '..OGOOBWBMO.....',
      '...OGGMBMO......',
      '...ODGGMO.......',
      '...OwbGGO.......',
      '..OwhbOGGO......',
      '.OwbO..OGDO.....',
      'ODGO....OO......',
      'OOO.............',
    ],
  },
  diamond_sword: {
    palette: { O: '#083344', B: '#67e8f9', W: '#ecfeff', M: '#06b6d4', D: '#0e7490', G: '#0891b2', b: '#452611', w: '#7c4b23', h: '#a86f3a' },
    rows: [
      '.............OOO',
      '............OBWO',
      '...........OBWBO',
      '..........OBWBMO',
      '.........OBWBMO.',
      '........OBWBMO..',
      '.......OBWBMO...',
      '..OO..OBWBMO....',
      '..OGOOBWBMO.....',
      '...OGGMBMO......',
      '...ODGGMO.......',
      '...OwbGGO.......',
      '..OwhbOGGO......',
      '.OwbO..OGDO.....',
      'ODGO....OO......',
      'OOO.............',
    ],
  },
};

export interface ProceduralAtlasResult {
  colorTexture: THREE.CanvasTexture;
  bumpTexture: THREE.CanvasTexture;
  crackTextures: THREE.CanvasTexture[];
  atlasDataURL: string;
  tileDataURLs: Map<string, string>;
}

let cachedAtlas: ProceduralAtlasResult | null = null;

function createCrackTextures(): THREE.CanvasTexture[] {
  const textures: THREE.CanvasTexture[] = [];
  const patterns: [number, number][][] = [
    [[7, 7], [8, 7], [8, 8]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [9, 8], [8, 9]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [9, 8], [10, 9], [8, 9], [7, 10]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [9, 8], [10, 9], [11, 9], [8, 9], [7, 10], [6, 11], [9, 6], [10, 5]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [9, 8], [10, 9], [11, 9], [12, 10], [8, 9], [7, 10], [6, 11], [5, 12], [9, 6], [10, 5], [11, 4], [5, 7], [4, 8]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [2, 3], [9, 8], [10, 9], [11, 9], [12, 10], [13, 11], [8, 9], [7, 10], [6, 11], [5, 12], [4, 13], [9, 6], [10, 5], [11, 4], [12, 3], [5, 7], [4, 8], [3, 9], [10, 7], [11, 7]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [2, 3], [1, 2], [9, 8], [10, 9], [11, 9], [12, 10], [13, 11], [14, 12], [8, 9], [7, 10], [6, 11], [5, 12], [4, 13], [3, 14], [9, 6], [10, 5], [11, 4], [12, 3], [13, 2], [5, 7], [4, 8], [3, 9], [2, 10], [10, 7], [11, 7], [12, 6], [7, 11], [8, 12], [9, 13]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [2, 3], [1, 2], [9, 8], [10, 9], [11, 9], [12, 10], [13, 11], [14, 12], [8, 9], [7, 10], [6, 11], [5, 12], [4, 13], [3, 14], [9, 6], [10, 5], [11, 4], [12, 3], [13, 2], [5, 7], [4, 8], [3, 9], [2, 10], [10, 7], [11, 7], [12, 6], [7, 11], [8, 12], [9, 13], [6, 4], [5, 2], [11, 11], [12, 13], [3, 6], [2, 5], [13, 8], [14, 7]],
    [[7, 7], [8, 7], [8, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [2, 3], [1, 2], [9, 8], [10, 9], [11, 9], [12, 10], [13, 11], [14, 12], [8, 9], [7, 10], [6, 11], [5, 12], [4, 13], [3, 14], [9, 6], [10, 5], [11, 4], [12, 3], [13, 2], [5, 7], [4, 8], [3, 9], [2, 10], [10, 7], [11, 7], [12, 6], [7, 11], [8, 12], [9, 13], [6, 4], [5, 2], [11, 11], [12, 13], [3, 6], [2, 5], [13, 8], [14, 7], [1, 8], [0, 8], [15, 8], [8, 1], [8, 0], [8, 14], [8, 15], [4, 11], [3, 12], [11, 2], [10, 1]],
    [[7, 7], [8, 7], [8, 8], [7, 8], [7, 6], [6, 6], [5, 5], [4, 4], [3, 3], [2, 3], [1, 2], [0, 1], [9, 8], [10, 9], [11, 9], [12, 10], [13, 11], [14, 12], [15, 13], [8, 9], [7, 10], [6, 11], [5, 12], [4, 13], [3, 14], [2, 15], [9, 6], [10, 5], [11, 4], [12, 3], [13, 2], [14, 1], [5, 7], [4, 8], [3, 9], [2, 10], [1, 11], [10, 7], [11, 7], [12, 6], [13, 5], [7, 11], [8, 12], [9, 13], [10, 14], [6, 4], [5, 2], [4, 0], [11, 11], [12, 13], [13, 15], [3, 6], [2, 5], [1, 4], [13, 8], [14, 7], [15, 6], [1, 8], [0, 8], [15, 8], [8, 1], [8, 0], [8, 14], [8, 15], [4, 11], [3, 12], [11, 2], [10, 1], [6, 13], [5, 14], [12, 12], [13, 13], [2, 1], [1, 0]],
  ];

  for (let stage = 0; stage < patterns.length; stage++) {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const cx = c.getContext('2d')!;
    cx.imageSmoothingEnabled = false;
    cx.clearRect(0, 0, 16, 16);
    for (const [x, y] of patterns[stage]) {
      cx.fillStyle = 'rgba(0,0,0,0.72)';
      cx.fillRect(x, y, 1, 1);
      if (stage >= 4 && x + 1 < 16 && (x + y) % 3 === 0) {
        cx.fillStyle = 'rgba(0,0,0,0.38)';
        cx.fillRect(x + 1, y, 1, 1);
      }
      if (stage >= 6 && y + 1 < 16 && (x * 2 + y) % 5 === 0) {
        cx.fillStyle = 'rgba(0,0,0,0.5)';
        cx.fillRect(x, y + 1, 1, 1);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    textures.push(tex);
  }
  return textures;
}

export function createProceduralAtlas(maxAnisotropy = 4): ProceduralAtlasResult {
  if (cachedAtlas) return cachedAtlas;

  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = ATLAS_SIZE;
  bumpCanvas.height = ATLAS_SIZE;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.imageSmoothingEnabled = false;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

  // Set a crisp 16x16 logical pixel (rendered as 2x2 texels in atlas)
  const px = (col: number, row: number, x: number, y: number, color: string, bumpVal?: number) => {
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
    ctx.fillStyle = color;
    ctx.fillRect(col * TILE_SIZE + x * SCALE, row * TILE_SIZE + y * SCALE, SCALE, SCALE);
    const bv = bumpVal ?? hexToLum(color);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(col * TILE_SIZE + x * SCALE, row * TILE_SIZE + y * SCALE, SCALE, SCALE);
  };

  const clearTile = (col: number, row: number) => {
    ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  };

  const drawMatrix = (col: number, row: number, spec: PixelArtSpec, bumpOffset = 0) => {
    clearTile(col, row);
    for (let y = 0; y < 16; y++) {
      const line = spec.rows[y] ?? '';
      for (let x = 0; x < 16; x++) {
        const ch = line[x];
        if (!ch || ch === '.') continue;
        const c = spec.palette[ch];
        if (c) px(col, row, x, y, c, Math.max(0, Math.min(255, hexToLum(c) + bumpOffset)));
      }
    }
  };

  const drawPatternNoise = (
    col: number,
    row: number,
    palette: string[],
    weights: number[],
    seed: number,
    bumpBoost = 0
  ) => {
    const r = seededRand(seed);
    const totalW = weights.reduce((a, b) => a + b, 0);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        let v = r() * totalW;
        let idx = 0;
        for (let i = 0; i < weights.length; i++) {
          v -= weights[i];
          if (v <= 0) {
            idx = i;
            break;
          }
        }
        const c = palette[idx];
        px(col, row, x, y, c, Math.max(0, Math.min(255, hexToLum(c) + bumpBoost)));
      }
    }
  };

  // Helper: authentic Minecraft cobblestone/stone base with layered horizontal cracks
  const drawStoneGrid = (col: number, row: number, seed: number) => {
    const stonePal = ['#7d7d7d', '#868686', '#727272', '#6a6a6a', '#909090'];
    const r = seededRand(seed);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        // Subtle organic horizontal stone strata
        const streak = Math.sin(x * 0.65 + y * 1.1) * 0.4 + Math.cos(y * 1.3) * 0.4;
        const n = r();
        let c = stonePal[0];
        if (n < 0.14 || streak < -0.58) c = '#686868';
        else if (n < 0.34) c = '#757575';
        else if (n > 0.86 || streak > 0.62) c = '#8f8f8f';
        else if (n > 0.68) c = '#838383';
        px(col, row, x, y, c);
      }
    }
    // Authentic darker pixel seams
    const seams: [number, number, number][] = [
      [1, 3, 4],
      [7, 6, 5],
      [2, 10, 4],
      [9, 13, 4],
      [0, 14, 3],
    ];
    for (const [sx, sy, len] of seams) {
      for (let i = 0; i < len; i++) {
        px(col, row, (sx + i) % 16, sy, '#5b5b5b', 62);
        if (sy > 0) px(col, row, (sx + i) % 16, sy - 1, '#949494', 170);
      }
    }
  };

  // === ROW 0: Authentic Classic Minecraft Terrain & Ores ===

  // (0,0) DIRT (authentic warm Minecraft dirt with pebbles)
  drawPatternNoise(0, 0, ['#866043', '#79553a', '#6d4c33', '#966c4a', '#593d29', '#7f7f7f'], [32, 24, 18, 16, 8, 2], 101);
  // Subtle organic soil clumps
  for (const [x, y] of [[2, 3], [3, 3], [11, 2], [12, 2], [6, 9], [7, 9], [1, 13], [13, 12]]) {
    px(0, 0, x, y, '#a17552', 165);
    px(0, 0, x, y + 1, '#5d402a', 72);
  }

  // (1,0) GRASS TOP (authentic lush Minecraft green with pixel tuft texture)
  drawPatternNoise(1, 0, ['#5f9e36', '#6eb03c', '#538e2e', '#7ec045', '#4c802a'], [30, 26, 20, 16, 8], 102, 12);
  for (const [x, y] of [[2, 2], [7, 4], [12, 3], [4, 10], [10, 11], [14, 14], [1, 7], [9, 7]]) {
    px(1, 0, x, y, '#8cd04e', 200);
    px(1, 0, x, y + 1, '#477826', 85);
  }

  // (2,0) GRASS SIDE (classic Minecraft overhanging scalloped turf on dirt!)
  drawPatternNoise(2, 0, ['#866043', '#79553a', '#6d4c33', '#966c4a', '#593d29'], [32, 24, 18, 18, 8], 103);
  const grassDrops = [3, 4, 3, 2, 3, 5, 4, 3, 2, 4, 5, 3, 2, 3, 4, 3];
  for (let x = 0; x < 16; x++) {
    const drop = grassDrops[x];
    for (let y = 0; y < drop; y++) {
      let c = (x + y) % 3 === 0 ? '#7ec045' : (x * 2 + y) % 4 === 0 ? '#538e2e' : '#66a839';
      if (y === 0 && x % 2 === 0) c = '#8cd04e';
      if (y === drop - 1) c = '#487926';
      px(2, 0, x, y, c, y === drop - 1 ? 92 : 182);
    }
    // Contact shadow right under the turf lip!
    px(2, 0, x, drop, '#4e3522', 64);
  }

  // (3,0) STONE
  drawStoneGrid(3, 0, 105);

  // (4,0) OAK LOG SIDE (authentic striped dark/warm brown bark)
  const barkColors = ['#4d3925', '#685033', '#5a432b', '#3f2e1d', '#73583a'];
  const rBark = seededRand(107);
  for (let x = 0; x < 16; x++) {
    const colBase = x % 4 === 0 ? 3 : x % 4 === 1 ? 0 : x % 4 === 2 ? 1 : 2;
    for (let y = 0; y < 16; y++) {
      let ci = colBase;
      const n = rBark();
      if (n < 0.16) ci = 3;
      else if (n > 0.84) ci = 4;
      else if (n > 0.62) ci = 1;
      px(4, 0, x, y, barkColors[ci], 68 + ci * 22);
    }
  }

  // (5,0) OAK LOG TOP (concentric crisp Minecraft growth rings!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const edgeDist = Math.min(x, y, 15 - x, 15 - y);
      let c = '#b5925d';
      if (edgeDist === 0) c = '#4d3925';
      else if (edgeDist === 1) c = '#6e5332';
      else if (edgeDist === 2) c = '#c4a26a';
      else if (edgeDist === 3) c = '#9d7c49';
      else if (edgeDist === 4) c = '#c8a66e';
      else if (edgeDist === 5) c = '#987544';
      else if (edgeDist === 6) c = '#c2a067';
      else c = '#876639';
      if ((x + y) % 5 === 0 && edgeDist > 1 && edgeDist < 7) c = '#ab8853';
      px(5, 0, x, y, c);
    }
  }

  // Authentic Minecraft Java 16x16 leaf-cluster matrices (seamless tiling, clean 2px sky gaps, zero pinhole pepper dots!)
  // '0' = deep interior shadow, '1' = dark leaf edge, '2' = mid leaf body, '3' = sunlit leaf tip, '.' = clean cutout window
  const MC_LEAF_OAK = [
    '223210012321..12',
    '3332111233321123',
    '23210..012210122',
    '1100123100101231',
    '0123233210123320',
    '1233222101233211',
    '012210..122110..',
    '1001123210001232',
    '2123233212322332',
    '3233212103332121',
    '1221001012210010',
    '..012321..012321',
    '1012332101123320',
    '2123221012232211',
    '1011001211011001',
    '21..12332001..23',
  ];
  const MC_LEAF_SPRUCE = [
    '1210..123210..12',
    '2321012321101232',
    '1210121210012121',
    '0101231001231001',
    '..123210123210..',
    '1223211223211210',
    '0121001212100121',
    '1001232100123210',
    '2123210..1232101',
    '1232101212321012',
    '0121012321210123',
    '..01232100012321',
    '1212321012123210',
    '2321210123212101',
    '1210012312100123',
    '01..123201..1232',
  ];
  const MC_LEAF_SAKURA = [
    '23321123321..232',
    '3333223333212333',
    '2332101232101232',
    '11210..011011210',
    '1232123212322321',
    '2333233323332332',
    '2332123212321232',
    '0110..01100110..',
    '1232123321232123',
    '2333233332333233',
    '1232123321232123',
    '..01101210011012',
    '2321233212322332',
    '3332333323332333',
    '2321123212321232',
    '110..0110110..01',
  ];
  const MC_LEAF_ACACIA = [
    '23321..012321..2',
    '1232100123321012',
    '0110123212210123',
    '..01233210012332',
    '232123210..12321',
    '3332110123211101',
    '12210..1233210..',
    '0101232122101232',
    '1232332101123321',
    '2332121002332121',
    '12210..012210010',
    '..0123321001..23',
    '1212332101232123',
    '2321221012332112',
    '1210001221210001',
    '01..12332001..12',
  ];
  const MC_LEAF_PALM = [
    '23321..123321..2',
    '3332112333211233',
    '1221001222100122',
    '0110122100101221',
    '..123321123321..',
    '1233321223332112',
    '2332100123321001',
    '0110123211101232',
    '1232333212323332',
    '2332232102332232',
    '12210010..122100',
    '0101232101012321',
    '1232332112323321',
    '2332121012332121',
    '12210..012210..0',
    '0110123201101232',
  ];
  const darkenHex = (hex: string, factor: number): string => {
    const clean = hex.startsWith('#') ? hex.slice(1) : hex;
    const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  };
  const drawMinecraftLeaves = (
    col: number,
    row: number,
    deep: string,
    dark: string,
    mid: string,
    hi: string,
    pattern: string[] = MC_LEAF_OAK,
    coreCol?: number
  ) => {
    clearTile(col, row);
    const pal: Record<string, string> = { '0': deep, '1': dark, '2': mid, '3': hi };
    const bumpMap: Record<string, number> = { '0': 85, '1': 125, '2': 168, '3': 208 };
    for (let y = 0; y < 16; y++) {
      const line = pattern[y];
      for (let x = 0; x < 16; x++) {
        const ch = line[x];
        if (ch !== '.' && pal[ch]) {
          px(col, row, x, y, pal[ch], bumpMap[ch]);
        }
      }
    }
    if (coreCol !== undefined) {
      const coreDeep = darkenHex(deep, 0.56);
      const corePal: Record<string, string> = {
        '.': coreDeep,
        '0': coreDeep,
        '1': deep,
        '2': dark,
        '3': mid,
      };
      const coreBump: Record<string, number> = { '.': 55, '0': 65, '1': 88, '2': 118, '3': 142 };
      for (let y = 0; y < 16; y++) {
        const line = pattern[(y + 3) & 15];
        for (let x = 0; x < 16; x++) {
          const ch = line[(x + 5) & 15];
          px(coreCol, 12, x, y, corePal[ch] ?? coreDeep, coreBump[ch] ?? 65);
        }
      }
    }
  };
  const leafPattern = MC_LEAF_OAK;

  // (6,0) OAK LEAVES (100% authentic Minecraft oak leaves palette)
  drawMinecraftLeaves(6, 0, '#275c11', '#3b821a', '#55ab27', '#73cb3b', MC_LEAF_OAK, 12);

  // (7,0) SAND (authentic silky rippled Minecraft desert sand)
  drawPatternNoise(7, 0, ['#dbd0a1', '#e6dca9', '#cfc28f', '#eee5ba', '#c4b680'], [32, 24, 20, 16, 8], 110);
  for (let x = 0; x < 16; x++) {
    px(7, 0, x, (x % 4 === 0 ? 5 : 4), '#cfc28f', 150);
    px(7, 0, x, (x % 4 === 0 ? 12 : 11), '#eee5ba', 195);
  }

  // (8,0) CLEAR WATER (vibrant crystalline turquoise-cerulean Minecraft waves)
  clearTile(8, 0);
  const rWat = seededRand(111);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const wave = Math.sin(x * 0.78 + y * 0.52) + Math.cos(y * 1.1 - x * 0.42);
      const crest = Math.sin(x * 1.3 - y * 0.9);
      const n = rWat();
      let c = 'rgba(26, 152, 228, 0.74)';
      if (wave > 0.95 && crest > 0.35) c = 'rgba(182, 240, 255, 0.84)';
      else if (wave > 0.5 || n > 0.9) c = 'rgba(72, 198, 248, 0.76)';
      else if (wave < -0.75) c = 'rgba(16, 108, 196, 0.80)';
      px(8, 0, x, y, c, 128);
    }
  }

  // Ores (9..13, 0): authentic Minecraft embedded mineral clusters with crisp specular pixel!
  const drawOre = (
    col: number,
    row: number,
    dark: string,
    mid: string,
    light: string,
    spec: string,
    clusters: [number, number, number, number][],
    seed: number
  ) => {
    drawStoneGrid(col, row, seed);
    for (const [ox, oy, w, h] of clusters) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          let c = mid;
          if (dx === 0 && dy === 0) c = spec;
          else if (dy === 0 || dx === 0) c = light;
          else if (dx === w - 1 || dy === h - 1) c = dark;
          px(col, row, ox + dx, oy + dy, c, c === spec ? 245 : c === light ? 220 : 185);
        }
      }
      // Dark crevice beneath ore nugget for authentic Minecraft relief!
      for (let dx = 0; dx < w; dx++) {
        px(col, row, ox + dx, oy + h, '#525252', 64);
      }
    }
  };
  drawOre(9, 0, '#101214', '#1f2329', '#383e47', '#555d69', [[2, 2, 3, 2], [9, 3, 4, 2], [4, 7, 3, 3], [10, 9, 4, 3], [2, 12, 3, 2]], 112);
  drawOre(10, 0, '#8a5a3a', '#c9936e', '#e2b591', '#f7dec8', [[2, 3, 3, 2], [10, 2, 3, 2], [5, 7, 4, 2], [10, 10, 3, 3], [2, 11, 3, 2]], 113);
  drawOre(11, 0, '#b87d0d', '#ebba1a', '#ffe34d', '#fff7ad', [[3, 2, 3, 2], [10, 4, 3, 3], [2, 8, 3, 2], [8, 10, 4, 2], [12, 12, 2, 2]], 114);
  drawOre(12, 0, '#0d7e8a', '#1ccad8', '#6cf2f7', '#dbfeff', [[2, 2, 3, 3], [10, 3, 3, 2], [6, 7, 3, 3], [11, 10, 3, 3], [2, 11, 2, 2]], 115);
  drawOre(13, 0, '#0b6e2e', '#17c253', '#61f58f', '#d9ffe3', [[3, 2, 2, 3], [10, 3, 3, 3], [5, 8, 2, 3], [11, 11, 2, 3], [2, 12, 2, 2]], 116);

  // (14,0) BEDROCK (crisp high-contrast Minecraft mosaic)
  drawPatternNoise(14, 0, ['#1b1b1d', '#343538', '#525459', '#6e7178', '#0d0d0f'], [26, 26, 22, 12, 14], 117);

  // (15,0) CRAFTING TABLE TOP (authentic 3x3 grid + wooden trim!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || y === 0 || x === 15 || y === 15;
      if (border) {
        px(15, 0, x, y, (x + y) % 2 === 0 ? '#5c3c1e' : '#4a2f16', 90);
      } else if (x === 5 || x === 10 || y === 5 || y === 10) {
        px(15, 0, x, y, '#4a2e16', 75);
      } else {
        px(15, 0, x, y, (x + y * 3) % 4 === 0 ? '#c49052' : '#b27d43', 155);
      }
    }
  }
  // (16,0) CRAFTING TABLE SIDE (oak planks with crisp pixel saw, hammer & pincers!)
  const drawPlanksBase = (col: number, row: number, seed: number) => {
    const pal = ['#b88d56', '#a87d47', '#c49b63', '#996f3d'];
    const r = seededRand(seed);
    for (let y = 0; y < 16; y++) {
      const seamY = y % 4 === 0;
      const highlightY = y % 4 === 1;
      for (let x = 0; x < 16; x++) {
        const vertSeam = (y < 4 && x === 7) || (y >= 4 && y < 8 && x === 13) || (y >= 8 && y < 12 && x === 4) || (y >= 12 && x === 11);
        if (seamY || vertSeam) px(col, row, x, y, '#694722', 68);
        else if (highlightY) px(col, row, x, y, '#cfa770', 180);
        else px(col, row, x, y, pal[Math.floor(r() * pal.length)], 140);
      }
    }
  };
  drawPlanksBase(16, 0, 119);
  // Dark wooden rim
  for (let x = 0; x < 16; x++) {
    px(16, 0, x, 0, '#5a3a1a', 90);
    px(16, 0, x, 1, '#472c12', 78);
  }
  // Hanging saw & hammer icons
  for (const [x, y] of [[3, 5], [4, 5], [4, 6], [4, 7], [4, 8], [4, 9], [4, 10], [5, 10], [5, 9], [5, 8], [5, 7], [5, 6]]) {
    px(16, 0, x, y, x === 3 ? '#5c3416' : '#cbd5e1', 190);
  }
  for (const [x, y] of [[10, 5], [11, 5], [12, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10]]) {
    px(16, 0, x, y, y === 5 ? '#94a3b8' : '#5c3416', 180);
  }

  // === ROW 1: Building, TNT, Snow, Ice, Desert, Swamp & Flora ===

  // (0,1) OAK PLANKS
  drawPlanksBase(0, 1, 201);

  // (2,1) TNT SIDE (crisp authentic Minecraft red sticks + white band + pixel "TNT"!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (y >= 5 && y <= 10) {
        px(2, 1, x, y, y === 5 || y === 10 ? '#dcdcd2' : '#f4f4ed', 170);
      } else {
        const stripe = x % 4 === 0;
        const shade = (y === 0 || y === 15) ? '#8f1d17' : stripe ? '#ad261e' : '#db372c';
        px(2, 1, x, y, shade, stripe ? 100 : 155);
      }
    }
  }
  // Pixel-art "TNT" letters centered on the white band (rows 6..9)
  const tntFont = [
    '.###.#..#.###...',
    '..#..##.#..#....',
    '..#..#.##..#....',
    '..#..#..#..#....',
  ];
  for (let dy = 0; dy < 4; dy++) {
    for (let dx = 0; dx < 16; dx++) {
      if (tntFont[dy][dx] === '#') px(2, 1, dx, 6 + dy, '#151517', 50);
    }
  }

  // (3,1) TNT TOP (bundle ends + central fuse!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const center = x >= 6 && x <= 9 && y >= 6 && y <= 9;
      if (center) px(3, 1, x, y, x === 7 && y === 7 ? '#fef08a' : '#26282e', 190);
      else px(3, 1, x, y, (x % 4 === 0 || y % 4 === 0) ? '#8f1d17' : '#d63329', 140);
    }
  }
  // (4,1) TNT BOTTOM
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      px(4, 1, x, y, (x % 4 === 0 || y % 4 === 0) ? '#7a1712' : '#b82921', 120);
    }
  }

  // (5,1) SNOW
  drawPatternNoise(5, 1, ['#f7fbff', '#eef4fa', '#ffffff', '#e0ebf5'], [36, 26, 24, 14], 205);

  // (6,1) SNOW GRASS SIDE
  drawPatternNoise(6, 1, ['#866043', '#79553a', '#6d4c33', '#966c4a'], [34, 24, 22, 20], 206);
  const snowDrops = [4, 5, 4, 3, 5, 6, 4, 3, 4, 5, 6, 4, 3, 4, 5, 4];
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < snowDrops[x]; y++) {
      px(6, 1, x, y, y === snowDrops[x] - 1 ? '#d7e5f2' : '#f7fbff', 210);
    }
    px(6, 1, x, snowDrops[x], '#4f3622', 64);
  }

  // (7,1) ICE (authentic translucent pale blue with crisp diagonal sheen lines)
  clearTile(7, 1);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || y === 0 || x === 15 || y === 15;
      const diag1 = x + y === 6 || x + y === 7;
      const diag2 = x + y === 18 || x + y === 19;
      if (border) px(7, 1, x, y, 'rgba(196, 236, 255, 0.9)');
      else if (diag1 || diag2) px(7, 1, x, y, 'rgba(235, 250, 255, 0.92)');
      else px(7, 1, x, y, (x + y) % 3 === 0 ? 'rgba(145, 204, 244, 0.85)' : 'rgba(125, 188, 236, 0.85)');
    }
  }

  // (8,1) CACTUS SIDE (authentic ribbed Minecraft cactus + white spines)
  clearTile(8, 1);
  for (let y = 0; y < 16; y++) {
    for (let x = 1; x < 15; x++) {
      const rib = x === 1 || x === 4 || x === 8 || x === 11 || x === 14;
      const dark = x === 4 || x === 11;
      px(8, 1, x, y, dark ? '#1f5422' : rib ? '#388539' : (x + y) % 5 === 0 ? '#5ea64b' : '#4a8f3b');
    }
  }
  for (const [x, y] of [[2, 2], [6, 5], [10, 3], [13, 8], [3, 11], [9, 13], [12, 14]]) {
    px(8, 1, x, y, '#0e2910', 80);
    if (x + 1 < 15) px(8, 1, x + 1, y, '#dce6c8', 210);
  }

  // (9,1) CACTUS TOP
  clearTile(9, 1);
  for (let y = 1; y < 15; y++) {
    for (let x = 1; x < 15; x++) {
      const edge = x === 1 || y === 1 || x === 14 || y === 14;
      px(9, 1, x, y, edge ? '#266127' : (x + y) % 3 === 0 ? '#5ea64b' : '#468a38');
    }
  }

  // (10,1) DEAD BUSH (crisp 16x16 branching twigs)
  drawMatrix(10, 1, {
    palette: { D: '#543519', M: '#7a522a', L: '#9c6c3b' },
    rows: [
      '................',
      '..D......L......',
      '..MD....ML..D...',
      '...MD..ML..MD...',
      '....MD.M..MD....',
      '.L...MMM.MD.....',
      '.LM..DM.MD..L...',
      '..LM.DM.M..ML...',
      '...LMDMMM.ML....',
      '....DMMD.ML.....',
      '.....DMDDL......',
      '.....DMMD.......',
      '......MM........',
      '......DM........',
      '......DM........',
      '......DD........',
    ],
  });

  // (11,1) SWAMP WATER (luminous jade-teal marsh water with soft turquoise shimmer)
  clearTile(11, 1);
  const rSW = seededRand(211);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const wave = Math.sin(x * 0.72 + y * 0.58) + Math.cos(y * 1.12 - x * 0.35);
      const n = rSW();
      let c = 'rgba(28, 132, 122, 0.74)';
      if (wave > 0.95 || n > 0.9) c = 'rgba(116, 206, 188, 0.78)';
      else if (wave > 0.25) c = 'rgba(48, 162, 146, 0.74)';
      else if (wave < -0.8) c = 'rgba(18, 96, 92, 0.80)';
      px(11, 1, x, y, c, 128);
    }
  }

  // (12,1) SWAMP GRASS TOP
  drawPatternNoise(12, 1, ['#4f7036', '#5d803e', '#405e2c', '#6c8f46', '#365024'], [30, 26, 20, 14, 10], 212, 10);

  // (13,1) MUD (authentic Minecraft dark wet mangrove mud!)
  drawPatternNoise(13, 1, ['#3c3836', '#322f2d', '#474240', '#2b2827', '#524c49'], [30, 26, 20, 14, 10], 213);

  // (29,1) SWAMP GRASS SIDE
  drawPatternNoise(29, 1, ['#3c3836', '#322f2d', '#474240', '#2b2827'], [32, 26, 22, 20], 214);
  for (let x = 0; x < 16; x++) {
    const drop = grassDrops[(x + 4) % 16];
    for (let y = 0; y < drop; y++) {
      px(29, 1, x, y, y === drop - 1 ? '#365024' : (x + y) % 2 === 0 ? '#5d803e' : '#4a6b32', 175);
    }
    px(29, 1, x, drop, '#211e1d', 60);
  }

  // (14,1) MOSSY LOG (oak bark overlaid with lush emerald moss cushions!)
  const rML = seededRand(216);
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 16; y++) {
      const ci = x % 4 === 0 ? 3 : x % 4 === 2 ? 1 : 0;
      px(14, 1, x, y, barkColors[ci], 90);
    }
  }
  const mossMask = [
    '..###....#####..',
    '.#####...######.',
    '..####....####..',
    '...##......##...',
    '................',
    '###.............',
    '#####.......###.',
    '####.......#####',
    '.##........####.',
    '............##..',
    '......####......',
    '.....######.....',
    '.....#####......',
    '......###.......',
    '................',
    '..###.......##..',
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (mossMask[y][x] === '#') {
        const v = rML();
        px(14, 1, x, y, v > 0.65 ? '#7ec445' : v > 0.3 ? '#5aa133' : '#3d7822', 195);
      }
    }
  }

  // (15,1) MOSS BLOCK (authentic lush Minecraft moss carpet)
  drawPatternNoise(15, 1, ['#5b8c32', '#6fa33c', '#4a7328', '#83ba48', '#3c611f'], [30, 26, 20, 16, 8], 218, 12);

  // (16,1) BIRCH WOOD (authentic crisp white bark with black horizontal notches!)
  drawPatternNoise(16, 1, ['#e6e4db', '#d9d6cc', '#f0eee6', '#cbc8be'], [36, 24, 24, 16], 219);
  for (const [x, y, len] of [[2, 2, 4], [9, 5, 5], [1, 8, 3], [7, 10, 4], [11, 13, 4], [3, 14, 3]]) {
    for (let i = 0; i < len; i++) px(16, 1, (x + i) % 16, y, i === 0 ? '#57585c' : '#26272b', 64);
  }
  // (31,1) BIRCH LOG TOP
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = Math.min(x, y, 15 - x, 15 - y);
      px(31, 1, x, y, d === 0 ? '#dcdad2' : d === 1 ? '#b8a98a' : d % 2 === 0 ? '#d8c398' : '#b89f72');
    }
  }

  // (30,1) BIRCH LEAVES (authentic classic Minecraft birch leaves)
  drawMinecraftLeaves(30, 1, '#344f1c', '#4e732a', '#709c41', '#95bf5c', MC_LEAF_OAK, 13);

  // (17,1) TORCH (authentic glowing pixel Minecraft torch!)
  drawMatrix(17, 1, {
    palette: { W: '#ffffff', Y: '#fef08a', O: '#f97316', R: '#b45309', B: '#4a2e16', b: '#7a4d24', h: '#a16b36' },
    rows: [
      '................',
      '................',
      '................',
      '.......YY.......',
      '......YWWY......',
      '......OWWO......',
      '......OYYO......',
      '......RbbR......',
      '......BbhB......',
      '......BbhB......',
      '......BbhB......',
      '......BbhB......',
      '......BbhB......',
      '......BbhB......',
      '......BbhB......',
      '......BBBB......',
    ],
  });

  // (18,1) TALL GRASS (authentic crisp multi-blade pixel tuft!)
  drawMatrix(18, 1, {
    palette: { D: '#2d6b21', M: '#4c9930', L: '#75c445', H: '#9ee067' },
    rows: [
      '................',
      '................',
      '................',
      '.......H........',
      '..H...HL...H....',
      '..ML..ML...ML...',
      '..ML..ML..LMD...',
      '.DML..DM..MMD.H.',
      '.DMM.HMD.DMMDML.',
      '.DMM.MMD.DMMMMD.',
      '..DM.MMD.DMMMM..',
      '..DMMMMD.DMMMD..',
      '..DMMMMDDMMMMD..',
      '...MMMMMMMMMM...',
      '...DMMMMMMMMD...',
      '...DDMDMMDMDD...',
    ],
  });

  // (19,1) FERN (crisp emerald forest frond!)
  drawMatrix(19, 1, {
    palette: { D: '#1d5924', M: '#338534', L: '#59b547', H: '#82d462' },
    rows: [
      '................',
      '.......H........',
      '......HLH.......',
      '.....HMLMH......',
      '...H..DMD..H....',
      '...ML.DMD.LM....',
      '....MLDMDLM.....',
      '..H..MMMMM..H...',
      '..ML.DMMMD.LM...',
      '...MLMMMMMLM....',
      '.H..DMMLMMD..H..',
      '.MM.DMMMMMD.MM..',
      '..MMDMMMMMDMM...',
      '...DMMMMMMMMD...',
      '....DMMMMMMD....',
      '.....DDMMDD.....',
    ],
  });

  // (20,1) POPPY
  drawMatrix(20, 1, {
    palette: { R: '#e62c2c', r: '#b81a1a', H: '#ff7070', K: '#1e1b1e', G: '#3f8a2b', g: '#265c1a' },
    rows: [
      '................',
      '................',
      '................',
      '......RRR.......',
      '.....RHHHR......',
      '....RHRKKHR.....',
      '....rRKKKKRr....',
      '.....rrRRrr.....',
      '.......Gg.......',
      '.......Gg..G....',
      '....G..Gg.Gg....',
      '.....GGgGGg.....',
      '.......Gg.......',
      '.......Gg.......',
      '.......Gg.......',
      '.......gg.......',
    ],
  });

  // (21,1) DANDELION
  drawMatrix(21, 1, {
    palette: { Y: '#facc15', H: '#fef08a', O: '#ca8a04', G: '#4a9932', g: '#2c661c' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '......YHY.......',
      '.....YHHHY......',
      '.....YHYHY......',
      '......OYO.......',
      '.......Gg.......',
      '.......Gg.......',
      '.....G.Gg.G.....',
      '......GGgG......',
      '.......Gg.......',
      '.......Gg.......',
      '.......Gg.......',
      '.......gg.......',
    ],
  });

  // (22,1) BLUEBELL / BLUE ORCHID
  drawMatrix(22, 1, {
    palette: { B: '#38bdf8', L: '#bae6fd', D: '#0284c7', G: '#2f7a38', g: '#1d5223' },
    rows: [
      '................',
      '................',
      '......BLB.......',
      '.....BLLLB......',
      '...B.DLBLD.B....',
      '..BLB.DBD.BLB...',
      '..DBLD.G.DLBD...',
      '...DD..Gg.DD....',
      '.......Gg..G....',
      '....G..Gg.Gg....',
      '.....GGgGGg.....',
      '.......Gg.......',
      '.......Gg.......',
      '.......Gg.......',
      '.......Gg.......',
      '.......gg.......',
    ],
  });

  // (23,1) SWAMP CATTAIL / REED
  drawMatrix(23, 1, {
    palette: { G: '#498c32', g: '#2f6320', L: '#6eb846', C: '#6b3e1f', c: '#472812' },
    rows: [
      '................',
      '.......C........',
      '.......Cc.......',
      '...C...Cc.......',
      '...Cc..Cc...L...',
      '...Cc..Cc...G...',
      '...Cc..Gg..Gg...',
      '...Gg..Gg..Gg...',
      '..LGg..Gg..Gg...',
      '..GGg..Gg.LGg...',
      '...Gg..Gg.GGg...',
      '...GgL.Gg..Gg...',
      '...GgG.Gg..Gg...',
      '...GgG.Gg..Gg...',
      '...GgG.Gg..Gg...',
      '...ggG.gg..gg...',
    ],
  });

  // (24,1) RED MUSHROOM
  drawMatrix(24, 1, {
    palette: { R: '#d92626', r: '#9e1919', W: '#ffffff', S: '#e5d8c5', s: '#c4b39c' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '......RRRR......',
      '....RRWWRWRR....',
      '...RRWWWRRRWR...',
      '...RRRRRRRRWR...',
      '...rRRWRRRRrr...',
      '....rrSSsrr.....',
      '......SSs.......',
      '......SSs.......',
      '......SSs.......',
      '......SSs.......',
      '......sss.......',
    ],
  });

  // (25,1) BROWN MUSHROOM
  drawMatrix(25, 1, {
    palette: { B: '#8c5e3a', b: '#633f24', L: '#ab784e', S: '#e5d8c5', s: '#c4b39c' },
    rows: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '......BBBB......',
      '....BBLBLBBB....',
      '...BBLBBBBBBB...',
      '...bbbbSSbbbb...',
      '......SSs.......',
      '......SSs.......',
      '......SSs.......',
      '......SSs.......',
      '......SSs.......',
      '......sss.......',
    ],
  });

  // (26,1) LILY PAD (authentic crisp notched Minecraft lily pad!)
  drawMatrix(26, 1, {
    palette: { D: '#1b5e24', M: '#2e8534', L: '#52b043', H: '#7cd45d' },
    rows: [
      '................',
      '.....DDDDDD.....',
      '...DDMMLLMMDD...',
      '..DMLLHLLMLMMD..',
      '.DMMLMMLMMMLLMD.',
      '.DMMMLMMMLMMLMD.',
      'DMLLMMLLLMMMMLMD',
      'DMMMLLMLDD...DDD',
      'DMMMLMMMDD......',
      'DMMLMMMMMDD..DDD',
      '.DMMLLMMMMMMDD..',
      '.DMMMLLMMMMMMD..',
      '..DMMMMMMMMMD...',
      '...DDMMMMMDD....',
      '.....DDDDDD.....',
      '................',
    ],
  });

  // (27,1) LILY PAD WITH PINK LOTUS
  drawMatrix(27, 1, {
    palette: {
      D: '#1b5e24',
      M: '#2e8534',
      L: '#52b043',
      P: '#f472b6',
      W: '#fce7f3',
      R: '#db2777',
      Y: '#facc15',
    },
    rows: [
      '................',
      '.....DDDDDD.....',
      '...DDMMLLMMDD...',
      '..DMLLMLMMLMMD..',
      '.DMMMMPWPMMMLMD.',
      '.DMMRPWWWPPMMMD.',
      'DMLRPPWYWPPPMMMD',
      'DMMMRPPWPPDD.DDD',
      'DMMMLRPPPRDD....',
      'DMMLMMRRRMMDDDDD',
      '.DMMLLMMMMMMDD..',
      '.DMMMLLMMMMMMD..',
      '..DMMMMMMMMMD...',
      '...DDMMMMMDD....',
      '.....DDDDDD.....',
      '................',
    ],
  });

  // (28,1) HANGING VINES
  drawMatrix(28, 1, {
    palette: { D: '#1f5420', M: '#367d2e', L: '#58a842' },
    rows: [
      '.MD.LM..MD..LM..',
      'LMD.MMD.LMD.MMD.',
      '.D..LMD..MD..MD.',
      '.MD..D..LMD..D..',
      'LMD.MD..MD..MD..',
      '.D..LMD..D..LMD.',
      '..D.MMD.MD...D..',
      '.MD..D..LMD.MD..',
      'LMD..D...D..LMD.',
      '.D..MD..MD...D..',
      '....LMD..D..MD..',
      '.MD..D......LMD.',
      '.MD..D...MD..D..',
      '..D......LMD....',
      '..........D.....',
      '................',
    ],
  });

  // === ROW 0 EXTRA: Copper Ore, Lava, Basalt, Obsidian, Furnace (off/lit/side/top), Glass, Bricks, Gravel, Fallen Leaf ===
  // (26,0) COPPER ORE
  drawStoneGrid(26, 0, 119);
  for (const [x, y] of [[3, 3], [4, 3], [3, 4], [10, 4], [11, 4], [11, 5], [5, 10], [6, 10], [6, 11], [12, 11]]) {
    px(26, 0, x, y, '#cf6d3e', 175);
    px(26, 0, x, y + 1, '#944324', 110);
  }
  for (const [x, y] of [[4, 3], [11, 4], [5, 10]]) {
    px(26, 0, x, y, '#f5a578', 225);
  }
  for (const [x, y] of [[3, 5], [10, 5], [12, 12]]) {
    px(26, 0, x, y, '#47a38e', 165); // verdigris patina flecks!
  }

  // (17,0) LAVA (molten glowing Minecraft magma texture)
  drawPatternNoise(17, 0, ['#cf3a08', '#f0640f', '#ff921c', '#ffd138', '#a61f03', '#fff08a'], [28, 28, 22, 12, 7, 3], 170, 25);
  for (const [x, y] of [[2, 3], [3, 3], [4, 4], [9, 2], [10, 2], [10, 3], [5, 10], [6, 11], [12, 9], [13, 10]]) {
    px(17, 0, x, y, '#ffeb6b', 245);
    px(17, 0, x + 1, y, '#ff9d1c', 210);
  }

  // (18,0) BASALT (dark volcanic hexagonal stone)
  drawPatternNoise(18, 0, ['#33363d', '#2b2d33', '#3e424a', '#23252a', '#484d57'], [30, 26, 20, 14, 10], 180);
  for (let y = 0; y < 16; y += 4) {
    for (let x = 0; x < 16; x++) {
      px(18, 0, x, y, (x + y) % 5 === 0 ? '#1e2024' : '#3a3d45', 80);
    }
  }

  // (19,0) OBSIDIAN (deep indigo-purple glassy volcanic rock)
  drawPatternNoise(19, 0, ['#170e26', '#211436', '#0f091a', '#2e1c4a', '#3d2563'], [32, 26, 20, 14, 8], 190, 8);
  for (const [x, y] of [[3, 2], [4, 2], [10, 7], [11, 8], [2, 12], [13, 3]]) {
    px(19, 0, x, y, '#58388a', 190);
  }

  // (27,0) FURNACE SIDE
  drawStoneGrid(27, 0, 270);
  for (let x = 0; x < 16; x++) {
    px(27, 0, x, 0, '#595959', 80);
    px(27, 0, x, 1, '#9c9c9c', 180);
    px(27, 0, x, 15, '#474747', 60);
  }

  // (28,0) FURNACE TOP
  drawStoneGrid(28, 0, 280);
  for (let i = 0; i < 16; i++) {
    px(28, 0, i, 0, '#545454', 70);
    px(28, 0, i, 15, '#545454', 70);
    px(28, 0, 0, i, '#545454', 70);
    px(28, 0, 15, i, '#545454', 70);
  }
  for (let y = 3; y <= 12; y++) {
    for (let x = 3; x <= 12; x++) {
      if (y === 3 || y === 12 || x === 3 || x === 12) px(28, 0, x, y, '#636363', 95);
    }
  }

  // (20,0) FURNACE FRONT (UNLIT)
  drawStoneGrid(20, 0, 200);
  for (let x = 0; x < 16; x++) {
    px(20, 0, x, 0, '#545454', 70);
    px(20, 0, x, 15, '#454545', 55);
    px(20, 0, 0, x, '#575757', 75);
    px(20, 0, 15, x, '#575757', 75);
  }
  // Upper dark mouth
  for (let y = 3; y <= 5; y++) for (let x = 3; x <= 12; x++) px(20, 0, x, y, '#262626', 35);
  // Lower arched firebox
  for (let y = 8; y <= 13; y++) {
    for (let x = 4; x <= 11; x++) {
      if (y === 8 && (x === 4 || x === 11)) continue;
      px(20, 0, x, y, y >= 11 ? '#1a1a1a' : '#2e2e2e', 30);
    }
  }
  // Iron rim highlights
  for (let x = 3; x <= 12; x++) px(20, 0, x, 6, '#9c9c9c', 180);

  // (21,0) FURNACE FRONT (LIT GLOWING FIRE!)
  drawStoneGrid(21, 0, 200);
  for (let x = 0; x < 16; x++) {
    px(21, 0, x, 0, '#545454', 70);
    px(21, 0, x, 15, '#454545', 55);
    px(21, 0, 0, x, '#575757', 75);
    px(21, 0, 15, x, '#575757', 75);
  }
  for (let y = 3; y <= 5; y++) for (let x = 3; x <= 12; x++) px(21, 0, x, y, '#2b1e16', 45);
  for (let y = 8; y <= 13; y++) {
    for (let x = 4; x <= 11; x++) {
      if (y === 8 && (x === 4 || x === 11)) continue;
      let fire = '#a82203';
      if (y === 12 || y === 13) fire = x >= 5 && x <= 10 ? '#ffe052' : '#ff6f0f';
      else if (y === 10 || y === 11) fire = x >= 6 && x <= 9 ? '#ffdf4f' : '#ff5e0a';
      else if (y === 9) fire = (x + y) % 2 === 0 ? '#ff8b1f' : '#d9380b';
      px(21, 0, x, y, fire, 240);
    }
  }
  for (let x = 3; x <= 12; x++) px(21, 0, x, 6, '#b8a99a', 190);

  // (22,0) GLASS (crisp framed Minecraft window with diagonal shine streaks)
  clearTile(22, 0);
  for (let i = 0; i < 16; i++) {
    px(22, 0, i, 0, '#9bd0e0', 180);
    px(22, 0, i, 15, '#7cb4c7', 160);
    px(22, 0, 0, i, '#9bd0e0', 180);
    px(22, 0, 15, i, '#7cb4c7', 160);
  }
  for (const [x, y] of [[3, 4], [4, 3], [5, 2], [4, 4], [10, 12], [11, 11], [12, 10], [11, 12]]) {
    px(22, 0, x, y, '#eefaff', 230);
  }

  // (23,0) BRICKS (classic red clay brick masonry)
  for (let y = 0; y < 16; y++) {
    const isMortarRow = y % 4 === 3;
    const rowIdx = Math.floor(y / 4);
    const xOff = (rowIdx % 2) * 4;
    for (let x = 0; x < 16; x++) {
      const isMortarCol = (x + xOff) % 8 === 7;
      if (isMortarRow || isMortarCol) {
        px(23, 0, x, y, '#c2b9ad', 110);
      } else {
        const tint = (x * 7 + y * 13) % 5;
        const c = tint === 0 ? '#a84534' : tint === 1 ? '#963b2c' : tint === 2 ? '#b54d3b' : '#8a3527';
        px(23, 0, x, y, c, 175);
      }
    }
  }

  // (24,0) GRAVEL (riverbed mixed stone pebbles)
  drawPatternNoise(24, 0, ['#827d79', '#6e6a66', '#99948f', '#5c5854', '#a89f96'], [30, 24, 20, 16, 10], 240, 10);

  // (25,0) FALLEN LEAF CARPET (scattered amber, ochre & dry olive leaves resting on forest floor)
  clearTile(25, 0);
  const leafSpots: [number, number, string][] = [
    [2, 3, '#c46c1f'], [3, 3, '#e39029'], [2, 4, '#9c4f14'], [4, 4, '#f2b83a'],
    [10, 2, '#b05d1a'], [11, 2, '#d98425'], [11, 3, '#8a4612'], [9, 3, '#e8a838'],
    [6, 8, '#7c9429'], [7, 8, '#5f731f'], [6, 9, '#a66b22'], [8, 9, '#d68224'],
    [1, 12, '#cf7421'], [2, 12, '#f0b23c'], [2, 13, '#8f4712'], [3, 13, '#b8621c'],
    [12, 11, '#b5631e'], [13, 11, '#e89e2e'], [13, 12, '#7d4111'], [11, 12, '#d18228'],
    [5, 1, '#b8762c'], [14, 6, '#a35d20'], [3, 9, '#854e1d'], [9, 14, '#c77a28'],
  ];
  for (const [x, y, c] of leafSpots) {
    px(25, 0, x, y, c, 155);
  }

  // === ROW 2: Pixel-Perfect Hand-Crafted 16x16 Items & Tools ===
  const itemEntries: [number, string][] = [
    [0, 'pickaxe'],
    [1, 'axe'],
    [2, 'emerald'],
    [3, 'stick'],
    [4, 'coal'],
    [5, 'iron_ingot'],
    [6, 'raw_meat'],
    [7, 'sword'],
    [8, 'diamond'],
    [9, 'raw_iron'],
    [10, 'raw_gold'],
    [11, 'raw_copper'],
    [12, 'gold_ingot'],
    [13, 'bucket'],
    [14, 'water_bucket'],
    [15, 'lava_bucket'],
    [16, 'copper_pickaxe'],
    [17, 'iron_pickaxe'],
    [18, 'gold_pickaxe'],
    [19, 'diamond_pickaxe'],
    [20, 'iron_axe'],
    [21, 'shovel'],
    [22, 'gold_sword'],
    [23, 'diamond_sword'],
    [24, 'charcoal'],
    [25, 'copper_ingot'],
    [26, 'fallen_leaf'],
    [27, 'cooked_meat'],
  ];
  for (const [col, key] of itemEntries) {
    drawMatrix(col, 2, ITEM_PIXEL_ART[key], 16);
  }

  // === ROW 3: Forest Sleep Biome, Deep Caves, Ores & Underwater Reef ===
  // Helper: draw colored autumn leaf cutout using authentic Minecraft leaf cluster matrix
  const drawCutoutLeaves = (col: number, row: number, A: string, B: string, C: string) => {
    drawMinecraftLeaves(col, row, C, C, A, B, leafPattern);
  };
  // Helper: draw colored swaying flora tufts
  const drawFloraTuft = (col: number, row: number, dark: string, mid: string, light: string, seed: number) => {
    clearTile(col, row);
    const r = seededRand(seed);
    for (let x = 2; x <= 13; x++) {
      if (r() < 0.25) continue;
      const h = 4 + Math.floor(r() * 9);
      const lean = Math.round((r() - 0.5) * 2);
      for (let dy = 0; dy < h; dy++) {
        const tx = Math.max(1, Math.min(14, x + Math.round((dy / h) * lean)));
        const ty = 15 - dy;
        px(col, row, tx, ty, dy === h - 1 ? light : dy > h * 0.45 ? mid : dark, dy === h - 1 ? 210 : 140);
      }
    }
  };
  // Helper: draw colored planks
  const drawTintedPlanks = (col: number, row: number, pal: string[], seam: string, hi: string, seed: number) => {
    const r = seededRand(seed);
    for (let y = 0; y < 16; y++) {
      const seamY = y % 4 === 0;
      const hiY = y % 4 === 1;
      for (let x = 0; x < 16; x++) {
        const vs = (y < 4 && x === 7) || (y >= 4 && y < 8 && x === 12) || (y >= 8 && y < 12 && x === 3) || (y >= 12 && x === 10);
        if (seamY || vs) px(col, row, x, y, seam, 68);
        else if (hiY) px(col, row, x, y, hi, 185);
        else px(col, row, x, y, pal[Math.floor(r() * pal.length)], 140);
      }
    }
  };
  // Helper: draw stone brick grid
  const drawBrickPattern = (col: number, row: number, base: string[], mortar: string, mossColor?: string, cracks?: boolean) => {
    const r = seededRand(col * 31 + row * 97 + 11);
    for (let y = 0; y < 16; y++) {
      const my = y % 4 === 3;
      const off = (Math.floor(y / 4) % 2) * 8;
      for (let x = 0; x < 16; x++) {
        const mx = (x + off) % 8 === 7;
        if (my || mx) {
          px(col, row, x, y, mossColor && r() < 0.55 ? mossColor : mortar, 82);
        } else if (cracks && r() < 0.08) {
          px(col, row, x, y, mortar, 64);
        } else if (mossColor && r() < 0.14) {
          px(col, row, x, y, mossColor, 130);
        } else {
          px(col, row, x, y, base[Math.floor(r() * base.length)], 162);
        }
      }
    }
  };
  // Helper: draw ore on deepslate
  const drawDeepslateGrid = (col: number, row: number, seed: number) => {
    const pal = ['#3b3f47', '#464a54', '#31343c', '#282b32', '#525763'];
    const r = seededRand(seed);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const streak = Math.sin(y * 1.4 + x * 0.45);
        px(col, row, x, y, streak < -0.55 ? '#262930' : streak > 0.62 ? '#525763' : pal[Math.floor(r() * pal.length)], 125);
      }
    }
  };
  const drawDeepslateOre = (col: number, row: number, dark: string, mid: string, light: string, spec: string, clusters: [number, number, number, number][], seed: number) => {
    drawDeepslateGrid(col, row, seed);
    for (const [ox, oy, w, h] of clusters) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          let c = mid;
          if (dx === 0 && dy === 0) c = spec;
          else if (dy === 0 || dx === 0) c = light;
          else if (dx === w - 1 || dy === h - 1) c = dark;
          px(col, row, ox + dx, oy + dy, c, 240);
        }
      }
    }
  };

  // (0,3) SLEEP_GRASS_RED top, (1,3) SLEEP_GRASS_ORANGE top, (2,3) SLEEP_DIRT
  drawPatternNoise(0, 3, ['#b83227', '#cc3e2e', '#99251d', '#db503b', '#871e18'], [30, 26, 20, 16, 8], 301, 12);
  drawPatternNoise(1, 3, ['#d96b1f', '#eb7e26', '#bf5617', '#f5983b', '#a84711'], [30, 26, 20, 16, 8], 302, 12);
  drawPatternNoise(2, 3, ['#6e3e29', '#5e3422', '#7d4830', '#4f2a1b', '#8a5238'], [30, 26, 20, 14, 10], 303);
  // (30,3) SLEEP_GRASS_RED side, (31,3) SLEEP_GRASS_ORANGE side
  drawPatternNoise(30, 3, ['#6e3e29', '#5e3422', '#7d4830', '#4f2a1b'], [32, 24, 24, 20], 330);
  drawPatternNoise(31, 3, ['#6e3e29', '#5e3422', '#7d4830', '#4f2a1b'], [32, 24, 24, 20], 331);
  for (let x = 0; x < 16; x++) {
    const d = grassDrops[x];
    for (let y = 0; y < d; y++) {
      px(30, 3, x, y, y === d - 1 ? '#871e18' : (x + y) % 2 === 0 ? '#cc3e2e' : '#b83227', 180);
      px(31, 3, x, y, y === d - 1 ? '#a84711' : (x + y) % 2 === 0 ? '#eb7e26' : '#d96b1f', 180);
    }
  }
  // (3,3) SLEEP_WOOD side, (28,3) SLEEP_WOOD top rings, (4,3) SLEEP_LOG fallen, (5,3) SLEEP_PLANKS
  const sBark = ['#4a221d', '#632d26', '#381814', '#7a3b30', '#542620'];
  const rSB = seededRand(304);
  for (let x = 0; x < 16; x++) {
    const base = x % 4 === 0 ? 2 : x % 4 === 1 ? 0 : x % 4 === 2 ? 1 : 4;
    for (let y = 0; y < 16; y++) {
      const c = rSB() > 0.8 ? sBark[3] : sBark[base];
      px(3, 3, x, y, c, 95 + base * 18);
      px(4, 3, y, x, (x === 3 || x === 12) && y % 3 === 0 ? '#d98a2b' : c, 110);
    }
  }
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const e = Math.min(x, y, 15 - x, 15 - y);
      px(28, 3, x, y, e === 0 ? '#3b1915' : e % 2 === 0 ? '#b86851' : '#8f4335', 145);
    }
  }
  drawTintedPlanks(5, 3, ['#9e4633', '#ad523b', '#8c3b29', '#ba5d44'], '#521f16', '#cf7354', 305);

  // (6,3) Yellow, (7,3) Orange, (8,3) Red Forest Sleep Leaves (classic 4-tone Minecraft clusters)
  drawMinecraftLeaves(6, 3, '#7d5605', '#b07f0b', '#d9a416', '#fae03c', MC_LEAF_OAK, 14);
  drawMinecraftLeaves(7, 3, '#752e06', '#a6460b', '#d96314', '#ff9933', MC_LEAF_OAK, 15);
  drawMinecraftLeaves(8, 3, '#5e0d0a', '#8a1712', '#b8251e', '#e84c3d', MC_LEAF_OAK, 16);

  // (9,3) Yellow, (10,3) Orange, (11,3) Red Forest Sleep Flora
  drawFloraTuft(9, 3, '#9e700b', '#e6b81e', '#fff066', 309);
  drawFloraTuft(10, 3, '#993d0b', '#eb751c', '#ffb85c', 310);
  drawFloraTuft(11, 3, '#7a1410', '#d12e26', '#ff6e59', 311);

  // (12,3) FIRE_ORE (glowing magma veins in dark stone)
  drawDeepslateOre(12, 3, '#a82203', '#ff590a', '#ffbe2e', '#fff5b0', [[2, 2, 3, 3], [9, 3, 4, 2], [5, 7, 3, 3], [10, 10, 4, 3], [2, 11, 3, 2]], 312);
  // (13,3) DEEPSLATE, (14,3) COBBLED_DEEPSLATE
  drawDeepslateGrid(13, 3, 313);
  drawBrickPattern(14, 3, ['#464a54', '#3b3f47', '#31343c', '#525763'], '#1e2026', undefined, true);
  // (15,3) DEEPSLATE_DIAMOND_ORE, (16,3) DEEPSLATE_IRON_ORE, (17,3) DEEPSLATE_GOLD_ORE
  drawDeepslateOre(15, 3, '#0b7885', '#22d3ee', '#7df9ff', '#ebfeff', [[2, 2, 3, 3], [10, 3, 3, 2], [6, 7, 3, 3], [11, 10, 3, 3], [2, 11, 2, 2]], 315);
  drawDeepslateOre(16, 3, '#8a5a3a', '#c9936e', '#e2b591', '#f7dec8', [[2, 3, 3, 2], [10, 2, 3, 2], [5, 7, 4, 2], [10, 10, 3, 3], [2, 11, 3, 2]], 316);
  drawDeepslateOre(17, 3, '#b87d0d', '#ebba1a', '#ffe34d', '#fff7ad', [[3, 2, 3, 2], [10, 4, 3, 3], [2, 8, 3, 2], [8, 10, 4, 2], [12, 12, 2, 2]], 317);
  // (18,3) REDSTONE_ORE, (19,3) LAPIS_ORE
  drawOre(18, 3, '#7a0707', '#dc2626', '#f87171', '#fee2e2', [[2, 3, 3, 2], [9, 2, 4, 3], [4, 8, 3, 3], [10, 10, 3, 2]], 318);
  drawOre(19, 3, '#112570', '#2563eb', '#60a5fa', '#dbeafe', [[3, 2, 3, 3], [10, 4, 3, 2], [2, 8, 4, 3], [9, 10, 4, 2]], 319);
  // (20,3) AMETHYST_BLOCK
  drawPatternNoise(20, 3, ['#6b21a8', '#9333ea', '#a855f7', '#d8b4fe', '#4c1d95'], [26, 26, 22, 14, 12], 320, 22);
  // (21,3) MAGMA_BLOCK
  drawPatternNoise(21, 3, ['#2e150e', '#4d1e0c', '#c9340a', '#ff7714', '#ffe047'], [32, 26, 18, 14, 10], 321, 20);

  // (22,3) KELP, (23,3) SEAGRASS
  clearTile(22, 3);
  for (let y = 0; y < 16; y++) {
    const wx = 7 + Math.round(Math.sin(y * 0.7) * 2);
    px(22, 3, wx, y, '#145c36', 120);
    px(22, 3, wx + 1, y, '#218c52', 165);
    if (y % 3 === 0) px(22, 3, wx - 1, y, '#32ba6f', 195);
    if (y % 4 === 1) px(22, 3, wx + 2, y, '#32ba6f', 195);
  }
  drawFloraTuft(23, 3, '#0f5c4c', '#1fa689', '#6ef0d2', 323);

  // (24,3) CORAL_PINK, (25,3) CORAL_BLUE, (26,3) PRISMARINE, (27,3) SEA_LANTERN
  drawPatternNoise(24, 3, ['#d9468f', '#f472b6', '#be185d', '#fbcfe8'], [30, 30, 22, 18], 324, 18);
  drawPatternNoise(25, 3, ['#2563eb', '#38bdf8', '#1d4ed8', '#bae6fd'], [30, 30, 22, 18], 325, 18);
  drawPatternNoise(26, 3, ['#3b8c88', '#52b0ab', '#2a6663', '#7bd4cf'], [28, 28, 24, 20], 326, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || y === 0 || x === 15 || y === 15;
      const inner = x >= 3 && x <= 12 && y >= 3 && y <= 12;
      px(27, 3, x, y, border ? '#5d9e9c' : inner ? '#e8ffff' : '#a8e8e6', 235);
    }
  }
  // (29,3) PUMPKIN TOP
  drawPatternNoise(29, 3, ['#cf6b14', '#e8821c', '#b5560e'], [40, 35, 25], 329);
  px(29, 3, 7, 7, '#4d6624', 180); px(29, 3, 8, 7, '#4d6624', 180);

  // === ROW 4: Bed, Wool Colors, Stone Bricks, Metals & Decor ===
  // (0,4) BED TOP (red quilt + crisp white pillow)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (y <= 5) px(0, 4, x, y, (x === 0 || x === 15 || y === 0) ? '#cbd5e1' : '#f8fafc', 190);
      else if (y === 6) px(0, 4, x, y, '#e2e8f0', 175);
      else px(0, 4, x, y, (x + y) % 5 === 0 ? '#b91c1c' : '#dc2626', 165);
    }
  }
  // (30,4) BED SIDE
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (y < 6) px(30, 4, x, y, x < 4 ? '#f8fafc' : '#dc2626', 165);
      else if (y < 11) px(30, 4, x, y, '#8a5a32', 120);
      else px(30, 4, x, y, (x <= 2 || x >= 13) ? '#5c381a' : '#211811', 70);
    }
  }
  // (1..8, 4) WOOL colors
  const woolColors: [number, string[]][] = [
    [1, ['#e6eaef', '#f4f7fa', '#d3d9e0', '#ffffff']],
    [2, ['#a82222', '#c93030', '#8f1a1a', '#db4646']],
    [3, ['#d96d1a', '#f08224', '#bd5811', '#ff9e42']],
    [4, ['#d9b01c', '#f5cb2f', '#ba9214', '#ffe05c']],
    [5, ['#2e8532', '#3da642', '#226b26', '#54bd59']],
    [6, ['#1f4fa8', '#2c68d4', '#163b80', '#4582f0']],
    [7, ['#6d28a8', '#8a38d1', '#541c85', '#a65cf0']],
    [8, ['#1a1c21', '#262930', '#111216', '#333740']],
  ];
  for (const [col, pal] of woolColors) {
    drawPatternNoise(col, 4, pal, [30, 30, 22, 18], 400 + col, 8);
  }
  // (9..11, 4) Stone Bricks, Mossy, Cracked
  drawBrickPattern(9, 4, ['#878a8f', '#787b80', '#96999e', '#6f7278'], '#4c4f54');
  drawBrickPattern(10, 4, ['#878a8f', '#787b80', '#96999e'], '#4c4f54', '#4d7d32');
  drawBrickPattern(11, 4, ['#878a8f', '#787b80', '#686b70'], '#2e3033', undefined, true);
  // (12..14, 4) Polished Granite, Diorite, Andesite
  const drawPolished = (col: number, row: number, base: string[], border: string, seed: number) => {
    drawPatternNoise(col, row, base, [32, 28, 22, 18], seed, 8);
    for (let i = 0; i < 16; i++) {
      px(col, row, i, 0, border, 110); px(col, row, i, 15, border, 90);
      px(col, row, 0, i, border, 110); px(col, row, 15, i, border, 90);
    }
  };
  drawPolished(12, 4, ['#b5735c', '#c4836c', '#a3614c', '#d19782'], '#824b3a', 412);
  drawPolished(13, 4, ['#d9d9d9', '#e8e8e8', '#c4c4c4', '#f5f5f5'], '#a6a6a6', 413);
  drawPolished(14, 4, ['#8a8d91', '#9a9da1', '#787b80', '#a9acb0'], '#5c5f63', 414);
  // (15,4) SANDSTONE, (16,4) RED_SAND, (17,4) TERRACOTTA
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      px(15, 4, x, y, y < 3 ? '#e8dda8' : y % 5 === 0 ? '#c4b378' : '#d9c991', 140);
    }
  }
  drawPatternNoise(16, 4, ['#c46331', '#d6743c', '#b05225', '#e3874f'], [32, 28, 22, 18], 416);
  drawPatternNoise(17, 4, ['#994f3b', '#874331', '#ab5b45', '#783b2b'], [30, 26, 24, 20], 417);
  // (18..22, 4) Metal Storage Blocks
  const drawMetalBlock = (col: number, row: number, dark: string, mid: string, light: string, shine: string) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const edge = x === 0 || y === 0 || x === 15 || y === 15;
        const rim = x === 1 || y === 1 || x === 14 || y === 14;
        const diag = x + y < 8;
        px(col, row, x, y, edge ? dark : rim ? (x + y < 15 ? shine : dark) : diag ? light : mid, 205);
      }
    }
  };
  drawMetalBlock(18, 4, '#6e3416', '#c96f3a', '#e89d65', '#ffcf9e');
  drawMetalBlock(19, 4, '#6b727a', '#cbd5e1', '#e2e8f0', '#ffffff');
  drawMetalBlock(20, 4, '#9e6b0a', '#facc15', '#fef08a', '#ffffe0');
  drawMetalBlock(21, 4, '#0c8291', '#22d3ee', '#7df9ff', '#e8ffff');
  drawMetalBlock(22, 4, '#0a6e2e', '#17c253', '#61f58f', '#d9ffe3');
  // (23,4) GLOWSTONE
  drawPatternNoise(23, 4, ['#9c6e1c', '#d9a429', '#fae052', '#fff9b8', '#785012'], [20, 26, 24, 20, 10], 423, 24);
  // (24,4) BOOKSHELF
  drawTintedPlanks(24, 4, ['#a87d47', '#b88d56'], '#5c3c1e', '#cfa770', 424);
  const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04', '#9333ea', '#0d9488'];
  for (const rowY of [2, 9]) {
    for (let x = 1; x < 15; x++) {
      const bc = bookCols[(x + rowY) % bookCols.length];
      for (let dy = 0; dy < 5; dy++) px(24, 4, x, rowY + dy, x % 3 === 0 ? '#2b1e16' : dy === 2 ? '#fef08a' : bc, 160);
    }
  }
  // (25,4) LANTERN (glowing hanging iron lantern)
  clearTile(25, 4);
  for (let y = 1; y <= 14; y++) {
    for (let x = 5; x <= 10; x++) {
      if (y <= 3) { if (x >= 7 && x <= 8) px(25, 4, x, y, '#333740', 120); }
      else if (y === 4 || y === 13 || y === 14) px(25, 4, x, y, '#2b2f38', 110);
      else if (x === 5 || x === 10) px(25, 4, x, y, '#3d424f', 125);
      else px(25, 4, x, y, y >= 8 ? '#ffe866' : '#ffae2b', 245);
    }
  }
  // (26,4) HAY_BALE, (31,4) HAY_BALE TOP
  drawPatternNoise(26, 4, ['#c9a422', '#e0ba2f', '#b08e1a', '#f2d04e'], [30, 30, 22, 18], 426);
  for (let x = 0; x < 16; x++) { px(26, 4, x, 5, '#b8251e', 160); px(26, 4, x, 10, '#b8251e', 160); }
  drawPatternNoise(31, 4, ['#c9a422', '#e0ba2f', '#b08e1a', '#f2d04e'], [30, 30, 22, 18], 431);
  // (27,4) PUMPKIN
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      px(27, 4, x, y, x % 4 === 0 ? '#a84f0d' : y === 0 || y === 15 ? '#bd5c10' : '#eb7d1c', 175);
    }
  }
  // (28,4) QUARTZ_BLOCK, (29,4) CLAY
  drawPolished(28, 4, ['#f0ede6', '#f7f5f0', '#e3dfd5', '#ffffff'], '#d4cec2', 428);
  drawPatternNoise(29, 4, ['#9aa1ab', '#8b929c', '#a9b0ba', '#7e848e'], [32, 28, 22, 18], 429);

  // === ROW 6 & 7: New Hand-Crafted 16x16 Tools, Armor, Shields, Drops & Meats ===
  const row6Items: [number, string][] = [
    [0, 'copper_axe'], [1, 'gold_axe'], [2, 'diamond_axe'],
    [3, 'copper_shovel'], [4, 'gold_shovel'], [5, 'diamond_shovel'],
    [6, 'copper_sword'], [7, 'bow'], [8, 'arrow'],
    [9, 'copper_shield'], [10, 'iron_shield'],
    [11, 'copper_helmet'], [12, 'copper_chestplate'], [13, 'copper_leggings'], [14, 'copper_boots'],
    [15, 'iron_helmet'], [16, 'iron_chestplate'], [17, 'iron_leggings'], [18, 'iron_boots'],
    [19, 'diamond_helmet'], [20, 'diamond_chestplate'], [21, 'diamond_leggings'], [22, 'diamond_boots'],
    [23, 'fire_shard'], [24, 'redstone'], [25, 'lapis'], [26, 'amethyst'],
    [27, 'wool'], [28, 'leather'], [29, 'string'], [30, 'bone'], [31, 'gunpowder'],
  ];
  // === ROW 5: Cave Rocks, Granite, Hoa Cương & New Underground Ores ===
  // (0,5) GRANITE (authentic warm pink-terracotta speckled igneous rock)
  drawPatternNoise(0, 5, ['#9c6552', '#ad725d', '#875443', '#c48d78', '#6b4236', '#d6b0a3'], [26, 24, 18, 16, 10, 6], 501, 14);
  for (const [x, y] of [[2, 4], [3, 4], [11, 3], [7, 9], [8, 9], [13, 12], [4, 13]]) {
    px(0, 5, x, y, '#f0d6cb', 175);
  }
  for (const [x, y] of [[5, 2], [9, 6], [2, 11], [12, 8]]) {
    px(0, 5, x, y, '#59362b', 95);
  }

  // (1,5) HOA_CUONG (rose-ivory crystalline Vietnamese granite with sparkling mica flecks & veins)
  drawPatternNoise(1, 5, ['#b57e6e', '#c99382', '#9e695b', '#e0bdb1', '#7d4d42', '#3f383a'], [24, 22, 16, 18, 10, 10], 502, 16);
  for (let i = 0; i < 16; i++) {
    const vy = Math.floor(3 + Math.sin(i * 0.55) * 2.2);
    px(1, 5, i, vy, '#f5e1d7', 210);
    px(1, 5, i, (vy + 7) % 16, i % 3 === 0 ? '#573630' : '#ebd0c5', 165);
  }

  // (2,5) POLISHED_HOA_CUONG (glossy rose-ivory slab with refined bevel)
  drawPolished(2, 5, ['#c79282', '#d9a798', '#b88071', '#edd0c5', '#f7e6de'], '#7a4b40', 503);
  for (let i = 2; i < 14; i++) {
    px(2, 5, i, (i + 3) % 12 + 2, '#fff2eb', 225);
  }

  // (3,5) DIORITE (pale white-grey speckled cave stone)
  drawPatternNoise(3, 5, ['#d9d9dc', '#c4c4c9', '#e8e8eb', '#8e8e94', '#68686e', '#f5f5f7'], [26, 20, 20, 14, 10, 10], 504, 12);

  // (4,5) ANDESITE (cool medium-grey volcanic cave stone)
  drawPatternNoise(4, 5, ['#82868c', '#73777d', '#93979e', '#61656b', '#a3a7ad'], [28, 24, 22, 16, 10], 505, 10);

  // (5,5) TUFF (porous greenish-slate volcanic cavern tuff)
  drawPatternNoise(5, 5, ['#5c6158', '#6b7066', '#4a4f47', '#7b8075', '#3d423a'], [28, 24, 20, 16, 12], 506, 12);

  // (6,5) CALCITE (creamy snow-white banded mineral stone)
  drawPatternNoise(6, 5, ['#ede9df', '#f7f4ed', '#ded9cd', '#d1ccc0', '#ffffff'], [30, 28, 20, 12, 10], 507, 10);
  for (let y = 0; y < 16; y += 5) {
    for (let x = 0; x < 16; x++) {
      px(6, 5, x, (y + (x > 8 ? 1 : 0)) % 16, '#dbd5c7', 120);
    }
  }

  // (7,5) DRIPSTONE (warm tan-brown layered cavern stone)
  drawPatternNoise(7, 5, ['#8f6d54', '#a17c61', '#785a45', '#b59072', '#614836'], [28, 24, 22, 16, 10], 508, 12);
  for (let y = 0; y < 16; y += 4) {
    for (let x = 0; x < 16; x++) px(7, 5, x, y, '#6b4f3a', 95);
  }

  // (8,5) GNEISS (dark metamorphic banded rock)
  const gneissPal = ['#4a4b54', '#6b6d78', '#35363d', '#878996'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const band = Math.round((y + Math.sin(x * 0.5) * 1.4)) & 3;
      px(8, 5, x, y, gneissPal[band], band === 3 ? 165 : band === 2 ? 78 : 115);
    }
  }

  // (9,5) QUARTZITE (pale pearly crystalline quartzite)
  drawPatternNoise(9, 5, ['#d4cfc7', '#e6e1d8', '#bfb9b0', '#f5f2ec', '#9e978e'], [28, 26, 20, 16, 10], 509, 14);
  for (const [x, y] of [[3, 3], [4, 2], [11, 8], [12, 7], [6, 13]]) {
    px(9, 5, x, y, '#ffffff', 235);
  }

  // (10,5) SILVER_ORE (cool gleaming silver veins inside stone)
  drawOre(10, 5, '#64748b', '#cbd5e1', '#e2e8f0', '#ffffff', [[2, 2, 3, 3], [9, 3, 4, 2], [4, 8, 3, 3], [10, 10, 3, 3]], 510);

  // (11,5) TITANIUM_ORE (steely blue-metallic titanium in deepslate)
  drawDeepslateOre(11, 5, '#2c3d57', '#6c8ab5', '#a9c7ed', '#edf5ff', [[2, 3, 3, 3], [10, 2, 3, 3], [5, 7, 4, 2], [10, 10, 4, 3]], 511);

  // (12,5) SULFUR_ORE (bright crystalline yellow sulfur deposits in stone)
  drawOre(12, 5, '#8a6f00', '#e6c200', '#fff04d', '#ffffcc', [[3, 2, 3, 3], [10, 4, 3, 2], [2, 9, 4, 2], [9, 10, 4, 3]], 512);

  // (13,5) DARK_CRYSTAL_ORE (deep glowing violet crystal clusters in deepslate!)
  drawDeepslateOre(13, 5, '#2e0b4f', '#7e22ce', '#c084fc', '#fae8ff', [[2, 2, 3, 3], [9, 2, 4, 3], [5, 8, 3, 3], [10, 11, 4, 3]], 513);

  // (14,5) SILVER_BLOCK (gleaming silver storage block)
  drawMetalBlock(14, 5, '#596575', '#bac6d6', '#dee7f2', '#ffffff');
  // (15,5) TITANIUM_BLOCK (cool blue-steel titanium block)
  drawMetalBlock(15, 5, '#2b3b52', '#5f7da6', '#9bb9e0', '#e3efff');

  // (16,5) SILVER_LANTERN (cool glowing silver-white hanging lantern)
  clearTile(16, 5);
  for (let y = 1; y <= 14; y++) {
    for (let x = 5; x <= 10; x++) {
      if (y <= 3) { if (x >= 7 && x <= 8) px(16, 5, x, y, '#8e9eb3', 165); }
      else if (y === 4 || y === 13 || y === 14) px(16, 5, x, y, '#5e6f85', 145);
      else if (x === 5 || x === 10) px(16, 5, x, y, '#b4c4d9', 180);
      else px(16, 5, x, y, y >= 8 ? '#f0f9ff' : '#bae6fd', 248);
    }
  }

  // (17,5) TITANIUM_BEACON (ultra-bright cyan-white core framed in titanium!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || y === 0 || x === 15 || y === 15;
      const rim = x === 1 || y === 1 || x === 14 || y === 14 || x === 2 || y === 2 || x === 13 || y === 13;
      px(17, 5, x, y, border ? '#1e293b' : rim ? '#647ea1' : x >= 5 && x <= 10 && y >= 5 && y <= 10 ? '#ffffff' : '#7dd3fc', 245);
    }
  }

  // (18,5) DARK_CRYSTAL_LAMP (glowing violet obsidian crystal lantern block!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || y === 0 || x === 15 || y === 15;
      const inner = x >= 4 && x <= 11 && y >= 4 && y <= 11;
      px(18, 5, x, y, border ? '#1e102e' : inner ? '#f3e8ff' : (x + y) % 3 === 0 ? '#a855f7' : '#7e22ce', 240);
    }
  }

  // (19,5) CRYSTAL_PILLAR (fluted silver-violet decorative pillar)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const trim = y <= 1 || y >= 14;
      const flute = x % 4 === 0 ? '#5c6a7d' : x % 4 === 2 ? '#e2ecf7' : '#a8b7cc';
      const gem = (x === 7 || x === 8) && y >= 6 && y <= 9;
      px(19, 5, x, y, gem ? '#c084fc' : trim ? '#6e7f96' : flute, gem ? 240 : 170);
    }
  }

  // (20,5) CHEST SIDE, (21,5) CHEST FRONT (with iron clasp!), (22,5) CHEST TOP
  const drawChestBase = (col: number, row: number) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const edge = x === 0 || y === 0 || x === 15 || y === 15 || y === 5;
        px(col, row, x, y, edge ? '#3b2410' : y < 5 ? '#b37436' : (x + y) % 5 === 0 ? '#8c5827' : '#a36830', edge ? 85 : 155);
      }
    }
  };
  drawChestBase(20, 5);
  drawChestBase(21, 5);
  for (let y = 4; y <= 7; y++) {
    for (let x = 6; x <= 9; x++) px(21, 5, x, y, y === 7 ? '#cbd5e1' : '#e2e8f0', 225);
  }
  drawChestBase(22, 5);

  // (23,5) LADDER (crisp vertical wooden rungs with cutout gaps!)
  clearTile(23, 5);
  for (let y = 0; y < 16; y++) {
    px(23, 5, 2, y, '#6e4520', 140); px(23, 5, 3, y, '#a36e3b', 165);
    px(23, 5, 12, y, '#6e4520', 140); px(23, 5, 13, y, '#a36e3b', 165);
    if (y === 2 || y === 6 || y === 10 || y === 14) {
      for (let x = 2; x <= 13; x++) px(23, 5, x, y, '#c48d52', 180);
      for (let x = 2; x <= 13; x++) px(23, 5, x, y + 1, '#784c24', 120);
    }
  }

  // (24,5) WOOD_DOOR (classic framed oak door with window & handle!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const frame = x <= 1 || x >= 14 || y <= 1 || y >= 14 || y === 7 || y === 8;
      const win = (x >= 3 && x <= 6 || x >= 9 && x <= 12) && y >= 2 && y <= 5;
      if (win) continue; // cutout see-through window!
      const handle = (x === 12 || x === 13) && (y === 9 || y === 10);
      px(24, 5, x, y, handle ? '#facc15' : frame ? '#5c381a' : x % 4 === 0 ? '#7d4f25' : '#a8703b', handle ? 235 : 155);
    }
  }

  // (25,5) STALACTITE (hanging pointed dripstone spike!)
  clearTile(25, 5);
  for (let y = 0; y < 16; y++) {
    const half = Math.max(0, Math.round(((15 - y) / 15) * 5.2));
    for (let x = 8 - half; x <= 8 + half; x++) {
      if (x >= 0 && x < 16) px(25, 5, x, y, x === 8 ? '#b59072' : x < 8 ? '#8f6d54' : '#6e523d', 155);
    }
  }

  // (26,5) STALAGMITE (rising pointed dripstone spike!)
  clearTile(26, 5);
  for (let y = 0; y < 16; y++) {
    const half = Math.max(0, Math.round((y / 15) * 5.2));
    for (let x = 8 - half; x <= 8 + half; x++) {
      if (x >= 0 && x < 16) px(26, 5, x, y, x === 8 ? '#b59072' : x < 8 ? '#8f6d54' : '#6e523d', 155);
    }
  }

  const row7Items: [number, string][] = [
    [0, 'rotten_flesh'], [1, 'raw_mutton'], [2, 'cooked_mutton'],
    [3, 'raw_beef'], [4, 'cooked_beef'], [5, 'raw_pork'], [6, 'cooked_pork'],
    [7, 'raw_chicken'], [8, 'cooked_chicken'],
    [9, 'raw_silver'], [10, 'silver_ingot'], [11, 'raw_titanium'],
    [12, 'titanium_ingot'], [13, 'sulfur'], [14, 'dark_crystal'],
    [15, 'raw_fish'], [16, 'cooked_fish'],
    [17, 'hoe'], [18, 'iron_hoe'], [19, 'wheat_seeds'], [20, 'wheat'],
    [21, 'bread'], [22, 'flint_steel'], [23, 'prismarine_shard'], [24, 'nether_core'],
  ];
  for (const [col, key] of row6Items) {
    if (ITEM_PIXEL_ART[key]) drawMatrix(col, 6, ITEM_PIXEL_ART[key], 16);
  }
  for (const [col, key] of row7Items) {
    if (ITEM_PIXEL_ART[key]) drawMatrix(col, 7, ITEM_PIXEL_ART[key], 16);
  }

  // === Row 8: 22 New Biome, Structure & Snow/Ocean/Sakura Blocks ===
  const fillNoise = (tc: number, tr: number, base: string, light: string, dark: string, bBase = 135) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const n = ((x * 37 + y * 17 + tc * 13) ^ (x * 7)) & 7;
        px(tc, tr, x, y, n < 2 ? dark : n > 5 ? light : base, bBase + (n - 3) * 8);
      }
    }
  };
  // (0,8) PACKED_ICE
  fillNoise(0, 8, '#93c5fd', '#dbeafe', '#60a5fa', 120);
  for (let i = 0; i < 12; i++) px(0, 8, i, (i + 3) & 15, '#eff6ff', 100);
  // (1,8) BLUE_ICE
  fillNoise(1, 8, '#3b82f6', '#93c5fd', '#1d4ed8', 115);
  for (let i = 0; i < 14; i++) px(1, 8, (i * 2) & 15, (i + 5) & 15, '#dbeafe', 95);
  // (2,8) SNOW_LEAVES (authentic frosted Minecraft pine clusters)
  drawMinecraftLeaves(2, 8, '#8ea4bd', '#bac9db', '#e2ebf5', '#ffffff', MC_LEAF_SPRUCE, 17);
  // (3,8) CAMPFIRE (logs + vibrant layered flame)
  clearTile(3, 8);
  for (let x = 1; x < 15; x++) {
    px(3, 8, x, 13, x % 2 ? '#5c3a21' : '#784828', 175);
    px(3, 8, x, 14, '#452814', 180);
  }
  for (let y = 3; y < 13; y++) {
    const w = Math.max(1, Math.round((y - 2) * 0.52));
    for (let x = 8 - w; x <= 8 + w; x++) {
      const dist = Math.abs(x - 8);
      const col = dist <= 1 && y > 7 ? '#fef08a' : dist <= 2 && y > 5 ? '#fb923c' : '#ea580c';
      px(3, 8, x, y, col, 240);
    }
  }
  // (4,8) ABYSS_SLATE (deep dark hardened slate)
  fillNoise(4, 8, '#1e2430', '#2e3748', '#11151d', 185);
  for (let x = 0; x < 16; x++) {
    if (x % 4 === 0) px(4, 8, x, 7, '#0b0e14', 195);
    px(4, 8, x, 11, '#283040', 170);
  }
  // (5,8) CUSHION (plush crimson & gold-trim sitting cushion)
  clearTile(5, 8);
  for (let y = 9; y < 16; y++) {
    for (let x = 1; x < 15; x++) {
      const edge = x === 1 || x === 14 || y === 9 || y === 15;
      const gold = y === 12 && (x === 1 || x === 14 || (x > 4 && x < 11));
      px(5, 8, x, y, gold ? '#facc15' : edge ? '#9f1239' : ((x + y) & 1) ? '#e11d48' : '#be123c', 160);
    }
  }
  // (6,8) COBWEB (dense diagonal gossamer silk strands)
  clearTile(6, 8);
  for (let i = 0; i < 16; i++) {
    px(6, 8, i, i, '#f1f5f9', 110);
    px(6, 8, i, 15 - i, '#e2e8f0', 110);
    px(6, 8, i, 7, '#cbd5e1', 100);
    px(6, 8, 7, i, '#cbd5e1', 100);
    if (i > 2 && i < 13) {
      px(6, 8, i, 3, '#e2e8f0', 95);
      px(6, 8, i, 12, '#e2e8f0', 95);
    }
  }
  // (7,8) BEEHIVE (warm golden striped honey hive with dark entrance)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const stripe = y % 4 === 0;
      const hole = y >= 9 && y <= 12 && x >= 6 && x <= 9;
      px(7, 8, x, y, hole ? '#2a1608' : stripe ? '#b45309' : ((x + y) & 2) ? '#f59e0b' : '#fbbf24', hole ? 40 : 165);
    }
  }
  // (8,8) SEA_SNAIL (spiral tan shell on shore)
  clearTile(8, 8);
  for (let y = 8; y < 15; y++) {
    for (let x = 4; x < 12; x++) {
      const d = Math.hypot(x - 8, y - 11.5);
      if (d <= 3.6) px(8, 8, x, y, d < 1.3 ? '#92400e' : d < 2.5 ? '#d97706' : '#f5d0a9', 145);
    }
  }
  // (9,8) SEASHELL (pinkish-cream fan scallop shell)
  clearTile(9, 8);
  for (let y = 8; y < 15; y++) {
    const w = Math.max(1, 5 - Math.abs(y - 10));
    for (let x = 8 - w; x <= 8 + w; x++) {
      px(9, 8, x, y, (x % 2 === 0) ? '#fce7f3' : '#fbcfe8', 135);
    }
  }
  // (10,8) PALM_WOOD (warm ringed sandy-brown palm bark)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      px(10, 8, x, y, y % 3 === 0 ? '#6e5235' : ((x + y) & 1) ? '#9a744e' : '#856241', 165);
    }
  }
  // (11,8) PALM_LEAVES (authentic tropical Minecraft leaf clusters)
  drawMinecraftLeaves(11, 8, '#235216', '#367824', '#4d9e36', '#6cc24a', MC_LEAF_PALM, 18);
  // (12,8) TUMBLEWEED (tangled dry golden desert twigs)
  clearTile(12, 8);
  for (let y = 4; y < 15; y++) {
    for (let x = 3; x < 13; x++) {
      if (Math.hypot(x - 8, y - 9.5) < 4.8 && ((x * 5 + y * 9) % 3 !== 0)) {
        px(12, 8, x, y, ((x + y) & 1) ? '#b0894a' : '#8a6832', 155);
      }
    }
  }
  // (13,8) MOSSY_PRISMARINE (ocean temple mossy teal-green brick)
  fillNoise(13, 8, '#3d8b7d', '#58b3a0', '#245c53', 155);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (y % 8 === 0 || (x + (y >= 8 ? 4 : 0)) % 8 === 0) px(13, 8, x, y, '#1d4d44', 175);
      else if (((x * 13 + y * 7) & 7) < 2) px(13, 8, x, y, '#4a7c38', 165);
    }
  }
  // (14,8) DARK_PRISMARINE (deep blue-green monument masonry)
  fillNoise(14, 8, '#234f4d', '#346e6a', '#163634', 165);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (x % 4 === 0 || y % 4 === 0) px(14, 8, x, y, '#102927', 180);
    }
  }
  // (15,8) SAKURA_WOOD (dark plum-brown cherry bark)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      px(15, 8, x, y, x % 4 === 0 ? '#3b242a' : ((y * 3 + x) & 3) === 0 ? '#5c3b44' : '#4a2e35', 165);
    }
  }
  // (16,8) SAKURA_PLANKS (soft rosy cherry wood planks)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const seam = y % 4 === 0;
      px(16, 8, x, y, seam ? '#a86b7a' : ((x + y) & 2) ? '#eab6c2' : '#d898a8', 145);
    }
  }
  // (17,8) SAKURA_LEAVES (authentic Minecraft cherry blossom clusters)
  drawMinecraftLeaves(17, 8, '#dc72a7', '#f19dc5', '#fccae1', '#fff2f8', MC_LEAF_SAKURA, 19);
  // (18,8) SAKURA_GRASS (spring green turf flecked with fallen pink petals)
  fillNoise(18, 8, '#6fb84f', '#8bd468', '#52943a', 140);
  px(18, 8, 3, 4, '#fbcfe8', 120);
  px(18, 8, 4, 4, '#f472b6', 120);
  px(18, 8, 11, 10, '#fbcfe8', 120);
  px(18, 8, 6, 13, '#f9a8d4', 120);
  // (19,8) FALLEN_PETAL (flat carpet of scattered pink blossom petals)
  clearTile(19, 8);
  const petalSpots = [[2,3],[5,2],[11,3],[13,6],[3,8],[8,7],[10,11],[4,13],[13,13],[7,12],[12,2],[6,6]];
  for (const [sx, sy] of petalSpots) {
    px(19, 8, sx, sy, '#fbcfe8', 110);
    if (sx + 1 < 16) px(19, 8, sx + 1, sy, '#f472b6', 110);
  }
  // (20,8) SHIPWRECK_WOOD (weathered dark water-logged oak planks)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const seam = y % 4 === 0 || (x + y) === 15;
      px(20, 8, x, y, seam ? '#261d14' : ((x * 5 + y) & 3) === 0 ? '#52402d' : '#403122', 175);
    }
  }
  // (21,8) ICE_SPIKE (translucent glacial blue spike)
  clearTile(21, 8);
  for (let y = 0; y < 16; y++) {
    const half = Math.max(0, Math.round((y / 15) * 4.8));
    for (let x = 8 - half; x <= 8 + half; x++) {
      px(21, 8, x, y, x === 8 ? '#eff6ff' : x < 8 ? '#93c5fd' : '#3b82f6', 110);
    }
  }

  // (22,8) FARMLAND & (23,8) FARMLAND_WET (tilled soil furrows!)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const furrow = y % 4 === 0;
      px(22, 8, x, y, furrow ? '#593a20' : ((x + y) & 1) ? '#7a5230' : '#6c4727', 165);
      px(23, 8, x, y, furrow ? '#2d1c0d' : ((x + y) & 1) ? '#422915' : '#382210', 180);
    }
  }

  // (24..27, 8) WHEAT_0..WHEAT_3 growth stages!
  const drawWheatStage = (col: number, heightPx: number, goldMode: number) => {
    clearTile(col, 8);
    const stalks = [3, 6, 9, 12];
    for (const sx of stalks) {
      for (let y = 15; y >= Math.max(1, 15 - heightPx); y--) {
        const isTip = y <= 15 - heightPx + 3;
        const c =
          goldMode === 2
            ? isTip ? '#fde047' : '#ca8a04'
            : goldMode === 1
              ? isTip ? '#bef264' : '#65a30d'
              : '#4ade80';
        px(col, 8, sx, y, c, 145);
        if (isTip && heightPx >= 10) {
          px(col, 8, sx + 1, y, goldMode === 2 ? '#facc15' : '#84cc16', 140);
        }
      }
    }
  };
  drawWheatStage(24, 3, 0);
  drawWheatStage(25, 7, 1);
  drawWheatStage(26, 11, 1);
  drawWheatStage(27, 14, 2);

  // (28,8) ENCHANT_TABLE top (crimson cloth over obsidian with gold book accent)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const cloth = x >= 2 && x <= 13 && y >= 2 && y <= 13;
      const goldTrim = cloth && (x === 2 || x === 13 || y === 2 || y === 13);
      const book = x >= 6 && x <= 9 && y >= 5 && y <= 10;
      px(
        28,
        8,
        x,
        y,
        book ? '#fde68a' : goldTrim ? '#facc15' : cloth ? '#b91c1c' : ((x + y) & 1) ? '#1e1b2e' : '#110f1c',
        book || goldTrim ? 220 : 175
      );
    }
  }
  // (29,8) ENCHANT_TABLE side (obsidian pedestal + diamond corners + crimson drape)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const drape = y <= 3;
      const diamondCorner = y >= 4 && y <= 7 && (x <= 2 || x >= 13);
      px(
        29,
        8,
        x,
        y,
        drape ? '#dc2626' : diamondCorner ? '#22d3ee' : ((x * 3 + y) & 3) === 0 ? '#2e2444' : '#161124',
        diamondCorner ? 230 : 185
      );
    }
  }

  // (30,8) NETHER_PORTAL (swirling translucent arcane violet vortex)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const swirl = Math.round(Math.sin((x - 7.5) * 0.65) + Math.cos((y - 7.5) * 0.65));
      const c = swirl > 0 ? '#e879f9' : swirl === 0 ? '#a855f7' : '#6b21a8';
      px(30, 8, x, y, c, 240);
    }
  }

  // (31,8) NETHERRACK (cracked dark crimson volcanic rock)
  fillNoise(31, 8, '#6e2323', '#8c3232', '#471313', 180);
  for (let i = 0; i < 16; i++) {
    px(31, 8, i, (i * 5) & 15, '#360d0d', 195);
  }

  // (18,10) NETHER_BRICKS (deep maroon fortress masonry)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const mortar = y % 4 === 0 || (x + (y & 4)) % 8 === 0;
      px(18, 10, x, y, mortar ? '#1c0b0e' : ((x + y) & 2) ? '#3d191f' : '#2e1116', 180);
    }
  }

  // (19,10) SOUL_SAND (dark brown sand with eerie ghostly faces)
  fillNoise(19, 10, '#4a382c', '#5e4838', '#33241b', 175);
  px(19, 10, 4, 4, '#1f1510', 40); px(19, 10, 7, 4, '#1f1510', 40); px(19, 10, 5, 7, '#1f1510', 40); px(19, 10, 6, 7, '#1f1510', 40);
  px(19, 10, 11, 10, '#1f1510', 40); px(19, 10, 13, 10, '#1f1510', 40); px(19, 10, 12, 13, '#1f1510', 40);

  // (20,10) QUARTZ_ORE (crimson netherrack embedded with bright ivory quartz veins)
  drawOre(20, 10, '#a89f96', '#e7e2dc', '#f5f2ed', '#ffffff', [[2, 2, 3, 2], [9, 3, 4, 3], [3, 9, 4, 3], [10, 11, 3, 2]], 620);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      // Tint stone background pixels of (20,10) to netherrack dark crimson where quartz didn't draw!
      const isQuartz =
        (x >= 2 && x <= 4 && y >= 2 && y <= 3) ||
        (x >= 9 && x <= 12 && y >= 3 && y <= 5) ||
        (x >= 3 && x <= 6 && y >= 9 && y <= 11) ||
        (x >= 10 && x <= 12 && y >= 11 && y <= 12);
      if (!isQuartz) {
        px(20, 10, x, y, ((x * 7 + y * 13) & 3) === 0 ? '#8a2b2b' : '#5e1a1a', 180);
      }
    }
  }

  // Helper to paint realistic wood rings for top/bottom of log trunks
  const drawLogRings = (col: number, row: number, bark: string, mid: string, core: string) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const ring = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        const c = ring > 6.6 ? bark : ring > 4.2 ? mid : ring > 2.2 ? core : mid;
        px(col, row, x, y, c, 155);
      }
    }
  };
  drawLogRings(21, 10, '#6e5235', '#c89e6c', '#e6c394'); // PALM_WOOD top
  drawLogRings(22, 10, '#3b242a', '#d88c9a', '#f2b8c6'); // SAKURA_WOOD top

  // === Row 11 (cols 0..11): 4 New Tree Species Bark, Rings & Cutout Foliage ===
  // (0,11) SWAMP_WOOD bark (dark olive-mossy mangrove bark) & (1,11) ring top
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const furrow = x % 4 === 0 || ((x * 5 + y * 3) & 7) === 0;
      const moss = ((x * 11 + y * 7) & 15) === 0;
      px(0, 11, x, y, moss ? '#4c7c34' : furrow ? '#2c2519' : ((x + y) & 1) ? '#443a27' : '#3a3120', 170);
    }
  }
  drawLogRings(1, 11, '#2c2519', '#7d7352', '#9e9168');
  // (2,11) SWAMP_LEAVES cutout (authentic Minecraft olive-green swamp canopy)
  drawMinecraftLeaves(2, 11, '#243813', '#38571e', '#4f782c', '#6a993d', MC_LEAF_OAK, 20);

  // (3,11) SPRUCE_WOOD bark (rich dark conifer brown) & (4,11) ring top
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const groove = (x === 3 || x === 7 || x === 12) && ((y + x) % 3 !== 0);
      px(3, 11, x, y, groove ? '#24160d' : ((x * 3 + y * 5) & 3) === 0 ? '#4d311e' : '#3a2415', 175);
    }
  }
  drawLogRings(4, 11, '#24160d', '#9e7045', '#c2905e');
  // (5,11) SPRUCE_LEAVES cutout (authentic Minecraft pine needle clusters)
  drawMinecraftLeaves(5, 11, '#1a301e', '#28472e', '#386141', '#4f8059', MC_LEAF_SPRUCE, 21);

  // (6,11) DARK_OAK_WOOD bark (deep espresso-charcoal coarse oak bark) & (7,11) ring top
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ridge = (x % 3 === 0) && ((y * 5 + x) % 4 !== 0);
      px(6, 11, x, y, ridge ? '#1a110b' : ((x + y * 3) & 3) === 0 ? '#382518' : '#291b11', 180);
    }
  }
  drawLogRings(7, 11, '#1a110b', '#6b4930', '#8c6242');
  // (8,11) DARK_OAK_LEAVES cutout (authentic Minecraft lush deep emerald canopy)
  drawMinecraftLeaves(8, 11, '#16380b', '#235714', '#33781e', '#4ca12e', MC_LEAF_OAK, 22);

  // (9,11) ACACIA_WOOD bark (silver-ash furrowed bark) & (10,11) warm orange heartwood rings!
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const fissure = (x === 2 || x === 6 || x === 10 || x === 14) && ((y + x) % 4 !== 0);
      px(9, 11, x, y, fissure ? '#45433f' : ((x * 5 + y) & 3) === 0 ? '#858078' : '#69655e', 165);
    }
  }
  drawLogRings(10, 11, '#69655e', '#d97336', '#eb9354');
  // (11,11) ACACIA_LEAVES cutout (authentic Minecraft warm sunlit olive-savanna canopy)
  drawMinecraftLeaves(11, 11, '#415210', '#5f751b', '#7e9929', '#a2bf3d', MC_LEAF_ACACIA, 23);

  // === Row 11 (cols 12..27): 16 Architectural & Creative Building Blocks ===
  const rBuild = seededRand(1112);
  // (12,11) OAK_SLAB
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const seam = y === 7 || y === 8;
      const plank = ((x + (y < 8 ? 0 : 8)) & 7) === 0;
      px(12, 11, x, y, seam ? '#6b4728' : plank ? '#8c6239' : rBuild() > 0.5 ? '#c29258' : '#b38148', seam ? 110 : 155);
    }
  }
  // (13,11) STONE_SLAB
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = y === 0 || y === 7 || y === 8 || y === 15;
      px(13, 11, x, y, border ? '#6e757a' : rBuild() > 0.5 ? '#a8afb5' : '#969da3', border ? 120 : 170);
    }
  }
  // (14,11) COBBLESTONE
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const mortar = ((x % 5 === 0) && (y % 4 !== 0)) || (y % 4 === 0);
      px(14, 11, x, y, mortar ? '#4c5257' : ((x + y) % 3 === 0 ? '#9aa0a6' : rBuild() > 0.5 ? '#7c8287' : '#6b7075'), mortar ? 100 : 170);
    }
  }
  // (15,11) COBBLESTONE_WALL
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const mortar = (x % 6 === 0) || (y % 5 === 0);
      px(15, 11, x, y, mortar ? '#494e52' : rBuild() > 0.45 ? '#878d92' : '#70757a', mortar ? 95 : 165);
    }
  }
  // (16,11) WOOD_FENCE
  clearTile(16, 11);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const post = x >= 6 && x <= 9;
      const rail = (y >= 4 && y <= 6) || (y >= 11 && y <= 13);
      if (post || rail) {
        px(16, 11, x, y, post ? '#a87846' : '#8c6036', post ? 160 : 140);
      }
    }
  }
  // (17,11) WOOD_STAIRS
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const line = y % 4 === 0 || (x === 8 && y < 8);
      px(17, 11, x, y, line ? '#634124' : y < 8 ? '#c7975c' : '#a87942', line ? 105 : 160);
    }
  }
  // (18,11) STONE_STAIRS
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const line = y % 4 === 0 || (x === 8 && y < 8);
      px(18, 11, x, y, line ? '#565c61' : y < 8 ? '#afb6bd' : '#8e959c', line ? 110 : 170);
    }
  }
  // (19,11) WINDOW_FRAME (warm timber muntin window with sky-tinted cutout glass)
  clearTile(19, 11);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const frame = x <= 1 || x >= 14 || y <= 1 || y >= 14 || x === 7 || x === 8 || y === 7 || y === 8;
      if (frame) {
        px(19, 11, x, y, (x + y) % 2 === 0 ? '#784e2a' : '#633f20', 145);
      } else if ((x + y) === 9 || (x + y) === 10 || (x === 3 && y === 3)) {
        px(19, 11, x, y, '#d8f3ff', 220);
      }
    }
  }
  // (20,11) MARBLE_BLOCK
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const vein = Math.abs(Math.sin(x * 0.48 + y * 0.32)) > 0.94;
      const border = x === 0 || y === 0;
      px(20, 11, x, y, border ? '#cfd6dc' : vein ? '#b8c1c9' : rBuild() > 0.4 ? '#f2f5f7' : '#e6ebef', vein ? 150 : 195);
    }
  }
  // (21,11) MARBLE_PILLAR (fluted classical column)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const cap = y <= 1 || y >= 14;
      const flute = x % 4 === 0 || x % 4 === 3;
      px(21, 11, x, y, cap ? '#d5dce3' : flute ? '#edf1f5' : '#cdd5dc', cap ? 185 : flute ? 195 : 145);
    }
  }
  // (22,11) CHECKER_TILE
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const white = ((Math.floor(x / 8) + Math.floor(y / 8)) & 1) === 0;
      const seam = x === 0 || x === 8 || y === 0 || y === 8;
      px(22, 11, x, y, seam ? '#5e656b' : white ? '#e8edf2' : '#262d33', white ? 185 : 115);
    }
  }
  // (23,11) ROOF_TERRACOTTA (curved warm Mediterranean clay roof tiles)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 4);
      const off = (row % 2) * 3;
      const seam = y % 4 === 3 || (x + off) % 6 === 0;
      px(23, 11, x, y, seam ? '#782b1d' : y % 4 === 0 ? '#d96945' : rBuild() > 0.45 ? '#be4f31' : '#a84227', seam ? 95 : 170);
    }
  }
  // (24,11) ROOF_SLATE (dark blue-grey European shingle roof)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 4);
      const off = (row % 2) * 2;
      const seam = y % 4 === 3 || (x + off) % 5 === 0;
      px(24, 11, x, y, seam ? '#26303d' : y % 4 === 0 ? '#5b6f85' : '#405061', seam ? 95 : 165);
    }
  }
  // (25,11) MOSSY_COBBLESTONE
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const moss = ((x * 5 + y * 9) % 7 === 0) || (y > 10 && rBuild() < 0.42);
      const mortar = ((x % 5 === 0) && (y % 4 !== 0)) || (y % 4 === 0);
      px(25, 11, x, y, moss ? '#4b7d39' : mortar ? '#454c46' : '#7a807c', moss ? 150 : mortar ? 95 : 165);
    }
  }
  // (26,11) CARPET_RED (rich woven crimson wool carpet with gold trim)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const trim = x === 1 || x === 14 || y === 1 || y === 14;
      const outer = x === 0 || x === 15 || y === 0 || y === 15;
      px(26, 11, x, y, outer ? '#6e161d' : trim ? '#d9a441' : ((x + y) & 1) === 0 ? '#b3242e' : '#9c1c25', trim ? 190 : 140);
    }
  }
  // (27,11) LAMP_POST (glowing village lantern cap)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const cap = y <= 2 || y >= 13 || x <= 1 || x >= 14;
      const core = x >= 4 && x <= 11 && y >= 4 && y <= 11;
      px(27, 11, x, y, cap ? '#363b42' : core ? '#fff3bf' : '#ffc94d', cap ? 130 : 255);
    }
  }

  // === Row 12 (cols 0..6): Signs, Rails, Furniture & Decor Barrel ===
  // (0,12) SIGN_POST (wooden signpost plaque & post)
  clearTile(0, 12);
  for (let y = 2; y <= 9; y++) {
    for (let x = 1; x <= 14; x++) {
      const border = y === 2 || y === 9 || x === 1 || x === 14;
      const grain = ((x * 3 + y * 7) % 5) === 0;
      const ink = (y === 4 || y === 7) && x >= 3 && x <= 12 && (x % 3 !== 0);
      px(0, 12, x, y, border ? '#5c3c1e' : ink ? '#3d2814' : grain ? '#9f7245' : '#b88855', border ? 120 : 165);
    }
  }
  for (let y = 10; y <= 15; y++) {
    for (let x = 7; x <= 8; x++) {
      px(0, 12, x, y, x === 7 ? '#7a5229' : '#5e3e1e', 140);
    }
  }

  // (1,12) RAIL (wooden ties + steel rails)
  clearTile(1, 12);
  for (let y = 0; y < 16; y++) {
    const tie = y === 2 || y === 3 || y === 7 || y === 8 || y === 12 || y === 13;
    for (let x = 1; x <= 14; x++) {
      if (x === 3 || x === 4 || x === 11 || x === 12) {
        const hi = x === 3 || x === 11;
        px(1, 12, x, y, hi ? '#d6dce5' : '#8a94a6', hi ? 195 : 155);
      } else if (tie) {
        px(1, 12, x, y, (x + y) % 3 === 0 ? '#694626' : '#805730', 130);
      }
    }
  }

  // (2,12) WOOD_CHAIR (carved oak planks)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const seam = y % 4 === 0 || (x + Math.floor(y / 4) * 3) % 7 === 0;
      px(2, 12, x, y, seam ? '#614122' : (x + y) % 3 === 0 ? '#9c6e3f' : '#ab7a47', seam ? 110 : 160);
    }
  }

  // (3,12) WOOD_TABLE (warm walnut tabletop with border inlay)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const edge = x === 0 || x === 15 || y === 0 || y === 15;
      const inlay = x === 2 || x === 13 || y === 2 || y === 13;
      const grain = ((x * 2 + y * 5) % 6) === 0;
      px(3, 12, x, y, edge ? '#4a2e14' : inlay ? '#6e4723' : grain ? '#8f5f31' : '#a16e3d', edge ? 110 : 165);
    }
  }

  // (4,12) STONE_BENCH (chiseled granite stone)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const bevel = x === 0 || x === 15 || y === 0 || y === 15;
      const speck = ((x * 7 + y * 13) % 9) === 0;
      px(4, 12, x, y, bevel ? '#5b616a' : speck ? '#a3abb8' : '#808894', bevel ? 120 : 155);
    }
  }

  // (5,12) BARREL_DECOR side (wooden staves + iron bands)
  for (let y = 0; y < 16; y++) {
    const band = y === 3 || y === 4 || y === 11 || y === 12;
    for (let x = 0; x < 16; x++) {
      const seam = x % 4 === 0;
      if (band) {
        const rivet = x % 4 === 2 && (y === 3 || y === 12);
        px(5, 12, x, y, rivet ? '#cbd5e1' : '#3a404a', rivet ? 200 : 140);
      } else {
        px(5, 12, x, y, seam ? '#4d3017' : x % 4 === 1 ? '#996839' : '#82552c', seam ? 105 : 158);
      }
    }
  }

  // (6,12) BARREL_DECOR top/bottom (circular iron rim + plank lid)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const edge = x === 0 || x === 15 || y === 0 || y === 15;
      const ring = x === 1 || x === 14 || y === 1 || y === 14;
      const bung = (x === 10 || x === 11) && (y === 7 || y === 8);
      px(6, 12, x, y, edge ? '#2e343d' : ring ? '#515a66' : bung ? '#4a2e16' : y % 4 === 0 ? '#5c3a1d' : '#966538', 150);
    }
  }

  // === Row 12 (cols 8..11): Throwable & Vehicle Items ===
  // (8,12) snowball
  clearTile(8, 12);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d <= 5.2) {
        const hi = d <= 3.1 && x < 8 && y < 8;
        const rim = d > 4.2;
        px(8, 12, x, y, rim ? '#94a3b8' : hi ? '#ffffff' : x + y > 16 ? '#cbd5e1' : '#e2e8f0', hi ? 230 : 165);
      }
    }
  }

  // (9,12) dynamite (red TNT sticks + lit fuse spark)
  clearTile(9, 12);
  for (let y = 5; y <= 13; y++) {
    for (let x = 4; x <= 11; x++) {
      const band = y === 7 || y === 11;
      const gap = x === 7 || x === 8;
      if (gap && !band) continue;
      px(9, 12, x, y, band ? '#2b2d34' : x === 4 || x === 9 ? '#f87171' : '#dc2626', band ? 130 : 185);
    }
  }
  px(9, 12, 8, 4, '#d6b485', 140);
  px(9, 12, 9, 3, '#d6b485', 140);
  px(9, 12, 10, 2, '#f97316', 255);
  px(9, 12, 11, 2, '#fef08a', 255);
  px(9, 12, 10, 1, '#fde047', 255);

  // (10,12) boat (wooden oak rowboat with oars)
  clearTile(10, 12);
  for (let y = 7; y <= 12; y++) {
    const pad = y >= 11 ? 3 : y === 10 ? 2 : 1;
    for (let x = pad; x <= 15 - pad; x++) {
      const inside = y <= 9 && x > pad + 1 && x < 14 - pad;
      px(10, 12, x, y, inside ? '#6e4722' : y === 7 ? '#c28f54' : y >= 11 ? '#5b391a' : '#9c6a36', 165);
    }
  }
  px(10, 12, 5, 6, '#e2e8f0', 175);
  px(10, 12, 10, 6, '#e2e8f0', 175);
  px(10, 12, 4, 5, '#8c5d32', 150);
  px(10, 12, 11, 5, '#8c5d32', 150);

  // (11,12) minecart (iron cart with dark interior & wheels)
  clearTile(11, 12);
  for (let y = 5; y <= 11; y++) {
    for (let x = 2; x <= 13; x++) {
      const inner = y <= 7 && x >= 4 && x <= 11;
      const rim = y === 5 || x === 2 || x === 13 || y === 11;
      px(11, 12, x, y, inner ? '#1f2937' : rim ? '#9ca3af' : y === 8 ? '#64748b' : '#475569', rim ? 185 : 140);
    }
  }
  for (const wx of [4, 5, 10, 11]) {
    px(11, 12, wx, 12, '#1e293b', 130);
    px(11, 12, wx, 13, '#334155', 140);
  }

  // === Rows 9 & 10: 50 Distinct Stylized Glowing Lamps ===
  for (const lamp of LAMPS_50) {
    const tc = lamp.col;
    const tr = lamp.row;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const edge = x === 0 || x === 15 || y === 0 || y === 15;
        const corner = (x <= 1 || x >= 14) && (y <= 1 || y >= 14);
        const dist = Math.hypot(x - 7.5, y - 7.5);
        let col = lamp.glowCss;
        let bright = 240;
        if (lamp.style === 'lantern') {
          if (edge || (x === 7 && y === 1) || (x === 8 && y === 1)) { col = lamp.frameCss; bright = 160; }
          else if (dist < 3.6) { col = lamp.coreCss; bright = 255; }
        } else if (lamp.style === 'crystal') {
          if (corner || edge) { col = lamp.frameCss; bright = 155; }
          else if (Math.abs(x - 7.5) + Math.abs(y - 7.5) < 4.5) { col = lamp.coreCss; bright = 255; }
        } else if (lamp.style === 'orb') {
          if (dist > 6.2) { col = lamp.frameCss; bright = 165; }
          else if (dist < 3.2) { col = lamp.coreCss; bright = 255; }
        } else if (lamp.style === 'pillar') {
          if (x <= 2 || x >= 13 || y === 0 || y === 15) { col = lamp.frameCss; bright = 170; }
          else if (x >= 6 && x <= 9) { col = lamp.coreCss; bright = 255; }
        } else if (lamp.style === 'paper') {
          if (edge || y === 5 || y === 10) { col = lamp.frameCss; bright = 150; }
          else if (dist < 4.0) { col = lamp.coreCss; bright = 255; }
        } else {
          // rune
          const runeCross = (x === 7 || x === 8 || y === 7 || y === 8) && dist < 5.5;
          if (edge || corner) { col = lamp.frameCss; bright = 160; }
          else if (runeCross) { col = lamp.coreCss; bright = 255; }
        }
        px(tc, tr, x, y, col, bright);
      }
    }
  }

  // === Row 13: 14 New Woven Wool Carpets (cols 0..13) & 15 Flower Dyes (cols 16..30) ===
  for (const cp of ALL_CARPET_COLORS) {
    if (cp.id === 248) continue;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const edge = x === 0 || x === 15 || y === 0 || y === 15;
        const innerBorder = (x === 2 || x === 13 || y === 2 || y === 13) && x >= 2 && x <= 13 && y >= 2 && y <= 13;
        const weave = (x + y) % 2 === 0;
        const col = edge || innerBorder ? cp.trimHex : cp.hex;
        px(cp.col, cp.row, x, y, col, edge ? 130 : innerBorder ? 175 : weave ? 160 : 148);
      }
    }
  }
  for (const d of DYE_COLORS) {
    clearTile(d.col, d.row);
    for (let y = 3; y <= 13; y++) {
      for (let x = 3; x <= 12; x++) {
        const dist = Math.hypot((x - 7.5) / 4.8, (y - 8.2) / 5.0);
        if (dist > 1.0) continue;
        const edge = dist > 0.78;
        const highlight = x <= 6 && y <= 6 && dist < 0.72;
        px(d.col, d.row, x, y, edge ? '#334155' : highlight ? '#ffffff' : d.hex, edge ? 120 : highlight ? 220 : 185);
      }
    }
  }

  // === Row 14: Jungle & Spruce Biomes (0..5) + Architectural Shapes & Terracotta (6..23) ===
  const drawSolidPlank = (col: number, base: string, grain: string, dark: string) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const seam = y % 4 === 0 || (x === 0 && y < 8) || (x === 8 && y >= 8);
        const speck = (x * 7 + y * 13) % 5 === 0;
        px(col, 14, x, y, seam ? dark : speck ? grain : base, seam ? 110 : speck ? 155 : 145);
      }
    }
  };
  drawSolidPlank(0, '#6e4b2c', '#7d5634', '#462e18'); // SPRUCE_PLANKS
  // (1,14) SPRUCE_GRASS (cool pine-emerald turf)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const speck = (x * 5 + y * 11) % 7 === 0;
      px(1, 14, x, y, speck ? '#4d8a68' : (x + y) % 3 === 0 ? '#2f6349' : '#3a7557', speck ? 155 : 138);
    }
  }
  // (2,14) JUNGLE_WOOD
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const stripe = (x + (y >> 2)) % 4 === 0;
      const moss = y > 10 && (x * 3 + y) % 5 === 0;
      px(2, 14, x, y, moss ? '#3e7329' : stripe ? '#4e3922' : '#6c4f31', stripe ? 120 : 142);
    }
  }
  // (3,14) JUNGLE_LEAVES (authentic Minecraft lush tropical jungle canopy)
  drawMinecraftLeaves(3, 14, '#1a4708', '#296b10', '#3c911a', '#59ba29', MC_LEAF_OAK, 24);
  // (4,14) JUNGLE_GRASS
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const hi = (x * 7 + y * 3) % 5 === 0;
      px(4, 14, x, y, hi ? '#4ca336' : (x + y) % 2 === 0 ? '#327824' : '#3b8c2a', hi ? 158 : 138);
    }
  }
  drawSolidPlank(5, '#9d6b47', '#b37e58', '#684228'); // JUNGLE_PLANKS

  // Slabs & Stairs tiles (6..13)
  const copyRectStyle = (col: number, base: string, trim: string, dark: string, isStair: boolean) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (isStair && x < 8 && y < 8) continue;
        if (!isStair && y < 8) continue;
        const seam = x % 4 === 0 || y % 4 === 0;
        const topRim = isStair ? (y === 8 && x < 8) || (y === 0 && x >= 8) : y === 8;
        px(col, 14, x, y, seam ? dark : topRim ? trim : base, topRim ? 175 : seam ? 115 : 148);
      }
    }
  };
  copyRectStyle(6, '#9c4338', '#bd5c50', '#6b2921', false); // BRICK_SLAB
  copyRectStyle(7, '#eef2f6', '#ffffff', '#cbd5e1', false); // MARBLE_SLAB
  copyRectStyle(8, '#e8b5c2', '#f7d6df', '#b87e8d', false); // SAKURA_SLAB
  copyRectStyle(9, '#6e4b2c', '#8a603b', '#462e18', false); // SPRUCE_SLAB
  copyRectStyle(10, '#9c4338', '#bd5c50', '#6b2921', true); // BRICK_STAIRS
  copyRectStyle(11, '#eef2f6', '#ffffff', '#cbd5e1', true); // MARBLE_STAIRS
  copyRectStyle(12, '#e8b5c2', '#f7d6df', '#b87e8d', true); // SAKURA_STAIRS
  copyRectStyle(13, '#6e4b2c', '#8a603b', '#462e18', true); // SPRUCE_STAIRS

  // (14,14) OAK_PILLAR & (15,14) STONE_PILLAR
  for (const [col, mid, hi, lo] of [[14, '#8c6239', '#ab7b4c', '#593b1f'], [15, '#94a3b8', '#cbd5e1', '#475569']] as const) {
    clearTile(col, 14);
    for (let y = 0; y < 16; y++) {
      for (let x = 4; x <= 11; x++) {
        const cap = y <= 1 || y >= 14;
        px(col, 14, x, y, cap || x === 6 ? hi : x === 11 ? lo : mid, cap ? 168 : 145);
      }
    }
  }
  // (16,14) OAK_ARCH & (17,14) STONE_ARCH
  for (const [col, main, trim] of [[16, '#8c6239', '#593b1f'], [17, '#94a3b8', '#475569']] as const) {
    clearTile(col, 14);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const inCutout = x >= 4 && x <= 11 && y >= 6 && !(y <= 8 && (x === 4 || x === 11));
        if (inCutout) continue;
        px(col, 14, x, y, (x + y) % 4 === 0 ? trim : main, 148);
      }
    }
  }
  // (18,14) GLASS_PANE
  clearTile(18, 14);
  for (let y = 2; y <= 13; y++) {
    for (let x = 6; x <= 9; x++) {
      const frame = y === 2 || y === 13 || x === 6 || x === 9;
      px(18, 14, x, y, frame ? '#94a3b8' : '#d8f3ff', frame ? 165 : 210);
    }
  }
  // (19,14) IRON_BARS
  clearTile(19, 14);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (x === 3 || x === 4 || x === 7 || x === 8 || x === 11 || x === 12 || y === 4 || y === 11) {
        px(19, 14, x, y, x % 4 === 3 || y === 4 ? '#cbd5e1' : '#475569', 165);
      }
    }
  }
  // (20,14) FLOWER_POT
  clearTile(20, 14);
  for (let y = 9; y <= 15; y++) {
    const pad = y >= 13 ? 4 : y >= 11 ? 3 : 2;
    for (let x = pad; x <= 15 - pad; x++) {
      px(20, 14, x, y, y === 9 ? '#d97745' : x === pad ? '#8c3f1c' : '#b85a2e', y === 9 ? 160 : 140);
    }
  }
  px(20, 14, 7, 7, '#228b22', 155);
  px(20, 14, 8, 6, '#228b22', 155);
  px(20, 14, 8, 4, '#ef4444', 210);
  px(20, 14, 7, 4, '#f87171', 215);
  px(20, 14, 8, 5, '#facc15', 220);

  // Colored Terracotta (21..23)
  const drawTerra = (col: number, base: string, noiseCol: string) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const speckle = (x * 11 + y * 7) % 6 === 0;
        px(col, 14, x, y, speckle ? noiseCol : base, speckle ? 142 : 150);
      }
    }
  };
  drawTerra(21, '#e8e0d5', '#d6ccc0');
  drawTerra(22, '#3b6ca8', '#2c5587');
  drawTerra(23, '#d9a43b', '#ba8622');

  // === Row 15: Crisp Minecraft-style Amethyst Cluster, Shard, Tools, Armor, Shield & 13 Geode Blocks ===
  // (0,15) AMETHYST_CLUSTER — glowing crystal spikes with bright white-lavender star glints
  clearTile(0, 15);
  const drawSpike = (x0: number, y0: number, h: number, w: number, colDark: string, colMid: string, colBright: string) => {
    for (let dy = 0; dy < h; dy++) {
      const t = dy / h;
      const half = Math.max(0, Math.round((w * (1 - t)) / 2));
      for (let dx = -half; dx <= half; dx++) {
        const c = dy >= h - 2 ? '#ffffff' : dx < 0 ? colDark : dx === 0 ? colBright : colMid;
        px(0, 15, x0 + dx, y0 - dy, c, 240);
      }
    }
  };
  drawSpike(4, 15, 9, 3, '#5b21b6', '#9333ea', '#d8b4fe');
  drawSpike(8, 15, 13, 4, '#6b21a8', '#a855f7', '#f3e8ff');
  drawSpike(12, 15, 8, 3, '#4c1d95', '#7e22ce', '#c084fc');
  // Sparkling 4-point star flecks around crystal tips
  px(0, 15, 3, 4, '#ffffff', 255);
  px(0, 15, 12, 5, '#fdf4ff', 255);
  px(0, 15, 8, 1, '#ffffff', 255);
  px(0, 15, 7, 2, '#e9d5ff', 255);
  px(0, 15, 9, 2, '#e9d5ff', 255);

  // (1,15) amethyst_shard
  clearTile(1, 15);
  for (let i = 0; i < 10; i++) {
    const cx = 4 + Math.round(i * 0.7);
    const cy = 12 - i;
    px(1, 15, cx, cy, '#a855f7', 235);
    px(1, 15, cx + 1, cy, i > 6 ? '#ffffff' : '#d8b4fe', 245);
    if (i > 1 && i < 8) px(1, 15, cx - 1, cy + 1, '#6b21a8', 225);
  }
  px(1, 15, 12, 2, '#ffffff', 255);

  // (2,15) amethyst_sword
  clearTile(2, 15);
  for (let i = 0; i < 9; i++) {
    px(2, 15, 6 + i, 9 - i, i > 6 ? '#f5d0fe' : '#a855f7', 240);
    px(2, 15, 7 + i, 10 - i, '#6b21a8', 225);
  }
  for (let i = -2; i <= 2; i++) px(2, 15, 6 + i, 10 + i, '#4c1d95', 220);
  px(2, 15, 4, 12, '#78350f', 190);
  px(2, 15, 3, 13, '#92400e', 190);
  px(2, 15, 14, 1, '#ffffff', 255);

  // (3,15) amethyst_pickaxe
  clearTile(3, 15);
  for (let i = 0; i < 9; i++) px(3, 15, 3 + i, 12 - i, '#92400e', 190);
  for (let i = 0; i < 8; i++) {
    px(3, 15, 6 + i, 2 + Math.floor(i * 0.4), i % 2 === 0 ? '#d8b4fe' : '#a855f7', 240);
    px(3, 15, 12 - Math.floor(i * 0.3), 3 + i, '#7e22ce', 235);
  }
  px(3, 15, 12, 3, '#ffffff', 255);

  // (4,15) amethyst_axe
  clearTile(4, 15);
  for (let i = 0; i < 10; i++) px(4, 15, 4 + i, 13 - i, '#92400e', 190);
  for (let y = 2; y <= 7; y++) {
    for (let x = 7; x <= 12; x++) {
      if (x + y >= 11 && x + y <= 17) px(4, 15, x, y, x > 10 ? '#f3e8ff' : '#9333ea', 235);
    }
  }
  px(4, 15, 12, 3, '#ffffff', 250);

  // (5,15) amethyst_shovel
  clearTile(5, 15);
  for (let i = 0; i < 9; i++) px(5, 15, 3 + i, 13 - i, '#92400e', 190);
  for (let y = 2; y <= 6; y++) {
    for (let x = 9; x <= 13; x++) px(5, 15, x, y, x + y <= 16 ? '#d8b4fe' : '#7e22ce', 235);
  }
  px(5, 15, 12, 2, '#ffffff', 255);

  // (6,15) amethyst_helmet, (7,15) amethyst_chestplate, (8,15) amethyst_leggings, (9,15) amethyst_boots, (10,15) amethyst_shield
  clearTile(6, 15);
  for (let y = 4; y <= 11; y++) {
    for (let x = 3; x <= 12; x++) {
      if (y === 4 && (x === 3 || x === 12)) continue;
      if (y >= 8 && x >= 6 && x <= 9) continue;
      px(6, 15, x, y, y <= 6 ? '#c084fc' : x <= 4 || x >= 11 ? '#581c87' : '#9333ea', 230);
    }
  }
  px(6, 15, 6, 5, '#ffffff', 250);

  clearTile(7, 15);
  for (let y = 2; y <= 13; y++) {
    for (let x = 2; x <= 13; x++) {
      if (y <= 4 && x >= 6 && x <= 9) continue;
      if (y >= 7 && (x <= 3 || x >= 12)) continue;
      px(7, 15, x, y, y <= 5 ? '#d8b4fe' : x % 5 === 0 ? '#6b21a8' : '#9333ea', 235);
    }
  }
  px(7, 15, 8, 7, '#f5d0fe', 250);

  clearTile(8, 15);
  for (let y = 2; y <= 14; y++) {
    for (let x = 3; x <= 12; x++) {
      if (y >= 7 && x >= 7 && x <= 8) continue;
      px(8, 15, x, y, y <= 4 ? '#c084fc' : '#7e22ce', 230);
    }
  }

  clearTile(9, 15);
  for (let y = 6; y <= 14; y++) {
    for (let x = 2; x <= 6; x++) px(9, 15, x, y, y >= 12 ? '#581c87' : '#a855f7', 230);
    for (let x = 9; x <= 13; x++) px(9, 15, x, y, y >= 12 ? '#581c87' : '#a855f7', 230);
  }
  px(9, 15, 4, 7, '#f3e8ff', 245);
  px(9, 15, 11, 7, '#f3e8ff', 245);

  clearTile(10, 15);
  for (let y = 2; y <= 14; y++) {
    const pad = y >= 11 ? y - 10 : 2;
    for (let x = pad; x <= 15 - pad; x++) {
      const border = x === pad || x === 15 - pad || y === 2;
      px(10, 15, x, y, border ? '#e9d5ff' : Math.abs(x - 7.5) < 1.5 ? '#c084fc' : '#6b21a8', border ? 245 : 230);
    }
  }
  px(10, 15, 8, 6, '#ffffff', 255);

  // (11,15) BUDDING_AMETHYST (block with sparkling white-purple cross nodes)
  drawPatternNoise(11, 15, ['#581c87', '#7e22ce', '#a855f7', '#4c1d95', '#d8b4fe'], [26, 26, 22, 16, 10], 1511, 20);
  for (const [sx, sy] of [[4, 4], [11, 5], [7, 11], [12, 12]]) {
    px(11, 15, sx, sy, '#ffffff', 255);
    px(11, 15, sx - 1, sy, '#e9d5ff', 245);
    px(11, 15, sx + 1, sy, '#e9d5ff', 245);
    px(11, 15, sx, sy - 1, '#e9d5ff', 245);
    px(11, 15, sx, sy + 1, '#e9d5ff', 245);
  }
  // (12,15) AMETHYST_BRICKS
  drawBrickPattern(12, 15, ['#7e22ce', '#9333ea', '#a855f7', '#6b21a8'], '#3b0764', '#d8b4fe', false);
  // (13,15) AMETHYST_PILLAR
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const cap = y <= 1 || y >= 14;
      const flute = x % 4 === 0;
      px(13, 15, x, y, cap ? '#d8b4fe' : flute ? '#581c87' : '#9333ea', cap ? 210 : 185);
    }
  }
  // (14,15) AMETHYST_LAMP (glowing radiant core)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const edge = x === 0 || x === 15 || y === 0 || y === 15;
      const dist = Math.hypot(x - 7.5, y - 7.5);
      px(14, 15, x, y, edge ? '#3b0764' : dist < 3.5 ? '#ffffff' : dist < 6 ? '#f0abfc' : '#a855f7', edge ? 190 : 255);
    }
  }
  // (15,15) AMETHYST_LANTERN (cutout hanging crystal lantern)
  clearTile(15, 15);
  for (let x = 5; x <= 10; x++) {
    px(15, 15, x, 3, '#334155', 190);
    px(15, 15, x, 13, '#334155', 190);
  }
  px(15, 15, 7, 1, '#64748b', 190);
  px(15, 15, 8, 2, '#64748b', 190);
  for (let y = 4; y <= 12; y++) {
    for (let x = 4; x <= 11; x++) {
      const rim = x === 4 || x === 11;
      px(15, 15, x, y, rim ? '#1e293b' : y >= 7 && y <= 9 && x >= 6 && x <= 9 ? '#ffffff' : '#c084fc', rim ? 190 : 255);
    }
  }
  // (16,15) AMETHYST_GLASS (tinted crystal window with shine streaks)
  clearTile(16, 15);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const frame = x === 0 || x === 15 || y === 0 || y === 15;
      const shine = x + y === 7 || x + y === 8 || x + y === 21;
      if (frame) px(16, 15, x, y, '#7e22ce', 210);
      else if (shine) px(16, 15, x, y, '#f5d0fe', 200);
      else px(16, 15, x, y, '#a855f7', 120);
    }
  }
  // (17,15) AMETHYST_STAIRS, (18,15) AMETHYST_SLAB, (19,15) AMETHYST_WALL, (20,15) AMETHYST_TABLE, (21,15) AMETHYST_CHAIR, (22,15) AMETHYST_PEDESTAL, (23,15) AMETHYST_CHANDELIER
  drawPatternNoise(17, 15, ['#6b21a8', '#9333ea', '#a855f7', '#d8b4fe'], [30, 30, 22, 18], 1517, 18);
  drawPatternNoise(18, 15, ['#7e22ce', '#a855f7', '#c084fc', '#581c87'], [30, 30, 22, 18], 1518, 18);
  drawBrickPattern(19, 15, ['#6b21a8', '#7e22ce', '#9333ea'], '#3b0764', '#c084fc', false);
  drawPatternNoise(20, 15, ['#581c87', '#7e22ce', '#a855f7', '#e9d5ff'], [25, 30, 25, 20], 1520, 18);
  drawPatternNoise(21, 15, ['#6b21a8', '#9333ea', '#c084fc'], [35, 35, 30], 1521, 18);
  drawPatternNoise(22, 15, ['#4c1d95', '#7e22ce', '#d8b4fe'], [30, 35, 35], 1522, 20);
  // (23,15) AMETHYST_CHANDELIER (cutout sparkling hanging arms)
  clearTile(23, 15);
  for (let y = 0; y <= 10; y++) px(23, 15, 7, y, '#94a3b8', 200);
  for (let x = 2; x <= 13; x++) px(23, 15, x, 7, '#a855f7', 230);
  for (const cx of [2, 7, 13]) {
    px(23, 15, cx, 5, '#ffffff', 255);
    px(23, 15, cx, 6, '#f0abfc', 255);
    px(23, 15, cx, 8, '#d8b4fe', 250);
  }
  px(23, 15, 7, 11, '#ffffff', 255);
  px(23, 15, 6, 10, '#e9d5ff', 250);
  px(23, 15, 8, 10, '#e9d5ff', 250);

  // (24,15) BELL — golden bronze sanctuary bell with dark beam bar
  clearTile(24, 15);
  for (let x = 2; x <= 13; x++) {
    px(24, 15, x, 1, '#5c3a21', 255);
    px(24, 15, x, 2, '#784e2e', 255);
  }
  for (let x = 6; x <= 9; x++) px(24, 15, x, 3, '#3b2414', 255);
  for (let y = 4; y <= 11; y++) {
    const spread = y >= 10 ? 5 : y >= 7 ? 4 : 3;
    for (let x = 8 - spread; x <= 7 + spread; x++) {
      const edge = x === 8 - spread || x === 7 + spread;
      const hi = x === 8 - spread + 1;
      px(24, 15, x, y, edge ? '#854d0e' : hi ? '#fef08a' : y === 11 ? '#ca8a04' : '#eab308', 255);
    }
  }
  px(24, 15, 7, 12, '#92400e', 255);
  px(24, 15, 8, 12, '#78350f', 255);
  px(24, 15, 7, 13, '#fef08a', 255);
  px(24, 15, 8, 13, '#eab308', 255);

  // (25,15) SCULK_SOIL — deep dark vibration-sensitive soil with glowing cyan veins
  drawPatternNoise(25, 15, ['#06131a', '#0a2029', '#0d2c36', '#040d12'], [34, 30, 22, 14], 1525, 18);
  const sculkVeins: [number, number][] = [
    [2, 2], [3, 2], [3, 3], [6, 5], [7, 5], [7, 6], [8, 6],
    [12, 3], [13, 3], [12, 4], [4, 11], [5, 11], [5, 12], [10, 12], [11, 11], [11, 10],
  ];
  for (const [vx, vy] of sculkVeins) {
    px(25, 15, vx, vy, (vx + vy) % 2 === 0 ? '#22d3ee' : '#0891b2', 255);
  }
  px(25, 15, 7, 5, '#a5f3fc', 255);
  px(25, 15, 11, 11, '#a5f3fc', 255);

  // (26,15) SCULK_STONE — reinforced deep dark slate with subtle teal fractures
  drawBrickPattern(26, 15, ['#0f252e', '#13313d', '#0b1c24'], '#050d12', '#155e75', false);
  px(26, 15, 3, 4, '#22d3ee', 255);
  px(26, 15, 12, 9, '#06b6d4', 255);
  px(26, 15, 6, 13, '#22d3ee', 255);

  // (27,15) SCULK_LANTERN — glowing cyan-soul sanctuary lantern block
  drawPatternNoise(27, 15, ['#083344', '#0e7490', '#22d3ee', '#cffafe'], [18, 28, 34, 20], 1527, 22);
  for (let i = 0; i < 16; i++) {
    px(27, 15, i, 0, '#0f172a', 255);
    px(27, 15, i, 15, '#0f172a', 255);
    px(27, 15, 0, i, '#0f172a', 255);
    px(27, 15, 15, i, '#0f172a', 255);
  }
  for (let y = 5; y <= 10; y++) {
    for (let x = 5; x <= 10; x++) {
      px(27, 15, x, y, y >= 6 && y <= 9 && x >= 6 && x <= 9 ? '#ecfeff' : '#67e8f9', 255);
    }
  }

  // (28,15) starfruit — luminous golden-cyan 5-point Starfruit ("Quả Tinh Quang")
  clearTile(28, 15);
  const starGrid = [
    '.......G........',
    '......GLG.......',
    '......YWY.......',
    '.....YWLLY......',
    '....YWLWWLY.....',
    '.YYYYLWWWLJYYY..',
    '..OYYWWCWWJYO...',
    '...OYWCCWJYOO...',
    '....YWCWWJYO....',
    '...OYWLLWJYOO...',
    '...OYYJJJYYOO...',
    '..OOY....JYYOO..',
    '..OO......YYOO..',
    '...O.......OO...',
    '................',
    '................',
  ];
  const starPal: Record<string, string> = {
    G: '#14532d',
    L: '#fde047',
    W: '#fefce8',
    Y: '#facc15',
    J: '#eab308',
    O: '#a16207',
    C: '#67e8f9',
  };
  for (let y = 0; y < 16; y++) {
    const rowStr = starGrid[y] ?? '';
    for (let x = 0; x < 16; x++) {
      const ch = rowStr[x];
      if (ch && starPal[ch]) px(28, 15, x, y, starPal[ch], 255);
    }
  }
  // Twinkling white/cyan glint pixels
  px(28, 15, 7, 6, '#ffffff', 255);
  px(28, 15, 8, 7, '#a5f3fc', 255);
  px(28, 15, 2, 4, '#cffafe', 220);
  px(28, 15, 13, 4, '#fef08a', 230);

  // Build individual crisp data URLs for UI icons (used for isometric 3D block SVG faces & crisp pixel sprites)
  const tileDataURLs = new Map<string, string>();
  const scratch = document.createElement('canvas');
  scratch.width = TILE_SIZE;
  scratch.height = TILE_SIZE;
  const sCtx = scratch.getContext('2d')!;
  sCtx.imageSmoothingEnabled = false;

  const extractTile = (col: number, row: number) => {
    const key = `${col},${row}`;
    if (tileDataURLs.has(key)) return;
    sCtx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);
    sCtx.drawImage(canvas, col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE, 0, 0, TILE_SIZE, TILE_SIZE);
    tileDataURLs.set(key, scratch.toDataURL());
  };

  for (const cfg of Object.values(BLOCK_UVS)) {
    if (cfg.all) extractTile(cfg.all[0], cfg.all[1]);
    if (cfg.top) extractTile(cfg.top[0], cfg.top[1]);
    if (cfg.bottom) extractTile(cfg.bottom[0], cfg.bottom[1]);
    if (cfg.side) extractTile(cfg.side[0], cfg.side[1]);
    if (cfg.front) extractTile(cfg.front[0], cfg.front[1]);
  }
  extractTile(5, 0);
  extractTile(14, 1);
  extractTile(28, 3);
  extractTile(4, 3);
  for (const [col] of itemEntries) extractTile(col, 2);
  for (const [col] of row6Items) extractTile(col, 6);
  for (const [col] of row7Items) extractTile(col, 7);
  for (const col of [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]) extractTile(col, 12);
  for (const cp of ALL_CARPET_COLORS) if (cp.id !== 248) extractTile(cp.col, cp.row);
  for (const d of DYE_COLORS) extractTile(d.col, d.row);
  for (let col = 0; col <= 23; col++) extractTile(col, 14);
  for (let col = 0; col <= 28; col++) extractTile(col, 15);

  const colorTexture = new THREE.CanvasTexture(canvas);
  colorTexture.magFilter = THREE.NearestFilter;
  colorTexture.minFilter = THREE.NearestFilter;
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.anisotropy = maxAnisotropy;
  colorTexture.needsUpdate = true;

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.magFilter = THREE.NearestFilter;
  bumpTexture.minFilter = THREE.NearestFilter;
  bumpTexture.anisotropy = maxAnisotropy;
  bumpTexture.needsUpdate = true;

  cachedAtlas = {
    colorTexture,
    bumpTexture,
    crackTextures: createCrackTextures(),
    atlasDataURL: canvas.toDataURL(),
    tileDataURLs,
  };
  return cachedAtlas;
}

export function getCachedTileDataURLs(): Map<string, string> | null {
  return cachedAtlas?.tileDataURLs ?? null;
}

export function getItemPixelArt(id: ItemId): PixelArtSpec | null {
  if (typeof id === 'string') {
    return ITEM_PIXEL_ART[id] ?? null;
  }
  return null;
}

export function isBlockCutout(id: BlockId): boolean {
  return Boolean(BLOCK_UVS[id]?.cutout);
}
