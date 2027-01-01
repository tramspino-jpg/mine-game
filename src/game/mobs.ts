import * as THREE from 'three';
import { VILLAGER_PROFESSION_DEFS, VillagerProfession } from './decorExpansion';
import { BiomeType, BLOCKS, ItemId } from './types';

export type MobType =
  | 'villager'
  | 'golem'
  | 'creeper'
  | 'skeleton'
  | 'zombie'
  | 'husk'
  | 'spider'
  | 'wolf'
  | 'fox'
  | 'dolphin'
  | 'fish'
  | 'pig'
  | 'cow'
  | 'sheep'
  | 'chicken'
  | 'frog'
  | 'elder_guardian'
  | 'lava_overlord'
  | 'sculk_warden';

export interface MobEntity {
  id: number;
  type: MobType;
  variant?: BiomeType;
  profession?: VillagerProfession;
  group: THREE.Group;
  limbs: THREE.Object3D[];
  bodyMaterials: THREE.MeshStandardMaterial[];
  hp: number;
  maxHp: number;
  velY: number;
  timer: number;
  walkPhase: number;
  hurtFlash: number;
  koTimer: number;
  state: 'idle' | 'swell' | 'ko';
  dir: THREE.Vector3;
  homeX?: number;
  homeZ?: number;
  leashRadius?: number;
  tamed?: boolean;
  isSitting?: boolean;
  isBaby?: boolean;
  loveTimer?: number;
  breedCooldown?: number;
  rangedCooldown?: number;
  collarMesh?: THREE.Mesh;
  vocalTimer?: number;
  emergeTimer?: number;
}

export const MIN_HOSTILE_SPAWN_DISTANCE = 24;
export const MAX_HOSTILES_PER_CHUNK = 5;
export const HOSTILE_SPAWN_LIGHT_THRESHOLD = 0.38;

export function isBossMobType(type: MobType): boolean {
  return type === 'elder_guardian' || type === 'lava_overlord' || type === 'sculk_warden';
}

export function isHostileMobType(type: MobType): boolean {
  return (
    type === 'zombie' ||
    type === 'husk' ||
    type === 'creeper' ||
    type === 'skeleton' ||
    type === 'spider' ||
    type === 'elder_guardian' ||
    type === 'lava_overlord' ||
    type === 'sculk_warden'
  );
}

export function isTamingItem(type: MobType, itemId: ItemId | null): boolean {
  if (type === 'wolf') return itemId === 'bone';
  if (type === 'fox') return itemId === 'starfruit' || itemId === 'honeycomb' || itemId === 'cooked_chicken';
  return false;
}

export function isPetHealItem(type: MobType, itemId: ItemId | null): boolean {
  if (!itemId) return false;
  if (type === 'wolf') return getBreedingFood('wolf').includes(itemId);
  if (type === 'fox') return getBreedingFood('fox').includes(itemId) || itemId === 'cooked_meat';
  return false;
}

export function getBreedingFood(type: MobType): ItemId[] {
  switch (type) {
    case 'cow':
    case 'sheep':
      return ['wheat'];
    case 'pig':
      return ['wheat', 'bread'];
    case 'chicken':
      return ['wheat_seeds'];
    case 'fox':
      return ['honeycomb', 'cooked_chicken', 'starfruit'];
    case 'wolf':
      return [
        'cooked_meat',
        'cooked_beef',
        'cooked_pork',
        'cooked_mutton',
        'cooked_chicken',
        'raw_meat',
        'raw_beef',
        'raw_pork',
        'raw_mutton',
        'raw_chicken',
      ];
    default:
      return [];
  }
}

export function canBreedMobWithItem(type: MobType, itemId: ItemId | null, tamed = false, isBaby = false): boolean {
  if (!itemId || isBaby) return false;
  if ((type === 'wolf' || type === 'fox') && !tamed) return false;
  return getBreedingFood(type).includes(itemId);
}

export function canSpawnHostileAt(
  spawnX: number,
  spawnZ: number,
  playerX: number,
  playerZ: number
): boolean {
  return Math.hypot(spawnX - playerX, spawnZ - playerZ) >= MIN_HOSTILE_SPAWN_DISTANCE;
}

export function canSpawnHostileInChunk(existingHostilesInChunk: number): boolean {
  return existingHostilesInChunk < MAX_HOSTILES_PER_CHUNK;
}

export function computeSpawnLightLevel(
  isDaySurface: boolean,
  hasSkyAbove: boolean,
  nearestLightDist: number
): number {
  const skyLight = hasSkyAbove ? (isDaySurface ? 1.0 : 0.14) : 0.04;
  const artificial =
    nearestLightDist < 10 ? Math.max(0, 1 - nearestLightDist / 10) * 0.95 : 0;
  return Math.min(1, Math.max(skyLight, artificial));
}

export function isDarkEnoughForHostileSpawn(lightLevel: number): boolean {
  return lightLevel <= HOSTILE_SPAWN_LIGHT_THRESHOLD;
}

const shadowDiscGeo = new THREE.CircleGeometry(0.45, 16);
shadowDiscGeo.rotateX(-Math.PI / 2);
const shadowDiscMat = new THREE.MeshBasicMaterial({
  color: 0x050a08,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
});

function makePart(
  geo: THREE.BufferGeometry,
  color: number,
  roughness: number,
  metalness = 0.05
): { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial } {
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, mat };
}

function addCrispEyes(group: THREE.Group, y: number, z: number, spacing = 0.1, pupilHex = 0x111827, size = 0.08) {
  const wGeo = new THREE.BoxGeometry(size * 1.15, size * 0.85, 0.03);
  const pGeo = new THREE.BoxGeometry(size * 0.62, size * 0.65, 0.038);
  const wMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const pMat = new THREE.MeshStandardMaterial({ color: pupilHex, roughness: 0.2 });
  for (const s of [-1, 1]) {
    const white = new THREE.Mesh(wGeo, wMat);
    white.position.set(s * spacing, y, z);
    const pupil = new THREE.Mesh(pGeo, pMat);
    pupil.position.set(s * spacing, y, z + 0.008);
    group.add(white, pupil);
  }
}

