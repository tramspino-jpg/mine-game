import type { ArmorEquipment } from './armor';
import type { EnchantsMap } from './enchanting';
import {
  ALL_PROFESSION_TRADES,
  EXTRA_BLOCK_IDS,
  EXTRA_ITEMS,
  EXTRA_RECIPES,
  VillagerProfession,
} from './decorExpansion';
import { LAMPS_50 } from './lamps50';

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 256;
export const RENDER_DISTANCE = 3;
export const GROUND_LEVEL = 144;
export const WATER_LEVEL = 138;

export const BLOCKS = {
  AIR: 0,
  DIRT: 1,
  GRASS: 2,
  STONE: 3,
  WOOD: 4,
  LEAVES: 5,
  SAND: 6,
  WATER: 7,
  COAL_ORE: 8,
  IRON_ORE: 9,
  GOLD_ORE: 10,
  DIAMOND_ORE: 11,
  EMERALD_ORE: 12,
  BEDROCK: 13,
  CRAFTING_TABLE: 14,
  TNT: 15,
  SNOW: 16,
  SNOW_GRASS: 17,
  ICE: 18,
  CACTUS: 19,
  DEAD_BUSH: 20,
  SWAMP_GRASS: 21,
  MUD: 22,
  SWAMP_WATER: 23,
  MOSSY_LOG_X: 24,
  MOSSY_LOG_Z: 25,
  PLANKS: 26,
  MOSS_BLOCK: 27,
  BIRCH_WOOD: 28,
  BIRCH_LEAVES: 29,
  TORCH: 30,
  TALL_GRASS: 31,
  FERN: 32,
  FLOWER_POPPY: 33,
  FLOWER_DANDELION: 34,
  FLOWER_BLUEBELL: 35,
  REED: 36,
  MUSHROOM_RED: 37,
  MUSHROOM_BROWN: 38,
  LILY_PAD: 39,
  LILY_LOTUS: 40,
  VINES: 41,
  COPPER_ORE: 42,
  LAVA: 43,
  OBSIDIAN: 44,
  BASALT: 45,
  FURNACE: 46,
  FURNACE_LIT: 47,
  GLASS: 48,
  FALLEN_LEAF: 49,
  BRICKS: 50,
  GRAVEL: 51,

  // === Forest Sleep Biome (Red/Orange Ground, Yellow/Orange/Red Trees & Flora, Unique Wood) ===
  SLEEP_GRASS_RED: 52,
  SLEEP_GRASS_ORANGE: 53,
  SLEEP_DIRT: 54,
  SLEEP_WOOD: 55,
  SLEEP_LOG_X: 56,
  SLEEP_LOG_Z: 57,
  SLEEP_PLANKS: 58,
  SLEEP_LEAVES_YELLOW: 59,
  SLEEP_LEAVES_ORANGE: 60,
  SLEEP_LEAVES_RED: 61,
  SLEEP_GRASS_YELLOW: 62,
  SLEEP_GRASS_ORANGE_FLORA: 63,
  SLEEP_GRASS_RED_FLORA: 64,

  // === Deep Caves, Fire Ore & Deepslate Strata ===
  FIRE_ORE: 65,
  DEEPSLATE: 66,
  COBBLED_DEEPSLATE: 67,
  DEEPSLATE_DIAMOND_ORE: 68,
  DEEPSLATE_IRON_ORE: 69,
  DEEPSLATE_GOLD_ORE: 70,
  REDSTONE_ORE: 71,
  LAPIS_ORE: 72,
  MAGMA_BLOCK: 74,

  // === Underwater Reef & Aquatic Life ===
  KELP: 75,
  SEAGRASS: 76,
  CORAL_PINK: 77,
  CORAL_BLUE: 78,
  PRISMARINE: 79,
  SEA_LANTERN: 80,

  // === Utility, Beds, Wool, Masonry, Metals & Decor (59 new blocks total!) ===
  BED: 81,
  WOOL_WHITE: 82,
  WOOL_RED: 83,
  WOOL_ORANGE: 84,
  WOOL_YELLOW: 85,
  WOOL_GREEN: 86,
  WOOL_BLUE: 87,
  WOOL_PURPLE: 88,
  WOOL_BLACK: 89,
  STONE_BRICKS: 90,
  MOSSY_STONE_BRICKS: 91,
  CRACKED_STONE_BRICKS: 92,
  POLISHED_GRANITE: 93,
  POLISHED_DIORITE: 94,
  POLISHED_ANDESITE: 95,
  SANDSTONE: 96,
  RED_SAND: 97,
  TERRACOTTA: 98,
  COPPER_BLOCK: 99,
  IRON_BLOCK: 100,
  GOLD_BLOCK: 101,
  DIAMOND_BLOCK: 102,
  EMERALD_BLOCK: 103,
  GLOWSTONE: 104,
  BOOKSHELF: 105,
  LANTERN: 106,
  HAY_BALE: 107,
  PUMPKIN: 108,
  QUARTZ_BLOCK: 109,
  CLAY: 110,

  // === Cave Rocks, Granite, Hoa Cương & New Underground Ores ===
  GRANITE: 111,
  HOA_CUONG: 112,
  POLISHED_HOA_CUONG: 113,
  DIORITE: 114,
  ANDESITE: 115,
  TUFF: 116,
  CALCITE: 117,
  DRIPSTONE: 118,
  GNEISS: 119,
  QUARTZITE: 120,
  SILVER_ORE: 121,
  TITANIUM_ORE: 122,
  SULFUR_ORE: 123,
  DARK_CRYSTAL_ORE: 124,

  // === Silver/Titanium/Dark Crystal Decor & Lamps + Survival Utilities ===
  SILVER_BLOCK: 125,
  TITANIUM_BLOCK: 126,
  SILVER_LANTERN: 127,
  TITANIUM_BEACON: 128,
  DARK_CRYSTAL_LAMP: 129,
  CRYSTAL_PILLAR: 130,
  CHEST: 131,
  LADDER: 132,
  WOOD_DOOR: 133,
  WOOD_DOOR_OPEN: 134,
  STALACTITE: 135,
  STALAGMITE: 136,

  // === Snow Camps, Thick Ice, Abyss Slate, Structures & New Sakura Glade Biome ===
  PACKED_ICE: 137,
  BLUE_ICE: 138,
  SNOW_LEAVES: 139,
  CAMPFIRE: 140,
  ABYSS_SLATE: 141,
  CUSHION: 142,
  COBWEB: 143,
  BEEHIVE: 144,
  SEA_SNAIL: 145,
  SEASHELL: 146,
  PALM_WOOD: 147,
  PALM_LEAVES: 148,
  TUMBLEWEED: 149,
  MOSSY_PRISMARINE: 150,
  DARK_PRISMARINE: 151,
  SAKURA_WOOD: 152,
  SAKURA_PLANKS: 153,
  SAKURA_LEAVES: 154,
  SAKURA_GRASS: 155,
  FALLEN_PETAL: 156,
  SHIPWRECK_WOOD: 157,
  ICE_SPIKE: 158,
  WALL_TORCH_N: 210,
  WALL_TORCH_S: 211,
  WALL_TORCH_E: 212,
  WALL_TORCH_W: 213,

  // === Farming, Enchanting & Lava Dimension (Nether) ===
  FARMLAND: 214,
  FARMLAND_WET: 215,
  WHEAT_0: 216,
  WHEAT_1: 217,
  WHEAT_2: 218,
  WHEAT_3: 219,
  ENCHANT_TABLE: 220,
  NETHER_PORTAL: 221,
  NETHERRACK: 222,
  NETHER_BRICKS: 223,
  SOUL_SAND: 224,
  QUARTZ_ORE: 225,

  // === 10 Distinct Tree Species Expansion (Swamp Mangrove, Spruce, Dark Oak, Acacia) ===
  SWAMP_WOOD: 226,
  SWAMP_LEAVES: 227,
  SPRUCE_WOOD: 228,
  SPRUCE_LEAVES: 229,
  DARK_OAK_WOOD: 230,
  DARK_OAK_LEAVES: 231,
  ACACIA_WOOD: 232,
  ACACIA_LEAVES: 233,

  // === Architectural & Creative Building Blocks Expansion (Row 11 cols 12..27) ===
  OAK_SLAB: 234,
  STONE_SLAB: 235,
  COBBLESTONE: 236,
  COBBLESTONE_WALL: 237,
  WOOD_FENCE: 238,
  WOOD_STAIRS: 239,
  STONE_STAIRS: 240,
  WINDOW_FRAME: 241,
  MARBLE_BLOCK: 242,
  MARBLE_PILLAR: 243,
  CHECKER_TILE: 244,
  ROOF_TERRACOTTA: 245,
  ROOF_SLATE: 246,
  MOSSY_COBBLESTONE: 247,
  CARPET_RED: 248,
  LAMP_POST: 249,

  // === Furniture, Signs & Rail Tracks (Row 12 cols 0..6, fills uint8 max 255) ===
  SIGN_POST: 250,
  RAIL: 251,
  WOOD_CHAIR: 252,
  WOOD_TABLE: 253,
  STONE_BENCH: 254,
  BARREL_DECOR: 255,
  ...EXTRA_BLOCK_IDS,
} as const;

export interface TreeSpeciesDef {
  id: string;
  name: string;
  woodBlock: number;
  leafBlock: number;
  biome: BiomeType;
}

export const TREE_SPECIES: readonly TreeSpeciesDef[] = [
  { id: 'oak', name: 'Cây Gỗ Sồi', woodBlock: BLOCKS.WOOD, leafBlock: BLOCKS.LEAVES, biome: 'plains' },
  { id: 'birch', name: 'Cây Bạch Dương', woodBlock: BLOCKS.BIRCH_WOOD, leafBlock: BLOCKS.BIRCH_LEAVES, biome: 'forest' },
  { id: 'sakura', name: 'Cây Anh Đào', woodBlock: BLOCKS.SAKURA_WOOD, leafBlock: BLOCKS.SAKURA_LEAVES, biome: 'sakura_glade' },
  { id: 'swamp', name: 'Cây Gỗ Đầm Lầy', woodBlock: BLOCKS.SWAMP_WOOD, leafBlock: BLOCKS.SWAMP_LEAVES, biome: 'swamp' },
  { id: 'sleep', name: 'Cây Rừng Ngủ Thu', woodBlock: BLOCKS.SLEEP_WOOD, leafBlock: BLOCKS.SLEEP_LEAVES_ORANGE, biome: 'forest_sleep' },
  { id: 'snow_pine', name: 'Cây Thông Tuyết', woodBlock: BLOCKS.SPRUCE_WOOD, leafBlock: BLOCKS.SNOW_LEAVES, biome: 'snow' },
  { id: 'spruce', name: 'Cây Vân Sam', woodBlock: BLOCKS.SPRUCE_WOOD, leafBlock: BLOCKS.SPRUCE_LEAVES, biome: 'forest' },
  { id: 'dark_oak', name: 'Cây Sồi Đen', woodBlock: BLOCKS.DARK_OAK_WOOD, leafBlock: BLOCKS.DARK_OAK_LEAVES, biome: 'forest' },
  { id: 'acacia', name: 'Cây Keo Thảo Nguyên', woodBlock: BLOCKS.ACACIA_WOOD, leafBlock: BLOCKS.ACACIA_LEAVES, biome: 'plains' },
  { id: 'palm', name: 'Cây Cọ Biển', woodBlock: BLOCKS.PALM_WOOD, leafBlock: BLOCKS.PALM_LEAVES, biome: 'river' },
];

export const ORE_BLOCK_IDS: ReadonlySet<number> = new Set([
  BLOCKS.COAL_ORE,
  BLOCKS.IRON_ORE,
  BLOCKS.GOLD_ORE,
  BLOCKS.DIAMOND_ORE,
  BLOCKS.EMERALD_ORE,
  BLOCKS.COPPER_ORE,
  BLOCKS.FIRE_ORE,
  BLOCKS.DEEPSLATE_DIAMOND_ORE,
  BLOCKS.DEEPSLATE_IRON_ORE,
  BLOCKS.DEEPSLATE_GOLD_ORE,
  BLOCKS.REDSTONE_ORE,
  BLOCKS.LAPIS_ORE,
  BLOCKS.SILVER_ORE,
  BLOCKS.TITANIUM_ORE,
  BLOCKS.SULFUR_ORE,
  BLOCKS.DARK_CRYSTAL_ORE,
  BLOCKS.QUARTZ_ORE,
]);

export function isOreBlock(blockId: number): boolean {
  return ORE_BLOCK_IDS.has(blockId);
}

export type BlockId = (typeof BLOCKS)[keyof typeof BLOCKS] | number;

export type BiomeType =
  | 'plains'
  | 'swamp'
  | 'forest'
  | 'forest_sleep'
  | 'snow'
  | 'desert'
  | 'ocean'
  | 'volcanic'
  | 'river'
  | 'sakura_glade'
  | 'jungle'
  | 'spruce_forest'
  | 'deep_dark';

export type DimensionType = 'overworld' | 'nether';

export type WeatherType = 'clear' | 'rain' | 'storm';

export type CameraMode = 'first' | 'third_back' | 'third_front';

export type GameState =
  | 'title'
  | 'playing'
  | 'paused'
  | 'crafting'
  | 'furnace'
  | 'chest'
  | 'enchanting'
  | 'trading'
  | 'sign'
  | 'gameover';

