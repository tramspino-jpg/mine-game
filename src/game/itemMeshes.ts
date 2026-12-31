import * as THREE from 'three';
import { VIEWMODEL_SCALES } from './movement';
import { isCarpetBlock } from './decorExpansion';
import { BLOCK_UVS, getBlockFaceCoord, getItemPixelArt, getUV } from './textures';
import { BLOCKS, ItemId } from './types';

function pushFace(
  pos: number[],
  norm: number[],
  uv: number[],
  col: number[],
  idx: number[],
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  nx: number,
  ny: number,
  nz: number,
  u: [number, number, number, number, number, number, number, number],
  shade: number
) {
  const v = pos.length / 3;
  pos.push(...p0, ...p1, ...p2, ...p3);
  norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
  uv.push(u[0], u[1], u[2], u[3], u[4], u[5], u[6], u[7]);
  col.push(shade, shade, shade, shade, shade, shade, shade, shade, shade, shade, shade, shade);
  idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
}

/**
 * Builds an exact miniature 3D voxel cube matching chunkMesher.ts face-for-face
 * (distinct top/bottom/front/back/right/left UVs + authentic directional shading).
 */
export function buildVoxelCubeGeometry(blockId: number, size = 0.28): THREE.BufferGeometry {
  const h = size * 0.5;
  const pos: number[] = [];
  const norm: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];

  const uvOf = (dir: 'top' | 'bottom' | 'front' | 'back' | 'right' | 'left') => {
    const [c, r] = getBlockFaceCoord(blockId, dir);
    return getUV(c, r);
  };

  // Top (+Y)
  pushFace(pos, norm, uv, col, idx, [-h, h, -h], [h, h, -h], [-h, h, h], [h, h, h], 0, 1, 0, uvOf('top'), 1.0);
  // Bottom (-Y)
  pushFace(pos, norm, uv, col, idx, [-h, -h, h], [h, -h, h], [-h, -h, -h], [h, -h, -h], 0, -1, 0, uvOf('bottom'), 0.58);
  // Front (+Z)
  pushFace(pos, norm, uv, col, idx, [-h, h, h], [h, h, h], [-h, -h, h], [h, -h, h], 0, 0, 1, uvOf('front'), 0.88);
  // Back (-Z)
  pushFace(pos, norm, uv, col, idx, [h, h, -h], [-h, h, -h], [h, -h, -h], [-h, -h, -h], 0, 0, -1, uvOf('back'), 0.82);
  // Right (+X)
  pushFace(pos, norm, uv, col, idx, [h, h, h], [h, h, -h], [h, -h, h], [h, -h, -h], 1, 0, 0, uvOf('right'), 0.76);
  // Left (-X)
  pushFace(pos, norm, uv, col, idx, [-h, h, -h], [-h, h, h], [-h, -h, -h], [-h, -h, h], -1, 0, 0, uvOf('left'), 0.78);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

