import { BiomeType, DimensionType, GROUND_LEVEL, WATER_LEVEL, WeatherType } from './types';

export type TimeOfDayPhase = 'dawn' | 'day' | 'dusk' | 'night';

export interface BiomeFogProfile {
  fogHex: number;
  skyHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  mistHex: number;
  baseDensity: number;
  baseMistOpacity: number;
}

export const BIOME_FOG_PROFILES: Record<BiomeType, BiomeFogProfile> = {
  plains: {
    fogHex: 0x82c2ff,
    skyHex: 0x69aff2,
    hemiSkyHex: 0xa6d5ff,
    hemiGroundHex: 0x44592e,
    mistHex: 0xdceeff,
    baseDensity: 0.0085,
    baseMistOpacity: 0.08,
  },
  swamp: {
    fogHex: 0x6b9680,
    skyHex: 0x5c8471,
    hemiSkyHex: 0x92b5a2,
    hemiGroundHex: 0x2c3d29,
    mistHex: 0x8cb59c,
    baseDensity: 0.0195,
    baseMistOpacity: 0.34,
  },
  forest: {
    fogHex: 0x6d9e7e,
    skyHex: 0x649880,
    hemiSkyHex: 0x96c7a8,
    hemiGroundHex: 0x2e4226,
    mistHex: 0xa3ccb0,
    baseDensity: 0.013,
    baseMistOpacity: 0.18,
  },
  forest_sleep: {
    fogHex: 0xd98d62,
    skyHex: 0xcf8c68,
    hemiSkyHex: 0xf0b88f,
    hemiGroundHex: 0x5e3422,
    mistHex: 0xe8a87c,
    baseDensity: 0.0155,
    baseMistOpacity: 0.26,
  },
  snow: {
    fogHex: 0xcfe5f5,
    skyHex: 0xbdd8ee,
    hemiSkyHex: 0xe2f1ff,
    hemiGroundHex: 0x6d7d8c,
    mistHex: 0xeaf4fc,
    baseDensity: 0.0165,
    baseMistOpacity: 0.24,
  },
  desert: {
    fogHex: 0xe2c690,
    skyHex: 0xd9bc82,
    hemiSkyHex: 0xf5dfb0,
    hemiGroundHex: 0x8c6d42,
    mistHex: 0xebd3a1,
    baseDensity: 0.012,
    baseMistOpacity: 0.14,
  },
  ocean: {
    fogHex: 0x5ea4c9,
    skyHex: 0x579ec7,
    hemiSkyHex: 0x96d0f2,
    hemiGroundHex: 0x244d63,
    mistHex: 0x9ad0ec,
    baseDensity: 0.0095,
    baseMistOpacity: 0.12,
  },
  volcanic: {
    fogHex: 0x4a2824,
    skyHex: 0x3d211d,
    hemiSkyHex: 0x8f5140,
    hemiGroundHex: 0x361712,
    mistHex: 0x70382e,
    baseDensity: 0.022,
    baseMistOpacity: 0.38,
  },
  river: {
    fogHex: 0x7dc4e8,
    skyHex: 0x67b3e0,
    hemiSkyHex: 0xaadbf5,
    hemiGroundHex: 0x375948,
    mistHex: 0xcceeff,
    baseDensity: 0.011,
    baseMistOpacity: 0.22,
  },
  sakura_glade: {
    fogHex: 0xf7cce0,
    skyHex: 0xe6b5d2,
    hemiSkyHex: 0xffe6f2,
    hemiGroundHex: 0x5c4a5c,
    mistHex: 0xffd9ea,
    baseDensity: 0.0135,
    baseMistOpacity: 0.24,
  },
  jungle: {
    fogHex: 0x4f7f5e,
    skyHex: 0x508568,
    hemiSkyHex: 0x7cb08f,
    hemiGroundHex: 0x1e3320,
    mistHex: 0x72a384,
    baseDensity: 0.0165,
    baseMistOpacity: 0.26,
  },
  spruce_forest: {
    fogHex: 0x6f8fa3,
    skyHex: 0x63859c,
    hemiSkyHex: 0x9ab8cc,
    hemiGroundHex: 0x263b34,
    mistHex: 0x9db8c9,
    baseDensity: 0.0145,
    baseMistOpacity: 0.22,
  },
  deep_dark: {
    fogHex: 0x0b1f29,
    skyHex: 0x07151c,
    hemiSkyHex: 0x164e63,
    hemiGroundHex: 0x061015,
    mistHex: 0x134e5e,
    baseDensity: 0.0225,
    baseMistOpacity: 0.36,
  },
};

