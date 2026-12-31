import { isLilyPadBlock, isNonSolidFlora, isWaterBlock } from './noise';
import { BLOCKS, BlockId } from './types';

export type FluidKind = 'water' | 'lava';

export const WATER_MAX_SPREAD = 7;
export const LAVA_MAX_SPREAD = 3;

export function getFluidKind(blockId: number): FluidKind | null {
  if (isWaterBlock(blockId)) return 'water';
  if (blockId === BLOCKS.LAVA) return 'lava';
  return null;
}

export function isFluidBlock(blockId: number): boolean {
  return getFluidKind(blockId) !== null;
}

export function canFluidReplace(blockId: number): boolean {
  if (blockId === BLOCKS.AIR) return true;
  if (blockId === BLOCKS.FALLEN_LEAF) return true;
  if (isNonSolidFlora(blockId) && blockId !== BLOCKS.TORCH) return true;
  if (isLilyPadBlock(blockId)) return false;
  return false;
}

/**
 * Returns the visual top offset (0..0.88) for a fluid block given its flow level.
 * level 0 = full source block; higher level = thinner flowing sheet.
 */
export function getFluidSurfaceHeight(kind: FluidKind, level: number): number {
  const maxSpread = kind === 'water' ? WATER_MAX_SPREAD : LAVA_MAX_SPREAD;
  const clamped = Math.max(0, Math.min(maxSpread, level));
  if (clamped === 0) return 0.86;
  const frac = 1 - clamped / (maxSpread + 1.25);
  return Math.max(0.18, 0.86 * frac);
}

/**
 * Returns the resulting solid block when flowing water and lava collide.
 * Water hitting lava source -> Obsidian; lava hitting water or flowing lava -> Stone (cobble).
 */
export function getFluidMixResult(targetKind: FluidKind, incomingKind: FluidKind, targetLevel: number): BlockId | null {
  if (targetKind === incomingKind) return null;
  if (targetKind === 'lava' && targetLevel === 0) return BLOCKS.OBSIDIAN;
  return BLOCKS.STONE;
}
