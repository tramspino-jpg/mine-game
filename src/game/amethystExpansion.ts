import type { CraftingRecipe, ItemDef, ItemId } from './types';

export const AMETHYST_BLOCK_IDS = {
  AMETHYST_BLOCK: 73,
  AMETHYST_CLUSTER: 165,
  BUDDING_AMETHYST: 302,
  AMETHYST_BRICKS: 303,
  AMETHYST_PILLAR: 304,
  AMETHYST_LAMP: 305,
  AMETHYST_LANTERN: 306,
  AMETHYST_GLASS: 307,
  AMETHYST_STAIRS: 308,
  AMETHYST_SLAB: 309,
  AMETHYST_WALL: 310,
  AMETHYST_TABLE: 311,
  AMETHYST_CHAIR: 312,
  AMETHYST_PEDESTAL: 313,
  AMETHYST_CHANDELIER: 314,
} as const;

export const AMETHYST_ITEMS = {
  AMETHYST_SHARD: 'amethyst_shard',
  AMETHYST_SWORD: 'amethyst_sword',
  AMETHYST_PICKAXE: 'amethyst_pickaxe',
  AMETHYST_AXE: 'amethyst_axe',
  AMETHYST_SHOVEL: 'amethyst_shovel',
  AMETHYST_HELMET: 'amethyst_helmet',
  AMETHYST_CHESTPLATE: 'amethyst_chestplate',
  AMETHYST_LEGGINGS: 'amethyst_leggings',
  AMETHYST_BOOTS: 'amethyst_boots',
  AMETHYST_SHIELD: 'amethyst_shield',
} as const;

