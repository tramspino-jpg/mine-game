import { ItemId } from './types';

export type EnchantId = 'sharpness' | 'efficiency' | 'unbreaking' | 'protection' | 'fire_aspect';

export type ItemEnchants = Partial<Record<EnchantId, number>>;
export type EnchantsMap = Record<string, ItemEnchants>;

export interface EnchantDef {
  id: EnchantId;
  name: string;
  shortDesc: string;
  maxLevel: number;
  targetCategory: 'weapon' | 'tool' | 'armor' | 'all_gear';
  gemId: 'lapis' | 'dark_crystal' | 'diamond' | 'amethyst' | 'fire_shard';
  gemCost: number;
  color: string;
}

export const ENCHANT_DEFS: EnchantDef[] = [
  {
    id: 'sharpness',
    name: 'Sắc Bén',
    shortDesc: '+3.5 sát thương mỗi cấp',
    maxLevel: 3,
    targetCategory: 'weapon',
    gemId: 'lapis',
    gemCost: 2,
    color: '#60a5fa',
  },
  {
    id: 'fire_aspect',
    name: 'Khía Lửa',
    shortDesc: 'Đốt cháy mục tiêu (+2 sát thương lửa)',
    maxLevel: 2,
    targetCategory: 'weapon',
    gemId: 'fire_shard',
    gemCost: 2,
    color: '#fb923c',
  },
  {
    id: 'efficiency',
    name: 'Hiệu Suất',
    shortDesc: '+45% tốc độ đào mỗi cấp',
    maxLevel: 3,
    targetCategory: 'tool',
    gemId: 'amethyst',
    gemCost: 2,
    color: '#c084fc',
  },
  {
    id: 'unbreaking',
    name: 'Bền Bỉ',
    shortDesc: 'Giảm 30% hao mòn độ bền mỗi cấp',
    maxLevel: 3,
    targetCategory: 'all_gear',
    gemId: 'dark_crystal',
    gemCost: 1,
    color: '#a855f7',
  },
  {
    id: 'protection',
    name: 'Bảo Vệ',
    shortDesc: '+1.5 điểm giáp mỗi cấp',
    maxLevel: 3,
    targetCategory: 'armor',
    gemId: 'diamond',
    gemCost: 1,
    color: '#22d3ee',
  },
];

export const ENCHANT_BY_ID = new Map<EnchantId, EnchantDef>(ENCHANT_DEFS.map((e) => [e.id, e]));

export function isEnchantableWeapon(id: ItemId | null): boolean {
  if (typeof id !== 'string') return false;
  return id.includes('sword') || id === 'bow' || id.includes('axe');
}

export function isEnchantableTool(id: ItemId | null): boolean {
  if (typeof id !== 'string') return false;
  return id.includes('pickaxe') || id.includes('axe') || id.includes('shovel') || id.includes('hoe');
}

export function isEnchantableArmorOrShield(id: ItemId | null): boolean {
  if (typeof id !== 'string') return false;
  return (
    id.includes('helmet') ||
    id.includes('chestplate') ||
    id.includes('leggings') ||
    id.includes('boots') ||
    id.includes('shield')
  );
}

export function isEnchantableItem(id: ItemId | null): boolean {
  return isEnchantableWeapon(id) || isEnchantableTool(id) || isEnchantableArmorOrShield(id);
}

export function getApplicableEnchants(id: ItemId | null): EnchantDef[] {
  if (!isEnchantableItem(id)) return [];
  return ENCHANT_DEFS.filter((def) => {
    if (def.targetCategory === 'all_gear') return true;
    if (def.targetCategory === 'weapon') return isEnchantableWeapon(id);
    if (def.targetCategory === 'tool') return isEnchantableTool(id);
    if (def.targetCategory === 'armor') return isEnchantableArmorOrShield(id);
    return false;
  });
}

export function getEnchantLevel(
  enchants: EnchantsMap | undefined,
  itemId: ItemId | null,
  enchantId: EnchantId
): number {
  if (!enchants || typeof itemId !== 'string') return 0;
  return enchants[itemId]?.[enchantId] ?? 0;
}

export function getEnchantedWeaponBonusDamage(enchants: EnchantsMap | undefined, itemId: ItemId | null): number {
  const sharp = getEnchantLevel(enchants, itemId, 'sharpness');
  const fire = getEnchantLevel(enchants, itemId, 'fire_aspect');
  return sharp * 3.5 + fire * 2.0;
}

export function getEnchantedMiningMultiplier(enchants: EnchantsMap | undefined, itemId: ItemId | null): number {
  const eff = getEnchantLevel(enchants, itemId, 'efficiency');
  return 1 + eff * 0.45;
}

export function getEnchantedArmorBonus(
  enchants: EnchantsMap | undefined,
  equippedIds: (ItemId | null | undefined)[]
): number {
  let bonus = 0;
  for (const id of equippedIds) {
    if (!id) continue;
    bonus += getEnchantLevel(enchants, id, 'protection') * 1.5;
  }
  return Math.round(bonus);
}

export function shouldConsumeDurabilityWithUnbreaking(
  enchants: EnchantsMap | undefined,
  itemId: ItemId | null,
  roll = Math.random()
): boolean {
  const level = getEnchantLevel(enchants, itemId, 'unbreaking');
  if (level <= 0) return true;
  // Level 1: 70% consume, Level 2: 50% consume, Level 3: 32% consume
  const consumeChance = Math.max(0.28, 1 - level * 0.25);
  return roll < consumeChance;
}

export function formatEnchantsLabel(enchants: EnchantsMap | undefined, itemId: ItemId | null): string {
  if (!enchants || typeof itemId !== 'string') return '';
  const map = enchants[itemId];
  if (!map) return '';
  const parts: string[] = [];
  for (const def of ENCHANT_DEFS) {
    const lvl = map[def.id];
    if (lvl && lvl > 0) parts.push(`${def.name} ${lvl}`);
  }
  return parts.join(' · ');
}