function buildFlatSpriteCrossGeometry(colIdx: number, rowIdx: number, size = 0.34, flat = false): THREE.BufferGeometry {
  const h = size * 0.5;
  const pos: number[] = [];
  const norm: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const u = getUV(colIdx, rowIdx);

  if (flat) {
    pushFace(pos, norm, uv, col, idx, [-h, 0.02, -h], [h, 0.02, -h], [-h, 0.02, h], [h, 0.02, h], 0, 1, 0, u, 1.0);
  } else {
    pushFace(pos, norm, uv, col, idx, [-h, h, 0], [h, h, 0], [-h, -h, 0], [h, -h, 0], 0, 0, 1, u, 1.0);
    pushFace(pos, norm, uv, col, idx, [0, h, -h], [0, h, h], [0, -h, -h], [0, -h, h], 1, 0, 0, u, 0.9);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

const extrudedGeoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Builds a crisp, authentic Minecraft-style extruded 3D voxel geometry from a 16x16 pixel-art item matrix.
 * Cached so each tool/gem/food builds geometry only once.
 */
function buildExtrudedPixelItemGeometry(itemId: ItemId): THREE.BufferGeometry | null {
  const key = String(itemId);
  const cached = extrudedGeoCache.get(key);
  if (cached) return cached;

  const spec = getItemPixelArt(itemId);
  if (!spec) return null;

  const px = 1 / 16;
  const depth = px * 1.1;
  const hz = depth * 0.5;
  const pos: number[] = [];
  const norm: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color();

  const isFilled = (x: number, y: number) => {
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return false;
    const ch = spec.rows[y]?.[x];
    return Boolean(ch && ch !== '.' && spec.palette[ch]);
  };

  const addQuad = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    nx: number,
    ny: number,
    nz: number,
    shade: number
  ) => {
    const v = pos.length / 3;
    pos.push(...p0, ...p1, ...p2, ...p3);
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    const cr = c.r * shade;
    const cg = c.g * shade;
    const cb = c.b * shade;
    col.push(cr, cg, cb, cr, cg, cb, cr, cg, cb, cr, cg, cb);
    idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
  };

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (!isFilled(x, y)) continue;
      const hex = spec.palette[spec.rows[y][x]];
      c.set(hex);

      const x0 = (x - 8) * px;
      const x1 = x0 + px;
      const y1 = (8 - y) * px;
      const y0 = y1 - px;

      // Front (+Z) & Back (-Z)
      addQuad([x0, y1, hz], [x1, y1, hz], [x0, y0, hz], [x1, y0, hz], 0, 0, 1, 1.0);
      addQuad([x1, y1, -hz], [x0, y1, -hz], [x1, y0, -hz], [x0, y0, -hz], 0, 0, -1, 0.84);

      // Exposed edges for true extruded 3D thickness!
      if (!isFilled(x - 1, y)) addQuad([x0, y1, -hz], [x0, y1, hz], [x0, y0, -hz], [x0, y0, hz], -1, 0, 0, 0.72);
      if (!isFilled(x + 1, y)) addQuad([x1, y1, hz], [x1, y1, -hz], [x1, y0, hz], [x1, y0, -hz], 1, 0, 0, 0.72);
      if (!isFilled(x, y - 1)) addQuad([x0, y1, -hz], [x1, y1, -hz], [x0, y1, hz], [x1, y1, hz], 0, 1, 0, 0.92);
      if (!isFilled(x, y + 1)) addQuad([x0, y0, hz], [x1, y0, hz], [x0, y0, -hz], [x1, y0, -hz], 0, -1, 0, 0.62);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  extrudedGeoCache.set(key, geo);
  return geo;
}

const sharedPixelItemMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.48,
  metalness: 0.14,
  envMapIntensity: 0.55,
});

const sharedDropArmMat = new THREE.MeshStandardMaterial({
  color: 0xd9a882,
  roughness: 0.82,
  metalness: 0.02,
});

const sharedSleeveMat = new THREE.MeshStandardMaterial({
  color: 0x1ea3b0,
  roughness: 0.86,
  metalness: 0.02,
});

const sharedShieldWoodMat = new THREE.MeshStandardMaterial({
  color: 0x7c5332,
  roughness: 0.84,
  metalness: 0.02,
});

const sharedShieldBattenMat = new THREE.MeshStandardMaterial({
  color: 0x54361e,
  roughness: 0.88,
  metalness: 0.02,
});

const sharedShieldGripMat = new THREE.MeshStandardMaterial({
  color: 0x3b2416,
  roughness: 0.78,
  metalness: 0.04,
});

const sharedShieldStrapMat = new THREE.MeshStandardMaterial({
  color: 0x5c3a21,
  roughness: 0.75,
  metalness: 0.06,
});

const sharedCopperPlateMat = new THREE.MeshStandardMaterial({
  color: 0xc97642,
  roughness: 0.36,
  metalness: 0.24,
});

const sharedCopperTrimMat = new THREE.MeshStandardMaterial({
  color: 0x8f4d24,
  roughness: 0.42,
  metalness: 0.24,
});

const sharedIronPlateMat = new THREE.MeshStandardMaterial({
  color: 0xc4cdd8,
  roughness: 0.32,
  metalness: 0.25,
});

const sharedIronTrimMat = new THREE.MeshStandardMaterial({
  color: 0x707c8c,
  roughness: 0.4,
  metalness: 0.24,
});