export type GraphicsQuality = 'ultra' | 'balanced';

export type ItemId =
  // Pickaxes, Axes, Shovels, Swords
  | 'pickaxe'
  | 'copper_pickaxe'
  | 'iron_pickaxe'
  | 'gold_pickaxe'
  | 'diamond_pickaxe'
  | 'axe'
  | 'copper_axe'
  | 'iron_axe'
  | 'gold_axe'
  | 'diamond_axe'
  | 'shovel'
  | 'copper_shovel'
  | 'gold_shovel'
  | 'diamond_shovel'
  | 'sword'
  | 'copper_sword'
  | 'gold_sword'
  | 'diamond_sword'
  // Ranged & Off-hand Shields
  | 'bow'
  | 'arrow'
  | 'copper_shield'
  | 'iron_shield'
  // Armor (4 slots x 3 tiers)
  | 'copper_helmet'
  | 'copper_chestplate'
  | 'copper_leggings'
  | 'copper_boots'
  | 'iron_helmet'
  | 'iron_chestplate'
  | 'iron_leggings'
  | 'iron_boots'
  | 'diamond_helmet'
  | 'diamond_chestplate'
  | 'diamond_leggings'
  | 'diamond_boots'
  // Buckets
  | 'bucket'
  | 'amethyst_shard'
  | 'amethyst_sword'
  | 'amethyst_pickaxe'
  | 'amethyst_axe'
  | 'amethyst_shovel'
  | 'amethyst_helmet'
  | 'amethyst_chestplate'
  | 'amethyst_leggings'
  | 'amethyst_boots'
  | 'amethyst_shield'
  | 'water_bucket'
  | 'lava_bucket'
  // Minerals, Mob Drops, Materials & Fuels
  | 'emerald'
  | 'stick'
  | 'coal'
  | 'charcoal'
  | 'raw_iron'
  | 'raw_gold'
  | 'raw_copper'
  | 'iron_ingot'
  | 'gold_ingot'
  | 'copper_ingot'
  | 'fire_shard'
  | 'redstone'
  | 'lapis'
  | 'amethyst'
  | 'diamond'
  | 'raw_silver'
  | 'silver_ingot'
  | 'raw_titanium'
  | 'titanium_ingot'
  | 'sulfur'
  | 'dark_crystal'
  | 'fallen_leaf'
  | 'wool'
  | 'leather'
  | 'string'
  | 'bone'
  | 'gunpowder'
  | 'rotten_flesh'
  // Foods (raw must be smelted to cook!)
  | 'raw_meat'
  | 'cooked_meat'
  | 'raw_mutton'
  | 'cooked_mutton'
  | 'raw_beef'
  | 'cooked_beef'
  | 'raw_pork'
  | 'cooked_pork'
  | 'raw_chicken'
  | 'cooked_chicken'
  | 'raw_fish'
  | 'cooked_fish'
  | 'honeycomb'
  | 'pearl'
  | 'starfruit'
  // Farming, Portal, Enchanting & Boss Drops
  | 'hoe'
  | 'iron_hoe'
  | 'wheat_seeds'
  | 'wheat'
  | 'bread'
  | 'flint_steel'
  | 'prismarine_shard'
  | 'nether_core'
  // Throwables & Travel Vehicles
  | 'snowball'
  | 'dynamite'
  | 'boat'
  | 'minecart'
  | BlockId;

export interface ItemDef {
  id: ItemId;
  name: string;
  role: string;
  type: 'tool' | 'item' | 'food' | 'block' | 'armor' | 'shield';
  heal?: number;
  damage?: number;
  tier?: number;
  armorSlot?: 'helmet' | 'chestplate' | 'leggings' | 'boots';
  defense?: number;
  sprite: [number, number];
}

