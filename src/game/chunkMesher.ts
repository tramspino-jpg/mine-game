import * as THREE from 'three';
import { DEEP_DARK_BLOCK_IDS, isWalkableStairBlock } from './deepDarkExpansion';
import { EXTRA_BLOCK_IDS, isCarpetBlock } from './decorExpansion';
import { getFluidKind, getFluidSurfaceHeight } from './fluids';
import { LAMP_BY_ID, isLamp50Block } from './lamps50';
import { hash2D, isNonSolidFlora, isWaterBlock } from './noise';
import { BlockFacing, rotateBoxForFacing } from './progression';
import { BLOCK_UVS, LEAF_CORE_TILE_MAP, getBlockFaceCoord, getUV } from './textures';
import { BLOCKS, CHUNK_HEIGHT, CHUNK_SIZE, WATER_LEVEL } from './types';
import { ChunkData, blockIndex } from './worldGen';

export type BlockGetter = (gx: number, gy: number, gz: number) => number;
export type FluidLevelGetter = (gx: number, gy: number, gz: number) => number;

interface TypedMeshBuffers {
  pos: Float32Array;
  norm: Float32Array;
  uv: Float32Array;
  col: Float32Array;
  sway: Float32Array;
  idx: Uint32Array;
  qCount: number;
  maxQuads: number;
}

const LUT_SIZE = 1024;
const F_EXISTS = 1;
const F_AO_OPAQUE = 2;
const F_TRANS = 4;
const F_CUTOUT = 8;
const F_LAVA = 16;
const F_WATER = 32;
const F_LEAF = 64;
const F_SWAY = 128;

const _FLAG_LUT = new Uint8Array(LUT_SIZE);
const _SHAPED_LUT = new Uint8Array(LUT_SIZE);
const _EMIT_LUT = new Uint8Array(LUT_SIZE); // 0=none, 1=torch,2=lantern,3=silver,4=beacon,5=darklamp,6=sealantern,7=campfire,8=portal,9=enchant,10=lamppost,11=amethystcluster,12=amethystlamp,13=sculklantern,14=lamp50,15=lava,16=fire/magma,17=redstone,18=darkcrystalore,19=buddingamethyst,20=sculksoil
const _COLOR_LUT = new Uint8Array(LUT_SIZE); // 0=default, 1..20=special tints, 21=lamp50
const _LAMP_RGB = new Float32Array(LUT_SIZE * 3);
const _LAMP_EMIT = new Float32Array(LUT_SIZE * 5); // r,g,b,radius,power
const _FACE_UV_LUT = new Float32Array(LUT_SIZE * 6 * 8); // 6 faces (top,bottom,front,back,right,left) * 8 floats
const _LEAF_CORE_UV_LUT = new Float32Array(LUT_SIZE * 8); // opaque shaded core tile UVs for leaf interiors
let _lutsInitialized = false;

function initMesherLUTs(): void {
  if (_lutsInitialized) return;
  _lutsInitialized = true;

  const nonAoIds = new Set<number>([
    BLOCKS.AIR,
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
    BLOCKS.ICE,
    BLOCKS.GLASS,
    BLOCKS.CUSHION,
    BLOCKS.COBWEB,
    BLOCKS.CAMPFIRE,
    BLOCKS.ICE_SPIKE,
    BLOCKS.NETHER_PORTAL,
    BLOCKS.ENCHANT_TABLE,
    BLOCKS.FARMLAND,
    BLOCKS.FARMLAND_WET,
    BLOCKS.OAK_SLAB,
    BLOCKS.STONE_SLAB,
    BLOCKS.COBBLESTONE_WALL,
    BLOCKS.WOOD_FENCE,
    BLOCKS.WOOD_STAIRS,
    BLOCKS.STONE_STAIRS,
    BLOCKS.WINDOW_FRAME,
    BLOCKS.CARPET_RED,
    BLOCKS.LAMP_POST,
    BLOCKS.SIGN_POST,
    BLOCKS.RAIL,
    BLOCKS.WOOD_CHAIR,
    BLOCKS.WOOD_TABLE,
    BLOCKS.STONE_BENCH,
    EXTRA_BLOCK_IDS.JUNGLE_LEAVES,
    EXTRA_BLOCK_IDS.BRICK_SLAB,
    EXTRA_BLOCK_IDS.MARBLE_SLAB,
    EXTRA_BLOCK_IDS.SAKURA_SLAB,
    EXTRA_BLOCK_IDS.SPRUCE_SLAB,
    EXTRA_BLOCK_IDS.BRICK_STAIRS,
    EXTRA_BLOCK_IDS.MARBLE_STAIRS,
    EXTRA_BLOCK_IDS.SAKURA_STAIRS,
    EXTRA_BLOCK_IDS.SPRUCE_STAIRS,
    EXTRA_BLOCK_IDS.OAK_PILLAR,
    EXTRA_BLOCK_IDS.STONE_PILLAR,
    EXTRA_BLOCK_IDS.OAK_ARCH,
    EXTRA_BLOCK_IDS.STONE_ARCH,
    EXTRA_BLOCK_IDS.GLASS_PANE,
    EXTRA_BLOCK_IDS.IRON_BARS,
    EXTRA_BLOCK_IDS.FLOWER_POT,
    BLOCKS.AMETHYST_CLUSTER,
    EXTRA_BLOCK_IDS.AMETHYST_GLASS,
    EXTRA_BLOCK_IDS.AMETHYST_LANTERN,
    EXTRA_BLOCK_IDS.AMETHYST_CHANDELIER,
    DEEP_DARK_BLOCK_IDS.BELL,
    BLOCKS.LILY_PAD,
    BLOCKS.LILY_LOTUS,
    BLOCKS.FALLEN_LEAF,
    BLOCKS.FALLEN_PETAL,
  ]);

  const leafIds = new Set<number>([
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
    EXTRA_BLOCK_IDS.JUNGLE_LEAVES,
  ]);

  const dirs: ('top' | 'bottom' | 'front' | 'back' | 'right' | 'left')[] = [
    'top',
    'bottom',
    'front',
    'back',
    'right',
    'left',
  ];

  for (let id = 0; id < LUT_SIZE; id++) {
    const cfg = BLOCK_UVS[id];
    let flags = 0;
    const isWater = isWaterBlock(id);
    const isLava = Boolean(cfg?.lava);
    const isFlora = isNonSolidFlora(id);
    const isLeaf = leafIds.has(id);

    if (cfg) flags |= F_EXISTS;
    if (cfg?.trans) flags |= F_TRANS;
    if (cfg?.cutout) flags |= F_CUTOUT;
    if (isLava) flags |= F_LAVA;
    if (isWater) flags |= F_WATER;
    if (isLeaf) flags |= F_LEAF;
    if (cfg?.sway) flags |= F_SWAY;

    if (
      id !== BLOCKS.AIR &&
      !isWater &&
      !isLava &&
      !isFlora &&
      !nonAoIds.has(id) &&
      !isCarpetBlock(id) &&
      !isWalkableStairBlock(id)
    ) {
      flags |= F_AO_OPAQUE;
    }
    _FLAG_LUT[id] = flags;
    if (
      isCarpetBlock(id) ||
      isWalkableStairBlock(id) ||
      id === BLOCKS.OAK_SLAB ||
      id === BLOCKS.STONE_SLAB ||
      id === EXTRA_BLOCK_IDS.BRICK_SLAB ||
      id === EXTRA_BLOCK_IDS.MARBLE_SLAB ||
      id === EXTRA_BLOCK_IDS.SAKURA_SLAB ||
      id === EXTRA_BLOCK_IDS.SPRUCE_SLAB ||
      id === BLOCKS.WOOD_FENCE ||
      id === BLOCKS.COBBLESTONE_WALL ||
      id === DEEP_DARK_BLOCK_IDS.BELL ||
      id === EXTRA_BLOCK_IDS.OAK_PILLAR ||
      id === EXTRA_BLOCK_IDS.STONE_PILLAR ||
      id === EXTRA_BLOCK_IDS.OAK_ARCH ||
      id === EXTRA_BLOCK_IDS.STONE_ARCH ||
      id === EXTRA_BLOCK_IDS.GLASS_PANE ||
      id === EXTRA_BLOCK_IDS.IRON_BARS ||
      id === EXTRA_BLOCK_IDS.FLOWER_POT ||
      id === BLOCKS.SIGN_POST ||
      id === BLOCKS.RAIL ||
      id === BLOCKS.WOOD_CHAIR ||
      id === BLOCKS.WOOD_TABLE ||
      id === BLOCKS.STONE_BENCH ||
      id === BLOCKS.LAMP_POST
    ) {
      _SHAPED_LUT[id] = 1;
    }

    if (cfg) {
      for (let d = 0; d < 6; d++) {
        const coord = getBlockFaceCoord(id, dirs[d]);
        const uv = getUV(coord[0], coord[1]);
        const base = (id * 6 + d) * 8;
        for (let k = 0; k < 8; k++) {
          _FACE_UV_LUT[base + k] = uv[k];
        }
      }
      const coreCoord = LEAF_CORE_TILE_MAP[id];
      if (coreCoord) {
        const coreUv = getUV(coreCoord[0], coreCoord[1]);
        const coreBase = id * 8;
        for (let k = 0; k < 8; k++) {
          _LEAF_CORE_UV_LUT[coreBase + k] = coreUv[k];
        }
      }
    }

    // Emitter type lookup
    if (
      id === BLOCKS.TORCH ||
      id === BLOCKS.WALL_TORCH_N ||
      id === BLOCKS.WALL_TORCH_S ||
      id === BLOCKS.WALL_TORCH_E ||
      id === BLOCKS.WALL_TORCH_W
    ) {
      _EMIT_LUT[id] = 1;
    } else if (id === BLOCKS.LANTERN || id === BLOCKS.GLOWSTONE || id === BLOCKS.FURNACE_LIT) {
      _EMIT_LUT[id] = 2;
    } else if (id === BLOCKS.SILVER_LANTERN) {
      _EMIT_LUT[id] = 3;
    } else if (id === BLOCKS.TITANIUM_BEACON) {
      _EMIT_LUT[id] = 4;
    } else if (id === BLOCKS.DARK_CRYSTAL_LAMP) {
      _EMIT_LUT[id] = 5;
    } else if (id === BLOCKS.SEA_LANTERN) {
      _EMIT_LUT[id] = 6;
    } else if (id === BLOCKS.CAMPFIRE) {
      _EMIT_LUT[id] = 7;
    } else if (id === BLOCKS.NETHER_PORTAL) {
      _EMIT_LUT[id] = 8;
    } else if (id === BLOCKS.ENCHANT_TABLE) {
      _EMIT_LUT[id] = 9;
    } else if (id === BLOCKS.LAMP_POST) {
      _EMIT_LUT[id] = 10;
    } else if (id === BLOCKS.AMETHYST_CLUSTER) {
      _EMIT_LUT[id] = 11;
    } else if (
      id === EXTRA_BLOCK_IDS.AMETHYST_LAMP ||
      id === EXTRA_BLOCK_IDS.AMETHYST_LANTERN ||
      id === EXTRA_BLOCK_IDS.AMETHYST_CHANDELIER
    ) {
      _EMIT_LUT[id] = 12;
    } else if (id === DEEP_DARK_BLOCK_IDS.SCULK_LANTERN) {
      _EMIT_LUT[id] = 13;
    } else if (isLamp50Block(id)) {
      const lamp = LAMP_BY_ID.get(id);
      if (lamp) {
        _EMIT_LUT[id] = 14;
        const eb = id * 5;
        _LAMP_EMIT[eb] = lamp.r;
        _LAMP_EMIT[eb + 1] = lamp.g;
        _LAMP_EMIT[eb + 2] = lamp.b;
        _LAMP_EMIT[eb + 3] = lamp.radius;
        _LAMP_EMIT[eb + 4] = lamp.power;
        const cb = id * 3;
        _LAMP_RGB[cb] = 1.18 * (0.4 + 0.6 * lamp.r);
        _LAMP_RGB[cb + 1] = 1.18 * (0.4 + 0.6 * lamp.g);
        _LAMP_RGB[cb + 2] = 1.18 * (0.4 + 0.6 * lamp.b);
        _COLOR_LUT[id] = 21;
      }
    } else if (id === BLOCKS.LAVA) {
      _EMIT_LUT[id] = 15;
    } else if (id === BLOCKS.FIRE_ORE || id === BLOCKS.MAGMA_BLOCK) {
      _EMIT_LUT[id] = 16;
    } else if (id === BLOCKS.REDSTONE_ORE) {
      _EMIT_LUT[id] = 17;
    } else if (id === BLOCKS.DARK_CRYSTAL_ORE) {
      _EMIT_LUT[id] = 18;
    } else if (id === EXTRA_BLOCK_IDS.BUDDING_AMETHYST) {
      _EMIT_LUT[id] = 19;
    } else if (id === DEEP_DARK_BLOCK_IDS.SCULK_SOIL) {
      _EMIT_LUT[id] = 20;
    }

    // Color mode LUT (only set if not already lamp50=21)
    if (_COLOR_LUT[id] === 0) {
      if (id === BLOCKS.SWAMP_WATER) _COLOR_LUT[id] = 1;
      else if (id === BLOCKS.WATER) _COLOR_LUT[id] = 2;
      else if (id === BLOCKS.NETHER_PORTAL) _COLOR_LUT[id] = 3;
      else if (id === BLOCKS.ENCHANT_TABLE) _COLOR_LUT[id] = 4;
      else if (id === BLOCKS.LAVA) _COLOR_LUT[id] = 5;
      else if (id === BLOCKS.SEA_LANTERN || id === BLOCKS.GLOWSTONE) _COLOR_LUT[id] = 6;
      else if (id === BLOCKS.TITANIUM_BEACON) _COLOR_LUT[id] = 7;
      else if (id === BLOCKS.DARK_CRYSTAL_LAMP) _COLOR_LUT[id] = 8;
      else if (id === BLOCKS.DARK_CRYSTAL_ORE) _COLOR_LUT[id] = 9;
      else if (id === BLOCKS.DIAMOND_ORE || id === BLOCKS.DEEPSLATE_DIAMOND_ORE) _COLOR_LUT[id] = 10;
      else if (
        id === EXTRA_BLOCK_IDS.AMETHYST_LAMP ||
        id === EXTRA_BLOCK_IDS.AMETHYST_LANTERN ||
        id === EXTRA_BLOCK_IDS.AMETHYST_CHANDELIER
      ) {
        _COLOR_LUT[id] = 11;
      } else if (id === EXTRA_BLOCK_IDS.BUDDING_AMETHYST || id === BLOCKS.AMETHYST_BLOCK) _COLOR_LUT[id] = 12;
      else if (id === DEEP_DARK_BLOCK_IDS.SCULK_LANTERN) _COLOR_LUT[id] = 13;
      else if (id === DEEP_DARK_BLOCK_IDS.SCULK_SOIL) _COLOR_LUT[id] = 14;
      else if (id === BLOCKS.FIRE_ORE || id === BLOCKS.MAGMA_BLOCK) _COLOR_LUT[id] = 15;
    }
  }
}