/** Item definitions for all 13 new Amethyst structural/decorative blocks (row 15 cols 11..23). */
export const AMETHYST_EXTRA_ITEMS: ItemDef[] = [
  { id: AMETHYST_BLOCK_IDS.BUDDING_AMETHYST, name: 'Mầm Thạch Anh Tím', role: 'Khối geode sinh tinh thể tím lấp lánh', type: 'block', sprite: [11, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_BRICKS, name: 'Gạch Thạch Anh Tím', role: 'Gạch tinh thể tím chạm khắc sang trọng', type: 'block', sprite: [12, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_PILLAR, name: 'Cột Tinh Thể Tím', role: 'Trụ đá tinh thể ánh tím cổ điển', type: 'block', sprite: [13, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_LAMP, name: 'Đèn Tinh Thể Tím', role: 'Đèn phát ánh sáng tím dịu trong hang sâu', type: 'block', sprite: [14, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_LANTERN, name: 'Đèn Lồng Tím Sáng', role: 'Đèn lồng khung sắt pha lê tím lung linh', type: 'block', sprite: [15, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_GLASS, name: 'Kính Tinh Thể Tím', role: 'Kính mờ ánh tím trong suốt bắt sáng', type: 'block', sprite: [16, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_STAIRS, name: 'Cầu Thang Tinh Thể', role: 'Bậc thang thạch anh tím xây lâu đài', type: 'block', sprite: [17, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_SLAB, name: 'Bậc Thạch Anh Tím', role: 'Nửa khối tinh thể tím lát sàn & mái', type: 'block', sprite: [18, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_WALL, name: 'Tường Rào Thạch Anh', role: 'Tường rào tím trang trí sân vườn', type: 'block', sprite: [19, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_TABLE, name: 'Bàn Thạch Anh Tím', role: 'Bàn tinh thể tím quý tộc', type: 'block', sprite: [20, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_CHAIR, name: 'Ghế Thạch Anh Tím', role: 'Ghế ngồi ánh tím tinh xảo', type: 'block', sprite: [21, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_PEDESTAL, name: 'Bệ Đứng Tinh Thể', role: 'Bệ trưng bày cụm tinh thể lấp lánh', type: 'block', sprite: [22, 15] },
  { id: AMETHYST_BLOCK_IDS.AMETHYST_CHANDELIER, name: 'Đèn Chùm Tinh Thể', role: 'Đèn chùm treo phát sáng rực rỡ', type: 'block', sprite: [23, 15] },
];

const EXTRA_27_DEDICATED_SPECS: { label: string; out: ItemId; count: number; extra: ItemId; extraCount: number; shards: number }[] = [
  { label: 'Mầm Thạch Anh Ép', out: AMETHYST_BLOCK_IDS.BUDDING_AMETHYST, count: 1, extra: 73, extraCount: 2, shards: 4 },
  { label: 'Khối Tinh Thể Đánh Bóng', out: 73, count: 2, extra: 48, extraCount: 1, shards: 3 },
  { label: 'Gạch Tinh Thể Viền Bạc', out: AMETHYST_BLOCK_IDS.AMETHYST_BRICKS, count: 4, extra: 'iron_ingot', extraCount: 1, shards: 2 },
  { label: 'Gạch Tinh Thể Cổ Điển', out: AMETHYST_BLOCK_IDS.AMETHYST_BRICKS, count: 6, extra: 90, extraCount: 2, shards: 3 },
  { label: 'Cột Tinh Thể Hoàng Gia', out: AMETHYST_BLOCK_IDS.AMETHYST_PILLAR, count: 4, extra: 242, extraCount: 2, shards: 2 },
  { label: 'Cột Tinh Thể Gắn Đồng', out: AMETHYST_BLOCK_IDS.AMETHYST_PILLAR, count: 3, extra: 'copper_ingot', extraCount: 2, shards: 2 },
  { label: 'Đèn Tinh Thể Nâng Cao', out: AMETHYST_BLOCK_IDS.AMETHYST_LAMP, count: 2, extra: 30, extraCount: 2, shards: 2 },
  { label: 'Đèn Tinh Thể Ánh Sao', out: AMETHYST_BLOCK_IDS.AMETHYST_LAMP, count: 2, extra: 104, extraCount: 1, shards: 3 },
  { label: 'Đèn Lồng Tím Treo Mái', out: AMETHYST_BLOCK_IDS.AMETHYST_LANTERN, count: 2, extra: 'copper_ingot', extraCount: 1, shards: 2 },
  { label: 'Đèn Lồng Tím Hàng Đêm', out: AMETHYST_BLOCK_IDS.AMETHYST_LANTERN, count: 2, extra: 'gold_ingot', extraCount: 1, shards: 2 },
  { label: 'Kính Tím Pha Lê Trong', out: AMETHYST_BLOCK_IDS.AMETHYST_GLASS, count: 6, extra: 48, extraCount: 4, shards: 2 },
  { label: 'Kính Tím Chắn Sáng', out: AMETHYST_BLOCK_IDS.AMETHYST_GLASS, count: 8, extra: 48, extraCount: 6, shards: 3 },
  { label: 'Cầu Thang Tím Nhỏ', out: AMETHYST_BLOCK_IDS.AMETHYST_STAIRS, count: 6, extra: 73, extraCount: 4, shards: 2 },
  { label: 'Cầu Thang Tím Gạch Đá', out: AMETHYST_BLOCK_IDS.AMETHYST_STAIRS, count: 4, extra: 3, extraCount: 3, shards: 2 },
  { label: 'Phiến Tím Lát Hiên', out: AMETHYST_BLOCK_IDS.AMETHYST_SLAB, count: 8, extra: 73, extraCount: 3, shards: 1 },
  { label: 'Phiến Tím Phủ Sương', out: AMETHYST_BLOCK_IDS.AMETHYST_SLAB, count: 6, extra: 48, extraCount: 2, shards: 1 },
  { label: 'Tường Rào Tím Đôi', out: AMETHYST_BLOCK_IDS.AMETHYST_WALL, count: 8, extra: 3, extraCount: 4, shards: 2 },
  { label: 'Tường Rào Tím Bền Chắc', out: AMETHYST_BLOCK_IDS.AMETHYST_WALL, count: 6, extra: 90, extraCount: 3, shards: 2 },
  { label: 'Bàn Tím Khung Gỗ Sồi', out: AMETHYST_BLOCK_IDS.AMETHYST_TABLE, count: 2, extra: 26, extraCount: 4, shards: 2 },
  { label: 'Bàn Tím Khung Sắt', out: AMETHYST_BLOCK_IDS.AMETHYST_TABLE, count: 1, extra: 'iron_ingot', extraCount: 2, shards: 3 },
  { label: 'Ghế Tím Đệm Len', out: AMETHYST_BLOCK_IDS.AMETHYST_CHAIR, count: 2, extra: 'wool', extraCount: 1, shards: 2 },
  { label: 'Ghế Tím Tay Vịn Gỗ', out: AMETHYST_BLOCK_IDS.AMETHYST_CHAIR, count: 3, extra: 26, extraCount: 2, shards: 2 },
  { label: 'Bệ Tinh Thể Trang Trí', out: AMETHYST_BLOCK_IDS.AMETHYST_PEDESTAL, count: 2, extra: 242, extraCount: 2, shards: 3 },
  { label: 'Bệ Tinh Thể Ánh Trăng', out: AMETHYST_BLOCK_IDS.AMETHYST_PEDESTAL, count: 1, extra: 104, extraCount: 1, shards: 4 },
  { label: 'Đèn Chùm Tím Nhỏ', out: AMETHYST_BLOCK_IDS.AMETHYST_CHANDELIER, count: 2, extra: 30, extraCount: 2, shards: 3 },
  { label: 'Đèn Chùm Tím Vàng', out: AMETHYST_BLOCK_IDS.AMETHYST_CHANDELIER, count: 1, extra: 'gold_ingot', extraCount: 2, shards: 4 },
  { label: 'Khối Tinh Thể Cộng Hưởng', out: 73, count: 3, extra: 'amethyst', extraCount: 2, shards: 3 },
];

/** Exactly 50 dedicated, unique Amethyst recipes in category 'Thạch Anh Tím'. */
export const AMETHYST_RECIPES: CraftingRecipe[] = [
  { id: 'amy_01_block', name: 'Khối Thạch Anh Tím', category: 'Thạch Anh Tím', outputId: 73, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 4 }] },
  { id: 'amy_02_shards', name: 'Mảnh Thạch Anh Tím ×4', category: 'Thạch Anh Tím', outputId: 'amethyst_shard' as ItemId, outputCount: 4, ingredients: [{ id: 73 as ItemId, count: 1 }] },
  { id: 'amy_03_bricks', name: 'Gạch Thạch Anh Tím ×4', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_BRICKS, outputCount: 4, ingredients: [{ id: 3 as ItemId, count: 2 }, { id: 73 as ItemId, count: 2 }] },
  { id: 'amy_04_pillar', name: 'Cột Tinh Thể Tím ×2', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_PILLAR, outputCount: 2, ingredients: [{ id: 73 as ItemId, count: 2 }] },
  { id: 'amy_05_lamp', name: 'Đèn Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_LAMP, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 2 }, { id: 104 as ItemId, count: 1 }] },
  { id: 'amy_06_lantern', name: 'Đèn Lồng Tím Sáng', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_LANTERN, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 2 }, { id: 'iron_ingot' as ItemId, count: 2 }, { id: 30 as ItemId, count: 1 }] },
  { id: 'amy_07_glass', name: 'Kính Tinh Thể Tím ×4', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_GLASS, outputCount: 4, ingredients: [{ id: 48 as ItemId, count: 2 }, { id: 'amethyst_shard' as ItemId, count: 2 }] },
  { id: 'amy_08_stairs', name: 'Cầu Thang Tinh Thể ×4', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_STAIRS, outputCount: 4, ingredients: [{ id: 73 as ItemId, count: 6 }] },
  { id: 'amy_09_slab', name: 'Bậc Thạch Anh Tím ×6', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_SLAB, outputCount: 6, ingredients: [{ id: 73 as ItemId, count: 3 }] },
  { id: 'amy_10_wall', name: 'Tường Rào Thạch Anh ×6', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_WALL, outputCount: 6, ingredients: [{ id: 73 as ItemId, count: 6 }] },
  { id: 'amy_11_sword', name: 'Kiếm Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_SWORD, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 2 }, { id: 'stick' as ItemId, count: 1 }] },
  { id: 'amy_12_pickaxe', name: 'Cúp Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_PICKAXE, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 3 }, { id: 'stick' as ItemId, count: 2 }] },
  { id: 'amy_13_axe', name: 'Rìu Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_AXE, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 3 }, { id: 'stick' as ItemId, count: 2 }] },
  { id: 'amy_14_shovel', name: 'Xẻng Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_SHOVEL, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 1 }, { id: 'stick' as ItemId, count: 2 }] },
  { id: 'amy_15_helmet', name: 'Mũ Giáp Tinh Thể', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_HELMET, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 5 }] },
  { id: 'amy_16_chestplate', name: 'Áo Giáp Tinh Thể', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_CHESTPLATE, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 8 }] },
  { id: 'amy_17_leggings', name: 'Quần Giáp Tinh Thể', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_LEGGINGS, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 7 }] },
  { id: 'amy_18_boots', name: 'Giày Tinh Thể Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_BOOTS, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 4 }] },
  { id: 'amy_19_shield', name: 'Khiên Tinh Thể Bảo Vệ', category: 'Thạch Anh Tím', outputId: AMETHYST_ITEMS.AMETHYST_SHIELD, outputCount: 1, ingredients: [{ id: 'amethyst_shard' as ItemId, count: 4 }, { id: 'iron_ingot' as ItemId, count: 2 }] },
  { id: 'amy_20_table', name: 'Bàn Thạch Anh Tím', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_TABLE, outputCount: 1, ingredients: [{ id: 73 as ItemId, count: 4 }, { id: 'stick' as ItemId, count: 2 }] },
  { id: 'amy_21_chair', name: 'Ghế Thạch Anh Tím ×2', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_CHAIR, outputCount: 2, ingredients: [{ id: 73 as ItemId, count: 3 }, { id: 'stick' as ItemId, count: 2 }] },
  { id: 'amy_22_pedestal', name: 'Bệ Đứng Tinh Thể', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_PEDESTAL, outputCount: 1, ingredients: [{ id: 73 as ItemId, count: 4 }, { id: 165 as ItemId, count: 1 }] },
  { id: 'amy_23_chandelier', name: 'Đèn Chùm Tinh Thể Sáng', category: 'Thạch Anh Tím', outputId: AMETHYST_BLOCK_IDS.AMETHYST_CHANDELIER, outputCount: 1, ingredients: [{ id: 73 as ItemId, count: 3 }, { id: 'amethyst_shard' as ItemId, count: 4 }, { id: 30 as ItemId, count: 2 }] },
  ...EXTRA_27_DEDICATED_SPECS.map((sp, i) => ({
    id: `amy_${24 + i}_spec`,
    name: sp.label,
    category: 'Thạch Anh Tím',
    outputId: sp.out,
    outputCount: sp.count,
    ingredients: [
      { id: 'amethyst_shard' as ItemId, count: sp.shards },
      { id: sp.extra, count: sp.extraCount },
    ],
  })),
];

const AMY_STYLES = [
  'Ánh Sao', 'Cộng Hưởng', 'Geode', 'Hoàng Gia', 'Thánh Điện',
  'Mộng Mơ', 'Dạ Quang', 'Pha Lê', 'Cổ Đại', 'Vũ Trụ',
  'Lấp Lánh', 'Tinh Xảo', 'Rực Rỡ', 'Thủy Tinh', 'Huyền Ảo',
  'Cao Cấp', 'Sương Mai', 'Tử Tinh', 'Ngọc Tím', 'Bí Ẩn',
];

const AMY_OUTPUTS: { label: string; out: ItemId; count: number; base: ItemId }[] = [
  { label: 'Gạch Thạch Anh', out: AMETHYST_BLOCK_IDS.AMETHYST_BRICKS, count: 4, base: 3 },
  { label: 'Cột Tinh Thể', out: AMETHYST_BLOCK_IDS.AMETHYST_PILLAR, count: 2, base: 73 },
  { label: 'Đèn Tinh Thể', out: AMETHYST_BLOCK_IDS.AMETHYST_LAMP, count: 1, base: 104 },
  { label: 'Đèn Lồng Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_LANTERN, count: 1, base: 30 },
  { label: 'Kính Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_GLASS, count: 4, base: 48 },
  { label: 'Cầu Thang Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_STAIRS, count: 4, base: 73 },
  { label: 'Phiến Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_SLAB, count: 6, base: 73 },
  { label: 'Tường Rào Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_WALL, count: 6, base: 3 },
  { label: 'Bàn Tinh Thể', out: AMETHYST_BLOCK_IDS.AMETHYST_TABLE, count: 1, base: 'stick' },
  { label: 'Ghế Tinh Thể', out: AMETHYST_BLOCK_IDS.AMETHYST_CHAIR, count: 2, base: 'stick' },
  { label: 'Bệ Tinh Thể', out: AMETHYST_BLOCK_IDS.AMETHYST_PEDESTAL, count: 1, base: 90 },
  { label: 'Đèn Chùm Tím', out: AMETHYST_BLOCK_IDS.AMETHYST_CHANDELIER, count: 1, base: 30 },
  { label: 'Kiếm Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_SWORD, count: 1, base: 'stick' },
  { label: 'Cúp Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_PICKAXE, count: 1, base: 'stick' },
  { label: 'Rìu Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_AXE, count: 1, base: 'stick' },
  { label: 'Xẻng Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_SHOVEL, count: 1, base: 'stick' },
  { label: 'Mũ Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_HELMET, count: 1, base: 'iron_ingot' },
  { label: 'Giáp Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_CHESTPLATE, count: 1, base: 'iron_ingot' },
  { label: 'Quần Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_LEGGINGS, count: 1, base: 'copper_ingot' },
  { label: 'Giày Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_BOOTS, count: 1, base: 'copper_ingot' },
  { label: 'Khiên Tinh Thể', out: AMETHYST_ITEMS.AMETHYST_SHIELD, count: 1, base: 'iron_ingot' },
  { label: 'Khối Thạch Anh', out: 73, count: 2, base: 90 },
  { label: 'Đèn Biển Tím', out: 103, count: 1, base: 48 },
  { label: 'Đá Phát Sáng Tím', out: 104, count: 2, base: 'fire_shard' },
  { label: 'Cẩm Thạch Tím', out: 242, count: 4, base: 3 },
];

const AMY_CATALYSTS: ItemId[] = [
  'iron_ingot', 'copper_ingot', 'gold_ingot', 'emerald', 'diamond',
  'coal', 'charcoal', 'lapis', 'redstone', 'silver_ingot',
  3, 4, 26, 48, 50, 90, 98, 102, 153, 228,
];

/** Exactly 500 recipes that require Amethyst as an ingredient. */
export const AMETHYST_500_RECIPES: CraftingRecipe[] = Array.from({ length: 500 }, (_, i) => {
  const style = AMY_STYLES[Math.floor(i / AMY_OUTPUTS.length) % AMY_STYLES.length];
  const tpl = AMY_OUTPUTS[i % AMY_OUTPUTS.length];
  const cat = AMY_CATALYSTS[(i * 7 + Math.floor(i / 25) * 3) % AMY_CATALYSTS.length];
  const shardCount = 1 + (i % 4);
  const ingMap = new Map<string, { id: ItemId; count: number }>();
  ingMap.set('amethyst_shard', { id: 'amethyst_shard', count: shardCount });
  const baseKey = String(tpl.base);
  const exB = ingMap.get(baseKey);
  if (exB) exB.count += 1 + (i % 2);
  else ingMap.set(baseKey, { id: tpl.base, count: 1 + (i % 2) });
  const catKey = String(cat);
  const exC = ingMap.get(catKey);
  if (exC) exC.count += 1;
  else ingMap.set(catKey, { id: cat, count: 1 });

  return {
    id: `amy500_${i + 1}`,
    name: `${tpl.label} ${style} #${i + 1}`,
    category: 'Thạch Anh Tím',
    outputId: tpl.out,
    outputCount: tpl.count,
    ingredients: Array.from(ingMap.values()),
  };
});

const METAL_OUTPUTS: { label: string; out: ItemId; count: number; metal: 'iron_ingot' | 'copper_ingot' | 'gold_ingot'; mCount: number; extra: ItemId }[] = [
  { label: 'Xô Sắt', out: 'bucket', count: 1, metal: 'iron_ingot', mCount: 3, extra: 'stick' },
  { label: 'Kiếm Sắt', out: 'sword', count: 1, metal: 'iron_ingot', mCount: 2, extra: 'stick' },
  { label: 'Cúp Sắt', out: 'iron_pickaxe', count: 1, metal: 'iron_ingot', mCount: 3, extra: 'stick' },
  { label: 'Rìu Sắt', out: 'iron_axe', count: 1, metal: 'iron_ingot', mCount: 3, extra: 'stick' },
  { label: 'Khiên Sắt', out: 'iron_shield', count: 1, metal: 'iron_ingot', mCount: 2, extra: 26 },
  { label: 'Giáp Ngực Sắt', out: 'iron_chestplate', count: 1, metal: 'iron_ingot', mCount: 6, extra: 'leather' },
  { label: 'Mũ Giáp Sắt', out: 'iron_helmet', count: 1, metal: 'iron_ingot', mCount: 4, extra: 'leather' },
  { label: 'Song Sắt Bảo Vệ', out: 289, count: 8, metal: 'iron_ingot', mCount: 3, extra: 3 },
  { label: 'Đèn Lồng Sắt', out: 106, count: 2, metal: 'iron_ingot', mCount: 1, extra: 30 },
  { label: 'Đường Ray Xe Mỏ', out: 251, count: 8, metal: 'iron_ingot', mCount: 3, extra: 'stick' },
  { label: 'Cúp Đồng', out: 'copper_pickaxe', count: 1, metal: 'copper_ingot', mCount: 3, extra: 'stick' },
  { label: 'Rìu Đồng', out: 'copper_axe', count: 1, metal: 'copper_ingot', mCount: 3, extra: 'stick' },
  { label: 'Kiếm Đồng', out: 'copper_sword', count: 1, metal: 'copper_ingot', mCount: 2, extra: 'stick' },
  { label: 'Khiên Đồng', out: 'copper_shield', count: 1, metal: 'copper_ingot', mCount: 2, extra: 26 },
  { label: 'Giáp Ngực Đồng', out: 'copper_chestplate', count: 1, metal: 'copper_ingot', mCount: 6, extra: 'leather' },
  { label: 'Khối Đồng Đúc', out: 92, count: 1, metal: 'copper_ingot', mCount: 4, extra: 3 },
  { label: 'Kiếm Vàng', out: 'gold_sword', count: 1, metal: 'gold_ingot', mCount: 2, extra: 'stick' },
  { label: 'Cúp Vàng', out: 'gold_pickaxe', count: 1, metal: 'gold_ingot', mCount: 3, extra: 'stick' },
  { label: 'Rìu Vàng', out: 'gold_axe', count: 1, metal: 'gold_ingot', mCount: 3, extra: 'stick' },
  { label: 'Đèn Đường Vàng', out: 249, count: 1, metal: 'gold_ingot', mCount: 2, extra: 30 },
];

const METAL_PREFIXES = [
  'Thợ Rèn', 'Cổ Điển', 'Hoàng Gia', 'Siêu Bền', 'Chiến Tranh',
  'Hộ Vệ', 'Tinh Luyện', 'Quý Tộc', 'Khai Mỏ', 'Pháo Đài',
  'Ánh Thép', 'Đúc Kín', 'Thủ Công', 'Bền Bỉ', 'Cường Hóa',
  'Cao Cấp', 'Viễn Chinh', 'Thương Nhân', 'Dũng Sĩ', 'Bậc Thầy',
  'Rèn Đỏ', 'Sáng Bóng', 'Kinh Điển', 'Thành Trì', 'Thiết Giáp',
];

const METAL_CATALYSTS: ItemId[] = [
  'coal', 'charcoal', 3, 26, 48, 50, 90, 98, 153, 228,
  'stick', 'string', 'leather', 'wool', 'amethyst_shard',
];

/** Exactly 500 recipes using Iron, Copper, or Gold (including buckets, rails, armor, lamps, tools). */
export const METAL_500_RECIPES: CraftingRecipe[] = Array.from({ length: 500 }, (_, i) => {
  const tpl = METAL_OUTPUTS[i % METAL_OUTPUTS.length];
  const prefix = METAL_PREFIXES[Math.floor(i / METAL_OUTPUTS.length) % METAL_PREFIXES.length];
  const cat = METAL_CATALYSTS[(i * 5 + Math.floor(i / 20) * 3) % METAL_CATALYSTS.length];
  const ingMap = new Map<string, { id: ItemId; count: number }>();
  ingMap.set(tpl.metal, { id: tpl.metal, count: tpl.mCount });
  const exK = String(tpl.extra);
  const ex = ingMap.get(exK);
  if (ex) ex.count += 1;
  else ingMap.set(exK, { id: tpl.extra, count: 1 });
  const catK = String(cat);
  const exC = ingMap.get(catK);
  if (exC) exC.count += 1;
  else ingMap.set(catK, { id: cat, count: 1 });

  return {
    id: `metal500_${i + 1}`,
    name: `${tpl.label} ${prefix} #${i + 1}`,
    category: 'Quặng & Kim loại',
    outputId: tpl.out,
    outputCount: tpl.count,
    ingredients: Array.from(ingMap.values()),
  };
});