export const ITEMS: ItemDef[] = [
  // === Tools & Weapons ===
  { id: 'pickaxe', name: 'Cúp Đá', role: 'Đào đá & quặng nhanh', type: 'tool', damage: 4, tier: 2, sprite: [0, 2] },
  { id: 'copper_pickaxe', name: 'Cúp Đồng', role: 'Đào đá nhanh hơn đá cuội', type: 'tool', damage: 5, tier: 2.5, sprite: [16, 2] },
  { id: 'iron_pickaxe', name: 'Cúp Sắt', role: 'Đào vàng, lửa, kim cương & ngọc', type: 'tool', damage: 6, tier: 3, sprite: [17, 2] },
  { id: 'gold_pickaxe', name: 'Cúp Vàng', role: 'Đào cực nhanh, nhẹ tay', type: 'tool', damage: 5, tier: 3.5, sprite: [18, 2] },
  { id: 'diamond_pickaxe', name: 'Cúp Kim Cương', role: 'Đào đá sâu & hắc diện thạch siêu tốc', type: 'tool', damage: 7, tier: 4, sprite: [19, 2] },

  { id: 'axe', name: 'Rìu Đá', role: 'Chặt gỗ & cây đổ', type: 'tool', damage: 5, tier: 2, sprite: [1, 2] },
  { id: 'copper_axe', name: 'Rìu Đồng', role: 'Chặt gỗ rừng ngủ thu nhanh', type: 'tool', damage: 6, tier: 2.5, sprite: [0, 6] },
  { id: 'iron_axe', name: 'Rìu Sắt', role: 'Chặt gỗ siêu nhanh', type: 'tool', damage: 8, tier: 3, sprite: [20, 2] },
  { id: 'gold_axe', name: 'Rìu Vàng', role: 'Chặt gỗ cực lẹ', type: 'tool', damage: 7, tier: 3.5, sprite: [1, 6] },
  { id: 'diamond_axe', name: 'Rìu Kim Cương', role: 'Đốn hạ cây & chiến đấu mạnh', type: 'tool', damage: 9, tier: 4, sprite: [2, 6] },

  { id: 'shovel', name: 'Xẻng Sắt', role: 'Đào đất, cát, sỏi, đất sét nhanh', type: 'tool', damage: 4, tier: 3, sprite: [21, 2] },
  { id: 'copper_shovel', name: 'Xẻng Đồng', role: 'Đào đất cát nhanh hơn tay', type: 'tool', damage: 3, tier: 2.5, sprite: [3, 6] },
  { id: 'gold_shovel', name: 'Xẻng Vàng', role: 'Đào cát siêu tốc', type: 'tool', damage: 4, tier: 3.5, sprite: [4, 6] },
  { id: 'diamond_shovel', name: 'Xẻng Kim Cương', role: 'Xẻng tối thượng', type: 'tool', damage: 5, tier: 4, sprite: [5, 6] },

  { id: 'sword', name: 'Kiếm Sắt', role: 'Chiến đấu cận chiến', type: 'tool', damage: 7, tier: 3, sprite: [7, 2] },
  { id: 'copper_sword', name: 'Kiếm Đồng', role: 'Chém quái cơ bản', type: 'tool', damage: 5.5, tier: 2.5, sprite: [6, 6] },
  { id: 'gold_sword', name: 'Kiếm Vàng', role: 'Chém nhanh, sát thương tốt', type: 'tool', damage: 6.5, tier: 2.5, sprite: [22, 2] },
  { id: 'diamond_sword', name: 'Kiếm Kim Cương', role: 'Vũ khí cận chiến tối thượng', type: 'tool', damage: 11, tier: 4, sprite: [23, 2] },

  { id: 'hoe', name: 'Cuốc Đá', role: 'Chuột phải cuốc đất trồng lúa mì', type: 'tool', damage: 3, tier: 2, sprite: [17, 7] },
  { id: 'iron_hoe', name: 'Cuốc Sắt', role: 'Cuốc đất trồng trọt siêu bền', type: 'tool', damage: 4, tier: 3, sprite: [18, 7] },
  { id: 'flint_steel', name: 'Bật Lửa Đá Thép', role: 'Chuột phải lên Hắc Diện Thạch mở Cổng Dung Nham', type: 'tool', sprite: [22, 7] },

  // === Ranged & Off-hand Shields ===
  { id: 'bow', name: 'Cung Tên', role: 'Chuột phải bắn tên từ xa', type: 'tool', damage: 5, tier: 2, sprite: [7, 6] },
  { id: 'arrow', name: 'Mũi Tên', role: 'Đạn cho Cung Tên', type: 'item', sprite: [8, 6] },
  { id: 'copper_shield', name: 'Khiên Đồng', role: 'Gắn tay trái · Chuột phải đỡ 72%', type: 'shield', sprite: [9, 6] },
  { id: 'iron_shield', name: 'Khiên Sắt', role: 'Gắn tay trái · Chuột phải đỡ 90%', type: 'shield', sprite: [10, 6] },

  // === Armor (4 slots x 3 tiers) ===
  { id: 'copper_helmet', name: 'Mũ Đồng', role: 'Giáp đầu (+2 Giáp)', type: 'armor', armorSlot: 'helmet', defense: 2, sprite: [11, 6] },
  { id: 'copper_chestplate', name: 'Giáp Ngực Đồng', role: 'Giáp thân (+3 Giáp)', type: 'armor', armorSlot: 'chestplate', defense: 3, sprite: [12, 6] },
  { id: 'copper_leggings', name: 'Quần Đồng', role: 'Giáp chân (+2 Giáp)', type: 'armor', armorSlot: 'leggings', defense: 2, sprite: [13, 6] },
  { id: 'copper_boots', name: 'Giày Đồng', role: 'Giày bảo hộ (+1 Giáp)', type: 'armor', armorSlot: 'boots', defense: 1, sprite: [14, 6] },

  { id: 'iron_helmet', name: 'Mũ Sắt', role: 'Giáp đầu (+3 Giáp)', type: 'armor', armorSlot: 'helmet', defense: 3, sprite: [15, 6] },
  { id: 'iron_chestplate', name: 'Giáp Ngực Sắt', role: 'Giáp thân (+5 Giáp)', type: 'armor', armorSlot: 'chestplate', defense: 5, sprite: [16, 6] },
  { id: 'iron_leggings', name: 'Quần Sắt', role: 'Giáp chân (+4 Giáp)', type: 'armor', armorSlot: 'leggings', defense: 4, sprite: [17, 6] },
  { id: 'iron_boots', name: 'Giày Sắt', role: 'Giày bảo hộ (+2 Giáp)', type: 'armor', armorSlot: 'boots', defense: 2, sprite: [18, 6] },

  { id: 'diamond_helmet', name: 'Mũ Kim Cương', role: 'Giáp đầu tối thượng (+4 Giáp)', type: 'armor', armorSlot: 'helmet', defense: 4, sprite: [19, 6] },
  { id: 'diamond_chestplate', name: 'Giáp Ngực Kim Cương', role: 'Giáp thân tối thượng (+7 Giáp)', type: 'armor', armorSlot: 'chestplate', defense: 7, sprite: [20, 6] },
  { id: 'diamond_leggings', name: 'Quần Kim Cương', role: 'Giáp chân tối thượng (+6 Giáp)', type: 'armor', armorSlot: 'leggings', defense: 6, sprite: [21, 6] },
  { id: 'diamond_boots', name: 'Giày Kim Cương', role: 'Giày tối thượng (+3 Giáp)', type: 'armor', armorSlot: 'boots', defense: 3, sprite: [22, 6] },

  // === Buckets ===
  { id: 'bucket', name: 'Xô Sắt', role: 'Múc nước hoặc nham thạch', type: 'item', sprite: [13, 2] },
  { id: 'water_bucket', name: 'Xô Nước', role: 'Đổ nước có sóng & dòng chảy', type: 'item', sprite: [14, 2] },
  { id: 'lava_bucket', name: 'Xô Nham Thạch', role: 'Nhiên liệu 120s & đổ lava', type: 'item', sprite: [15, 2] },

  // === Minerals, Mob Drops, Fuels ===
  { id: 'emerald', name: 'Ngọc Lục Bảo', role: 'Giao dịch Dân làng', type: 'item', sprite: [2, 2] },
  { id: 'stick', name: 'Gậy Gỗ', role: 'Chế tạo & nhiên liệu (4s)', type: 'item', sprite: [3, 2] },
  { id: 'coal', name: 'Than Đá', role: 'Làm đuốc & nung (48s)', type: 'item', sprite: [4, 2] },
  { id: 'charcoal', name: 'Than Củi', role: 'Nung từ gỗ, cháy 40s', type: 'item', sprite: [24, 2] },
  { id: 'raw_iron', name: 'Sắt Thô', role: 'Bắt buộc nung -> Thỏi Sắt', type: 'item', sprite: [9, 2] },
  { id: 'raw_gold', name: 'Vàng Thô', role: 'Bắt buộc nung -> Thỏi Vàng', type: 'item', sprite: [10, 2] },
  { id: 'raw_copper', name: 'Đồng Thô', role: 'Bắt buộc nung -> Thỏi Đồng', type: 'item', sprite: [11, 2] },
  { id: 'iron_ingot', name: 'Thỏi Sắt', role: 'Rèn giáp, khiên, công cụ sắt', type: 'item', sprite: [5, 2] },
  { id: 'gold_ingot', name: 'Thỏi Vàng', role: 'Rèn đồ vàng & giao dịch', type: 'item', sprite: [12, 2] },
  { id: 'copper_ingot', name: 'Thỏi Đồng', role: 'Rèn giáp, khiên, công cụ đồng', type: 'item', sprite: [25, 2] },
  { id: 'fire_shard', name: 'Tinh Thể Lửa', role: 'Quặng sâu · Đốt 60s cực mạnh', type: 'item', sprite: [23, 6] },
  { id: 'redstone', name: 'Bột Hồng Thạch', role: 'Khoáng sản hang sâu', type: 'item', sprite: [24, 6] },
  { id: 'lapis', name: 'Lưu Ly Xanh', role: 'Nhuộm len & phép thuật', type: 'item', sprite: [25, 6] },
  { id: 'amethyst', name: 'Thạch Anh Tím', role: 'Tinh thể hang sâu quý hiếm', type: 'item', sprite: [26, 6] },
  { id: 'diamond', name: 'Kim Cương', role: 'Tầng cực sâu · Rèn giáp/công cụ', type: 'item', sprite: [8, 2] },
  { id: 'raw_silver', name: 'Bạc Thô', role: 'Bắt buộc nung -> Thỏi Bạc', type: 'item', sprite: [9, 7] },
  { id: 'silver_ingot', name: 'Thỏi Bạc', role: 'Kim loại sáng từ hang đá sâu', type: 'item', sprite: [10, 7] },
  { id: 'raw_titanium', name: 'Titan Thô', role: 'Bắt buộc nung -> Thỏi Titan', type: 'item', sprite: [11, 7] },
  { id: 'titanium_ingot', name: 'Thỏi Titan', role: 'Kim loại siêu cứng tầng sâu', type: 'item', sprite: [12, 7] },
  { id: 'sulfur', name: 'Lưu Huỳnh', role: 'Chế đuốc/TNT & đốt 24s', type: 'item', sprite: [13, 7] },
  { id: 'dark_crystal', name: 'Pha Lê Đen', role: 'Khoáng thạch phát sáng cực sâu', type: 'item', sprite: [14, 7] },
  { id: 'fallen_leaf', name: 'Lá Rụng', role: 'Nhặt dưới cây · Đốt 2.5s', type: 'item', sprite: [26, 2] },
  { id: 'wool', name: 'Len Cừu', role: '3 Len + 3 Ván Gỗ -> Giường Ngủ', type: 'item', sprite: [27, 6] },
  { id: 'leather', name: 'Da Bò', role: 'Làm kệ sách & đồ dùng', type: 'item', sprite: [28, 6] },
  { id: 'string', name: 'Sợi Chỉ', role: 'Rơi từ Nhện/Gà/Xương · Làm cung', type: 'item', sprite: [29, 6] },
  { id: 'bone', name: 'Xương Trắng', role: 'Rơi từ Bộ Xương', type: 'item', sprite: [30, 6] },
  { id: 'gunpowder', name: 'Thuốc Súng', role: 'Rơi từ Creeper · Chế TNT', type: 'item', sprite: [31, 6] },
  { id: 'rotten_flesh', name: 'Thịt Thối', role: 'Rơi từ Thây Ma (ăn cẩn thận)', type: 'food', heal: 0.5, sprite: [0, 7] },

  // === Raw & Cooked Foods (must smelt raw meat to eat properly!) ===
  { id: 'raw_meat', name: 'Thịt Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [6, 2] },
  { id: 'cooked_meat', name: 'Thịt Nướng', role: 'Hồi +4.5 Tim thơm ngon', type: 'food', heal: 4.5, sprite: [27, 2] },
  { id: 'raw_mutton', name: 'Thịt Cừu Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [1, 7] },
  { id: 'cooked_mutton', name: 'Thịt Cừu Nướng', role: 'Hồi +4 Tim ấm áp', type: 'food', heal: 4, sprite: [2, 7] },
  { id: 'raw_beef', name: 'Thịt Bò Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [3, 7] },
  { id: 'cooked_beef', name: 'Bít Tết Bò', role: 'Hồi +5 Tim bổ dưỡng', type: 'food', heal: 5, sprite: [4, 7] },
  { id: 'raw_pork', name: 'Thịt Heo Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [5, 7] },
  { id: 'cooked_pork', name: 'Thịt Heo Nướng', role: 'Hồi +5 Tim đậm đà', type: 'food', heal: 5, sprite: [6, 7] },
  { id: 'raw_chicken', name: 'Thịt Gà Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [7, 7] },
  { id: 'cooked_chicken', name: 'Gà Nướng', role: 'Hồi +3.5 Tim giòn tan', type: 'food', heal: 3.5, sprite: [8, 7] },
  { id: 'raw_fish', name: 'Cá Tươi Sống', role: 'Phải nung chín trong Lò Nung', type: 'item', sprite: [15, 7] },
  { id: 'cooked_fish', name: 'Cá Nướng Thơm', role: 'Hồi +4 Tim tươi ngọt', type: 'food', heal: 4, sprite: [16, 7] },

  // === Original Blocks ===
  { id: BLOCKS.DIRT, name: 'Đất', role: 'Khối địa hình', type: 'block', sprite: [0, 0] },
  { id: BLOCKS.GRASS, name: 'Cỏ Xanh', role: 'Khối mặt đất', type: 'block', sprite: [2, 0] },
  { id: BLOCKS.STONE, name: 'Đá Cuội', role: 'Xây dựng & làm Lò Nung', type: 'block', sprite: [3, 0] },
  { id: BLOCKS.GRAVEL, name: 'Sỏi', role: 'Đáy hồ, sông & biển', type: 'block', sprite: [24, 0] },
  { id: BLOCKS.BRICKS, name: 'Gạch Nung', role: 'Nung từ đất hoặc đá', type: 'block', sprite: [23, 0] },
  { id: BLOCKS.GLASS, name: 'Kính Trong', role: 'Nung từ Cát Vàng (3.5s)', type: 'block', sprite: [22, 0] },
  { id: BLOCKS.WOOD, name: 'Gỗ Sồi', role: 'Nguyên liệu & đốt 15s', type: 'block', sprite: [4, 0] },
  { id: BLOCKS.PLANKS, name: 'Ván Gỗ', role: 'Xây dựng & đốt 10s', type: 'block', sprite: [0, 1] },
  { id: BLOCKS.LEAVES, name: 'Tán Lá Sồi', role: 'Rơi lá & đốt 3s', type: 'block', sprite: [6, 0] },
  { id: BLOCKS.BIRCH_LEAVES, name: 'Tán Lá Bạch Dương', role: 'Rơi lá & đốt 3s', type: 'block', sprite: [30, 1] },
  { id: BLOCKS.FALLEN_LEAF, name: 'Thảm Lá Rụng', role: 'Thu thập làm củi (2.5s)', type: 'block', sprite: [25, 0] },
  { id: BLOCKS.SAND, name: 'Cát Vàng', role: 'Bờ biển & nung thành Kính', type: 'block', sprite: [7, 0] },
  { id: BLOCKS.COAL_ORE, name: 'Quặng Than', role: 'Đào rơi Than Đá đốt 48s', type: 'block', sprite: [9, 0] },
  { id: BLOCKS.COPPER_ORE, name: 'Quặng Đồng', role: 'Đào rơi Đồng Thô để nung', type: 'block', sprite: [16, 0] },
  { id: BLOCKS.IRON_ORE, name: 'Quặng Sắt', role: 'Đào rơi Sắt Thô để nung', type: 'block', sprite: [10, 0] },
  { id: BLOCKS.GOLD_ORE, name: 'Quặng Vàng', role: 'Đào rơi Vàng Thô để nung', type: 'block', sprite: [11, 0] },
  { id: BLOCKS.DIAMOND_ORE, name: 'Quặng Kim Cương', role: 'Rất sâu · Rơi Kim Cương', type: 'block', sprite: [12, 0] },
  { id: BLOCKS.EMERALD_ORE, name: 'Quặng Lục Bảo', role: 'Đào rơi Ngọc Lục Bảo', type: 'block', sprite: [13, 0] },
  { id: BLOCKS.BASALT, name: 'Đá Bazan', role: 'Quanh hồ nham thạch', type: 'block', sprite: [18, 0] },
  { id: BLOCKS.OBSIDIAN, name: 'Hắc Diện Thạch', role: 'Nước gặp Lava · Cực cứng', type: 'block', sprite: [19, 0] },
  { id: BLOCKS.LAVA, name: 'Nham Thạch', role: 'Chảy chậm & cực nóng', type: 'block', sprite: [17, 0] },
  { id: BLOCKS.CRAFTING_TABLE, name: 'Bàn Chế Tạo', role: 'Mở 5.000+ công thức', type: 'block', sprite: [15, 0] },
  { id: BLOCKS.FURNACE, name: 'Lò Nung', role: 'Nung sắt, vàng, đồng, thịt, kính', type: 'block', sprite: [20, 0] },
  { id: BLOCKS.TNT, name: 'Thuốc Nổ TNT', role: 'Làm từ Thuốc Súng + Cát', type: 'block', sprite: [2, 1] },
  { id: BLOCKS.SNOW, name: 'Tuyết', role: 'Khối băng giá', type: 'block', sprite: [5, 1] },
  { id: BLOCKS.SNOW_GRASS, name: 'Cỏ Phủ Tuyết', role: 'Mặt đất vùng tuyết', type: 'block', sprite: [6, 1] },
  { id: BLOCKS.ICE, name: 'Băng', role: 'Mặt trượt tốc độ cao', type: 'block', sprite: [7, 1] },
  { id: BLOCKS.CACTUS, name: 'Xương Rồng', role: 'Cây sa mạc', type: 'block', sprite: [8, 1] },
  { id: BLOCKS.DEAD_BUSH, name: 'Bụi Cây Khô', role: 'Củi khô đốt 3s', type: 'block', sprite: [10, 1] },
  { id: BLOCKS.SWAMP_GRASS, name: 'Cỏ Đầm Lầy', role: 'Nền đất ẩm', type: 'block', sprite: [12, 1] },
  { id: BLOCKS.MUD, name: 'Bùn Đầm Lầy', role: 'Đất bùn mềm', type: 'block', sprite: [13, 1] },
  { id: BLOCKS.MOSSY_LOG_X, name: 'Khúc Gỗ Rêu', role: 'Cây đổ phủ rêu · Đốt 15s', type: 'block', sprite: [14, 1] },
  { id: BLOCKS.MOSS_BLOCK, name: 'Thảm Rêu', role: 'Phủ xanh tự nhiên', type: 'block', sprite: [15, 1] },
  { id: BLOCKS.BIRCH_WOOD, name: 'Gỗ Bạch Dương', role: 'Gỗ trắng · Đốt 15s', type: 'block', sprite: [16, 1] },
  { id: BLOCKS.TORCH, name: 'Đuốc Sáng', role: 'Chiếu sáng hang & ban đêm', type: 'block', sprite: [17, 1] },
  { id: BLOCKS.TALL_GRASS, name: 'Bụi Cỏ Cao', role: 'Thảm thực vật · Đốt 3s', type: 'block', sprite: [18, 1] },
  { id: BLOCKS.FERN, name: 'Dương Xỉ', role: 'Thực vật rừng · Đốt 3s', type: 'block', sprite: [19, 1] },
  { id: BLOCKS.FLOWER_POPPY, name: 'Hoa Anh Túc', role: 'Hoa dại đỏ', type: 'block', sprite: [20, 1] },
  { id: BLOCKS.FLOWER_DANDELION, name: 'Bồ Công Anh', role: 'Hoa dại vàng', type: 'block', sprite: [21, 1] },
  { id: BLOCKS.FLOWER_BLUEBELL, name: 'Hoa Chuông Xanh', role: 'Hoa đầm lầy', type: 'block', sprite: [22, 1] },
  { id: BLOCKS.REED, name: 'Cỏ Lau Sậy', role: 'Cây ven hồ · Đốt 3.5s', type: 'block', sprite: [23, 1] },
  { id: BLOCKS.MUSHROOM_RED, name: 'Nấm Đỏ', role: 'Nấm mọc trên gỗ đổ', type: 'block', sprite: [24, 1] },
  { id: BLOCKS.MUSHROOM_BROWN, name: 'Nấm Nâu', role: 'Nấm ẩm đầm lầy', type: 'block', sprite: [25, 1] },
  { id: BLOCKS.LILY_PAD, name: 'Lá Súng', role: 'Đặt trên mặt nước & đi bộ', type: 'block', sprite: [26, 1] },
  { id: BLOCKS.LILY_LOTUS, name: 'Lá Súng Hoa Sen', role: 'Lá súng nở hoa hồng', type: 'block', sprite: [27, 1] },
  { id: BLOCKS.VINES, name: 'Dây Leo', role: 'Dây leo rủ tán cây', type: 'block', sprite: [28, 1] },

  // === New Forest Sleep Biome Blocks (Row 3) ===
  { id: BLOCKS.SLEEP_GRASS_RED, name: 'Cỏ Đỏ Rừng Ngủ', role: 'Mặt đất đỏ Rừng Ngủ Thu', type: 'block', sprite: [0, 3] },
  { id: BLOCKS.SLEEP_GRASS_ORANGE, name: 'Cỏ Cam Rừng Ngủ', role: 'Mặt đất cam Rừng Ngủ Thu', type: 'block', sprite: [1, 3] },
  { id: BLOCKS.SLEEP_DIRT, name: 'Đất Đỏ Rừng Ngủ', role: 'Đất dưới thảm cỏ thu', type: 'block', sprite: [2, 3] },
  { id: BLOCKS.SLEEP_WOOD, name: 'Gỗ Ngủ Thu', role: 'Gỗ đặc trưng · Đốt 18s', type: 'block', sprite: [3, 3] },
  { id: BLOCKS.SLEEP_LOG_X, name: 'Cây Đổ Ngủ Thu', role: 'Gỗ đổ Rừng Ngủ · Đốt 18s', type: 'block', sprite: [4, 3] },
  { id: BLOCKS.SLEEP_PLANKS, name: 'Ván Gỗ Ngủ Thu', role: '50 công thức riêng · Đốt 12s', type: 'block', sprite: [5, 3] },
  { id: BLOCKS.SLEEP_LEAVES_YELLOW, name: 'Lá Vàng Ngủ Thu', role: 'Tán lá vàng · Đốt 3s', type: 'block', sprite: [6, 3] },
  { id: BLOCKS.SLEEP_LEAVES_ORANGE, name: 'Lá Cam Ngủ Thu', role: 'Tán lá cam · Đốt 3s', type: 'block', sprite: [7, 3] },
  { id: BLOCKS.SLEEP_LEAVES_RED, name: 'Lá Đỏ Ngủ Thu', role: 'Tán lá đỏ · Đốt 3s', type: 'block', sprite: [8, 3] },
  { id: BLOCKS.SLEEP_GRASS_YELLOW, name: 'Cỏ Vàng Ngủ Thu', role: 'Thảm cỏ vàng rừng thu', type: 'block', sprite: [9, 3] },
  { id: BLOCKS.SLEEP_GRASS_ORANGE_FLORA, name: 'Cỏ Cam Ngủ Thu', role: 'Thảm cỏ cam rừng thu', type: 'block', sprite: [10, 3] },
  { id: BLOCKS.SLEEP_GRASS_RED_FLORA, name: 'Cỏ Đỏ Thẫm', role: 'Thảm cỏ đỏ rừng thu', type: 'block', sprite: [11, 3] },

  // === Deep Caves & Ores (Row 3 cols 12..21) ===
  { id: BLOCKS.FIRE_ORE, name: 'Quặng Lửa', role: 'Độ sâu chọn lọc · Rơi Tinh Thể Lửa', type: 'block', sprite: [12, 3] },
  { id: BLOCKS.DEEPSLATE, name: 'Đá Phiến Sâu', role: 'Lớp đá tầng hang sâu', type: 'block', sprite: [13, 3] },
  { id: BLOCKS.COBBLED_DEEPSLATE, name: 'Đá Phiến Vỡ', role: 'Đá sâu khai thác bền chắc', type: 'block', sprite: [14, 3] },
  { id: BLOCKS.DEEPSLATE_DIAMOND_ORE, name: 'Quặng Kim Cương Sâu', role: 'Tầng rất sâu · Rơi Kim Cương', type: 'block', sprite: [15, 3] },
  { id: BLOCKS.DEEPSLATE_IRON_ORE, name: 'Quặng Sắt Sâu', role: 'Rơi Sắt Thô tầng sâu', type: 'block', sprite: [16, 3] },
  { id: BLOCKS.DEEPSLATE_GOLD_ORE, name: 'Quặng Vàng Sâu', role: 'Rơi Vàng Thô tầng sâu', type: 'block', sprite: [17, 3] },
  { id: BLOCKS.REDSTONE_ORE, name: 'Quặng Hồng Thạch', role: 'Phát sáng · Rơi Bột Hồng Thạch', type: 'block', sprite: [18, 3] },
  { id: BLOCKS.LAPIS_ORE, name: 'Quặng Lưu Ly', role: 'Rơi Lưu Ly Xanh', type: 'block', sprite: [19, 3] },
  { id: BLOCKS.AMETHYST_BLOCK, name: 'Khối Thạch Anh Tím', role: 'Động tinh thể lấp lánh', type: 'block', sprite: [20, 3] },
  { id: BLOCKS.AMETHYST_CLUSTER, name: 'Tinh Thể Tím Lấp Lánh', role: 'Cụm tinh thể thạch anh tím lấp lánh sao sáng', type: 'block', sprite: [0, 15] },
  { id: BLOCKS.MAGMA_BLOCK, name: 'Đá Dung Nham', role: 'Sàn hang núi lửa nóng rực', type: 'block', sprite: [21, 3] },

  // === Underwater Reef & Aquatic Life (Row 3 cols 22..27) ===
  { id: BLOCKS.KELP, name: 'Tảo Bẹ Xanh', role: 'Thực vật dưới đáy biển', type: 'block', sprite: [22, 3] },
  { id: BLOCKS.SEAGRASS, name: 'Cỏ Biển', role: 'Cỏ mềm lay động dưới nước', type: 'block', sprite: [23, 3] },
  { id: BLOCKS.CORAL_PINK, name: 'San Hô Hồng', role: 'Rạn san hô biển sâu', type: 'block', sprite: [24, 3] },
  { id: BLOCKS.CORAL_BLUE, name: 'San Hô Xanh', role: 'Rạn san hô rực rỡ', type: 'block', sprite: [25, 3] },
  { id: BLOCKS.PRISMARINE, name: 'Đá Hải Lam', role: 'Đá phát sáng dưới nước', type: 'block', sprite: [26, 3] },
  { id: BLOCKS.SEA_LANTERN, name: 'Đèn Biển', role: 'Chiếu sáng rực rỡ đáy biển', type: 'block', sprite: [27, 3] },

  // === Beds, Wool, Stone Bricks, Metals & Decor (Row 4) ===
  { id: BLOCKS.BED, name: 'Giường Ngủ', role: 'Chuột phải để ngủ qua đêm & hồi máu', type: 'block', sprite: [0, 4] },
  { id: BLOCKS.WOOL_WHITE, name: 'Len Trắng', role: 'Dựng nhà & chế giường', type: 'block', sprite: [1, 4] },
  { id: BLOCKS.WOOL_RED, name: 'Len Đỏ', role: 'Trang trí sặc sỡ', type: 'block', sprite: [2, 4] },
  { id: BLOCKS.WOOL_ORANGE, name: 'Len Cam', role: 'Trang trí ấm áp', type: 'block', sprite: [3, 4] },
  { id: BLOCKS.WOOL_YELLOW, name: 'Len Vàng', role: 'Trang trí tươi sáng', type: 'block', sprite: [4, 4] },
  { id: BLOCKS.WOOL_GREEN, name: 'Len Xanh Lá', role: 'Trang trí tự nhiên', type: 'block', sprite: [5, 4] },
  { id: BLOCKS.WOOL_BLUE, name: 'Len Xanh Dương', role: 'Trang trí biển cả', type: 'block', sprite: [6, 4] },
  { id: BLOCKS.WOOL_PURPLE, name: 'Len Tím', role: 'Trang trí huyền ảo', type: 'block', sprite: [7, 4] },
  { id: BLOCKS.WOOL_BLACK, name: 'Len Đen', role: 'Trang trí tương phản', type: 'block', sprite: [8, 4] },
  { id: BLOCKS.STONE_BRICKS, name: 'Gạch Đá', role: 'Xây lâu đài & thành trì', type: 'block', sprite: [9, 4] },
  { id: BLOCKS.MOSSY_STONE_BRICKS, name: 'Gạch Đá Rêu', role: 'Di tích cổ rêu phong', type: 'block', sprite: [10, 4] },
  { id: BLOCKS.CRACKED_STONE_BRICKS, name: 'Gạch Đá Nứt', role: 'Gạch hầm ngục cổ xưa', type: 'block', sprite: [11, 4] },
  { id: BLOCKS.POLISHED_GRANITE, name: 'Đá Hoa Cương Bóng', role: 'Gạch hồng đánh bóng', type: 'block', sprite: [12, 4] },
  { id: BLOCKS.POLISHED_DIORITE, name: 'Đá Trắng Đánh Bóng', role: 'Đá sáng cẩm thạch', type: 'block', sprite: [13, 4] },
  { id: BLOCKS.POLISHED_ANDESITE, name: 'Đá Xám Đánh Bóng', role: 'Đá xám nhẵn mịn', type: 'block', sprite: [14, 4] },
  { id: BLOCKS.SANDSTONE, name: 'Đá Cát Sa Mạc', role: 'Đá lớp vùng nắng gió', type: 'block', sprite: [15, 4] },
  { id: BLOCKS.RED_SAND, name: 'Cát Đỏ', role: 'Cát nhuộm đỏ tự nhiên', type: 'block', sprite: [16, 4] },
  { id: BLOCKS.TERRACOTTA, name: 'Đất Nung Đỏ', role: 'Gốm xây dựng bền bỉ', type: 'block', sprite: [17, 4] },
  { id: BLOCKS.COPPER_BLOCK, name: 'Khối Đồng', role: 'Nén từ 9 Thỏi Đồng', type: 'block', sprite: [18, 4] },
  { id: BLOCKS.IRON_BLOCK, name: 'Khối Sắt', role: 'Nén từ 9 Thỏi Sắt', type: 'block', sprite: [19, 4] },
  { id: BLOCKS.GOLD_BLOCK, name: 'Khối Vàng', role: 'Nén từ 9 Thỏi Vàng', type: 'block', sprite: [20, 4] },
  { id: BLOCKS.DIAMOND_BLOCK, name: 'Khối Kim Cương', role: 'Nén từ 9 Kim Cương', type: 'block', sprite: [21, 4] },
  { id: BLOCKS.EMERALD_BLOCK, name: 'Khối Lục Bảo', role: 'Nén từ 9 Ngọc Lục Bảo', type: 'block', sprite: [22, 4] },
  { id: BLOCKS.GLOWSTONE, name: 'Đá Phát Sáng', role: 'Nguồn sáng ấm rực rỡ', type: 'block', sprite: [23, 4] },
  { id: BLOCKS.BOOKSHELF, name: 'Kệ Sách', role: 'Nội thất học giả & thư viện', type: 'block', sprite: [24, 4] },
  { id: BLOCKS.LANTERN, name: 'Đèn Lồng', role: 'Đèn sắt sáng đẹp ban đêm', type: 'block', sprite: [25, 4] },
  { id: BLOCKS.HAY_BALE, name: 'Kiện Rơm Vàng', role: 'Trang trí nông trại', type: 'block', sprite: [26, 4] },
  { id: BLOCKS.PUMPKIN, name: 'Bí Ngô Thu', role: 'Bí ngô mùa thu Rừng Ngủ', type: 'block', sprite: [27, 4] },
  { id: BLOCKS.QUARTZ_BLOCK, name: 'Khối Thạch Anh', role: 'Khối trắng tinh khiết', type: 'block', sprite: [28, 4] },
  { id: BLOCKS.CLAY, name: 'Đất Sét', role: 'Nằm dưới đáy hồ & sông', type: 'block', sprite: [29, 4] },

  // === Cave Rocks, Granite, Hoa Cương & New Underground Ores (Row 5) ===
  { id: BLOCKS.GRANITE, name: 'Đá Granite', role: 'Đá hang màu hồng cam đặc trưng', type: 'block', sprite: [0, 5] },
  { id: BLOCKS.HOA_CUONG, name: 'Đá Hoa Cương', role: 'Đá vân tinh thể quý dưới hang sâu', type: 'block', sprite: [1, 5] },
  { id: BLOCKS.POLISHED_HOA_CUONG, name: 'Đá Hoa Cương Mài', role: 'Hoa cương mài bóng sang trọng', type: 'block', sprite: [2, 5] },
  { id: BLOCKS.DIORITE, name: 'Đá Diorite', role: 'Đá đốm trắng xám trong hang', type: 'block', sprite: [3, 5] },
  { id: BLOCKS.ANDESITE, name: 'Đá Andesite', role: 'Đá xám tro cứng dưới lòng đất', type: 'block', sprite: [4, 5] },
  { id: BLOCKS.TUFF, name: 'Đá Tuff', role: 'Đá xốp xanh xám vùng hang sâu', type: 'block', sprite: [5, 5] },
  { id: BLOCKS.CALCITE, name: 'Đá Canxit', role: 'Đá khoáng trắng ngà sáng mịn', type: 'block', sprite: [6, 5] },
  { id: BLOCKS.DRIPSTONE, name: 'Đá Thạch Nhũ', role: 'Đá hang nâu vàng nhiều lớp', type: 'block', sprite: [7, 5] },
  { id: BLOCKS.GNEISS, name: 'Đá Gneiss', role: 'Đá biến chất vân sọc đậm', type: 'block', sprite: [8, 5] },
  { id: BLOCKS.QUARTZITE, name: 'Đá Thạch Anh', role: 'Đá pha lê sáng trong hang', type: 'block', sprite: [9, 5] },
  { id: BLOCKS.SILVER_ORE, name: 'Quặng Bạc', role: 'Hang sâu · Rơi Bạc Thô để nung', type: 'block', sprite: [10, 5] },
  { id: BLOCKS.TITANIUM_ORE, name: 'Quặng Titan', role: 'Rất sâu · Rơi Titan Thô để nung', type: 'block', sprite: [11, 5] },
  { id: BLOCKS.SULFUR_ORE, name: 'Quặng Lưu Huỳnh', role: 'Hang sâu · Rơi Lưu Huỳnh vàng', type: 'block', sprite: [12, 5] },
  { id: BLOCKS.DARK_CRYSTAL_ORE, name: 'Quặng Pha Lê Đen', role: 'Phát sáng tím dưới hang tối', type: 'block', sprite: [13, 5] },

  // === Silver/Titanium/Dark Crystal Decor & Lamps + Survival Utilities ===
  { id: BLOCKS.SILVER_BLOCK, name: 'Khối Bạc Bóng', role: 'Trang trí kim loại bạc sáng', type: 'block', sprite: [14, 5] },
  { id: BLOCKS.TITANIUM_BLOCK, name: 'Khối Titan', role: 'Trang trí kim loại xanh thép', type: 'block', sprite: [15, 5] },
  { id: BLOCKS.SILVER_LANTERN, name: 'Đèn Lồng Bạc', role: 'Chiếu sáng trắng dịu · Cầm tay phát sáng', type: 'block', sprite: [16, 5] },
  { id: BLOCKS.TITANIUM_BEACON, name: 'Đèn Hải Đăng Titan', role: 'Nguồn sáng xanh cực mạnh cho hang sâu', type: 'block', sprite: [17, 5] },
  { id: BLOCKS.DARK_CRYSTAL_LAMP, name: 'Đèn Pha Lê Đen', role: 'Ánh sáng tím huyền ảo · Cầm tay sáng', type: 'block', sprite: [18, 5] },
  { id: BLOCKS.CRYSTAL_PILLAR, name: 'Trụ Pha Lê Bạc', role: 'Cột trang trí hang động sang trọng', type: 'block', sprite: [19, 5] },
  { id: BLOCKS.CHEST, name: 'Rương Gỗ', role: 'Chuột phải cất & lấy đồ (tự lưu)', type: 'block', sprite: [20, 5] },
  { id: BLOCKS.LADDER, name: 'Thang Leo', role: 'Giữ W/Space để leo hang thẳng đứng', type: 'block', sprite: [23, 5] },
  { id: BLOCKS.WOOD_DOOR, name: 'Cửa Gỗ', role: 'Chuột phải đóng/mở ra vào', type: 'block', sprite: [24, 5] },
  { id: BLOCKS.STALACTITE, name: 'Nhũ Đá Treo', role: 'Mọc từ trần hang sâu tự nhiên', type: 'block', sprite: [25, 5] },
  { id: BLOCKS.STALAGMITE, name: 'Măng Đá', role: 'Mọc từ sàn hang sâu tự nhiên', type: 'block', sprite: [26, 5] },

  // === New World, Snow, Ocean Monument, Desert, Cobweb, Beehive, Cushion & Sakura Glade ===
  { id: BLOCKS.PACKED_ICE, name: 'Băng Dày', role: 'Băng siêu dày · Trượt rất nhanh', type: 'block', sprite: [0, 8] },
  { id: BLOCKS.BLUE_ICE, name: 'Băng Xanh Cứng', role: 'Băng núi cao siêu cứng & bóng', type: 'block', sprite: [1, 8] },
  { id: BLOCKS.SNOW_LEAVES, name: 'Lá Trắng Tuyết', role: 'Tán cây trắng tinh vùng băng giá', type: 'block', sprite: [2, 8] },
  { id: BLOCKS.CAMPFIRE, name: 'Lửa Trại Ấm', role: 'Sưởi ấm & chiếu sáng khu trại nhỏ', type: 'block', sprite: [3, 8] },
  { id: BLOCKS.ABYSS_SLATE, name: 'Đá Bản Sâu', role: 'Tầng cực sâu · Đậm màu & cứng hơn đá phiến', type: 'block', sprite: [4, 8] },
  { id: BLOCKS.CUSHION, name: 'Đệm Ngồi Êm', role: 'Chuột phải để ngồi nghỉ & hồi sức', type: 'block', sprite: [5, 8] },
  { id: BLOCKS.COBWEB, name: 'Mạng Nhện', role: 'Đi vào bị chậm · Thường ở nơi bỏ hoang', type: 'block', sprite: [6, 8] },
  { id: BLOCKS.BEEHIVE, name: 'Tổ Ong Rừng', role: 'Mọc trên cây gần nhiều hoa', type: 'block', sprite: [7, 8] },
  { id: BLOCKS.SEA_SNAIL, name: 'Ốc Biển', role: 'Trang trí ven hồ & bãi cát', type: 'block', sprite: [8, 8] },
  { id: BLOCKS.SEASHELL, name: 'Vỏ Sò', role: 'Vỏ sò trắng hồng ven bờ hồ & biển', type: 'block', sprite: [9, 8] },
  { id: BLOCKS.PALM_WOOD, name: 'Gỗ Cây Cọ', role: 'Thân cây cọ ven bờ biển & sông ấm', type: 'block', sprite: [10, 8] },
  { id: BLOCKS.PALM_LEAVES, name: 'Tán Lá Cọ', role: 'Lá cọ nhiệt đới ven bờ nước · Đốt 3s', type: 'block', sprite: [11, 8] },
  { id: BLOCKS.TUMBLEWEED, name: 'Cục Lá Khô', role: 'Bụi cỏ khô sa mạc · Đốt 3s', type: 'block', sprite: [12, 8] },
  { id: BLOCKS.MOSSY_PRISMARINE, name: 'Đá Hải Lam Rêu', role: 'Tường xanh bám rêu của Đền Biển', type: 'block', sprite: [13, 8] },
  { id: BLOCKS.DARK_PRISMARINE, name: 'Đá Hải Lam Sẫm', role: 'Sàn & cột đền biển sâu thẳm', type: 'block', sprite: [14, 8] },
  { id: BLOCKS.SAKURA_WOOD, name: 'Gỗ Anh Đào', role: 'Gỗ thơm hồng nâu Thung Lũng Anh Đào', type: 'block', sprite: [15, 8] },
  { id: BLOCKS.SAKURA_PLANKS, name: 'Ván Gỗ Anh Đào', role: 'Ván hồng ấm áp · Xây nhà đẹp', type: 'block', sprite: [16, 8] },
  { id: BLOCKS.SAKURA_LEAVES, name: 'Lá Hoa Anh Đào', role: 'Tán hoa hồng phấn rơi cánh hoa', type: 'block', sprite: [17, 8] },
  { id: BLOCKS.SAKURA_GRASS, name: 'Cỏ Ngọc Anh Đào', role: 'Mặt đất xanh ngọc phủ cánh hoa', type: 'block', sprite: [18, 8] },
  { id: BLOCKS.FALLEN_PETAL, name: 'Cánh Hoa Anh Đào', role: 'Thảm cánh hoa hồng dưới tán cây', type: 'block', sprite: [19, 8] },
  { id: BLOCKS.SHIPWRECK_WOOD, name: 'Gỗ Tàu Đắm', role: 'Gỗ biển sậm màu của tàu đắm cổ', type: 'block', sprite: [20, 8] },
  { id: BLOCKS.ICE_SPIKE, name: 'Gai Băng Nhọn', role: 'Tinh thể băng dựng đứng núi tuyết', type: 'block', sprite: [21, 8] },
  { id: 'honeycomb', name: 'Tổ Mật Ong', role: 'Hồi +3 Tim ngọt lành', type: 'food', heal: 3, sprite: [7, 8] },
  { id: 'pearl', name: 'Ngọc Trai Biển', role: 'Chiến lợi phẩm hiếm từ Đền Biển & Tàu Đắm', type: 'item', sprite: [9, 8] },
  { id: 'wheat_seeds', name: 'Hạt Lúa Mì', role: 'Gieo trên Đất Cày để trồng lúa mì', type: 'item', sprite: [19, 7] },
  { id: 'wheat', name: 'Bó Lúa Mì', role: 'Làm Bánh Mì · Cho bò, cừu, heo ăn sinh sản', type: 'item', sprite: [20, 7] },
  { id: 'bread', name: 'Bánh Mì Nướng', role: 'Hồi +4 Tim ấm bụng', type: 'food', heal: 4, sprite: [21, 7] },
  { id: 'prismarine_shard', name: 'Mảnh Thần Biển', role: 'Chiến lợi phẩm từ Boss Hộ Vệ Biển', type: 'item', sprite: [23, 7] },
  { id: 'nether_core', name: 'Lõi Địa Ngục', role: 'Chiến lợi phẩm quý từ Chúa Tể Dung Nham', type: 'item', sprite: [24, 7] },

  // === Farming, Enchanting & Lava Dimension Blocks ===
  { id: BLOCKS.FARMLAND, name: 'Đất Cày', role: 'Gieo Hạt Lúa Mì để trồng trọt', type: 'block', sprite: [22, 8] },
  { id: BLOCKS.ENCHANT_TABLE, name: 'Bàn Phù Phép', role: 'Chuột phải cường hóa vũ khí, cúp & giáp', type: 'block', sprite: [28, 8] },
  { id: BLOCKS.NETHER_PORTAL, name: 'Cổng Dung Nham', role: 'Bước vào để du hành sang Thế Giới Dung Nham', type: 'block', sprite: [30, 8] },
  { id: BLOCKS.NETHERRACK, name: 'Đá Địa Ngục', role: 'Đá đỏ đặc trưng Thế Giới Dung Nham', type: 'block', sprite: [31, 8] },
  { id: BLOCKS.NETHER_BRICKS, name: 'Gạch Pháo Đài Đỏ', role: 'Gạch thành trì Chúa Tể Dung Nham', type: 'block', sprite: [18, 10] },
  { id: BLOCKS.SOUL_SAND, name: 'Cát Linh Hồn', role: 'Làm chậm bước chân vùng Dung Nham', type: 'block', sprite: [19, 10] },
  { id: BLOCKS.QUARTZ_ORE, name: 'Quặng Thạch Anh Đỏ', role: 'Nung trong Lò tạo Khối Thạch Anh', type: 'block', sprite: [20, 10] },

  // === 10 Distinct Tree Species Expansion (Row 11) ===
  { id: BLOCKS.SWAMP_WOOD, name: 'Gỗ Đầm Lầy', role: 'Gỗ rễ ngập nước đầm lầy · Đốt 15s', type: 'block', sprite: [0, 11] },
  { id: BLOCKS.SWAMP_LEAVES, name: 'Tán Lá Đầm Lầy', role: 'Lá xanh rêu vùng đầm lầy · Đốt 3s', type: 'block', sprite: [2, 11] },
  { id: BLOCKS.SPRUCE_WOOD, name: 'Gỗ Vân Sam', role: 'Gỗ thông sẫm màu thơm nhựa · Đốt 15s', type: 'block', sprite: [3, 11] },
  { id: BLOCKS.SPRUCE_LEAVES, name: 'Tán Lá Vân Sam', role: 'Lá kim xanh thẫm · Đốt 3s', type: 'block', sprite: [5, 11] },
  { id: BLOCKS.DARK_OAK_WOOD, name: 'Gỗ Sồi Đen', role: 'Gỗ sồi cổ thụ sẫm chắc · Đốt 16s', type: 'block', sprite: [6, 11] },
  { id: BLOCKS.DARK_OAK_LEAVES, name: 'Tán Lá Sồi Đen', role: 'Tán lá rậm rừng sâu · Đốt 3s', type: 'block', sprite: [8, 11] },
  { id: BLOCKS.ACACIA_WOOD, name: 'Gỗ Keo Thảo Nguyên', role: 'Gỗ vỏ xám lõi cam · Đốt 15s', type: 'block', sprite: [9, 11] },
  { id: BLOCKS.ACACIA_LEAVES, name: 'Tán Lá Keo', role: 'Lá ô-liu tán rộng thảo nguyên · Đốt 3s', type: 'block', sprite: [11, 11] },

  // === Architectural & Creative Building Blocks (Row 11 cols 12..27) ===
  { id: BLOCKS.OAK_SLAB, name: 'Bậc Gỗ Sồi', role: 'Phiến gỗ nửa chiều cao · Xây mái & bậc', type: 'block', sprite: [12, 11] },
  { id: BLOCKS.STONE_SLAB, name: 'Bậc Đá Mịn', role: 'Phiến đá nửa chiều cao · Lát đường & hiên', type: 'block', sprite: [13, 11] },
  { id: BLOCKS.COBBLESTONE, name: 'Đá Cuội Ghép', role: 'Đá xây làng, móng nhà & đường đi', type: 'block', sprite: [14, 11] },
  { id: BLOCKS.COBBLESTONE_WALL, name: 'Tường Đá Rào', role: 'Bờ tường đá thấp trang trí sân vườn', type: 'block', sprite: [15, 11] },
  { id: BLOCKS.WOOD_FENCE, name: 'Hàng Rào Gỗ', role: 'Hàng rào chuồng thú & sân nhà', type: 'block', sprite: [16, 11] },
  { id: BLOCKS.WOOD_STAIRS, name: 'Cầu Thang Gỗ', role: 'Bậc thang gỗ leo tầng mượt mà', type: 'block', sprite: [17, 11] },
  { id: BLOCKS.STONE_STAIRS, name: 'Cầu Thang Đá', role: 'Bậc thang đá cổ điển chắc chắn', type: 'block', sprite: [18, 11] },
  { id: BLOCKS.WINDOW_FRAME, name: 'Khung Cửa Sổ', role: 'Cửa kính chia ô gỗ ấm cúng', type: 'block', sprite: [19, 11] },
  { id: BLOCKS.MARBLE_BLOCK, name: 'Đá Cẩm Thạch', role: 'Đá trắng vân xám sang trọng', type: 'block', sprite: [20, 11] },
  { id: BLOCKS.MARBLE_PILLAR, name: 'Cột Cẩm Thạch', role: 'Cột đền đài & biệt thự cổ', type: 'block', sprite: [21, 11] },
  { id: BLOCKS.CHECKER_TILE, name: 'Gạch Bàn Cờ', role: 'Gạch lát sàn đen trắng nổi bật', type: 'block', sprite: [22, 11] },
  { id: BLOCKS.ROOF_TERRACOTTA, name: 'Ngói Đỏ Cổ Điển', role: 'Ngói đất nung mái nhà làng', type: 'block', sprite: [23, 11] },
  { id: BLOCKS.ROOF_SLATE, name: 'Ngói Xanh Đá', role: 'Ngói xanh trầm phong cách châu Âu', type: 'block', sprite: [24, 11] },
  { id: BLOCKS.MOSSY_COBBLESTONE, name: 'Đá Cuội Rêu', role: 'Đá đường làng & di tích phủ rêu', type: 'block', sprite: [25, 11] },
  { id: BLOCKS.CARPET_RED, name: 'Thảm Nhung Đỏ', role: 'Thảm mỏng lót sàn ấm áp', type: 'block', sprite: [26, 11] },
  { id: BLOCKS.LAMP_POST, name: 'Đèn Đường Làng', role: 'Đèn trụ rực sáng đường phố & sân nhà', type: 'block', sprite: [27, 11] },

  // === Furniture, Signs & Rail Tracks (Row 12 cols 0..5) ===
  { id: BLOCKS.SIGN_POST, name: 'Biển Báo Gỗ', role: 'Đặt và ghi chữ tùy chỉnh lên biển', type: 'block', sprite: [0, 12] },
  { id: BLOCKS.RAIL, name: 'Đường Ray Xe Mỏ', role: 'Đặt liên tiếp để chạy Xe Mỏ tốc độ cao', type: 'block', sprite: [1, 12] },
  { id: BLOCKS.WOOD_CHAIR, name: 'Ghế Gỗ Xoay', role: 'Ghế tựa nội thất xoay theo hướng nhìn', type: 'block', sprite: [2, 12] },
  { id: BLOCKS.WOOD_TABLE, name: 'Bàn Gỗ', role: 'Bàn gỗ trang trí nhà cửa & quán trọ', type: 'block', sprite: [3, 12] },
  { id: BLOCKS.STONE_BENCH, name: 'Ghế Đá Công Viên', role: 'Ghế đá xoay hướng đặt trước hiên & sân', type: 'block', sprite: [4, 12] },
  { id: BLOCKS.BARREL_DECOR, name: 'Thùng Gỗ Rượu', role: 'Thùng gỗ trang trí kho hàng & bến tàu', type: 'block', sprite: [5, 12] },

  // === Throwables & Vehicles (Row 12 cols 8..11) ===
  { id: 'snowball', name: 'Quả Cầu Tuyết', role: 'Chuột phải để ném đẩy lùi quái vật', type: 'item', damage: 1, sprite: [8, 12] },
  { id: 'dynamite', name: 'Que Thuốc Nổ', role: 'Chuột phải để ném phát nổ phá địa hình', type: 'item', damage: 8, sprite: [9, 12] },
  { id: 'boat', name: 'Thuyền Gỗ', role: 'Đặt xuống nước để chèo vượt sông biển', type: 'item', sprite: [10, 12] },
  { id: 'minecart', name: 'Xe Mỏ Sắt', role: 'Đặt lên Đường Ray để trượt tốc độ cao', type: 'item', sprite: [11, 12] },

  // === 50 Distinct Glowing Lamp Blocks ===
  ...LAMPS_50.map((l) => ({
    id: l.id as ItemId,
    name: l.name,
    role: l.role,
    type: 'block' as const,
    sprite: [l.col, l.row] as [number, number],
  })),
  ...EXTRA_ITEMS,
];

export const ITEM_MAP = new Map<ItemId, ItemDef>(ITEMS.map((item) => [item.id, item]));

export interface CraftingRecipe {
  id: string;
  name?: string;
  category?: string;
  outputId: ItemId;
  outputCount: number;
  ingredients: { id: ItemId; count: number }[];
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  // Core Essentials
  { id: 'furnace', name: 'Lò Nung Đá', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 8 }] },
  { id: 'bed_white', name: 'Giường Ngủ', category: 'Gỗ & Nội thất', outputId: BLOCKS.BED, outputCount: 1, ingredients: [{ id: 'wool', count: 3 }, { id: BLOCKS.PLANKS, count: 3 }] },
  { id: 'bed_sleep', name: 'Giường Rừng Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.BED, outputCount: 1, ingredients: [{ id: 'wool', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 3 }] },
  { id: 'tnt', name: 'Thuốc Nổ TNT', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.TNT, outputCount: 1, ingredients: [{ id: 'gunpowder', count: 5 }, { id: BLOCKS.SAND, count: 4 }] },
  { id: 'copper_shield', name: 'Khiên Đồng (Tay Trái)', category: 'Giáp & Khiên', outputId: 'copper_shield', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 1 }, { id: BLOCKS.PLANKS, count: 6 }] },
  { id: 'iron_shield', name: 'Khiên Sắt (Tay Trái)', category: 'Giáp & Khiên', outputId: 'iron_shield', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 1 }, { id: BLOCKS.PLANKS, count: 6 }] },
  { id: 'bow', name: 'Cung Tên', category: 'Công cụ & Vũ khí', outputId: 'bow', outputCount: 1, ingredients: [{ id: 'stick', count: 3 }, { id: 'string', count: 3 }] },
  { id: 'arrows', name: 'Mũi Tên ×4', category: 'Công cụ & Vũ khí', outputId: 'arrow', outputCount: 4, ingredients: [{ id: 'stick', count: 1 }, { id: BLOCKS.STONE, count: 1 }, { id: 'string', count: 1 }] },

  // Armor Sets (Copper, Iron, Diamond)
  { id: 'copper_helmet', name: 'Mũ Đồng', category: 'Giáp & Khiên', outputId: 'copper_helmet', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 5 }] },
  { id: 'copper_chestplate', name: 'Giáp Ngực Đồng', category: 'Giáp & Khiên', outputId: 'copper_chestplate', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 8 }] },
  { id: 'copper_leggings', name: 'Quần Đồng', category: 'Giáp & Khiên', outputId: 'copper_leggings', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 7 }] },
  { id: 'copper_boots', name: 'Giày Đồng', category: 'Giáp & Khiên', outputId: 'copper_boots', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 4 }] },

  { id: 'iron_helmet', name: 'Mũ Sắt', category: 'Giáp & Khiên', outputId: 'iron_helmet', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 5 }] },
  { id: 'iron_chestplate', name: 'Giáp Ngực Sắt', category: 'Giáp & Khiên', outputId: 'iron_chestplate', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 8 }] },
  { id: 'iron_leggings', name: 'Quần Sắt', category: 'Giáp & Khiên', outputId: 'iron_leggings', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 7 }] },
  { id: 'iron_boots', name: 'Giày Sắt', category: 'Giáp & Khiên', outputId: 'iron_boots', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 4 }] },

  { id: 'diamond_helmet', name: 'Mũ Kim Cương', category: 'Giáp & Khiên', outputId: 'diamond_helmet', outputCount: 1, ingredients: [{ id: 'diamond', count: 5 }] },
  { id: 'diamond_chestplate', name: 'Giáp Ngực Kim Cương', category: 'Giáp & Khiên', outputId: 'diamond_chestplate', outputCount: 1, ingredients: [{ id: 'diamond', count: 8 }] },
  { id: 'diamond_leggings', name: 'Quần Kim Cương', category: 'Giáp & Khiên', outputId: 'diamond_leggings', outputCount: 1, ingredients: [{ id: 'diamond', count: 7 }] },
  { id: 'diamond_boots', name: 'Giày Kim Cương', category: 'Giáp & Khiên', outputId: 'diamond_boots', outputCount: 1, ingredients: [{ id: 'diamond', count: 4 }] },

  // Wood, Tools & Weapons
  { id: 'planks_oak', name: 'Ván Gỗ Sồi', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.WOOD, count: 1 }] },
  { id: 'planks_birch', name: 'Ván Gỗ Bạch Dương', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.BIRCH_WOOD, count: 1 }] },
  { id: 'planks_swamp', name: 'Ván Gỗ Đầm Lầy', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.SWAMP_WOOD, count: 1 }] },
  { id: 'planks_spruce', name: 'Ván Gỗ Vân Sam', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.SPRUCE_WOOD, count: 1 }] },
  { id: 'planks_dark_oak', name: 'Ván Gỗ Sồi Đen', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.DARK_OAK_WOOD, count: 1 }] },
  { id: 'planks_acacia', name: 'Ván Gỗ Keo', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.ACACIA_WOOD, count: 1 }] },
  { id: 'planks_palm', name: 'Ván Gỗ Cọ', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.PALM_WOOD, count: 1 }] },
  { id: 'planks_mossy', name: 'Ván Gỗ Rêu', category: 'Gỗ & Nội thất', outputId: BLOCKS.PLANKS, outputCount: 3, ingredients: [{ id: BLOCKS.MOSSY_LOG_X, count: 1 }] },
  { id: 'sticks', name: 'Gậy Gỗ', category: 'Gỗ & Nội thất', outputId: 'stick', outputCount: 4, ingredients: [{ id: BLOCKS.PLANKS, count: 2 }] },
  { id: 'crafting_table', name: 'Bàn Chế Tạo', category: 'Gỗ & Nội thất', outputId: BLOCKS.CRAFTING_TABLE, outputCount: 1, ingredients: [{ id: BLOCKS.PLANKS, count: 4 }] },
  { id: 'wool_from_string', name: 'Len Cừu (từ Chỉ)', category: 'Gỗ & Nội thất', outputId: 'wool', outputCount: 1, ingredients: [{ id: 'string', count: 4 }] },
  { id: 'wool_block_white', name: 'Khối Len Trắng', category: 'Xây dựng & Gạch', outputId: BLOCKS.WOOL_WHITE, outputCount: 1, ingredients: [{ id: 'wool', count: 1 }] },

  { id: 'pickaxe', name: 'Cúp Đá', category: 'Công cụ & Vũ khí', outputId: 'pickaxe', outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'copper_pickaxe', name: 'Cúp Đồng', category: 'Công cụ & Vũ khí', outputId: 'copper_pickaxe', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'iron_pickaxe', name: 'Cúp Sắt', category: 'Công cụ & Vũ khí', outputId: 'iron_pickaxe', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'gold_pickaxe', name: 'Cúp Vàng', category: 'Công cụ & Vũ khí', outputId: 'gold_pickaxe', outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'diamond_pickaxe', name: 'Cúp Kim Cương', category: 'Công cụ & Vũ khí', outputId: 'diamond_pickaxe', outputCount: 1, ingredients: [{ id: 'diamond', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'axe', name: 'Rìu Đá', category: 'Công cụ & Vũ khí', outputId: 'axe', outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'copper_axe', name: 'Rìu Đồng', category: 'Công cụ & Vũ khí', outputId: 'copper_axe', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'iron_axe', name: 'Rìu Sắt', category: 'Công cụ & Vũ khí', outputId: 'iron_axe', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'gold_axe', name: 'Rìu Vàng', category: 'Công cụ & Vũ khí', outputId: 'gold_axe', outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'diamond_axe', name: 'Rìu Kim Cương', category: 'Công cụ & Vũ khí', outputId: 'diamond_axe', outputCount: 1, ingredients: [{ id: 'diamond', count: 3 }, { id: 'stick', count: 2 }] },
  { id: 'copper_shovel', name: 'Xẻng Đồng', category: 'Công cụ & Vũ khí', outputId: 'copper_shovel', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 1 }, { id: 'stick', count: 2 }] },
  { id: 'shovel', name: 'Xẻng Sắt', category: 'Công cụ & Vũ khí', outputId: 'shovel', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 1 }, { id: 'stick', count: 2 }] },
  { id: 'gold_shovel', name: 'Xẻng Vàng', category: 'Công cụ & Vũ khí', outputId: 'gold_shovel', outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 1 }, { id: 'stick', count: 2 }] },
  { id: 'diamond_shovel', name: 'Xẻng Kim Cương', category: 'Công cụ & Vũ khí', outputId: 'diamond_shovel', outputCount: 1, ingredients: [{ id: 'diamond', count: 1 }, { id: 'stick', count: 2 }] },
  { id: 'copper_sword', name: 'Kiếm Đồng', category: 'Công cụ & Vũ khí', outputId: 'copper_sword', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'sword', name: 'Kiếm Sắt', category: 'Công cụ & Vũ khí', outputId: 'sword', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'gold_sword', name: 'Kiếm Vàng', category: 'Công cụ & Vũ khí', outputId: 'gold_sword', outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'diamond_sword', name: 'Kiếm Kim Cương', category: 'Công cụ & Vũ khí', outputId: 'diamond_sword', outputCount: 1, ingredients: [{ id: 'diamond', count: 2 }, { id: 'stick', count: 1 }] },

  // Essentials & Lighting
  { id: 'bucket', name: 'Xô Sắt', category: 'Quặng & Kim loại', outputId: 'bucket', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 3 }] },
  { id: 'torch', name: 'Đuốc Than Đá', category: 'Lò nung & Đá', outputId: BLOCKS.TORCH, outputCount: 4, ingredients: [{ id: 'coal', count: 1 }, { id: 'stick', count: 1 }] },
  { id: 'torch_charcoal', name: 'Đuốc Than Củi', category: 'Lò nung & Đá', outputId: BLOCKS.TORCH, outputCount: 4, ingredients: [{ id: 'charcoal', count: 1 }, { id: 'stick', count: 1 }] },
  { id: 'lantern', name: 'Đèn Lồng Sắt', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.LANTERN, outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 2 }, { id: BLOCKS.TORCH, count: 1 }] },
  { id: 'sea_lantern', name: 'Đèn Biển Hải Lam', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.SEA_LANTERN, outputCount: 1, ingredients: [{ id: BLOCKS.PRISMARINE, count: 4 }, { id: BLOCKS.GLOWSTONE, count: 1 }] },
  { id: 'bookshelf', name: 'Kệ Sách', category: 'Gỗ & Nội thất', outputId: BLOCKS.BOOKSHELF, outputCount: 1, ingredients: [{ id: BLOCKS.PLANKS, count: 6 }, { id: 'leather', count: 2 }] },
  { id: 'stone_bricks', name: 'Gạch Đá Lâu Đài', category: 'Xây dựng & Gạch', outputId: BLOCKS.STONE_BRICKS, outputCount: 4, ingredients: [{ id: BLOCKS.STONE, count: 4 }] },
  { id: 'copper_block', name: 'Khối Đồng', category: 'Quặng & Kim loại', outputId: BLOCKS.COPPER_BLOCK, outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 9 }] },
  { id: 'iron_block', name: 'Khối Sắt', category: 'Quặng & Kim loại', outputId: BLOCKS.IRON_BLOCK, outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 9 }] },
  { id: 'gold_block', name: 'Khối Vàng', category: 'Quặng & Kim loại', outputId: BLOCKS.GOLD_BLOCK, outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 9 }] },
  { id: 'diamond_block', name: 'Khối Kim Cương', category: 'Quặng & Kim loại', outputId: BLOCKS.DIAMOND_BLOCK, outputCount: 1, ingredients: [{ id: 'diamond', count: 9 }] },
  { id: 'emerald_block', name: 'Khối Lục Bảo', category: 'Quặng & Kim loại', outputId: BLOCKS.EMERALD_BLOCK, outputCount: 1, ingredients: [{ id: 'emerald', count: 9 }] },
  { id: 'lily_lotus', name: 'Lá Súng Hoa Sen', category: 'Thiên nhiên & Lá', outputId: BLOCKS.LILY_LOTUS, outputCount: 1, ingredients: [{ id: BLOCKS.LILY_PAD, count: 1 }, { id: BLOCKS.FLOWER_POPPY, count: 1 }] },
  { id: 'leaf_bundle_stick', name: 'Bó Lá Rụng -> Gậy', category: 'Thiên nhiên & Lá', outputId: 'stick', outputCount: 2, ingredients: [{ id: 'fallen_leaf', count: 4 }] },
  { id: 'furnace_basalt', name: 'Lò Nung Bazan', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.BASALT, count: 8 }] },
  { id: 'furnace_deepslate', name: 'Lò Nung Đá Sâu', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.COBBLED_DEEPSLATE, count: 8 }] },
  { id: 'furnace_brick', name: 'Lò Nung Gạch Đỏ', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.BRICKS, count: 6 }, { id: BLOCKS.STONE, count: 2 }] },
  { id: 'polished_granite', name: 'Đá Granite Bóng', category: 'Lò nung & Đá', outputId: BLOCKS.POLISHED_GRANITE, outputCount: 4, ingredients: [{ id: BLOCKS.GRANITE, count: 4 }] },
  { id: 'polished_hoa_cuong', name: 'Đá Hoa Cương Mài', category: 'Lò nung & Đá', outputId: BLOCKS.POLISHED_HOA_CUONG, outputCount: 4, ingredients: [{ id: BLOCKS.HOA_CUONG, count: 4 }] },
  { id: 'polished_diorite', name: 'Đá Diorite Bóng', category: 'Lò nung & Đá', outputId: BLOCKS.POLISHED_DIORITE, outputCount: 4, ingredients: [{ id: BLOCKS.DIORITE, count: 4 }] },
  { id: 'polished_andesite', name: 'Đá Andesite Bóng', category: 'Lò nung & Đá', outputId: BLOCKS.POLISHED_ANDESITE, outputCount: 4, ingredients: [{ id: BLOCKS.ANDESITE, count: 4 }] },
  { id: 'torch_sulfur', name: 'Đuốc Lưu Huỳnh ×6', category: 'Lò nung & Đá', outputId: BLOCKS.TORCH, outputCount: 6, ingredients: [{ id: 'sulfur', count: 1 }, { id: 'stick', count: 1 }] },
  { id: 'tnt_sulfur', name: 'TNT Lưu Huỳnh', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.TNT, outputCount: 1, ingredients: [{ id: 'sulfur', count: 4 }, { id: BLOCKS.SAND, count: 4 }] },
  { id: 'furnace_granite', name: 'Lò Nung Đá Granite', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.GRANITE, count: 8 }] },
  { id: 'furnace_hoa_cuong', name: 'Lò Nung Đá Hoa Cương', category: 'Lò nung & Đá', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.HOA_CUONG, count: 8 }] },

  // Decor & Special Lamps using Silver, Titanium & Dark Crystal
  { id: 'silver_block', name: 'Khối Bạc Bóng', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.SILVER_BLOCK, outputCount: 1, ingredients: [{ id: 'silver_ingot', count: 4 }] },
  { id: 'titanium_block', name: 'Khối Titan', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.TITANIUM_BLOCK, outputCount: 1, ingredients: [{ id: 'titanium_ingot', count: 4 }] },
  { id: 'silver_lantern', name: 'Đèn Lồng Bạc', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.SILVER_LANTERN, outputCount: 2, ingredients: [{ id: 'silver_ingot', count: 2 }, { id: BLOCKS.TORCH, count: 2 }] },
  { id: 'titanium_beacon', name: 'Đèn Hải Đăng Titan', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.TITANIUM_BEACON, outputCount: 1, ingredients: [{ id: 'titanium_ingot', count: 2 }, { id: BLOCKS.GLASS, count: 2 }, { id: 'dark_crystal', count: 1 }] },
  { id: 'dark_crystal_lamp', name: 'Đèn Pha Lê Đen', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.DARK_CRYSTAL_LAMP, outputCount: 2, ingredients: [{ id: 'dark_crystal', count: 1 }, { id: 'silver_ingot', count: 1 }, { id: BLOCKS.GLASS, count: 1 }] },
  { id: 'crystal_pillar', name: 'Trụ Pha Lê Bạc ×2', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.CRYSTAL_PILLAR, outputCount: 2, ingredients: [{ id: 'silver_ingot', count: 2 }, { id: 'dark_crystal', count: 1 }] },

  // Survival Utilities: Chest, Ladder, Wood Door
  { id: 'chest_oak', name: 'Rương Gỗ', category: 'Gỗ & Nội thất', outputId: BLOCKS.CHEST, outputCount: 1, ingredients: [{ id: BLOCKS.PLANKS, count: 8 }] },
  { id: 'chest_sleep', name: 'Rương Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.CHEST, outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 8 }] },
  { id: 'ladder_craft', name: 'Thang Leo ×6', category: 'Lò nung & Đá', outputId: BLOCKS.LADDER, outputCount: 6, ingredients: [{ id: 'stick', count: 7 }] },
  { id: 'wood_door', name: 'Cửa Gỗ ×2', category: 'Gỗ & Nội thất', outputId: BLOCKS.WOOD_DOOR, outputCount: 2, ingredients: [{ id: BLOCKS.PLANKS, count: 6 }] },
  { id: 'wood_door_sleep', name: 'Cửa Gỗ Ngủ Thu ×2', category: 'Rừng Ngủ Thu', outputId: BLOCKS.WOOD_DOOR, outputCount: 2, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 6 }] },

  // Campfire, Cushion, Ice, Sakura & Ocean Monument blocks
  { id: 'campfire_craft', name: 'Lửa Trại Ấm', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.CAMPFIRE, outputCount: 1, ingredients: [{ id: BLOCKS.WOOD, count: 3 }, { id: 'stick', count: 3 }, { id: 'coal', count: 1 }] },
  { id: 'cushion_craft', name: 'Đệm Ngồi Êm', category: 'Gỗ & Nội thất', outputId: BLOCKS.CUSHION, outputCount: 1, ingredients: [{ id: 'wool', count: 2 }, { id: BLOCKS.PLANKS, count: 1 }] },
  { id: 'cushion_sakura', name: 'Đệm Ngồi Anh Đào', category: 'Gỗ & Nội thất', outputId: BLOCKS.CUSHION, outputCount: 1, ingredients: [{ id: 'wool', count: 2 }, { id: BLOCKS.SAKURA_PLANKS, count: 1 }] },
  { id: 'packed_ice_craft', name: 'Băng Dày', category: 'Xây dựng & Gạch', outputId: BLOCKS.PACKED_ICE, outputCount: 1, ingredients: [{ id: BLOCKS.ICE, count: 4 }] },
  { id: 'blue_ice_craft', name: 'Băng Xanh Cứng', category: 'Xây dựng & Gạch', outputId: BLOCKS.BLUE_ICE, outputCount: 1, ingredients: [{ id: BLOCKS.PACKED_ICE, count: 4 }] },
  { id: 'sakura_planks', name: 'Ván Gỗ Anh Đào ×4', category: 'Gỗ & Nội thất', outputId: BLOCKS.SAKURA_PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.SAKURA_WOOD, count: 1 }] },
  { id: 'bed_sakura', name: 'Giường Anh Đào', category: 'Gỗ & Nội thất', outputId: BLOCKS.BED, outputCount: 1, ingredients: [{ id: 'wool', count: 3 }, { id: BLOCKS.SAKURA_PLANKS, count: 3 }] },
  { id: 'chest_sakura', name: 'Rương Anh Đào', category: 'Gỗ & Nội thất', outputId: BLOCKS.CHEST, outputCount: 1, ingredients: [{ id: BLOCKS.SAKURA_PLANKS, count: 8 }] },
  { id: 'mossy_prismarine_craft', name: 'Đá Hải Lam Rêu ×4', category: 'Xây dựng & Gạch', outputId: BLOCKS.MOSSY_PRISMARINE, outputCount: 4, ingredients: [{ id: BLOCKS.PRISMARINE, count: 4 }, { id: BLOCKS.MOSS_BLOCK, count: 1 }] },
  { id: 'dark_prismarine_craft', name: 'Đá Hải Lam Sẫm ×4', category: 'Xây dựng & Gạch', outputId: BLOCKS.DARK_PRISMARINE, outputCount: 4, ingredients: [{ id: BLOCKS.PRISMARINE, count: 4 }, { id: 'coal', count: 1 }] },

  // Farming, Enchanting & Lava Dimension Recipes
  { id: 'hoe_stone', name: 'Cuốc Đá (Làm Ruộng)', category: 'Công cụ & Vũ khí', outputId: 'hoe', outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 2 }, { id: 'stick', count: 2 }] },
  { id: 'iron_hoe_craft', name: 'Cuốc Sắt', category: 'Công cụ & Vũ khí', outputId: 'iron_hoe', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 2 }, { id: 'stick', count: 2 }] },
  { id: 'bread_craft', name: 'Bánh Mì Nướng', category: 'Gỗ & Nội thất', outputId: 'bread', outputCount: 1, ingredients: [{ id: 'wheat', count: 3 }] },
  { id: 'hay_bale_craft', name: 'Kiện Rơm Vàng', category: 'Xây dựng & Gạch', outputId: BLOCKS.HAY_BALE, outputCount: 1, ingredients: [{ id: 'wheat', count: 9 }] },
  { id: 'flint_steel_craft', name: 'Bật Lửa Đá Thép', category: 'Trang trí & Đặc biệt', outputId: 'flint_steel', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 1 }, { id: BLOCKS.GRAVEL, count: 1 }] },
  { id: 'enchant_table_craft', name: 'Bàn Phù Phép', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.ENCHANT_TABLE, outputCount: 1, ingredients: [{ id: BLOCKS.OBSIDIAN, count: 4 }, { id: 'diamond', count: 2 }, { id: 'lapis', count: 1 }] },
  { id: 'nether_portal_kit', name: 'Cổng Dung Nham', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.NETHER_PORTAL, outputCount: 2, ingredients: [{ id: BLOCKS.OBSIDIAN, count: 4 }, { id: 'fire_shard', count: 1 }, { id: 'flint_steel', count: 1 }] },
  { id: 'nether_bricks_craft', name: 'Gạch Pháo Đài Đỏ ×4', category: 'Xây dựng & Gạch', outputId: BLOCKS.NETHER_BRICKS, outputCount: 4, ingredients: [{ id: BLOCKS.NETHERRACK, count: 4 }] },

  // 50 Distinct Glowing Lamp Recipes
  ...LAMPS_50.map((l, idx) => {
    const corePool: ItemId[] = [
      BLOCKS.GLASS,
      'gold_ingot',
      'emerald',
      'lapis',
      'amethyst',
      BLOCKS.PACKED_ICE,
      BLOCKS.SNOW,
      BLOCKS.SAKURA_LEAVES,
      'copper_ingot',
      'silver_ingot',
      BLOCKS.PRISMARINE,
      'fire_shard',
      'dark_crystal',
      'titanium_ingot',
      'redstone',
      'diamond',
    ];
    const framePool: ItemId[] = [
      'iron_ingot',
      'copper_ingot',
      'silver_ingot',
      BLOCKS.PLANKS,
      BLOCKS.SLEEP_PLANKS,
      BLOCKS.SAKURA_PLANKS,
      BLOCKS.OBSIDIAN,
      BLOCKS.PRISMARINE,
    ];
    return {
      id: l.recipeId,
      name: l.name,
      category: '50 Đèn Phát Sáng',
      outputId: l.id as ItemId,
      outputCount: 2,
      ingredients: [
        { id: BLOCKS.TORCH as ItemId, count: 1 },
        { id: corePool[idx % corePool.length], count: 1 },
        { id: framePool[idx % framePool.length], count: 1 },
      ],
    };
  }),
  // === Building Blocks Expansion Recipes ===
  { id: 'build_oak_slab', name: 'Bậc Gỗ Sồi ×6', category: 'Gỗ & Nội thất', outputId: BLOCKS.OAK_SLAB, outputCount: 6, ingredients: [{ id: BLOCKS.PLANKS, count: 3 }] },
  { id: 'build_stone_slab', name: 'Bậc Đá Mịn ×6', category: 'Lò nung & Đá', outputId: BLOCKS.STONE_SLAB, outputCount: 6, ingredients: [{ id: BLOCKS.STONE, count: 3 }] },
  { id: 'build_cobble', name: 'Đá Cuội Ghép ×4', category: 'Lò nung & Đá', outputId: BLOCKS.COBBLESTONE, outputCount: 4, ingredients: [{ id: BLOCKS.STONE, count: 4 }] },
  { id: 'build_cobble_wall', name: 'Tường Đá Rào ×6', category: 'Lò nung & Đá', outputId: BLOCKS.COBBLESTONE_WALL, outputCount: 6, ingredients: [{ id: BLOCKS.COBBLESTONE, count: 6 }] },
  { id: 'build_wood_fence', name: 'Hàng Rào Gỗ ×3', category: 'Gỗ & Nội thất', outputId: BLOCKS.WOOD_FENCE, outputCount: 3, ingredients: [{ id: BLOCKS.PLANKS, count: 4 }, { id: 'stick', count: 2 }] },
  { id: 'build_wood_stairs', name: 'Cầu Thang Gỗ ×4', category: 'Gỗ & Nội thất', outputId: BLOCKS.WOOD_STAIRS, outputCount: 4, ingredients: [{ id: BLOCKS.PLANKS, count: 6 }] },
  { id: 'build_stone_stairs', name: 'Cầu Thang Đá ×4', category: 'Lò nung & Đá', outputId: BLOCKS.STONE_STAIRS, outputCount: 4, ingredients: [{ id: BLOCKS.STONE, count: 6 }] },
  { id: 'build_window_frame', name: 'Khung Cửa Sổ ×4', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.WINDOW_FRAME, outputCount: 4, ingredients: [{ id: BLOCKS.GLASS, count: 2 }, { id: BLOCKS.PLANKS, count: 2 }] },
  { id: 'build_marble_block', name: 'Đá Cẩm Thạch ×4', category: 'Lò nung & Đá', outputId: BLOCKS.MARBLE_BLOCK, outputCount: 4, ingredients: [{ id: BLOCKS.QUARTZ_BLOCK, count: 2 }, { id: BLOCKS.STONE, count: 2 }] },
  { id: 'build_marble_pillar', name: 'Cột Cẩm Thạch ×2', category: 'Lò nung & Đá', outputId: BLOCKS.MARBLE_PILLAR, outputCount: 2, ingredients: [{ id: BLOCKS.MARBLE_BLOCK, count: 2 }] },
  { id: 'build_checker_tile', name: 'Gạch Bàn Cờ ×4', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.CHECKER_TILE, outputCount: 4, ingredients: [{ id: BLOCKS.MARBLE_BLOCK, count: 2 }, { id: BLOCKS.BASALT, count: 2 }] },
  { id: 'build_roof_terracotta', name: 'Ngói Đỏ Cổ Điển ×4', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.ROOF_TERRACOTTA, outputCount: 4, ingredients: [{ id: BLOCKS.BRICKS, count: 2 }, { id: BLOCKS.DIRT, count: 2 }] },
  { id: 'build_roof_slate', name: 'Ngói Xanh Đá ×4', category: 'Lò nung & Đá', outputId: BLOCKS.ROOF_SLATE, outputCount: 4, ingredients: [{ id: BLOCKS.DEEPSLATE, count: 4 }] },
  { id: 'build_mossy_cobble', name: 'Đá Cuội Rêu ×2', category: 'Lò nung & Đá', outputId: BLOCKS.MOSSY_COBBLESTONE, outputCount: 2, ingredients: [{ id: BLOCKS.COBBLESTONE, count: 2 }, { id: BLOCKS.MOSS_BLOCK, count: 1 }] },
  { id: 'build_carpet_red', name: 'Thảm Nhung Đỏ ×3', category: 'Gỗ & Nội thất', outputId: BLOCKS.CARPET_RED, outputCount: 3, ingredients: [{ id: 'wool', count: 2 }] },
  { id: 'build_lamp_post', name: 'Đèn Đường Làng ×2', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.LAMP_POST, outputCount: 2, ingredients: [{ id: BLOCKS.LANTERN, count: 1 }, { id: BLOCKS.WOOD_FENCE, count: 2 }] },

  // === Furniture, Signs, Throwables & Vehicles ===
  { id: 'build_sign_post', name: 'Biển Báo Gỗ ×2', category: 'Gỗ & Nội thất', outputId: BLOCKS.SIGN_POST, outputCount: 2, ingredients: [{ id: BLOCKS.PLANKS, count: 3 }, { id: 'stick', count: 1 }] },
  { id: 'build_rail', name: 'Đường Ray Xe Mỏ ×8', category: 'Trang trí & Đặc biệt', outputId: BLOCKS.RAIL, outputCount: 8, ingredients: [{ id: 'iron_ingot', count: 3 }, { id: 'stick', count: 1 }] },
  { id: 'build_wood_chair', name: 'Ghế Gỗ ×2', category: 'Gỗ & Nội thất', outputId: BLOCKS.WOOD_CHAIR, outputCount: 2, ingredients: [{ id: BLOCKS.PLANKS, count: 4 }, { id: 'stick', count: 2 }] },
  { id: 'build_wood_table', name: 'Bàn Gỗ', category: 'Gỗ & Nội thất', outputId: BLOCKS.WOOD_TABLE, outputCount: 1, ingredients: [{ id: BLOCKS.PLANKS, count: 4 }, { id: 'stick', count: 4 }] },
  { id: 'build_stone_bench', name: 'Ghế Đá ×2', category: 'Lò nung & Đá', outputId: BLOCKS.STONE_BENCH, outputCount: 2, ingredients: [{ id: BLOCKS.COBBLESTONE, count: 4 }] },
  { id: 'build_barrel_decor', name: 'Thùng Gỗ Rượu ×2', category: 'Gỗ & Nội thất', outputId: BLOCKS.BARREL_DECOR, outputCount: 2, ingredients: [{ id: BLOCKS.PLANKS, count: 6 }, { id: 'iron_ingot', count: 1 }] },
  { id: 'craft_snowball', name: 'Quả Cầu Tuyết ×4', category: 'Trang trí & Đặc biệt', outputId: 'snowball', outputCount: 4, ingredients: [{ id: BLOCKS.SNOW, count: 1 }] },
  { id: 'craft_dynamite', name: 'Que Thuốc Nổ ×2', category: 'Trang trí & Đặc biệt', outputId: 'dynamite', outputCount: 2, ingredients: [{ id: 'gunpowder', count: 2 }, { id: 'string', count: 1 }] },
  { id: 'craft_boat', name: 'Thuyền Gỗ', category: 'Trang trí & Đặc biệt', outputId: 'boat', outputCount: 1, ingredients: [{ id: BLOCKS.PLANKS, count: 5 }] },
  { id: 'craft_minecart', name: 'Xe Mỏ Sắt', category: 'Trang trí & Đặc biệt', outputId: 'minecart', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 5 }] },
  ...EXTRA_RECIPES,
];

