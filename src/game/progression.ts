export interface XpState {
  xp: number;
  level: number;
}

export interface XpGainResult extends XpState {
  leveledUp: boolean;
  levelsGained: number;
  xpToNext: number;
}

export function getXpForNextLevel(level: number): number {
  const safeLvl = Math.max(1, Math.floor(level));
  return 20 + (safeLvl - 1) * 15;
}

export function addXp(state: XpState, amount: number): XpGainResult {
  let level = Math.max(1, Math.floor(state.level || 1));
  let xp = Math.max(0, (state.xp || 0) + Math.max(0, Math.floor(amount)));
  let levelsGained = 0;

  while (xp >= getXpForNextLevel(level)) {
    xp -= getXpForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return {
    xp,
    level,
    leveledUp: levelsGained > 0,
    levelsGained,
    xpToNext: getXpForNextLevel(level),
  };
}

/** Mining speed bonus from XP level: +3% per level above 1, capped at +45%. */
export function getMiningSpeedBonusFromLevel(level: number): number {
  const lvl = Math.max(1, Math.floor(level));
  return Math.min(0.45, (lvl - 1) * 0.03);
}

/** Combat damage bonus from XP level: +1 damage every 4 levels (cap +6). */
export function getCombatBonusFromLevel(level: number): number {
  const lvl = Math.max(1, Math.floor(level));
  return Math.min(6, Math.floor((lvl - 1) / 4));
}

/** Chance to gain +1 bonus item when crafting: 3% per level above 1, capped at 35%. */
export function getCraftBonusChance(level: number): number {
  const lvl = Math.max(1, Math.floor(level));
  return Math.min(0.35, Math.max(0, (lvl - 1) * 0.03));
}

/** Computes Survival fall damage. Water, flying, creative, or short drops (<= 3.5) deal 0; hay bales halve damage. */
export function computeFallDamage(
  fallDistance: number,
  isCreative: boolean,
  isFlying: boolean,
  landedInWater: boolean,
  landedOnHayBale = false
): number {
  if (isCreative || isFlying || landedInWater) return 0;
  if (!Number.isFinite(fallDistance) || fallDistance <= 3.5) return 0;
  const raw = Math.max(1, Math.min(10, Math.floor(fallDistance - 3)));
  return landedOnHayBale ? Math.max(1, Math.floor(raw * 0.5)) : raw;
}

export const SPRINT_FOOD_DRAIN_PER_SEC = 0.24;

export function canSprintWithFood(food: number, isCreative: boolean): boolean {
  if (isCreative) return true;
  return food > 1.2;
}

/** Rotatable block facing index: 0 = North (-Z), 1 = East (+X), 2 = South (+Z), 3 = West (-X). */
export type BlockFacing = 0 | 1 | 2 | 3;

export function yawToBlockFacing(yaw: number): BlockFacing {
  // Normalize angle to [0, 2*PI)
  const twoPi = Math.PI * 2;
  const norm = ((yaw % twoPi) + twoPi) % twoPi;
  // Camera looks along (-sin(yaw), -cos(yaw))
  const lx = -Math.sin(norm);
  const lz = -Math.cos(norm);
  if (Math.abs(lx) >= Math.abs(lz)) {
    return lx > 0 ? 1 : 3;
  }
  return lz > 0 ? 2 : 0;
}

/** Rotates an axis-aligned unit sub-box [0..1]^3 around Y center (0.5, y, 0.5) by 90deg * facing. */
export function rotateBoxForFacing(
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number,
  facing: BlockFacing
): [number, number, number, number, number, number] {
  if (facing === 0) return [minX, minY, minZ, maxX, maxY, maxZ];
  if (facing === 1) {
    // 90 deg CW around Y (North -> East): (x, z) -> (1 - z, x)
    return [1 - maxZ, minY, minX, 1 - minZ, maxY, maxX];
  }
  if (facing === 2) {
    // 180 deg: (x, z) -> (1 - x, 1 - z)
    return [1 - maxX, minY, 1 - maxZ, 1 - minX, maxY, 1 - minZ];
  }
  // 270 deg CW (North -> West): (x, z) -> (z, 1 - x)
  return [minZ, minY, 1 - maxX, maxZ, maxY, 1 - minX];
}

export type KeybindAction =
  | 'fly'
  | 'crafting'
  | 'furnace'
  | 'camera'
  | 'mute'
  | 'graphics'
  | 'pause';

export type KeybindMap = Record<KeybindAction, string>;

export const DEFAULT_KEYBINDS: KeybindMap = {
  fly: 'KeyF',
  crafting: 'KeyE',
  furnace: 'KeyR',
  camera: 'KeyV',
  mute: 'KeyM',
  graphics: 'KeyG',
  pause: 'KeyP',
};

export const KEYBIND_LABELS: Record<KeybindAction, string> = {
  fly: 'Bay (Sáng tạo)',
  crafting: 'Túi đồ / Chế tạo',
  furnace: 'Mở Lò Nung',
  camera: 'Đổi góc nhìn',
  mute: 'Tắt / Bật tiếng',
  graphics: 'Đổi đồ họa',
  pause: 'Tạm dừng',
};

export const KEYBIND_ACTIONS: readonly KeybindAction[] = [
  'fly',
  'crafting',
  'furnace',
  'camera',
  'mute',
  'graphics',
  'pause',
];

export function normalizeKeybinds(raw?: Partial<KeybindMap> | null): KeybindMap {
  const out: KeybindMap = { ...DEFAULT_KEYBINDS };
  if (!raw || typeof raw !== 'object') return out;
  for (const action of KEYBIND_ACTIONS) {
    const val = raw[action];
    if (typeof val === 'string' && val.length > 0 && val.length <= 24) {
      out[action] = val;
    }
  }
  return out;
}

export function formatKeyCode(code: string): string {
  if (!code) return '?';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'Space') return 'Space';
  if (code === 'Escape') return 'Esc';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'Tab') return 'Tab';
  return code;
}

export function sanitizeSignText(raw: string): string {
  return String(raw ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .slice(0, 2)
    .map((line) => line.trim().slice(0, 30))
    .join('\n')
    .slice(0, 61);
}
