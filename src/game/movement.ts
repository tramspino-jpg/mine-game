export const PLAYER_SPEEDS = {
  WALK: 4.8,
  SPRINT: 7.0,
  CROUCH: 2.7,
  WATER: 2.8,
  MUD: 3.0,
  PACKED_ICE: 7.4,
  BLUE_ICE: 8.2,
  COBWEB_FACTOR: 0.34,
} as const;

export const VIEWMODEL_SCALES = {
  SHIELD_HAND: 0.96,
  SHIELD_WORLD: 0.48,
  SHIELD_THIRD_PERSON: 0.78,
  EXTRUDED_HAND: 0.36,
  EXTRUDED_WORLD: 0.36,
  CUBE_HAND: 0.28,
  CROSS_HAND: 0.32,
  LILY_HAND: 0.30,
  EMPTY_ARM_THICKNESS: 0.14,
  EMPTY_ARM_LENGTH: 0.42,
} as const;

export interface MoveSpeedInput {
  inWater: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  onMud?: boolean;
  onIce?: boolean;
  onBlueIce?: boolean;
  inCobweb?: boolean;
}

export function computePlayerMoveSpeed(input: MoveSpeedInput): number {
  let speed: number = PLAYER_SPEEDS.WALK;
  if (input.inWater) {
    speed = PLAYER_SPEEDS.WATER;
  } else if (input.isCrouching) {
    speed = PLAYER_SPEEDS.CROUCH;
  } else if (input.onMud) {
    speed = PLAYER_SPEEDS.MUD;
  } else if (input.onBlueIce) {
    speed = PLAYER_SPEEDS.BLUE_ICE;
  } else if (input.onIce) {
    speed = PLAYER_SPEEDS.PACKED_ICE;
  } else if (input.isSprinting) {
    speed = PLAYER_SPEEDS.SPRINT;
  }

  if (input.inCobweb) {
    speed *= PLAYER_SPEEDS.COBWEB_FACTOR;
  }
  return speed;
}

export function canEatFoodItem(hp: number, maxHp: number, food: number, maxFood: number): boolean {
  return food < maxFood || hp < maxHp;
}

export interface MiningSlamPose {
  pitch: number;
  roll: number;
  yaw: number;
  offX: number;
  offY: number;
  offZ: number;
  impactImpulse: number;
}

/**
 * Weighty asymmetric block-hitting animation curve for phase in [0, 1):
 * - [0.00..0.24): pull back & raise up-right (windup)
 * - [0.24..0.48): fast downward diagonal strike plunging into target block
 * - [0.48..0.60): impact pause & sharp camera recoil trigger
 * - [0.60..1.00): controlled recovery back to ready guard
 */
export function computeMiningSlamCurve(phase: number): MiningSlamPose {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.24) {
    const t = p / 0.24;
    const ease = t * t;
    return {
      pitch: 0.34 * ease,
      roll: -0.22 * ease,
      yaw: -0.14 * ease,
      offX: 0.04 * ease,
      offY: 0.09 * ease,
      offZ: 0.06 * ease,
      impactImpulse: 0,
    };
  }
  if (p < 0.48) {
    const t = (p - 0.24) / 0.24;
    const strike = 1 - Math.pow(1 - t, 3);
    return {
      pitch: 0.34 - 1.48 * strike, // plunges down to -1.14 rad
      roll: -0.22 + 0.72 * strike, // diagonal inward chop
      yaw: -0.14 + 0.46 * strike,
      offX: 0.04 - 0.16 * strike,
      offY: 0.09 - 0.24 * strike,
      offZ: 0.06 - 0.24 * strike,
      impactImpulse: t > 0.72 ? (t - 0.72) / 0.28 : 0,
    };
  }
  if (p < 0.62) {
    const t = (p - 0.48) / 0.14;
    // Slight elastic bounce at block surface on strike impact
    const bounce = Math.sin(t * Math.PI) * 0.09;
    return {
      pitch: -1.14 + bounce,
      roll: 0.50 - bounce * 0.5,
      yaw: 0.32 - bounce * 0.4,
      offX: -0.12 + bounce * 0.05,
      offY: -0.15 + bounce * 0.06,
      offZ: -0.18 + bounce * 0.08,
      impactImpulse: Math.max(0, 1 - t),
    };
  }
  const t = (p - 0.62) / 0.38;
  const ease = 1 - Math.pow(1 - t, 2);
  return {
    pitch: -1.14 * (1 - ease),
    roll: 0.50 * (1 - ease),
    yaw: 0.32 * (1 - ease),
    offX: -0.12 * (1 - ease),
    offY: -0.15 * (1 - ease),
    offZ: -0.18 * (1 - ease),
    impactImpulse: 0,
  };
}