export interface TradeOffer {
  id: string;
  costId: ItemId;
  costCount: number;
  rewardId: ItemId;
  rewardCount: number;
}

export const VILLAGER_TRADES: TradeOffer[] = [
  ...ALL_PROFESSION_TRADES,
  { id: 'trade_meat_emerald', costId: 'cooked_meat', costCount: 3, rewardId: 'emerald', rewardCount: 1 },
  { id: 'trade_wood_emerald', costId: BLOCKS.WOOD, costCount: 8, rewardId: 'emerald', rewardCount: 1 },
  { id: 'trade_sleep_emerald', costId: BLOCKS.SLEEP_WOOD, costCount: 6, rewardId: 'emerald', rewardCount: 1 },
  { id: 'trade_copper_emerald', costId: 'copper_ingot', costCount: 4, rewardId: 'emerald', rewardCount: 1 },
  { id: 'trade_emerald_sword', costId: 'emerald', costCount: 2, rewardId: 'sword', rewardCount: 1 },
  { id: 'trade_emerald_iron', costId: 'emerald', costCount: 2, rewardId: 'iron_ingot', rewardCount: 5 },
  { id: 'trade_emerald_coal', costId: 'emerald', costCount: 1, rewardId: 'coal', rewardCount: 6 },
  { id: 'trade_emerald_lotus', costId: 'emerald', costCount: 1, rewardId: BLOCKS.LILY_LOTUS, rewardCount: 4 },
  { id: 'trade_emerald_tnt', costId: 'emerald', costCount: 2, rewardId: BLOCKS.TNT, rewardCount: 2 },
  { id: 'trade_emerald_gunpowder', costId: 'emerald', costCount: 1, rewardId: 'gunpowder', rewardCount: 4 },
];

