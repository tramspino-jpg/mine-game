import { isLamp50Block } from './lamps50';
import { BLOCKS, ItemId } from './types';

export type SoundMaterial =
  | 'grass'
  | 'dirt'
  | 'stone'
  | 'wood'
  | 'leaves'
  | 'sand'
  | 'snow'
  | 'ice'
  | 'metal'
  | 'mud'
  | 'water'
  | 'nether';

export type SwordSwishTier = 'diamond' | 'iron' | 'gold' | 'copper' | 'light';

export interface NoiseSynthLayer {
  duration: number;
  filterType: BiquadFilterType;
  filterFreqStart: number;
  filterFreqEnd: number;
  filterQ: number;
  gainLevel: number;
}

export interface ToneSynthLayer {
  freqStart: number;
  freqEnd: number;
  duration: number;
  type: OscillatorType;
  gainLevel: number;
}

export interface MaterialSoundSpec {
  noise: NoiseSynthLayer;
  tone?: ToneSynthLayer;
  secondaryTone?: ToneSynthLayer;
}

export interface SwordSwishSpec {
  duration: number;
  noiseFilterQ: number;
  noiseFreqStart: number;
  noiseFreqPeak: number;
  noiseFreqEnd: number;
  noiseGain: number;
  bladeFreqStart: number;
  bladeFreqEnd: number;
  bladeGain: number;
  bladeType: OscillatorType;
  subFreqStart: number;
  subFreqEnd: number;
  subGain: number;
}

const WOOD_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.WOOD,
  BLOCKS.PLANKS,
  BLOCKS.MOSSY_LOG_X,
  BLOCKS.MOSSY_LOG_Z,
  BLOCKS.BIRCH_WOOD,
  BLOCKS.CRAFTING_TABLE,
  BLOCKS.SLEEP_WOOD,
  BLOCKS.SLEEP_LOG_X,
  BLOCKS.SLEEP_LOG_Z,
  BLOCKS.SLEEP_PLANKS,
  BLOCKS.BOOKSHELF,
  BLOCKS.CHEST,
  BLOCKS.LADDER,
  BLOCKS.WOOD_DOOR,
  BLOCKS.WOOD_DOOR_OPEN,
  BLOCKS.CAMPFIRE,
  BLOCKS.BEEHIVE,
  BLOCKS.PALM_WOOD,
  BLOCKS.SAKURA_WOOD,
  BLOCKS.SAKURA_PLANKS,
  BLOCKS.SHIPWRECK_WOOD,
  BLOCKS.SWAMP_WOOD,
  BLOCKS.SPRUCE_WOOD,
  BLOCKS.DARK_OAK_WOOD,
  BLOCKS.ACACIA_WOOD,
  BLOCKS.TORCH,
  BLOCKS.WALL_TORCH_N,
  BLOCKS.WALL_TORCH_S,
  BLOCKS.WALL_TORCH_E,
  BLOCKS.WALL_TORCH_W,
  BLOCKS.BED,
  BLOCKS.OAK_SLAB,
  BLOCKS.WOOD_FENCE,
  BLOCKS.WOOD_STAIRS,
  BLOCKS.SIGN_POST,
  BLOCKS.WOOD_CHAIR,
  BLOCKS.WOOD_TABLE,
  BLOCKS.BARREL_DECOR,
  319, 320, 321, 322, 323, 324, 325,
]);

