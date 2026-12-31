import { ItemId } from './types';

export const TOOL_MAX_DURABILITY: Readonly<Record<string, number>> = {
  // Pickaxes
  pickaxe: 132,
  copper_pickaxe: 190,
  iron_pickaxe: 250,
  gold_pickaxe: 96,
  diamond_pickaxe: 1560,
  // Axes
  axe: 132,
  copper_axe: 190,
  iron_axe: 250,
  gold_axe: 96,
  diamond_axe: 1560,
  // Shovels
  shovel: 250,
  copper_shovel: 190,
  gold_shovel: 96,
  diamond_shovel: 1560,
  // Swords & Bow
  sword: 250,
  copper_sword: 190,
  gold_sword: 96,
  diamond_sword: 1560,
  bow: 320,
  // Hoes & Flint/Steel
  hoe: 132,
  iron_hoe: 250,
  flint_steel: 64,
  // Shields
  copper_shield: 220,
  iron_shield: 360,
  // Armor
  copper_helmet: 120,
  copper_chestplate: 175,
  copper_leggings: 160,
  copper_boots: 135,
  iron_helmet: 165,
  iron_chestplate: 240,
  iron_leggings: 225,
  iron_boots: 195,
  diamond_helmet: 363,
  diamond_chestplate: 528,
  diamond_leggings: 495,
  diamond_boots: 429,
};

export function getMaxDurability(id: ItemId | null): number {
  if (id === null || typeof id !== 'string') return 0;
  return TOOL_MAX_DURABILITY[id] ?? 0;
}

export function getItemDurability(durability: Record<string, number> | undefined, id: ItemId | null): number {
  const max = getMaxDurability(id);
  if (max <= 0 || id === null || typeof id !== 'string') return 0;
  const cur = durability?.[id];
  if (cur === undefined) return max;
  return Math.max(0, Math.min(max, cur));
}

export function getDurabilityRatio(durability: Record<string, number> | undefined, id: ItemId | null): number | null {
  const max = getMaxDurability(id);
  if (max <= 0) return null;
  return getItemDurability(durability, id) / max;
}

export function getDurabilityColor(ratio: number): string {
  if (ratio > 0.6) return '#4ade80';
  if (ratio > 0.3) return '#facc15';
  return '#f87171';
}

export function damageItemDurability(
  durability: Record<string, number>,
  id: ItemId,
  amount = 1
): { next: Record<string, number>; broken: boolean } {
  const max = getMaxDurability(id);
  if (max <= 0 || typeof id !== 'string') return { next: durability, broken: false };
  const current = durability[id] ?? max;
  const remaining = current - amount;
  const next = { ...durability };
  if (remaining <= 0) {
    delete next[id];
    return { next, broken: true };
  }
  next[id] = remaining;
  return { next, broken: false };
}