export interface FurnaceSnapshot {
  key: string;
  inputId: ItemId | null;
  inputCount: number;
  fuelId: ItemId | null;
  fuelCount: number;
  outputId: ItemId | null;
  outputCount: number;
  burnRemaining: number;
  burnTotal: number;
  smeltProgress: number;
  smeltDuration: number;
  isLit: boolean;
}

export interface BossHUDInfo {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  type: 'elder_guardian' | 'lava_overlord' | 'sculk_warden';
}

export interface DamagePopup {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  crit?: boolean;
  opacity: number;
}

export interface HUDState {
  hp: number;
  maxHp: number;
  food: number;
  maxFood: number;
  oxygen: number;
  maxOxygen: number;
  armorPoints: number;
  equipment: ArmorEquipment;
  isBlocking: boolean;
  coords: { x: number; y: number; z: number };
  biome: BiomeType;
  dimension: DimensionType;
  weather: WeatherType;
  timeOfDayLabel: string;
  isNight: boolean;
  activeSlot: number;
  toolbarSlots: (ItemId | null)[];
  inventory: Record<string, number>;
  blocksMined: number;
  mobsDefeated: number;
  daysSurvived: number;
  targetName: string | null;
  targetBlockId: BlockId | null;
  graphicsQuality: GraphicsQuality;
  muted: boolean;
  lastPickup?: { id: ItemId; name: string; count: number; key: number } | null;
  activeSlotKey?: number;
  activeFurnace?: FurnaceSnapshot | null;
  inWater?: boolean;
  inLava?: boolean;
  inCave?: boolean;
  durability?: Record<string, number>;
  enchants?: EnchantsMap;
  homeCoords?: { x: number; y: number; z: number };
  yaw?: number;
  activeChest?: { key: string; items: Record<string, number> } | null;
  mobileControls?: boolean;
  recipeCount?: number;
  cameraMode?: CameraMode;
  isSitting?: boolean;
  isCrouching?: boolean;
  isEating?: boolean;
  isSnowCold?: boolean;
  inWeb?: boolean;
  nightBrightness?: number;
  activeBoss?: BossHUDInfo | null;
  damagePopups?: DamagePopup[];
  tamedWolvesCount?: number;
  portalProgress?: number;
  gameMode?: 'survival' | 'creative';
  isFlying?: boolean;
  waypoints?: { id: string; name: string; x: number; y: number; z: number; color: string; isDeath?: boolean }[];
  worldId?: string;
  worldName?: string;
  worldSeed?: number;
  masterVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
  mouseSensitivity?: number;
  fpsCap?: 0 | 60 | 30;
  drawDistance?: number;
  sunScreen?: { x: number; y: number; alpha: number } | null;
  xp?: number;
  xpToNext?: number;
  level?: number;
  pinnedRecipes?: string[];
  keybinds?: Record<string, string>;
  ridingVehicle?: 'boat' | 'minecart' | null;
  editingSignKey?: string | null;
  editingSignText?: string;
  nearbySigns?: { key: string; text: string; x: number; y: number; opacity: number }[];
  activeVillagerProfession?: VillagerProfession;
}