const LEAF_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.LEAVES,
  BLOCKS.BIRCH_LEAVES,
  BLOCKS.SLEEP_LEAVES_YELLOW,
  BLOCKS.SLEEP_LEAVES_ORANGE,
  BLOCKS.SLEEP_LEAVES_RED,
  BLOCKS.SNOW_LEAVES,
  BLOCKS.PALM_LEAVES,
  BLOCKS.SAKURA_LEAVES,
  BLOCKS.SWAMP_LEAVES,
  BLOCKS.SPRUCE_LEAVES,
  BLOCKS.DARK_OAK_LEAVES,
  BLOCKS.ACACIA_LEAVES,
  BLOCKS.TALL_GRASS,
  BLOCKS.FERN,
  BLOCKS.FLOWER_POPPY,
  BLOCKS.FLOWER_DANDELION,
  BLOCKS.FLOWER_BLUEBELL,
  BLOCKS.REED,
  BLOCKS.MUSHROOM_RED,
  BLOCKS.MUSHROOM_BROWN,
  BLOCKS.LILY_PAD,
  BLOCKS.LILY_LOTUS,
  BLOCKS.VINES,
  BLOCKS.FALLEN_LEAF,
  BLOCKS.FALLEN_PETAL,
  BLOCKS.DEAD_BUSH,
  BLOCKS.TUMBLEWEED,
  BLOCKS.KELP,
  BLOCKS.SEAGRASS,
  BLOCKS.CORAL_PINK,
  BLOCKS.CORAL_BLUE,
  BLOCKS.COBWEB,
  BLOCKS.WHEAT_0,
  BLOCKS.WHEAT_1,
  BLOCKS.WHEAT_2,
  BLOCKS.WHEAT_3,
  BLOCKS.CACTUS,
  BLOCKS.PUMPKIN,
]);

const ICE_CRYSTAL_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.ICE,
  BLOCKS.PACKED_ICE,
  BLOCKS.BLUE_ICE,
  BLOCKS.ICE_SPIKE,
  BLOCKS.GLASS,
  BLOCKS.WINDOW_FRAME,
  BLOCKS.SEA_LANTERN,
  BLOCKS.GLOWSTONE,
  BLOCKS.DARK_CRYSTAL_LAMP,
  BLOCKS.DARK_CRYSTAL_ORE,
  BLOCKS.AMETHYST_BLOCK,
  BLOCKS.AMETHYST_CLUSTER,
  302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314,
  318, 333, 334, 335,
  BLOCKS.CRYSTAL_PILLAR,
  BLOCKS.QUARTZ_BLOCK,
  BLOCKS.QUARTZITE,
]);

const METAL_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.COPPER_BLOCK,
  BLOCKS.IRON_BLOCK,
  BLOCKS.GOLD_BLOCK,
  BLOCKS.DIAMOND_BLOCK,
  BLOCKS.EMERALD_BLOCK,
  BLOCKS.SILVER_BLOCK,
  BLOCKS.TITANIUM_BLOCK,
  BLOCKS.LANTERN,
  BLOCKS.SILVER_LANTERN,
  BLOCKS.TITANIUM_BEACON,
  BLOCKS.LAMP_POST,
  BLOCKS.RAIL,
  315, 332,
]);

const SNOW_SOFT_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.SNOW,
  BLOCKS.SNOW_GRASS,
  BLOCKS.CUSHION,
  BLOCKS.CARPET_RED,
  BLOCKS.HAY_BALE,
  BLOCKS.WOOL_WHITE,
  BLOCKS.WOOL_RED,
  BLOCKS.WOOL_ORANGE,
  BLOCKS.WOOL_YELLOW,
  BLOCKS.WOOL_GREEN,
  BLOCKS.WOOL_BLUE,
  BLOCKS.WOOL_PURPLE,
  BLOCKS.WOOL_BLACK,
]);

const SAND_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.SAND,
  BLOCKS.RED_SAND,
  BLOCKS.GRAVEL,
  BLOCKS.SEA_SNAIL,
  BLOCKS.SEASHELL,
]);

const MUD_BLOCKS: ReadonlySet<number> = new Set([BLOCKS.MUD, BLOCKS.CLAY]);

const NETHER_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.NETHERRACK,
  BLOCKS.NETHER_BRICKS,
  BLOCKS.SOUL_SAND,
  BLOCKS.QUARTZ_ORE,
  BLOCKS.NETHER_PORTAL,
  BLOCKS.MAGMA_BLOCK,
  BLOCKS.LAVA,
  BLOCKS.FIRE_ORE,
]);

const DIRT_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.DIRT,
  BLOCKS.SLEEP_DIRT,
  BLOCKS.FARMLAND,
  BLOCKS.FARMLAND_WET,
]);