const CHUNK_VOXEL_COUNT = CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE;
const _emitR = new Float32Array(CHUNK_VOXEL_COUNT);
const _emitG = new Float32Array(CHUNK_VOXEL_COUNT);
const _emitB = new Float32Array(CHUNK_VOXEL_COUNT);
const _skyTop = new Int16Array(CHUNK_SIZE * CHUNK_SIZE);
let _lr = 1.0;
let _lg = 1.0;
let _lb = 1.0;
let _cr = 1.0;
let _cg = 1.0;
let _cb = 1.0;

function allocTypedBuffer(initialQuads: number): TypedMeshBuffers {
  return {
    pos: new Float32Array(initialQuads * 12),
    norm: new Float32Array(initialQuads * 12),
    uv: new Float32Array(initialQuads * 8),
    col: new Float32Array(initialQuads * 12),
    sway: new Float32Array(initialQuads * 4),
    idx: new Uint32Array(initialQuads * 6),
    qCount: 0,
    maxQuads: initialQuads,
  };
}

// Reusable scratch typed buffers across chunk builds (zero GC churn!)
const _opaqueSurfScratch = allocTypedBuffer(8192);
const _opaqueCaveScratch = allocTypedBuffer(16384);
const _cutoutScratch = allocTypedBuffer(4096);
const _waterScratch = allocTypedBuffer(4096);
const _lavaSurfScratch = allocTypedBuffer(2048);
const _lavaCaveScratch = allocTypedBuffer(4096);

function growTypedBuffer(buf: TypedMeshBuffers): void {
  const nextMax = buf.maxQuads * 2;
  const growF = (src: Float32Array, stride: number) => {
    const dst = new Float32Array(nextMax * stride);
    dst.set(src.subarray(0, buf.qCount * stride));
    return dst;
  };
  buf.pos = growF(buf.pos, 12);
  buf.norm = growF(buf.norm, 12);
  buf.uv = growF(buf.uv, 8);
  buf.col = growF(buf.col, 12);
  buf.sway = growF(buf.sway, 4);
  const nextIdx = new Uint32Array(nextMax * 6);
  nextIdx.set(buf.idx.subarray(0, buf.qCount * 6));
  buf.idx = nextIdx;
  buf.maxQuads = nextMax;
}

function vertexAO(side1: number, side2: number, corner: number): number {
  if (side1 && side2) return 0.64;
  const occ = side1 + side2 + corner;
  if (occ === 0) return 1.0;
  if (occ === 1) return 0.89;
  if (occ === 2) return 0.77;
  return 0.64;
}

function pushQuad(
  buf: TypedMeshBuffers,
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  nx: number,
  ny: number,
  nz: number,
  u: [number, number, number, number, number, number, number, number],
  c0: [number, number, number],
  c1: [number, number, number],
  c2: [number, number, number],
  c3: [number, number, number],
  swayTop = 0,
  swayBottom = 0,
  flipDiag = false
) {
  if (buf.qCount >= buf.maxQuads) growTypedBuffer(buf);
  const q = buf.qCount++;
  const v = q * 4;
  const p = q * 12;
  const uvBase = q * 8;
  const iBase = q * 6;

  const pos = buf.pos;
  pos[p] = p0[0]; pos[p + 1] = p0[1]; pos[p + 2] = p0[2];
  pos[p + 3] = p1[0]; pos[p + 4] = p1[1]; pos[p + 5] = p1[2];
  pos[p + 6] = p2[0]; pos[p + 7] = p2[1]; pos[p + 8] = p2[2];
  pos[p + 9] = p3[0]; pos[p + 10] = p3[1]; pos[p + 11] = p3[2];

  const norm = buf.norm;
  norm[p] = nx; norm[p + 1] = ny; norm[p + 2] = nz;
  norm[p + 3] = nx; norm[p + 4] = ny; norm[p + 5] = nz;
  norm[p + 6] = nx; norm[p + 7] = ny; norm[p + 8] = nz;
  norm[p + 9] = nx; norm[p + 10] = ny; norm[p + 11] = nz;

  const uvs = buf.uv;
  uvs[uvBase] = u[0]; uvs[uvBase + 1] = u[1];
  uvs[uvBase + 2] = u[2]; uvs[uvBase + 3] = u[3];
  uvs[uvBase + 4] = u[4]; uvs[uvBase + 5] = u[5];
  uvs[uvBase + 6] = u[6]; uvs[uvBase + 7] = u[7];

  const col = buf.col;
  col[p] = c0[0]; col[p + 1] = c0[1]; col[p + 2] = c0[2];
  col[p + 3] = c1[0]; col[p + 4] = c1[1]; col[p + 5] = c1[2];
  col[p + 6] = c2[0]; col[p + 7] = c2[1]; col[p + 8] = c2[2];
  col[p + 9] = c3[0]; col[p + 10] = c3[1]; col[p + 11] = c3[2];

  const sw = buf.sway;
  sw[v] = swayTop; sw[v + 1] = swayTop; sw[v + 2] = swayBottom; sw[v + 3] = swayBottom;

  const idx = buf.idx;
  if (flipDiag) {
    idx[iBase] = v; idx[iBase + 1] = v + 2; idx[iBase + 2] = v + 3;
    idx[iBase + 3] = v; idx[iBase + 4] = v + 3; idx[iBase + 5] = v + 1;
  } else {
    idx[iBase] = v; idx[iBase + 1] = v + 2; idx[iBase + 2] = v + 1;
    idx[iBase + 3] = v + 1; idx[iBase + 4] = v + 2; idx[iBase + 5] = v + 3;
  }
}

