import { AMETHYST_BLOCK_IDS, AMETHYST_EXTRA_ITEMS } from './amethystExpansion';
import { DEEP_DARK_BLOCK_IDS, DEEP_DARK_ITEMS } from './deepDarkExpansion';
import type { CraftingRecipe, ItemDef, ItemId, TradeOffer } from './types';

export type VillagerProfession = 'farmer' | 'blacksmith' | 'librarian' | 'butcher' | 'architect';

export interface VillagerProfessionDef {
  id: VillagerProfession;
  name: string;
  roleDesc: string;
  robeHex: number;
  apronHex: number;
  hatHex: number;
  trimHex: number;
  trades: TradeOffer[];
}

export const EXTRA_BLOCK_IDS = {
  // 14 New Wool Carpets (Red uses existing 248 -> 15 total colors!)
  CARPET_WHITE: 256,
  CARPET_ORANGE: 257,
  CARPET_MAGENTA: 258,
  CARPET_LIGHT_BLUE: 259,
  CARPET_YELLOW: 260,
  CARPET_LIME: 261,
  CARPET_PINK: 262,
  CARPET_GRAY: 263,
  CARPET_CYAN: 264,
  CARPET_PURPLE: 265,
  CARPET_BLUE: 266,
  CARPET_BROWN: 267,
  CARPET_GREEN: 268,
  CARPET_BLACK: 269,

  // New Biomes: Jungle & Spruce Forest
  SPRUCE_PLANKS: 270,
  SPRUCE_GRASS: 271,
  JUNGLE_WOOD: 272,
  JUNGLE_LEAVES: 273,
  JUNGLE_GRASS: 274,
  JUNGLE_PLANKS: 275,

  // New Architectural Block Shapes & Colors
  BRICK_SLAB: 276,
  MARBLE_SLAB: 277,
  SAKURA_SLAB: 278,
  SPRUCE_SLAB: 279,
  BRICK_STAIRS: 280,
  MARBLE_STAIRS: 281,
  SAKURA_STAIRS: 282,
  SPRUCE_STAIRS: 283,
  OAK_PILLAR: 284,
  STONE_PILLAR: 285,
  OAK_ARCH: 286,
  STONE_ARCH: 287,
  GLASS_PANE: 288,
  IRON_BARS: 289,
  FLOWER_POT: 290,
  WHITE_TERRACOTTA: 291,
  BLUE_TERRACOTTA: 292,
  YELLOW_TERRACOTTA: 293,

  // Amethyst Geode Blocks
  ...AMETHYST_BLOCK_IDS,

  // Deep Dark, Bell & 18 New Walkable Stairs (incl. Ice!)
  ...DEEP_DARK_BLOCK_IDS,
} as const;

export interface CarpetColorDef {
  id: number;
  key: string;
  name: string;
  hex: string;
  trimHex: string;
  dyeId: string;
  col: number;
  row: number;
}

