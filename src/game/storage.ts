import { ArmorEquipment, createEmptyEquipment } from './armor';
import type { EnchantsMap } from './enchanting';
import {
  clampUserSettings,
  DEFAULT_USER_SETTINGS,
  GameMode,
  UserSettings,
  WorldSlotMeta,
  WorldWaypoint,
} from './settings';
import { DimensionType, FurnaceSnapshot, ItemId, WeatherType } from './types';

export const SAVE_STORAGE_KEY = 'webcraft_v5_save_v1';
export const LEGACY_STORAGE_KEY = 'webcraft_saved_world_v1';
export const WORLD_SLOTS_INDEX_KEY = 'webcraft_v5_slots_v1';
export const ACTIVE_WORLD_KEY = 'webcraft_v5_active_world_v1';
export const SETTINGS_STORAGE_KEY = 'webcraft_v5_settings_v1';
export const DEFAULT_WORLD_ID = 'slot_default';

export interface SavedWorldData {
  version: 1;
  savedAt: number;
  spawnX: number;
  spawnY: number;
  spawnZ: number;
  spawnYaw: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  hp: number;
  food: number;
  timeOfDay: number;
  blocksMined: number;
  mobsDefeated: number;
  inventory: Record<string, number>;
  toolbarSlots: (ItemId | null)[];
  activeSlot: number;
  equipment: ArmorEquipment;
  durability: Record<string, number>;
  modifiedBlocks: Record<string, number>;
  furnaces: Record<string, FurnaceSnapshot>;
  chests: Record<string, Record<string, number>>;
  nightBrightness?: number;
  dimension?: DimensionType;
  enchants?: EnchantsMap;
  oxygen?: number;
  weather?: WeatherType;
  worldId?: string;
  worldName?: string;
  seed?: number;
  mode?: GameMode;
  waypoints?: WorldWaypoint[];
  xp?: number;
  level?: number;
  signs?: Record<string, string>;
  blockFacing?: Record<string, number>;
}

function getWorldKey(worldId: string): string {
  return worldId === DEFAULT_WORLD_ID ? SAVE_STORAGE_KEY : `webcraft_v5_world_${worldId}`;
}

export function serializeSaveData(data: SavedWorldData): string {
  return JSON.stringify(data);
}

export function parseSaveData(raw: string | null): SavedWorldData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedWorldData>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      typeof parsed.spawnX !== 'number' ||
      typeof parsed.spawnZ !== 'number' ||
      typeof parsed.playerX !== 'number' ||
      typeof parsed.playerY !== 'number' ||
      typeof parsed.playerZ !== 'number' ||
      !parsed.inventory ||
      !Array.isArray(parsed.toolbarSlots)
    ) {
      return null;
    }
    const mode: GameMode = parsed.mode === 'creative' ? 'creative' : 'survival';
    const waypoints: WorldWaypoint[] = Array.isArray(parsed.waypoints)
      ? parsed.waypoints.filter(
          (w): w is WorldWaypoint =>
            Boolean(w) &&
            typeof w.id === 'string' &&
            typeof w.name === 'string' &&
            typeof w.x === 'number' &&
            typeof w.z === 'number'
        )
      : [];
    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      spawnX: parsed.spawnX,
      spawnY: typeof parsed.spawnY === 'number' ? parsed.spawnY : 144,
      spawnZ: parsed.spawnZ,
      spawnYaw: typeof parsed.spawnYaw === 'number' ? parsed.spawnYaw : 0,
      playerX: parsed.playerX,
      playerY: parsed.playerY,
      playerZ: parsed.playerZ,
      hp: typeof parsed.hp === 'number' ? Math.max(1, Math.min(10, parsed.hp)) : 10,
      food: typeof parsed.food === 'number' ? Math.max(0, Math.min(10, parsed.food)) : 10,
      timeOfDay: typeof parsed.timeOfDay === 'number' ? parsed.timeOfDay : 0.55,
      blocksMined: typeof parsed.blocksMined === 'number' ? parsed.blocksMined : 0,
      mobsDefeated: typeof parsed.mobsDefeated === 'number' ? parsed.mobsDefeated : 0,
      inventory: parsed.inventory,
      toolbarSlots: parsed.toolbarSlots.slice(0, 9),
      activeSlot: typeof parsed.activeSlot === 'number' ? Math.max(0, Math.min(8, parsed.activeSlot)) : 0,
      equipment: parsed.equipment ? { ...createEmptyEquipment(), ...parsed.equipment } : createEmptyEquipment(),
      durability: parsed.durability && typeof parsed.durability === 'object' ? parsed.durability : {},
      modifiedBlocks: parsed.modifiedBlocks && typeof parsed.modifiedBlocks === 'object' ? parsed.modifiedBlocks : {},
      furnaces: parsed.furnaces && typeof parsed.furnaces === 'object' ? parsed.furnaces : {},
      chests: parsed.chests && typeof parsed.chests === 'object' ? parsed.chests : {},
      nightBrightness: typeof parsed.nightBrightness === 'number' ? Math.max(0.2, Math.min(1.5, parsed.nightBrightness)) : 1.0,
      dimension: parsed.dimension === 'nether' ? 'nether' : 'overworld',
      enchants: parsed.enchants && typeof parsed.enchants === 'object' ? parsed.enchants : {},
      oxygen: typeof parsed.oxygen === 'number' ? Math.max(0, Math.min(10, parsed.oxygen)) : 10,
      weather: parsed.weather === 'rain' || parsed.weather === 'storm' ? parsed.weather : 'clear',
      worldId: typeof parsed.worldId === 'string' && parsed.worldId ? parsed.worldId : DEFAULT_WORLD_ID,
      worldName: typeof parsed.worldName === 'string' && parsed.worldName ? parsed.worldName : 'Thế Giới Chính',
      seed: typeof parsed.seed === 'number' && Number.isFinite(parsed.seed) ? parsed.seed : 20261229,
      mode,
      waypoints,
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, Math.floor(parsed.xp)) : 0,
      level: typeof parsed.level === 'number' && Number.isFinite(parsed.level) ? Math.max(1, Math.floor(parsed.level)) : 1,
      signs: parsed.signs && typeof parsed.signs === 'object' ? parsed.signs : {},
      blockFacing: parsed.blockFacing && typeof parsed.blockFacing === 'object' ? parsed.blockFacing : {},
    };
  } catch {
    return null;
  }
}

