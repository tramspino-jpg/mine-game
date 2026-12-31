import { ArmorEquipment, ArmorSlotKey, createEmptyEquipment, getArmorMeta, isShieldItem } from './armor';
import { ENCHANT_BY_ID, EnchantId, EnchantsMap, getApplicableEnchants } from './enchanting';
import { getFuelBurnTime, isCombustibleFuel } from './furnace';
import { RECIPE_BY_ID } from './recipes5000';
import { CraftingRecipe, ItemId, ITEM_MAP, TradeOffer, VILLAGER_TRADES } from './types';

export interface InventoryState {
  inventory: Record<string, number>;
  toolbarSlots: (ItemId | null)[];
  activeSlot: number;
  equipment: ArmorEquipment;
  durability: Record<string, number>;
  enchants?: EnchantsMap;
}

export function createInitialInventory(): InventoryState {
  return {
    inventory: {},
    toolbarSlots: Array<ItemId | null>(9).fill(null),
    activeSlot: 0,
    equipment: createEmptyEquipment(),
    durability: {},
    enchants: {},
  };
}

export function getItemCount(inventory: Record<string, number>, id: ItemId): number {
  return inventory[String(id)] ?? 0;
}

export function addItemToInventory(state: InventoryState, id: ItemId, count = 1): InventoryState {
  const key = String(id);
  const nextInventory = {
    ...state.inventory,
    [key]: (state.inventory[key] ?? 0) + count,
  };
  const nextToolbar = [...state.toolbarSlots];
  const def = ITEM_MAP.get(id);
  if (def && def.type !== 'armor' && def.type !== 'shield' && !nextToolbar.includes(id)) {
    const emptyIdx = nextToolbar.indexOf(null);
    if (emptyIdx !== -1) {
      nextToolbar[emptyIdx] = id;
    }
  }
  return {
    ...state,
    inventory: nextInventory,
    toolbarSlots: nextToolbar,
  };
}

export function consumeItemFromInventory(state: InventoryState, id: ItemId, count = 1): InventoryState | null {
  const key = String(id);
  const current = state.inventory[key] ?? 0;
  if (current < count) return null;

  const remaining = current - count;
  const nextInventory = { ...state.inventory };
  const nextToolbar = [...state.toolbarSlots];

  if (remaining <= 0) {
    delete nextInventory[key];
    for (let i = 0; i < nextToolbar.length; i++) {
      if (nextToolbar[i] === id) nextToolbar[i] = null;
    }
  } else {
    nextInventory[key] = remaining;
  }

  return {
    ...state,
    inventory: nextInventory,
    toolbarSlots: nextToolbar,
  };
}

export function equipArmorOrShield(state: InventoryState, itemId: ItemId): InventoryState | null {
  if (getItemCount(state.inventory, itemId) <= 0) return null;

  if (isShieldItem(itemId)) {
    return {
      ...state,
      equipment: {
        ...state.equipment,
        offhand: itemId,
      },
    };
  }

  const meta = getArmorMeta(itemId);
  if (!meta) return null;
  return {
    ...state,
    equipment: {
      ...state.equipment,
      [meta.slot]: itemId,
    },
  };
}

export function unequipSlot(state: InventoryState, slot: ArmorSlotKey | 'offhand'): InventoryState {
  return {
    ...state,
    equipment: {
      ...state.equipment,
      [slot]: null,
    },
  };
}

export function canCraftRecipe(inventory: Record<string, number>, recipe: CraftingRecipe): boolean {
  return recipe.ingredients.every((ing) => getItemCount(inventory, ing.id) >= ing.count);
}

export function craftRecipe(state: InventoryState, recipeId: string): InventoryState | null {
  const recipe = RECIPE_BY_ID.get(recipeId);
  if (!recipe || !canCraftRecipe(state.inventory, recipe)) return null;

  let next: InventoryState = state;
  for (const ing of recipe.ingredients) {
    const consumed = consumeItemFromInventory(next, ing.id, ing.count);
    if (!consumed) return null;
    next = consumed;
  }
  return addItemToInventory(next, recipe.outputId, recipe.outputCount);
}

export function canExecuteTrade(inventory: Record<string, number>, offer: TradeOffer): boolean {
  return getItemCount(inventory, offer.costId) >= offer.costCount;
}

export function executeTrade(state: InventoryState, tradeId: string): InventoryState | null {
  const offer = VILLAGER_TRADES.find((t) => t.id === tradeId);
  if (!offer || !canExecuteTrade(state.inventory, offer)) return null;
  const consumed = consumeItemFromInventory(state, offer.costId, offer.costCount);
  if (!consumed) return null;
  return addItemToInventory(consumed, offer.rewardId, offer.rewardCount);
}