export const ALL_CARPET_COLORS: readonly CarpetColorDef[] = [
  { id: EXTRA_BLOCK_IDS.CARPET_WHITE, key: 'white', name: 'Thảm Trắng Kem', hex: '#f4f1ea', trimHex: '#d6cfc0', dyeId: 'dye_white', col: 0, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_ORANGE, key: 'orange', name: 'Thảm Cam Ấm', hex: '#e87d2e', trimHex: '#b85616', dyeId: 'dye_orange', col: 1, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_MAGENTA, key: 'magenta', name: 'Thảm Hồng Tím', hex: '#c84cb8', trimHex: '#912985', dyeId: 'dye_magenta', col: 2, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_LIGHT_BLUE, key: 'light_blue', name: 'Thảm Xanh Da Trời', hex: '#59b5ea', trimHex: '#2f82b8', dyeId: 'dye_light_blue', col: 3, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_YELLOW, key: 'yellow', name: 'Thảm Vàng Nắng', hex: '#ecc83c', trimHex: '#ba9216', dyeId: 'dye_yellow', col: 4, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_LIME, key: 'lime', name: 'Thảm Xanh Chanh', hex: '#7bc93e', trimHex: '#4f911e', dyeId: 'dye_lime', col: 5, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_PINK, key: 'pink', name: 'Thảm Hồng Phấn', hex: '#f29bc0', trimHex: '#c9658e', dyeId: 'dye_pink', col: 6, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_GRAY, key: 'gray', name: 'Thảm Xám Tro', hex: '#6c737d', trimHex: '#464c54', dyeId: 'dye_gray', col: 7, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_CYAN, key: 'cyan', name: 'Thảm Xanh Ngọc', hex: '#2aa4a8', trimHex: '#187075', dyeId: 'dye_cyan', col: 8, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_PURPLE, key: 'purple', name: 'Thảm Tím Hoàng Gia', hex: '#7d46c4', trimHex: '#52268a', dyeId: 'dye_purple', col: 9, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_BLUE, key: 'blue', name: 'Thảm Xanh Biển', hex: '#3461c9', trimHex: '#1f3f8f', dyeId: 'dye_blue', col: 10, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_BROWN, key: 'brown', name: 'Thảm Nâu Gỗ', hex: '#8b5a34', trimHex: '#5d391e', dyeId: 'dye_brown', col: 11, row: 13 },
  { id: EXTRA_BLOCK_IDS.CARPET_GREEN, key: 'green', name: 'Thảm Xanh Rừng', hex: '#3f7d3a', trimHex: '#265222', dyeId: 'dye_green', col: 12, row: 13 },
  { id: 248, key: 'red', name: 'Thảm Nhung Đỏ', hex: '#a6262e', trimHex: '#e6b83c', dyeId: 'dye_red', col: 26, row: 11 },
  { id: EXTRA_BLOCK_IDS.CARPET_BLACK, key: 'black', name: 'Thảm Đen Nhung', hex: '#2c3038', trimHex: '#15181e', dyeId: 'dye_black', col: 13, row: 13 },
];

export const CARPET_ID_SET: ReadonlySet<number> = new Set(ALL_CARPET_COLORS.map((c) => c.id));

export function isCarpetBlock(blockId: number): boolean {
  return CARPET_ID_SET.has(blockId);
}

export const DYE_COLORS: readonly { id: string; name: string; hex: string; col: number; row: number }[] = [
  { id: 'dye_white', name: 'Thuốc Nhuộm Trắng', hex: '#f1f5f9', col: 16, row: 13 },
  { id: 'dye_orange', name: 'Thuốc Nhuộm Cam', hex: '#f97316', col: 17, row: 13 },
  { id: 'dye_magenta', name: 'Thuốc Nhuộm Hồng Tím', hex: '#d946ef', col: 18, row: 13 },
  { id: 'dye_light_blue', name: 'Thuốc Nhuộm Lam Nhạt', hex: '#38bdf8', col: 19, row: 13 },
  { id: 'dye_yellow', name: 'Thuốc Nhuộm Vàng', hex: '#facc15', col: 20, row: 13 },
  { id: 'dye_lime', name: 'Thuốc Nhuộm Xanh Chanh', hex: '#84cc16', col: 21, row: 13 },
  { id: 'dye_pink', name: 'Thuốc Nhuộm Hồng Phấn', hex: '#f472b6', col: 22, row: 13 },
  { id: 'dye_gray', name: 'Thuốc Nhuộm Xám', hex: '#64748b', col: 23, row: 13 },
  { id: 'dye_cyan', name: 'Thuốc Nhuộm Xanh Ngọc', hex: '#06b6d4', col: 24, row: 13 },
  { id: 'dye_purple', name: 'Thuốc Nhuộm Tím', hex: '#9333ea', col: 25, row: 13 },
  { id: 'dye_blue', name: 'Thuốc Nhuộm Xanh Dương', hex: '#2563eb', col: 26, row: 13 },
  { id: 'dye_brown', name: 'Thuốc Nhuộm Nâu', hex: '#92400e', col: 27, row: 13 },
  { id: 'dye_green', name: 'Thuốc Nhuộm Xanh Lá', hex: '#16a34a', col: 28, row: 13 },
  { id: 'dye_red', name: 'Thuốc Nhuộm Đỏ', hex: '#dc2626', col: 29, row: 13 },
  { id: 'dye_black', name: 'Thuốc Nhuộm Đen', hex: '#1e293b', col: 30, row: 13 },
];