export function listWorldSlots(): WorldSlotMeta[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(WORLD_SLOTS_INDEX_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) {
        return arr.filter((s): s is WorldSlotMeta => Boolean(s && typeof s.id === 'string'));
      }
    }
    const legacy = loadSavedGame(DEFAULT_WORLD_ID);
    if (legacy) {
      const slot: WorldSlotMeta = {
        id: DEFAULT_WORLD_ID,
        name: legacy.worldName ?? 'Thế Giới Chính',
        seed: legacy.seed ?? 20261229,
        mode: legacy.mode ?? 'survival',
        updatedAt: legacy.savedAt,
        blocksMined: legacy.blocksMined,
        daysSurvived: Math.max(1, Math.floor(legacy.timeOfDay / (Math.PI * 2)) + 1),
      };
      saveWorldSlotsIndex([slot]);
      return [slot];
    }
  } catch {
    // Ignore restricted storage errors
  }
  return [];
}

function saveWorldSlotsIndex(slots: WorldSlotMeta[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(WORLD_SLOTS_INDEX_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage errors
  }
}

export function getActiveWorldId(): string {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_WORLD_ID;
    return window.localStorage.getItem(ACTIVE_WORLD_KEY) || DEFAULT_WORLD_ID;
  } catch {
    return DEFAULT_WORLD_ID;
  }
}

export function setActiveWorldId(id: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ACTIVE_WORLD_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedGame(worldId?: string): SavedWorldData | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const id = worldId ?? getActiveWorldId();
    return parseSaveData(window.localStorage.getItem(getWorldKey(id)));
  } catch {
    return null;
  }
}

export function saveGameToStorage(data: SavedWorldData): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const worldId = data.worldId || DEFAULT_WORLD_ID;
    window.localStorage.setItem(getWorldKey(worldId), serializeSaveData(data));
    setActiveWorldId(worldId);

    const existing = listWorldSlots();
    const meta: WorldSlotMeta = {
      id: worldId,
      name: data.worldName || 'Thế Giới Chính',
      seed: data.seed ?? 20261229,
      mode: data.mode ?? 'survival',
      updatedAt: data.savedAt,
      blocksMined: data.blocksMined,
      daysSurvived: Math.max(1, Math.floor(data.timeOfDay / (Math.PI * 2)) + 1),
    };
    const next = [meta, ...existing.filter((s) => s.id !== worldId)].slice(0, 12);
    saveWorldSlotsIndex(next);
    return true;
  } catch {
    return false;
  }
}

export function deleteWorldSlot(worldId: string): WorldSlotMeta[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    window.localStorage.removeItem(getWorldKey(worldId));
    const next = listWorldSlots().filter((s) => s.id !== worldId);
    saveWorldSlotsIndex(next);
    if (getActiveWorldId() === worldId) {
      setActiveWorldId(next[0]?.id ?? DEFAULT_WORLD_ID);
    }
    return next;
  } catch {
    return [];
  }
}

export function clearSavedGame(worldId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(getWorldKey(worldId ?? getActiveWorldId()));
  } catch {
    // Ignore storage errors inside restricted sandboxes
  }
}

export function clearAllWorldSlots(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const slots = listWorldSlots();
    for (const s of slots) {
      window.localStorage.removeItem(getWorldKey(s.id));
    }
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    window.localStorage.removeItem(WORLD_SLOTS_INDEX_KEY);
    window.localStorage.removeItem(ACTIVE_WORLD_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadUserSettings(): UserSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_USER_SETTINGS;
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_SETTINGS;
    return clampUserSettings(JSON.parse(raw) as Partial<UserSettings>);
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clampUserSettings(settings)));
  } catch {
    // Ignore storage errors
  }
}
