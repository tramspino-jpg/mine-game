import type { CraftingRecipe, ItemDef, ItemId } from './types';

export const DEEP_DARK_BLOCK_IDS = {
  // Resonant Bell & Deep Dark Sanctuary Blocks (315..318)
  BELL: 315,
  SCULK_SOIL: 316,
  SCULK_STONE: 317,
  SCULK_LANTERN: 318,

  // 18 New Walkable Block Staircases — Wood, Stone, Metal, AND Ice! (319..336)
  BIRCH_STAIRS: 319,
  JUNGLE_STAIRS: 320,
  SLEEP_STAIRS: 321,
  SWAMP_STAIRS: 322,
  DARK_OAK_STAIRS: 323,
  ACACIA_STAIRS: 324,
  PALM_STAIRS: 325,
  COBBLE_STAIRS: 326,
  GRANITE_STAIRS: 327,
  DEEPSLATE_STAIRS: 328,
  SANDSTONE_STAIRS: 329,
  BASALT_STAIRS: 330,
  OBSIDIAN_STAIRS: 331,
  COPPER_STAIRS: 332,
  ICE_STAIRS: 333,
  PACKED_ICE_STAIRS: 334,
  BLUE_ICE_STAIRS: 335,
  QUARTZ_STAIRS: 336,
} as const;

export const NEW_STAIR_IDS: readonly number[] = [
  DEEP_DARK_BLOCK_IDS.BIRCH_STAIRS,
  DEEP_DARK_BLOCK_IDS.JUNGLE_STAIRS,
  DEEP_DARK_BLOCK_IDS.SLEEP_STAIRS,
  DEEP_DARK_BLOCK_IDS.SWAMP_STAIRS,
  DEEP_DARK_BLOCK_IDS.DARK_OAK_STAIRS,
  DEEP_DARK_BLOCK_IDS.ACACIA_STAIRS,
  DEEP_DARK_BLOCK_IDS.PALM_STAIRS,
  DEEP_DARK_BLOCK_IDS.COBBLE_STAIRS,
  DEEP_DARK_BLOCK_IDS.GRANITE_STAIRS,
  DEEP_DARK_BLOCK_IDS.DEEPSLATE_STAIRS,
  DEEP_DARK_BLOCK_IDS.SANDSTONE_STAIRS,
  DEEP_DARK_BLOCK_IDS.BASALT_STAIRS,
  DEEP_DARK_BLOCK_IDS.OBSIDIAN_STAIRS,
  DEEP_DARK_BLOCK_IDS.COPPER_STAIRS,
  DEEP_DARK_BLOCK_IDS.ICE_STAIRS,
  DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS,
  DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS,
  DEEP_DARK_BLOCK_IDS.QUARTZ_STAIRS,
];

/** Complete set of every walkable 2-step staircase block (old + new + amethyst + ice). */
export const ALL_WALKABLE_STAIRS_SET: ReadonlySet<number> = new Set([
  239, // WOOD_STAIRS
  240, // STONE_STAIRS
  280, // BRICK_STAIRS
  281, // MARBLE_STAIRS
  282, // SAKURA_STAIRS
  283, // SPRUCE_STAIRS
  308, // AMETHYST_STAIRS
  ...NEW_STAIR_IDS,
]);

export function isWalkableStairBlock(blockId: number): boolean {
  return ALL_WALKABLE_STAIRS_SET.has(blockId);
}

/** Balance constants for the Deep Dark Warden boss & vibration wake-up logic. */
export const WARDEN_MAX_HP = 250;
export const WARDEN_MELEE_DAMAGE = 8;
export const WARDEN_SONIC_DAMAGE = 6;
export const WARDEN_EMERGE_DURATION = 2.4;
export const WARDEN_SONIC_COOLDOWN = 3.2;