export const EXTRA_ITEMS: ItemDef[] = [
  // 14 new carpets (Red already exists in types.ts)
  ...ALL_CARPET_COLORS.filter((c) => c.id !== 248).map((c) => ({
    id: c.id as ItemId,
    name: c.name,
    role: 'Thảm len mỏng lót sàn ấm áp & đẹp mắt',
    type: 'block' as const,
    sprite: [c.col, c.row] as [number, number],
  })),
  // 15 flower/mineral dyes
  ...DYE_COLORS.map((d) => ({
    id: d.id as ItemId,
    name: d.name,
    role: 'Nhuộm len tạo 15 màu thảm rực rỡ',
    type: 'item' as const,
    sprite: [d.col, d.row] as [number, number],
  })),
  // New biome blocks
  { id: EXTRA_BLOCK_IDS.SPRUCE_PLANKS, name: 'Ván Gỗ Vân Sam', role: 'Ván gỗ trầm ấm vùng rừng vân sam', type: 'block', sprite: [0, 14] },
  { id: EXTRA_BLOCK_IDS.SPRUCE_GRASS, name: 'Cỏ Rừng Vân Sam', role: 'Thảm cỏ xanh ngọc lạnh vùng vân sam', type: 'block', sprite: [1, 14] },
  { id: EXTRA_BLOCK_IDS.JUNGLE_WOOD, name: 'Gỗ Rừng Rậm', role: 'Gỗ nhiệt đới phủ rêu rừng rậm', type: 'block', sprite: [2, 14] },
  { id: EXTRA_BLOCK_IDS.JUNGLE_LEAVES, name: 'Lá Rừng Rậm', role: 'Tán lá xanh thẫm râm mát rừng rậm', type: 'block', sprite: [3, 14] },
  { id: EXTRA_BLOCK_IDS.JUNGLE_GRASS, name: 'Cỏ Rừng Rậm', role: 'Mặt đất xanh mát dưới tán rừng rậm', type: 'block', sprite: [4, 14] },
  { id: EXTRA_BLOCK_IDS.JUNGLE_PLANKS, name: 'Ván Rừng Rậm', role: 'Ván gỗ nhiệt đới nâu hồng ấm áp', type: 'block', sprite: [5, 14] },
  // New block shapes & colored masonry
  { id: EXTRA_BLOCK_IDS.BRICK_SLAB, name: 'Phiến Gạch Nung', role: 'Nửa khối gạch lát mái & hiên', type: 'block', sprite: [6, 14] },
  { id: EXTRA_BLOCK_IDS.MARBLE_SLAB, name: 'Phiến Cẩm Thạch', role: 'Bậc thềm cẩm thạch trắng mịn', type: 'block', sprite: [7, 14] },
  { id: EXTRA_BLOCK_IDS.SAKURA_SLAB, name: 'Phiến Anh Đào', role: 'Phiến gỗ hồng phấn thanh lịch', type: 'block', sprite: [8, 14] },
  { id: EXTRA_BLOCK_IDS.SPRUCE_SLAB, name: 'Phiến Vân Sam', role: 'Phiến gỗ vân sam ấm cúng', type: 'block', sprite: [9, 14] },
  { id: EXTRA_BLOCK_IDS.BRICK_STAIRS, name: 'Cầu Thang Gạch', role: 'Bậc thang gạch xoay hướng linh hoạt', type: 'block', sprite: [10, 14] },
  { id: EXTRA_BLOCK_IDS.MARBLE_STAIRS, name: 'Cầu Thang Cẩm Thạch', role: 'Bậc thang trắng sang trọng xoay hướng', type: 'block', sprite: [11, 14] },
  { id: EXTRA_BLOCK_IDS.SAKURA_STAIRS, name: 'Cầu Thang Anh Đào', role: 'Bậc thang hồng đào xoay hướng', type: 'block', sprite: [12, 14] },
  { id: EXTRA_BLOCK_IDS.SPRUCE_STAIRS, name: 'Cầu Thang Vân Sam', role: 'Bậc thang vân sam xoay hướng', type: 'block', sprite: [13, 14] },
  { id: EXTRA_BLOCK_IDS.OAK_PILLAR, name: 'Trụ Gỗ Chống Mái', role: 'Cột trụ mảnh dựng mái hiên & giàn leo', type: 'block', sprite: [14, 14] },
  { id: EXTRA_BLOCK_IDS.STONE_PILLAR, name: 'Trụ Đá Điêu Khắc', role: 'Trụ đá tròn cổ điển trang trí', type: 'block', sprite: [15, 14] },
  { id: EXTRA_BLOCK_IDS.OAK_ARCH, name: 'Vòm Cửa Gỗ', role: 'Khung vòm gỗ cầu kì cho cửa ra vào', type: 'block', sprite: [16, 14] },
  { id: EXTRA_BLOCK_IDS.STONE_ARCH, name: 'Vòm Cửa Đá', role: 'Khung vòm đá lâu đài & hành lang', type: 'block', sprite: [17, 14] },
  { id: EXTRA_BLOCK_IDS.GLASS_PANE, name: 'Kính Tấm Mỏng', role: 'Tấm kính mỏng hiện đại đón sáng', type: 'block', sprite: [18, 14] },
  { id: EXTRA_BLOCK_IDS.IRON_BARS, name: 'Song Sắt Bảo Vệ', role: 'Khung song sắt trang trí cửa & ban công', type: 'block', sprite: [19, 14] },
  { id: EXTRA_BLOCK_IDS.FLOWER_POT, name: 'Chậu Hoa Đất Nung', role: 'Chậu hoa trang trí bàn, hiên & cửa sổ', type: 'block', sprite: [20, 14] },
  { id: EXTRA_BLOCK_IDS.WHITE_TERRACOTTA, name: 'Đất Nung Trắng', role: 'Tường vữa kem ấm cho nhà đẹp', type: 'block', sprite: [21, 14] },
  { id: EXTRA_BLOCK_IDS.BLUE_TERRACOTTA, name: 'Đất Nung Xanh Lam', role: 'Gốm xanh nổi bật xây biệt thự', type: 'block', sprite: [22, 14] },
  { id: EXTRA_BLOCK_IDS.YELLOW_TERRACOTTA, name: 'Đất Nung Vàng', role: 'Gốm vàng nắng ấm áp vùng nhiệt đới', type: 'block', sprite: [23, 14] },
  { id: 'amethyst_shard' as ItemId, name: 'Mảnh Thạch Anh Tím', role: 'Mảnh tinh thể quý thu hoạch từ hang geode', type: 'item', sprite: [1, 15] },
  { id: 'amethyst_sword' as ItemId, name: 'Kiếm Tinh Thể Tím', role: 'Vũ khí tinh thể sắc bén phát sáng', type: 'item', sprite: [2, 15] },
  { id: 'amethyst_pickaxe' as ItemId, name: 'Cúp Tinh Thể Tím', role: 'Dụng cụ khai thác siêu tốc', type: 'item', sprite: [3, 15] },
  { id: 'amethyst_axe' as ItemId, name: 'Rìu Tinh Thể Tím', role: 'Rìu tinh thể tím chẻ gỗ cực nhanh', type: 'item', sprite: [4, 15] },
  { id: 'amethyst_shovel' as ItemId, name: 'Xẻng Tinh Thể Tím', role: 'Xẻng tinh thể tím đào đất siêu nhanh', type: 'item', sprite: [5, 15] },
  { id: 'amethyst_helmet' as ItemId, name: 'Mũ Tinh Thể Tím', role: 'Mũ giáp bảo vệ lấp lánh', type: 'item', sprite: [6, 15] },
  { id: 'amethyst_chestplate' as ItemId, name: 'Áo Giáp Tinh Thể', role: 'Giáp ngực tinh thể bền bỉ', type: 'item', sprite: [7, 15] },
  { id: 'amethyst_leggings' as ItemId, name: 'Quần Giáp Tinh Thể', role: 'Quần giáp tinh thể lấp lánh', type: 'item', sprite: [8, 15] },
  { id: 'amethyst_boots' as ItemId, name: 'Giày Tinh Thể Tím', role: 'Giày tinh thể nhẹ và bền', type: 'item', sprite: [9, 15] },
  { id: 'amethyst_shield' as ItemId, name: 'Khiên Tinh Thể Tím', role: 'Khiên phản chiếu ánh tím bảo vệ mạnh', type: 'item', sprite: [10, 15] },
  ...AMETHYST_EXTRA_ITEMS,
  ...DEEP_DARK_ITEMS,
];

