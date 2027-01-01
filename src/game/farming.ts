import { BLOCKS, BlockId, ItemId } from './types';

export function isHoeTool(toolId: ItemId | null): boolean {
  return toolId === 'hoe' || toolId === 'iron_hoe';
}

export function isBoneMealItem(itemId: ItemId | null): boolean {
  return itemId === 'bone';
}

export function canTillBlock(blockId: BlockId): boolean {
  return (
    blockId === BLOCKS.DIRT ||
    blockId === BLOCKS.GRASS ||
    blockId === BLOCKS.SWAMP_GRASS ||
    blockId === BLOCKS.SAKURA_GRASS ||
    blockId === BLOCKS.SLEEP_DIRT ||
    blockId === BLOCKS.SLEEP_GRASS_RED ||
    blockId === BLOCKS.SLEEP_GRASS_ORANGE
  );
}

export function isFarmlandBlock(blockId: BlockId): boolean {
  return blockId === BLOCKS.FARMLAND || blockId === BLOCKS.FARMLAND_WET;
}

export function isWheatCropBlock(blockId: BlockId): boolean {
  return (
    blockId === BLOCKS.WHEAT_0 ||
    blockId === BLOCKS.WHEAT_1 ||
    blockId === BLOCKS.WHEAT_2 ||
    blockId === BLOCKS.WHEAT_3
  );
}

export function getNextWheatStage(blockId: BlockId): BlockId | null {
  switch (blockId) {
    case BLOCKS.WHEAT_0:
      return BLOCKS.WHEAT_1;
    case BLOCKS.WHEAT_1:
      return BLOCKS.WHEAT_2;
    case BLOCKS.WHEAT_2:
      return BLOCKS.WHEAT_3;
    default:
      return null;
  }
}

export function applyBoneMealToCrop(blockId: BlockId, roll = Math.random()): BlockId | null {
  if (blockId === BLOCKS.WHEAT_0) {
    return roll < 0.65 ? BLOCKS.WHEAT_2 : BLOCKS.WHEAT_1;
  }
  if (blockId === BLOCKS.WHEAT_1) {
    return roll < 0.7 ? BLOCKS.WHEAT_3 : BLOCKS.WHEAT_2;
  }
  if (blockId === BLOCKS.WHEAT_2) {
    return BLOCKS.WHEAT_3;
  }
  return null;
}

export function getWheatHarvestDrops(
  blockId: BlockId,
  roll = Math.random()
): { itemId: ItemId; count: number }[] {
  if (blockId === BLOCKS.WHEAT_3) {
    const extraSeeds = roll < 0.35 ? 3 : roll < 0.78 ? 2 : 1;
    return [
      { itemId: 'wheat', count: 1 },
      { itemId: 'wheat_seeds', count: extraSeeds },
    ];
  }
  if (isWheatCropBlock(blockId)) {
    return [{ itemId: 'wheat_seeds', count: 1 }];
  }
  return [];
}

export function getCropReplantOutcome(
  blockId: BlockId,
  roll = Math.random()
): { drops: { itemId: ItemId; count: number }[]; replantedBlock: BlockId } | null {
  if (blockId !== BLOCKS.WHEAT_3) return null;
  const extraSeeds = roll < 0.4 ? 2 : 1;
  return {
    drops: [
      { itemId: 'wheat', count: 1 },
      { itemId: 'wheat_seeds', count: extraSeeds },
    ],
    replantedBlock: BLOCKS.WHEAT_0,
  };
}