export function assignToolbarSlot(state: InventoryState, slotIndex: number, itemId: ItemId): InventoryState {
  if (slotIndex < 0 || slotIndex >= state.toolbarSlots.length) return state;
  if (getItemCount(state.inventory, itemId) <= 0 && ITEM_MAP.get(itemId)?.type !== 'tool') return state;
  const nextToolbar = [...state.toolbarSlots];
  const existingIdx = nextToolbar.indexOf(itemId);
  if (existingIdx !== -1 && existingIdx !== slotIndex) {
    nextToolbar[existingIdx] = nextToolbar[slotIndex];
  }
  nextToolbar[slotIndex] = itemId;
  return {
    ...state,
    toolbarSlots: nextToolbar,
    activeSlot: slotIndex,
  };
}

export function getAvailableFuels(inventory: Record<string, number>): { id: ItemId; count: number; burnTime: number }[] {
  const fuels: { id: ItemId; count: number; burnTime: number }[] = [];
  for (const [k, count] of Object.entries(inventory)) {
    if (count <= 0) continue;
    const id: ItemId = /^\d+$/.test(k) ? (Number(k) as ItemId) : (k as ItemId);
    if (isCombustibleFuel(id)) {
      fuels.push({ id, count, burnTime: getFuelBurnTime(id) });
    }
  }
  fuels.sort((a, b) => a.burnTime - b.burnTime);
  return fuels;
}

export function enchantInventoryItem(
  state: InventoryState,
  itemId: ItemId,
  enchantId: EnchantId
): InventoryState | null {
  if (getItemCount(state.inventory, itemId) <= 0) return null;
  const def = ENCHANT_BY_ID.get(enchantId);
  if (!def) return null;
  const applicable = getApplicableEnchants(itemId);
  if (!applicable.some((a) => a.id === enchantId)) return null;

  const currentMap = state.enchants ?? {};
  const itemEnchants = currentMap[String(itemId)] ?? {};
  const curLevel = itemEnchants[enchantId] ?? 0;
  if (curLevel >= def.maxLevel) return null;

  if (getItemCount(state.inventory, def.gemId) < def.gemCost) return null;
  const consumed = consumeItemFromInventory(state, def.gemId, def.gemCost);
  if (!consumed) return null;

  return {
    ...consumed,
    enchants: {
      ...(consumed.enchants ?? currentMap),
      [String(itemId)]: {
        ...itemEnchants,
        [enchantId]: curLevel + 1,
      },
    },
  };
}

export function depositAllItemsToChest(
  state: InventoryState,
  chestItems: Record<string, number>
): { nextState: InventoryState; nextChest: Record<string, number>; movedCount: number } {
  let nextState = state;
  const nextChest = { ...chestItems };
  let movedCount = 0;

  for (const [k, rawCount] of Object.entries(state.inventory)) {
    const count = rawCount ?? 0;
    if (count <= 0) continue;
    const id: ItemId = /^\d+$/.test(k) ? (Number(k) as ItemId) : (k as ItemId);
    // Keep currently equipped armor/offhand and the active hotbar item untouched if desired, or deposit non-active items cleanly
    const isEquipped =
      state.equipment.helmet === id ||
      state.equipment.chestplate === id ||
      state.equipment.leggings === id ||
      state.equipment.boots === id ||
      state.equipment.offhand === id;
    if (isEquipped || state.toolbarSlots[state.activeSlot] === id) continue;

    const consumed = consumeItemFromInventory(nextState, id, count);
    if (consumed) {
      nextState = consumed;
      nextChest[k] = (nextChest[k] ?? 0) + count;
      movedCount += count;
    }
  }
  return { nextState, nextChest, movedCount };
}

export function withdrawAllItemsFromChest(
  state: InventoryState,
  chestItems: Record<string, number>
): { nextState: InventoryState; nextChest: Record<string, number>; movedCount: number } {
  let nextState = state;
  const nextChest = { ...chestItems };
  let movedCount = 0;

  for (const [k, rawCount] of Object.entries(chestItems)) {
    const count = rawCount ?? 0;
    if (count <= 0) continue;
    const id: ItemId = /^\d+$/.test(k) ? (Number(k) as ItemId) : (k as ItemId);
    nextState = addItemToInventory(nextState, id, count);
    delete nextChest[k];
    movedCount += count;
  }
  return { nextState, nextChest, movedCount };
}