function pushFastQuadLUT(
  buf: TypedMeshBuffers,
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  x2: number, y2: number, z2: number,
  x3: number, y3: number, z3: number,
  nx: number, ny: number, nz: number,
  uvLutOff: number,
  r0: number, g0: number, b0: number,
  r1: number, g1: number, b1: number,
  r2: number, g2: number, b2: number,
  r3: number, g3: number, b3: number,
  swayTop = 0,
  swayBottom = 0,
  flipDiag = false,
  uvArr: Float32Array = _FACE_UV_LUT
) {
  if (buf.qCount >= buf.maxQuads) growTypedBuffer(buf);
  const q = buf.qCount++;
  const v = q * 4;
  const p = q * 12;
  const uvBase = q * 8;
  const iBase = q * 6;

  const pos = buf.pos;
  pos[p] = x0; pos[p + 1] = y0; pos[p + 2] = z0;
  pos[p + 3] = x1; pos[p + 4] = y1; pos[p + 5] = z1;
  pos[p + 6] = x2; pos[p + 7] = y2; pos[p + 8] = z2;
  pos[p + 9] = x3; pos[p + 10] = y3; pos[p + 11] = z3;

  const norm = buf.norm;
  norm[p] = nx; norm[p + 1] = ny; norm[p + 2] = nz;
  norm[p + 3] = nx; norm[p + 4] = ny; norm[p + 5] = nz;
  norm[p + 6] = nx; norm[p + 7] = ny; norm[p + 8] = nz;
  norm[p + 9] = nx; norm[p + 10] = ny; norm[p + 11] = nz;

  const uvs = buf.uv;
  uvs[uvBase] = uvArr[uvLutOff];
  uvs[uvBase + 1] = uvArr[uvLutOff + 1];
  uvs[uvBase + 2] = uvArr[uvLutOff + 2];
  uvs[uvBase + 3] = uvArr[uvLutOff + 3];
  uvs[uvBase + 4] = uvArr[uvLutOff + 4];
  uvs[uvBase + 5] = uvArr[uvLutOff + 5];
  uvs[uvBase + 6] = uvArr[uvLutOff + 6];
  uvs[uvBase + 7] = uvArr[uvLutOff + 7];

  const col = buf.col;
  col[p] = r0; col[p + 1] = g0; col[p + 2] = b0;
  col[p + 3] = r1; col[p + 4] = g1; col[p + 5] = b1;
  col[p + 6] = r2; col[p + 7] = g2; col[p + 8] = b2;
  col[p + 9] = r3; col[p + 10] = g3; col[p + 11] = b3;

  const sw = buf.sway;
  sw[v] = swayTop; sw[v + 1] = swayTop; sw[v + 2] = swayBottom; sw[v + 3] = swayBottom;

  const idx = buf.idx;
  if (flipDiag) {
    idx[iBase] = v; idx[iBase + 1] = v + 2; idx[iBase + 2] = v + 3;
    idx[iBase + 3] = v; idx[iBase + 4] = v + 3; idx[iBase + 5] = v + 1;
  } else {
    idx[iBase] = v; idx[iBase + 1] = v + 2; idx[iBase + 2] = v + 1;
    idx[iBase + 3] = v + 1; idx[iBase + 4] = v + 2; idx[iBase + 5] = v + 3;
  }
}

function getBiomeFoliageTint(gx: number, gz: number, blockId: number): [number, number, number] {
  const variation = (hash2D(gx, gz, 901) - 0.5) * 0.08;
  if (
    blockId === BLOCKS.SLEEP_GRASS_YELLOW ||
    blockId === BLOCKS.SLEEP_GRASS_ORANGE_FLORA ||
    blockId === BLOCKS.SLEEP_GRASS_RED_FLORA
  ) {
    return [1.0 + variation * 0.5, 0.96 + variation * 0.4, 0.92];
  }
  if (blockId === BLOCKS.KELP || blockId === BLOCKS.SEAGRASS) {
    return [0.78, 1.0 + variation * 0.4, 0.96];
  }
  if (blockId === BLOCKS.SWAMP_GRASS || blockId === BLOCKS.REED || blockId === BLOCKS.VINES) {
    return [0.88 + variation, 0.96 + variation, 0.78];
  }
  if (blockId === BLOCKS.FERN) {
    return [0.86 + variation, 1.0, 0.84];
  }
  return [0.96 + variation, 1.0 + variation * 0.5, 0.92];
}

export interface BuiltChunkMaterials {
  opaque: THREE.Material;
  cutout: THREE.Material;
  water: THREE.Material;
  lava?: THREE.Material;
}