export function shouldWakeWarden(
  vibrationDelta: number,
  currentNoise: number,
  onSculkArea: boolean,
  hasActiveWarden: boolean,
  spawnCooldownSec: number
): { wake: boolean; nextNoise: number } {
  if (!onSculkArea || hasActiveWarden || spawnCooldownSec > 0) {
    return { wake: false, nextNoise: onSculkArea ? Math.max(0, currentNoise) : 0 };
  }
  const nextNoise = Math.min(3, currentNoise + Math.max(0, vibrationDelta));
  if (nextNoise >= 2.0) {
    return { wake: true, nextNoise: 0 };
  }
  return { wake: false, nextNoise };
}

/** Exhaustion/hunger drain rates for every non-walking Survival action (walking drains 0). */
export const EXHAUSTION_COSTS = {
  sprintPerSec: 0.28,
  swimPerSec: 0.14,
  minePerSec: 0.09,
  breakBlock: 0.16,
  jump: 0.12,
  attack: 0.11,
} as const;

export const DEEP_DARK_ITEMS: ItemDef[] = [
  // New luminous exotic fruit: Quả Tinh Quang
  {
    id: 'starfruit' as ItemId,
    name: 'Quả Tinh Quang',
    role: 'Trái cây pha lê quý hiếm (Hồi +5 Tim & +5 Thể lực)',
    type: 'food',
    heal: 5,
    sprite: [28, 15],
  },
  // Resonant Bell & Deep Dark Blocks
  {
    id: DEEP_DARK_BLOCK_IDS.BELL,
    name: 'Chuông Đồng',
    role: 'Chuột phải hoặc đánh để rung chuông phát âm thanh',
    type: 'block',
    sprite: [24, 15],
  },
  {
    id: DEEP_DARK_BLOCK_IDS.SCULK_SOIL,
    name: 'Đất Cảm Âm',
    role: 'Đất vùng tối sâu — phát tiếng động sẽ đánh thức Vệ Binh!',
    type: 'block',
    sprite: [25, 15],
  },
  {
    id: DEEP_DARK_BLOCK_IDS.SCULK_STONE,
    name: 'Đá Bóng Tối',
    role: 'Đá cổ sẫm màu vùng đất cảm âm',
    type: 'block',
    sprite: [26, 15],
  },
  {
    id: DEEP_DARK_BLOCK_IDS.SCULK_LANTERN,
    name: 'Đèn Linh Hồn Xanh',
    role: 'Đèn xanh ngọc rực sáng trong bóng tối sâu',
    type: 'block',
    sprite: [27, 15],
  },
  // 18 New Walkable Block Staircases (Wood, Stone, Metal, and ICE!)
  { id: DEEP_DARK_BLOCK_IDS.BIRCH_STAIRS, name: 'Cầu Thang Bạch Dương', role: 'Bậc thang đi bộ mượt từ gỗ bạch dương', type: 'block', sprite: [16, 1] },
  { id: DEEP_DARK_BLOCK_IDS.JUNGLE_STAIRS, name: 'Cầu Thang Rừng Rậm', role: 'Bậc thang đi bộ mượt từ gỗ rừng rậm', type: 'block', sprite: [5, 14] },
  { id: DEEP_DARK_BLOCK_IDS.SLEEP_STAIRS, name: 'Cầu Thang Ngủ Thu', role: 'Bậc thang đi bộ mượt từ gỗ ngủ thu', type: 'block', sprite: [5, 3] },
  { id: DEEP_DARK_BLOCK_IDS.SWAMP_STAIRS, name: 'Cầu Thang Đầm Lầy', role: 'Bậc thang đi bộ mượt từ gỗ đầm lầy', type: 'block', sprite: [0, 11] },
  { id: DEEP_DARK_BLOCK_IDS.DARK_OAK_STAIRS, name: 'Cầu Thang Sồi Đen', role: 'Bậc thang đi bộ mượt từ gỗ sồi đen', type: 'block', sprite: [6, 11] },
  { id: DEEP_DARK_BLOCK_IDS.ACACIA_STAIRS, name: 'Cầu Thang Keo', role: 'Bậc thang đi bộ mượt từ gỗ keo', type: 'block', sprite: [9, 11] },
  { id: DEEP_DARK_BLOCK_IDS.PALM_STAIRS, name: 'Cầu Thang Cọ', role: 'Bậc thang đi bộ mượt từ gỗ cọ biển', type: 'block', sprite: [10, 8] },
  { id: DEEP_DARK_BLOCK_IDS.COBBLE_STAIRS, name: 'Cầu Thang Đá Cuội', role: 'Bậc thang đi bộ mượt từ đá cuội', type: 'block', sprite: [14, 11] },
  { id: DEEP_DARK_BLOCK_IDS.GRANITE_STAIRS, name: 'Cầu Thang Hoa Cương', role: 'Bậc thang đi bộ mượt từ đá hoa cương', type: 'block', sprite: [0, 5] },
  { id: DEEP_DARK_BLOCK_IDS.DEEPSLATE_STAIRS, name: 'Cầu Thang Đá Sâu', role: 'Bậc thang đi bộ mượt từ đá phiến sâu', type: 'block', sprite: [13, 3] },
  { id: DEEP_DARK_BLOCK_IDS.SANDSTONE_STAIRS, name: 'Cầu Thang Sa Thạch', role: 'Bậc thang đi bộ mượt từ sa thạch', type: 'block', sprite: [15, 4] },
  { id: DEEP_DARK_BLOCK_IDS.BASALT_STAIRS, name: 'Cầu Thang Bazan', role: 'Bậc thang đi bộ mượt từ đá bazan', type: 'block', sprite: [18, 0] },
  { id: DEEP_DARK_BLOCK_IDS.OBSIDIAN_STAIRS, name: 'Cầu Thang Hắc Diện', role: 'Bậc thang đi bộ mượt từ hắc diện thạch', type: 'block', sprite: [19, 0] },
  { id: DEEP_DARK_BLOCK_IDS.COPPER_STAIRS, name: 'Cầu Thang Đồng', role: 'Bậc thang đi bộ mượt từ khối đồng', type: 'block', sprite: [18, 4] },
  { id: DEEP_DARK_BLOCK_IDS.ICE_STAIRS, name: 'Cầu Thang Băng Trong', role: 'Bậc thang băng trơn trong suốt tuyệt đẹp', type: 'block', sprite: [13, 0] },
  { id: DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS, name: 'Cầu Thang Băng Nén', role: 'Bậc thang băng nén cứng cáp không tan', type: 'block', sprite: [0, 8] },
  { id: DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS, name: 'Cầu Thang Băng Xanh', role: 'Bậc thang băng xanh ngọc siêu mượt', type: 'block', sprite: [1, 8] },
  { id: DEEP_DARK_BLOCK_IDS.QUARTZ_STAIRS, name: 'Cầu Thang Thạch Anh', role: 'Bậc thang đá thạch anh trắng tinh khôi', type: 'block', sprite: [28, 4] },
];