export function createMobModel(
  type: MobType,
  variant: BiomeType = 'plains',
  profession?: VillagerProfession
): {
  group: THREE.Group;
  limbs: THREE.Object3D[];
  bodyMaterials: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const limbs: THREE.Object3D[] = [];
  const bodyMaterials: THREE.MeshStandardMaterial[] = [];

  const shadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
  shadow.position.y = 0.02;
  group.add(shadow);

  if (type === 'villager') {
    const profDef = profession ? VILLAGER_PROFESSION_DEFS[profession] : null;
    const robeHex = profDef
      ? profDef.robeHex
      : variant === 'snow'
        ? 0x3b5f8c
        : variant === 'desert'
          ? 0xd1b379
          : variant === 'sakura_glade'
            ? 0x9b4d6d
            : 0x7c4a25;
    const apronHex = profDef ? profDef.apronHex : variant === 'snow' ? 0xe6eff8 : 0xc7b299;
    const trimHex = profDef ? profDef.trimHex : 0x4b2c15;
    const robe = makePart(new THREE.BoxGeometry(0.52, 0.84, 0.36), robeHex, 0.85);
    robe.mesh.position.y = 0.56;
    const apron = makePart(new THREE.BoxGeometry(0.44, 0.54, 0.06), apronHex, 0.72);
    apron.mesh.position.set(0, 0.45, 0.19);
    const belt = makePart(new THREE.BoxGeometry(0.55, 0.09, 0.39), trimHex, 0.75);
    belt.mesh.position.set(0, 0.68, 0);
    const head = makePart(new THREE.BoxGeometry(0.44, 0.48, 0.44), 0xf3c39d, 0.65);
    head.mesh.position.y = 1.22;
    const nose = makePart(new THREE.BoxGeometry(0.11, 0.2, 0.14), 0xe2a882, 0.62);
    nose.mesh.position.set(0, 1.14, 0.26);
    const brow = makePart(new THREE.BoxGeometry(0.36, 0.06, 0.06), 0x3e2723, 0.7);
    brow.mesh.position.set(0, 1.32, 0.23);
    addCrispEyes(group, 1.24, 0.22, 0.1, 0x2563eb, 0.075);
    const arms = makePart(new THREE.BoxGeometry(0.62, 0.24, 0.28), Math.max(0, robeHex - 0x101010), 0.82);
    arms.mesh.position.set(0, 0.78, 0.12);
    const legL = makePart(new THREE.BoxGeometry(0.2, 0.32, 0.2), 0x4b2c15, 0.88);
    legL.mesh.position.set(-0.12, 0.16, 0);
    const legR = makePart(new THREE.BoxGeometry(0.2, 0.32, 0.2), 0x4b2c15, 0.88);
    legR.mesh.position.set(0.12, 0.16, 0);
    group.add(robe.mesh, apron.mesh, belt.mesh, head.mesh, nose.mesh, brow.mesh, arms.mesh, legL.mesh, legR.mesh);
    if (profDef) {
      if (profession === 'farmer') {
        const brim = makePart(new THREE.BoxGeometry(0.76, 0.06, 0.76), profDef.hatHex, 0.88);
        brim.mesh.position.set(0, 1.48, 0);
        const crown = makePart(new THREE.BoxGeometry(0.46, 0.18, 0.46), profDef.hatHex, 0.86);
        crown.mesh.position.set(0, 1.58, 0);
        group.add(brim.mesh, crown.mesh);
      } else if (profession === 'blacksmith') {
        const cap = makePart(new THREE.BoxGeometry(0.48, 0.16, 0.48), profDef.hatHex, 0.55, 0.45);
        cap.mesh.position.set(0, 1.52, 0);
        group.add(cap.mesh);
      } else if (profession === 'librarian') {
        const cap = makePart(new THREE.BoxGeometry(0.48, 0.22, 0.48), profDef.hatHex, 0.72);
        cap.mesh.position.set(0, 1.53, 0);
        const goldBand = makePart(new THREE.BoxGeometry(0.5, 0.05, 0.5), profDef.trimHex, 0.4, 0.6);
        goldBand.mesh.position.set(0, 1.44, 0);
        group.add(cap.mesh, goldBand.mesh);
      } else if (profession === 'butcher') {
        const toque = makePart(new THREE.BoxGeometry(0.44, 0.28, 0.44), profDef.hatHex, 0.78);
        toque.mesh.position.set(0, 1.56, 0);
        group.add(toque.mesh);
      } else {
        const beret = makePart(new THREE.BoxGeometry(0.54, 0.14, 0.54), profDef.hatHex, 0.7);
        beret.mesh.position.set(0, 1.51, 0);
        const badge = makePart(new THREE.BoxGeometry(0.14, 0.08, 0.04), profDef.trimHex, 0.35, 0.65);
        badge.mesh.position.set(0, 1.52, 0.28);
        group.add(beret.mesh, badge.mesh);
      }
    }
    limbs.push(legL.mesh, legR.mesh);
    bodyMaterials.push(robe.mat, head.mat);
  } else if (type === 'golem') {
    shadow.scale.setScalar(1.65);
    const torso = makePart(new THREE.BoxGeometry(0.95, 0.9, 0.54), 0xd4d7dd, 0.65, 0.25);
    torso.mesh.position.y = 1.2;
    const vine = makePart(new THREE.BoxGeometry(0.98, 0.22, 0.56), 0x4c8e3b, 0.9);
    vine.mesh.position.set(0, 1.15, 0);
    const head = makePart(new THREE.BoxGeometry(0.46, 0.54, 0.46), 0xe2e6ec, 0.58, 0.2);
    head.mesh.position.y = 1.92;
    const eyeL = makePart(new THREE.BoxGeometry(0.09, 0.07, 0.05), 0xef4444, 0.3);
    eyeL.mesh.position.set(-0.11, 1.96, 0.23);
    const eyeR = makePart(new THREE.BoxGeometry(0.09, 0.07, 0.05), 0xef4444, 0.3);
    eyeR.mesh.position.set(0.11, 1.96, 0.23);
    const armL = makePart(new THREE.BoxGeometry(0.28, 1.18, 0.28), 0xc5c9d1, 0.65, 0.25);
    armL.mesh.position.set(-0.64, 1.05, 0);
    const armR = makePart(new THREE.BoxGeometry(0.28, 1.18, 0.28), 0xc5c9d1, 0.65, 0.25);
    armR.mesh.position.set(0.64, 1.05, 0);
    const legL = makePart(new THREE.BoxGeometry(0.32, 0.76, 0.34), 0xb8bdc6, 0.7, 0.2);
    legL.mesh.position.set(-0.24, 0.38, 0);
    const legR = makePart(new THREE.BoxGeometry(0.32, 0.76, 0.34), 0xb8bdc6, 0.7, 0.2);
    legR.mesh.position.set(0.24, 0.38, 0);
    group.add(torso.mesh, vine.mesh, head.mesh, eyeL.mesh, eyeR.mesh, armL.mesh, armR.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh, armL.mesh, armR.mesh);
    bodyMaterials.push(torso.mat, head.mat, armL.mat, armR.mat);
  } else if (type === 'creeper') {
    const body = makePart(new THREE.BoxGeometry(0.46, 0.78, 0.34), 0x2e9c38, 0.85);
    body.mesh.position.y = 0.66;
    const head = makePart(new THREE.BoxGeometry(0.5, 0.5, 0.5), 0x39b544, 0.82);
    head.mesh.position.y = 1.3;
    const eyeL = makePart(new THREE.BoxGeometry(0.11, 0.11, 0.04), 0x111827, 0.5);
    eyeL.mesh.position.set(-0.12, 1.36, 0.25);
    const eyeR = makePart(new THREE.BoxGeometry(0.11, 0.11, 0.04), 0x111827, 0.5);
    eyeR.mesh.position.set(0.12, 1.36, 0.25);
    const mouth = makePart(new THREE.BoxGeometry(0.22, 0.14, 0.04), 0x111827, 0.5);
    mouth.mesh.position.set(0, 1.18, 0.25);
    const fl = makePart(new THREE.BoxGeometry(0.2, 0.3, 0.2), 0x25832e, 0.88);
    fl.mesh.position.set(-0.14, 0.15, 0.18);
    const fr = makePart(new THREE.BoxGeometry(0.2, 0.3, 0.2), 0x25832e, 0.88);
    fr.mesh.position.set(0.14, 0.15, 0.18);
    const bl = makePart(new THREE.BoxGeometry(0.2, 0.3, 0.2), 0x25832e, 0.88);
    bl.mesh.position.set(-0.14, 0.15, -0.18);
    const br = makePart(new THREE.BoxGeometry(0.2, 0.3, 0.2), 0x25832e, 0.88);
    br.mesh.position.set(0.14, 0.15, -0.18);
    group.add(body.mesh, head.mesh, eyeL.mesh, eyeR.mesh, mouth.mesh, fl.mesh, fr.mesh, bl.mesh, br.mesh);
    limbs.push(fl.mesh, fr.mesh, bl.mesh, br.mesh);
    bodyMaterials.push(body.mat, head.mat, fl.mat, fr.mat, bl.mat, br.mat);
  } else if (type === 'skeleton') {
    const torso = makePart(new THREE.BoxGeometry(0.4, 0.68, 0.22), 0xe5e7eb, 0.55);
    torso.mesh.position.y = 0.9;
    const head = makePart(new THREE.BoxGeometry(0.42, 0.42, 0.42), 0xf3f4f6, 0.5);
    head.mesh.position.y = 1.46;
    const eyeL = makePart(new THREE.BoxGeometry(0.09, 0.08, 0.04), 0x111827, 0.3);
    eyeL.mesh.position.set(-0.1, 1.48, 0.21);
    const eyeR = makePart(new THREE.BoxGeometry(0.09, 0.08, 0.04), 0x111827, 0.3);
    eyeR.mesh.position.set(0.1, 1.48, 0.21);
    const legL = makePart(new THREE.BoxGeometry(0.13, 0.56, 0.13), 0xd1d5db, 0.6);
    legL.mesh.position.set(-0.11, 0.28, 0);
    const legR = makePart(new THREE.BoxGeometry(0.13, 0.56, 0.13), 0xd1d5db, 0.6);
    legR.mesh.position.set(0.11, 0.28, 0);
    const armR = makePart(new THREE.BoxGeometry(0.12, 0.56, 0.12), 0xd1d5db, 0.6);
    armR.mesh.position.set(0.28, 0.95, 0.16);
    armR.mesh.rotation.x = -Math.PI / 2.4;
    const bow = makePart(new THREE.BoxGeometry(0.06, 0.52, 0.12), 0x78350f, 0.8);
    bow.mesh.position.set(0.28, 0.95, 0.45);
    group.add(torso.mesh, head.mesh, eyeL.mesh, eyeR.mesh, legL.mesh, legR.mesh, armR.mesh, bow.mesh);
    limbs.push(legL.mesh, legR.mesh);
    bodyMaterials.push(torso.mat, head.mat);
  } else if (type === 'zombie' || type === 'husk') {
    const isHusk = type === 'husk';
    const skin = isHusk ? 0xc29e68 : 0x4b8f42;
    const shirt = isHusk ? 0x8f7448 : 0x1d6b8a;
    const pants = isHusk ? 0x6b5836 : 0x2e3b6e;
    const torso = makePart(new THREE.BoxGeometry(0.46, 0.72, 0.26), shirt, 0.85);
    torso.mesh.position.y = 0.9;
    const head = makePart(new THREE.BoxGeometry(0.46, 0.46, 0.46), skin, 0.8);
    head.mesh.position.y = 1.49;
    if (isHusk) {
      const bandage = makePart(new THREE.BoxGeometry(0.48, 0.12, 0.48), 0xe6d3a3, 0.9);
      bandage.mesh.position.y = 1.56;
      group.add(bandage.mesh);
    }
    addCrispEyes(group, 1.5, 0.23, 0.1, isHusk ? 0x4a3118 : 0x111827, 0.08);
    const armL = makePart(new THREE.BoxGeometry(0.18, 0.58, 0.18), skin, 0.8);
    armL.mesh.position.set(-0.32, 1.05, 0.22);
    armL.mesh.rotation.x = -Math.PI / 2.2;
    const armR = makePart(new THREE.BoxGeometry(0.18, 0.58, 0.18), skin, 0.8);
    armR.mesh.position.set(0.32, 1.05, 0.22);
    armR.mesh.rotation.x = -Math.PI / 2.2;
    const legL = makePart(new THREE.BoxGeometry(0.2, 0.54, 0.22), pants, 0.88);
    legL.mesh.position.set(-0.12, 0.27, 0);
    const legR = makePart(new THREE.BoxGeometry(0.2, 0.54, 0.22), pants, 0.88);
    legR.mesh.position.set(0.12, 0.27, 0);
    group.add(torso.mesh, head.mesh, armL.mesh, armR.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh);
    bodyMaterials.push(torso.mat, head.mat);
  } else if (type === 'wolf') {
    shadow.scale.setScalar(1.05);
    const fur = variant === 'snow' ? 0xf2f6fa : 0xd9dee3;
    const mane = variant === 'snow' ? 0xe1e8f0 : 0xb8c0c8;
    const body = makePart(new THREE.BoxGeometry(0.46, 0.42, 0.78), fur, 0.9);
    body.mesh.position.set(0, 0.48, -0.04);
    const collar = makePart(new THREE.BoxGeometry(0.52, 0.46, 0.34), mane, 0.92);
    collar.mesh.position.set(0, 0.51, 0.24);
    const head = makePart(new THREE.BoxGeometry(0.38, 0.34, 0.36), fur, 0.88);
    head.mesh.position.set(0, 0.62, 0.52);
    const snout = makePart(new THREE.BoxGeometry(0.2, 0.16, 0.24), 0xcfd6de, 0.8);
    snout.mesh.position.set(0, 0.56, 0.76);
    const nose = makePart(new THREE.BoxGeometry(0.08, 0.06, 0.05), 0x111827, 0.35);
    nose.mesh.position.set(0, 0.6, 0.88);
    const earL = makePart(new THREE.BoxGeometry(0.1, 0.14, 0.08), mane, 0.88);
    earL.mesh.position.set(-0.13, 0.84, 0.5);
    const earR = makePart(new THREE.BoxGeometry(0.1, 0.14, 0.08), mane, 0.88);
    earR.mesh.position.set(0.13, 0.84, 0.5);
    addCrispEyes(group, 0.66, 0.7, 0.095, variant === 'snow' ? 0x38bdf8 : 0x1e293b, 0.068);
    const tail = makePart(new THREE.BoxGeometry(0.16, 0.16, 0.44), mane, 0.9);
    tail.mesh.position.set(0, 0.54, -0.58);
    tail.mesh.rotation.x = 0.42;
    const tameBand = makePart(new THREE.BoxGeometry(0.42, 0.11, 0.12), 0xef4444, 0.55);
    tameBand.mesh.position.set(0, 0.58, 0.36);
    tameBand.mesh.visible = false;
    group.userData.collarMesh = tameBand.mesh;
    const legGeo = new THREE.BoxGeometry(0.13, 0.34, 0.13);
    const l1 = makePart(legGeo, fur, 0.9); l1.mesh.position.set(-0.15, 0.17, 0.26);
    const l2 = makePart(legGeo, fur, 0.9); l2.mesh.position.set(0.15, 0.17, 0.26);
    const l3 = makePart(legGeo, fur, 0.9); l3.mesh.position.set(-0.15, 0.17, -0.28);
    const l4 = makePart(legGeo, fur, 0.9); l4.mesh.position.set(0.15, 0.17, -0.28);
    group.add(body.mesh, collar.mesh, head.mesh, snout.mesh, nose.mesh, earL.mesh, earR.mesh, tail.mesh, tameBand.mesh, l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    limbs.push(l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    bodyMaterials.push(body.mat, collar.mat, head.mat);
  } else if (type === 'fox') {
    shadow.scale.setScalar(0.85);
    const coat = variant === 'snow' ? 0xf8fafc : variant === 'sakura_glade' ? 0xf48fb1 : 0xe67e22;
    const tip = 0xffffff;
    const body = makePart(new THREE.BoxGeometry(0.36, 0.28, 0.62), coat, 0.88);
    body.mesh.position.set(0, 0.32, 0);
    const head = makePart(new THREE.BoxGeometry(0.34, 0.28, 0.32), coat, 0.86);
    head.mesh.position.set(0, 0.4, 0.4);
    const snout = makePart(new THREE.BoxGeometry(0.16, 0.11, 0.2), tip, 0.82);
    snout.mesh.position.set(0, 0.34, 0.6);
    const nose = makePart(new THREE.BoxGeometry(0.06, 0.05, 0.05), 0x1e293b, 0.3);
    nose.mesh.position.set(0, 0.37, 0.7);
    const earL = makePart(new THREE.BoxGeometry(0.1, 0.14, 0.06), coat, 0.86);
    earL.mesh.position.set(-0.12, 0.58, 0.38);
    const earR = makePart(new THREE.BoxGeometry(0.1, 0.14, 0.06), coat, 0.86);
    earR.mesh.position.set(0.12, 0.58, 0.38);
    addCrispEyes(group, 0.42, 0.56, 0.085, 0x111827, 0.06);
    const tail = makePart(new THREE.BoxGeometry(0.18, 0.16, 0.44), coat, 0.9);
    tail.mesh.position.set(0, 0.36, -0.48);
    const tailTip = makePart(new THREE.BoxGeometry(0.19, 0.17, 0.16), tip, 0.9);
    tailTip.mesh.position.set(0, 0.36, -0.68);
    const foxCollar = makePart(new THREE.BoxGeometry(0.38, 0.08, 0.1), 0x10b981, 0.5);
    foxCollar.mesh.position.set(0, 0.34, 0.25);
    foxCollar.mesh.visible = false;
    group.userData.collarMesh = foxCollar.mesh;
    const legGeo = new THREE.BoxGeometry(0.1, 0.24, 0.1);
    const l1 = makePart(legGeo, 0x3e2723, 0.88); l1.mesh.position.set(-0.12, 0.12, 0.2);
    const l2 = makePart(legGeo, 0x3e2723, 0.88); l2.mesh.position.set(0.12, 0.12, 0.2);
    const l3 = makePart(legGeo, 0x3e2723, 0.88); l3.mesh.position.set(-0.12, 0.12, -0.2);
    const l4 = makePart(legGeo, 0x3e2723, 0.88); l4.mesh.position.set(0.12, 0.12, -0.2);
    group.add(body.mesh, head.mesh, snout.mesh, nose.mesh, earL.mesh, earR.mesh, tail.mesh, tailTip.mesh, foxCollar.mesh, l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    limbs.push(l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    bodyMaterials.push(body.mat, head.mat, tail.mat);
  } else if (type === 'dolphin') {
    shadow.visible = false;
    const body = makePart(new THREE.BoxGeometry(0.42, 0.34, 1.1), 0x8ea9c4, 0.38, 0.08);
    body.mesh.position.set(0, 0.25, 0);
    const belly = makePart(new THREE.BoxGeometry(0.36, 0.1, 0.96), 0xe2eef8, 0.4);
    belly.mesh.position.set(0, 0.08, 0);
    const head = makePart(new THREE.BoxGeometry(0.38, 0.3, 0.38), 0x829eb8, 0.36);
    head.mesh.position.set(0, 0.24, 0.66);
    const rostrum = makePart(new THREE.BoxGeometry(0.16, 0.12, 0.32), 0x8ea9c4, 0.36);
    rostrum.mesh.position.set(0, 0.17, 0.95);
    const finTop = makePart(new THREE.BoxGeometry(0.08, 0.26, 0.24), 0x6f8ba8, 0.4);
    finTop.mesh.position.set(0, 0.5, -0.05);
    finTop.mesh.rotation.x = -0.35;
    const tail = makePart(new THREE.BoxGeometry(0.56, 0.08, 0.28), 0x6f8ba8, 0.4);
    tail.mesh.position.set(0, 0.24, -0.68);
    addCrispEyes(group, 0.28, 0.78, 0.16, 0x0f172a, 0.055);
    group.add(body.mesh, belly.mesh, head.mesh, rostrum.mesh, finTop.mesh, tail.mesh);
    limbs.push(tail.mesh);
    bodyMaterials.push(body.mat, head.mat);
  } else if (type === 'fish') {
    shadow.visible = false;
    const col = variant === 'river' ? 0x68b5a0 : variant === 'ocean' ? 0x38bdf8 : 0xfb923c;
    const body = makePart(new THREE.BoxGeometry(0.14, 0.24, 0.42), col, 0.32, 0.12);
    body.mesh.position.set(0, 0.2, 0);
    const stripe = makePart(new THREE.BoxGeometry(0.16, 0.22, 0.1), 0xfef08a, 0.35);
    stripe.mesh.position.set(0, 0.2, 0.02);
    const tail = makePart(new THREE.BoxGeometry(0.06, 0.28, 0.2), col, 0.35);
    tail.mesh.position.set(0, 0.2, -0.28);
    const fin = makePart(new THREE.BoxGeometry(0.05, 0.12, 0.22), 0xf8fafc, 0.38);
    fin.mesh.position.set(0, 0.34, -0.02);
    group.add(body.mesh, stripe.mesh, tail.mesh, fin.mesh);
    limbs.push(tail.mesh);
    bodyMaterials.push(body.mat);
  } else if (type === 'frog') {
    shadow.scale.setScalar(0.7);
    const frogCol = variant === 'snow' ? 0xdbeafe : variant === 'desert' ? 0xd4a373 : 0x5c8c32;
    const body = makePart(new THREE.BoxGeometry(0.42, 0.24, 0.44), frogCol, 0.65);
    body.mesh.position.y = 0.18;
    const throat = makePart(new THREE.BoxGeometry(0.34, 0.12, 0.22), 0xe6d690, 0.6);
    throat.mesh.position.set(0, 0.14, 0.14);
    const eyeL = makePart(new THREE.BoxGeometry(0.11, 0.11, 0.11), 0xfbbf24, 0.35);
    eyeL.mesh.position.set(-0.13, 0.33, 0.13);
    const eyeR = makePart(new THREE.BoxGeometry(0.11, 0.11, 0.11), 0xfbbf24, 0.35);
    eyeR.mesh.position.set(0.13, 0.33, 0.13);
    const legL = makePart(new THREE.BoxGeometry(0.12, 0.14, 0.22), 0x456e24, 0.72);
    legL.mesh.position.set(-0.22, 0.08, -0.06);
    const legR = makePart(new THREE.BoxGeometry(0.12, 0.14, 0.22), 0x456e24, 0.72);
    legR.mesh.position.set(0.22, 0.08, -0.06);
    group.add(body.mesh, throat.mesh, eyeL.mesh, eyeR.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh);
    bodyMaterials.push(body.mat, throat.mat);
  } else if (type === 'spider') {
    shadow.scale.setScalar(1.35);
    const abdomen = makePart(new THREE.BoxGeometry(0.62, 0.44, 0.66), 0x262328, 0.78);
    abdomen.mesh.position.set(0, 0.4, -0.34);
    const thorax = makePart(new THREE.BoxGeometry(0.46, 0.34, 0.44), 0x2e2a30, 0.78);
    thorax.mesh.position.set(0, 0.38, 0.14);
    const head = makePart(new THREE.BoxGeometry(0.42, 0.36, 0.36), 0x211e22, 0.75);
    head.mesh.position.set(0, 0.38, 0.48);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xdc2626, emissiveIntensity: 1.1, roughness: 0.2 });
    const eyeGeo = new THREE.BoxGeometry(0.08, 0.06, 0.04);
    const e1 = new THREE.Mesh(eyeGeo, eyeMat); e1.position.set(-0.12, 0.42, 0.67);
    const e2 = new THREE.Mesh(eyeGeo, eyeMat); e2.position.set(-0.04, 0.4, 0.67);
    const e3 = new THREE.Mesh(eyeGeo, eyeMat); e3.position.set(0.04, 0.4, 0.67);
    const e4 = new THREE.Mesh(eyeGeo, eyeMat); e4.position.set(0.12, 0.42, 0.67);
    group.add(abdomen.mesh, thorax.mesh, head.mesh, e1, e2, e3, e4);
    const legGeo = new THREE.BoxGeometry(0.56, 0.1, 0.1);
    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 4; k++) {
        const leg = makePart(legGeo, 0x1d1a1f, 0.85);
        leg.mesh.position.set(side * 0.46, 0.24, -0.22 + k * 0.18);
        leg.mesh.rotation.z = side * -0.42;
        leg.mesh.rotation.y = side * (0.28 - k * 0.18);
        group.add(leg.mesh);
        limbs.push(leg.mesh);
      }
    }
    bodyMaterials.push(abdomen.mat, thorax.mat, head.mat);
  } else if (type === 'sheep') {
    shadow.scale.setScalar(1.25);
    const woolHex =
      variant === 'sakura_glade' ? 0xfbd5e6 :
      variant === 'forest_sleep' ? 0xf5d093 :
      variant === 'swamp' ? 0xc2ccb8 :
      variant === 'snow' ? 0xf8fbff :
      0xf3f4f0;
    const wool = makePart(new THREE.BoxGeometry(0.68, 0.58, 0.94), woolHex, 0.95);
    wool.mesh.position.y = 0.56;
    const headWool = makePart(new THREE.BoxGeometry(0.46, 0.44, 0.42), woolHex, 0.95);
    headWool.mesh.position.set(0, 0.74, 0.52);
    const face = makePart(new THREE.BoxGeometry(0.36, 0.34, 0.18), 0xdcb89b, 0.8);
    face.mesh.position.set(0, 0.69, 0.68);
    addCrispEyes(group, 0.75, 0.77, 0.1, 0x111827, 0.068);
    const earL = makePart(new THREE.BoxGeometry(0.14, 0.08, 0.12), 0xdcb89b, 0.85);
    earL.mesh.position.set(-0.24, 0.78, 0.64);
    const earR = makePart(new THREE.BoxGeometry(0.14, 0.08, 0.12), 0xdcb89b, 0.85);
    earR.mesh.position.set(0.24, 0.78, 0.64);
    const legGeo = new THREE.BoxGeometry(0.17, 0.36, 0.17);
    const l1 = makePart(legGeo, 0xd4b196, 0.88); l1.mesh.position.set(-0.2, 0.18, 0.28);
    const l2 = makePart(legGeo, 0xd4b196, 0.88); l2.mesh.position.set(0.2, 0.18, 0.28);
    const l3 = makePart(legGeo, 0xd4b196, 0.88); l3.mesh.position.set(-0.2, 0.18, -0.28);
    const l4 = makePart(legGeo, 0xd4b196, 0.88); l4.mesh.position.set(0.2, 0.18, -0.28);
    group.add(wool.mesh, headWool.mesh, face.mesh, earL.mesh, earR.mesh, l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    limbs.push(l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    bodyMaterials.push(wool.mat, headWool.mat, face.mat);
  } else if (type === 'chicken') {
    shadow.scale.setScalar(0.75);
    const featherHex =
      variant === 'forest_sleep' ? 0xe8b878 : variant === 'swamp' ? 0xd9cbb8 : variant === 'sakura_glade' ? 0xfce7f3 : 0xf8faf8;
    const body = makePart(new THREE.BoxGeometry(0.38, 0.34, 0.48), featherHex, 0.9);
    body.mesh.position.set(0, 0.36, 0);
    const wingL = makePart(new THREE.BoxGeometry(0.08, 0.22, 0.34), 0xe8eae4, 0.9);
    wingL.mesh.position.set(-0.22, 0.38, 0);
    const wingR = makePart(new THREE.BoxGeometry(0.08, 0.22, 0.34), 0xe8eae4, 0.9);
    wingR.mesh.position.set(0.22, 0.38, 0);
    const head = makePart(new THREE.BoxGeometry(0.26, 0.32, 0.24), featherHex, 0.88);
    head.mesh.position.set(0, 0.58, 0.22);
    const beak = makePart(new THREE.BoxGeometry(0.16, 0.08, 0.14), 0xf59e0b, 0.6);
    beak.mesh.position.set(0, 0.57, 0.36);
    const comb = makePart(new THREE.BoxGeometry(0.08, 0.1, 0.14), variant === 'snow' ? 0x60a5fa : 0xdc2626, 0.7);
    comb.mesh.position.set(0, 0.75, 0.22);
    const wattle = makePart(new THREE.BoxGeometry(0.08, 0.1, 0.08), 0xdc2626, 0.7);
    wattle.mesh.position.set(0, 0.48, 0.33);
    addCrispEyes(group, 0.62, 0.34, 0.075, 0x111827, 0.048);
    const legL = makePart(new THREE.BoxGeometry(0.08, 0.2, 0.12), 0xf59e0b, 0.75);
    legL.mesh.position.set(-0.1, 0.1, 0.02);
    const legR = makePart(new THREE.BoxGeometry(0.08, 0.2, 0.12), 0xf59e0b, 0.75);
    legR.mesh.position.set(0.1, 0.1, 0.02);
    group.add(body.mesh, wingL.mesh, wingR.mesh, head.mesh, beak.mesh, comb.mesh, wattle.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh);
    bodyMaterials.push(body.mat, head.mat);
  } else if (type === 'elder_guardian') {
    shadow.scale.setScalar(2.4);
    const core = makePart(new THREE.BoxGeometry(1.45, 1.45, 1.45), 0xb8c7c4, 0.42, 0.2);
    core.mesh.position.y = 1.05;
    const crown = makePart(new THREE.BoxGeometry(1.56, 0.34, 1.56), 0x1e6e68, 0.52, 0.25);
    crown.mesh.position.y = 1.62;
    const eyeSocket = makePart(new THREE.BoxGeometry(0.56, 0.44, 0.14), 0xf8fafc, 0.25);
    eyeSocket.mesh.position.set(0, 1.08, 0.72);
    const iris = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.4, roughness: 0.2 })
    );
    iris.position.set(0, 1.08, 0.75);
    const tail = makePart(new THREE.BoxGeometry(0.46, 0.58, 0.95), 0x2dd4bf, 0.45);
    tail.mesh.position.set(0, 1.02, -1.05);
    group.add(core.mesh, crown.mesh, eyeSocket.mesh, iris, tail.mesh);
    const spikeGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
    for (const sx of [-0.9, 0.9]) {
      for (const sy of [0.55, 1.55]) {
        const sp = makePart(spikeGeo, 0xfbbf24, 0.4, 0.25);
        sp.mesh.position.set(sx, sy, 0);
        sp.mesh.rotation.z = sx > 0 ? -Math.PI / 3 : Math.PI / 3;
        group.add(sp.mesh);
        limbs.push(sp.mesh);
      }
    }
    limbs.push(tail.mesh);
    bodyMaterials.push(core.mat, crown.mat, tail.mat);
  } else if (type === 'lava_overlord') {
    shadow.scale.setScalar(2.3);
    const chest = makePart(new THREE.BoxGeometry(1.18, 1.24, 0.76), 0x2b0a0e, 0.65, 0.25);
    chest.mesh.position.y = 1.42;
    const magmaCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.72, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.35, roughness: 0.3 })
    );
    magmaCore.position.y = 1.42;
    const head = makePart(new THREE.BoxGeometry(0.68, 0.68, 0.68), 0x1c080a, 0.6, 0.2);
    head.mesh.position.y = 2.38;
    const hornGeo = new THREE.BoxGeometry(0.16, 0.56, 0.16);
    const hL = makePart(hornGeo, 0xfbbf24, 0.35, 0.35); hL.mesh.position.set(-0.34, 2.82, 0.05); hL.mesh.rotation.z = 0.25;
    const hR = makePart(hornGeo, 0xfbbf24, 0.35, 0.35); hR.mesh.position.set(0.34, 2.82, 0.05); hR.mesh.rotation.z = -0.25;
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.6, roughness: 0.2 });
    const eL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), eyeMat); eL.position.set(-0.16, 2.42, 0.34);
    const eR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), eyeMat); eR.position.set(0.16, 2.42, 0.34);
    const armL = makePart(new THREE.BoxGeometry(0.34, 1.18, 0.34), 0x450a0a, 0.7); armL.mesh.position.set(-0.82, 1.36, 0);
    const armR = makePart(new THREE.BoxGeometry(0.34, 1.18, 0.34), 0x450a0a, 0.7); armR.mesh.position.set(0.82, 1.36, 0);
    const legL = makePart(new THREE.BoxGeometry(0.38, 0.82, 0.38), 0x1c080a, 0.75); legL.mesh.position.set(-0.3, 0.41, 0);
    const legR = makePart(new THREE.BoxGeometry(0.38, 0.82, 0.38), 0x1c080a, 0.75); legR.mesh.position.set(0.3, 0.41, 0);
    group.add(chest.mesh, magmaCore, head.mesh, hL.mesh, hR.mesh, eL, eR, armL.mesh, armR.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh, armL.mesh, armR.mesh);
    bodyMaterials.push(chest.mat, head.mat, armL.mat, armR.mat);
  } else if (type === 'sculk_warden') {
    // Towering Deep Dark Warden boss with glowing cyan chest soul ribs & vibrating antler sensors
    shadow.scale.setScalar(2.75);
    const torso = makePart(new THREE.BoxGeometry(1.42, 1.52, 0.88), 0x0a252e, 0.62, 0.25);
    torso.mesh.position.y = 1.66;
    const soulCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.96, 0.92),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.55, roughness: 0.2 })
    );
    soulCore.position.y = 1.68;
    // Rib slats across glowing chest
    for (const ry of [1.44, 1.68, 1.92]) {
      const rib = makePart(new THREE.BoxGeometry(1.06, 0.1, 0.96), 0x06161c, 0.5);
      rib.mesh.position.y = ry;
      group.add(rib.mesh);
    }
    const head = makePart(new THREE.BoxGeometry(0.94, 0.78, 0.68), 0x0c2d38, 0.55, 0.2);
    head.mesh.position.y = 2.74;
    const mouth = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.24, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x083344, emissive: 0x0891b2, emissiveIntensity: 0.9, roughness: 0.35 })
    );
    mouth.position.set(0, 2.58, 0.34);
    // Pulsing cyan vibration antler tendrils
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.35, roughness: 0.25 });
    const aL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.14), antlerMat);
    aL.position.set(-0.56, 3.06, 0.04); aL.rotation.z = 0.42;
    const aR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.14), antlerMat);
    aR.position.set(0.56, 3.06, 0.04); aR.rotation.z = -0.42;
    const armL = makePart(new THREE.BoxGeometry(0.46, 1.66, 0.46), 0x081e26, 0.66);
    armL.mesh.position.set(-0.98, 1.56, 0);
    const armR = makePart(new THREE.BoxGeometry(0.46, 1.66, 0.46), 0x081e26, 0.66);
    armR.mesh.position.set(0.98, 1.56, 0);
    const legL = makePart(new THREE.BoxGeometry(0.44, 0.94, 0.44), 0x06161c, 0.72);
    legL.mesh.position.set(-0.36, 0.47, 0);
    const legR = makePart(new THREE.BoxGeometry(0.44, 0.94, 0.44), 0x06161c, 0.72);
    legR.mesh.position.set(0.36, 0.47, 0);
    group.add(torso.mesh, soulCore, head.mesh, mouth, aL, aR, armL.mesh, armR.mesh, legL.mesh, legR.mesh);
    limbs.push(legL.mesh, legR.mesh, armL.mesh, armR.mesh, aL, aR);
    bodyMaterials.push(torso.mat, head.mat, armL.mat, armR.mat);
  } else {
    // Pig or Cow with biome color variants + eyes, ears & horns/tail
    const isPig = type === 'pig';
    shadow.scale.setScalar(1.25);
    const bodyHex = isPig
      ? variant === 'swamp' ? 0x8d6e63 : variant === 'snow' ? 0xf8bbd0 : 0xf4a7b9
      : variant === 'snow' ? 0xecf0f1 : variant === 'forest_sleep' ? 0x9b4628 : 0x6b442a;
    const headHex = isPig
      ? variant === 'swamp' ? 0x795548 : 0xf7b6c5
      : variant === 'snow' ? 0x374151 : variant === 'forest_sleep' ? 0x80361e : 0x563520;
    const body = makePart(new THREE.BoxGeometry(0.58, 0.52, 0.86), bodyHex, 0.82);
    body.mesh.position.y = 0.52;
    const head = makePart(new THREE.BoxGeometry(0.46, 0.44, 0.44), headHex, 0.78);
    head.mesh.position.set(0, 0.68, 0.52);
    const snout = makePart(new THREE.BoxGeometry(0.24, 0.18, 0.1), isPig ? 0xe58ca0 : 0xd6c3b3, 0.65);
    snout.mesh.position.set(0, 0.61, 0.76);
    addCrispEyes(group, 0.74, 0.74, 0.13, 0x111827, 0.068);
    if (!isPig) {
      const hornGeo = new THREE.BoxGeometry(0.08, 0.16, 0.08);
      const hL = makePart(hornGeo, 0xe5e7eb, 0.55); hL.mesh.position.set(-0.22, 0.94, 0.52);
      const hR = makePart(hornGeo, 0xe5e7eb, 0.55); hR.mesh.position.set(0.22, 0.94, 0.52);
      group.add(hL.mesh, hR.mesh);
    }
    const legCol = isPig ? headHex : 0x422818;
    const l1 = makePart(new THREE.BoxGeometry(0.18, 0.34, 0.18), legCol, 0.86);
    l1.mesh.position.set(-0.18, 0.17, 0.28);
    const l2 = makePart(new THREE.BoxGeometry(0.18, 0.34, 0.18), legCol, 0.86);
    l2.mesh.position.set(0.18, 0.17, 0.28);
    const l3 = makePart(new THREE.BoxGeometry(0.18, 0.34, 0.18), legCol, 0.86);
    l3.mesh.position.set(-0.18, 0.17, -0.28);
    const l4 = makePart(new THREE.BoxGeometry(0.18, 0.34, 0.18), legCol, 0.86);
    l4.mesh.position.set(0.18, 0.17, -0.28);
    group.add(body.mesh, head.mesh, snout.mesh, l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    limbs.push(l1.mesh, l2.mesh, l3.mesh, l4.mesh);
    bodyMaterials.push(body.mat, head.mat);
  }

  return { group, limbs, bodyMaterials };
}