const sharedCrestMat = new THREE.MeshStandardMaterial({
  color: 0xf4c542,
  roughness: 0.28,
  metalness: 0.25,
});

/**
 * Composite 3D Shield:
 * - +Z face: inner warm oak wood planks, cross battens, leather forearm strap, and 3D handle facing the player's face in 1st-person.
 * - -Z face: outer reinforced metallic plate, beveled frame trim, and raised central boss emblem facing threats.
 */
function buildShield3DGroup(itemId: 'copper_shield' | 'iron_shield', forHand: boolean): THREE.Group {
  const isIron = itemId === 'iron_shield';
  const plateMat = isIron ? sharedIronPlateMat : sharedCopperPlateMat;
  const trimMat = isIron ? sharedIronTrimMat : sharedCopperTrimMat;

  const group = new THREE.Group();

  // 1. Inner wooden plank body (+Z side toward player)
  const plankBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.042), sharedShieldWoodMat);
  plankBody.position.set(0, 0, 0.018);

  // 2. Horizontal inner wood reinforcement battens
  const battenTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.022), sharedShieldBattenMat);
  battenTop.position.set(0, 0.25, 0.044);
  const battenBot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.022), sharedShieldBattenMat);
  battenBot.position.set(0, -0.25, 0.044);

  // 3. Outer metallic face plate (-Z side facing threats)
  const outerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.9, 0.03), plateMat);
  outerPlate.position.set(0, 0, -0.018);

  // 4. Four outer metal rim trim rails
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.065, 0.055), trimMat);
  trimTop.position.set(0, 0.445, -0.01);
  const trimBot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.065, 0.055), trimMat);
  trimBot.position.set(0, -0.445, -0.01);
  const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.92, 0.055), trimMat);
  trimLeft.position.set(-0.265, 0, -0.01);
  const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.92, 0.055), trimMat);
  trimRight.position.set(0.265, 0, -0.01);

  // 5. Raised outer crest boss & corner rivets (-Z)
  const bossRing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.028), trimMat);
  bossRing.position.set(0, 0.04, -0.038);
  const bossGem = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.022), sharedCrestMat);
  bossGem.position.set(0, 0.04, -0.052);

  // 6. Inner ergonomic grip handle & forearm strap (+Z facing player's face & left arm!)
  const handlePostTop = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.075), trimMat);
  handlePostTop.position.set(0.04, 0.13, 0.072);
  const handlePostBot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.075), trimMat);
  handlePostBot.position.set(0.04, -0.13, 0.072);
  const handleGrip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.3, 0.058), sharedShieldGripMat);
  handleGrip.position.set(0.04, 0, 0.105);
  const armStrap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.048), sharedShieldStrapMat);
  armStrap.position.set(-0.11, -0.02, 0.065);

  group.add(
    plankBody,
    battenTop,
    battenBot,
    outerPlate,
    trimTop,
    trimBot,
    trimLeft,
    trimRight,
    bossRing,
    bossGem,
    handlePostTop,
    handlePostBot,
    handleGrip,
    armStrap
  );

  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = !forHand;
    }
  });
  return group;
}

export interface ItemMaterialSet {
  opaque: THREE.Material;
  cutout: THREE.Material;
}

/**
 * Builds an exact 3D mesh matching the unmined world block (or extruded 16x16 pixel item)
 * for BOTH world drops and the first-person held viewmodel!
 */