export const DEEP_DARK_STAIR_UV_MAP: Readonly<Record<number, { col: number; row: number; cutout?: boolean }>> = {
  [DEEP_DARK_BLOCK_IDS.BIRCH_STAIRS]: { col: 16, row: 1 },
  [DEEP_DARK_BLOCK_IDS.JUNGLE_STAIRS]: { col: 5, row: 14 },
  [DEEP_DARK_BLOCK_IDS.SLEEP_STAIRS]: { col: 5, row: 3 },
  [DEEP_DARK_BLOCK_IDS.SWAMP_STAIRS]: { col: 0, row: 11 },
  [DEEP_DARK_BLOCK_IDS.DARK_OAK_STAIRS]: { col: 6, row: 11 },
  [DEEP_DARK_BLOCK_IDS.ACACIA_STAIRS]: { col: 9, row: 11 },
  [DEEP_DARK_BLOCK_IDS.PALM_STAIRS]: { col: 10, row: 8 },
  [DEEP_DARK_BLOCK_IDS.COBBLE_STAIRS]: { col: 14, row: 11 },
  [DEEP_DARK_BLOCK_IDS.GRANITE_STAIRS]: { col: 0, row: 5 },
  [DEEP_DARK_BLOCK_IDS.DEEPSLATE_STAIRS]: { col: 13, row: 3 },
  [DEEP_DARK_BLOCK_IDS.SANDSTONE_STAIRS]: { col: 15, row: 4 },
  [DEEP_DARK_BLOCK_IDS.BASALT_STAIRS]: { col: 18, row: 0 },
  [DEEP_DARK_BLOCK_IDS.OBSIDIAN_STAIRS]: { col: 19, row: 0 },
  [DEEP_DARK_BLOCK_IDS.COPPER_STAIRS]: { col: 18, row: 4 },
  [DEEP_DARK_BLOCK_IDS.ICE_STAIRS]: { col: 13, row: 0 },
  [DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS]: { col: 0, row: 8 },
  [DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS]: { col: 1, row: 8 },
  [DEEP_DARK_BLOCK_IDS.QUARTZ_STAIRS]: { col: 28, row: 4 },
};