export function buildChunkMesh(
  chunk: ChunkData,
  getGlobalBlock: BlockGetter,
  materials: BuiltChunkMaterials,
  getFluidLevel?: FluidLevelGetter,
  getFacing?: (gx: number, gy: number, gz: number) => number
): THREE.Group {
  initMesherLUTs();

  const { cx, cz, data } = chunk;
  const opaqueBuf = _opaqueSurfScratch;
  const opaqueCaveBuf = _opaqueCaveScratch;
  const cutoutBuf = _cutoutScratch;
  const waterBuf = _waterScratch;
  const lavaBuf = _lavaSurfScratch;
  const lavaCaveBuf = _lavaCaveScratch;
  opaqueBuf.qCount = 0;
  opaqueCaveBuf.qCount = 0;
  cutoutBuf.qCount = 0;
  waterBuf.qCount = 0;
  lavaBuf.qCount = 0;
  lavaCaveBuf.qCount = 0;

  const gxOrigin = cx * CHUNK_SIZE;
  const gzOrigin = cz * CHUNK_SIZE;

  const getB = (lx: number, y: number, lz: number): number => {
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCKS.AIR;
    if ((lx | lz) < 0 || lx >= CHUNK_SIZE || lz >= CHUNK_SIZE) {
      return getGlobalBlock(gxOrigin + lx, y, gzOrigin + lz);
    }
    return data[lx + lz * 16 + y * 256];
  };

  const yStart = Math.max(0, chunk.minY);
  const yEnd = Math.min(CHUNK_HEIGHT - 1, chunk.maxY + 4);
  const sliceSize = CHUNK_SIZE * CHUNK_SIZE; // 256
  const clearStart = yStart * sliceSize;
  const clearEnd = Math.min(CHUNK_VOXEL_COUNT, (yEnd + 1) * sliceSize);
  _emitR.fill(0, clearStart, clearEnd);
  _emitG.fill(0, clearStart, clearEnd);
  _emitB.fill(0, clearStart, clearEnd);

  let hasAnyEmitter = false;

  const isEmitterExposed = (lx: number, ly: number, lz: number): boolean => {
    if (lx === 0 || lx === 15 || lz === 0 || lz === 15 || ly <= 0 || ly >= CHUNK_HEIGHT - 1) {
      return true;
    }
    const idx = lx + lz * 16 + ly * 256;
    return (
      (_FLAG_LUT[data[idx + 1]] & F_AO_OPAQUE) === 0 ||
      (_FLAG_LUT[data[idx - 1]] & F_AO_OPAQUE) === 0 ||
      (_FLAG_LUT[data[idx + 16]] & F_AO_OPAQUE) === 0 ||
      (_FLAG_LUT[data[idx - 16]] & F_AO_OPAQUE) === 0 ||
      (_FLAG_LUT[data[idx + 256]] & F_AO_OPAQUE) === 0 ||
      (_FLAG_LUT[data[idx - 256]] & F_AO_OPAQUE) === 0
    );
  };

  const stampEmitter = (
    ex: number,
    ey: number,
    ez: number,
    er: number,
    eg: number,
    eb: number,
    radius: number,
    power: number
  ) => {
    hasAnyEmitter = true;
    const radCeil = Math.ceil(radius);
    const rSq = radius * radius;
    const invRad = 1 / radius;
    const x0 = ex - radCeil < 0 ? 0 : ex - radCeil;
    const x1 = ex + radCeil > 15 ? 15 : ex + radCeil;
    const z0 = ez - radCeil < 0 ? 0 : ez - radCeil;
    const z1 = ez + radCeil > 15 ? 15 : ez + radCeil;
    const y0 = ey - radCeil < yStart ? yStart : ey - radCeil;
    const y1 = ey + radCeil > yEnd ? yEnd : ey + radCeil;
    for (let yy = y0; yy <= y1; yy++) {
      const dy = yy - ey;
      const dySq = dy * dy;
      const yOff = yy * 256;
      for (let zz = z0; zz <= z1; zz++) {
        const dz = zz - ez;
        const dzySq = dySq + dz * dz;
        const zOff = yOff + zz * 16;
        for (let xx = x0; xx <= x1; xx++) {
          const dx = xx - ex;
          const dSq = dzySq + dx * dx;
          if (dSq >= rSq) continue;
          const t = 1 - Math.sqrt(dSq) * invRad;
          const falloff = t * t * power * 0.85;
          const idx = zOff + xx;
          const vr = er * falloff;
          const vg = eg * falloff;
          const vb = eb * falloff;
          if (vr > _emitR[idx]) _emitR[idx] = vr;
          if (vg > _emitG[idx]) _emitG[idx] = vg;
          if (vb > _emitB[idx]) _emitB[idx] = vb;
        }
      }
    }
  };

  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      let topSolid = -1;
      const xzOff = x + z * 16;
      for (let y = yEnd; y >= yStart; y--) {
        const bId = data[xzOff + y * 256];
        if (topSolid === -1 && (_FLAG_LUT[bId] & F_AO_OPAQUE) !== 0) topSolid = y;
        const emitType = _EMIT_LUT[bId];
        if (emitType === 0) continue;
        switch (emitType) {
          case 1: stampEmitter(x, y, z, 1.0, 0.78, 0.42, 6.5, 1.05); break;
          case 2: stampEmitter(x, y, z, 1.0, 0.82, 0.48, 7.5, 1.15); break;
          case 3: stampEmitter(x, y, z, 0.86, 0.93, 1.0, 7.8, 1.18); break;
          case 4: stampEmitter(x, y, z, 0.52, 0.92, 1.0, 9.5, 1.38); break;
          case 5: stampEmitter(x, y, z, 0.78, 0.52, 1.0, 8.2, 1.22); break;
          case 6: stampEmitter(x, y, z, 0.65, 0.96, 1.0, 7.5, 1.1); break;
          case 7: stampEmitter(x, y, z, 1.0, 0.68, 0.32, 8.5, 1.28); break;
          case 8: stampEmitter(x, y, z, 0.78, 0.32, 1.0, 6.2, 1.0); break;
          case 9: stampEmitter(x, y, z, 0.52, 0.48, 1.0, 4.8, 0.72); break;
          case 10: stampEmitter(x, y, z, 1.0, 0.86, 0.52, 9.2, 1.32); break;
          case 11: stampEmitter(x, y, z, 0.82, 0.44, 1.0, 6.0, 0.92); break;
          case 12: stampEmitter(x, y, z, 0.88, 0.52, 1.0, 8.6, 1.28); break;
          case 13: stampEmitter(x, y, z, 0.22, 0.92, 1.0, 9.0, 1.35); break;
          case 14: {
            const eb = bId * 5;
            stampEmitter(x, y, z, _LAMP_EMIT[eb], _LAMP_EMIT[eb + 1], _LAMP_EMIT[eb + 2], _LAMP_EMIT[eb + 3], _LAMP_EMIT[eb + 4]);
            break;
          }
          case 15:
            if (((x + y + z) & 1) === 0 && isEmitterExposed(x, y, z)) {
              stampEmitter(x, y, z, 1.0, 0.48, 0.14, 6.2, 0.92);
            }
            break;
          case 16:
            if (isEmitterExposed(x, y, z)) stampEmitter(x, y, z, 1.0, 0.42, 0.12, 3.6, 0.58);
            break;
          case 17:
            if (isEmitterExposed(x, y, z)) stampEmitter(x, y, z, 0.95, 0.22, 0.2, 3.2, 0.42);
            break;
          case 18:
            if (isEmitterExposed(x, y, z)) stampEmitter(x, y, z, 0.72, 0.32, 1.0, 4.5, 0.72);
            break;
          case 19:
            if (isEmitterExposed(x, y, z)) stampEmitter(x, y, z, 0.72, 0.34, 0.98, 4.5, 0.62);
            break;
          case 20:
            if (isEmitterExposed(x, y, z)) stampEmitter(x, y, z, 0.14, 0.72, 0.82, 3.4, 0.34);
            break;
        }
      }
      _skyTop[xzOff] = topSolid;
    }
  }

  const updateCaveLight = (lx: number, y: number, lz: number): void => {
    const colIdx = lx + lz * 16;
    const topSolid = _skyTop[colIdx];
    let solidAbove = 0;
    if (y < topSolid) {
      const scanEnd = y + 10 < topSolid ? y + 10 : topSolid;
      for (let sy = y + 1; sy <= scanEnd; sy++) {
        if ((_FLAG_LUT[data[colIdx + sy * 256]] & F_AO_OPAQUE) !== 0) {
          solidAbove++;
          if (solidAbove >= 4) break;
        }
      }
    }
    let sky = 1.0;
    if (solidAbove >= 1) {
      sky = solidAbove === 1 ? 0.52 : solidAbove === 2 ? 0.28 : solidAbove === 3 ? 0.18 : 0.12;
      if (sky < 0.45 && y < topSolid - 2) {
        if (lx < 15 && y >= _skyTop[colIdx + 1]) sky = 0.46;
        else if (lx > 0 && y >= _skyTop[colIdx - 1]) sky = 0.46;
        else if (lz < 15 && y >= _skyTop[colIdx + 16]) sky = 0.46;
        else if (lz > 0 && y >= _skyTop[colIdx - 16]) sky = 0.46;
      }
    }
    if (y < WATER_LEVEL - 4) {
      const upY = y + 2 < CHUNK_HEIGHT ? y + 2 : CHUNK_HEIGHT - 1;
      if ((_FLAG_LUT[data[colIdx + upY * 256]] & F_WATER) !== 0) {
        const depth = WATER_LEVEL - 4 - y;
        const wSky = 0.56 - depth * 0.065;
        if (wSky < sky) sky = wSky < 0.14 ? 0.14 : wSky;
      }
    }
    if (sky >= 0.99 || !hasAnyEmitter) {
      _lr = sky;
      _lg = sky;
      _lb = sky;
      return;
    }
    const vIdx = colIdx + y * 256;
    const er = _emitR[vIdx];
    const eg = _emitG[vIdx];
    const eb = _emitB[vIdx];
    _lr = er > sky ? (sky + er > 1.08 ? 1.08 : sky + er) : sky;
    _lg = eg > sky ? (sky + eg > 1.06 ? 1.06 : sky + eg) : sky;
    _lb = eb > sky ? (sky + eb > 1.06 ? 1.06 : sky + eb) : sky;
  };
  const getCaveLight = (lx: number, y: number, lz: number): [number, number, number] => {
    updateCaveLight(lx, y, lz);
    return [_lr, _lg, _lb];
  };

  const deepCaveCutoffY = WATER_LEVEL - 20;

  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      const gx = gxOrigin + x;
      const gz = gzOrigin + z;
      const colOff = x + z * 16;
      const colSkyTop = _skyTop[colOff];
      const interiorXZ = x > 0 && x < 15 && z > 0 && z < 15;

      for (let y = yStart; y <= yEnd; y++) {
        const idx = colOff + y * 256;
        const bId = data[idx];
        if (bId === 0) continue;
        const bFlags = _FLAG_LUT[bId];
        if ((bFlags & F_EXISTS) === 0) continue;

        const wx = gx;
        const wy = y;
        const wz = gz;

        // Fast cube neighbor pre-check for standard full blocks (skips ~75% of chunk blocks immediately!)
        const bCfg = BLOCK_UVS[bId]!;

        // 1. Cross-plane Flora (Grass, Ferns, Flowers, Reeds, Mushrooms, Dead Bush)
        if (bCfg.cross) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const [tr, tg, tb] = getBiomeFoliageTint(gx, gz, bId);
          const jitterX = (hash2D(gx, gz, 401) - 0.5) * 0.22;
          const jitterZ = (hash2D(gx, gz, 402) - 0.5) * 0.22;
          const hScale =
            bId === BLOCKS.MUSHROOM_RED || bId === BLOCKS.MUSHROOM_BROWN
              ? 0.55
              : bId === BLOCKS.REED
                ? 1.15
                : bId === BLOCKS.TALL_GRASS
                  ? 0.78 + hash2D(gx, gz, 403) * 0.38
                  : 0.85;
          const isUnderwaterFlora = bId === BLOCKS.KELP || bId === BLOCKS.SEAGRASS;
          const isAmethystCluster = bId === BLOCKS.AMETHYST_CLUSTER;
          const swayAmt = isUnderwaterFlora ? 0.22 : (bFlags & F_SWAY) !== 0 ? 0.14 : 0;
          const swayBot =
            bId === BLOCKS.KELP && y > 0 && data[idx - 256] === BLOCKS.KELP
              ? 0.09
              : 0;
          const cx0 = wx + 0.5 + jitterX;
          const cz0 = wz + 0.5 + jitterZ;
          const r = isAmethystCluster ? 0.42 : 0.36;
          const y0 = wy;
          const y1 = wy + (isAmethystCluster ? 0.94 : hScale);
          const topC: [number, number, number] = isAmethystCluster ? [1.22, 0.96, 1.42] : [tr, tg, tb];
          const botC: [number, number, number] = isAmethystCluster ? [0.85, 0.48, 1.22] : [tr * 0.72, tg * 0.72, tb * 0.72];

          pushQuad(
            cutoutBuf,
            [cx0 - r, y1, cz0 - r],
            [cx0 + r, y1, cz0 + r],
            [cx0 - r, y0, cz0 - r],
            [cx0 + r, y0, cz0 + r],
            0, 0.85, 0.5,
            u, topC, topC, botC, botC, swayAmt, swayBot
          );
          pushQuad(
            cutoutBuf,
            [cx0 - r, y1, cz0 + r],
            [cx0 + r, y1, cz0 - r],
            [cx0 - r, y0, cz0 + r],
            [cx0 + r, y0, cz0 - r],
            0, 0.85, -0.5,
            u, topC, topC, botC, botC, swayAmt, swayBot
          );
          continue;
        }

        // 2. Floating Lily Pad & Lotus Flower
        if (bCfg.lily) {
          const padUV = getUV(bCfg.lotus ? 27 : 26, 1);
          const py = wy - 0.11;
          const tint = 0.96 + (hash2D(gx, gz, 501) - 0.5) * 0.08;
          const col: [number, number, number] = [tint, Math.min(1, tint + 0.03), tint * 0.96];
          pushQuad(
            cutoutBuf,
            [wx + 0.04, py, wz + 0.04],
            [wx + 0.96, py, wz + 0.04],
            [wx + 0.04, py, wz + 0.96],
            [wx + 0.96, py, wz + 0.96],
            0, 1, 0, padUV, col, col, col, col, 0.025, 0.025
          );
          if (bCfg.lotus) {
            const lotusUV = getUV(20, 1);
            const lc: [number, number, number] = [1.0, 0.78, 0.92];
            const lcBot: [number, number, number] = [0.92, 0.58, 0.78];
            pushQuad(
              cutoutBuf,
              [wx + 0.27, py + 0.34, wz + 0.27],
              [wx + 0.73, py + 0.34, wz + 0.73],
              [wx + 0.27, py, wz + 0.27],
              [wx + 0.73, py, wz + 0.73],
              0, 1, 0, lotusUV, lc, lc, lcBot, lcBot, 0.035, 0.025
            );
            pushQuad(
              cutoutBuf,
              [wx + 0.27, py + 0.34, wz + 0.73],
              [wx + 0.73, py + 0.34, wz + 0.27],
              [wx + 0.27, py, wz + 0.73],
              [wx + 0.73, py, wz + 0.27],
              0, 1, 0, lotusUV, lc, lc, lcBot, lcBot, 0.035, 0.025
            );
          }
          continue;
        }

        // 3. Hanging Swamp Vines
        if (bCfg.vines) {
          const u = getUV(28, 1);
          const vc: [number, number, number] = [0.85, 0.96, 0.78];
          const swayAmt = 0.1;
          pushQuad(
            cutoutBuf,
            [wx + 0.15, wy + 1, wz + 0.5],
            [wx + 0.85, wy + 1, wz + 0.5],
            [wx + 0.15, wy, wz + 0.5],
            [wx + 0.85, wy, wz + 0.5],
            0, 0, 1, u, vc, vc, vc, vc, 0, swayAmt
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.5, wy + 1, wz + 0.15],
            [wx + 0.5, wy + 1, wz + 0.85],
            [wx + 0.5, wy, wz + 0.15],
            [wx + 0.5, wy, wz + 0.85],
            1, 0, 0, u, vc, vc, vc, vc, 0, swayAmt
          );
          continue;
        }

        // 4. Torch / Wall Torch / Silver Lantern Prop
        if (bCfg.torch || bCfg.wallTorch) {
          const coord = bCfg.all ?? [17, 1];
          const u = getUV(coord[0], coord[1]);
          const tc: [number, number, number] =
            bId === BLOCKS.SILVER_LANTERN ? [1.15, 1.22, 1.32] : [1.22, 1.06, 0.86];
          let oxTop = 0, ozTop = 0, oxBot = 0, ozBot = 0;
          const yBot = bCfg.wallTorch ? wy + 0.16 : wy;
          const yTop = bCfg.wallTorch ? wy + 0.96 : wy + 0.85;
          if (bCfg.wallTorch === 'n') { ozBot = -0.44; ozTop = -0.16; }
          else if (bCfg.wallTorch === 's') { ozBot = 0.44; ozTop = 0.16; }
          else if (bCfg.wallTorch === 'e') { oxBot = 0.44; oxTop = 0.16; }
          else if (bCfg.wallTorch === 'w') { oxBot = -0.44; oxTop = -0.16; }
          pushQuad(
            cutoutBuf,
            [wx + 0.22 + oxTop, yTop, wz + 0.22 + ozTop],
            [wx + 0.78 + oxTop, yTop, wz + 0.78 + ozTop],
            [wx + 0.22 + oxBot, yBot, wz + 0.22 + ozBot],
            [wx + 0.78 + oxBot, yBot, wz + 0.78 + ozBot],
            0, 1, 0, u, tc, tc, tc, tc
          );
          pushQuad(
            cutoutBuf,
            [wx + 0.22 + oxTop, yTop, wz + 0.78 + ozTop],
            [wx + 0.78 + oxTop, yTop, wz + 0.22 + ozTop],
            [wx + 0.22 + oxBot, yBot, wz + 0.78 + ozBot],
            [wx + 0.78 + oxBot, yBot, wz + 0.22 + ozBot],
            0, 1, 0, u, tc, tc, tc, tc
          );
          continue;
        }

        // 4a. Ladder
        if (bCfg.ladder) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const lc: [number, number, number] = [0.95 * Math.max(0.28, bl[0]), 0.9 * Math.max(0.28, bl[1]), 0.84 * Math.max(0.28, bl[2])];
          pushQuad(cutoutBuf, [wx + 0.08, wy + 1, wz + 0.14], [wx + 0.92, wy + 1, wz + 0.14], [wx + 0.08, wy, wz + 0.14], [wx + 0.92, wy, wz + 0.14], 0, 0, 1, u, lc, lc, lc, lc);
          pushQuad(cutoutBuf, [wx + 0.08, wy + 1, wz + 0.86], [wx + 0.92, wy + 1, wz + 0.86], [wx + 0.08, wy, wz + 0.86], [wx + 0.92, wy, wz + 0.86], 0, 0, -1, u, lc, lc, lc, lc);
          continue;
        }

        // 4a2. Cave Stalactite / Stalagmite
        if (bCfg.spike) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const topC: [number, number, number] = [
            (bCfg.spike === 'down' ? 0.96 : 1.04) * Math.max(0.18, bl[0]),
            (bCfg.spike === 'down' ? 0.92 : 1.0) * Math.max(0.18, bl[1]),
            (bCfg.spike === 'down' ? 0.86 : 0.94) * Math.max(0.18, bl[2]),
          ];
          const botC: [number, number, number] = [
            (bCfg.spike === 'down' ? 0.82 : 0.78) * Math.max(0.14, bl[0]),
            (bCfg.spike === 'down' ? 0.78 : 0.74) * Math.max(0.14, bl[1]),
            (bCfg.spike === 'down' ? 0.72 : 0.68) * Math.max(0.14, bl[2]),
          ];
          const r = 0.34, cx0 = wx + 0.5, cz0 = wz + 0.5;
          pushQuad(cutoutBuf, [cx0 - r, wy + 1, cz0 - r], [cx0 + r, wy + 1, cz0 + r], [cx0 - r, wy, cz0 - r], [cx0 + r, wy, cz0 + r], 0, 0.35, 0.85, u, topC, topC, botC, botC);
          pushQuad(cutoutBuf, [cx0 - r, wy + 1, cz0 + r], [cx0 + r, wy + 1, cz0 - r], [cx0 - r, wy, cz0 + r], [cx0 + r, wy, cz0 - r], 0, 0.35, -0.85, u, topC, topC, botC, botC);
          continue;
        }

        // 4a3. Open Wooden Door
        if (bCfg.doorOpen) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const bl = getCaveLight(x, y, z);
          const dc: [number, number, number] = [0.92 * Math.max(0.24, bl[0]), 0.88 * Math.max(0.24, bl[1]), 0.82 * Math.max(0.24, bl[2])];
          pushQuad(cutoutBuf, [wx + 0.9, wy + 1, wz + 0.04], [wx + 0.9, wy + 1, wz + 0.96], [wx + 0.9, wy, wz + 0.04], [wx + 0.9, wy, wz + 0.96], -1, 0, 0, u, dc, dc, dc, dc);
          pushQuad(cutoutBuf, [wx + 0.96, wy + 1, wz + 0.96], [wx + 0.96, wy + 1, wz + 0.04], [wx + 0.96, wy, wz + 0.96], [wx + 0.96, wy, wz + 0.04], 1, 0, 0, u, dc, dc, dc, dc);
          continue;
        }

        // 4b. Fallen Leaf Carpet
        if (bCfg.leafCarpet) {
          const u = getUV(bCfg.all![0], bCfg.all![1]);
          const py = wy + 0.035;
          const tint = 0.92 + (hash2D(gx, gz, 512) - 0.5) * 0.14;
          const col: [number, number, number] = [tint, tint * 0.95, tint * 0.88];
          pushQuad(cutoutBuf, [wx + 0.02, py, wz + 0.02], [wx + 0.98, py, wz + 0.02], [wx + 0.02, py, wz + 0.98], [wx + 0.98, py, wz + 0.98], 0, 1, 0, u, col, col, col, col, 0.01, 0.01);
          continue;
        }

        // 4c. Architectural Shaped Blocks
        if (_SHAPED_LUT[bId] !== 0) {
          const emitBox = (
            targetBuf: TypedMeshBuffers,
            x0: number, y0: number, z0: number,
            x1: number, y1: number, z1: number,
            uvCoord: [number, number],
            brightMul = 1.0
          ) => {
            const u = getUV(uvCoord[0], uvCoord[1]);
            const bl = getCaveLight(x, y, z);
            const mkCol = (s: number): [number, number, number] => [
              s * bl[0] * brightMul,
              s * bl[1] * brightMul,
              s * bl[2] * brightMul,
            ];
            const cTop = mkCol(1.0), cBot = mkCol(0.62), cFB = mkCol(0.86), cLR = mkCol(0.76);
            pushQuad(targetBuf, [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1], 0, 1, 0, u, cTop, cTop, cTop, cTop);
            pushQuad(targetBuf, [x0, y0, z1], [x1, y0, z1], [x0, y0, z0], [x1, y0, z0], 0, -1, 0, u, cBot, cBot, cBot, cBot);
            pushQuad(targetBuf, [x0, y1, z1], [x1, y1, z1], [x0, y0, z1], [x1, y0, z1], 0, 0, 1, u, cFB, cFB, cFB, cFB);
            pushQuad(targetBuf, [x1, y1, z0], [x0, y1, z0], [x1, y0, z0], [x0, y0, z0], 0, 0, -1, u, cFB, cFB, cFB, cFB);
            pushQuad(targetBuf, [x1, y1, z1], [x1, y1, z0], [x1, y0, z1], [x1, y0, z0], 1, 0, 0, u, cLR, cLR, cLR, cLR);
            pushQuad(targetBuf, [x0, y1, z0], [x0, y1, z1], [x0, y0, z0], [x0, y0, z1], -1, 0, 0, u, cLR, cLR, cLR, cLR);
          };
          const bFacing = (getFacing ? ((getFacing(gx, wy, gz) & 3) as BlockFacing) : 0) as BlockFacing;
          const emitRotBox = (
            lx0: number, ly0: number, lz0: number,
            lx1: number, ly1: number, lz1: number,
            uvCoord: [number, number],
            facing: BlockFacing
          ) => {
            const [rx0, ry0, rz0, rx1, ry1, rz1] = rotateBoxForFacing(lx0, ly0, lz0, lx1, ly1, lz1, facing);
            emitBox(opaqueBuf, wx + rx0, wy + ry0, wz + rz0, wx + rx1, wy + ry1, wz + rz1, uvCoord);
          };

          if (isCarpetBlock(bId)) {
            emitBox(opaqueBuf, wx + 0.02, wy, wz + 0.02, wx + 0.98, wy + 0.08, wz + 0.98, bCfg.all ?? [26, 11]);
            continue;
          }
          if (
            bId === BLOCKS.OAK_SLAB ||
            bId === BLOCKS.STONE_SLAB ||
            bId === EXTRA_BLOCK_IDS.BRICK_SLAB ||
            bId === EXTRA_BLOCK_IDS.MARBLE_SLAB ||
            bId === EXTRA_BLOCK_IDS.SAKURA_SLAB ||
            bId === EXTRA_BLOCK_IDS.SPRUCE_SLAB
          ) {
            emitBox(opaqueBuf, wx, wy, wz, wx + 1, wy + 0.5, wz + 1, bCfg.all ?? [12, 11]);
            continue;
          }
          if (bId === BLOCKS.WOOD_FENCE || bId === BLOCKS.COBBLESTONE_WALL) {
            const isWall = bId === BLOCKS.COBBLESTONE_WALL;
            const r = isWall ? 0.25 : 0.14;
            const uv: [number, number] = isWall ? [15, 11] : [16, 11];
            emitBox(opaqueBuf, wx + 0.5 - r, wy, wz + 0.5 - r, wx + 0.5 + r, wy + 1, wz + 0.5 + r, uv);
            const connects = (nid: number) => nid === bId || (_FLAG_LUT[nid] & F_AO_OPAQUE) !== 0;
            const railW = isWall ? 0.19 : 0.07;
            const rTop = isWall ? 0.85 : 0.78;
            const rBot = isWall ? 0.05 : 0.35;
            if (connects(getB(x + 1, y, z))) emitBox(opaqueBuf, wx + 0.5, wy + rBot, wz + 0.5 - railW, wx + 1, wy + rTop, wz + 0.5 + railW, uv);
            if (connects(getB(x - 1, y, z))) emitBox(opaqueBuf, wx, wy + rBot, wz + 0.5 - railW, wx + 0.5, wy + rTop, wz + 0.5 + railW, uv);
            if (connects(getB(x, y, z + 1))) emitBox(opaqueBuf, wx + 0.5 - railW, wy + rBot, wz + 0.5, wx + 0.5 + railW, wy + rTop, wz + 1, uv);
            if (connects(getB(x, y, z - 1))) emitBox(opaqueBuf, wx + 0.5 - railW, wy + rBot, wz, wx + 0.5 + railW, wy + rTop, wz + 0.5, uv);
            continue;
          }
          if (bId === DEEP_DARK_BLOCK_IDS.BELL) {
            const bellUv: [number, number] = [24, 15];
            emitBox(opaqueBuf, wx + 0.08, wy + 0.84, wz + 0.42, wx + 0.92, wy + 0.98, wz + 0.58, [16, 11]);
            emitBox(opaqueBuf, wx + 0.42, wy + 0.68, wz + 0.42, wx + 0.58, wy + 0.84, wz + 0.58, [15, 11]);
            emitBox(opaqueBuf, wx + 0.26, wy + 0.26, wz + 0.26, wx + 0.74, wy + 0.7, wz + 0.74, bellUv);
            emitBox(opaqueBuf, wx + 0.2, wy + 0.18, wz + 0.2, wx + 0.8, wy + 0.3, wz + 0.8, bellUv);
            emitBox(opaqueBuf, wx + 0.44, wy + 0.08, wz + 0.44, wx + 0.56, wy + 0.2, wz + 0.56, bellUv);
            continue;
          }
          if (isWalkableStairBlock(bId)) {
            const uv: [number, number] = bCfg.all ?? [17, 11];
            emitBox(opaqueBuf, wx, wy, wz, wx + 1, wy + 0.5, wz + 1, uv);
            emitRotBox(0, 0.5, 0, 1, 1, 0.5, uv, bFacing);
            continue;
          }
          if (bId === EXTRA_BLOCK_IDS.OAK_PILLAR || bId === EXTRA_BLOCK_IDS.STONE_PILLAR) {
            const uv: [number, number] = bCfg.all ?? [14, 14];
            emitBox(opaqueBuf, wx + 0.22, wy, wz + 0.22, wx + 0.78, wy + 0.14, wz + 0.78, uv);
            emitBox(opaqueBuf, wx + 0.3, wy + 0.14, wz + 0.3, wx + 0.7, wy + 0.86, wz + 0.7, uv);
            emitBox(opaqueBuf, wx + 0.22, wy + 0.86, wz + 0.22, wx + 0.78, wy + 1.0, wz + 0.78, uv);
            continue;
          }
          if (bId === EXTRA_BLOCK_IDS.OAK_ARCH || bId === EXTRA_BLOCK_IDS.STONE_ARCH) {
            const uv: [number, number] = bCfg.all ?? [16, 14];
            emitRotBox(0, 0.72, 0.32, 1, 1, 0.68, uv, bFacing);
            emitRotBox(0, 0, 0.32, 0.22, 0.72, 0.68, uv, bFacing);
            emitRotBox(0.78, 0, 0.32, 1, 0.72, 0.68, uv, bFacing);
            emitRotBox(0.22, 0.58, 0.32, 0.36, 0.72, 0.68, uv, bFacing);
            emitRotBox(0.64, 0.58, 0.32, 0.78, 0.72, 0.68, uv, bFacing);
            continue;
          }
          if (bId === EXTRA_BLOCK_IDS.GLASS_PANE || bId === EXTRA_BLOCK_IDS.IRON_BARS) {
            const uv: [number, number] = bCfg.all ?? [18, 14];
            emitRotBox(0, 0, 0.44, 1, 1, 0.56, uv, bFacing);
            continue;
          }
          if (bId === EXTRA_BLOCK_IDS.FLOWER_POT) {
            emitBox(opaqueBuf, wx + 0.28, wy, wz + 0.28, wx + 0.72, wy + 0.4, wz + 0.72, [20, 14]);
            emitBox(opaqueBuf, wx + 0.42, wy + 0.4, wz + 0.42, wx + 0.58, wy + 0.72, wz + 0.58, [20, 14]);
            emitBox(opaqueBuf, wx + 0.34, wy + 0.68, wz + 0.34, wx + 0.66, wy + 0.9, wz + 0.66, [20, 1], 1.12);
            continue;
          }
          if (bId === BLOCKS.SIGN_POST) {
            emitBox(opaqueBuf, wx + 0.44, wy, wz + 0.44, wx + 0.56, wy + 0.62, wz + 0.56, [16, 11]);
            emitRotBox(0.08, 0.54, 0.42, 0.92, 0.96, 0.54, [0, 12], bFacing);
            continue;
          }
          if (bId === BLOCKS.RAIL) {
            const nR = getB(x, y, z - 1) === BLOCKS.RAIL;
            const sR = getB(x, y, z + 1) === BLOCKS.RAIL;
            const eR = getB(x + 1, y, z) === BLOCKS.RAIL;
            const wR = getB(x - 1, y, z) === BLOCKS.RAIL;
            const alongX = (eR || wR) && !(nR || sR) ? true : (nR || sR) ? false : bFacing === 1 || bFacing === 3;
            const railY0 = wy + 0.01, railY1 = wy + 0.08;
            if (alongX) {
              emitBox(opaqueBuf, wx + 0.0, railY0, wz + 0.18, wx + 1.0, railY1, wz + 0.28, [1, 12]);
              emitBox(opaqueBuf, wx + 0.0, railY0, wz + 0.72, wx + 1.0, railY1, wz + 0.82, [1, 12]);
              for (const tx of [0.15, 0.48, 0.81]) emitBox(opaqueBuf, wx + tx, wy, wz + 0.12, wx + tx + 0.12, wy + 0.04, wz + 0.88, [16, 11]);
            } else {
              emitBox(opaqueBuf, wx + 0.18, railY0, wz + 0.0, wx + 0.28, railY1, wz + 1.0, [1, 12]);
              emitBox(opaqueBuf, wx + 0.72, railY0, wz + 0.0, wx + 0.82, railY1, wz + 1.0, [1, 12]);
              for (const tz of [0.15, 0.48, 0.81]) emitBox(opaqueBuf, wx + 0.12, wy, wz + tz, wx + 0.88, wy + 0.04, wz + tz + 0.12, [16, 11]);
            }
            continue;
          }
          if (bId === BLOCKS.WOOD_CHAIR) {
            emitRotBox(0.16, 0, 0.16, 0.28, 0.46, 0.28, [2, 12], bFacing);
            emitRotBox(0.72, 0, 0.16, 0.84, 0.46, 0.28, [2, 12], bFacing);
            emitRotBox(0.16, 0, 0.72, 0.28, 0.46, 0.84, [2, 12], bFacing);
            emitRotBox(0.72, 0, 0.72, 0.84, 0.46, 0.84, [2, 12], bFacing);
            emitRotBox(0.14, 0.44, 0.14, 0.86, 0.56, 0.86, [2, 12], bFacing);
            emitRotBox(0.14, 0.56, 0.14, 0.86, 1.0, 0.28, [2, 12], bFacing);
            continue;
          }
          if (bId === BLOCKS.WOOD_TABLE) {
            emitBox(opaqueBuf, wx + 0.12, wy, wz + 0.12, wx + 0.26, wy + 0.76, wz + 0.26, [16, 11]);
            emitBox(opaqueBuf, wx + 0.74, wy, wz + 0.12, wx + 0.88, wy + 0.76, wz + 0.26, [16, 11]);
            emitBox(opaqueBuf, wx + 0.12, wy, wz + 0.74, wx + 0.26, wy + 0.76, wz + 0.88, [16, 11]);
            emitBox(opaqueBuf, wx + 0.74, wy, wz + 0.74, wx + 0.88, wy + 0.76, wz + 0.88, [16, 11]);
            emitBox(opaqueBuf, wx + 0.02, wy + 0.76, wz + 0.02, wx + 0.98, wy + 0.94, wz + 0.98, [3, 12]);
            continue;
          }
          if (bId === BLOCKS.STONE_BENCH) {
            emitRotBox(0.1, 0, 0.25, 0.26, 0.4, 0.75, [4, 12], bFacing);
            emitRotBox(0.74, 0, 0.25, 0.9, 0.4, 0.75, [4, 12], bFacing);
            emitRotBox(0.04, 0.4, 0.2, 0.96, 0.56, 0.8, [4, 12], bFacing);
            continue;
          }
          emitBox(opaqueBuf, wx + 0.4, wy, wz + 0.4, wx + 0.6, wy + 0.35, wz + 0.6, [16, 11]);
          emitBox(opaqueBuf, wx + 0.18, wy + 0.32, wz + 0.18, wx + 0.82, wy + 0.94, wz + 0.82, [27, 11], 1.28);
          continue;
        }

        // 5. Standard & Oriented Cubes (Opaque, Leaves/Glass Cutout, Water, Lava)
        const isLava = (bFlags & F_LAVA) !== 0;
        const isTrans = (bFlags & F_TRANS) !== 0;
        const isCutout = (bFlags & F_CUTOUT) !== 0;

        let topNbr: number, botNbr: number, frNbr: number, bkNbr: number, rtNbr: number, lfNbr: number;
        if (interiorXZ && y > 0 && y < CHUNK_HEIGHT - 1) {
          topNbr = data[idx + 256];
          botNbr = data[idx - 256];
          frNbr = data[idx + 16];
          bkNbr = data[idx - 16];
          rtNbr = data[idx + 1];
          lfNbr = data[idx - 1];
        } else {
          topNbr = y + 1 < CHUNK_HEIGHT ? data[idx + 256] : 0;
          botNbr = y > 0 ? data[idx - 256] : BLOCKS.BEDROCK;
          frNbr = z < 15 ? data[idx + 16] : getGlobalBlock(gx, y, gz + 1);
          bkNbr = z > 0 ? data[idx - 16] : getGlobalBlock(gx, y, gz - 1);
          rtNbr = x < 15 ? data[idx + 1] : getGlobalBlock(gx + 1, y, gz);
          lfNbr = x > 0 ? data[idx - 1] : getGlobalBlock(gx - 1, y, gz);
        }

        let drawTop: boolean, drawBot: boolean, drawFr: boolean, drawBk: boolean, drawRt: boolean, drawLf: boolean;
        if (isLava) {
          drawTop = topNbr !== bId;
          drawBot = y > 0 && botNbr !== bId;
          drawFr = frNbr !== bId;
          drawBk = bkNbr !== bId;
          drawRt = rtNbr !== bId;
          drawLf = lfNbr !== bId;
        } else if (isTrans) {
          drawTop = topNbr !== bId && (_FLAG_LUT[topNbr] & F_WATER) === 0;
          drawBot = y > 0 && botNbr !== bId && (_FLAG_LUT[botNbr] & F_WATER) === 0;
          drawFr = frNbr !== bId && (_FLAG_LUT[frNbr] & F_WATER) === 0;
          drawBk = bkNbr !== bId && (_FLAG_LUT[bkNbr] & F_WATER) === 0;
          drawRt = rtNbr !== bId && (_FLAG_LUT[rtNbr] & F_WATER) === 0;
          drawLf = lfNbr !== bId && (_FLAG_LUT[lfNbr] & F_WATER) === 0;
        } else if (isCutout) {
          drawTop = topNbr === 0 || (_FLAG_LUT[topNbr] & F_CUTOUT) === 0;
          drawBot = y > 0 && (botNbr === 0 || (_FLAG_LUT[botNbr] & F_CUTOUT) === 0);
          drawFr = frNbr === 0 || (_FLAG_LUT[frNbr] & F_CUTOUT) === 0;
          drawBk = bkNbr === 0 || (_FLAG_LUT[bkNbr] & F_CUTOUT) === 0;
          drawRt = rtNbr === 0 || (_FLAG_LUT[rtNbr] & F_CUTOUT) === 0;
          drawLf = lfNbr === 0 || (_FLAG_LUT[lfNbr] & F_CUTOUT) === 0;
        } else {
          drawTop = topNbr === 0 || (_FLAG_LUT[topNbr] & (F_TRANS | F_CUTOUT)) !== 0;
          drawBot = y > 0 && (botNbr === 0 || (_FLAG_LUT[botNbr] & (F_TRANS | F_CUTOUT)) !== 0);
          drawFr = frNbr === 0 || (_FLAG_LUT[frNbr] & (F_TRANS | F_CUTOUT)) !== 0;
          drawBk = bkNbr === 0 || (_FLAG_LUT[bkNbr] & (F_TRANS | F_CUTOUT)) !== 0;
          drawRt = rtNbr === 0 || (_FLAG_LUT[rtNbr] & (F_TRANS | F_CUTOUT)) !== 0;
          drawLf = lfNbr === 0 || (_FLAG_LUT[lfNbr] & (F_TRANS | F_CUTOUT)) !== 0;
        }

        if (!drawTop && !drawBot && !drawFr && !drawBk && !drawRt && !drawLf) continue;

        const isDeepCave = y < deepCaveCutoffY && y < colSkyTop - 8;
        const buf = isLava
          ? (isDeepCave ? lavaCaveBuf : lavaBuf)
          : isTrans
            ? waterBuf
            : isCutout
              ? cutoutBuf
              : (isDeepCave ? opaqueCaveBuf : opaqueBuf);

        const fluidKind = (isTrans || isLava) ? getFluidKind(bId) : null;
        const topY =
          fluidKind !== null && !getFluidKind(topNbr)
            ? wy + getFluidSurfaceHeight(fluidKind, getFluidLevel ? getFluidLevel(gx, wy, gz) : 0)
            : bId === BLOCKS.ENCHANT_TABLE
              ? wy + 0.75
              : bId === BLOCKS.FARMLAND || bId === BLOCKS.FARMLAND_WET
                ? wy + 0.9375
                : wy + 1;
        const botY = wy;
        const swayTop = (bFlags & F_SWAY) !== 0 ? 0.05 : 0;
        const aoEnabled = (bFlags & F_AO_OPAQUE) !== 0;
        const isLeafBlock = (bFlags & F_LEAF) !== 0;

        updateCaveLight(x, y, z);
        const blR = _lr, blG = _lg, blB = _lb;
        const colorMode = _COLOR_LUT[bId];
        const uvBlockBase = bId * 48; // 6 faces * 8 floats

        const setAoColor = (shade: number, ao: number) => {
          const v = (isLeafBlock && shade < 0.86 ? 0.86 : shade) * ao;
          switch (colorMode) {
            case 0: _cr = v * blR; _cg = v * blG; _cb = v * blB; return;
            case 1: _cr = v * 0.52 * blR; _cg = v * 0.96 * blG; _cb = v * 0.9 * blB; return;
            case 2: _cr = v * 0.48 * blR; _cg = v * 0.92 * blG; _cb = v * 1.12 * blB; return;
            case 3: _cr = 1.08; _cg = 0.58; _cb = 1.38; return;
            case 4: _cr = Math.max(0.55, v * blR * 1.1); _cg = Math.max(0.45, v * blG); _cb = Math.max(0.7, v * blB * 1.25); return;
            case 5: _cr = 1.15; _cg = 0.95; _cb = 0.85; return;
            case 6: _cr = 1.22; _cg = 1.22; _cb = 1.18; return;
            case 7: _cr = 0.85; _cg = 1.28; _cb = 1.38; return;
            case 8: _cr = 1.12; _cg = 0.78; _cb = 1.35; return;
            case 9: _cr = Math.max(0.55, v * blR); _cg = Math.max(0.28, v * blG); _cb = Math.max(0.75, v * blB); return;
            case 10: _cr = Math.max(0.42, v * blR); _cg = Math.max(0.62, v * blG * 1.12); _cb = Math.max(0.72, v * blB * 1.18); return;
            case 11: _cr = 1.18; _cg = 0.86; _cb = 1.38; return;
            case 12: _cr = Math.max(0.54, v * blR * 1.06); _cg = Math.max(0.32, v * blG * 0.94); _cb = Math.max(0.72, v * blB * 1.18); return;
            case 13: _cr = 0.78; _cg = 1.32; _cb = 1.42; return;
            case 14: _cr = Math.max(0.28, v * blR * 0.85); _cg = Math.max(0.42, v * blG * 1.08); _cb = Math.max(0.48, v * blB * 1.15); return;
            case 15: _cr = Math.max(0.72, v * blR); _cg = Math.max(0.36, v * blG); _cb = Math.max(0.18, v * blB); return;
            default: {
              const cb = bId * 3;
              _cr = _LAMP_RGB[cb];
              _cg = _LAMP_RGB[cb + 1];
              _cb = _LAMP_RGB[cb + 2];
              return;
            }
          }
        };

        const aoAt = (lx: number, ly: number, lz: number): number => {
          if (ly < 0 || ly >= CHUNK_HEIGHT) return 0;
          if ((lx | lz) >= 0 && lx < 16 && lz < 16) {
            return (_FLAG_LUT[data[lx + lz * 16 + ly * 256]] & F_AO_OPAQUE) !== 0 ? 1 : 0;
          }
          return (_FLAG_LUT[getGlobalBlock(gxOrigin + lx, ly, gzOrigin + lz)] & F_AO_OPAQUE) !== 0 ? 1 : 0;
        };

        // TOP (+Y, dir=0)
        if (drawTop) {
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (aoEnabled) {
            const xm = aoAt(x - 1, y + 1, z);
            const xp = aoAt(x + 1, y + 1, z);
            const zm = aoAt(x, y + 1, z - 1);
            const zp = aoAt(x, y + 1, z + 1);
            a0 = vertexAO(xm, zm, aoAt(x - 1, y + 1, z - 1));
            a1 = vertexAO(xp, zm, aoAt(x + 1, y + 1, z - 1));
            a2 = vertexAO(xm, zp, aoAt(x - 1, y + 1, z + 1));
            a3 = vertexAO(xp, zp, aoAt(x + 1, y + 1, z + 1));
          }
          setAoColor(1.0, a0); const r0 = _cr, g0 = _cg, b0 = _cb;
          setAoColor(1.0, a1); const r1 = _cr, g1 = _cg, b1 = _cb;
          setAoColor(1.0, a2); const r2 = _cr, g2 = _cg, b2 = _cb;
          setAoColor(1.0, a3); const r3 = _cr, g3 = _cg, b3 = _cb;
          pushFastQuadLUT(
            buf,
            wx, topY, wz,
            wx + 1, topY, wz,
            wx, topY, wz + 1,
            wx + 1, topY, wz + 1,
            0, 1, 0,
            uvBlockBase,
            r0, g0, b0, r1, g1, b1, r2, g2, b2, r3, g3, b3,
            swayTop, swayTop, a0 + a3 > a1 + a2
          );
        }

        // BOTTOM (-Y, dir=1)
        if (drawBot) {
          setAoColor(0.58, 1);
          pushFastQuadLUT(
            buf,
            wx, botY, wz + 1,
            wx + 1, botY, wz + 1,
            wx, botY, wz,
            wx + 1, botY, wz,
            0, -1, 0,
            uvBlockBase + 8,
            _cr, _cg, _cb, _cr, _cg, _cb, _cr, _cg, _cb, _cr, _cg, _cb
          );
        }

        // FRONT (+Z, dir=2)
        if (drawFr) {
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (aoEnabled) {
            const xm = aoAt(x - 1, y, z + 1);
            const xp = aoAt(x + 1, y, z + 1);
            const yp = aoAt(x, y + 1, z + 1);
            const ym = aoAt(x, y - 1, z + 1);
            a0 = vertexAO(xm, yp, aoAt(x - 1, y + 1, z + 1));
            a1 = vertexAO(xp, yp, aoAt(x + 1, y + 1, z + 1));
            a2 = vertexAO(xm, ym, aoAt(x - 1, y - 1, z + 1));
            a3 = vertexAO(xp, ym, aoAt(x + 1, y - 1, z + 1));
          }
          setAoColor(0.86, a0); const r0 = _cr, g0 = _cg, b0 = _cb;
          setAoColor(0.86, a1); const r1 = _cr, g1 = _cg, b1 = _cb;
          setAoColor(0.86, a2); const r2 = _cr, g2 = _cg, b2 = _cb;
          setAoColor(0.86, a3); const r3 = _cr, g3 = _cg, b3 = _cb;
          pushFastQuadLUT(
            buf,
            wx, topY, wz + 1,
            wx + 1, topY, wz + 1,
            wx, botY, wz + 1,
            wx + 1, botY, wz + 1,
            0, 0, 1,
            uvBlockBase + 16,
            r0, g0, b0, r1, g1, b1, r2, g2, b2, r3, g3, b3,
            swayTop, 0, a0 + a3 > a1 + a2
          );
        }

        // BACK (-Z, dir=3)
        if (drawBk) {
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (aoEnabled) {
            const xp = aoAt(x + 1, y, z - 1);
            const xm = aoAt(x - 1, y, z - 1);
            const yp = aoAt(x, y + 1, z - 1);
            const ym = aoAt(x, y - 1, z - 1);
            a0 = vertexAO(xp, yp, aoAt(x + 1, y + 1, z - 1));
            a1 = vertexAO(xm, yp, aoAt(x - 1, y + 1, z - 1));
            a2 = vertexAO(xp, ym, aoAt(x + 1, y - 1, z - 1));
            a3 = vertexAO(xm, ym, aoAt(x - 1, y - 1, z - 1));
          }
          setAoColor(0.84, a0); const r0 = _cr, g0 = _cg, b0 = _cb;
          setAoColor(0.84, a1); const r1 = _cr, g1 = _cg, b1 = _cb;
          setAoColor(0.84, a2); const r2 = _cr, g2 = _cg, b2 = _cb;
          setAoColor(0.84, a3); const r3 = _cr, g3 = _cg, b3 = _cb;
          pushFastQuadLUT(
            buf,
            wx + 1, topY, wz,
            wx, topY, wz,
            wx + 1, botY, wz,
            wx, botY, wz,
            0, 0, -1,
            uvBlockBase + 24,
            r0, g0, b0, r1, g1, b1, r2, g2, b2, r3, g3, b3,
            swayTop, 0, a0 + a3 > a1 + a2
          );
        }

        // RIGHT (+X, dir=4)
        if (drawRt) {
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (aoEnabled) {
            const zp = aoAt(x + 1, y, z + 1);
            const zm = aoAt(x + 1, y, z - 1);
            const yp = aoAt(x + 1, y + 1, z);
            const ym = aoAt(x + 1, y - 1, z);
            a0 = vertexAO(zp, yp, aoAt(x + 1, y + 1, z + 1));
            a1 = vertexAO(zm, yp, aoAt(x + 1, y + 1, z - 1));
            a2 = vertexAO(zp, ym, aoAt(x + 1, y - 1, z + 1));
            a3 = vertexAO(zm, ym, aoAt(x + 1, y - 1, z - 1));
          }
          setAoColor(0.76, a0); const r0 = _cr, g0 = _cg, b0 = _cb;
          setAoColor(0.76, a1); const r1 = _cr, g1 = _cg, b1 = _cb;
          setAoColor(0.76, a2); const r2 = _cr, g2 = _cg, b2 = _cb;
          setAoColor(0.76, a3); const r3 = _cr, g3 = _cg, b3 = _cb;
          pushFastQuadLUT(
            buf,
            wx + 1, topY, wz + 1,
            wx + 1, topY, wz,
            wx + 1, botY, wz + 1,
            wx + 1, botY, wz,
            1, 0, 0,
            uvBlockBase + 32,
            r0, g0, b0, r1, g1, b1, r2, g2, b2, r3, g3, b3,
            swayTop, 0, a0 + a3 > a1 + a2
          );
        }

        // LEFT (-X, dir=5)
        if (drawLf) {
          let a0 = 1, a1 = 1, a2 = 1, a3 = 1;
          if (aoEnabled) {
            const zm = aoAt(x - 1, y, z - 1);
            const zp = aoAt(x - 1, y, z + 1);
            const yp = aoAt(x - 1, y + 1, z);
            const ym = aoAt(x - 1, y - 1, z);
            a0 = vertexAO(zm, yp, aoAt(x - 1, y + 1, z - 1));
            a1 = vertexAO(zp, yp, aoAt(x - 1, y + 1, z + 1));
            a2 = vertexAO(zm, ym, aoAt(x - 1, y - 1, z - 1));
            a3 = vertexAO(zp, ym, aoAt(x - 1, y - 1, z + 1));
          }
          setAoColor(0.78, a0); const r0 = _cr, g0 = _cg, b0 = _cb;
          setAoColor(0.78, a1); const r1 = _cr, g1 = _cg, b1 = _cb;
          setAoColor(0.78, a2); const r2 = _cr, g2 = _cg, b2 = _cb;
          setAoColor(0.78, a3); const r3 = _cr, g3 = _cg, b3 = _cb;
          pushFastQuadLUT(
            buf,
            wx, topY, wz,
            wx, topY, wz + 1,
            wx, botY, wz,
            wx, botY, wz + 1,
            -1, 0, 0,
            uvBlockBase + 40,
            r0, g0, b0, r1, g1, b1, r2, g2, b2, r3, g3, b3,
            swayTop, 0, a0 + a3 > a1 + a2
          );
        }

        // Solid shadowed interior foliage core behind leaf cutouts so looking through transparent leaf gaps never shows hollow air
        if (isLeafBlock) {
          const coreBuf = isDeepCave ? opaqueCaveBuf : opaqueBuf;
          const coreMask = F_LEAF | F_AO_OPAQUE;
          const cx0 = lfNbr !== 0 && (_FLAG_LUT[lfNbr] & coreMask) !== 0 ? wx : wx + 0.12;
          const cx1 = rtNbr !== 0 && (_FLAG_LUT[rtNbr] & coreMask) !== 0 ? wx + 1 : wx + 0.88;
          const cy0 = botNbr !== 0 && (_FLAG_LUT[botNbr] & coreMask) !== 0 ? wy : wy + 0.12;
          const cy1 = topNbr !== 0 && (_FLAG_LUT[topNbr] & coreMask) !== 0 ? wy + 1 : wy + 0.88;
          const cz0 = bkNbr !== 0 && (_FLAG_LUT[bkNbr] & coreMask) !== 0 ? wz : wz + 0.12;
          const cz1 = frNbr !== 0 && (_FLAG_LUT[frNbr] & coreMask) !== 0 ? wz + 1 : wz + 0.88;
          const coreUvBase = bId * 8;

          if (drawTop) {
            const r = 0.84 * blR, g = 0.84 * blG, b = 0.84 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx0, cy1, cz0,
              cx1, cy1, cz0,
              cx0, cy1, cz1,
              cx1, cy1, cz1,
              0, 1, 0,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
          if (drawBot) {
            const r = 0.56 * blR, g = 0.56 * blG, b = 0.56 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx0, cy0, cz1,
              cx1, cy0, cz1,
              cx0, cy0, cz0,
              cx1, cy0, cz0,
              0, -1, 0,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
          if (drawFr) {
            const r = 0.72 * blR, g = 0.72 * blG, b = 0.72 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx0, cy1, cz1,
              cx1, cy1, cz1,
              cx0, cy0, cz1,
              cx1, cy0, cz1,
              0, 0, 1,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
          if (drawBk) {
            const r = 0.70 * blR, g = 0.70 * blG, b = 0.70 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx1, cy1, cz0,
              cx0, cy1, cz0,
              cx1, cy0, cz0,
              cx0, cy0, cz0,
              0, 0, -1,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
          if (drawRt) {
            const r = 0.64 * blR, g = 0.64 * blG, b = 0.64 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx1, cy1, cz1,
              cx1, cy1, cz0,
              cx1, cy0, cz1,
              cx1, cy0, cz0,
              1, 0, 0,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
          if (drawLf) {
            const r = 0.66 * blR, g = 0.66 * blG, b = 0.66 * blB;
            pushFastQuadLUT(
              coreBuf,
              cx0, cy1, cz0,
              cx0, cy1, cz1,
              cx0, cy0, cz0,
              cx0, cy0, cz1,
              -1, 0, 0,
              coreUvBase,
              r, g, b, r, g, b, r, g, b, r, g, b,
              0, 0, false, _LEAF_CORE_UV_LUT
            );
          }
        }
      }
    }
  }

  const group = new THREE.Group();
  group.matrixAutoUpdate = false;
  group.updateMatrix();
  const finalizeMesh = (
    buf: TypedMeshBuffers,
    mat: THREE.Material,
    castShadow: boolean,
    receiveShadow: boolean,
    isDeepCave = false
  ) => {
    const q = buf.qCount;
    if (q === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(buf.pos.slice(0, q * 12), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(buf.norm.slice(0, q * 12), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(buf.uv.slice(0, q * 8), 2));
    geo.setAttribute('color', new THREE.BufferAttribute(buf.col.slice(0, q * 12), 3));
    geo.setAttribute('aSway', new THREE.BufferAttribute(buf.sway.slice(0, q * 4), 1));
    const idxSlice = q * 6;
    if (q * 4 <= 65535) {
      geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.idx.subarray(0, idxSlice)), 1));
    } else {
      geo.setIndex(new THREE.BufferAttribute(buf.idx.slice(0, idxSlice), 1));
    }
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    if (isDeepCave) mesh.userData.isDeepCave = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    group.add(mesh);
  };

  finalizeMesh(opaqueBuf, materials.opaque, true, true, false);
  finalizeMesh(opaqueCaveBuf, materials.opaque, false, false, true);
  finalizeMesh(cutoutBuf, materials.cutout, true, true, false);
  finalizeMesh(waterBuf, materials.water, false, false, false);
  finalizeMesh(lavaBuf, materials.lava ?? materials.opaque, false, false, false);
  finalizeMesh(lavaCaveBuf, materials.lava ?? materials.opaque, false, false, true);

  return group;
}