/**
 * Pure loot table for passive animals & hostile monsters.
 * Zombie drops exactly 2 rotten_flesh + exact 0.045% (0.00045) chance of iron_ingot!
 */
export function getMobDrops(type: MobType, rand: () => number = Math.random): ItemId[] {
  switch (type) {
    case 'sheep':
      return rand() < 0.5 ? ['raw_mutton', 'wool', 'wool'] : ['raw_mutton', 'wool'];
    case 'cow':
      return rand() < 0.5 ? ['raw_beef', 'raw_beef', 'leather'] : ['raw_beef', 'leather'];
    case 'pig':
      return rand() < 0.5 ? ['raw_pork', 'raw_pork'] : ['raw_pork'];
    case 'chicken':
      return ['raw_chicken', 'string'];
    case 'wolf':
      return ['bone', 'leather'];
    case 'fox':
      return ['leather'];
    case 'fish':
      return ['raw_fish'];
    case 'dolphin':
      return rand() < 0.5 ? ['raw_fish', 'pearl'] : ['pearl'];
    case 'spider':
      return rand() < 0.5 ? ['string', 'string'] : ['string'];
    case 'skeleton':
      return ['bone', 'arrow', 'arrow', 'string', 'bow'];
    case 'zombie': {
      const drops: ItemId[] = ['rotten_flesh', 'rotten_flesh'];
      if (rand() < 0.00045) {
        drops.push('iron_ingot');
      }
      return drops;
    }
    case 'husk': {
      const drops: ItemId[] = ['rotten_flesh', 'rotten_flesh'];
      if (rand() < 0.05) drops.push('gold_ingot');
      return drops;
    }
    case 'creeper':
      return rand() < 0.5 ? ['gunpowder', 'gunpowder'] : ['gunpowder'];
    case 'golem':
      return ['iron_ingot', 'iron_ingot'];
    case 'elder_guardian':
      return ['prismarine_shard', 'prismarine_shard', 'prismarine_shard', 'pearl', 'pearl', 'diamond', BLOCKS.SEA_LANTERN, BLOCKS.SEA_LANTERN];
    case 'lava_overlord':
      return ['nether_core', 'nether_core', 'fire_shard', 'fire_shard', 'fire_shard', 'diamond', 'diamond', 'gold_ingot', 'gold_ingot'];
    case 'sculk_warden':
      return ['starfruit', 'starfruit', 'diamond', 'diamond', 'emerald', 'emerald', 318, 315];
    default:
      return [];
  }
}