export function buildItemMesh3D(
  itemId: ItemId | null,
  materials: ItemMaterialSet,
  size = 0.28,
  forHand = false
): THREE.Object3D {
  if (itemId === null) {
    // Classic voxel explorer right forearm when empty-handed (larger presence)
    const group = new THREE.Group();
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(
        VIEWMODEL_SCALES.EMPTY_ARM_THICKNESS,
        VIEWMODEL_SCALES.EMPTY_ARM_THICKNESS,
        VIEWMODEL_SCALES.EMPTY_ARM_LENGTH
      ),
      sharedDropArmMat
    );
    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(
        VIEWMODEL_SCALES.EMPTY_ARM_THICKNESS + 0.012,
        VIEWMODEL_SCALES.EMPTY_ARM_THICKNESS + 0.012,
        0.16
      ),
      sharedSleeveMat
    );
    sleeve.position.set(0, 0, 0.14);
    group.add(arm, sleeve);
    group.position.set(0.36, -0.26, -0.45);
    group.rotation.set(0.3, -0.34, -0.16);
    return group;
  }

  if (itemId === 'copper_shield' || itemId === 'iron_shield') {
    const shieldGroup = buildShield3DGroup(itemId, forHand);
    const scale = forHand ? VIEWMODEL_SCALES.SHIELD_HAND : VIEWMODEL_SCALES.SHIELD_WORLD;
    shieldGroup.scale.setScalar(scale);
    if (forHand) {
      // Oversized off-hand shield: inner wooden planks, battens, strap & 3D grip (+Z) face player!
      shieldGroup.position.set(-0.43, -0.15, -0.52);
      shieldGroup.rotation.set(0.05, 0.26, 0.03);
    }
    return shieldGroup;
  }

  if (typeof itemId === 'string') {
    const geo = buildExtrudedPixelItemGeometry(itemId);
    if (geo) {
      const mesh = new THREE.Mesh(geo, sharedPixelItemMat);
      const scale = forHand ? VIEWMODEL_SCALES.EXTRUDED_HAND : VIEWMODEL_SCALES.EXTRUDED_WORLD;
      mesh.scale.setScalar(scale);
      mesh.castShadow = !forHand;
      if (forHand) {
        mesh.position.set(0.44, -0.23, -0.62);
        mesh.rotation.set(0.14, -1.04, -0.14);
      }
      return mesh;
    }
  }

  const blockId = itemId as number;
  const cfg = BLOCK_UVS[blockId];
  if (!cfg) {
    const fallback = new THREE.Mesh(buildVoxelCubeGeometry(BLOCKS.DIRT, size), materials.opaque);
    return fallback;
  }

  // Lily pad / Lotus flower / Fallen leaf carpet miniature replica
  if (cfg.lily || cfg.leafCarpet) {
    const group = new THREE.Group();
    const coord = cfg.lily ? [cfg.lotus ? 27 : 26, 1] : (cfg.all ?? [25, 0]);
    const padGeo = buildFlatSpriteCrossGeometry(coord[0], coord[1], forHand ? VIEWMODEL_SCALES.LILY_HAND : size * 1.15, true);
    const padMesh = new THREE.Mesh(padGeo, materials.cutout);
    group.add(padMesh);
    if (forHand) {
      group.position.set(0.44, -0.24, -0.62);
      group.rotation.set(0.62, -0.45, 0.1);
    }
    return group;
  }

  // Cross flora / Torch / Vines replica
  if (cfg.cross || cfg.torch || cfg.vines) {
    const coord = cfg.all ?? [0, 0];
    const geo = buildFlatSpriteCrossGeometry(coord[0], coord[1], forHand ? VIEWMODEL_SCALES.CROSS_HAND : 0.36, false);
    const mesh = new THREE.Mesh(geo, materials.cutout);
    if (forHand) {
      mesh.position.set(0.44, -0.24, -0.64);
      mesh.rotation.set(0.08, -0.62, 0.1);
    }
    return mesh;
  }

  // Solid / Leaf / Water cube — enlarged crisp viewmodel matching world block
  const mat = cfg.cutout ? materials.cutout : materials.opaque;
  const geo = buildVoxelCubeGeometry(blockId, forHand ? VIEWMODEL_SCALES.CUBE_HAND : size);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = !forHand;
  if (isCarpetBlock(blockId)) {
    mesh.scale.set(1.05, 0.22, 1.05);
  }
  if (forHand) {
    mesh.position.set(0.45, -0.24, -0.6);
    mesh.rotation.set(0.18, -0.78, 0.06);
  }
  return mesh;
}

export function disposeItemObject(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const geo = child.geometry;
      // Don't dispose cached extruded pixel item geometries
      let isCached = false;
      for (const cached of extrudedGeoCache.values()) {
        if (cached === geo) {
          isCached = true;
          break;
        }
      }
      if (!isCached) geo.dispose();
    }
  });
}
