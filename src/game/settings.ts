import { DEFAULT_KEYBINDS, KeybindMap, normalizeKeybinds } from './progression';
import { GraphicsQuality, ItemId, ITEM_MAP } from './types';

export type GameMode = 'survival' | 'creative';
export type FpsCapOption = 0 | 60 | 30;

export interface UserSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  mouseSensitivity: number; // 0.3..2.5
  nightBrightness: number; // 0.2..1.5
  fpsCap: FpsCapOption;
  drawDistance: number; // 2..6 chunks
  graphicsQuality: GraphicsQuality;
  mobileControls: boolean;
  pinnedRecipes: string[];
  keybinds: KeybindMap;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  masterVolume: 0.85,
  musicVolume: 0.42,
  sfxVolume: 0.85,
  mouseSensitivity: 1.0,
  nightBrightness: 1.0,
  fpsCap: 0,
  drawDistance: 3,
  graphicsQuality: 'ultra',
  mobileControls: false,
  pinnedRecipes: [],
  keybinds: { ...DEFAULT_KEYBINDS },
};

export function clampUserSettings(partial: Partial<UserSettings> | null | undefined): UserSettings {
  const s = partial ?? {};
  const num = (v: unknown, fallback: number, min: number, max: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
  const fpsCapRaw = s.fpsCap;
  const fpsCap: FpsCapOption = fpsCapRaw === 30 || fpsCapRaw === 60 || fpsCapRaw === 0 ? fpsCapRaw : DEFAULT_USER_SETTINGS.fpsCap;
  const pinnedRecipes = Array.isArray(s.pinnedRecipes)
    ? Array.from(new Set(s.pinnedRecipes.filter((id): id is string => typeof id === 'string' && id.length > 0))).slice(0, 12)
    : [];
  return {
    masterVolume: num(s.masterVolume, DEFAULT_USER_SETTINGS.masterVolume, 0, 1),
    musicVolume: num(s.musicVolume, DEFAULT_USER_SETTINGS.musicVolume, 0, 1),
    sfxVolume: num(s.sfxVolume, DEFAULT_USER_SETTINGS.sfxVolume, 0, 1),
    mouseSensitivity: num(s.mouseSensitivity, DEFAULT_USER_SETTINGS.mouseSensitivity, 0.3, 2.5),
    nightBrightness: num(s.nightBrightness, DEFAULT_USER_SETTINGS.nightBrightness, 0.2, 1.5),
    fpsCap,
    drawDistance: Math.round(num(s.drawDistance, DEFAULT_USER_SETTINGS.drawDistance, 2, 6)),
    graphicsQuality: s.graphicsQuality === 'balanced' ? 'balanced' : 'ultra',
    mobileControls: Boolean(s.mobileControls),
    pinnedRecipes,
    keybinds: normalizeKeybinds(s.keybinds),
  };
}

export interface WorldWaypoint {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  color: string;
  isDeath?: boolean;
}

export const WAYPOINT_COLORS: readonly string[] = [
  '#38bdf8',
  '#4ade80',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#fb923c',
];

export function createWaypoint(
  name: string,
  x: number,
  y: number,
  z: number,
  color = WAYPOINT_COLORS[0]
): WorldWaypoint {
  const cleanName = name.trim().slice(0, 24) || 'Điểm đánh dấu';
  return {
    id: `wp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    x: Math.round(x),
    y: Math.round(y),
    z: Math.round(z),
    color,
  };
}

export function mergeDeathWaypoint(
  existing: WorldWaypoint[],
  x: number,
  y: number,
  z: number
): WorldWaypoint[] {
  const withoutOldDeath = existing.filter((w) => !w.isDeath);
  return [
    ...withoutOldDeath,
    {
      id: 'death_marker',
      name: 'Nơi gục ngã',
      x: Math.round(x),
      y: Math.round(y),
      z: Math.round(z),
      color: '#ef4444',
      isDeath: true,
    },
  ];
}

export interface WorldSlotMeta {
  id: string;
  name: string;
  seed: number;
  mode: GameMode;
  updatedAt: number;
  blocksMined: number;
  daysSurvived: number;
}

export function parseSeedInput(input: string | number | undefined): number {
  if (typeof input === 'number' && Number.isFinite(input)) {
    return (Math.abs(Math.floor(input)) % 2147483647) || 20261229;
  }
  const str = String(input ?? '').trim();
  if (!str) {
    return Math.floor(Math.random() * 99999999) + 1;
  }
  if (/^-?\d+$/.test(str)) {
    return (Math.abs(parseInt(str, 10)) % 2147483647) || 20261229;
  }
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 2147483647 || 20261229;
}

export function getEffectiveFrameIntervalMs(fpsCap: FpsCapOption): number {
  if (fpsCap === 30) return 1000 / 30;
  if (fpsCap === 60) return 1000 / 60;
  return 0;
}

/**
 * Prioritize chunk generation & meshing by radial distance AND camera look-direction alignment
 * so blocks directly ahead of the player always render before terrain behind them.
 */
export function prioritizeChunkCoords(
  coords: { cx: number; cz: number }[],
  playerChunkX: number,
  playerChunkZ: number,
  lookDirX: number,
  lookDirZ: number
): { cx: number; cz: number }[] {
  const dirLen = Math.hypot(lookDirX, lookDirZ);
  const nx = dirLen > 0.001 ? lookDirX / dirLen : 0;
  const nz = dirLen > 0.001 ? lookDirZ / dirLen : 0;
  return [...coords].sort((a, b) => {
    const adx = a.cx - playerChunkX;
    const adz = a.cz - playerChunkZ;
    const bdx = b.cx - playerChunkX;
    const bdz = b.cz - playerChunkZ;
    const aDist = Math.hypot(adx, adz);
    const bDist = Math.hypot(bdx, bdz);
    const aDot = aDist > 0.01 ? (adx * nx + adz * nz) / aDist : 1;
    const bDot = bDist > 0.01 ? (bdx * nx + bdz * nz) / bDist : 1;
    // Closest ring always first; within similar distance, favor chunks in front of camera
    const aScore = aDist - aDot * 0.85;
    const bScore = bDist - bDot * 0.85;
    return aScore - bScore;
  });
}

const ITEM_TYPE_ORDER: Record<string, number> = {
  tool: 0,
  shield: 1,
  armor: 2,
  food: 3,
  block: 4,
  item: 5,
};

export function sortInventoryEntries(
  inventory: Record<string, number>
): { id: ItemId; count: number }[] {
  const entries = Object.entries(inventory)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => {
      const numeric = Number(key);
      const id = (Number.isNaN(numeric) ? key : numeric) as ItemId;
      return { id, count, def: ITEM_MAP.get(id) };
    })
    .filter((e) => Boolean(e.def));

  entries.sort((a, b) => {
    const orderA = ITEM_TYPE_ORDER[a.def!.type] ?? 9;
    const orderB = ITEM_TYPE_ORDER[b.def!.type] ?? 9;
    if (orderA !== orderB) return orderA - orderB;
    return a.def!.name.localeCompare(b.def!.name, 'vi');
  });

  return entries.map(({ id, count }) => ({ id, count }));
}

export function swapOrAssignToolbarSlot(
  slots: (ItemId | null)[],
  sourceSlot: number,
  targetSlot: number
): (ItemId | null)[] {
  const next = slots.slice(0, 9);
  while (next.length < 9) next.push(null);
  if (
    sourceSlot < 0 ||
    sourceSlot >= 9 ||
    targetSlot < 0 ||
    targetSlot >= 9 ||
    sourceSlot === targetSlot
  ) {
    return next;
  }
  const tmp = next[sourceSlot];
  next[sourceSlot] = next[targetSlot];
  next[targetSlot] = tmp;
  return next;
}