export const EXTRA_RECIPES: CraftingRecipe[] = [
  // Flower/Material -> Dyes
  { id: 'dye_red_from_poppy', name: 'Thuốc Nhuộm Đỏ ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_red' as ItemId, outputCount: 2, ingredients: [{ id: 33, count: 1 }] },
  { id: 'dye_yellow_from_dandelion', name: 'Thuốc Nhuộm Vàng ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_yellow' as ItemId, outputCount: 2, ingredients: [{ id: 34, count: 1 }] },
  { id: 'dye_blue_from_bluebell', name: 'Thuốc Nhuộm Xanh Dương ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_blue' as ItemId, outputCount: 2, ingredients: [{ id: 35, count: 1 }] },
  { id: 'dye_pink_from_petal', name: 'Thuốc Nhuộm Hồng Phấn ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_pink' as ItemId, outputCount: 2, ingredients: [{ id: 156, count: 1 }] },
  { id: 'dye_white_from_bone', name: 'Thuốc Nhuộm Trắng ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_white' as ItemId, outputCount: 2, ingredients: [{ id: 'bone', count: 1 }] },
  { id: 'dye_black_from_coal', name: 'Thuốc Nhuộm Đen ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_black' as ItemId, outputCount: 2, ingredients: [{ id: 'coal', count: 1 }] },
  { id: 'dye_green_from_fern', name: 'Thuốc Nhuộm Xanh Lá ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_green' as ItemId, outputCount: 2, ingredients: [{ id: 32, count: 1 }] },
  { id: 'dye_orange_mix', name: 'Thuốc Nhuộm Cam ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_orange' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_red' as ItemId, count: 1 }, { id: 'dye_yellow' as ItemId, count: 1 }] },
  { id: 'dye_purple_mix', name: 'Thuốc Nhuộm Tím ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_purple' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_red' as ItemId, count: 1 }, { id: 'dye_blue' as ItemId, count: 1 }] },
  { id: 'dye_magenta_mix', name: 'Thuốc Nhuộm Hồng Tím ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_magenta' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_purple' as ItemId, count: 1 }, { id: 'dye_pink' as ItemId, count: 1 }] },
  { id: 'dye_light_blue_mix', name: 'Thuốc Nhuộm Lam Nhạt ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_light_blue' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_blue' as ItemId, count: 1 }, { id: 'dye_white' as ItemId, count: 1 }] },
  { id: 'dye_cyan_mix', name: 'Thuốc Nhuộm Xanh Ngọc ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_cyan' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_blue' as ItemId, count: 1 }, { id: 'dye_green' as ItemId, count: 1 }] },
  { id: 'dye_lime_mix', name: 'Thuốc Nhuộm Xanh Chanh ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_lime' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_green' as ItemId, count: 1 }, { id: 'dye_white' as ItemId, count: 1 }] },
  { id: 'dye_gray_mix', name: 'Thuốc Nhuộm Xám ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_gray' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_black' as ItemId, count: 1 }, { id: 'dye_white' as ItemId, count: 1 }] },
  { id: 'dye_brown_mix', name: 'Thuốc Nhuộm Nâu ×2', category: 'Trang trí & Đặc biệt', outputId: 'dye_brown' as ItemId, outputCount: 2, ingredients: [{ id: 'dye_orange' as ItemId, count: 1 }, { id: 'dye_black' as ItemId, count: 1 }] },

  // 15 Colored Carpets (2 wool + 1 dye -> 3 carpets!)
  ...ALL_CARPET_COLORS.map((c) => ({
    id: `carpet_${c.key}`,
    name: `${c.name} ×3`,
    category: 'Trang trí & Đặc biệt',
    outputId: c.id as ItemId,
    outputCount: 3,
    ingredients: [
      { id: 'wool' as ItemId, count: 2 },
      { id: c.dyeId as ItemId, count: 1 },
    ],
  })),

  // New biome planks
  { id: 'planks_spruce_forest', name: 'Ván Gỗ Vân Sam ×4', category: 'Gỗ & Nội thất', outputId: EXTRA_BLOCK_IDS.SPRUCE_PLANKS, outputCount: 4, ingredients: [{ id: 228, count: 1 }] },
  { id: 'planks_jungle', name: 'Ván Rừng Rậm ×4', category: 'Gỗ & Nội thất', outputId: EXTRA_BLOCK_IDS.JUNGLE_PLANKS, outputCount: 4, ingredients: [{ id: EXTRA_BLOCK_IDS.JUNGLE_WOOD, count: 1 }] },

  // New architectural shapes
  { id: 'slab_brick', name: 'Phiến Gạch Nung ×6', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.BRICK_SLAB, outputCount: 6, ingredients: [{ id: 50, count: 3 }] },
  { id: 'slab_marble', name: 'Phiến Cẩm Thạch ×6', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.MARBLE_SLAB, outputCount: 6, ingredients: [{ id: 242, count: 3 }] },
  { id: 'slab_sakura', name: 'Phiến Anh Đào ×6', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.SAKURA_SLAB, outputCount: 6, ingredients: [{ id: 153, count: 3 }] },
  { id: 'slab_spruce', name: 'Phiến Vân Sam ×6', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.SPRUCE_SLAB, outputCount: 6, ingredients: [{ id: EXTRA_BLOCK_IDS.SPRUCE_PLANKS, count: 3 }] },
  { id: 'stairs_brick', name: 'Cầu Thang Gạch ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.BRICK_STAIRS, outputCount: 4, ingredients: [{ id: 50, count: 4 }] },
  { id: 'stairs_marble', name: 'Cầu Thang Cẩm Thạch ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.MARBLE_STAIRS, outputCount: 4, ingredients: [{ id: 242, count: 4 }] },
  { id: 'stairs_sakura', name: 'Cầu Thang Anh Đào ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.SAKURA_STAIRS, outputCount: 4, ingredients: [{ id: 153, count: 4 }] },
  { id: 'stairs_spruce', name: 'Cầu Thang Vân Sam ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.SPRUCE_STAIRS, outputCount: 4, ingredients: [{ id: EXTRA_BLOCK_IDS.SPRUCE_PLANKS, count: 4 }] },
  { id: 'pillar_oak', name: 'Trụ Gỗ Chống Mái ×4', category: 'Gỗ & Nội thất', outputId: EXTRA_BLOCK_IDS.OAK_PILLAR, outputCount: 4, ingredients: [{ id: 4, count: 2 }] },
  { id: 'pillar_stone', name: 'Trụ Đá Điêu Khắc ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.STONE_PILLAR, outputCount: 4, ingredients: [{ id: 3, count: 3 }] },
  { id: 'arch_oak', name: 'Vòm Cửa Gỗ ×2', category: 'Gỗ & Nội thất', outputId: EXTRA_BLOCK_IDS.OAK_ARCH, outputCount: 2, ingredients: [{ id: 26, count: 5 }] },
  { id: 'arch_stone', name: 'Vòm Cửa Đá ×2', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.STONE_ARCH, outputCount: 2, ingredients: [{ id: 90, count: 5 }] },
  { id: 'glass_pane', name: 'Kính Tấm Mỏng ×8', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.GLASS_PANE, outputCount: 8, ingredients: [{ id: 48, count: 4 }] },
  { id: 'iron_bars', name: 'Song Sắt Bảo Vệ ×8', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.IRON_BARS, outputCount: 8, ingredients: [{ id: 'iron_ingot', count: 3 }] },
  { id: 'flower_pot', name: 'Chậu Hoa Đất Nung ×2', category: 'Trang trí & Đặc biệt', outputId: EXTRA_BLOCK_IDS.FLOWER_POT, outputCount: 2, ingredients: [{ id: 98, count: 2 }, { id: 33, count: 1 }] },
  { id: 'terra_white', name: 'Đất Nung Trắng ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.WHITE_TERRACOTTA, outputCount: 4, ingredients: [{ id: 98, count: 4 }, { id: 'dye_white' as ItemId, count: 1 }] },
  { id: 'terra_blue', name: 'Đất Nung Xanh Lam ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.BLUE_TERRACOTTA, outputCount: 4, ingredients: [{ id: 98, count: 4 }, { id: 'dye_blue' as ItemId, count: 1 }] },
  { id: 'terra_yellow', name: 'Đất Nung Vàng ×4', category: 'Xây dựng & Gạch', outputId: EXTRA_BLOCK_IDS.YELLOW_TERRACOTTA, outputCount: 4, ingredients: [{ id: 98, count: 4 }, { id: 'dye_yellow' as ItemId, count: 1 }] },
];

export const VILLAGER_PROFESSION_DEFS: Record<VillagerProfession, VillagerProfessionDef> = {
  farmer: {
    id: 'farmer',
    name: 'Nông Dân',
    roleDesc: 'Thu mua nông sản & bán phân bón, cuốc, giống quý',
    robeHex: 0x5c7f3b,
    apronHex: 0xc29b59,
    hatHex: 0xdcb963,
    trimHex: 0x3b5924,
    trades: [
      { id: 'farmer_wheat_em', costId: 'wheat', costCount: 6, rewardId: 'emerald', rewardCount: 1 },
      { id: 'farmer_pumpkin_em', costId: 108, costCount: 3, rewardId: 'emerald', rewardCount: 1 },
      { id: 'farmer_wool_em', costId: 'wool', costCount: 6, rewardId: 'emerald', rewardCount: 1 },
      { id: 'farmer_em_bread', costId: 'emerald', costCount: 1, rewardId: 'bread', rewardCount: 4 },
      { id: 'farmer_em_seeds', costId: 'emerald', costCount: 1, rewardId: 'wheat_seeds', rewardCount: 10 },
      { id: 'farmer_em_bone', costId: 'emerald', costCount: 1, rewardId: 'bone', rewardCount: 6 },
      { id: 'farmer_em_hoe', costId: 'emerald', costCount: 2, rewardId: 'iron_hoe', rewardCount: 1 },
      { id: 'farmer_em_hay', costId: 'emerald', costCount: 1, rewardId: 107, rewardCount: 4 },
      { id: 'farmer_em_starfruit', costId: 'emerald', costCount: 4, rewardId: 'starfruit', rewardCount: 1 },
    ],
  },
  blacksmith: {
    id: 'blacksmith',
    name: 'Thợ Rèn',
    roleDesc: 'Trao đổi kim loại, vũ khí & giáp sắt đồng',
    robeHex: 0x3b3d42,
    apronHex: 0x6b442a,
    hatHex: 0x5a5f69,
    trimHex: 0x9ca3af,
    trades: [
      { id: 'smith_coal_em', costId: 'coal', costCount: 8, rewardId: 'emerald', rewardCount: 1 },
      { id: 'smith_copper_em', costId: 'copper_ingot', costCount: 5, rewardId: 'emerald', rewardCount: 1 },
      { id: 'smith_iron_em', costId: 'iron_ingot', costCount: 4, rewardId: 'emerald', rewardCount: 2 },
      { id: 'smith_em_sword', costId: 'emerald', costCount: 3, rewardId: 'sword', rewardCount: 1 },
      { id: 'smith_em_pick', costId: 'emerald', costCount: 3, rewardId: 'iron_pickaxe', rewardCount: 1 },
      { id: 'smith_em_axe', costId: 'emerald', costCount: 3, rewardId: 'iron_axe', rewardCount: 1 },
      { id: 'smith_em_shield', costId: 'emerald', costCount: 4, rewardId: 'iron_shield', rewardCount: 1 },
      { id: 'smith_em_chest', costId: 'emerald', costCount: 6, rewardId: 'iron_chestplate', rewardCount: 1 },
    ],
  },
  librarian: {
    id: 'librarian',
    name: 'Thủ Thư',
    roleDesc: 'Chuyên sách, kính, thạch anh, đèn & bàn phù phép',
    robeHex: 0xeee8d5,
    apronHex: 0x2f5e8c,
    hatHex: 0xa6262e,
    trimHex: 0xe6b83c,
    trades: [
      { id: 'lib_wood_em', costId: 28, costCount: 8, rewardId: 'emerald', rewardCount: 1 },
      { id: 'lib_lapis_em', costId: 'lapis', costCount: 5, rewardId: 'emerald', rewardCount: 2 },
      { id: 'lib_amethyst_em', costId: 'amethyst_shard', costCount: 4, rewardId: 'emerald', rewardCount: 2 },
      { id: 'lib_em_bookshelf', costId: 'emerald', costCount: 2, rewardId: 105, rewardCount: 2 },
      { id: 'lib_em_glass', costId: 'emerald', costCount: 1, rewardId: 48, rewardCount: 12 },
      { id: 'lib_em_lantern', costId: 'emerald', costCount: 2, rewardId: 106, rewardCount: 3 },
      { id: 'lib_em_silver_lantern', costId: 'emerald', costCount: 3, rewardId: 229, rewardCount: 2 },
      { id: 'lib_em_enchant', costId: 'emerald', costCount: 9, rewardId: 220, rewardCount: 1 },
    ],
  },
  butcher: {
    id: 'butcher',
    name: 'Bán Thịt',
    roleDesc: 'Thu mua thịt sống, da bò & bán đồ nướng, đồ cho thú cưng',
    robeHex: 0x8f2d34,
    apronHex: 0xf1ece4,
    hatHex: 0xe5e0d5,
    trimHex: 0x5c181d,
    trades: [
      { id: 'butcher_meat_em', costId: 'cooked_meat', costCount: 3, rewardId: 'emerald', rewardCount: 1 },
      { id: 'butcher_raw_beef_em', costId: 'raw_beef', costCount: 5, rewardId: 'emerald', rewardCount: 1 },
      { id: 'butcher_leather_em', costId: 'leather', costCount: 5, rewardId: 'emerald', rewardCount: 1 },
      { id: 'butcher_em_beef', costId: 'emerald', costCount: 1, rewardId: 'cooked_beef', rewardCount: 3 },
      { id: 'butcher_em_pork', costId: 'emerald', costCount: 1, rewardId: 'cooked_pork', rewardCount: 3 },
      { id: 'butcher_em_chicken', costId: 'emerald', costCount: 1, rewardId: 'cooked_chicken', rewardCount: 4 },
      { id: 'butcher_em_bone', costId: 'emerald', costCount: 1, rewardId: 'bone', rewardCount: 5 },
      { id: 'butcher_em_honey', costId: 'emerald', costCount: 2, rewardId: 'honeycomb', rewardCount: 2 },
    ],
  },
  architect: {
    id: 'architect',
    name: 'Kiến Trúc Sư',
    roleDesc: 'Bán thảm len màu, cột, vòm, ngói & đá xây nhà',
    robeHex: 0x1d5f78,
    apronHex: 0xd9a84e,
    hatHex: 0x264653,
    trimHex: 0xf4c95d,
    trades: [
      { id: 'arch_stone_em', costId: 3, costCount: 16, rewardId: 'emerald', rewardCount: 1 },
      { id: 'arch_wood_em', costId: 4, costCount: 10, rewardId: 'emerald', rewardCount: 1 },
      { id: 'arch_em_marble', costId: 'emerald', costCount: 2, rewardId: 242, rewardCount: 8 },
      { id: 'arch_em_roof', costId: 'emerald', costCount: 2, rewardId: 245, rewardCount: 10 },
      { id: 'arch_em_pillar', costId: 'emerald', costCount: 2, rewardId: EXTRA_BLOCK_IDS.STONE_PILLAR, rewardCount: 6 },
      { id: 'arch_em_pane', costId: 'emerald', costCount: 1, rewardId: EXTRA_BLOCK_IDS.GLASS_PANE, rewardCount: 12 },
      { id: 'arch_em_carpet_pink', costId: 'emerald', costCount: 1, rewardId: EXTRA_BLOCK_IDS.CARPET_PINK, rewardCount: 6 },
      { id: 'arch_em_carpet_blue', costId: 'emerald', costCount: 1, rewardId: EXTRA_BLOCK_IDS.CARPET_BLUE, rewardCount: 6 },
      { id: 'arch_em_arch', costId: 'emerald', costCount: 2, rewardId: EXTRA_BLOCK_IDS.STONE_ARCH, rewardCount: 4 },
      { id: 'arch_em_lamp', costId: 'emerald', costCount: 2, rewardId: 249, rewardCount: 2 },
    ],
  },
};

export const VILLAGER_PROFESSION_LIST: readonly VillagerProfession[] = [
  'farmer',
  'blacksmith',
  'librarian',
  'butcher',
  'architect',
];

export const ALL_PROFESSION_TRADES: TradeOffer[] = VILLAGER_PROFESSION_LIST.flatMap(
  (p) => VILLAGER_PROFESSION_DEFS[p].trades
);

export function getProfessionFromSeed(seed: number): VillagerProfession {
  const idx = Math.abs(Math.floor(seed)) % VILLAGER_PROFESSION_LIST.length;
  return VILLAGER_PROFESSION_LIST[idx];
}