export interface DynamicFogInput {
  biome: BiomeType;
  timeOfDay: number;
  playerY: number;
  inWater: boolean;
  inLava: boolean;
  caveBlend: number;
  balancedMode?: boolean;
  nightBrightness?: number;
  dimension?: DimensionType;
  weather?: WeatherType;
  lightningFlash?: number;
}

export interface DynamicFogTarget {
  phase: TimeOfDayPhase;
  label: string;
  fogHex: number;
  skyHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  sunColorHex: number;
  sunIntensity: number;
  hemiIntensity: number;
  density: number;
  mistHex: number;
  mistOpacity: number;
  dayFactor: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpHex(hexA: number, hexB: number, t: number): number {
  const k = clamp01(t);
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const b = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | b;
}

export function getTimeOfDayPhase(timeOfDay: number): TimeOfDayPhase {
  const sunSin = Math.sin(timeOfDay);
  const sunCos = Math.cos(timeOfDay);
  if (sunSin <= -0.1) return 'night';
  if (sunSin < 0.35) {
    return sunCos >= 0 ? 'dawn' : 'dusk';
  }
  return 'day';
}

export function getTimeOfDayLabel(phase: TimeOfDayPhase): string {
  switch (phase) {
    case 'dawn':
      return 'Bình minh';
    case 'dusk':
      return 'Hoàng hôn';
    case 'night':
      return 'Ban đêm';
    default:
      return 'Ban ngày';
  }
}

export function computeDynamicFogTarget(input: DynamicFogInput): DynamicFogTarget {
  const {
    biome,
    timeOfDay,
    playerY,
    inWater,
    inLava,
    balancedMode = false,
    dimension = 'overworld',
    weather = 'clear',
    lightningFlash = 0,
  } = input;
  const nightBrightness = input.nightBrightness ?? 1.0;
  const caveBlend = clamp01(input.caveBlend);
  const profile = BIOME_FOG_PROFILES[biome] ?? BIOME_FOG_PROFILES.plains;

  // Lava Dimension (Thế Giới Dung Nham) crimson magma lighting & atmospheric haze
  if (dimension === 'nether') {
    if (inLava) {
      return {
        phase: 'night',
        label: 'Dung Nham',
        fogHex: 0xa8320c,
        skyHex: 0x7a1f06,
        hemiSkyHex: 0xff7b3b,
        hemiGroundHex: 0x521204,
        sunColorHex: 0xff8c42,
        sunIntensity: 0.25,
        hemiIntensity: 0.55,
        density: 0.11,
        mistHex: 0xc2410c,
        mistOpacity: 0,
        dayFactor: 0.2,
      };
    }
    return {
      phase: 'dusk',
      label: 'Thế Giới Dung Nham',
      fogHex: 0x3b110d,
      skyHex: 0x260907,
      hemiSkyHex: 0xb83e26,
      hemiGroundHex: 0x3a100c,
      sunColorHex: 0xff7844,
      sunIntensity: 0.56,
      hemiIntensity: 0.44,
      density: balancedMode ? 0.022 : 0.0175,
      mistHex: 0x7a2418,
      mistOpacity: 0.34,
      dayFactor: 0.25,
    };
  }

  const sunSin = Math.sin(timeOfDay);
  const sunCos = Math.cos(timeOfDay);
  const phase = getTimeOfDayPhase(timeOfDay);
  const label = getTimeOfDayLabel(phase);

  // Smooth daylight curve (0 = deep night, 1 = bright day)
  const dayFactor = clamp01((sunSin + 0.14) / 0.4);
  const nightWeight = 1 - dayFactor;

  // Smooth twilight bell centered near the horizon (sunSin ~ 0.06)
  const horizonBand = clamp01(1 - Math.abs(sunSin - 0.06) / 0.34);
  const dawnBlend = sunCos >= 0 ? horizonBand : 0;
  const duskBlend = sunCos < 0 ? horizonBand : 0;

  // Base biome colors modulated smoothly by dawn, dusk, and night
  const DAWN_FOG = 0xf4a582;
  const DUSK_FOG = 0xe07b54;
  const NIGHT_FOG = 0x0a1326;
  const NIGHT_MIST = 0x1e2d4a;
  const CAVE_FOG = 0x05070a;

  let fogHex = profile.fogHex;
  let skyHex = profile.skyHex;
  let hemiSkyHex = profile.hemiSkyHex;
  let hemiGroundHex = profile.hemiGroundHex;
  let mistHex = profile.mistHex;

  if (dawnBlend > 0) {
    fogHex = lerpHex(fogHex, DAWN_FOG, dawnBlend * 0.62);
    skyHex = lerpHex(skyHex, 0xf2b18d, dawnBlend * 0.56);
    hemiSkyHex = lerpHex(hemiSkyHex, 0xffcfb0, dawnBlend * 0.5);
    mistHex = lerpHex(mistHex, 0xf8c4a6, dawnBlend * 0.65);
  }
  if (duskBlend > 0) {
    fogHex = lerpHex(fogHex, DUSK_FOG, duskBlend * 0.64);
    skyHex = lerpHex(skyHex, 0xd46f4d, duskBlend * 0.58);
    hemiSkyHex = lerpHex(hemiSkyHex, 0xf09f74, duskBlend * 0.52);
    mistHex = lerpHex(mistHex, 0xe89b72, duskBlend * 0.62);
  }

  fogHex = lerpHex(fogHex, NIGHT_FOG, nightWeight * 0.96);
  skyHex = lerpHex(skyHex, 0x070d1c, nightWeight * 0.97);
  hemiSkyHex = lerpHex(hemiSkyHex, 0x334d7a, nightWeight * 0.82);
  hemiGroundHex = lerpHex(hemiGroundHex, 0x141b26, nightWeight * 0.8);
  mistHex = lerpHex(mistHex, NIGHT_MIST, nightWeight * 0.88);

  // Altitude modulation: crisp thin air high up, denser damp air in low valleys
  let altMult = 1.0;
  if (playerY > GROUND_LEVEL + 4) {
    const highT = clamp01((playerY - (GROUND_LEVEL + 4)) / 28);
    altMult = lerp(1.0, 0.82, highT);
  } else if (playerY <= WATER_LEVEL + 2) {
    const lowT = clamp01((WATER_LEVEL + 2 - playerY) / 10);
    altMult = lerp(1.0, 1.12, lowT);
  }

  // Time-of-day fog density multipliers (dawn/dusk misty, night dramatic for torches)
  const timeDensityMult =
    1 + dawnBlend * 0.35 + duskBlend * 0.22 + nightWeight * 0.42;

  let density = profile.baseDensity * timeDensityMult * altMult;
  if (balancedMode) {
    density *= 1.18;
  }

  let mistOpacity =
    profile.baseMistOpacity +
    dawnBlend * 0.16 +
    duskBlend * 0.12 -
    nightWeight * 0.06;
  mistOpacity = clamp01(mistOpacity);

  // Golden yellow real-world sunlight (warm amber dawn -> crisp golden morning -> sunny yellow day -> deep orange dusk)
  let sunColorHex = 0xffe48a;
  if (dawnBlend > 0.08) sunColorHex = lerpHex(sunColorHex, 0xffbe55, dawnBlend * 0.85);
  if (duskBlend > 0.08) sunColorHex = lerpHex(sunColorHex, 0xff9442, duskBlend * 0.88);
  if (nightWeight > 0.4) sunColorHex = lerpHex(sunColorHex, 0x9ab8ff, (nightWeight - 0.4) / 0.6);

  const baseNightSun = 0.14 * nightBrightness;
  const baseNightHemi = 0.22 * nightBrightness;
  if (nightBrightness < 0.99 && nightWeight > 0.05) {
    const darkMix = clamp01((1.0 - nightBrightness) / 0.8) * nightWeight;
    fogHex = lerpHex(fogHex, 0x03060d, darkMix * 0.72);
    skyHex = lerpHex(skyHex, 0x02040a, darkMix * 0.75);
    hemiSkyHex = lerpHex(hemiSkyHex, 0x162238, darkMix * 0.7);
  }
  let baseSunIntensity = lerp(baseNightSun, 1.12, dayFactor);
  let baseHemiIntensity = lerp(baseNightHemi, 0.36, dayFactor);
  if (biome === 'jungle') {
    baseSunIntensity *= 0.82;
    baseHemiIntensity *= 0.88;
  } else if (biome === 'spruce_forest') {
    baseSunIntensity *= 0.92;
  }

  // Weather modulation: Rain, Thunderstorm, Snow Blizzard, or Desert Sandstorm
  if (weather !== 'clear') {
    const isStorm = weather === 'storm';
    if (biome === 'desert') {
      // Amber desert sandstorm haze!
      fogHex = lerpHex(fogHex, 0xc79552, isStorm ? 0.82 : 0.62);
      skyHex = lerpHex(skyHex, 0xb58143, isStorm ? 0.78 : 0.58);
      mistHex = lerpHex(mistHex, 0xd4a463, 0.8);
      density *= isStorm ? 2.15 : 1.65;
      mistOpacity = clamp01(mistOpacity + (isStorm ? 0.34 : 0.22));
      baseSunIntensity *= isStorm ? 0.62 : 0.76;
    } else {
      const stormSky = isStorm ? 0x1c2536 : 0x415166;
      const stormFog = isStorm ? 0x283447 : 0x52657a;
      fogHex = lerpHex(fogHex, stormFog, isStorm ? 0.76 : 0.56);
      skyHex = lerpHex(skyHex, stormSky, isStorm ? 0.78 : 0.58);
      hemiSkyHex = lerpHex(hemiSkyHex, isStorm ? 0x4c5d75 : 0x7b8ea8, 0.55);
      mistHex = lerpHex(mistHex, stormFog, 0.55);
      density *= isStorm ? 1.75 : 1.38;
      mistOpacity = clamp01(mistOpacity + (isStorm ? 0.22 : 0.14));
      baseSunIntensity *= isStorm ? 0.42 : 0.65;
      baseHemiIntensity *= isStorm ? 0.74 : 0.86;
    }
    if (lightningFlash > 0.01) {
      const f = clamp01(lightningFlash);
      fogHex = lerpHex(fogHex, 0xdce8ff, f * 0.65);
      skyHex = lerpHex(skyHex, 0xeef5ff, f * 0.85);
      baseSunIntensity = Math.max(baseSunIntensity, f * 2.4);
      baseHemiIntensity = Math.max(baseHemiIntensity, f * 1.1);
    }
  }

  // Cave blend smoothly darkens fog & extinguishes surface mist
  if (caveBlend > 0.001) {
    fogHex = lerpHex(fogHex, CAVE_FOG, caveBlend);
    skyHex = lerpHex(skyHex, CAVE_FOG, caveBlend);
    density = lerp(density, 0.052, caveBlend);
    mistOpacity *= 1 - caveBlend;
  }

  let sunIntensity = lerp(baseSunIntensity, 0.04, caveBlend);
  let hemiIntensity = lerp(baseHemiIntensity, 0.06, caveBlend);

  // Hard immersion overrides (lava > water > surface/cave)
  if (inLava) {
    fogHex = 0xa8320c;
    skyHex = 0x7a1f06;
    hemiSkyHex = 0xff7b3b;
    hemiGroundHex = 0x521204;
    sunIntensity = 0.25;
    hemiIntensity = 0.55;
    density = 0.11;
    mistOpacity = 0;
  } else if (inWater) {
    const deepBlend = clamp01((WATER_LEVEL - 2.0 - playerY) / 7.5);
    fogHex = lerpHex(0x0c5b78, 0x02121f, deepBlend);
    skyHex = lerpHex(0x0a4a63, 0x010b14, deepBlend);
    hemiSkyHex = lerpHex(0x3ea8c9, 0x0d364a, deepBlend);
    hemiGroundHex = lerpHex(0x0c3445, 0x02090f, deepBlend);
    sunIntensity = lerp(lerp(0.2, 0.65, dayFactor), 0.14, deepBlend);
    hemiIntensity = lerp(lerp(0.28, 0.48, dayFactor), 0.15, deepBlend);
    density = lerp(0.064, 0.108, deepBlend);
    mistOpacity = 0;
  }

  return {
    phase,
    label,
    fogHex,
    skyHex,
    hemiSkyHex,
    hemiGroundHex,
    sunColorHex,
    sunIntensity,
    hemiIntensity,
    density,
    mistHex,
    mistOpacity,
    dayFactor,
  };
}
