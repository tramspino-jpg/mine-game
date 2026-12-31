import { ItemId } from './types';

export type ArmorSlotKey = 'helmet' | 'chestplate' | 'leggings' | 'boots';

export interface ArmorEquipment {
  helmet: ItemId | null;
  chestplate: ItemId | null;
  leggings: ItemId | null;
  boots: ItemId | null;
  offhand: ItemId | null; // shield slot (left hand)
}

export interface ArmorMeta {
  slot: ArmorSlotKey;
  defense: number;
  tier: 'copper' | 'iron' | 'diamond';
}

export const ARMOR_ITEMS: Readonly<Record<string, ArmorMeta>> = {
  copper_helmet: { slot: 'helmet', defense: 2, tier: 'copper' },
  copper_chestplate: { slot: 'chestplate', defense: 3, tier: 'copper' },
  copper_leggings: { slot: 'leggings', defense: 2, tier: 'copper' },
  copper_boots: { slot: 'boots', defense: 1, tier: 'copper' },

  iron_helmet: { slot: 'helmet', defense: 3, tier: 'iron' },
  iron_chestplate: { slot: 'chestplate', defense: 5, tier: 'iron' },
  iron_leggings: { slot: 'leggings', defense: 4, tier: 'iron' },
  iron_boots: { slot: 'boots', defense: 2, tier: 'iron' },

  diamond_helmet: { slot: 'helmet', defense: 4, tier: 'diamond' },
  diamond_chestplate: { slot: 'chestplate', defense: 7, tier: 'diamond' },
  diamond_leggings: { slot: 'leggings', defense: 6, tier: 'diamond' },
  diamond_boots: { slot: 'boots', defense: 3, tier: 'diamond' },
};

export const SHIELD_MITIGATION: Readonly<Record<string, number>> = {
  copper_shield: 0.72,
  iron_shield: 0.9,
};

export function createEmptyEquipment(): ArmorEquipment {
  return {
    helmet: null,
    chestplate: null,
    leggings: null,
    boots: null,
    offhand: null,
  };
}

export function getArmorMeta(id: ItemId | null): ArmorMeta | null {
  if (id === null || typeof id !== 'string') return null;
  return ARMOR_ITEMS[id] ?? null;
}

export function isArmorItem(id: ItemId | null): boolean {
  return getArmorMeta(id) !== null;
}

export function isShieldItem(id: ItemId | null): boolean {
  if (id === null || typeof id !== 'string') return false;
  return id in SHIELD_MITIGATION;
}

export function getTotalArmorPoints(eq: ArmorEquipment): number {
  let pts = 0;
  for (const key of ['helmet', 'chestplate', 'leggings', 'boots'] as const) {
    const meta = getArmorMeta(eq[key]);
    if (meta) pts += meta.defense;
  }
  return Math.min(20, pts);
}

/**
 * Pure damage reduction helper factoring active left-hand shield block + total armor points (0..20).
 * Maximum armor (20 pts = full Diamond) reduces damage by 76%; holding Iron Shield blocks 90% of blockable hits.
 */
export function computeDamageAfterArmorAndShield(
  rawDamage: number,
  eq: ArmorEquipment,
  isBlocking: boolean,
  blockable = true
): { finalDamage: number; blocked: boolean } {
  let dmg = rawDamage;
  let blocked = false;

  if (blockable && isBlocking && eq.offhand && typeof eq.offhand === 'string') {
    const mit = SHIELD_MITIGATION[eq.offhand] ?? 0;
    if (mit > 0) {
      dmg *= 1 - mit;
      blocked = true;
    }
  }

  const armorPts = getTotalArmorPoints(eq);
  if (armorPts > 0) {
    // Up to 76% mitigation at 20 armor points
    const reduction = (armorPts / 20) * 0.76;
    dmg *= 1 - reduction;
  }

  const finalDamage = blocked ? Math.max(0, Math.round(dmg * 10) / 10) : Math.max(0.25, Math.round(dmg * 10) / 10);
  return { finalDamage, blocked };
}
