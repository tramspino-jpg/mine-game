import { AMETHYST_500_RECIPES, AMETHYST_RECIPES, METAL_500_RECIPES } from './amethystExpansion';
import { EXTRA_500_RECIPES } from './deepDarkExpansion';
import { canCraftRecipe, getItemCount } from './crafting';
import { BLOCKS, CRAFTING_RECIPES, CraftingRecipe, ITEM_MAP, ItemId } from './types';

export const RECIPE_CATEGORIES = [
  'Tất cả',
  'Bóng Tối & Tinh Quang',
  'Thạch Anh Tím',
  'Rừng Ngủ Thu',
  'Giáp & Khiên',
  'Lò nung & Đá',
  'Công cụ & Vũ khí',
  'Quặng & Kim loại',
  'Gỗ & Nội thất',
  'Thiên nhiên & Lá',
  'Xây dựng & Gạch',
  'Trang trí & Đặc biệt',
] as const;

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];

/**
 * Exactly 50 dedicated, unique recipes for the Forest Sleep ("Rừng Ngủ Thu") biome & its unique wood!
 */
const FOREST_SLEEP_RECIPES: CraftingRecipe[] = [
  { id: 'sleep_01_planks', name: 'Ván Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.SLEEP_PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_WOOD, count: 1 }] },
  { id: 'sleep_02_planks_log', name: 'Ván Từ Cây Đổ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.SLEEP_PLANKS, outputCount: 3, ingredients: [{ id: BLOCKS.SLEEP_LOG_X, count: 1 }] },
  { id: 'sleep_03_sticks', name: 'Gậy Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'stick', outputCount: 6, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 2 }] },
  { id: 'sleep_04_table', name: 'Bàn Chế Tạo Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.CRAFTING_TABLE, outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 4 }] },
  { id: 'sleep_05_bed', name: 'Giường Ấm Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.BED, outputCount: 1, ingredients: [{ id: 'wool', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 3 }] },
  { id: 'sleep_06_furnace', name: 'Lò Nung Rừng Ngủ', category: 'Rừng Ngủ Thu', outputId: BLOCKS.FURNACE, outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 6 }, { id: BLOCKS.SLEEP_WOOD, count: 2 }] },
  { id: 'sleep_07_bookshelf', name: 'Kệ Sách Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.BOOKSHELF, outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 6 }, { id: 'leather', count: 2 }] },
  { id: 'sleep_08_lantern', name: 'Đèn Lồng Mùa Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.LANTERN, outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 2 }, { id: 'copper_ingot', count: 1 }, { id: BLOCKS.TORCH, count: 1 }] },
  { id: 'sleep_09_torch_yellow', name: 'Đuốc Lá Vàng', category: 'Rừng Ngủ Thu', outputId: BLOCKS.TORCH, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_YELLOW, count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'sleep_10_torch_orange', name: 'Đuốc Lá Cam', category: 'Rừng Ngủ Thu', outputId: BLOCKS.TORCH, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_ORANGE, count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'sleep_11_torch_red', name: 'Đuốc Lá Đỏ', category: 'Rừng Ngủ Thu', outputId: BLOCKS.TORCH, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_RED, count: 2 }, { id: 'stick', count: 1 }] },
  { id: 'sleep_12_leaf_yellow', name: 'Lá Rụng (Từ Lá Vàng)', category: 'Rừng Ngủ Thu', outputId: 'fallen_leaf', outputCount: 3, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_YELLOW, count: 1 }] },
  { id: 'sleep_13_leaf_orange', name: 'Lá Rụng (Từ Lá Cam)', category: 'Rừng Ngủ Thu', outputId: 'fallen_leaf', outputCount: 3, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_ORANGE, count: 1 }] },
  { id: 'sleep_14_leaf_red', name: 'Lá Rụng (Từ Lá Đỏ)', category: 'Rừng Ngủ Thu', outputId: 'fallen_leaf', outputCount: 3, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_RED, count: 1 }] },
  { id: 'sleep_15_shield_copper', name: 'Khiên Đồng Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'copper_shield', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 1 }, { id: BLOCKS.SLEEP_PLANKS, count: 6 }] },
  { id: 'sleep_16_shield_iron', name: 'Khiên Sắt Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'iron_shield', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 1 }, { id: BLOCKS.SLEEP_PLANKS, count: 6 }] },
  { id: 'sleep_17_bow', name: 'Cung Gỗ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'bow', outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_WOOD, count: 1 }, { id: 'string', count: 3 }] },
  { id: 'sleep_18_arrows', name: 'Mũi Tên Rừng Ngủ ×6', category: 'Rừng Ngủ Thu', outputId: 'arrow', outputCount: 6, ingredients: [{ id: BLOCKS.SLEEP_PLANKS, count: 1 }, { id: 'string', count: 1 }] },
  { id: 'sleep_19_wool_red', name: 'Len Đỏ Mùa Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.WOOL_RED, outputCount: 2, ingredients: [{ id: 'wool', count: 2 }, { id: BLOCKS.SLEEP_LEAVES_RED, count: 1 }] },
  { id: 'sleep_20_wool_orange', name: 'Len Cam Mùa Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.WOOL_ORANGE, outputCount: 2, ingredients: [{ id: 'wool', count: 2 }, { id: BLOCKS.SLEEP_LEAVES_ORANGE, count: 1 }] },
  { id: 'sleep_21_wool_yellow', name: 'Len Vàng Mùa Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.WOOL_YELLOW, outputCount: 2, ingredients: [{ id: 'wool', count: 2 }, { id: BLOCKS.SLEEP_LEAVES_YELLOW, count: 1 }] },
  { id: 'sleep_22_grass_red', name: 'Đất Cỏ Đỏ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.SLEEP_GRASS_RED, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_DIRT, count: 4 }, { id: BLOCKS.SLEEP_GRASS_RED_FLORA, count: 1 }] },
  { id: 'sleep_23_grass_orange', name: 'Đất Cỏ Cam Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.SLEEP_GRASS_ORANGE, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_DIRT, count: 4 }, { id: BLOCKS.SLEEP_GRASS_ORANGE_FLORA, count: 1 }] },
  { id: 'sleep_24_sleep_dirt', name: 'Đất Đỏ Rừng Ngủ', category: 'Rừng Ngủ Thu', outputId: BLOCKS.SLEEP_DIRT, outputCount: 4, ingredients: [{ id: BLOCKS.DIRT, count: 3 }, { id: BLOCKS.SLEEP_LEAVES_RED, count: 1 }] },
  { id: 'sleep_25_terracotta', name: 'Đất Nung Mùa Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.TERRACOTTA, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_DIRT, count: 4 }] },
  { id: 'sleep_26_red_sand', name: 'Cát Đỏ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.RED_SAND, outputCount: 4, ingredients: [{ id: BLOCKS.SAND, count: 3 }, { id: BLOCKS.SLEEP_LEAVES_RED, count: 1 }] },
  { id: 'sleep_27_hay', name: 'Kiện Rơm Vàng Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.HAY_BALE, outputCount: 2, ingredients: [{ id: BLOCKS.SLEEP_GRASS_YELLOW, count: 4 }] },
  { id: 'sleep_28_pumpkin', name: 'Bí Ngô Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.PUMPKIN, outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_ORANGE, count: 4 }, { id: BLOCKS.SLEEP_DIRT, count: 1 }] },
  { id: 'sleep_29_bricks', name: 'Gạch Đỏ Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.BRICKS, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_DIRT, count: 2 }, { id: BLOCKS.STONE, count: 2 }] },
  { id: 'sleep_30_charcoal', name: 'Than Củi Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'charcoal', outputCount: 3, ingredients: [{ id: BLOCKS.SLEEP_WOOD, count: 2 }] },
  { id: 'sleep_31_pick_stone', name: 'Cúp Đá Cán Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'pickaxe', outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_32_pick_copper', name: 'Cúp Đồng Cán Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'copper_pickaxe', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_33_pick_iron', name: 'Cúp Sắt Cán Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'iron_pickaxe', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_34_pick_diamond', name: 'Cúp Kim Cương Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'diamond_pickaxe', outputCount: 1, ingredients: [{ id: 'diamond', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_35_axe_stone', name: 'Rìu Đá Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'axe', outputCount: 1, ingredients: [{ id: BLOCKS.STONE, count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_36_axe_copper', name: 'Rìu Đồng Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'copper_axe', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_37_axe_iron', name: 'Rìu Sắt Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'iron_axe', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_38_axe_diamond', name: 'Rìu Kim Cương Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'diamond_axe', outputCount: 1, ingredients: [{ id: 'diamond', count: 3 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_39_sword_copper', name: 'Kiếm Đồng Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'copper_sword', outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 2 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_40_sword_iron', name: 'Kiếm Sắt Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'sword', outputCount: 1, ingredients: [{ id: 'iron_ingot', count: 2 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_41_sword_gold', name: 'Kiếm Vàng Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'gold_sword', outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 2 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_42_sword_diamond', name: 'Kiếm Kim Cương Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: 'diamond_sword', outputCount: 1, ingredients: [{ id: 'diamond', count: 2 }, { id: BLOCKS.SLEEP_PLANKS, count: 1 }] },
  { id: 'sleep_43_oak_planks', name: 'Ghép Ván Sồi & Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.PLANKS, outputCount: 4, ingredients: [{ id: BLOCKS.SLEEP_WOOD, count: 1 }, { id: BLOCKS.WOOD, count: 1 }] },
  { id: 'sleep_44_moss_brick', name: 'Gạch Rêu Ngủ Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.MOSSY_STONE_BRICKS, outputCount: 4, ingredients: [{ id: BLOCKS.STONE_BRICKS, count: 4 }, { id: BLOCKS.SLEEP_GRASS_YELLOW, count: 1 }] },
  { id: 'sleep_45_granite', name: 'Đá Hoa Cương Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.POLISHED_GRANITE, outputCount: 4, ingredients: [{ id: BLOCKS.STONE, count: 3 }, { id: BLOCKS.SLEEP_GRASS_RED_FLORA, count: 1 }] },
  { id: 'sleep_46_glowstone', name: 'Đá Phát Sáng Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.GLOWSTONE, outputCount: 1, ingredients: [{ id: BLOCKS.GLASS, count: 1 }, { id: BLOCKS.SLEEP_LEAVES_YELLOW, count: 4 }, { id: 'fire_shard', count: 1 }] },
  { id: 'sleep_47_copper_block', name: 'Khối Đồng Rừng Ngủ', category: 'Rừng Ngủ Thu', outputId: BLOCKS.COPPER_BLOCK, outputCount: 1, ingredients: [{ id: 'copper_ingot', count: 6 }, { id: BLOCKS.SLEEP_WOOD, count: 2 }] },
  { id: 'sleep_48_tnt_autumn', name: 'TNT Pháo Rừng Ngủ', category: 'Rừng Ngủ Thu', outputId: BLOCKS.TNT, outputCount: 1, ingredients: [{ id: 'gunpowder', count: 4 }, { id: BLOCKS.RED_SAND, count: 4 }] },
  { id: 'sleep_49_lotus', name: 'Hoa Sen Thu', category: 'Rừng Ngủ Thu', outputId: BLOCKS.LILY_LOTUS, outputCount: 1, ingredients: [{ id: BLOCKS.LILY_PAD, count: 1 }, { id: BLOCKS.SLEEP_GRASS_ORANGE_FLORA, count: 1 }] },
  { id: 'sleep_50_fire_shard', name: 'Tinh Thể Lửa Ép Thu', category: 'Rừng Ngủ Thu', outputId: 'fire_shard', outputCount: 1, ingredients: [{ id: BLOCKS.SLEEP_LEAVES_RED, count: 3 }, { id: BLOCKS.SLEEP_LEAVES_ORANGE, count: 3 }, { id: 'coal', count: 1 }] },
];

const STYLE_PREFIXES = [
  'Cổ Điển', 'Hoàng Gia', 'Rèn Kỹ', 'Mộc Mạc', 'Đầm Lầy', 'Bắc Cực', 'Sa Mạc', 'Núi Lửa',
  'Rừng Ngủ', 'Dân Làng', 'Thợ Mỏ', 'Thương Nhân', 'Siêu Bền', 'Tinh Luyện', 'Thủ Công',
  'Cường Hóa', 'Lấp Lánh', 'Cổ Đại', 'Hòa Quyện', 'Đặc Biệt',
];

const TIER_TAGS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'MK-1', 'MK-2', 'MK-3', 'Pro', 'Max', 'Lite', 'Plus', 'Ultra', 'Prime', 'Apex',
];

interface TemplateDef {
  category: Exclude<RecipeCategory, 'Tất cả'>;
  label: string;
  outputId: ItemId;
  outputCount: number;
  base: { id: ItemId; count: number }[];
  catalysts: ItemId[];
}

const CATALYST_POOL: ItemId[] = [
  BLOCKS.STONE, BLOCKS.DEEPSLATE, BLOCKS.DIRT, BLOCKS.SAND, BLOCKS.RED_SAND, BLOCKS.GRAVEL,
  BLOCKS.PLANKS, BLOCKS.SLEEP_PLANKS, BLOCKS.WOOD, BLOCKS.SLEEP_WOOD, BLOCKS.BIRCH_WOOD,
  BLOCKS.SWAMP_WOOD, BLOCKS.SPRUCE_WOOD, BLOCKS.DARK_OAK_WOOD, BLOCKS.ACACIA_WOOD, BLOCKS.SAKURA_WOOD, BLOCKS.PALM_WOOD,
  BLOCKS.BASALT, BLOCKS.BRICKS, BLOCKS.STONE_BRICKS, BLOCKS.GLASS, BLOCKS.TERRACOTTA,
  BLOCKS.MOSS_BLOCK, BLOCKS.MUD, BLOCKS.SNOW, BLOCKS.ICE, BLOCKS.PRISMARINE,
  'stick', 'coal', 'charcoal', 'fallen_leaf', 'fire_shard', 'copper_ingot', 'iron_ingot',
  'gold_ingot', 'emerald', 'diamond', 'wool', 'string', 'bone', 'leather', 'amethyst',
  BLOCKS.TORCH, BLOCKS.FLOWER_POPPY, BLOCKS.FLOWER_DANDELION, BLOCKS.SLEEP_LEAVES_YELLOW,
  BLOCKS.SLEEP_LEAVES_ORANGE, BLOCKS.SLEEP_LEAVES_RED, BLOCKS.LILY_PAD, BLOCKS.KELP,
];

const RECIPE_TEMPLATES: TemplateDef[] = [
  { category: 'Lò nung & Đá', label: 'Lò Nung', outputId: BLOCKS.FURNACE, outputCount: 1, base: [{ id: BLOCKS.STONE, count: 6 }], catalysts: CATALYST_POOL },
  { category: 'Lò nung & Đá', label: 'Đuốc Sáng', outputId: BLOCKS.TORCH, outputCount: 4, base: [{ id: 'stick', count: 1 }], catalysts: ['coal', 'charcoal', 'fallen_leaf', 'fire_shard', BLOCKS.WOOD, BLOCKS.SLEEP_WOOD, BLOCKS.PLANKS, BLOCKS.SLEEP_PLANKS] },
  { category: 'Lò nung & Đá', label: 'Đá Phiến Sâu', outputId: BLOCKS.DEEPSLATE, outputCount: 4, base: [{ id: BLOCKS.STONE, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Lò nung & Đá', label: 'Hắc Diện Thạch Ép', outputId: BLOCKS.OBSIDIAN, outputCount: 1, base: [{ id: BLOCKS.BASALT, count: 4 }, { id: 'fire_shard', count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Giáp & Khiên', label: 'Khiên Đồng', outputId: 'copper_shield', outputCount: 1, base: [{ id: 'copper_ingot', count: 1 }, { id: BLOCKS.PLANKS, count: 4 }], catalysts: CATALYST_POOL },
  { category: 'Giáp & Khiên', label: 'Khiên Sắt', outputId: 'iron_shield', outputCount: 1, base: [{ id: 'iron_ingot', count: 1 }, { id: BLOCKS.PLANKS, count: 4 }], catalysts: CATALYST_POOL },
  { category: 'Giáp & Khiên', label: 'Giáp Ngực Đồng', outputId: 'copper_chestplate', outputCount: 1, base: [{ id: 'copper_ingot', count: 6 }], catalysts: CATALYST_POOL },
  { category: 'Giáp & Khiên', label: 'Giáp Ngực Sắt', outputId: 'iron_chestplate', outputCount: 1, base: [{ id: 'iron_ingot', count: 6 }], catalysts: CATALYST_POOL },
  { category: 'Giáp & Khiên', label: 'Giáp Ngực Kim Cương', outputId: 'diamond_chestplate', outputCount: 1, base: [{ id: 'diamond', count: 6 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Cúp Đồng', outputId: 'copper_pickaxe', outputCount: 1, base: [{ id: 'copper_ingot', count: 3 }, { id: 'stick', count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Cúp Sắt', outputId: 'iron_pickaxe', outputCount: 1, base: [{ id: 'iron_ingot', count: 3 }, { id: 'stick', count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Cúp Kim Cương', outputId: 'diamond_pickaxe', outputCount: 1, base: [{ id: 'diamond', count: 3 }, { id: 'stick', count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Kiếm Sắt', outputId: 'sword', outputCount: 1, base: [{ id: 'iron_ingot', count: 2 }, { id: 'stick', count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Kiếm Kim Cương', outputId: 'diamond_sword', outputCount: 1, base: [{ id: 'diamond', count: 2 }, { id: 'stick', count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Công cụ & Vũ khí', label: 'Cung Tên', outputId: 'bow', outputCount: 1, base: [{ id: 'stick', count: 3 }, { id: 'string', count: 3 }], catalysts: CATALYST_POOL },
  { category: 'Rừng Ngủ Thu', label: 'Ván Gỗ Ngủ Thu', outputId: BLOCKS.SLEEP_PLANKS, outputCount: 4, base: [{ id: BLOCKS.SLEEP_WOOD, count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Gỗ & Nội thất', label: 'Giường Ngủ', outputId: BLOCKS.BED, outputCount: 1, base: [{ id: 'wool', count: 3 }, { id: BLOCKS.PLANKS, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Gỗ & Nội thất', label: 'Kệ Sách', outputId: BLOCKS.BOOKSHELF, outputCount: 1, base: [{ id: BLOCKS.PLANKS, count: 4 }, { id: 'leather', count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Xây dựng & Gạch', label: 'Gạch Đá Lâu Đài', outputId: BLOCKS.STONE_BRICKS, outputCount: 4, base: [{ id: BLOCKS.STONE, count: 4 }], catalysts: CATALYST_POOL },
  { category: 'Xây dựng & Gạch', label: 'Gạch Đá Rêu', outputId: BLOCKS.MOSSY_STONE_BRICKS, outputCount: 4, base: [{ id: BLOCKS.STONE_BRICKS, count: 4 }], catalysts: CATALYST_POOL },
  { category: 'Xây dựng & Gạch', label: 'Đá Hải Lam', outputId: BLOCKS.PRISMARINE, outputCount: 4, base: [{ id: BLOCKS.STONE, count: 2 }, { id: BLOCKS.KELP, count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Xây dựng & Gạch', label: 'Kính Trong', outputId: BLOCKS.GLASS, outputCount: 2, base: [{ id: BLOCKS.SAND, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Quặng & Kim loại', label: 'Xô Sắt', outputId: 'bucket', outputCount: 1, base: [{ id: 'iron_ingot', count: 3 }], catalysts: CATALYST_POOL },
  { category: 'Quặng & Kim loại', label: 'Khối Thạch Anh', outputId: BLOCKS.QUARTZ_BLOCK, outputCount: 2, base: [{ id: 'amethyst', count: 1 }, { id: BLOCKS.POLISHED_DIORITE, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Trang trí & Đặc biệt', label: 'Thuốc Nổ TNT', outputId: BLOCKS.TNT, outputCount: 1, base: [{ id: 'gunpowder', count: 4 }, { id: BLOCKS.SAND, count: 4 }], catalysts: CATALYST_POOL },
  { category: 'Trang trí & Đặc biệt', label: 'Đèn Biển', outputId: BLOCKS.SEA_LANTERN, outputCount: 1, base: [{ id: BLOCKS.PRISMARINE, count: 2 }, { id: BLOCKS.GLOWSTONE, count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Trang trí & Đặc biệt', label: 'Đèn Lồng', outputId: BLOCKS.LANTERN, outputCount: 1, base: [{ id: 'iron_ingot', count: 1 }, { id: BLOCKS.TORCH, count: 1 }], catalysts: CATALYST_POOL },
  { category: 'Thiên nhiên & Lá', label: 'San Hô Hồng', outputId: BLOCKS.CORAL_PINK, outputCount: 2, base: [{ id: BLOCKS.SEAGRASS, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Thiên nhiên & Lá', label: 'San Hô Xanh', outputId: BLOCKS.CORAL_BLUE, outputCount: 2, base: [{ id: BLOCKS.KELP, count: 2 }], catalysts: CATALYST_POOL },
  { category: 'Thiên nhiên & Lá', label: 'Bó Lá Rụng', outputId: 'fallen_leaf', outputCount: 3, base: [{ id: BLOCKS.LEAVES, count: 1 }], catalysts: CATALYST_POOL },
];

export interface RichRecipe extends CraftingRecipe {
  name: string;
  category: Exclude<RecipeCategory, 'Tất cả'>;
  searchText: string;
}

function buildAllRecipes(): RichRecipe[] {
  const result: RichRecipe[] = [];

  // 1. Hand-crafted core recipes (Armor, Shields, Bed, TNT, Furnace, Tools)
  for (const r of CRAFTING_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const category = (r.category as Exclude<RecipeCategory, 'Tất cả'>) ?? 'Lò nung & Đá';
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    result.push({
      ...r,
      name: displayName,
      category,
      searchText: `${displayName} ${outName} ${category} ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 3. 50 Dedicated Amethyst ("Thạch Anh Tím") Recipes
  for (const r of AMETHYST_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    result.push({
      ...r,
      name: displayName,
      category: 'Thạch Anh Tím',
      searchText: `${displayName} ${outName} amethyst thạch anh tím ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 2. 50 Dedicated Forest Sleep ("Rừng Ngủ Thu") Recipes
  for (const r of FOREST_SLEEP_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    result.push({
      ...r,
      name: displayName,
      category: 'Rừng Ngủ Thu',
      searchText: `${displayName} ${outName} forest sleep rừng ngủ thu ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 3b. 500 Recipes using Amethyst as an ingredient
  for (const r of AMETHYST_500_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    result.push({
      ...r,
      name: displayName,
      category: 'Thạch Anh Tím',
      searchText: `${displayName} ${outName} amethyst thạch anh tím ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 3c. 500 Recipes for Iron, Copper & Gold (buckets, armor, tools, rails, lamps)
  for (const r of METAL_500_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    result.push({
      ...r,
      name: displayName,
      category: 'Quặng & Kim loại',
      searchText: `${displayName} ${outName} sắt đồng vàng iron copper gold ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 3c2. 500 Extra Recipes (Starfruit, Bell, Deep Dark Sculk, Walkable Stairs)
  for (const r of EXTRA_500_RECIPES) {
    const outName = ITEM_MAP.get(r.outputId)?.name ?? String(r.outputId);
    const displayName = r.name ?? outName;
    const ingNames = r.ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');
    const cat = (RECIPE_CATEGORIES as readonly string[]).includes(r.category ?? '')
      ? (r.category as Exclude<RecipeCategory, 'Tất cả'>)
      : 'Bóng Tối & Tinh Quang';
    result.push({
      ...r,
      name: displayName,
      category: cat,
      searchText: `${displayName} ${outName} ${cat} ${ingNames} ${r.id}`.toLowerCase(),
    });
  }

  // 3d. Procedural catalog reaching 5,050+ unique valid recipes
  const targetTotal = Math.max(5050, result.length);
  let seq = 0;
  for (let pIdx = 0; result.length < targetTotal; pIdx++) {
    const prefix = STYLE_PREFIXES[pIdx % STYLE_PREFIXES.length];
    const tierTag = TIER_TAGS[Math.floor(pIdx / STYLE_PREFIXES.length) % TIER_TAGS.length];

    for (let tIdx = 0; tIdx < RECIPE_TEMPLATES.length && result.length < targetTotal; tIdx++) {
      const tpl = RECIPE_TEMPLATES[tIdx];
      const catItem = tpl.catalysts[(pIdx * 7 + tIdx * 3) % tpl.catalysts.length];
      const catCount = 1 + ((pIdx + tIdx) % 3);

      const ingMap = new Map<string, { id: ItemId; count: number }>();
      for (const b of tpl.base) {
        const k = String(b.id);
        const existing = ingMap.get(k);
        if (existing) existing.count += b.count;
        else ingMap.set(k, { id: b.id, count: b.count });
      }
      const ck = String(catItem);
      const existingCat = ingMap.get(ck);
      if (existingCat) existingCat.count += catCount;
      else ingMap.set(ck, { id: catItem, count: catCount });

      const catName = ITEM_MAP.get(catItem)?.name ?? ck;
      const outName = ITEM_MAP.get(tpl.outputId)?.name ?? String(tpl.outputId);
      const displayName = `${tpl.label} ${prefix} (${catName}) ${tierTag}`;
      const id = `r5k_${seq++}`;
      const ingredients = Array.from(ingMap.values());
      const ingNames = ingredients.map((i) => ITEM_MAP.get(i.id)?.name ?? String(i.id)).join(' ');

      result.push({
        id,
        name: displayName,
        category: tpl.category,
        outputId: tpl.outputId,
        outputCount: tpl.outputCount,
        ingredients,
        searchText: `${displayName} ${outName} ${tpl.category} ${ingNames}`.toLowerCase(),
      });
    }
  }

  return result;
}

export const ALL_RECIPES: RichRecipe[] = buildAllRecipes();
export const RECIPE_BY_ID = new Map<string, RichRecipe>(ALL_RECIPES.map((r) => [r.id, r]));
export const FOREST_SLEEP_RECIPE_COUNT = FOREST_SLEEP_RECIPES.length;
export const AMETHYST_DEDICATED_RECIPE_COUNT = AMETHYST_RECIPES.length;
export const AMETHYST_500_RECIPE_COUNT = AMETHYST_500_RECIPES.length;
export const METAL_500_RECIPE_COUNT = METAL_500_RECIPES.length;
export const EXTRA_500_RECIPE_COUNT = EXTRA_500_RECIPES.length;
export const TOTAL_RECIPE_COUNT = ALL_RECIPES.length;

export interface RecipeSuggestionResult {
  readyNow: RichRecipe[];
  almostReady: { recipe: RichRecipe; missingCount: number; missingLabel: string }[];
}

const SUGGESTION_SCAN_LIMIT = 450;

/**
 * Smart recipe suggestions based on current inventory:
 * - readyNow: recipes craftable immediately (up to `maxReady`)
 * - almostReady: recipes where player already owns at least 1 ingredient and lacks <= 2 item types
 */
export function getSuggestedRecipes(
  inventory: Record<string, number>,
  maxReady = 6,
  maxAlmost = 6
): RecipeSuggestionResult {
  const readyNow: RichRecipe[] = [];
  const almostCandidates: { recipe: RichRecipe; missingCount: number; ratio: number; missingLabel: string }[] = [];
  const seenOutputs = new Set<string>();

  const hasAnyItem = Object.values(inventory).some((c) => (c ?? 0) > 0);
  if (!hasAnyItem) {
    // Starter suggestions for an empty bag: wood planks, sticks, crafting table, pickaxe, torch, amethyst block
    const starterIds = ['planks', 'sticks', 'crafting_table', 'wood_pickaxe', 'torch', 'amy_01_block'];
    for (const id of starterIds) {
      const found = RECIPE_BY_ID.get(id);
      if (found) {
        almostCandidates.push({
          recipe: found,
          missingCount: found.ingredients.reduce((s, ing) => s + ing.count, 0),
          ratio: 0,
          missingLabel: found.ingredients.map((i) => `${ITEM_MAP.get(i.id)?.name ?? i.id} ×${i.count}`).join(', '),
        });
      }
    }
    return {
      readyNow: [],
      almostReady: almostCandidates.slice(0, maxAlmost).map(({ recipe, missingCount, missingLabel }) => ({
        recipe,
        missingCount,
        missingLabel,
      })),
    };
  }

  const scanLen = Math.min(ALL_RECIPES.length, SUGGESTION_SCAN_LIMIT);
  for (let i = 0; i < scanLen; i++) {
    const r = ALL_RECIPES[i];
    const outKey = String(r.outputId);
    if (seenOutputs.has(outKey)) continue;

    if (canCraftRecipe(inventory, r)) {
      if (readyNow.length < maxReady) {
        readyNow.push(r);
        seenOutputs.add(outKey);
      }
      continue;
    }

    if (almostCandidates.length >= maxAlmost * 5) continue;
    let totalNeed = 0;
    let totalHave = 0;
    let missingKinds = 0;
    let missingTotal = 0;
    let firstMissing = '';
    for (const ing of r.ingredients) {
      const have = getItemCount(inventory, ing.id);
      totalNeed += ing.count;
      totalHave += Math.min(have, ing.count);
      if (have < ing.count) {
        missingKinds++;
        const diff = ing.count - have;
        missingTotal += diff;
        if (!firstMissing) {
          const nm = ITEM_MAP.get(ing.id)?.name ?? String(ing.id);
          firstMissing = `${nm} ×${diff}`;
        }
      }
    }
    if (totalHave > 0 && missingKinds <= 2) {
      almostCandidates.push({
        recipe: r,
        missingCount: missingTotal,
        ratio: totalHave / Math.max(1, totalNeed),
        missingLabel: missingKinds === 1 ? `Thiếu ${firstMissing}` : `Thiếu ${firstMissing}...`,
      });
      seenOutputs.add(outKey);
    }
  }

  almostCandidates.sort((a, b) => b.ratio - a.ratio || a.missingCount - b.missingCount);
  return {
    readyNow,
    almostReady: almostCandidates.slice(0, maxAlmost).map(({ recipe, missingCount, missingLabel }) => ({
      recipe,
      missingCount,
      missingLabel,
    })),
  };
}