const GRASS_BLOCKS: ReadonlySet<number> = new Set([
  BLOCKS.GRASS,
  BLOCKS.SWAMP_GRASS,
  BLOCKS.MOSS_BLOCK,
  BLOCKS.SLEEP_GRASS_RED,
  BLOCKS.SLEEP_GRASS_ORANGE,
  BLOCKS.SLEEP_GRASS_YELLOW,
  BLOCKS.SLEEP_GRASS_ORANGE_FLORA,
  BLOCKS.SLEEP_GRASS_RED_FLORA,
  BLOCKS.SAKURA_GRASS,
]);

const WATER_BLOCKS: ReadonlySet<number> = new Set([BLOCKS.WATER, BLOCKS.SWAMP_WATER]);

const SWORD_IDS: ReadonlySet<ItemId> = new Set<ItemId>([
  'sword',
  'copper_sword',
  'gold_sword',
  'diamond_sword',
]);

export function classifyBlockSoundMaterial(blockId: number): SoundMaterial {
  if (WATER_BLOCKS.has(blockId)) return 'water';
  if (NETHER_BLOCKS.has(blockId)) return 'nether';
  if (METAL_BLOCKS.has(blockId)) return 'metal';
  if (ICE_CRYSTAL_BLOCKS.has(blockId) || isLamp50Block(blockId)) return 'ice';
  if (SNOW_SOFT_BLOCKS.has(blockId)) return 'snow';
  if (SAND_BLOCKS.has(blockId)) return 'sand';
  if (MUD_BLOCKS.has(blockId)) return 'mud';
  if (LEAF_BLOCKS.has(blockId)) return 'leaves';
  if (WOOD_BLOCKS.has(blockId)) return 'wood';
  if (DIRT_BLOCKS.has(blockId)) return 'dirt';
  if (GRASS_BLOCKS.has(blockId)) return 'grass';
  return 'stone';
}

export function isSwordItem(id: ItemId | null): boolean {
  return id !== null && SWORD_IDS.has(id);
}