const DEDICATED_NEW_RECIPES: CraftingRecipe[] = [
  // Bell & Deep Dark Sanctuary
  { id: 'bell_bronze', name: 'Chuông Đồng Cổ', category: 'Trang trí & Đặc biệt', outputId: DEEP_DARK_BLOCK_IDS.BELL, outputCount: 1, ingredients: [{ id: 'gold_ingot', count: 3 }, { id: 'copper_ingot', count: 2 }, { id: 'stick', count: 2 }] },
  { id: 'sculk_soil_craft', name: 'Đất Cảm Âm ×4', category: 'Trang trí & Đặc biệt', outputId: DEEP_DARK_BLOCK_IDS.SCULK_SOIL, outputCount: 4, ingredients: [{ id: 1, count: 3 }, { id: 'lapis', count: 1 }, { id: 'amethyst_shard' as ItemId, count: 1 }] },
  { id: 'sculk_stone_craft', name: 'Đá Bóng Tối ×4', category: 'Lò nung & Đá', outputId: DEEP_DARK_BLOCK_IDS.SCULK_STONE, outputCount: 4, ingredients: [{ id: 66, count: 3 }, { id: 'lapis', count: 1 }] },
  { id: 'sculk_lantern_craft', name: 'Đèn Linh Hồn Xanh', category: 'Trang trí & Đặc biệt', outputId: DEEP_DARK_BLOCK_IDS.SCULK_LANTERN, outputCount: 1, ingredients: [{ id: DEEP_DARK_BLOCK_IDS.SCULK_STONE, count: 2 }, { id: 'starfruit' as ItemId, count: 1 }, { id: 30, count: 1 }] },

  // Quả Tinh Quang (Starfruit) signature fun recipes!
  { id: 'sf_raw_from_crystal', name: 'Quả Tinh Quang ×2', category: 'Thiên nhiên & Lá', outputId: 'starfruit' as ItemId, outputCount: 2, ingredients: [{ id: 'wheat', count: 2 }, { id: 'amethyst_shard' as ItemId, count: 1 }, { id: 'gold_ingot', count: 1 }] },
  { id: 'sf_bread_tart', name: 'Bánh Tinh Quang Hoàng Gia ×2', category: 'Thiên nhiên & Lá', outputId: 'bread', outputCount: 2, ingredients: [{ id: 'starfruit' as ItemId, count: 1 }, { id: 'wheat', count: 3 }] },
  { id: 'sf_glow_lamp', name: 'Đèn Biển Tinh Quang ×2', category: 'Trang trí & Đặc biệt', outputId: 80, outputCount: 2, ingredients: [{ id: 'starfruit' as ItemId, count: 1 }, { id: 48, count: 2 }] },
  { id: 'sf_diamond_alchemy', name: 'Kết Tinh Kim Cương', category: 'Quặng & Kim loại', outputId: 'diamond', outputCount: 1, ingredients: [{ id: 'starfruit' as ItemId, count: 4 }, { id: 'amethyst_shard' as ItemId, count: 4 }, { id: 'emerald', count: 1 }] },
  { id: 'sf_emerald_trade', name: 'Ngọc Lục Bảo Tinh Quang ×2', category: 'Quặng & Kim loại', outputId: 'emerald', outputCount: 2, ingredients: [{ id: 'starfruit' as ItemId, count: 2 }, { id: 'lapis', count: 2 }] },
  { id: 'sf_star_torch', name: 'Đuốc Tinh Quang Sáng ×8', category: 'Trang trí & Đặc biệt', outputId: 30, outputCount: 8, ingredients: [{ id: 'starfruit' as ItemId, count: 1 }, { id: 'stick', count: 2 }] },
  { id: 'sf_bell_harmonic', name: 'Chuông Tinh Quang Ngân Vang', category: 'Trang trí & Đặc biệt', outputId: DEEP_DARK_BLOCK_IDS.BELL, outputCount: 1, ingredients: [{ id: 'starfruit' as ItemId, count: 2 }, { id: 'gold_ingot', count: 4 }, { id: 'iron_ingot', count: 2 }] },

  // 18 New Walkable Block Staircases (6 blocks -> 4 walkable stairs, just like Minecraft!)
  { id: 'stair_birch', name: 'Cầu Thang Bạch Dương ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.BIRCH_STAIRS, outputCount: 4, ingredients: [{ id: 28, count: 6 }] },
  { id: 'stair_jungle', name: 'Cầu Thang Rừng Rậm ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.JUNGLE_STAIRS, outputCount: 4, ingredients: [{ id: 275, count: 6 }] },
  { id: 'stair_sleep', name: 'Cầu Thang Ngủ Thu ×4', category: 'Rừng Ngủ Thu', outputId: DEEP_DARK_BLOCK_IDS.SLEEP_STAIRS, outputCount: 4, ingredients: [{ id: 58, count: 6 }] },
  { id: 'stair_swamp', name: 'Cầu Thang Đầm Lầy ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.SWAMP_STAIRS, outputCount: 4, ingredients: [{ id: 226, count: 6 }] },
  { id: 'stair_dark_oak', name: 'Cầu Thang Sồi Đen ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.DARK_OAK_STAIRS, outputCount: 4, ingredients: [{ id: 230, count: 6 }] },
  { id: 'stair_acacia', name: 'Cầu Thang Keo ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.ACACIA_STAIRS, outputCount: 4, ingredients: [{ id: 232, count: 6 }] },
  { id: 'stair_palm', name: 'Cầu Thang Cọ ×4', category: 'Gỗ & Nội thất', outputId: DEEP_DARK_BLOCK_IDS.PALM_STAIRS, outputCount: 4, ingredients: [{ id: 147, count: 6 }] },
  { id: 'stair_cobble', name: 'Cầu Thang Đá Cuội ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.COBBLE_STAIRS, outputCount: 4, ingredients: [{ id: 236, count: 6 }] },
  { id: 'stair_granite', name: 'Cầu Thang Hoa Cương ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.GRANITE_STAIRS, outputCount: 4, ingredients: [{ id: 111, count: 6 }] },
  { id: 'stair_deepslate', name: 'Cầu Thang Đá Sâu ×4', category: 'Lò nung & Đá', outputId: DEEP_DARK_BLOCK_IDS.DEEPSLATE_STAIRS, outputCount: 4, ingredients: [{ id: 66, count: 6 }] },
  { id: 'stair_sandstone', name: 'Cầu Thang Sa Thạch ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.SANDSTONE_STAIRS, outputCount: 4, ingredients: [{ id: 96, count: 6 }] },
  { id: 'stair_basalt', name: 'Cầu Thang Bazan ×4', category: 'Lò nung & Đá', outputId: DEEP_DARK_BLOCK_IDS.BASALT_STAIRS, outputCount: 4, ingredients: [{ id: 45, count: 6 }] },
  { id: 'stair_obsidian', name: 'Cầu Thang Hắc Diện ×4', category: 'Lò nung & Đá', outputId: DEEP_DARK_BLOCK_IDS.OBSIDIAN_STAIRS, outputCount: 4, ingredients: [{ id: 44, count: 6 }] },
  { id: 'stair_copper', name: 'Cầu Thang Đồng ×4', category: 'Quặng & Kim loại', outputId: DEEP_DARK_BLOCK_IDS.COPPER_STAIRS, outputCount: 4, ingredients: [{ id: 99, count: 6 }] },
  { id: 'stair_ice', name: 'Cầu Thang Băng Trong ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.ICE_STAIRS, outputCount: 4, ingredients: [{ id: 18, count: 6 }] },
  { id: 'stair_packed_ice', name: 'Cầu Thang Băng Nén ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS, outputCount: 4, ingredients: [{ id: 137, count: 6 }] },
  { id: 'stair_blue_ice', name: 'Cầu Thang Băng Xanh ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS, outputCount: 4, ingredients: [{ id: 138, count: 6 }] },
  { id: 'stair_quartz', name: 'Cầu Thang Thạch Anh ×4', category: 'Xây dựng & Gạch', outputId: DEEP_DARK_BLOCK_IDS.QUARTZ_STAIRS, outputCount: 4, ingredients: [{ id: 109, count: 6 }] },
];

const EXTRA500_TEMPLATES: { label: string; cat: string; out: ItemId; count: number; base: ItemId; bCount: number }[] = [
  { label: 'Bánh Tinh Quang', cat: 'Thiên nhiên & Lá', out: 'starfruit' as ItemId, count: 2, base: 'starfruit' as ItemId, bCount: 1 },
  { label: 'Chuông Đồng Ngân', cat: 'Trang trí & Đặc biệt', out: DEEP_DARK_BLOCK_IDS.BELL, count: 1, base: 'gold_ingot', bCount: 2 },
  { label: 'Đất Cảm Âm Cổ', cat: 'Trang trí & Đặc biệt', out: DEEP_DARK_BLOCK_IDS.SCULK_SOIL, count: 4, base: DEEP_DARK_BLOCK_IDS.SCULK_SOIL, bCount: 1 },
  { label: 'Đèn Linh Hồn', cat: 'Trang trí & Đặc biệt', out: DEEP_DARK_BLOCK_IDS.SCULK_LANTERN, count: 2, base: 'starfruit' as ItemId, bCount: 1 },
  { label: 'Cầu Thang Băng', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.ICE_STAIRS, count: 4, base: 18, bCount: 3 },
  { label: 'Cầu Thang Băng Nén', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.PACKED_ICE_STAIRS, count: 4, base: 137, bCount: 3 },
  { label: 'Cầu Thang Băng Xanh', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.BLUE_ICE_STAIRS, count: 4, base: 138, bCount: 3 },
  { label: 'Cầu Thang Bạch Dương', cat: 'Gỗ & Nội thất', out: DEEP_DARK_BLOCK_IDS.BIRCH_STAIRS, count: 4, base: 28, bCount: 3 },
  { label: 'Cầu Thang Hoa Cương', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.GRANITE_STAIRS, count: 4, base: 111, bCount: 3 },
  { label: 'Cầu Thang Đá Sâu', cat: 'Lò nung & Đá', out: DEEP_DARK_BLOCK_IDS.DEEPSLATE_STAIRS, count: 4, base: 66, bCount: 3 },
  { label: 'Cầu Thang Hắc Diện', cat: 'Lò nung & Đá', out: DEEP_DARK_BLOCK_IDS.OBSIDIAN_STAIRS, count: 4, base: 44, bCount: 3 },
  { label: 'Cầu Thang Đồng', cat: 'Quặng & Kim loại', out: DEEP_DARK_BLOCK_IDS.COPPER_STAIRS, count: 4, base: 'copper_ingot', bCount: 2 },
  { label: 'Cầu Thang Thạch Anh', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.QUARTZ_STAIRS, count: 4, base: 109, bCount: 3 },
  { label: 'Cầu Thang Sa Thạch', cat: 'Xây dựng & Gạch', out: DEEP_DARK_BLOCK_IDS.SANDSTONE_STAIRS, count: 4, base: 96, bCount: 3 },
  { label: 'Cầu Thang Rừng Rậm', cat: 'Gỗ & Nội thất', out: DEEP_DARK_BLOCK_IDS.JUNGLE_STAIRS, count: 4, base: 275, bCount: 3 },
  { label: 'Cầu Thang Ngủ Thu', cat: 'Rừng Ngủ Thu', out: DEEP_DARK_BLOCK_IDS.SLEEP_STAIRS, count: 4, base: 58, bCount: 3 },
  { label: 'Cầu Thang Sồi Đen', cat: 'Gỗ & Nội thất', out: DEEP_DARK_BLOCK_IDS.DARK_OAK_STAIRS, count: 4, base: 230, bCount: 3 },
  { label: 'Cầu Thang Keo', cat: 'Gỗ & Nội thất', out: DEEP_DARK_BLOCK_IDS.ACACIA_STAIRS, count: 4, base: 232, bCount: 3 },
  { label: 'Cầu Thang Cọ', cat: 'Gỗ & Nội thất', out: DEEP_DARK_BLOCK_IDS.PALM_STAIRS, count: 4, base: 147, bCount: 3 },
  { label: 'Cầu Thang Bazan', cat: 'Lò nung & Đá', out: DEEP_DARK_BLOCK_IDS.BASALT_STAIRS, count: 4, base: 45, bCount: 3 },
];

const EXTRA500_STYLES = [
  'Tinh Quang', 'Cổ Tự', 'Cung Điện', 'Bắc Cực', 'Thanh Lịch',
  'Siêu Mượt', 'Mộng Mơ', 'Bóng Đêm', 'Huyền Bí', 'Hoàng Kim',
  'Pha Lê', 'Bền Chắc', 'Thủy Tinh', 'Ngân Vang', 'Ánh Bạc',
  'Thủ Công', 'Biệt Thự', 'Tối Giản', 'Cổ Điển', 'Rực Rỡ',
  'Dịu Dàng', 'Bóng Mát', 'Nổi Bật', 'Băng Giá', 'Tối Thượng',
];

const EXTRA500_CATALYSTS: ItemId[] = [
  'starfruit' as ItemId,
  'honeycomb',
  'wheat',
  'gold_ingot',
  'copper_ingot',
  'iron_ingot',
  'lapis',
  'amethyst_shard' as ItemId,
  'coal',
  'stick',
  3,
  26,
  48,
  50,
  90,
];

/** Exactly 500 new unique valid crafting recipes (Bell, Deep Dark, Starfruit & 18 Walkable Stairs incl. Ice!). */
export const EXTRA_500_RECIPES: CraftingRecipe[] = [
  ...DEDICATED_NEW_RECIPES,
  ...Array.from({ length: 500 - DEDICATED_NEW_RECIPES.length }, (_, i) => {
    const tpl = EXTRA500_TEMPLATES[i % EXTRA500_TEMPLATES.length];
    const style = EXTRA500_STYLES[Math.floor(i / EXTRA500_TEMPLATES.length) % EXTRA500_STYLES.length];
    const cat = EXTRA500_CATALYSTS[(i * 7 + Math.floor(i / 20) * 3) % EXTRA500_CATALYSTS.length];
    const ingMap = new Map<string, { id: ItemId; count: number }>();
    ingMap.set(String(tpl.base), { id: tpl.base, count: tpl.bCount });
    const ck = String(cat);
    const ex = ingMap.get(ck);
    if (ex) ex.count += 1;
    else ingMap.set(ck, { id: cat, count: 1 });
    return {
      id: `dd500_${i + 1}`,
      name: `${tpl.label} ${style} #${i + 1}`,
      category: tpl.cat,
      outputId: tpl.out,
      outputCount: tpl.count,
      ingredients: Array.from(ingMap.values()),
    };
  }),
];