export function getWeaponSwishTier(id: ItemId | null): SwordSwishTier {
  if (id === 'diamond_sword') return 'diamond';
  if (id === 'sword') return 'iron';
  if (id === 'gold_sword') return 'gold';
  if (id === 'copper_sword') return 'copper';
  return 'light';
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function getStepSynthSpec(material: SoundMaterial, pitch = 1): MaterialSoundSpec {
  switch (material) {
    case 'water':
      return {
        noise: {
          duration: 0.12,
          filterType: 'bandpass',
          filterFreqStart: 1200 * pitch,
          filterFreqEnd: 480 * pitch,
          filterQ: 1.2,
          gainLevel: 0.09,
        },
        tone: {
          freqStart: 240 * pitch,
          freqEnd: 130 * pitch,
          duration: 0.09,
          type: 'sine',
          gainLevel: 0.045,
        },
      };
    case 'mud':
      return {
        noise: {
          duration: 0.09,
          filterType: 'bandpass',
          filterFreqStart: 820 * pitch,
          filterFreqEnd: 340 * pitch,
          filterQ: 2.8,
          gainLevel: 0.065,
        },
        tone: {
          freqStart: 135 * pitch,
          freqEnd: 62 * pitch,
          duration: 0.085,
          type: 'sine',
          gainLevel: 0.075,
        },
      };
    case 'stone':
      return {
        noise: {
          duration: 0.055,
          filterType: 'bandpass',
          filterFreqStart: 2250 * pitch,
          filterFreqEnd: 1250 * pitch,
          filterQ: 2.1,
          gainLevel: 0.08,
        },
        tone: {
          freqStart: 290 * pitch,
          freqEnd: 135 * pitch,
          duration: 0.045,
          type: 'triangle',
          gainLevel: 0.05,
        },
      };
    case 'metal':
      return {
        noise: {
          duration: 0.065,
          filterType: 'bandpass',
          filterFreqStart: 3150 * pitch,
          filterFreqEnd: 1850 * pitch,
          filterQ: 4.2,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 540 * pitch,
          freqEnd: 390 * pitch,
          duration: 0.08,
          type: 'triangle',
          gainLevel: 0.055,
        },
      };
    case 'ice':
      return {
        noise: {
          duration: 0.07,
          filterType: 'highpass',
          filterFreqStart: 3400 * pitch,
          filterFreqEnd: 2300 * pitch,
          filterQ: 2.4,
          gainLevel: 0.055,
        },
        tone: {
          freqStart: 780 * pitch,
          freqEnd: 520 * pitch,
          duration: 0.065,
          type: 'sine',
          gainLevel: 0.04,
        },
      };
    case 'wood':
      return {
        noise: {
          duration: 0.065,
          filterType: 'bandpass',
          filterFreqStart: 1350 * pitch,
          filterFreqEnd: 740 * pitch,
          filterQ: 1.6,
          gainLevel: 0.055,
        },
        tone: {
          freqStart: 195 * pitch,
          freqEnd: 92 * pitch,
          duration: 0.07,
          type: 'triangle',
          gainLevel: 0.085,
        },
      };
    case 'leaves':
      return {
        noise: {
          duration: 0.095,
          filterType: 'highpass',
          filterFreqStart: 2550 * pitch,
          filterFreqEnd: 1550 * pitch,
          filterQ: 1.1,
          gainLevel: 0.06,
        },
        tone: {
          freqStart: 220 * pitch,
          freqEnd: 140 * pitch,
          duration: 0.045,
          type: 'sine',
          gainLevel: 0.02,
        },
      };
    case 'sand':
      return {
        noise: {
          duration: 0.085,
          filterType: 'bandpass',
          filterFreqStart: 3000 * pitch,
          filterFreqEnd: 1900 * pitch,
          filterQ: 0.9,
          gainLevel: 0.06,
        },
        tone: {
          freqStart: 145 * pitch,
          freqEnd: 82 * pitch,
          duration: 0.055,
          type: 'sine',
          gainLevel: 0.025,
        },
      };
    case 'snow':
      return {
        noise: {
          duration: 0.09,
          filterType: 'bandpass',
          filterFreqStart: 1650 * pitch,
          filterFreqEnd: 920 * pitch,
          filterQ: 1.8,
          gainLevel: 0.065,
        },
        tone: {
          freqStart: 380 * pitch,
          freqEnd: 205 * pitch,
          duration: 0.045,
          type: 'sine',
          gainLevel: 0.03,
        },
      };
    case 'nether':
      return {
        noise: {
          duration: 0.07,
          filterType: 'bandpass',
          filterFreqStart: 1650 * pitch,
          filterFreqEnd: 780 * pitch,
          filterQ: 1.7,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 150 * pitch,
          freqEnd: 72 * pitch,
          duration: 0.06,
          type: 'sawtooth',
          gainLevel: 0.038,
        },
      };
    case 'dirt':
      return {
        noise: {
          duration: 0.075,
          filterType: 'lowpass',
          filterFreqStart: 760 * pitch,
          filterFreqEnd: 380 * pitch,
          filterQ: 0.9,
          gainLevel: 0.065,
        },
        tone: {
          freqStart: 130 * pitch,
          freqEnd: 68 * pitch,
          duration: 0.065,
          type: 'triangle',
          gainLevel: 0.05,
        },
      };
    case 'grass':
    default:
      return {
        noise: {
          duration: 0.078,
          filterType: 'bandpass',
          filterFreqStart: 1220 * pitch,
          filterFreqEnd: 720 * pitch,
          filterQ: 1.35,
          gainLevel: 0.065,
        },
        tone: {
          freqStart: 105 * pitch,
          freqEnd: 60 * pitch,
          duration: 0.055,
          type: 'sine',
          gainLevel: 0.035,
        },
      };
  }
}

export function getMineHitSynthSpec(
  material: SoundMaterial,
  progress = 0,
  pitch = 1
): MaterialSoundSpec {
  const progScale = 1 + clamp01(progress) * 0.24;
  const p = pitch * progScale;

  switch (material) {
    case 'stone':
      return {
        noise: {
          duration: 0.055,
          filterType: 'bandpass',
          filterFreqStart: 2700 * p,
          filterFreqEnd: 1450 * p,
          filterQ: 2.6,
          gainLevel: 0.1,
        },
        tone: {
          freqStart: 430 * p,
          freqEnd: 185 * p,
          duration: 0.05,
          type: 'triangle',
          gainLevel: 0.075,
        },
      };
    case 'metal':
      return {
        noise: {
          duration: 0.065,
          filterType: 'bandpass',
          filterFreqStart: 3650 * p,
          filterFreqEnd: 2450 * p,
          filterQ: 5.0,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 780 * p,
          freqEnd: 610 * p,
          duration: 0.09,
          type: 'triangle',
          gainLevel: 0.085,
        },
        secondaryTone: {
          freqStart: 1180 * p,
          freqEnd: 920 * p,
          duration: 0.06,
          type: 'sine',
          gainLevel: 0.035,
        },
      };
    case 'ice':
      return {
        noise: {
          duration: 0.06,
          filterType: 'highpass',
          filterFreqStart: 4100 * p,
          filterFreqEnd: 2650 * p,
          filterQ: 3.4,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 960 * p,
          freqEnd: 680 * p,
          duration: 0.065,
          type: 'sine',
          gainLevel: 0.065,
        },
      };
    case 'wood':
      return {
        noise: {
          duration: 0.06,
          filterType: 'bandpass',
          filterFreqStart: 1450 * p,
          filterFreqEnd: 680 * p,
          filterQ: 1.8,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 255 * p,
          freqEnd: 115 * p,
          duration: 0.065,
          type: 'triangle',
          gainLevel: 0.09,
        },
      };
    case 'nether':
      return {
        noise: {
          duration: 0.065,
          filterType: 'bandpass',
          filterFreqStart: 1850 * p,
          filterFreqEnd: 880 * p,
          filterQ: 2.0,
          gainLevel: 0.09,
        },
        tone: {
          freqStart: 240 * p,
          freqEnd: 105 * p,
          duration: 0.06,
          type: 'sawtooth',
          gainLevel: 0.05,
        },
      };
    case 'sand':
      return {
        noise: {
          duration: 0.07,
          filterType: 'bandpass',
          filterFreqStart: 2950 * p,
          filterFreqEnd: 1600 * p,
          filterQ: 1.0,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 175 * p,
          freqEnd: 95 * p,
          duration: 0.045,
          type: 'sine',
          gainLevel: 0.03,
        },
      };
    case 'snow':
      return {
        noise: {
          duration: 0.07,
          filterType: 'bandpass',
          filterFreqStart: 1850 * p,
          filterFreqEnd: 1020 * p,
          filterQ: 1.7,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 420 * p,
          freqEnd: 230 * p,
          duration: 0.045,
          type: 'sine',
          gainLevel: 0.035,
        },
      };
    case 'leaves':
      return {
        noise: {
          duration: 0.075,
          filterType: 'highpass',
          filterFreqStart: 2700 * p,
          filterFreqEnd: 1700 * p,
          filterQ: 1.2,
          gainLevel: 0.075,
        },
      };
    case 'mud':
      return {
        noise: {
          duration: 0.075,
          filterType: 'bandpass',
          filterFreqStart: 880 * p,
          filterFreqEnd: 380 * p,
          filterQ: 2.6,
          gainLevel: 0.08,
        },
        tone: {
          freqStart: 155 * p,
          freqEnd: 78 * p,
          duration: 0.065,
          type: 'sine',
          gainLevel: 0.06,
        },
      };
    case 'dirt':
    case 'grass':
    case 'water':
    default:
      return {
        noise: {
          duration: 0.065,
          filterType: 'lowpass',
          filterFreqStart: 1050 * p,
          filterFreqEnd: 460 * p,
          filterQ: 1.1,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 170 * p,
          freqEnd: 82 * p,
          duration: 0.055,
          type: 'triangle',
          gainLevel: 0.055,
        },
      };
  }
}

export function getPlaceSynthSpec(material: SoundMaterial, pitch = 1): MaterialSoundSpec {
  switch (material) {
    case 'stone':
      return {
        noise: {
          duration: 0.06,
          filterType: 'bandpass',
          filterFreqStart: 1650 * pitch,
          filterFreqEnd: 1050 * pitch,
          filterQ: 2.2,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 210 * pitch,
          freqEnd: 320 * pitch,
          duration: 0.07,
          type: 'triangle',
          gainLevel: 0.09,
        },
      };
    case 'metal':
      return {
        noise: {
          duration: 0.065,
          filterType: 'bandpass',
          filterFreqStart: 2950 * pitch,
          filterFreqEnd: 1950 * pitch,
          filterQ: 4.5,
          gainLevel: 0.08,
        },
        tone: {
          freqStart: 560 * pitch,
          freqEnd: 760 * pitch,
          duration: 0.085,
          type: 'triangle',
          gainLevel: 0.09,
        },
      };
    case 'ice':
      return {
        noise: {
          duration: 0.06,
          filterType: 'highpass',
          filterFreqStart: 3200 * pitch,
          filterFreqEnd: 2200 * pitch,
          filterQ: 2.8,
          gainLevel: 0.065,
        },
        tone: {
          freqStart: 690 * pitch,
          freqEnd: 940 * pitch,
          duration: 0.08,
          type: 'sine',
          gainLevel: 0.08,
        },
      };
    case 'wood':
      return {
        noise: {
          duration: 0.06,
          filterType: 'bandpass',
          filterFreqStart: 1180 * pitch,
          filterFreqEnd: 680 * pitch,
          filterQ: 1.5,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 240 * pitch,
          freqEnd: 345 * pitch,
          duration: 0.075,
          type: 'triangle',
          gainLevel: 0.1,
        },
      };
    case 'leaves':
      return {
        noise: {
          duration: 0.095,
          filterType: 'highpass',
          filterFreqStart: 2400 * pitch,
          filterFreqEnd: 1450 * pitch,
          filterQ: 1.1,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 280 * pitch,
          freqEnd: 360 * pitch,
          duration: 0.05,
          type: 'sine',
          gainLevel: 0.04,
        },
      };
    case 'sand':
      return {
        noise: {
          duration: 0.085,
          filterType: 'bandpass',
          filterFreqStart: 2650 * pitch,
          filterFreqEnd: 1650 * pitch,
          filterQ: 0.9,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 165 * pitch,
          freqEnd: 215 * pitch,
          duration: 0.055,
          type: 'sine',
          gainLevel: 0.04,
        },
      };
    case 'snow':
      return {
        noise: {
          duration: 0.085,
          filterType: 'bandpass',
          filterFreqStart: 1500 * pitch,
          filterFreqEnd: 880 * pitch,
          filterQ: 1.6,
          gainLevel: 0.075,
        },
        tone: {
          freqStart: 310 * pitch,
          freqEnd: 390 * pitch,
          duration: 0.055,
          type: 'sine',
          gainLevel: 0.045,
        },
      };
    case 'mud':
      return {
        noise: {
          duration: 0.09,
          filterType: 'bandpass',
          filterFreqStart: 780 * pitch,
          filterFreqEnd: 350 * pitch,
          filterQ: 2.6,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 135 * pitch,
          freqEnd: 195 * pitch,
          duration: 0.07,
          type: 'sine',
          gainLevel: 0.075,
        },
      };
    case 'nether':
      return {
        noise: {
          duration: 0.075,
          filterType: 'bandpass',
          filterFreqStart: 1550 * pitch,
          filterFreqEnd: 760 * pitch,
          filterQ: 1.7,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 175 * pitch,
          freqEnd: 245 * pitch,
          duration: 0.075,
          type: 'sawtooth',
          gainLevel: 0.05,
        },
      };
    case 'water':
      return {
        noise: {
          duration: 0.16,
          filterType: 'bandpass',
          filterFreqStart: 1350 * pitch,
          filterFreqEnd: 620 * pitch,
          filterQ: 1.3,
          gainLevel: 0.11,
        },
        tone: {
          freqStart: 280 * pitch,
          freqEnd: 160 * pitch,
          duration: 0.11,
          type: 'sine',
          gainLevel: 0.06,
        },
      };
    case 'dirt':
    case 'grass':
    default:
      return {
        noise: {
          duration: 0.075,
          filterType: 'lowpass',
          filterFreqStart: 950 * pitch,
          filterFreqEnd: 480 * pitch,
          filterQ: 1.0,
          gainLevel: 0.085,
        },
        tone: {
          freqStart: 155 * pitch,
          freqEnd: 225 * pitch,
          duration: 0.065,
          type: 'triangle',
          gainLevel: 0.07,
        },
      };
  }
}

export function getBreakSynthSpec(material: SoundMaterial, pitch = 1): MaterialSoundSpec {
  switch (material) {
    case 'stone':
      return {
        noise: {
          duration: 0.15,
          filterType: 'bandpass',
          filterFreqStart: 1850 * pitch,
          filterFreqEnd: 750 * pitch,
          filterQ: 1.7,
          gainLevel: 0.16,
        },
        tone: {
          freqStart: 240 * pitch,
          freqEnd: 78 * pitch,
          duration: 0.12,
          type: 'square',
          gainLevel: 0.075,
        },
      };
    case 'metal':
      return {
        noise: {
          duration: 0.16,
          filterType: 'bandpass',
          filterFreqStart: 3200 * pitch,
          filterFreqEnd: 1450 * pitch,
          filterQ: 3.8,
          gainLevel: 0.14,
        },
        tone: {
          freqStart: 620 * pitch,
          freqEnd: 260 * pitch,
          duration: 0.15,
          type: 'triangle',
          gainLevel: 0.1,
        },
      };
    case 'ice':
      return {
        noise: {
          duration: 0.16,
          filterType: 'highpass',
          filterFreqStart: 3800 * pitch,
          filterFreqEnd: 1600 * pitch,
          filterQ: 2.5,
          gainLevel: 0.15,
        },
        tone: {
          freqStart: 1080 * pitch,
          freqEnd: 460 * pitch,
          duration: 0.12,
          type: 'sine',
          gainLevel: 0.075,
        },
      };
    case 'wood':
      return {
        noise: {
          duration: 0.14,
          filterType: 'lowpass',
          filterFreqStart: 1400 * pitch,
          filterFreqEnd: 580 * pitch,
          filterQ: 1.2,
          gainLevel: 0.15,
        },
        tone: {
          freqStart: 215 * pitch,
          freqEnd: 85 * pitch,
          duration: 0.11,
          type: 'triangle',
          gainLevel: 0.09,
        },
      };
    case 'leaves':
      return {
        noise: {
          duration: 0.14,
          filterType: 'highpass',
          filterFreqStart: 2450 * pitch,
          filterFreqEnd: 1200 * pitch,
          filterQ: 1.0,
          gainLevel: 0.13,
        },
      };
    case 'sand':
      return {
        noise: {
          duration: 0.15,
          filterType: 'bandpass',
          filterFreqStart: 2600 * pitch,
          filterFreqEnd: 1100 * pitch,
          filterQ: 0.85,
          gainLevel: 0.14,
        },
      };
    case 'snow':
      return {
        noise: {
          duration: 0.14,
          filterType: 'bandpass',
          filterFreqStart: 1550 * pitch,
          filterFreqEnd: 740 * pitch,
          filterQ: 1.5,
          gainLevel: 0.13,
        },
        tone: {
          freqStart: 320 * pitch,
          freqEnd: 145 * pitch,
          duration: 0.09,
          type: 'sine',
          gainLevel: 0.045,
        },
      };
    case 'mud':
      return {
        noise: {
          duration: 0.14,
          filterType: 'bandpass',
          filterFreqStart: 780 * pitch,
          filterFreqEnd: 290 * pitch,
          filterQ: 2.3,
          gainLevel: 0.15,
        },
        tone: {
          freqStart: 150 * pitch,
          freqEnd: 65 * pitch,
          duration: 0.1,
          type: 'sine',
          gainLevel: 0.08,
        },
      };
    case 'nether':
      return {
        noise: {
          duration: 0.16,
          filterType: 'bandpass',
          filterFreqStart: 1600 * pitch,
          filterFreqEnd: 620 * pitch,
          filterQ: 1.6,
          gainLevel: 0.16,
        },
        tone: {
          freqStart: 185 * pitch,
          freqEnd: 68 * pitch,
          duration: 0.12,
          type: 'sawtooth',
          gainLevel: 0.07,
        },
      };
    case 'water':
      return {
        noise: {
          duration: 0.18,
          filterType: 'bandpass',
          filterFreqStart: 1550 * pitch,
          filterFreqEnd: 520 * pitch,
          filterQ: 1.25,
          gainLevel: 0.15,
        },
        tone: {
          freqStart: 270 * pitch,
          freqEnd: 120 * pitch,
          duration: 0.12,
          type: 'sine',
          gainLevel: 0.065,
        },
      };
    case 'dirt':
    case 'grass':
    default:
      return {
        noise: {
          duration: 0.14,
          filterType: 'lowpass',
          filterFreqStart: 950 * pitch,
          filterFreqEnd: 420 * pitch,
          filterQ: 1.0,
          gainLevel: 0.15,
        },
        tone: {
          freqStart: 175 * pitch,
          freqEnd: 75 * pitch,
          duration: 0.1,
          type: 'triangle',
          gainLevel: 0.07,
        },
      };
  }
}

export function getSwordSwishSpec(tier: SwordSwishTier, pitch = 1): SwordSwishSpec {
  switch (tier) {
    case 'diamond':
      return {
        duration: 0.16,
        noiseFilterQ: 3.8,
        noiseFreqStart: 460 * pitch,
        noiseFreqPeak: 2550 * pitch,
        noiseFreqEnd: 920 * pitch,
        noiseGain: 0.15,
        bladeFreqStart: 780 * pitch,
        bladeFreqEnd: 1380 * pitch,
        bladeGain: 0.048,
        bladeType: 'sine',
        subFreqStart: 220 * pitch,
        subFreqEnd: 95 * pitch,
        subGain: 0.045,
      };
    case 'gold':
      return {
        duration: 0.14,
        noiseFilterQ: 3.4,
        noiseFreqStart: 500 * pitch,
        noiseFreqPeak: 2350 * pitch,
        noiseFreqEnd: 880 * pitch,
        noiseGain: 0.135,
        bladeFreqStart: 700 * pitch,
        bladeFreqEnd: 1180 * pitch,
        bladeGain: 0.042,
        bladeType: 'triangle',
        subFreqStart: 205 * pitch,
        subFreqEnd: 90 * pitch,
        subGain: 0.038,
      };
    case 'iron':
      return {
        duration: 0.17,
        noiseFilterQ: 3.2,
        noiseFreqStart: 400 * pitch,
        noiseFreqPeak: 2150 * pitch,
        noiseFreqEnd: 780 * pitch,
        noiseGain: 0.145,
        bladeFreqStart: 620 * pitch,
        bladeFreqEnd: 1040 * pitch,
        bladeGain: 0.04,
        bladeType: 'sine',
        subFreqStart: 200 * pitch,
        subFreqEnd: 82 * pitch,
        subGain: 0.048,
      };
    case 'copper':
      return {
        duration: 0.18,
        noiseFilterQ: 2.9,
        noiseFreqStart: 360 * pitch,
        noiseFreqPeak: 1850 * pitch,
        noiseFreqEnd: 680 * pitch,
        noiseGain: 0.135,
        bladeFreqStart: 520 * pitch,
        bladeFreqEnd: 880 * pitch,
        bladeGain: 0.036,
        bladeType: 'triangle',
        subFreqStart: 185 * pitch,
        subFreqEnd: 76 * pitch,
        subGain: 0.048,
      };
    case 'light':
    default:
      return {
        duration: 0.12,
        noiseFilterQ: 2.2,
        noiseFreqStart: 340 * pitch,
        noiseFreqPeak: 1380 * pitch,
        noiseFreqEnd: 540 * pitch,
        noiseGain: 0.085,
        bladeFreqStart: 410 * pitch,
        bladeFreqEnd: 620 * pitch,
        bladeGain: 0.018,
        bladeType: 'sine',
        subFreqStart: 165 * pitch,
        subFreqEnd: 72 * pitch,
        subGain: 0.032,
      };
  }
}
