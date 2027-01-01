import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import {
  ArmorSlotKey,
  computeDamageAfterArmorAndShield,
  getTotalArmorPoints,
} from './armor';
import { soundEngine } from './audio';
import {
  DEEP_DARK_BLOCK_IDS,
  EXHAUSTION_COSTS,
  isWalkableStairBlock,
  shouldWakeWarden,
  WARDEN_EMERGE_DURATION,
  WARDEN_MAX_HP,
  WARDEN_MELEE_DAMAGE,
  WARDEN_SONIC_COOLDOWN,
  WARDEN_SONIC_DAMAGE,
} from './deepDarkExpansion';
import { classifyBlockSoundMaterial, getWeaponSwishTier, isSwordItem } from './soundProfile';
import { buildChunkMesh } from './chunkMesher';
import {
  addItemToInventory,
  assignToolbarSlot,
  consumeItemFromInventory,
  craftRecipe,
  createInitialInventory,
  depositAllItemsToChest,
  enchantInventoryItem,
  equipArmorOrShield,
  executeTrade,
  InventoryState,
  unequipSlot as unequipEquipmentSlot,
  withdrawAllItemsFromChest,
} from './crafting';
import { damageItemDurability } from './durability';
import { EXTRA_BLOCK_IDS, getProfessionFromSeed, VillagerProfession } from './decorExpansion';
import {
  EnchantId,
  getEnchantedArmorBonus,
  getEnchantedMiningMultiplier,
  getEnchantedWeaponBonusDamage,
  shouldConsumeDurabilityWithUnbreaking,
} from './enchanting';
import {
  applyBoneMealToCrop,
  canTillBlock,
  getCropReplantOutcome,
  getNextWheatStage,
  getWheatHarvestDrops,
  isBoneMealItem,
  isFarmlandBlock,
  isHoeTool,
  isWheatCropBlock,
} from './farming';
import {
  canFluidReplace,
  getFluidKind,
  getFluidMixResult,
  LAVA_MAX_SPREAD,
  WATER_MAX_SPREAD,
} from './fluids';
import { computeDynamicFogTarget, getTimeOfDayLabel, getTimeOfDayPhase } from './fog';
import {
  createEmptyFurnace,
  getFuelBurnTime,
  getSmeltingRecipe,
  stepFurnace,
} from './furnace';
import { buildItemMesh3D, disposeItemObject } from './itemMeshes';
import { isLamp50Block, LAMP_BY_ID } from './lamps50';
import {
  canBlockDropWithTool,
  getBlockSampleColor,
  getDropItemForBlock,
  getMiningDuration,
} from './mining';
import {
  canEatFoodItem,
  computeMiningSlamCurve,
  computePlayerMoveSpeed,
} from './movement';
import {
  canBreedMobWithItem,
  canSpawnHostileAt,
  canSpawnHostileInChunk,
  computeSpawnLightLevel,
  createMobModel,
  getBreedingFood,
  getMobDrops,
  isBossMobType,
  isDarkEnoughForHostileSpawn,
  isHostileMobType,
  isPetHealItem,
  isTamingItem,
  MAX_HOSTILES_PER_CHUNK,
  MobEntity,
  MobType,
} from './mobs';
import { getBiomeAt, getTerrainHeightAt, isLilyPadBlock, isNonSolidFlora, isPassableBlock, isWaterBlock, setWorldSeed } from './noise';
import { createPlayerRig, PlayerRig, posePlayerRig, syncPlayerRigEquipment } from './playerModel';
import {
  addXp,
  canSprintWithFood,
  computeFallDamage,
  DEFAULT_KEYBINDS,
  getCombatBonusFromLevel,
  getCraftBonusChance,
  getMiningSpeedBonusFromLevel,
  getXpForNextLevel,
  KeybindAction,
  sanitizeSignText,
  yawToBlockFacing,
} from './progression';
import { TOTAL_RECIPE_COUNT } from './recipes5000';
import {
  clampUserSettings,
  createWaypoint,
  DEFAULT_USER_SETTINGS,
  GameMode,
  getEffectiveFrameIntervalMs,
  mergeDeathWaypoint,
  prioritizeChunkCoords,
  swapOrAssignToolbarSlot,
  UserSettings,
  WAYPOINT_COLORS,
  WorldSlotMeta,
  WorldWaypoint,
} from './settings';
import {
  clearAllWorldSlots,
  clearSavedGame,
  DEFAULT_WORLD_ID,
  deleteWorldSlot,
  getActiveWorldId,
  listWorldSlots,
  loadSavedGame,
  loadUserSettings,
  SavedWorldData,
  saveGameToStorage,
  saveUserSettings,
  setActiveWorldId,
} from './storage';
import { createProceduralAtlas } from './textures';
import {
  BiomeType,
  BLOCKS,
  BlockId,
  BossHUDInfo,
  CameraMode,
  CHUNK_HEIGHT,
  CHUNK_SIZE,
  DimensionType,
  FurnaceSnapshot,
  GameState,
  GraphicsQuality,
  GROUND_LEVEL,
  HUDState,
  ITEM_MAP,
  ItemId,
  WATER_LEVEL,
  WeatherType,
} from './types';
import { raycastVoxel } from './voxelRay';
import { blockIndex, ChunkData, generateChunkData, pickRandomSpawn } from './worldGen';

interface ChunkEntry extends ChunkData {
  mesh: THREE.Group;
}

interface Projectile {
  mesh: THREE.Mesh;
  dir: THREE.Vector3;
  life: number;
  fromPlayer?: boolean;
}

interface DroppedItem {
  obj: THREE.Object3D;
  shadow: THREE.Mesh;
  velocity: THREE.Vector3;
  id: ItemId;
  life: number;
  baseY: number;
  phase: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
  r: number;
  g: number;
  b: number;
  gravity: number;
}

interface EngineCallbacks {
  onStateChange: (state: GameState) => void;
  onHUDUpdate: (hud: HUDState) => void;
  onDamageFlash: () => void;
  onAtlasReady: (dataUrl: string) => void;
  onMiningProgress?: (progress: number) => void;
}

const MAX_PARTICLES = 320;
const MAX_LEAF_DROPS = 96;
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _savedQuat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _fogTargetCol = new THREE.Color();
const _skyTargetCol = new THREE.Color();
const _skyZenithTarget = new THREE.Color();
const _skyHorizonTarget = new THREE.Color();
const _hemiSkyCol = new THREE.Color();
const _hemiGroundCol = new THREE.Color();
const _sunTargetCol = new THREE.Color();
const _mistTargetCol = new THREE.Color();
const _rayDir = new THREE.Vector3();
const _box = new THREE.Box3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _leafEuler = new THREE.Euler(0, 0, 0, 'XYZ');

export class WebCraftEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ambientLight!: THREE.AmbientLight;
  private sky!: Sky;
  private skyDomeMesh!: THREE.Mesh;
  private sunDiscMesh!: THREE.Mesh;
  private sunGlowMesh!: THREE.Mesh;
  private moonMesh!: THREE.Mesh;
  private moonHaloMesh!: THREE.Mesh;
  private starsPoints!: THREE.Points;
  private cloudGroup!: THREE.Group;
  private cloudMat!: THREE.MeshBasicMaterial;
  private cloudMatB!: THREE.MeshBasicMaterial;
  private sunShaftGroup!: THREE.Group;
  private sunShaftMats: THREE.MeshBasicMaterial[] = [];
  private mistPlane!: THREE.Mesh;
  private mistMat!: THREE.MeshBasicMaterial;
  private highlightMesh!: THREE.LineSegments;
  private crackMesh!: THREE.Mesh;
  private crackTextures: THREE.CanvasTexture[] = [];
  private handGroup!: THREE.Group;
  private handItemObj: THREE.Object3D | null = null;
  private leftHandGroup!: THREE.Group;
  private leftHandItemObj: THREE.Object3D | null = null;
  private isBlocking = false;
  private blockBlend = 0;
  private dropShadowGeo!: THREE.CircleGeometry;
  private dropShadowMat!: THREE.MeshBasicMaterial;
  private torchLights: THREE.PointLight[] = [];
  private torchPositions: { x: number; y: number; z: number }[] = [];
  private handTorchLight!: THREE.PointLight;
  private slashMesh!: THREE.Mesh;
  private slashTimer = 0;
  private rainMesh!: THREE.InstancedMesh;
  private rainMat!: THREE.MeshBasicMaterial;
  private rainDrops: { x: number; y: number; z: number; speed: number }[] = [];
  private crystalSparklePoints: THREE.Points | null = null;
  private crystalSparklePos!: Float32Array;
  private crystalSparkleCol!: Float32Array;
  private crystalSparkleAnchors: { x: number; y: number; z: number; isDiamond: boolean; phase: number }[] = [];
  private crystalScanTimer = 0;
  private activeVillagerProfession: VillagerProfession = 'farmer';
  private farWireframeGroup!: THREE.Group;
  private farWireframeLine: THREE.LineSegments | null = null;
  private farWireframeMat!: THREE.LineBasicMaterial;
  private lastWireX = Number.NaN;
  private lastWireZ = Number.NaN;
  private lastWireDrawDist = -1;
  private birdGroup!: THREE.Group;
  private birds: {
    group: THREE.Group;
    wingL: THREE.Mesh;
    wingR: THREE.Mesh;
    offsetX: number;
    offsetZ: number;
    radius: number;
    angle: number;
    speed: number;
    alt: number;
    flapPhase: number;
    groundH: number;
    sampleTimer: number;
  }[] = [];
  private readonly projVec = new THREE.Vector3();

  private chunks = new Map<string, ChunkEntry>();
  private dirtyChunks = new Set<string>();
  private lastChunkX = Number.NaN;
  private lastChunkZ = Number.NaN;
  private biomeSyncAccum = 0;
  private fogInitialized = false;
  private readonly isHighlightBlock = (bId: number) => bId !== BLOCKS.AIR && !isWaterBlock(bId);
  private entities: MobEntity[] = [];
  private projectiles: Projectile[] = [];
  private droppedItems: DroppedItem[] = [];
  private particles: Particle[] = [];
  private particleMesh!: THREE.InstancedMesh;
  private particleCursor = 0;
  private particleColorsDirty = false;

  private opaqueMat!: THREE.MeshLambertMaterial;
  private cutoutMat!: THREE.MeshLambertMaterial;
  private waterMat!: THREE.MeshPhongMaterial;
  private lavaMat!: THREE.MeshStandardMaterial;
  private atlasDataURL = '';

  // Cellular fluid flow state (0 = source, 1..N = flowing sheet)
  private fluidLevels = new Map<string, number>();
  private fluidQueue: { x: number; y: number; z: number }[] = [];
  private fluidQueueSet = new Set<string>();
  private waterTickAccum = 0;
  private lavaTickAccum = 0;

  // Live Furnace, Chest & World persistence state
  private furnaces = new Map<string, FurnaceSnapshot>();
  private openFurnaceKey: string | null = null;
  private furnaceHudAccum = 0;
  private chests = new Map<string, Record<string, number>>();
  private openChestKey: string | null = null;
  private modifiedBlocks = new Map<string, number>();
  private saveAccum = 0;
  private caveAmbienceTimer = 4.5;

  // Mobile touch control state
  private mobileControls = false;
  private mobileMoveX = 0;
  private mobileMoveY = 0;
  private mobileJumpHeld = false;
  private mobileMineHeld = false;
  private touchAimNdc: { x: number; y: number } | null = null;
  private touchRaycaster = new THREE.Raycaster();
  private touchNdcVec = new THREE.Vector2();

  // Ambient falling leaves, sakura petals & realistic snowfall (1 pooled InstancedMesh draw call)
  private leafSpawnAccum = 0;
  private leafDrops: {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    phase: number;
    life: number;
    scale: number;
    r: number;
    g: number;
    b: number;
    kind: 'oak' | 'birch' | 'yellow' | 'orange' | 'red' | 'sakura' | 'snow';
  }[] = [];
  private leafGeo!: THREE.PlaneGeometry;
  private leafInstanceMesh!: THREE.InstancedMesh;
  private prevLeafActiveCount = 0;
  private leafColorsDirty = false;

  // Water, Lava, Dark Cave, Cobweb, Sitting, Cold Breath & 3rd-Person Character Rig
  private inLava = false;
  private lavaDmgTimer = 0;
  private inWaterUnder = false;
  private wasInWater = false;
  private waterSplashTimer = 0;
  private inCave = false;
  private inWeb = false;
  private isSitting = false;
  private isCrouching = false;
  private crouchBlend = 0;
  private sitHealTimer = 0;
  private eatTimer = 0;
  private readonly eatDuration = 0.56;
  private pendingEatHandRefresh = false;
  private eatParticleTimer = 0;
  private eatColor: [number, number, number] = [0.85, 0.55, 0.25];
  private breathTimer = 1.6;
  private isSnowCold = false;
  private cameraMode: CameraMode = 'first';
  private playerRig: PlayerRig | null = null;
  private playerWalkCycle = 0;
  private lastRigEquipHash = '';
  private caveBlend = 0;
  private spawnX = 8;
  private spawnY = GROUND_LEVEL;
  private spawnZ = 8;
  private spawnYaw = 0;

  // Dimension, Oxygen, Weather, Farming & Combat Popups
  private dimension: DimensionType = 'overworld';
  private overworldReturnPos: { x: number; y: number; z: number } | null = null;
  private oxygen = 10;
  private maxOxygen = 10;
  private drownTimer = 0;
  private weather: WeatherType = 'clear';
  private weatherTimer = 95;
  private lightningFlash = 0;
  private thunderDelay = -1;
  private portalTimer = 0;
  private portalCooldown = 0;
  private cropTickAccum = 0;
  private damagePopups: { id: number; worldPos: THREE.Vector3; text: string; color: string; crit: boolean; age: number }[] = [];
  private nextPopupId = 1;

  private uTime = { value: 0 };
  private uSunDir = { value: new THREE.Vector3(0.45, 0.8, 0.38).normalize() };
  private uDayFactor = { value: 1.0 };
  private uCaveMix = { value: 0.0 };
  private uSkyZenith = { value: new THREE.Color(0x286ed1) };
  private uSkyHorizon = { value: new THREE.Color(0x9fd2ff) };
  private uSunGlowCol = { value: new THREE.Color(0xffe4a0) };
  private uHighDetail = { value: 1.0 };
  private shadowUpdateAccum = 0;
  private lastShadowTx = Number.NaN;
  private lastShadowTz = Number.NaN;
  private forceShadowRefresh = true;
  private targetHighlightDirty = true;
  private targetHighlightTimer = 0;
  private lastAimPx = Number.NaN;
  private lastAimPy = Number.NaN;
  private lastAimPz = Number.NaN;
  private lastAimQx = Number.NaN;
  private lastAimQy = Number.NaN;
  private lastAimQz = Number.NaN;
  private gameState: GameState = 'title';
  private graphicsQuality: GraphicsQuality = 'balanced';
  private atlasBumpTexture: THREE.Texture | null = null;
  private torchUpdateTimer = 0;
  private cachedTopTorches: { x: number; y: number; z: number }[] = [];
  private nightBrightness = 1.0;
  private settings: UserSettings = { ...DEFAULT_USER_SETTINGS };
  private gameMode: GameMode = 'survival';
  private isFlying = false;
  private lastSpaceTapTime = 0;
  private wasOnGround = false;
  private lastFallSpeed = 0;
  private worldId: string = DEFAULT_WORLD_ID;
  private worldName = 'Thế Giới Chính';
  private worldSeed = 20261229;
  private waypoints: WorldWaypoint[] = [];
  private sunScreenPos: { x: number; y: number; alpha: number } | null = null;
  private lastRenderTimeMs = 0;
  private mobShadowGeo: THREE.CircleGeometry | null = null;
  private mobShadowMat: THREE.MeshBasicMaterial | null = null;
  private invState: InventoryState = createInitialInventory();

  private hp = 10;
  private maxHp = 10;
  private food = 10;
  private maxFood = 10;
  private xp = 0;
  private level = 1;
  private blocksMined = 0;
  private mobsDefeated = 0;
  private peakAirY: number | null = null;
  private foodHealTimer = 0;
  private blockFacing = new Map<string, number>();
  private signs = new Map<string, string>();
  private editingSignKey: string | null = null;
  private primedTnts: { x: number; y: number; z: number; fuse: number; mesh: THREE.Mesh }[] = [];
  private throwables: { kind: 'snowball' | 'dynamite'; mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = [];
  private shockwaves: { mesh: THREE.Mesh; age: number; maxAge: number; maxRadius: number }[] = [];
  private vehicles: { id: number; kind: 'boat' | 'minecart'; group: THREE.Group; vel: THREE.Vector3; yaw: number }[] = [];
  private nextVehicleId = 1;
  private ridingVehicleId: number | null = null;
  private timeOfDay = 0.55; // Start in crisp golden-morning daylight
  private elapsedSeconds = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private swingTimer = 0;
  private mineSwingPhase = 0;
  private mineImpactRecoil = 0;
  private stepDist = 0;
  private hudSyncAccum = 0;
  private targetBlockName: string | null = null;
  private targetBlockId: BlockId | null = null;
  private targetBlockCoord: { x: number; y: number; z: number } | null = null;
  private currentBiome: BiomeType = 'plains';
  private nextEntityId = 1;
  private pickupKey = 0;
  private lastPickup: HUDState['lastPickup'] = null;
  private activeSlotKey = 0;

  // Hold-to-mine progressive cracking state
  private isMiningHeld = false;
  private mineCoordKey = '';
  private mineProgress = 0;
  private mineHitCooldown = 0;
  private placeBounce = 0;
  private lastMiningReported = -1;
  private currentFov = 72;

  private playerVel = new THREE.Vector3();
  private playerDir = new THREE.Vector3();
  private onGround = false;
  private coyoteTimer = 0;
  private jumpBuffer = 0;
  private sculkNoiseLevel = 0;
  private wardenSpawnCooldown = 0;
  private playerWidth = 0.62;
  private playerHeight = 1.68;

  private keysHeld = new Set<string>();
  private isPointerLocked = false;
  private pointerLockSupported = true;
  private isFallbackDragging = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private isDisposed = false;
  private frameId = 0;
  private lastTimestamp = 0;
  private titleOrbitAngle = 0.45;

  private interactableMeshes: THREE.Object3D[] = [];
  private chunkBuildQueue: { cx: number; cz: number }[] = [];
  private chunkGenQueue: { cx: number; cz: number }[] = [];
  private lastVisChunkX = NaN;
  private lastVisChunkZ = NaN;
  private lastVisUnderground = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = this.detectSoftwareGl();
    this.settings = loadUserSettings();
    this.graphicsQuality = this.settings.graphicsQuality;
    this.nightBrightness = this.settings.nightBrightness;
    this.mobileControls = this.settings.mobileControls || this.detectTouchDevice();
    soundEngine.setVolumes({
      masterVolume: this.settings.masterVolume,
      musicVolume: this.settings.musicVolume,
      sfxVolume: this.settings.sfxVolume,
    });
    this.initScene();
    this.bindEvents();
    this.loadInitialWorld();
    this.emitHUD();
    this.startLoop();
  }

  private detectTouchDevice(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    } catch {
      return false;
    }
  }

  private loadInitialWorld() {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const forceNew = params?.get('new') === '1' || params?.get('fixedspawn') === '1';
    const weatherParam = params?.get('weather');
    const dimParam = params?.get('dimension');
    this.worldId = getActiveWorldId();
    const saved = forceNew ? null : loadSavedGame(this.worldId);
    if (saved) {
      this.worldId = saved.worldId || this.worldId;
      this.worldName = saved.worldName || 'Thế Giới Chính';
      this.worldSeed = saved.seed ?? 20261229;
      setWorldSeed(this.worldSeed);
      this.gameMode = saved.mode === 'creative' ? 'creative' : 'survival';
      this.isFlying = false;
      this.waypoints = Array.isArray(saved.waypoints) ? [...saved.waypoints] : [];
      this.spawnX = saved.spawnX;
      this.spawnY = saved.spawnY;
      this.spawnZ = saved.spawnZ;
      this.spawnYaw = saved.spawnYaw;
      this.hp = saved.hp;
      this.food = saved.food;
      this.oxygen = typeof saved.oxygen === 'number' ? saved.oxygen : 10;
      this.timeOfDay = saved.timeOfDay;
      this.nightBrightness = typeof saved.nightBrightness === 'number' ? saved.nightBrightness : this.settings.nightBrightness;
      this.blocksMined = saved.blocksMined;
      this.mobsDefeated = saved.mobsDefeated;
      this.dimension = saved.dimension === 'nether' ? 'nether' : 'overworld';
      this.weather = saved.weather === 'rain' || saved.weather === 'storm' ? saved.weather : 'clear';
      this.invState = {
        inventory: { ...saved.inventory },
        toolbarSlots: saved.toolbarSlots.length === 9 ? [...saved.toolbarSlots] : createInitialInventory().toolbarSlots,
        activeSlot: saved.activeSlot,
        equipment: { ...saved.equipment },
        durability: { ...(saved.durability ?? {}) },
        enchants: { ...(saved.enchants ?? {}) },
      };
      this.modifiedBlocks = new Map(Object.entries(saved.modifiedBlocks ?? {}));
      this.furnaces = new Map(Object.entries(saved.furnaces ?? {}));
      this.chests = new Map(Object.entries(saved.chests ?? {}));
      if (weatherParam === 'storm' || weatherParam === 'rain' || weatherParam === 'clear') {
        this.weather = weatherParam;
      }
      if (dimParam === 'nether') {
        this.dimension = 'nether';
        this.updateHandVisual();
        this.updateLeftHandVisual();
        this.loadChunksAround(8, 8, true);
        this.camera.position.set(8.5, GROUND_LEVEL + this.playerHeight, 8.5);
        this.camera.lookAt(8.5, GROUND_LEVEL + 1.4, 14);
        this.playerVel.set(0, 0, 0);
        return;
      }
      this.updateHandVisual();
      this.updateLeftHandVisual();
      this.loadChunksAround(saved.playerX, saved.playerZ, true);
      this.camera.position.set(saved.playerX, saved.playerY, saved.playerZ);
      const lookX = saved.playerX + Math.sin(saved.spawnYaw) * 14;
      const lookZ = saved.playerZ + Math.cos(saved.spawnYaw) * 14;
      this.camera.lookAt(lookX, saved.playerY - 0.3, lookZ);
      this.playerVel.set(0, 0, 0);
      return;
    }
    if (weatherParam === 'storm' || weatherParam === 'rain' || weatherParam === 'clear') {
      this.weather = weatherParam;
    }
    if (dimParam === 'nether') {
      this.dimension = 'nether';
      this.spawnX = 8;
      this.spawnY = GROUND_LEVEL;
      this.spawnZ = 8;
      this.loadChunksAround(8, 8, true);
      this.camera.position.set(8.5, GROUND_LEVEL + this.playerHeight, 8.5);
      this.camera.lookAt(8.5, GROUND_LEVEL + 1.4, 14);
      this.playerVel.set(0, 0, 0);
      return;
    }
    this.chooseSpawnPoint();
    this.loadChunksAround(this.spawnX, this.spawnZ, true);
    this.resetPlayerToSpawn();
  }

  private detectSoftwareGl(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initScene() {
    const startUltra = this.graphicsQuality === 'ultra' && !this.isSoftwareGl;
    this.renderer = new THREE.WebGLRenderer({
      antialias: startUltra,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(startUltra ? Math.min(window.devicePixelRatio, 1.5) : 1);
    this.renderer.setSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.uHighDetail.value = startUltra ? 1.0 : 0.0;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x69aff2);
    this.scene.fog = new THREE.FogExp2(0x82c2ff, 0.0085);

    // Cheap soft-edged low-lying valley/swamp/dawn mist sheet (single draw call)
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 128;
    mistCanvas.height = 128;
    const mctx = mistCanvas.getContext('2d');
    if (mctx) {
      const grad = mctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      grad.addColorStop(0, 'rgba(255,255,255,0.85)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.42)');
      grad.addColorStop(1, 'rgba(255,255,255,0.0)');
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 128, 128);
    }
    const mistAlpha = new THREE.CanvasTexture(mistCanvas);
    this.mistMat = new THREE.MeshBasicMaterial({
      color: 0xdceeff,
      alphaMap: mistAlpha,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: true,
      side: THREE.DoubleSide,
    });
    const mistGeo = new THREE.PlaneGeometry(170, 170);
    mistGeo.rotateX(-Math.PI / 2);
    this.mistPlane = new THREE.Mesh(mistGeo, this.mistMat);
    this.mistPlane.renderOrder = 1;
    this.mistPlane.visible = false;
    this.scene.add(this.mistPlane);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(72, w / h, 0.1, startUltra ? 360 : 260);
    this.camera.rotation.order = 'YXZ';
    this.camera.up.set(0, 1, 0);

    // Procedural Atmospheric Gradient Sky Dome (zenith -> horizon scatter -> warm Mie sun aureole)
    this.sky = new Sky();
    this.sky.scale.setScalar(340);
    this.sky.visible = false;
    this.scene.add(this.sky);

    const skyDomeMat = new THREE.ShaderMaterial({
      uniforms: {
        uSkyZenith: this.uSkyZenith,
        uSkyHorizon: this.uSkyHorizon,
        uSunGlowCol: this.uSunGlowCol,
        uSunDir: this.uSunDir,
        uDayFactor: this.uDayFactor,
        uCaveMix: this.uCaveMix,
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uSkyZenith;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunGlowCol;
        uniform vec3 uSunDir;
        uniform float uDayFactor;
        uniform float uCaveMix;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float up = clamp(dir.y, -0.2, 1.0);
          float zenithBlend = sqrt(max(up, 0.0));
          vec3 skyCol = mix(uSkyHorizon, uSkyZenith, zenithBlend);
          float horizonBand = exp(-abs(up) * 7.5) * (1.0 - uCaveMix);
          skyCol = mix(skyCol, mix(uSkyHorizon, uSunGlowCol, 0.35), horizonBand * 0.45 * (0.4 + 0.6 * uDayFactor));
          float sunAlign = max(dot(dir, normalize(uSunDir)), 0.0);
          float s2 = sunAlign * sunAlign;
          float s4 = s2 * s2;
          float s16 = s4 * s4 * s4 * s4;
          float aureole = s4 * s2 * 0.24 + s16 * s4 * 0.34;
          skyCol += uSunGlowCol * (aureole * (0.25 + 0.75 * uDayFactor) * (1.0 - uCaveMix));
          float lowerShade = smoothstep(-0.02, -0.35, dir.y);
          skyCol = mix(skyCol, uSkyHorizon * 0.68, lowerShade * 0.65);
          gl_FragColor = vec4(skyCol, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyDomeMesh = new THREE.Mesh(new THREE.SphereGeometry(205, 24, 14), skyDomeMat);
    this.skyDomeMesh.renderOrder = -10;
    this.scene.add(this.skyDomeMesh);

    // Balanced sky/ground fill & zero-cost ambient bounce so trees/flowers never go black in shade
    this.ambientLight = new THREE.AmbientLight(0xeef6ff, 0.52);
    this.scene.add(this.ambientLight);
    this.hemiLight = new THREE.HemisphereLight(0xb8dcff, 0x728a58, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe48a, 1.38);
    this.sunLight.castShadow = !this.isSoftwareGl;
    const shadowSize = startUltra ? 1024 : 768;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 8;
    this.sunLight.shadow.camera.far = 190;
    const d = startUltra ? 38 : 26;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0009;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Photorealistic round limb-darkened Solar Disc (256x256 granulation + warm corona)
    const sunCoreCanvas = document.createElement('canvas');
    sunCoreCanvas.width = 256;
    sunCoreCanvas.height = 256;
    const scCtx = sunCoreCanvas.getContext('2d')!;
    const cx = 128;
    const cy = 128;
    const discR = 76;
    // Soft inner chromosphere glow around the razor-crisp circular rim
    const chromoGrad = scCtx.createRadialGradient(cx, cy, discR - 2, cx, cy, 124);
    chromoGrad.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
    chromoGrad.addColorStop(0.28, 'rgba(255, 198, 92, 0.36)');
    chromoGrad.addColorStop(0.65, 'rgba(255, 178, 72, 0.09)');
    chromoGrad.addColorStop(1, 'rgba(255, 165, 58, 0)');
    scCtx.fillStyle = chromoGrad;
    scCtx.fillRect(0, 0, 256, 256);

    // Sharp circular solar photosphere with realistic limb darkening
    scCtx.save();
    scCtx.beginPath();
    scCtx.arc(cx, cy, discR, 0, Math.PI * 2);
    scCtx.clip();
    const photoGrad = scCtx.createRadialGradient(cx - 4, cy - 4, 4, cx, cy, discR);
    photoGrad.addColorStop(0, '#fffff8');
    photoGrad.addColorStop(0.45, '#fff8d6');
    photoGrad.addColorStop(0.76, '#ffe58f');
    photoGrad.addColorStop(0.93, '#ffc857');
    photoGrad.addColorStop(1, '#ffa836');
    scCtx.fillStyle = photoGrad;
    scCtx.fillRect(cx - discR, cy - discR, discR * 2, discR * 2);

    // Subtle organic solar surface granulation & warm plasma mottling
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39996;
      const rr = Math.sqrt((i + 0.5) / 420) * (discR - 3);
      const gx = cx + Math.cos(a) * rr;
      const gy = cy + Math.sin(a) * rr;
      const rad = 2.2 + (i % 5) * 1.1;
      scCtx.fillStyle = i % 3 === 0 ? 'rgba(255,255,245,0.12)' : 'rgba(255,168,48,0.09)';
      scCtx.beginPath();
      scCtx.arc(gx, gy, rad, 0, Math.PI * 2);
      scCtx.fill();
    }
    scCtx.restore();

    const sunCoreTex = new THREE.CanvasTexture(sunCoreCanvas);
    sunCoreTex.colorSpace = THREE.SRGBColorSpace;
    this.sunDiscMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshBasicMaterial({ map: sunCoreTex, transparent: true, fog: false, depthWrite: false, side: THREE.DoubleSide })
    );
    this.scene.add(this.sunDiscMesh);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gCtx = glowCanvas.getContext('2d')!;
    const grad = gCtx.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 245, 200, 0.85)');
    grad.addColorStop(0.24, 'rgba(255, 218, 120, 0.42)');
    grad.addColorStop(0.55, 'rgba(255, 192, 92, 0.14)');
    grad.addColorStop(1, 'rgba(255, 175, 76, 0)');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 256, 256);
    const sunGlowTex = new THREE.CanvasTexture(glowCanvas);
    sunGlowTex.colorSpace = THREE.SRGBColorSpace;
    this.sunGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(116, 116),
      new THREE.MeshBasicMaterial({
        map: sunGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    this.scene.add(this.sunGlowMesh);

    // Bright, crisp full Moon with silver craters & luminous night halo
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 64;
    moonCanvas.height = 64;
    const mCtx = moonCanvas.getContext('2d')!;
    mCtx.clearRect(0, 0, 64, 64);
    mCtx.fillStyle = 'rgba(210, 232, 255, 0.36)';
    mCtx.fillRect(6, 6, 52, 52);
    mCtx.fillStyle = '#f8fbff';
    mCtx.fillRect(14, 14, 36, 36);
    mCtx.fillStyle = '#dce8ff';
    mCtx.fillRect(18, 18, 10, 8);
    mCtx.fillRect(36, 26, 8, 10);
    mCtx.fillRect(24, 36, 12, 8);
    mCtx.fillStyle = '#c1d3f5';
    mCtx.fillRect(20, 20, 4, 4);
    mCtx.fillRect(38, 30, 4, 4);
    mCtx.fillStyle = '#ffffff';
    mCtx.fillRect(28, 16, 14, 6);
    const moonTex = new THREE.CanvasTexture(moonCanvas);
    moonTex.magFilter = THREE.NearestFilter;
    this.moonMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(25, 25),
      new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, side: THREE.DoubleSide })
    );
    this.scene.add(this.moonMesh);

    const moonHaloCanvas = document.createElement('canvas');
    moonHaloCanvas.width = 64;
    moonHaloCanvas.height = 64;
    const mhCtx = moonHaloCanvas.getContext('2d')!;
    const mhGrad = mhCtx.createRadialGradient(32, 32, 6, 32, 32, 32);
    mhGrad.addColorStop(0, 'rgba(226, 240, 255, 0.72)');
    mhGrad.addColorStop(0.42, 'rgba(182, 212, 255, 0.28)');
    mhGrad.addColorStop(1, 'rgba(152, 192, 255, 0)');
    mhCtx.fillStyle = mhGrad;
    mhCtx.fillRect(0, 0, 64, 64);
    this.moonHaloMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(68, 68),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(moonHaloCanvas),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    this.scene.add(this.moonHaloMesh);

    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 195;
      starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 1.5, transparent: true, opacity: 0, fog: false })
    );
    this.scene.add(this.starsPoints);

    // Photorealistic billowing cumulus clouds (2 layered 512x256 sprites gently billboarding from every angle)
    const buildCumulusTex = (seedOffset: number) => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 256;
      const c = cv.getContext('2d')!;
      c.clearRect(0, 0, 512, 256);
      const puffs: [number, number, number, number, number][] = seedOffset === 0
        ? [
            [118, 174, 68, 42, 0.58],
            [178, 152, 86, 62, 0.78],
            [248, 128, 96, 78, 0.92],
            [318, 146, 84, 64, 0.84],
            [382, 172, 68, 44, 0.56],
            [208, 114, 66, 56, 0.88],
            [286, 102, 74, 64, 0.94],
            [348, 122, 58, 48, 0.72],
            [148, 138, 56, 46, 0.68],
          ]
        : [
            [126, 170, 74, 46, 0.54],
            [196, 136, 92, 68, 0.86],
            [268, 148, 98, 66, 0.82],
            [344, 138, 86, 62, 0.78],
            [404, 172, 58, 38, 0.48],
            [236, 106, 72, 58, 0.92],
            [308, 116, 64, 52, 0.84],
            [168, 120, 58, 48, 0.72],
          ];
      // Soft cool-slate shadowed cumulus base (gives real-world flat-bottomed convective volume)
      for (const [px, py, rx, ry, al] of puffs) {
        c.save();
        c.translate(px, py + 18);
        c.scale(1, (ry / rx) * 0.86);
        const bg = c.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
        bg.addColorStop(0, `rgba(196, 212, 232, ${al * 0.84})`);
        bg.addColorStop(0.55, `rgba(210, 224, 240, ${al * 0.44})`);
        bg.addColorStop(1, 'rgba(210, 224, 240, 0)');
        c.fillStyle = bg;
        c.beginPath();
        c.arc(0, 0, rx, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      // Mid-body soft white cloud density
      for (const [px, py, rx, ry, al] of puffs) {
        c.save();
        c.translate(px, py + 2);
        c.scale(1, ry / rx);
        const mg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx * 0.98);
        mg.addColorStop(0, `rgba(248, 250, 255, ${Math.min(0.96, al + 0.08)})`);
        mg.addColorStop(0.52, `rgba(242, 246, 252, ${al * 0.78})`);
        mg.addColorStop(0.82, `rgba(232, 240, 250, ${al * 0.28})`);
        mg.addColorStop(1, 'rgba(232, 240, 250, 0)');
        c.fillStyle = mg;
        c.beginPath();
        c.arc(0, 0, rx * 0.98, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      // Bright sunlit puffy crown crests
      for (const [px, py, rx, ry, al] of puffs) {
        c.save();
        c.translate(px - 4, py - 10);
        c.scale(1, ry / rx);
        const tg = c.createRadialGradient(-rx * 0.14, -rx * 0.18, rx * 0.05, 0, 0, rx * 0.84);
        tg.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, al + 0.14)})`);
        tg.addColorStop(0.45, `rgba(255, 254, 250, ${al * 0.82})`);
        tg.addColorStop(0.8, `rgba(248, 250, 255, ${al * 0.26})`);
        tg.addColorStop(1, 'rgba(248, 250, 255, 0)');
        c.fillStyle = tg;
        c.beginPath();
        c.arc(0, 0, rx * 0.84, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const cloudTexA = buildCumulusTex(0);
    const cloudTexB = buildCumulusTex(1);
    this.cloudGroup = new THREE.Group();
    this.cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: cloudTexA,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
    });
    const cloudMatB = this.cloudMat.clone();
    cloudMatB.map = cloudTexB;
    this.cloudMatB = cloudMatB;

    const cloudGeo = new THREE.PlaneGeometry(78, 39);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(cloudGeo, i % 2 === 0 ? this.cloudMat : cloudMatB);
      const scale = 0.8 + (i % 4) * 0.28;
      m.scale.set(scale, scale * (0.86 + (i % 3) * 0.14), 1);
      const angle = (i / 14) * Math.PI * 2 + (i % 3) * 0.18;
      const dist = i % 3 === 0 ? 118 : 148 + (i % 2) * 18;
      const heightOff = i % 3 === 0 ? 58 + (i % 2) * 14 : 34 + (i % 4) * 9;
      m.userData = { angle, dist, heightOff, speed: 0.008 + (i % 3) * 0.003 };
      m.position.set(
        Math.cos(angle) * dist,
        142 + heightOff,
        Math.sin(angle) * dist
      );
      m.matrixAutoUpdate = true;
      this.cloudGroup.add(m);
    }
    this.scene.add(this.cloudGroup);

    // Dappled daytime sun shafts filtering gently through nearby tree leaves
    const shaftCanvas = document.createElement('canvas');
    shaftCanvas.width = 64;
    shaftCanvas.height = 128;
    const shCtx = shaftCanvas.getContext('2d')!;
    const shGrad = shCtx.createLinearGradient(0, 0, 0, 128);
    shGrad.addColorStop(0, 'rgba(255, 245, 195, 0)');
    shGrad.addColorStop(0.25, 'rgba(255, 242, 185, 0.24)');
    shGrad.addColorStop(0.75, 'rgba(255, 236, 170, 0.14)');
    shGrad.addColorStop(1, 'rgba(255, 230, 155, 0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(10, 0, 44, 128);
    const shaftTex = new THREE.CanvasTexture(shaftCanvas);
    this.sunShaftGroup = new THREE.Group();
    const shaftGeo = new THREE.PlaneGeometry(3.2, 14);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(shaftGeo, mat);
      beam.position.set((i - 2.5) * 4.8, 3.2 + (i % 2) * 1.4, ((i * 5) % 7) - 3.5);
      beam.rotation.z = 0.28;
      beam.rotation.y = (i * 0.65) % Math.PI;
      this.sunShaftMats.push(mat);
      this.sunShaftGroup.add(beam);
    }
    this.sunShaftGroup.visible = false;
    this.scene.add(this.sunShaftGroup);

    // Procedural 1024x1024 crisp 16x16-style Minecraft atlas & PBR materials
    const maxAniso = startUltra ? Math.min(4, this.renderer.capabilities.getMaxAnisotropy()) : 1;
    const atlas = createProceduralAtlas(maxAniso);
    this.atlasBumpTexture = atlas.bumpTexture;
    this.atlasDataURL = atlas.atlasDataURL;
    this.crackTextures = atlas.crackTextures;
    this.callbacks.onAtlasReady(this.atlasDataURL);

    // Shader-enhanced Terrain Material (fast Lambert lighting + crisp micro-relief + underwater caustics + warm sun bounce)
    this.opaqueMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: atlas.colorTexture,
      vertexColors: true,
    });
    this.opaqueMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.uniforms.uSunDir = this.uSunDir;
      shader.uniforms.uDayFactor = this.uDayFactor;
      shader.uniforms.uSunGlowCol = this.uSunGlowCol;
      shader.uniforms.uHighDetail = this.uHighDetail;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vWorldPos;
           varying vec3 vWorldNorm;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vWorldNorm = normalize((modelMatrix * vec4(objectNormal, 0.0)).xyz);`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           uniform vec3 uSunDir;
           uniform float uDayFactor;
           uniform vec3 uSunGlowCol;
           uniform float uHighDetail;
           varying vec3 vWorldPos;
           varying vec3 vWorldNorm;`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
           if (uHighDetail > 0.5) {
             vec3 fp = fract(vWorldPos * 16.0);
             float bevel = min(min(fp.x, 1.0 - fp.x), min(min(fp.y, 1.0 - fp.y), min(fp.z, 1.0 - fp.z)));
             diffuseColor.rgb *= 0.965 + smoothstep(0.0, 0.16, bevel) * 0.055;
           }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           if (uDayFactor > 0.08 && vWorldPos.y < ${WATER_LEVEL.toFixed(1)} + 0.05 && vWorldNorm.y > -0.2) {
             float wA = sin(vWorldPos.x * 1.85 + uTime * 2.15 + sin(vWorldPos.z * 1.35 - uTime * 1.4));
             float wB = cos(vWorldPos.z * 1.95 - uTime * 1.85 + cos(vWorldPos.x * 1.25 + uTime * 1.2));
             float c0 = max(0.0, (wA * wB) * 0.5 + 0.5);
             float caustic = c0 * c0 * c0;
             float depthAtten = smoothstep(${WATER_LEVEL.toFixed(1)} - 14.0, ${WATER_LEVEL.toFixed(1)}, vWorldPos.y);
             totalEmissiveRadiance += vec3(0.18, 0.58, 0.72) * (caustic * 0.34 * depthAtten * (0.35 + 0.65 * uDayFactor));
           }
           float sunRim = max(dot(vWorldNorm, normalize(uSunDir)), 0.0);
           totalEmissiveRadiance += diffuseColor.rgb * uSunGlowCol * (sunRim * 0.065 * uDayFactor);`
        );
    };

    // Foliage, Blossoms & Crops with vertex wind sway + sunlit translucent subsurface scattering
    this.cutoutMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: atlas.colorTexture,
      vertexColors: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    this.cutoutMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.uniforms.uSunDir = this.uSunDir;
      shader.uniforms.uDayFactor = this.uDayFactor;
      shader.uniforms.uSunGlowCol = this.uSunGlowCol;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           attribute float aSway;
           uniform float uTime;
           uniform vec3 uSunDir;
           varying float vFoliageGlow;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           if (aSway > 0.001) {
             float freq = aSway > 0.16 ? 1.5 : 2.1;
             float wave = sin(uTime * freq + position.x * 0.72 + position.z * 0.62 + position.y * 0.45) * aSway;
             float waveZ = cos(uTime * (freq * 0.78) + position.z * 0.8 - position.x * 0.4 + position.y * 0.35) * aSway * 0.72;
             transformed.x += wave;
             transformed.z += waveZ;
           }
           vec3 wPosCut = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vec3 viewToSunDir = normalize(cameraPosition - wPosCut);
           float blDot = max(dot(-viewToSunDir, normalize(uSunDir)), 0.0);
           float backlit = blDot * blDot * blDot;
           vFoliageGlow = backlit * (0.28 + step(0.001, aSway) * 0.72);`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uDayFactor;
           uniform vec3 uSunGlowCol;
           varying float vFoliageGlow;`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           totalEmissiveRadiance += diffuseColor.rgb * uSunGlowCol * (vFoliageGlow * 0.32 * uDayFactor);`
        );
    };

    // Sparkling Fresnel + Sun-Glint Shader Water (MeshPhongMaterial + animated wave normal sparkles)
    this.waterMat = new THREE.MeshPhongMaterial({
      color: 0xdff8ff,
      map: atlas.colorTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      shininess: 140,
      specular: 0xfff3d1,
      emissive: new THREE.Color(0x0b6482),
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.uniforms.uSunDir = this.uSunDir;
      shader.uniforms.uDayFactor = this.uDayFactor;
      shader.uniforms.uSkyHorizon = this.uSkyHorizon;
      shader.uniforms.uSunGlowCol = this.uSunGlowCol;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           varying vec3 vWaterWorldPos;
           varying float vWaterTopFace;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vWaterTopFace = normal.y > 0.5 ? 1.0 : 0.0;
           // Only wave top-facing water surfaces so vertical faces touching blocks never z-fight or shimmer
           if (normal.y > 0.5) {
             float w1 = sin(uTime * 2.2 + position.x * 0.85 + position.z * 0.55) * 0.032;
             float w2 = cos(uTime * 1.7 - position.x * 0.5 + position.z * 0.95) * 0.024;
             float w3 = sin(uTime * 3.4 + position.x * 1.8 - position.z * 1.5) * 0.011;
             transformed.y += w1 + w2 + w3;
           }
           vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           uniform vec3 uSunDir;
           uniform float uDayFactor;
           uniform vec3 uSkyHorizon;
           uniform vec3 uSunGlowCol;
           varying vec3 vWaterWorldPos;
           varying float vWaterTopFace;`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           if (vWaterTopFace > 0.5) {
             vec3 viewVecW = normalize(cameraPosition - vWaterWorldPos);
             vec3 rippleN = normalize(vec3(
               sin(vWaterWorldPos.x * 2.4 + uTime * 2.6 + vWaterWorldPos.z * 0.9) * 0.08,
               1.0,
               cos(vWaterWorldPos.z * 2.6 - uTime * 2.2 - vWaterWorldPos.x * 0.8) * 0.08
             ));
             float omv = 1.0 - max(dot(viewVecW, rippleN), 0.0);
             float fresnel = omv * omv * omv;
             diffuseColor.rgb = mix(diffuseColor.rgb, uSkyHorizon, fresnel * 0.44);
             diffuseColor.a = clamp(0.62 + fresnel * 0.28, 0.56, 0.88);
             vec3 halfVecW = normalize(normalize(uSunDir) + viewVecW);
             float gd = max(dot(rippleN, halfVecW), 0.0);
             float g2 = gd * gd;
             float g4 = g2 * g2;
             float g8 = g4 * g4;
             float g32 = g8 * g8 * g8 * g8;
             totalEmissiveRadiance += uSunGlowCol * (g32 * g8 * 0.95 * uDayFactor);
           }`
        );
    };

    // Glowing molten Lava material with gentle surface boil wave
    this.lavaMat = new THREE.MeshStandardMaterial({
      map: atlas.colorTexture,
      vertexColors: true,
      roughness: 0.45,
      metalness: 0.0,
      emissive: new THREE.Color(0xff4a00),
      emissiveIntensity: 0.9,
      side: THREE.DoubleSide,
    });
    this.lavaMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           transformed.y += sin(uTime * 1.6 + position.x * 1.1 + position.z * 0.9) * 0.025;`
        );
    };

    // Single pooled InstancedMesh for all falling oak/birch/autumn/sakura leaves & snowflakes (1 draw call total!)
    this.leafGeo = new THREE.PlaneGeometry(0.18, 0.14);
    const leafPoolMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    this.leafInstanceMesh = new THREE.InstancedMesh(this.leafGeo, leafPoolMat, MAX_LEAF_DROPS);
    this.leafInstanceMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.leafInstanceMesh.frustumCulled = false;
    _mat4.makeScale(0, 0, 0);
    for (let i = 0; i < MAX_LEAF_DROPS; i++) {
      this.leafInstanceMesh.setMatrixAt(i, _mat4);
      this.leafInstanceMesh.setColorAt(i, _color.setRGB(1, 1, 1));
    }
    this.scene.add(this.leafInstanceMesh);

    // Authentic crisp dark Minecraft target block selection outline
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006));
    this.highlightMesh = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x0b0e0c, transparent: true, opacity: 0.72 })
    );
    this.highlightMesh.visible = false;
    this.scene.add(this.highlightMesh);

    // Progressive 10-stage Minecraft crack/destroy overlay cube
    this.crackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.008, 1.008, 1.008),
      new THREE.MeshBasicMaterial({
        map: this.crackTextures[0],
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    this.crackMesh.visible = false;
    this.scene.add(this.crackMesh);

    // Shared soft radial contact shadow disc for dropped items
    this.dropShadowGeo = new THREE.CircleGeometry(0.18, 12);
    this.dropShadowGeo.rotateX(-Math.PI / 2);
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 32;
    shCanvas.height = 32;
    const sCtx = shCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(16, 16, 2, 16, 16, 16);
    sGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
    sGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 32, 32);
    this.dropShadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shCanvas),
      transparent: true,
      depthWrite: false,
    });

    // Handheld dynamic torch/lantern glow (works on all GPUs so dark caves stay playable)
    this.handTorchLight = new THREE.PointLight(0xffbe6b, 0, 14, 1.4);
    this.scene.add(this.handTorchLight);

    // Pooled warm dynamic Torchlights (2 lights = 2x faster PBR shading on low-end GPUs)
    if (!this.isSoftwareGl) {
      for (let i = 0; i < 2; i++) {
        const pl = new THREE.PointLight(0xffb55c, 0, 12, 1.7);
        this.scene.add(pl);
        this.torchLights.push(pl);
      }
    }

    // First-person held item viewmodel group (right hand) + off-hand shield group (left hand!)
    this.handGroup = new THREE.Group();
    this.camera.add(this.handGroup);
    this.leftHandGroup = new THREE.Group();
    this.camera.add(this.leftHandGroup);

    // Crisp 3D melee crescent slash arc attached cleanly to the camera
    const slashGeo = new THREE.RingGeometry(0.42, 0.72, 16, 1, -0.95, 1.9);
    const slashMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });
    this.slashMesh = new THREE.Mesh(slashGeo, slashMat);
    this.slashMesh.position.set(0.06, -0.06, -0.92);
    this.slashMesh.rotation.set(0.18, 0.1, -0.65);
    this.slashMesh.visible = false;
    this.camera.add(this.slashMesh);
    this.scene.add(this.camera);

    // Pooled rain / storm / sandstorm weather streaks
    const rainCount = this.isSoftwareGl ? 70 : 140;
    this.rainMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    this.rainMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.65, 0.025), this.rainMat, rainCount);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    for (let i = 0; i < rainCount; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 26,
        y: (Math.random() - 0.2) * 14,
        z: (Math.random() - 0.5) * 26,
        speed: 14 + Math.random() * 6,
      });
    }
    this.scene.add(this.rainMesh);

    // Lightweight pooled 4-point twinkling star sparkles for Amethyst Clusters & Diamond Ore
    {
      const starCanvas = document.createElement('canvas');
      starCanvas.width = 32;
      starCanvas.height = 32;
      const sctx = starCanvas.getContext('2d')!;
      const grad = sctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.25, 'rgba(240,210,255,0.92)');
      grad.addColorStop(1, 'rgba(200,140,255,0)');
      sctx.fillStyle = grad;
      sctx.beginPath();
      sctx.moveTo(16, 0);
      sctx.quadraticCurveTo(18, 14, 32, 16);
      sctx.quadraticCurveTo(18, 18, 16, 32);
      sctx.quadraticCurveTo(14, 18, 0, 16);
      sctx.quadraticCurveTo(14, 14, 16, 0);
      sctx.closePath();
      sctx.fill();
      const starTex = new THREE.CanvasTexture(starCanvas);
      const maxStars = 42;
      this.crystalSparklePos = new Float32Array(maxStars * 3);
      this.crystalSparkleCol = new Float32Array(maxStars * 3);
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(this.crystalSparklePos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(this.crystalSparkleCol, 3));
      starGeo.setDrawRange(0, 0);
      const starMat = new THREE.PointsMaterial({
        size: 0.42,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.crystalSparklePoints = new THREE.Points(starGeo, starMat);
      this.crystalSparklePoints.frustumCulled = false;
      this.scene.add(this.crystalSparklePoints);
    }

    // 3rd-person handsome balanced character rig
    this.playerRig = createPlayerRig();
    this.playerRig.root.visible = false;
    this.scene.add(this.playerRig.root);
    this.initFarWireframeAndBirds();
    this.updateHandVisual();
    this.updateLeftHandVisual();

    // Pooled InstancedMesh particle ring buffer (fast Lambert shading)
    const pGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const pMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        scale: 0,
        r: 1,
        g: 1,
        b: 1,
        gravity: 14,
      });
      _mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setRGB(1, 1, 1));
    }
    this.scene.add(this.particleMesh);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);
    document.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('pagehide', this.onPageSave);
    window.addEventListener('beforeunload', this.onPageSave);
  }

  private onPageSave = () => {
    this.saveNow();
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onResize = () => {
    if (this.isDisposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onWindowBlur = () => {
    this.keysHeld.clear();
    this.isMiningHeld = false;
    this.isBlocking = false;
    this.isFallbackDragging = false;
    this.resetMining();
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.keysHeld.clear();
      this.isMiningHeld = false;
      this.isBlocking = false;
      this.isFallbackDragging = false;
      this.resetMining();
    }
  };

  private onPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (this.isPointerLocked) {
      this.isFallbackDragging = false;
    }
  };

  private onPointerLockError = () => {
    this.pointerLockSupported = false;
    this.isPointerLocked = false;
  };

  private tryRequestPointerLock() {
    if (!this.pointerLockSupported || this.isDisposed) return;
    const el = this.renderer.domElement;
    if (!el || typeof el.requestPointerLock !== 'function') {
      this.pointerLockSupported = false;
      return;
    }
    try {
      const maybePromise = el.requestPointerLock() as unknown as Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          this.pointerLockSupported = false;
          this.isPointerLocked = false;
        });
      }
    } catch {
      this.pointerLockSupported = false;
      this.isPointerLocked = false;
    }
  }

  private safeExitPointerLock() {
    try {
      if (document.pointerLockElement && typeof document.exitPointerLock === 'function') {
        document.exitPointerLock();
      }
    } catch {
      // Ignore in restricted iframe contexts
    }
  }

  private onMouseMove = (e: MouseEvent) => {
    if (this.gameState !== 'playing') return;
    let dx = 0;
    let dy = 0;
    if (this.isPointerLocked) {
      dx = e.movementX;
      dy = e.movementY;
    } else if (this.isFallbackDragging && (e.buttons & 1 || e.buttons & 2)) {
      dx = e.clientX - this.lastDragX;
      dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
    } else {
      return;
    }
    _euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
    const sens = 0.0022 * this.settings.mouseSensitivity;
    _euler.y -= dx * sens;
    _euler.x -= dy * sens;
    _euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, _euler.x));
    _euler.z = 0;
    this.camera.quaternion.setFromEuler(_euler);
  };

  private onWheel = (e: WheelEvent) => {
    if (this.gameState !== 'playing') return;
    const dir = e.deltaY > 0 ? 1 : -1;
    this.setActiveSlot((this.invState.activeSlot + dir + 9) % 9);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if ((tag === 'INPUT' || tag === 'TEXTAREA') && e.code !== 'Escape') {
      return;
    }

    if (this.gameState === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.startGame();
      }
      return;
    }

    const kb = this.settings.keybinds;
    if (e.code === 'Escape' || e.code === kb.pause) {
      e.preventDefault();
      if (this.gameState === 'playing') this.setState('paused');
      else if (
        this.gameState === 'paused' ||
        this.gameState === 'crafting' ||
        this.gameState === 'furnace' ||
        this.gameState === 'chest' ||
        this.gameState === 'trading' ||
        this.gameState === 'enchanting' ||
        this.gameState === 'sign'
      ) {
        this.editingSignKey = null;
        this.resumeGame();
      }
      return;
    }

    if (e.code === kb.crafting) {
      e.preventDefault();
      if (this.gameState === 'playing') this.setState('crafting');
      else if (this.gameState === 'crafting' || this.gameState === 'chest' || this.gameState === 'enchanting') this.resumeGame();
      return;
    }

    if (e.code === kb.fly) {
      e.preventDefault();
      if (this.gameState === 'playing' && !e.repeat && this.gameMode === 'creative') {
        this.isFlying = !this.isFlying;
        this.playerVel.y = 0;
        this.emitHUD();
      }
      return;
    }

    if (e.code === kb.furnace) {
      e.preventDefault();
      if (this.gameState === 'playing') this.openFurnace();
      else if (this.gameState === 'furnace') this.resumeGame();
      return;
    }

    if (e.code === kb.mute) {
      this.toggleMute();
      return;
    }

    if (e.code === kb.graphics) {
      this.toggleGraphicsQuality();
      return;
    }

    if (e.code === kb.camera) {
      this.cycleCameraMode();
      return;
    }

    if (this.gameState !== 'playing') return;

    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && this.ridingVehicleId !== null) {
      this.dismountVehicle();
      return;
    }

    const wasHeld = this.keysHeld.has(e.code);
    this.keysHeld.add(e.code);
    if (e.code === 'Space') {
      e.preventDefault();
      if (!wasHeld && this.gameMode === 'creative') {
        const now = performance.now();
        if (now - this.lastSpaceTapTime < 320) {
          this.isFlying = !this.isFlying;
          this.playerVel.y = 0;
          this.lastSpaceTapTime = 0;
          this.emitHUD();
        } else {
          this.lastSpaceTapTime = now;
        }
      }
      this.jumpBuffer = 0.12;
    }
    if (e.key >= '1' && e.key <= '9') {
      this.setActiveSlot(parseInt(e.key, 10) - 1);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysHeld.delete(e.code);
    if (e.code === 'Space' && this.playerVel.y > 0 && !this.isPlayerInWater() && !this.isFlying) {
      this.playerVel.y *= 0.48;
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    this.isFallbackDragging = false;
    if (e.button === 0) {
      this.isMiningHeld = false;
      this.resetMining();
    } else if (e.button === 2 && this.isBlocking) {
      this.isBlocking = false;
      this.emitHUD();
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.gameState !== 'playing') return;
    if (!this.isPointerLocked) {
      this.isFallbackDragging = true;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.tryRequestPointerLock();
    }
    if (e.button === 0) {
      this.isMiningHeld = true;
      this.handleWorldInteraction(0);
    } else if (e.button === 1) {
      e.preventDefault();
      this.handlePickBlock();
    } else {
      this.handleWorldInteraction(e.button);
    }
  };

  public startGame(requestLock = true) {
    this.keysHeld.clear();
    if (this.gameState === 'gameover') {
      this.resetRun();
    }
    this.setState('playing');
    if (requestLock) {
      this.tryRequestPointerLock();
    }
  }

  public resumeGame() {
    this.keysHeld.clear();
    this.setState('playing');
    this.tryRequestPointerLock();
  }

  public restartGame() {
    this.keysHeld.clear();
    this.resetRun();
    this.setState('playing');
    this.tryRequestPointerLock();
  }

  public returnToTitle() {
    this.keysHeld.clear();
    this.resetRun();
    this.setState('title');
  }

  public setState(next: GameState) {
    const prev = this.gameState;
    this.gameState = next;
    document.body.dataset.state = next;
    if (next !== 'playing') {
      this.isFallbackDragging = false;
      this.isMiningHeld = false;
      this.mobileMineHeld = false;
      this.isBlocking = false;
      this.safeExitPointerLock();
      if (prev === 'playing' || prev === 'chest' || prev === 'furnace' || prev === 'crafting' || prev === 'enchanting') {
        this.saveNow();
      }
    }
    if (next !== 'chest') {
      this.openChestKey = null;
    }
    this.callbacks.onStateChange(next);
    this.emitHUD();
  }

  private dimKey(k: string): string {
    return this.dimension === 'nether' ? `n:${k}` : k;
  }

  public saveNow() {
    if (this.gameState === 'title' || this.gameState === 'gameover') return;
    const modObj: Record<string, number> = {};
    this.modifiedBlocks.forEach((v, k) => {
      modObj[k] = v;
    });
    const furnaceObj: Record<string, FurnaceSnapshot> = {};
    this.furnaces.forEach((v, k) => {
      furnaceObj[k] = v;
    });
    const chestObj: Record<string, Record<string, number>> = {};
    this.chests.forEach((v, k) => {
      chestObj[k] = v;
    });
    const facingObj: Record<string, number> = {};
    this.blockFacing.forEach((v, k) => {
      facingObj[k] = v;
    });
    const signObj: Record<string, string> = {};
    this.signs.forEach((v, k) => {
      signObj[k] = v;
    });
    const payload: SavedWorldData = {
      version: 1,
      savedAt: Date.now(),
      spawnX: this.spawnX,
      spawnY: this.spawnY,
      spawnZ: this.spawnZ,
      spawnYaw: this.spawnYaw,
      playerX: this.camera.position.x,
      playerY: this.camera.position.y,
      playerZ: this.camera.position.z,
      hp: this.hp,
      food: this.food,
      timeOfDay: this.timeOfDay,
      blocksMined: this.blocksMined,
      mobsDefeated: this.mobsDefeated,
      inventory: { ...this.invState.inventory },
      toolbarSlots: [...this.invState.toolbarSlots],
      activeSlot: this.invState.activeSlot,
      equipment: { ...this.invState.equipment },
      durability: { ...this.invState.durability },
      modifiedBlocks: modObj,
      furnaces: furnaceObj,
      chests: chestObj,
      nightBrightness: this.nightBrightness,
      dimension: this.dimension,
      enchants: { ...(this.invState.enchants ?? {}) },
      oxygen: this.oxygen,
      weather: this.weather,
      worldId: this.worldId,
      worldName: this.worldName,
      seed: this.worldSeed,
      mode: this.gameMode,
      waypoints: this.waypoints,
      xp: this.xp,
      level: this.level,
      signs: signObj,
      blockFacing: facingObj,
    };
    saveGameToStorage(payload);
  }

  public getWorldSlots(): WorldSlotMeta[] {
    return listWorldSlots();
  }

  public createAndStartWorld(name: string, seed: number, mode: GameMode) {
    const id = `slot_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    this.worldId = id;
    this.worldName = name.trim().slice(0, 28) || 'Thế Giới Mới';
    this.worldSeed = seed;
    this.gameMode = mode;
    this.isFlying = false;
    this.waypoints = [];
    setWorldSeed(seed);
    setActiveWorldId(id);
    this.clearLoadedWorldState();
    this.resetRun();
    this.setState('playing');
    this.saveNow();
    this.tryRequestPointerLock();
  }

  public loadWorldSlot(worldId: string) {
    const saved = loadSavedGame(worldId);
    if (!saved) {
      this.createAndStartWorld('Thế Giới Mới', 20261229, 'survival');
      return;
    }
    this.worldId = saved.worldId || worldId;
    this.worldName = saved.worldName || 'Thế Giới Chính';
    this.worldSeed = saved.seed ?? 20261229;
    this.gameMode = saved.mode === 'creative' ? 'creative' : 'survival';
    this.isFlying = false;
    this.waypoints = Array.isArray(saved.waypoints) ? [...saved.waypoints] : [];
    setWorldSeed(this.worldSeed);
    setActiveWorldId(this.worldId);
    this.clearLoadedWorldState();
    this.spawnX = saved.spawnX;
    this.spawnY = saved.spawnY;
    this.spawnZ = saved.spawnZ;
    this.spawnYaw = saved.spawnYaw;
    this.hp = saved.hp;
    this.food = saved.food;
    this.oxygen = typeof saved.oxygen === 'number' ? saved.oxygen : 10;
    this.timeOfDay = saved.timeOfDay;
    this.blocksMined = saved.blocksMined;
    this.mobsDefeated = saved.mobsDefeated;
    this.dimension = saved.dimension === 'nether' ? 'nether' : 'overworld';
    this.weather = saved.weather === 'rain' || saved.weather === 'storm' ? saved.weather : 'clear';
    this.invState = {
      inventory: { ...saved.inventory },
      toolbarSlots: saved.toolbarSlots.length === 9 ? [...saved.toolbarSlots] : createInitialInventory().toolbarSlots,
      activeSlot: saved.activeSlot,
      equipment: { ...saved.equipment },
      durability: { ...(saved.durability ?? {}) },
      enchants: { ...(saved.enchants ?? {}) },
    };
    this.modifiedBlocks = new Map(Object.entries(saved.modifiedBlocks ?? {}));
    this.furnaces = new Map(Object.entries(saved.furnaces ?? {}));
    this.chests = new Map(Object.entries(saved.chests ?? {}));
    this.xp = saved.xp ?? 0;
    this.level = saved.level ?? 1;
    this.signs = new Map(Object.entries(saved.signs ?? {}));
    this.blockFacing = new Map(Object.entries(saved.blockFacing ?? {}));
    this.updateHandVisual();
    this.updateLeftHandVisual();
    this.loadChunksAround(saved.playerX, saved.playerZ, true);
    this.camera.position.set(saved.playerX, saved.playerY, saved.playerZ);
    const lookX = saved.playerX + Math.sin(saved.spawnYaw) * 14;
    const lookZ = saved.playerZ + Math.cos(saved.spawnYaw) * 14;
    this.camera.lookAt(lookX, saved.playerY - 0.3, lookZ);
    this.playerVel.set(0, 0, 0);
    this.setState('playing');
    this.tryRequestPointerLock();
  }

  public deleteWorld(worldId: string): WorldSlotMeta[] {
    return deleteWorldSlot(worldId);
  }

  private clearLoadedWorldState() {
    this.modifiedBlocks.clear();
    this.chests.clear();
    this.furnaces.clear();
    this.signs.clear();
    this.blockFacing.clear();
    this.editingSignKey = null;
    this.xp = 0;
    this.level = 1;
    this.peakAirY = null;
    this.ridingVehicleId = null;
    for (const pt of this.primedTnts) {
      this.scene.remove(pt.mesh);
      pt.mesh.geometry.dispose();
      (pt.mesh.material as THREE.Material).dispose();
    }
    this.primedTnts.length = 0;
    for (const th of this.throwables) {
      this.scene.remove(th.mesh);
      th.mesh.geometry.dispose();
      (th.mesh.material as THREE.Material).dispose();
    }
    this.throwables.length = 0;
    for (const sw of this.shockwaves) {
      this.scene.remove(sw.mesh);
      sw.mesh.geometry.dispose();
      (sw.mesh.material as THREE.Material).dispose();
    }
    this.shockwaves.length = 0;
    for (const v of this.vehicles) {
      this.scene.remove(v.group);
    }
    this.vehicles.length = 0;
    this.torchPositions = [];
    this.openChestKey = null;
    this.openFurnaceKey = null;
    this.dimension = 'overworld';
    this.overworldReturnPos = null;
    this.weather = 'clear';
    this.lightningFlash = 0;
    this.portalTimer = 0;
    this.portalCooldown = 0;
    for (const chunk of this.chunks.values()) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.children.forEach((c) => {
        if (c instanceof THREE.Mesh) c.geometry.dispose();
      });
    }
    this.chunks.clear();
    this.chunkBuildQueue.length = 0;
    this.chunkGenQueue.length = 0;
    this.dirtyChunks.clear();
    for (const m of this.entities) {
      this.scene.remove(m.group);
    }
    this.entities.length = 0;
  }

  public startNewRandomWorld() {
    const id = `slot_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    this.worldId = id;
    this.worldName = 'Thế Giới Mới';
    this.worldSeed = Math.floor(Math.random() * 99999999) + 1;
    setWorldSeed(this.worldSeed);
    setActiveWorldId(id);
    this.gameMode = 'survival';
    this.waypoints = [];
    this.isFlying = false;
    this.clearLoadedWorldState();
    this.resetRun();
    this.setState('playing');
    this.saveNow();
    this.tryRequestPointerLock();
  }

  public clearAllSavedWorlds() {
    clearAllWorldSlots();
    this.worldId = DEFAULT_WORLD_ID;
    this.worldName = 'Thế Giới Chính';
    this.worldSeed = Math.floor(Math.random() * 99999999) + 1;
    setWorldSeed(this.worldSeed);
    setActiveWorldId(this.worldId);
    this.gameMode = 'survival';
    this.waypoints = [];
    this.isFlying = false;
    this.clearLoadedWorldState();
    this.resetRun();
    this.emitHUD();
  }

  public openChest(key: string) {
    const scoped = key.startsWith('n:') ? key : this.dimKey(key);
    if (!this.chests.has(scoped)) {
      this.chests.set(scoped, {});
    }
    this.openChestKey = scoped;
    soundEngine.playChest();
    this.setState('chest');
  }

  public closeChest() {
    this.setState('playing');
  }

  public depositToChest(itemId: ItemId, count = 1) {
    if (!this.openChestKey) return;
    const avail = this.invState.inventory[String(itemId)] ?? 0;
    const take = Math.min(avail, Math.max(1, count));
    if (take <= 0) return;
    const consumed = consumeItemFromInventory(this.invState, itemId, take);
    if (!consumed) return;
    this.invState = consumed;
    const bag = { ...(this.chests.get(this.openChestKey) ?? {}) };
    const k = String(itemId);
    bag[k] = (bag[k] ?? 0) + take;
    this.chests.set(this.openChestKey, bag);
    soundEngine.playPlace();
    this.updateHandVisual();
    this.saveNow();
    this.emitHUD();
  }

  public withdrawFromChest(itemId: ItemId, count = 1) {
    if (!this.openChestKey) return;
    const bag = { ...(this.chests.get(this.openChestKey) ?? {}) };
    const k = String(itemId);
    const avail = bag[k] ?? 0;
    const take = Math.min(avail, Math.max(1, count));
    if (take <= 0) return;
    if (avail - take <= 0) delete bag[k];
    else bag[k] = avail - take;
    this.chests.set(this.openChestKey, bag);
    this.invState = addItemToInventory(this.invState, itemId, take);
    soundEngine.playPickup();
    this.updateHandVisual();
    this.saveNow();
    this.emitHUD();
  }

  public depositAllChest() {
    if (!this.openChestKey) return;
    const curChest = this.chests.get(this.openChestKey) ?? {};
    const { nextState, nextChest, movedCount } = depositAllItemsToChest(this.invState, curChest);
    if (movedCount <= 0) return;
    this.invState = nextState;
    this.chests.set(this.openChestKey, nextChest);
    soundEngine.playPlace();
    this.updateHandVisual();
    this.saveNow();
    this.emitHUD();
  }

  public withdrawAllChest() {
    if (!this.openChestKey) return;
    const curChest = this.chests.get(this.openChestKey) ?? {};
    const { nextState, nextChest, movedCount } = withdrawAllItemsFromChest(this.invState, curChest);
    if (movedCount <= 0) return;
    this.invState = nextState;
    this.chests.set(this.openChestKey, nextChest);
    soundEngine.playPickup();
    this.updateHandVisual();
    this.saveNow();
    this.emitHUD();
  }

  public enchantItem(itemId: ItemId, enchantId: EnchantId) {
    const next = enchantInventoryItem(this.invState, itemId, enchantId);
    if (!next) return;
    this.invState = next;
    soundEngine.playEnchant();
    this.updateHandVisual();
    this.updateLeftHandVisual();
    this.saveNow();
    this.emitHUD();
  }

  public closeEnchanting() {
    this.setState('playing');
    this.tryRequestPointerLock();
  }

  public switchDimension(target: DimensionType) {
    if (this.dimension === target) return;
    this.portalTimer = 0;
    this.portalCooldown = 3.0;
    soundEngine.playPortal();
    if (target === 'nether') {
      this.overworldReturnPos = {
        x: this.camera.position.x,
        y: this.camera.position.y,
        z: this.camera.position.z,
      };
    }

    for (const chunk of this.chunks.values()) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.children.forEach((c) => {
        if (c instanceof THREE.Mesh) c.geometry.dispose();
      });
    }
    this.chunks.clear();
    this.dirtyChunks.clear();
    this.chunkBuildQueue.length = 0;
    this.chunkGenQueue.length = 0;
    this.torchPositions = [];
    this.lastChunkX = Number.NaN;
    this.lastChunkZ = Number.NaN;

    for (const m of this.entities) {
      this.scene.remove(m.group);
    }
    this.entities = [];
    for (const d of this.droppedItems) {
      this.scene.remove(d.obj);
      this.scene.remove(d.shadow);
      disposeItemObject(d.obj);
    }
    this.droppedItems = [];

    this.dimension = target;
    this.fogInitialized = false;
    this.inWaterUnder = false;
    this.oxygen = this.maxOxygen;

    if (target === 'nether') {
      this.loadChunksAround(8, 8, true);
      this.camera.position.set(8.5, GROUND_LEVEL + this.playerHeight, 8.5);
      this.camera.lookAt(8.5, GROUND_LEVEL + 1.4, 14);
    } else {
      const ret = this.overworldReturnPos ?? {
        x: this.spawnX + 0.5,
        y: this.spawnY + 1 + this.playerHeight,
        z: this.spawnZ + 0.5,
      };
      this.loadChunksAround(ret.x, ret.z, true);
      this.camera.position.set(ret.x, ret.y + 0.25, ret.z - 2.2);
    }
    this.playerVel.set(0, 0, 0);
    this.saveNow();
    this.emitHUD();
  }

  public setMobileMove(dx: number, dy: number) {
    this.mobileMoveX = Math.max(-1, Math.min(1, dx));
    this.mobileMoveY = Math.max(-1, Math.min(1, dy));
  }

  public addLookDelta(dx: number, dy: number) {
    if (this.gameState !== 'playing') return;
    _euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
    _euler.y -= dx * 0.0052;
    _euler.x -= dy * 0.0052;
    _euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, _euler.x));
    _euler.z = 0;
    this.camera.quaternion.setFromEuler(_euler);
  }

  public setMobileJump(held: boolean) {
    this.mobileJumpHeld = held;
    if (held && this.gameState === 'playing') {
      this.jumpBuffer = 0.14;
    }
  }

  public setMobileMine(held: boolean) {
    this.mobileMineHeld = held;
    if (held && this.gameState === 'playing') {
      this.handleWorldInteraction(0);
    } else if (!held) {
      this.touchAimNdc = null;
      this.resetMining();
    }
  }

  public triggerMobileUse() {
    if (this.gameState === 'playing') {
      this.handleWorldInteraction(2);
    }
  }

  private getScreenRayDir(clientX?: number, clientY?: number, out: THREE.Vector3 = _rayDir): THREE.Vector3 {
    if (clientX !== undefined && clientY !== undefined) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
        this.touchNdcVec.set(nx, ny);
        this.touchRaycaster.setFromCamera(this.touchNdcVec, this.camera);
        return out.copy(this.touchRaycaster.ray.direction).normalize();
      }
    }
    if (this.touchAimNdc) {
      this.touchNdcVec.set(this.touchAimNdc.x, this.touchAimNdc.y);
      this.touchRaycaster.setFromCamera(this.touchNdcVec, this.camera);
      return out.copy(this.touchRaycaster.ray.direction).normalize();
    }
    return this.camera.getWorldDirection(out);
  }

  public setMobileTouchMine(held: boolean, clientX?: number, clientY?: number) {
    if (held && clientX !== undefined && clientY !== undefined) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        this.touchAimNdc = {
          x: ((clientX - rect.left) / rect.width) * 2 - 1,
          y: -((clientY - rect.top) / rect.height) * 2 + 1,
        };
      }
      this.updateTargetHighlight();
      if (!this.mobileMineHeld) {
        this.mobileMineHeld = true;
        if (this.gameState === 'playing') {
          this.handleWorldInteraction(0, clientX, clientY);
        }
      }
    } else {
      this.mobileMineHeld = false;
      this.touchAimNdc = null;
      this.resetMining();
    }
  }

  public triggerMobileTouchUse(clientX: number, clientY: number) {
    if (this.gameState === 'playing') {
      this.handleWorldInteraction(2, clientX, clientY);
    }
  }

  public toggleMobileControls() {
    this.mobileControls = !this.mobileControls;
    this.settings = clampUserSettings({ ...this.settings, mobileControls: this.mobileControls });
    saveUserSettings(this.settings);
    this.emitHUD();
  }

  public toggleMute() {
    soundEngine.muted = !soundEngine.muted;
    soundEngine.setVolumes({});
    this.emitHUD();
  }

  public setNightBrightness(val: number) {
    this.updateSettings({ nightBrightness: val });
  }

  public updateSettings(partial: Partial<UserSettings>) {
    this.settings = clampUserSettings({ ...this.settings, ...partial });
    this.nightBrightness = this.settings.nightBrightness;
    this.mobileControls = this.settings.mobileControls;
    if (partial.graphicsQuality && partial.graphicsQuality !== this.graphicsQuality) {
      this.applyGraphicsQuality(this.settings.graphicsQuality);
    }
    soundEngine.setVolumes({
      masterVolume: this.settings.masterVolume,
      musicVolume: this.settings.musicVolume,
      sfxVolume: this.settings.sfxVolume,
    });
    saveUserSettings(this.settings);
    if (partial.drawDistance !== undefined) {
      this.loadChunksAround(this.camera.position.x, this.camera.position.z, true);
    }
    this.saveNow();
    this.emitHUD();
  }

  public setGameMode(mode: GameMode) {
    this.gameMode = mode;
    if (mode !== 'creative') {
      this.isFlying = false;
    } else {
      this.hp = this.maxHp;
      this.food = this.maxFood;
      this.oxygen = this.maxOxygen;
    }
    this.saveNow();
    this.emitHUD();
  }

  public addWaypoint(name: string, x?: number, y?: number, z?: number, color?: string) {
    const px = x ?? this.camera.position.x;
    const py = y ?? this.camera.position.y - this.playerHeight;
    const pz = z ?? this.camera.position.z;
    const pickedColor = color ?? WAYPOINT_COLORS[this.waypoints.length % WAYPOINT_COLORS.length];
    this.waypoints = [...this.waypoints, createWaypoint(name, px, py, pz, pickedColor)];
    this.saveNow();
    this.emitHUD();
  }

  public removeWaypoint(id: string) {
    this.waypoints = this.waypoints.filter((w) => w.id !== id);
    this.saveNow();
    this.emitHUD();
  }

  public swapToolbarSlots(srcIdx: number, dstIdx: number) {
    const nextSlots = swapOrAssignToolbarSlot(this.invState.toolbarSlots, srcIdx, dstIdx);
    this.invState = { ...this.invState, toolbarSlots: nextSlots };
    this.updateHandVisual();
    this.emitHUD();
  }

  public grantCreativeItem(itemId: ItemId, count = 64, assignToSlot?: number) {
    const def = ITEM_MAP.get(itemId);
    const amount = def?.type === 'tool' || def?.type === 'armor' || def?.type === 'shield' ? 1 : count;
    let next = addItemToInventory(this.invState, itemId, amount);
    next = assignToolbarSlot(next, assignToSlot ?? next.activeSlot, itemId);
    this.invState = next;
    soundEngine.playPickup();
    this.updateHandVisual();
    this.emitHUD();
  }

  private applyGraphicsQuality(next: GraphicsQuality) {
    this.graphicsQuality = next;
    const isUltra = next === 'ultra';
    this.uHighDetail.value = isUltra ? 1.0 : 0.0;
    if (!this.isSoftwareGl) {
      const sunSinNow = Math.sin(this.timeOfDay);
      this.renderer.shadowMap.enabled = true;
      this.sunLight.castShadow = this.dimension === 'overworld' && sunSinNow > 0.02;
      const targetShadowSize = isUltra ? 1024 : 768;
      if (this.sunLight.shadow.mapSize.width !== targetShadowSize) {
        this.sunLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
      const d = isUltra ? 38 : 26;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(isUltra ? Math.min(window.devicePixelRatio, 1.5) : 1);
      this.forceShadowRefresh = true;
    }
    this.camera.far = isUltra ? 360 : 260;
    this.camera.updateProjectionMatrix();
  }

  public toggleGraphicsQuality() {
    const next: GraphicsQuality = this.graphicsQuality === 'ultra' ? 'balanced' : 'ultra';
    this.applyGraphicsQuality(next);
    this.settings = clampUserSettings({ ...this.settings, graphicsQuality: next });
    saveUserSettings(this.settings);
    this.emitHUD();
  }

  public setActiveSlot(slot: number) {
    this.invState = { ...this.invState, activeSlot: Math.max(0, Math.min(8, slot)) };
    this.activeSlotKey++;
    this.updateHandVisual();
    this.emitHUD();
  }

  public togglePinnedRecipe(recipeId: string) {
    const cur = this.settings.pinnedRecipes ?? [];
    const exists = cur.includes(recipeId);
    const next = exists ? cur.filter((id) => id !== recipeId) : [recipeId, ...cur].slice(0, 12);
    this.updateSettings({ pinnedRecipes: next });
  }

  public setKeybind(action: KeybindAction, code: string) {
    this.updateSettings({ keybinds: { ...this.settings.keybinds, [action]: code } });
  }

  public resetKeybinds() {
    this.updateSettings({ keybinds: { ...DEFAULT_KEYBINDS } });
  }

  public setSignText(key: string, text: string) {
    const clean = sanitizeSignText(text);
    if (clean) {
      this.signs.set(key, clean);
    } else {
      this.signs.delete(key);
    }
    this.editingSignKey = null;
    this.saveNow();
    this.resumeGame();
  }

  public closeSignEditor() {
    this.editingSignKey = null;
    this.resumeGame();
  }

  public dismountVehicle() {
    if (this.ridingVehicleId === null) return;
    this.ridingVehicleId = null;
    this.camera.position.y += 0.65;
    this.emitHUD();
  }

  private awardXp(amount: number, worldPos?: THREE.Vector3) {
    if (amount <= 0) return;
    const prevLevel = this.level;
    const res = addXp({ xp: this.xp, level: this.level }, amount);
    this.xp = res.xp;
    this.level = res.level;
    if (res.leveledUp && this.level > prevLevel) {
      soundEngine.playLevelUp();
      this.spawnParticles(
        this.camera.position.x,
        this.camera.position.y - 0.5,
        this.camera.position.z,
        18,
        0.55,
        1.0,
        0.45,
        4.2,
        -2.5,
        0.1,
        1.0
      );
      this.addDamagePopup(
        worldPos?.x ?? this.camera.position.x,
        (worldPos?.y ?? this.camera.position.y) + 0.6,
        worldPos?.z ?? this.camera.position.z,
        `CẤP ${this.level}!`,
        '#4ade80',
        true
      );
    }
  }

  private getBlockFacing = (gx: number, gy: number, gz: number): number => {
    return this.blockFacing.get(this.dimKey(`${Math.floor(gx)},${Math.floor(gy)},${Math.floor(gz)}`)) ?? 0;
  };

  public craft(recipeId: string) {
    const prevInv = this.invState.inventory;
    const next = craftRecipe(this.invState, recipeId);
    if (next) {
      this.invState = next;
      const bonusChance = getCraftBonusChance(this.level);
      if (bonusChance > 0 && Math.random() < bonusChance) {
        for (const [k, afterCnt] of Object.entries(next.inventory)) {
          const itemId = Number.isNaN(Number(k)) ? (k as ItemId) : (Number(k) as ItemId);
          const beforeCnt = prevInv[k] ?? 0;
          if (afterCnt > beforeCnt && ITEM_MAP.get(itemId)?.type !== 'tool' && ITEM_MAP.get(itemId)?.type !== 'armor') {
            this.invState = addItemToInventory(this.invState, itemId, 1);
            this.addDamagePopup(this.camera.position.x, this.camera.position.y + 0.4, this.camera.position.z, '+1 Thưởng!', '#fde047', true);
            break;
          }
        }
      }
      this.awardXp(3);
      soundEngine.playPickup();
      this.updateHandVisual();
      this.emitHUD();
    }
  }

  public trade(tradeId: string, repeat = 1) {
    const times = Math.max(1, Math.min(16, Math.floor(repeat)));
    let cur = this.invState;
    let doneCount = 0;
    for (let i = 0; i < times; i++) {
      const next = executeTrade(cur, tradeId);
      if (!next) break;
      cur = next;
      doneCount++;
    }
    if (doneCount > 0) {
      this.invState = cur;
      const xpGain = doneCount * 2;
      this.awardXp(xpGain);
      this.addDamagePopup(
        this.camera.position.x,
        this.camera.position.y + 0.45,
        this.camera.position.z,
        `+${xpGain} XP`,
        '#34d399',
        false
      );
      soundEngine.playPickup();
      this.updateHandVisual();
      this.emitHUD();
    }
  }

  public assignSlot(slotIndex: number, itemId: ItemId) {
    this.invState = assignToolbarSlot(this.invState, slotIndex, itemId);
    this.updateHandVisual();
    this.emitHUD();
  }

  public equipItem(itemId: ItemId) {
    const next = equipArmorOrShield(this.invState, itemId);
    if (next) {
      this.invState = next;
      soundEngine.playPickup();
      this.updateLeftHandVisual();
      this.emitHUD();
    }
  }

  public unequipSlot(slot: ArmorSlotKey | 'offhand') {
    this.invState = unequipEquipmentSlot(this.invState, slot);
    this.updateLeftHandVisual();
    this.emitHUD();
  }

  public openFurnace(key?: string) {
    const fKey = key ?? this.openFurnaceKey ?? 'portable';
    if (!this.furnaces.has(fKey)) {
      this.furnaces.set(fKey, createEmptyFurnace(fKey));
    }
    this.openFurnaceKey = fKey;
    this.setState('furnace');
  }

  public closeFurnace() {
    this.setState('playing');
  }

  public setFurnaceInput(itemId: ItemId, maxCount = 64) {
    if (!this.openFurnaceKey) this.openFurnaceKey = 'portable';
    let f = this.furnaces.get(this.openFurnaceKey) ?? createEmptyFurnace(this.openFurnaceKey);
    const recipe = getSmeltingRecipe(itemId);
    if (!recipe) return;
    const avail = this.invState.inventory[String(itemId)] ?? 0;
    if (avail <= 0) return;

    // Return previous different input to inventory first
    if (f.inputId !== null && f.inputId !== itemId && f.inputCount > 0) {
      this.invState = addItemToInventory(this.invState, f.inputId, f.inputCount);
      f = { ...f, inputId: null, inputCount: 0, smeltProgress: 0 };
    }
    const take = Math.min(avail, maxCount, 64 - f.inputCount);
    if (take <= 0) return;
    const consumed = consumeItemFromInventory(this.invState, itemId, take);
    if (!consumed) return;
    this.invState = consumed;
    f = { ...f, inputId: itemId, inputCount: f.inputCount + take, smeltDuration: recipe.duration };
    const ignited = stepFurnace(f, 0.001);
    f = ignited.next;
    if (ignited.consumedFuelId === 'lava_bucket') {
      this.invState = addItemToInventory(this.invState, 'bucket', 1);
    }
    this.furnaces.set(this.openFurnaceKey, f);
    if (this.openFurnaceKey !== 'portable' && f.isLit) {
      const rawKey = this.openFurnaceKey.startsWith('n:') ? this.openFurnaceKey.slice(2) : this.openFurnaceKey;
      const [fx, fy, fz] = rawKey.split(',').map(Number);
      if (this.getGlobalBlock(fx, fy, fz) === BLOCKS.FURNACE) {
        this.setGlobalBlock(fx, fy, fz, BLOCKS.FURNACE_LIT);
      }
    }
    soundEngine.playPlace();
    this.emitHUD();
  }

  public setFurnaceFuel(itemId: ItemId, maxCount = 64) {
    if (!this.openFurnaceKey) this.openFurnaceKey = 'portable';
    let f = this.furnaces.get(this.openFurnaceKey) ?? createEmptyFurnace(this.openFurnaceKey);
    if (getFuelBurnTime(itemId) <= 0) return;
    const avail = this.invState.inventory[String(itemId)] ?? 0;
    if (avail <= 0) return;

    if (f.fuelId !== null && f.fuelId !== itemId && f.fuelCount > 0) {
      this.invState = addItemToInventory(this.invState, f.fuelId, f.fuelCount);
      f = { ...f, fuelId: null, fuelCount: 0 };
    }
    const take = Math.min(avail, maxCount, itemId === 'lava_bucket' ? 1 : 64 - f.fuelCount);
    if (take <= 0) return;
    const consumed = consumeItemFromInventory(this.invState, itemId, take);
    if (!consumed) return;
    this.invState = consumed;
    f = { ...f, fuelId: itemId, fuelCount: f.fuelCount + take };
    const ignited = stepFurnace(f, 0.001);
    f = ignited.next;
    if (ignited.consumedFuelId === 'lava_bucket') {
      this.invState = addItemToInventory(this.invState, 'bucket', 1);
    }
    this.furnaces.set(this.openFurnaceKey, f);
    if (this.openFurnaceKey !== 'portable' && f.isLit) {
      const rawKey = this.openFurnaceKey.startsWith('n:') ? this.openFurnaceKey.slice(2) : this.openFurnaceKey;
      const [fx, fy, fz] = rawKey.split(',').map(Number);
      if (this.getGlobalBlock(fx, fy, fz) === BLOCKS.FURNACE) {
        this.setGlobalBlock(fx, fy, fz, BLOCKS.FURNACE_LIT);
      }
    }
    soundEngine.playPlace();
    this.emitHUD();
  }

  public collectFurnaceOutput() {
    if (!this.openFurnaceKey) return;
    const f = this.furnaces.get(this.openFurnaceKey);
    if (!f || !f.outputId || f.outputCount <= 0) return;
    this.invState = addItemToInventory(this.invState, f.outputId, f.outputCount);
    this.recordPickup(f.outputId, f.outputCount);
    this.furnaces.set(this.openFurnaceKey, { ...f, outputId: null, outputCount: 0 });
    soundEngine.playPickup();
    this.updateHandVisual();
    this.emitHUD();
  }

  public returnFurnaceInputs() {
    if (!this.openFurnaceKey) return;
    const f = this.furnaces.get(this.openFurnaceKey);
    if (!f) return;
    if (f.inputId && f.inputCount > 0) this.invState = addItemToInventory(this.invState, f.inputId, f.inputCount);
    if (f.fuelId && f.fuelCount > 0) this.invState = addItemToInventory(this.invState, f.fuelId, f.fuelCount);
    this.furnaces.set(this.openFurnaceKey, { ...f, inputId: null, inputCount: 0, fuelId: null, fuelCount: 0, smeltProgress: 0 });
    this.updateHandVisual();
    this.emitHUD();
  }

  private getFluidLevel = (gx: number, gy: number, gz: number): number => {
    return this.fluidLevels.get(`${gx},${gy},${gz}`) ?? 0;
  };

  private enqueueFluid(x: number, y: number, z: number) {
    const k = `${x},${y},${z}`;
    if (this.fluidQueueSet.has(k)) return;
    this.fluidQueueSet.add(k);
    this.fluidQueue.push({ x, y, z });
  }

  private enqueueFluidNeighbors(x: number, y: number, z: number) {
    this.enqueueFluid(x, y, z);
    this.enqueueFluid(x + 1, y, z);
    this.enqueueFluid(x - 1, y, z);
    this.enqueueFluid(x, y, z + 1);
    this.enqueueFluid(x, y, z - 1);
    this.enqueueFluid(x, y + 1, z);
    this.enqueueFluid(x, y - 1, z);
  }

  private updateHandVisual() {
    if (this.handItemObj) {
      this.handGroup.remove(this.handItemObj);
      disposeItemObject(this.handItemObj);
      this.handItemObj = null;
    }
    const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
    this.handItemObj = buildItemMesh3D(
      activeId,
      { opaque: this.opaqueMat, cutout: this.cutoutMat },
      0.27,
      true
    );
    this.handGroup.add(this.handItemObj);
  }

  private updateLeftHandVisual() {
    if (!this.leftHandGroup) return;
    if (this.leftHandItemObj) {
      this.leftHandGroup.remove(this.leftHandItemObj);
      disposeItemObject(this.leftHandItemObj);
      this.leftHandItemObj = null;
    }
    const shieldId = this.invState.equipment.offhand;
    if (!shieldId) return;
    this.leftHandItemObj = buildItemMesh3D(
      shieldId,
      { opaque: this.opaqueMat, cutout: this.cutoutMat },
      0.32,
      true
    );
    // Larger Shield on left side: inner wood planks & 3D handle (+Z) face directly toward the player's face!
    this.leftHandItemObj.position.set(-0.43, -0.15, -0.52);
    this.leftHandItemObj.rotation.set(0.05, 0.26, 0.03);
    this.leftHandGroup.add(this.leftHandItemObj);
  }

  private getRenderEyeY(): number {
    return this.camera.position.y - this.crouchBlend * 0.38;
  }

  private hasGroundSupportAt(x: number, z: number): boolean {
    const w = this.playerWidth * 0.42;
    const minX = Math.floor(x - w);
    const maxX = Math.floor(x + w);
    const minZ = Math.floor(z - w);
    const maxZ = Math.floor(z + w);
    const footY = this.camera.position.y - this.playerHeight;
    for (let bx = minX; bx <= maxX; bx++) {
      for (let bz = minZ; bz <= maxZ; bz++) {
        for (let dy = 0.08; dy <= 1.35; dy += 0.45) {
          const b = this.getGlobalBlock(bx, Math.floor(footY - dy), bz);
          if (!isPassableBlock(b) || isLilyPadBlock(b)) return true;
        }
      }
    }
    return false;
  }

  public cycleCameraMode() {
    this.cameraMode =
      this.cameraMode === 'first' ? 'third_back' : this.cameraMode === 'third_back' ? 'third_front' : 'first';
    this.emitHUD();
  }

  private resetMining() {
    this.mineCoordKey = '';
    this.mineProgress = 0;
    this.mineHitCooldown = 0;
    if (this.crackMesh) this.crackMesh.visible = false;
    if (this.lastMiningReported !== 0) {
      this.lastMiningReported = 0;
      this.callbacks.onMiningProgress?.(0);
    }
  }

  private handlePickBlock() {
    if (!this.targetBlockCoord || this.targetBlockId === null) return;
    const desiredId = getDropItemForBlock(this.targetBlockId);
    const count = this.invState.inventory[String(desiredId)] ?? 0;
    if (count <= 0) return;
    const existingSlot = this.invState.toolbarSlots.indexOf(desiredId);
    if (existingSlot !== -1) {
      this.setActiveSlot(existingSlot);
    } else {
      this.assignSlot(this.invState.activeSlot, desiredId);
    }
  }

  private chooseSpawnPoint() {
    const fixed =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('fixedspawn') === '1';
    if (fixed) {
      this.spawnX = 8;
      this.spawnZ = 8;
      this.spawnY = getTerrainHeightAt(8, 8, 'plains');
      this.spawnYaw = 0.25;
      return;
    }
    const picked = pickRandomSpawn();
    this.spawnX = picked.x;
    this.spawnZ = picked.z;
    this.spawnY = picked.y;
    this.spawnYaw = picked.yaw;
  }

  private resetRun() {
    this.hp = 10;
    this.food = 10;
    this.oxygen = 10;
    this.drownTimer = 0;
    this.dimension = 'overworld';
    this.overworldReturnPos = null;
    this.weather = 'clear';
    this.lightningFlash = 0;
    this.portalTimer = 0;
    this.portalCooldown = 0;
    this.damagePopups = [];
    this.blocksMined = 0;
    this.mobsDefeated = 0;
    this.elapsedSeconds = 0;
    this.timeOfDay = 0.55;
    this.caveBlend = 0;
    this.inCave = false;
    this.invState = createInitialInventory();
    this.isBlocking = false;
    this.blockBlend = 0;
    this.updateHandVisual();
    this.updateLeftHandVisual();
    for (const chunk of this.chunks.values()) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.children.forEach((c) => {
        if (c instanceof THREE.Mesh) c.geometry.dispose();
      });
    }
    this.chunks.clear();
    for (const m of this.entities) this.scene.remove(m.group);
    this.entities = [];
    this.lastChunkX = Number.NaN;
    this.lastChunkZ = Number.NaN;
    this.chooseSpawnPoint();
    this.loadChunksAround(this.spawnX, this.spawnZ, true);
    this.resetPlayerToSpawn();
  }

  private resetPlayerToSpawn() {
    // Prefer an open ground tile within 6 blocks so random spawn doesn't land on top of a tree canopy
    const baseSX = this.spawnX;
    const baseSZ = this.spawnZ;
    let bestSX = baseSX;
    let bestSZ = baseSZ;
    for (let r = 0; r <= 6; r++) {
      let foundOpen = false;
      for (let dx = -r; dx <= r && !foundOpen; dx++) {
        for (let dz = -r; dz <= r && !foundOpen; dz++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const tx = baseSX + dx;
          const tz = baseSZ + dz;
          const th = Math.max(WATER_LEVEL + 1, getTerrainHeightAt(tx, tz));
          const groundB = this.getGlobalBlock(tx, th, tz);
          if (
            !isWaterBlock(groundB) &&
            isPassableBlock(this.getGlobalBlock(tx, th + 1, tz)) &&
            isPassableBlock(this.getGlobalBlock(tx, th + 2, tz)) &&
            isPassableBlock(this.getGlobalBlock(tx, th + 3, tz)) &&
            isPassableBlock(this.getGlobalBlock(tx, th + 4, tz))
          ) {
            bestSX = tx;
            bestSZ = tz;
            foundOpen = true;
          }
        }
      }
      if (foundOpen) break;
    }
    this.spawnX = bestSX;
    this.spawnZ = bestSZ;

    const sx = this.spawnX + 0.5;
    const sz = this.spawnZ + 0.5;
    let sy = Math.max(WATER_LEVEL + 1, getTerrainHeightAt(this.spawnX, this.spawnZ));
    // Ensure spawn feet start cleanly above any solid/snow/tree blocks at (spawnX, spawnZ)
    while (
      sy < CHUNK_HEIGHT - 4 &&
      (!isPassableBlock(this.getGlobalBlock(this.spawnX, sy + 1, this.spawnZ)) ||
        !isPassableBlock(this.getGlobalBlock(this.spawnX, sy + 2, this.spawnZ)))
    ) {
      sy++;
    }
    this.spawnY = sy;

    // Orient camera toward the most open neighboring horizon instead of a cliff wall, house, or tree trunk
    let bestYaw = this.spawnYaw;
    let bestScore = Infinity;
    const eyeY = sy + 2;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);
      const nearH = getTerrainHeightAt(Math.floor(sx + dx * 3), Math.floor(sz + dz * 3));
      const farH = getTerrainHeightAt(Math.floor(sx + dx * 9), Math.floor(sz + dz * 9));
      let blockPenalty = 0;
      for (let step = 1; step <= 5; step++) {
        const bx = Math.floor(sx + dx * step);
        const bz = Math.floor(sz + dz * step);
        if (!isPassableBlock(this.getGlobalBlock(bx, eyeY, bz)) || !isPassableBlock(this.getGlobalBlock(bx, eyeY + 1, bz))) {
          blockPenalty += (6 - step) * 14;
        }
      }
      const score = blockPenalty + Math.max(nearH - sy, 0) * 3 + Math.max(farH - sy, 0) + (nearH - sy) * 0.25;
      if (score < bestScore) {
        bestScore = score;
        bestYaw = ang;
      }
    }
    this.spawnYaw = bestYaw;

    this.camera.position.set(sx, sy + 1 + this.playerHeight, sz);
    const lookX = sx + Math.sin(bestYaw) * 14;
    const lookZ = sz + Math.cos(bestYaw) * 14;
    this.camera.lookAt(lookX, sy + 1.4, lookZ);
    this.playerVel.set(0, 0, 0);
  }

  private getGlobalBlock = (gx: number, gy: number, gz: number): number => {
    const x = Math.floor(gx);
    const y = Math.floor(gy);
    const z = Math.floor(gz);
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCKS.AIR;
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (!chunk) return BLOCKS.AIR;
    return chunk.data[blockIndex(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE)];
  };

  private getMesherBlock = (gx: number, gy: number, gz: number): number => {
    const x = Math.floor(gx);
    const y = Math.floor(gy);
    const z = Math.floor(gz);
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCKS.AIR;
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    const chunk = this.chunks.get(`${cx},${cz}`);
    // Treat unloaded neighbor rock strata below sea level as opaque stone to prevent massive edge wall geometry
    if (!chunk) return y < WATER_LEVEL - 4 ? BLOCKS.STONE : BLOCKS.AIR;
    return chunk.data[blockIndex(x - cx * CHUNK_SIZE, y, z - cz * CHUNK_SIZE)];
  };

  private isDynamicLightBlock(bid: number): boolean {
    return (
      bid === BLOCKS.TORCH ||
      bid === BLOCKS.WALL_TORCH_N ||
      bid === BLOCKS.WALL_TORCH_S ||
      bid === BLOCKS.WALL_TORCH_E ||
      bid === BLOCKS.WALL_TORCH_W ||
      bid === BLOCKS.LANTERN ||
      bid === BLOCKS.SILVER_LANTERN ||
      bid === BLOCKS.TITANIUM_BEACON ||
      bid === BLOCKS.DARK_CRYSTAL_LAMP ||
      bid === BLOCKS.CAMPFIRE ||
      isLamp50Block(bid)
    );
  }

  private countHostilesInChunk(cx: number, cz: number): number {
    let count = 0;
    for (const m of this.entities) {
      if (m.state === 'ko' || !isHostileMobType(m.type)) continue;
      if (Math.floor(m.group.position.x / CHUNK_SIZE) === cx && Math.floor(m.group.position.z / CHUNK_SIZE) === cz) {
        count++;
      }
    }
    return count;
  }

  private getBlockLightLevelAt(gx: number, gy: number, gz: number): number {
    const x = Math.floor(gx);
    const y = Math.floor(gy);
    const z = Math.floor(gz);
    const isDaySurface = Math.sin(this.timeOfDay) > 0.05;
    let hasSkyAbove = true;
    for (let cy = y + 1; cy < CHUNK_HEIGHT; cy++) {
      const b = this.getGlobalBlock(x, cy, z);
      if (b !== BLOCKS.AIR && !isNonSolidFlora(b)) {
        hasSkyAbove = false;
        break;
      }
    }
    let nearestLightDist = 999;
    for (const t of this.torchPositions) {
      const d = Math.hypot(t.x - gx, t.y - gy, t.z - gz);
      if (d < nearestLightDist) nearestLightDist = d;
    }
    // Check nearby glowing lava / lamps
    for (let dx = -3; dx <= 3; dx += 2) {
      for (let dz = -3; dz <= 3; dz += 2) {
        const b = this.getGlobalBlock(x + dx, y, z + dz);
        if (b === BLOCKS.LAVA || this.isDynamicLightBlock(b)) {
          nearestLightDist = Math.min(nearestLightDist, Math.hypot(dx, dz));
        }
      }
    }
    return computeSpawnLightLevel(isDaySurface, hasSkyAbove, nearestLightDist);
  }

  private setGlobalBlock(gx: number, gy: number, gz: number, id: BlockId, trackEdit = true, deferRebuild = false) {
    const x = Math.floor(gx);
    const y = Math.floor(gy);
    const z = Math.floor(gz);
    if (y < 0 || y >= CHUNK_HEIGHT) return;
    const cx = Math.floor(x / CHUNK_SIZE);
    const cz = Math.floor(z / CHUNK_SIZE);
    const key = `${cx},${cz}`;
    const chunk = this.chunks.get(key);
    if (!chunk) return;
    const lx = x - cx * CHUNK_SIZE;
    const lz = z - cz * CHUNK_SIZE;
    const prevId = chunk.data[blockIndex(lx, y, lz)];
    chunk.data[blockIndex(lx, y, lz)] = id;
    if (trackEdit) {
      this.modifiedBlocks.set(this.dimKey(`${x},${y},${z}`), id);
    }
    if (this.isDynamicLightBlock(id) && !this.isDynamicLightBlock(prevId)) {
      this.torchPositions.push({ x, y, z });
    } else if (this.isDynamicLightBlock(prevId) && !this.isDynamicLightBlock(id)) {
      this.torchPositions = this.torchPositions.filter((t) => !(t.x === x && t.y === y && t.z === z));
    }
    if (y > chunk.maxY) chunk.maxY = y;
    this.enqueueFluidNeighbors(x, y, z);

    if (deferRebuild) {
      this.dirtyChunks.add(key);
      if (lx === 0) this.dirtyChunks.add(`${cx - 1},${cz}`);
      if (lx === CHUNK_SIZE - 1) this.dirtyChunks.add(`${cx + 1},${cz}`);
      if (lz === 0) this.dirtyChunks.add(`${cx},${cz - 1}`);
      if (lz === CHUNK_SIZE - 1) this.dirtyChunks.add(`${cx},${cz + 1}`);
      return;
    }

    this.rebuildChunkMesh(cx, cz);

    // Rebuild neighbor chunk if editing on chunk boundary
    if (lx === 0) this.rebuildChunkMesh(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.rebuildChunkMesh(cx + 1, cz);
    if (lz === 0) this.rebuildChunkMesh(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.rebuildChunkMesh(cx, cz + 1);
  }

  private rebuildChunkMesh(cx: number, cz: number) {
    const key = `${cx},${cz}`;
    const chunk = this.chunks.get(key);
    if (!chunk) return;
    this.scene.remove(chunk.mesh);
    chunk.mesh.children.forEach((c) => {
      if (c instanceof THREE.Mesh) c.geometry.dispose();
    });
    chunk.mesh = buildChunkMesh(
      chunk,
      this.getMesherBlock,
      {
        opaque: this.opaqueMat,
        cutout: this.cutoutMat,
        water: this.waterMat,
        lava: this.lavaMat,
      },
      this.getFluidLevel,
      this.getBlockFacing
    );
    this.scene.add(chunk.mesh);
    this.targetHighlightDirty = true;
    this.forceShadowRefresh = true;
    this.refreshInteractables();
    this.updateChunkLayerVisibility(true);
  }

  private updateChunkLayerVisibility(force = false) {
    const pcx = Math.floor(this.camera.position.x / CHUNK_SIZE);
    const pcz = Math.floor(this.camera.position.z / CHUNK_SIZE);
    const showAllDeep = this.dimension === 'nether' || this.camera.position.y < WATER_LEVEL - 8;
    if (!force && pcx === this.lastVisChunkX && pcz === this.lastVisChunkZ && showAllDeep === this.lastVisUnderground) {
      return;
    }
    this.lastVisChunkX = pcx;
    this.lastVisChunkZ = pcz;
    this.lastVisUnderground = showAllDeep;
    for (const c of this.chunks.values()) {
      const showNear = showAllDeep || (Math.abs(c.cx - pcx) <= 1 && Math.abs(c.cz - pcz) <= 1);
      for (const child of c.mesh.children) {
        if (child.userData.isDeepCave) {
          child.visible = showNear;
        }
      }
    }
  }

  private refreshInteractables() {
    this.interactableMeshes.length = 0;
    for (const c of this.chunks.values()) {
      for (const child of c.mesh.children) {
        this.interactableMeshes.push(child);
      }
    }
  }

  private ensureChunkGenerated(cx: number, cz: number): ChunkEntry {
    const key = `${cx},${cz}`;
    const existing = this.chunks.get(key);
    if (existing) return existing;

    const data = generateChunkData(cx, cz, this.dimension);
    const isNether = this.dimension === 'nether';
    this.modifiedBlocks.forEach((bId, coordKey) => {
      const keyIsNether = coordKey.startsWith('n:');
      if (keyIsNether !== isNether) return;
      const rawKey = keyIsNether ? coordKey.slice(2) : coordKey;
      const parts = rawKey.split(',');
      const bx = Number(parts[0]);
      const by = Number(parts[1]);
      const bz = Number(parts[2]);
      if (Math.floor(bx / CHUNK_SIZE) === cx && Math.floor(bz / CHUNK_SIZE) === cz && by >= 0 && by < CHUNK_HEIGHT) {
        data.data[blockIndex(bx - cx * CHUNK_SIZE, by, bz - cz * CHUNK_SIZE)] = bId;
        if (by > data.maxY) data.maxY = by;
        if (this.isDynamicLightBlock(bId) && !this.torchPositions.some((t) => t.x === bx && t.y === by && t.z === bz)) {
          this.torchPositions.push({ x: bx, y: by, z: bz });
        }
      }
    });
    const entry: ChunkEntry = { ...data, mesh: new THREE.Group() };
    this.chunks.set(key, entry);

    if (data.chestsLoot && data.chestsLoot.length > 0) {
      for (const cl of data.chestsLoot) {
        const ck = this.dimKey(`${cl.x},${cl.y},${cl.z}`);
        if (!this.chests.has(ck)) {
          this.chests.set(ck, { ...cl.items });
        }
      }
    }
    for (const sp of data.spawns) {
      if (this.entities.length < 28 || isBossMobType(sp.type)) {
        this.spawnMob(sp.x, sp.y, sp.z, sp.type, sp.variant, sp.profession ? { profession: sp.profession } : undefined);
      }
    }
    if (data.darkHostiles && data.darkHostiles.length > 0) {
      for (const hs of data.darkHostiles) {
        if (this.entities.length >= 28) break;
        if (!canSpawnHostileInChunk(this.countHostilesInChunk(cx, cz))) break;
        if (!canSpawnHostileAt(hs.x, hs.z, this.camera.position.x, this.camera.position.z)) continue;
        if (isDarkEnoughForHostileSpawn(this.getBlockLightLevelAt(hs.x, hs.y, hs.z))) {
          this.spawnMob(hs.x, hs.y, hs.z, hs.type, data.biome);
        }
      }
    }
    return entry;
  }

  private loadChunksAround(px: number, pz: number, immediate = false) {
    const pcx = Math.floor(px / CHUNK_SIZE);
    const pcz = Math.floor(pz / CHUNK_SIZE);
    if (!immediate && pcx === this.lastChunkX && pcz === this.lastChunkZ) {
      return;
    }
    this.lastChunkX = pcx;
    this.lastChunkZ = pcz;

    const drawDist = this.settings.drawDistance;
    const keep = new Set<string>();
    const rawMissing: { cx: number; cz: number }[] = [];

    for (let dx = -drawDist; dx <= drawDist; dx++) {
      for (let dz = -drawDist; dz <= drawDist; dz++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = `${cx},${cz}`;
        keep.add(key);
        if (!this.chunks.has(key)) {
          rawMissing.push({ cx, cz });
        }
      }
    }
    this.camera.getWorldDirection(_vec3A);
    const missingCoords = prioritizeChunkCoords(rawMissing, pcx, pcz, _vec3A.x, _vec3A.z);

    const pendingGenKeys = new Set(this.chunkGenQueue.map((c) => `${c.cx},${c.cz}`));

    if (immediate) {
      for (const { cx, cz } of missingCoords) {
        // Only build the single chunk player stands on immediately for solid ground; stream neighbors smoothly!
        if (cx === pcx && cz === pcz) {
          const entry = this.ensureChunkGenerated(cx, cz);
          entry.mesh = buildChunkMesh(
            entry,
            this.getMesherBlock,
            {
              opaque: this.opaqueMat,
              cutout: this.cutoutMat,
              water: this.waterMat,
              lava: this.lavaMat,
            },
            this.getFluidLevel,
            this.getBlockFacing
          );
          this.scene.add(entry.mesh);
        } else if (!pendingGenKeys.has(`${cx},${cz}`)) {
          this.chunkGenQueue.push({ cx, cz });
          pendingGenKeys.add(`${cx},${cz}`);
        }
      }
      this.refreshInteractables();
      this.updateChunkLayerVisibility(true);
    } else {
      for (const { cx, cz } of missingCoords) {
        if (!pendingGenKeys.has(`${cx},${cz}`)) {
          this.chunkGenQueue.push({ cx, cz });
          pendingGenKeys.add(`${cx},${cz}`);
        }
      }
    }

    for (const [key, chunk] of this.chunks.entries()) {
      if (!keep.has(key)) {
        this.scene.remove(chunk.mesh);
        chunk.mesh.children.forEach((c) => {
          if (c instanceof THREE.Mesh) c.geometry.dispose();
        });
        this.chunks.delete(key);
        this.dirtyChunks.delete(key);
      }
    }

    this.currentBiome = getBiomeAt(Math.floor(px), Math.floor(pz));
  }

  private processChunkQueue() {
    if (this.chunkGenQueue.length === 0 && this.chunkBuildQueue.length === 0 && this.dirtyChunks.size === 0) return;

    if (this.chunkGenQueue.length > 1) {
      this.camera.getWorldDirection(_vec3A);
      const pcx = Math.floor(this.camera.position.x / CHUNK_SIZE);
      const pcz = Math.floor(this.camera.position.z / CHUNK_SIZE);
      this.chunkGenQueue = prioritizeChunkCoords(this.chunkGenQueue, pcx, pcz, _vec3A.x, _vec3A.z);
    }

    const isFast = this.isSoftwareGl || this.graphicsQuality === 'balanced';
    const genBudget = isFast ? 1 : 2;
    for (let i = 0; i < genBudget && this.chunkGenQueue.length > 0; i++) {
      const next = this.chunkGenQueue.shift()!;
      if (!this.chunks.has(`${next.cx},${next.cz}`)) {
        this.ensureChunkGenerated(next.cx, next.cz);
        this.chunkBuildQueue.push(next);
      }
    }

    let budget = isFast ? 1 : 2;
    let built = false;

    while (budget > 0 && this.dirtyChunks.size > 0) {
      const iter = this.dirtyChunks.values().next();
      if (iter.done) break;
      const key = iter.value;
      this.dirtyChunks.delete(key);
      const chunk = this.chunks.get(key);
      if (!chunk) continue;
      this.scene.remove(chunk.mesh);
      chunk.mesh.children.forEach((c) => {
        if (c instanceof THREE.Mesh) c.geometry.dispose();
      });
      chunk.mesh = buildChunkMesh(
        chunk,
        this.getMesherBlock,
        {
          opaque: this.opaqueMat,
          cutout: this.cutoutMat,
          water: this.waterMat,
          lava: this.lavaMat,
        },
        this.getFluidLevel,
        this.getBlockFacing
      );
      this.scene.add(chunk.mesh);
      built = true;
      budget--;
    }

    for (let i = 0; i < budget && this.chunkBuildQueue.length > 0; i++) {
      const next = this.chunkBuildQueue.shift()!;
      const entry = this.chunks.get(`${next.cx},${next.cz}`);
      if (entry && entry.mesh.children.length === 0) {
        entry.mesh = buildChunkMesh(
          entry,
          this.getMesherBlock,
          {
            opaque: this.opaqueMat,
            cutout: this.cutoutMat,
            water: this.waterMat,
            lava: this.lavaMat,
          },
          this.getFluidLevel,
          this.getBlockFacing
        );
        this.scene.add(entry.mesh);
        built = true;
      }
    }
    if (built) {
      this.targetHighlightDirty = true;
      this.forceShadowRefresh = true;
      this.refreshInteractables();
      this.updateChunkLayerVisibility(true);
    }
  }

  private spawnMob(
    x: number,
    y: number,
    z: number,
    type: MobType,
    variant?: BiomeType,
    options?: { tamed?: boolean; isBaby?: boolean; profession?: VillagerProfession }
  ) {
    const resolvedVariant = variant ?? (this.dimension === 'nether' ? 'volcanic' : getBiomeAt(Math.floor(x), Math.floor(z)));
    const resolvedProfession =
      type === 'villager' ? (options?.profession ?? getProfessionFromSeed(this.nextEntityId)) : undefined;
    const { group, limbs, bodyMaterials } = createMobModel(type, resolvedVariant, resolvedProfession);
    group.position.set(x, y, z);
    const isBaby = Boolean(options?.isBaby);
    const tamed = Boolean(options?.tamed);
    if (isBaby) {
      group.scale.setScalar(0.55);
    }
    const collarMesh = group.userData.collarMesh as THREE.Mesh | undefined;
    if (collarMesh) {
      collarMesh.visible = tamed;
    }
    // Crisp soft contact drop shadow beneath mobs & villagers
    if (!this.mobShadowGeo || !this.mobShadowMat) {
      this.mobShadowGeo = new THREE.CircleGeometry(0.48, 14);
      this.mobShadowGeo.rotateX(-Math.PI / 2);
      this.mobShadowMat = new THREE.MeshBasicMaterial({
        color: 0x05080a,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
    }
    const shadowDisc = new THREE.Mesh(this.mobShadowGeo, this.mobShadowMat);
    shadowDisc.position.set(0, 0.03, 0);
    if (type === 'golem' || isBossMobType(type)) shadowDisc.scale.setScalar(1.65);
    else if (type === 'chicken' || type === 'frog' || type === 'fish') shadowDisc.scale.setScalar(0.65);
    group.add(shadowDisc);
    this.scene.add(group);
    const baseHp =
      type === 'sculk_warden'
        ? WARDEN_MAX_HP
        : type === 'lava_overlord'
        ? 120
        : type === 'elder_guardian'
          ? 90
          : type === 'golem'
            ? 40
            : type === 'zombie' || type === 'husk'
              ? 14
              : type === 'wolf'
                ? tamed ? 20 : 10
                : type === 'creeper' || type === 'spider'
                  ? 10
                  : type === 'chicken' || type === 'frog' || type === 'fish'
                    ? 4
                    : type === 'sheep' || type === 'fox'
                      ? 6
                      : 8;
    const maxHp = isBaby ? Math.max(2, Math.round(baseHp * 0.6)) : baseHp;
    this.entities.push({
      id: this.nextEntityId++,
      type,
      variant: resolvedVariant,
      group,
      limbs,
      bodyMaterials,
      hp: maxHp,
      maxHp,
      velY: 0,
      timer: Math.random() * 2,
      walkPhase: 0,
      hurtFlash: 0,
      koTimer: 0,
      state: 'idle',
      dir: new THREE.Vector3(),
      homeX: x,
      homeZ: z,
      leashRadius: type === 'villager' ? 4.0 : type === 'golem' || isBossMobType(type) ? 10.0 : undefined,
      tamed,
      isBaby,
      loveTimer: 0,
      vocalTimer: 3 + Math.random() * 8,
      breedCooldown: isBaby ? 30 : 0,
      rangedCooldown: isBossMobType(type) ? 2.4 : undefined,
      collarMesh,
      profession: resolvedProfession,
    });
  }

  private addDamagePopup(x: number, y: number, z: number, text: string, color = '#ffffff', crit = false) {
    if (this.damagePopups.length >= 16) this.damagePopups.shift();
    this.damagePopups.push({
      id: this.nextPopupId++,
      worldPos: new THREE.Vector3(x + (Math.random() - 0.5) * 0.35, y, z + (Math.random() - 0.5) * 0.35),
      text,
      color,
      crit,
      age: 0,
    });
  }

  private spawnParticles(
    x: number,
    y: number,
    z: number,
    count: number,
    r: number,
    g: number,
    b: number,
    speed = 4,
    gravity = 14,
    scale = 0.11,
    life = 0.7
  ) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.6;
      p.y = y + (Math.random() - 0.5) * 0.6;
      p.z = z + (Math.random() - 0.5) * 0.6;
      p.vx = (Math.random() - 0.5) * speed;
      p.vy = Math.random() * speed * 0.8 + 0.6;
      p.vz = (Math.random() - 0.5) * speed;
      p.life = life * (0.7 + Math.random() * 0.6);
      p.maxLife = p.life;
      p.scale = scale * (0.7 + Math.random() * 0.6);
      p.r = r;
      p.g = g;
      p.b = b;
      p.gravity = gravity;
    }
    this.particleColorsDirty = true;
  }

  private spawnDrop(x: number, y: number, z: number, id: ItemId) {
    const def = ITEM_MAP.get(id);
    if (!def) return;
    const obj = buildItemMesh3D(id, { opaque: this.opaqueMat, cutout: this.cutoutMat }, 0.3, false);
    obj.position.set(x + 0.5, y + 0.45, z + 0.5);
    this.scene.add(obj);

    const shadow = new THREE.Mesh(this.dropShadowGeo, this.dropShadowMat);
    shadow.position.set(x + 0.5, y + 0.02, z + 0.5);
    this.scene.add(shadow);

    this.droppedItems.push({
      obj,
      shadow,
      velocity: new THREE.Vector3((Math.random() - 0.5) * 2.8, 3.8, (Math.random() - 0.5) * 2.8),
      id,
      life: 0,
      baseY: y + 0.28,
      phase: Math.random() * Math.PI * 2,
    });
  }

  private recordPickup(id: ItemId, count = 1) {
    const def = ITEM_MAP.get(id);
    this.pickupKey++;
    this.lastPickup = { id, name: def?.name ?? String(id), count, key: this.pickupKey };
  }

  private igniteTNT(x: number, y: number, z: number) {
    soundEngine.playFuse();
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff3b30, emissiveIntensity: 0.6 })
    );
    mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
    this.scene.add(mesh);
    let t = 0;
    const timer = window.setInterval(() => {
      if (this.isDisposed) {
        window.clearInterval(timer);
        return;
      }
      t += 0.1;
      mesh.scale.setScalar(1 + Math.sin(t * 25) * 0.1);
      if (t >= 1.5) {
        window.clearInterval(timer);
        this.scene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        this.explodeAt(x, y, z, 3);
      }
    }, 50);
  }

  private spawnShockwave(x: number, y: number, z: number, maxRadius = 4.6) {
    const geo = new THREE.RingGeometry(0.4, 0.72, 28);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + 0.12, z);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, age: 0, maxAge: 0.55, maxRadius });
  }

  private igniteTntAt(bx: number, by: number, bz: number) {
    this.setGlobalBlock(bx, by, bz, BLOCKS.AIR);
    const geo = new THREE.BoxGeometry(0.98, 0.98, 0.98);
    const mat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x000000 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(bx + 0.5, by + 0.5, bz + 0.5);
    this.scene.add(mesh);
    this.primedTnts.push({ x: bx, y: by, z: bz, fuse: 2.8, mesh });
    soundEngine.playFuse();
    this.spawnParticles(bx + 0.5, by + 1.05, bz + 0.5, 8, 1, 0.9, 0.35, 2.2, 6, 0.08, 0.45);
  }

  private throwItem(kind: 'snowball' | 'dynamite') {
    if (this.gameMode !== 'creative') {
      const consumed = consumeItemFromInventory(this.invState, kind, 1);
      if (!consumed) return;
      this.invState = consumed;
    }
    this.camera.getWorldDirection(_rayDir);
    const geo = kind === 'snowball' ? new THREE.SphereGeometry(0.18, 8, 8) : new THREE.CylinderGeometry(0.08, 0.08, 0.34, 8);
    const mat = new THREE.MeshStandardMaterial({
      color: kind === 'snowball' ? 0xf1f5f9 : 0xef4444,
      emissive: kind === 'dynamite' ? 0x551100 : 0x000000,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(this.camera.position).addScaledVector(_rayDir, 0.75);
    const vel = _rayDir.clone().multiplyScalar(kind === 'snowball' ? 21 : 14);
    vel.y += kind === 'snowball' ? 2.6 : 4.2;
    this.scene.add(mesh);
    this.throwables.push({ kind, mesh, vel, life: kind === 'dynamite' ? 1.8 : 4.0 });
    soundEngine.playThrow();
    this.updateHandVisual();
    this.emitHUD();
  }

  private spawnVehicle(kind: 'boat' | 'minecart', x: number, y: number, z: number) {
    const group = new THREE.Group();
    if (kind === 'boat') {
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x9c6a36 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c1e });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.7), darkMat);
      floor.position.y = 0.08;
      group.add(floor);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 1.7), hullMat);
      leftWall.position.set(-0.52, 0.28, 0);
      group.add(leftWall);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 1.7), hullMat);
      rightWall.position.set(0.52, 0.28, 0);
      group.add(rightWall);
      const frontWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.14), hullMat);
      frontWall.position.set(0, 0.28, -0.78);
      group.add(frontWall);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.14), hullMat);
      backWall.position.set(0, 0.28, 0.78);
      group.add(backWall);
    } else {
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.4 });
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1f2937 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.15), ironMat);
      base.position.y = 0.22;
      group.add(base);
      const lw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 1.15), ironMat);
      lw.position.set(-0.42, 0.48, 0);
      group.add(lw);
      const rw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 1.15), ironMat);
      rw.position.set(0.42, 0.48, 0);
      group.add(rw);
      const fw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.12), ironMat);
      fw.position.set(0, 0.48, -0.52);
      group.add(fw);
      const bw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.12), ironMat);
      bw.position.set(0, 0.48, 0.52);
      group.add(bw);
      for (const [wx, wz] of [[-0.36, -0.35], [0.36, -0.35], [-0.36, 0.35], [0.36, 0.35]]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10), wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.13, wz);
        group.add(wheel);
      }
    }
    group.position.set(x, y, z);
    const yaw = _euler.setFromQuaternion(this.camera.quaternion, 'YXZ').y;
    group.rotation.y = yaw;
    this.scene.add(group);
    const id = this.nextVehicleId++;
    this.vehicles.push({ id, kind, group, vel: new THREE.Vector3(), yaw });
    soundEngine.playPlace(kind === 'boat' ? 'wood' : 'metal');
    this.emitHUD();
  }

  private explodeAt(ex: number, ey: number, ez: number, radius: number) {
    soundEngine.playExplosion();
    this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.9);
    this.hitstopTimer = 0.055;
    this.spawnShockwave(ex + 0.5, ey + 0.5, ez + 0.5, radius * 1.9 + 1.5);
    this.spawnParticles(ex + 0.5, ey + 0.5, ez + 0.5, 28, 1, 0.55, 0.15, 9.5, 7, 0.24, 0.95);
    this.spawnParticles(ex + 0.5, ey + 0.7, ez + 0.5, 18, 0.28, 0.28, 0.3, 5.5, -2.5, 0.3, 1.15);
    const dirtySet = new Set<string>();
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx * dx + dy * dy + dz * dz <= radius * radius + 1) {
            const gx = ex + dx;
            const gy = ey + dy;
            const gz = ez + dz;
            const b = this.getGlobalBlock(gx, gy, gz);
            if (b === BLOCKS.TNT && (dx !== 0 || dy !== 0 || dz !== 0)) {
              this.igniteTntAt(gx, gy, gz);
            } else if (b !== BLOCKS.AIR && b !== BLOCKS.BEDROCK && !isWaterBlock(b)) {
              this.setGlobalBlock(gx, gy, gz, BLOCKS.AIR, true, true);
              dirtySet.add(`${Math.floor(gx / CHUNK_SIZE)},${Math.floor(gz / CHUNK_SIZE)}`);
            }
          }
        }
      }
    }
    for (const ck of dirtySet) this.dirtyChunks.add(ck);
    // Damage & launch nearby mobs
    for (const m of this.entities) {
      if (m.state === 'ko') continue;
      const dist = m.group.position.distanceTo(_vec3A.set(ex + 0.5, ey + 0.5, ez + 0.5));
      if (dist < radius * 2.3) {
        const dmg = Math.max(2, Math.round((1 - dist / (radius * 2.5)) * 14));
        m.hp -= dmg;
        m.hurtFlash = 0.22;
        m.velY = 6.2;
        this.addDamagePopup(m.group.position.x, m.group.position.y + 1.5, m.group.position.z, `-${dmg}!`, '#fb923c', true);
        if (m.hp <= 0) {
          m.state = 'ko';
          m.koTimer = 0.35;
          this.mobsDefeated++;
          this.awardXp(6, m.group.position);
        }
      }
    }
    if (this.camera.position.distanceTo(_vec3A.set(ex + 0.5, ey + 0.5, ez + 0.5)) < radius * 2.2) {
      this.damagePlayer(4);
    }
  }

  private wearTool(itemId: ItemId | null, amount = 1) {
    if (!itemId || typeof itemId !== 'string') return;
    if (!shouldConsumeDurabilityWithUnbreaking(this.invState.enchants, itemId)) return;
    const { next, broken } = damageItemDurability(this.invState.durability, itemId, amount);
    if (next === this.invState.durability) return;
    this.invState = { ...this.invState, durability: next };
    if (broken) {
      const removed = consumeItemFromInventory(this.invState, itemId, 1);
      if (removed) this.invState = removed;
      soundEngine.playToolBreak();
      this.updateHandVisual();
      this.updateLeftHandVisual();
    }
  }

  private wearEquipmentSlot(slot: ArmorSlotKey | 'offhand', amount = 1) {
    const equipped = this.invState.equipment[slot];
    if (!equipped || typeof equipped !== 'string') return;
    if (!shouldConsumeDurabilityWithUnbreaking(this.invState.enchants, equipped)) return;
    const { next, broken } = damageItemDurability(this.invState.durability, equipped, amount);
    if (next === this.invState.durability) return;
    this.invState = { ...this.invState, durability: next };
    if (broken) {
      this.invState = {
        ...this.invState,
        equipment: { ...this.invState.equipment, [slot]: null },
      };
      soundEngine.playToolBreak();
      this.updateLeftHandVisual();
    }
  }

  private damagePlayer(amount: number, blockable = true, bypassArmor = false) {
    if (this.gameState !== 'playing' || this.gameMode === 'creative') return;
    const { finalDamage: baseDmg, blocked } = bypassArmor
      ? { finalDamage: amount, blocked: false }
      : computeDamageAfterArmorAndShield(
          amount,
          this.invState.equipment,
          this.isBlocking,
          blockable
        );
    const protBonus = bypassArmor
      ? 0
      : getEnchantedArmorBonus(this.invState.enchants, Object.values(this.invState.equipment));
    const finalDamage =
      baseDmg > 0 && !blocked && protBonus > 0
        ? Math.max(1, Math.round(baseDmg * Math.max(0.4, 1 - protBonus * 0.035)))
        : baseDmg;
    if (blocked) {
      this.wearEquipmentSlot('offhand', 1);
      soundEngine.playShieldBlock();
      this.shakeTrauma = Math.min(0.32, this.shakeTrauma + 0.16);
      this.spawnParticles(this.camera.position.x, this.camera.position.y - 0.1, this.camera.position.z - 0.6, 5, 0.9, 0.85, 0.4, 3.0, 6, 0.06, 0.25);
    } else if (!bypassArmor && finalDamage > 0) {
      const wornSlots = (['helmet', 'chestplate', 'leggings', 'boots'] as ArmorSlotKey[]).filter(
        (s) => Boolean(this.invState.equipment[s])
      );
      if (wornSlots.length > 0) {
        this.wearEquipmentSlot(wornSlots[Math.floor(Math.random() * wornSlots.length)], 1);
      }
    }
    if (finalDamage <= 0) {
      this.emitHUD();
      return;
    }
    this.hp = Math.max(0, Math.round((this.hp - finalDamage) * 2) / 2);
    this.shakeTrauma = Math.min(1, this.shakeTrauma + (blocked ? 0.18 : 0.55));
    soundEngine.playPlayerHurt();
    this.callbacks.onDamageFlash();
    if (this.hp <= 0) {
      this.waypoints = mergeDeathWaypoint(
        this.waypoints,
        this.camera.position.x,
        this.camera.position.y - this.playerHeight,
        this.camera.position.z
      );
      this.setState('gameover');
    } else {
      this.emitHUD();
    }
  }

  private handleWorldInteraction(button: number, clientX?: number, clientY?: number) {
    if (button === 0) this.swingTimer = 0.24;
    const raycaster = new THREE.Raycaster();
    this.getScreenRayDir(clientX, clientY, _rayDir);
    const eyePos = _vec3B.set(this.camera.position.x, this.getRenderEyeY(), this.camera.position.z);
    raycaster.set(eyePos, _rayDir);
    raycaster.far = 6;

    // 1. Check Mob Entity hit/interact
    let hitMob: MobEntity | null = null;
    let bestDist = Infinity;
    for (const mob of this.entities) {
      if (mob.state === 'ko') continue;
      _box.setFromObject(mob.group);
      const hitPt = raycaster.ray.intersectBox(_box, _vec3A);
      if (hitPt) {
        const d = eyePos.distanceTo(hitPt);
        if (d < bestDist) {
          bestDist = d;
          hitMob = mob;
        }
      }
    }

    if (hitMob) {
      if (button === 0) {
        const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
        const baseDmg = activeId ? ITEM_MAP.get(activeId)?.damage ?? 2 : 2;
        const enchantBonus = getEnchantedWeaponBonusDamage(this.invState.enchants, activeId);
        const levelBonus = getCombatBonusFromLevel(this.level);
        const isCrit = !this.onGround && this.playerVel.y < -0.5;
        const dmg = Number(((baseDmg + enchantBonus + levelBonus) * (isCrit ? 1.4 : 1)).toFixed(1));
        if (activeId) this.wearTool(activeId, 1);
        hitMob.hp -= dmg;
        hitMob.hurtFlash = 0.16;
        hitMob.velY = isBossMobType(hitMob.type) ? 2.1 : 4.2;
        if (this.gameMode !== 'creative') {
          this.food = Math.max(0, this.food - EXHAUSTION_COSTS.attack);
        }
        this.emitSculkVibration(0.8, hitMob.group.position.x, hitMob.group.position.y, hitMob.group.position.z);
        this.hitstopTimer = 0.038;
        this.slashTimer = 0.18;
        soundEngine.playSwordSwish(getWeaponSwishTier(activeId));
        soundEngine.playHit();
        this.spawnParticles(hitMob.group.position.x, hitMob.group.position.y + 0.85, hitMob.group.position.z, isCrit ? 12 : 8, 0.96, 0.25, 0.2, 4.4);
        this.addDamagePopup(
          hitMob.group.position.x,
          hitMob.group.position.y + (isBossMobType(hitMob.type) ? 2.4 : 1.5),
          hitMob.group.position.z,
          `-${Number.isInteger(dmg) ? dmg : dmg.toFixed(1)}${isCrit ? '!' : ''}`,
          isCrit ? '#fde047' : '#ffffff',
          isCrit
        );
        if (hitMob.hp <= 0) {
          hitMob.state = 'ko';
          hitMob.koTimer = 0.35;
          this.mobsDefeated++;
          this.awardXp(isBossMobType(hitMob.type) ? 45 : 7, hitMob.group.position);
          this.emitHUD();
        }
      } else if (button === 2) {
        const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
        if (hitMob.type === 'villager') {
          this.activeVillagerProfession = hitMob.profession ?? getProfessionFromSeed(hitMob.id);
          this.setState('trading');
          this.emitHUD();
        } else if (!hitMob.tamed && isTamingItem(hitMob.type, activeId)) {
          const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, activeId!, 1);
          if (consumed) {
            this.invState = consumed;
            hitMob.tamed = true;
            hitMob.isSitting = false;
            hitMob.maxHp = 20;
            hitMob.hp = 20;
            if (hitMob.collarMesh) hitMob.collarMesh.visible = true;
            soundEngine.playTame();
            this.spawnParticles(hitMob.group.position.x, hitMob.group.position.y + 0.9, hitMob.group.position.z, 10, 0.98, 0.25, 0.38, 2.5, -2.5, 0.12, 0.9);
            this.addDamagePopup(hitMob.group.position.x, hitMob.group.position.y + 1.35, hitMob.group.position.z, 'Đã thuần hóa!', '#f87171', true);
            this.updateHandVisual();
            this.emitHUD();
          }
        } else if (hitMob.tamed && hitMob.hp < hitMob.maxHp && isPetHealItem(hitMob.type, activeId)) {
          const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, activeId!, 1);
          if (consumed) {
            this.invState = consumed;
            hitMob.hp = Math.min(hitMob.maxHp, hitMob.hp + 5);
            soundEngine.playTame();
            this.spawnParticles(hitMob.group.position.x, hitMob.group.position.y + 0.9, hitMob.group.position.z, 8, 0.29, 0.87, 0.5, 1.8, -2.2, 0.12, 0.8);
            this.addDamagePopup(hitMob.group.position.x, hitMob.group.position.y + 1.3, hitMob.group.position.z, 'Hồi +5 máu', '#4ade80', false);
            this.updateHandVisual();
            this.emitHUD();
          }
        } else if (hitMob.isBaby && activeId && getBreedingFood(hitMob.type).includes(activeId)) {
          const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, activeId, 1);
          if (consumed) {
            this.invState = consumed;
            hitMob.isBaby = false;
            hitMob.group.scale.setScalar(1);
            soundEngine.playTame();
            this.spawnParticles(hitMob.group.position.x, hitMob.group.position.y + 0.8, hitMob.group.position.z, 9, 0.4, 0.94, 0.55, 2.0, -2.0, 0.11, 0.8);
            this.addDamagePopup(hitMob.group.position.x, hitMob.group.position.y + 1.25, hitMob.group.position.z, 'Trưởng thành!', '#86efac', true);
            this.updateHandVisual();
            this.emitHUD();
          }
        } else if (
          canBreedMobWithItem(hitMob.type, activeId, Boolean(hitMob.tamed), Boolean(hitMob.isBaby)) &&
          (hitMob.breedCooldown ?? 0) <= 0
        ) {
          const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, activeId!, 1);
          if (consumed) {
            this.invState = consumed;
            if (hitMob.tamed && hitMob.hp < hitMob.maxHp) {
              hitMob.hp = Math.min(hitMob.maxHp, hitMob.hp + 4);
            }
            hitMob.loveTimer = 22;
            soundEngine.playTame();
            this.spawnParticles(hitMob.group.position.x, hitMob.group.position.y + 1.0, hitMob.group.position.z, 8, 0.98, 0.38, 0.65, 1.8, -2.2, 0.12, 0.9);
            // Pair with another in-love same species within 8 blocks to spawn a baby!
            const partner = this.entities.find(
              (other) =>
                other.id !== hitMob!.id &&
                other.state !== 'ko' &&
                other.type === hitMob!.type &&
                !other.isBaby &&
                (other.loveTimer ?? 0) > 0 &&
                other.group.position.distanceTo(hitMob!.group.position) < 8
            );
            if (partner) {
              hitMob.loveTimer = 0;
              partner.loveTimer = 0;
              hitMob.breedCooldown = 30;
              partner.breedCooldown = 30;
              const bx = (hitMob.group.position.x + partner.group.position.x) * 0.5;
              const by = Math.max(hitMob.group.position.y, partner.group.position.y);
              const bz = (hitMob.group.position.z + partner.group.position.z) * 0.5;
              this.spawnMob(bx, by, bz, hitMob.type, hitMob.variant, { isBaby: true, tamed: hitMob.tamed });
              this.addDamagePopup(bx, by + 1.3, bz, '+1 Con non!', '#f9a8d4', true);
            }
            this.updateHandVisual();
            this.emitHUD();
          }
        } else if (hitMob.tamed && (hitMob.type === 'wolf' || hitMob.type === 'fox')) {
          hitMob.isSitting = !hitMob.isSitting;
          if (hitMob.isSitting) hitMob.dir.set(0, 0, 0);
          soundEngine.playTame();
          this.addDamagePopup(
            hitMob.group.position.x,
            hitMob.group.position.y + 1.2,
            hitMob.group.position.z,
            hitMob.isSitting ? 'Ngồi nghỉ' : 'Đi theo!',
            '#93c5fd',
            false
          );
          this.emitHUD();
        }
      }
      return;
    }

    // 2. Fast O(1) 3D DDA Voxel Raycast (zero triangle-mesh overhead)
    const activeIdForRay = this.invState.toolbarSlots[this.invState.activeSlot];
    const hit = raycastVoxel(
      this.camera.position.x,
      this.getRenderEyeY(),
      this.camera.position.z,
      _rayDir.x,
      _rayDir.y,
      _rayDir.z,
      6,
      this.getGlobalBlock,
      (id) => id !== BLOCKS.AIR && (!isWaterBlock(id) || activeIdForRay === 'bucket')
    );
    if (!hit) {
      if (button === 0) {
        soundEngine.playSwordSwish(getWeaponSwishTier(activeIdForRay));
        if (isSwordItem(activeIdForRay)) {
          this.slashTimer = 0.18;
        }
        return;
      }
      if (button === 2) {
        const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
        if (activeId === 'bow' && this.tryShootPlayerBow()) return;
        const def = activeId !== null ? ITEM_MAP.get(activeId) : undefined;
        if (def?.type === 'food' && canEatFoodItem(this.hp, this.maxHp, this.food, this.maxFood)) {
          this.tryEatFood();
          return;
        }
        if (this.invState.equipment.offhand) {
          this.isBlocking = true;
          this.emitHUD();
        }
      }
      return;
    }

    const norm = _vec3C.set(hit.nx, hit.ny, hit.nz);
    const hitPt = _vec3B.set(hit.px, hit.py, hit.pz);

    if (button === 0) {
      const bx = hit.bx;
      const by = hit.by;
      const bz = hit.bz;
      const bId = hit.blockId as BlockId;
      if (bId === BLOCKS.AIR || bId === BLOCKS.BEDROCK || isWaterBlock(bId)) return;

      const activeTool = this.invState.toolbarSlots[this.invState.activeSlot];
      if (bId === DEEP_DARK_BLOCK_IDS.BELL) {
        soundEngine.playBellChime(1.0);
        this.spawnParticles(bx + 0.5, by + 0.5, bz + 0.5, 10, 0.98, 0.86, 0.24, 3.2, -1.5, 0.09, 0.65);
        this.emitSculkVibration(2.5, bx + 0.5, by + 0.5, bz + 0.5);
        this.shakeTrauma = Math.min(0.16, this.shakeTrauma + 0.06);
        return;
      }
      if (bId === BLOCKS.TNT) {
        this.setGlobalBlock(bx, by, bz, BLOCKS.AIR);
        if (activeTool === 'pickaxe' || activeTool === 'iron_pickaxe' || activeTool === 'diamond_pickaxe') {
          this.spawnDrop(bx, by, bz, BLOCKS.TNT);
        } else {
          this.igniteTNT(bx, by, bz);
        }
        this.resetMining();
        this.emitHUD();
        return;
      }

      // Flora/torch/lily pads shatter instantly; solid blocks show progressive cracks on hold (and chip cleanly per click!)
      const duration = getMiningDuration(bId, activeTool) / getEnchantedMiningMultiplier(this.invState.enchants, activeTool);
      const key = `${bx},${by},${bz}`;
      if (duration <= 0.08) {
        this.breakBlockAt(bx, by, bz, bId);
      } else {
        if (this.mineCoordKey !== key) {
          this.mineCoordKey = key;
          this.mineProgress = Math.min(0.45, 0.25 / duration);
        } else {
          this.mineProgress += Math.min(0.45, 0.25 / duration);
        }
        const [pr, pg, pb] = getBlockSampleColor(bId);
        this.spawnParticles(hitPt.x, hitPt.y, hitPt.z, 4, pr, pg, pb, 2.8, 12, 0.07, 0.35);
        soundEngine.playMineHit(classifyBlockSoundMaterial(bId), this.mineProgress);
        if (this.mineProgress >= 1) {
          this.breakBlockAt(bx, by, bz, bId);
        } else {
          this.updateCrackOverlay(bx, by, bz, this.mineProgress);
        }
      }
      this.emitHUD();
    } else if (button === 2) {
      const targetX = hit.bx;
      const targetY = hit.by;
      const targetZ = hit.bz;
      const targetB = hit.blockId;
      if (targetB === BLOCKS.CRAFTING_TABLE) {
        this.setState('crafting');
        return;
      }
      if (targetB === BLOCKS.ENCHANT_TABLE) {
        this.setState('enchanting');
        return;
      }
      if (targetB === BLOCKS.FURNACE || targetB === BLOCKS.FURNACE_LIT) {
        this.openFurnace(this.dimKey(`${targetX},${targetY},${targetZ}`));
        return;
      }
      if (targetB === BLOCKS.CHEST) {
        this.openChest(`${targetX},${targetY},${targetZ}`);
        return;
      }
      if (targetB === DEEP_DARK_BLOCK_IDS.BELL) {
        soundEngine.playBellChime(1.0);
        this.spawnParticles(targetX + 0.5, targetY + 0.5, targetZ + 0.5, 12, 0.98, 0.86, 0.24, 3.4, -1.4, 0.09, 0.72);
        this.emitSculkVibration(2.5, targetX + 0.5, targetY + 0.5, targetZ + 0.5);
        this.shakeTrauma = Math.min(0.16, this.shakeTrauma + 0.06);
        return;
      }
      if (targetB === BLOCKS.WOOD_DOOR) {
        this.setGlobalBlock(targetX, targetY, targetZ, BLOCKS.WOOD_DOOR_OPEN);
        soundEngine.playDoor(true);
        return;
      }
      if (targetB === BLOCKS.WOOD_DOOR_OPEN) {
        this.setGlobalBlock(targetX, targetY, targetZ, BLOCKS.WOOD_DOOR);
        soundEngine.playDoor(false);
        return;
      }
      if (targetB === BLOCKS.CUSHION) {
        // Right-click plush cushion to sit down & gently recover HP!
        this.isSitting = !this.isSitting;
        if (this.isSitting) {
          this.camera.position.set(targetX + 0.5, targetY + 1.25, targetZ + 0.5);
          this.playerVel.set(0, 0, 0);
        }
        this.emitHUD();
        return;
      }
      if (targetB === BLOCKS.SIGN_POST) {
        this.editingSignKey = this.dimKey(`${targetX},${targetY},${targetZ}`);
        this.setState('sign');
        return;
      }
      if (targetB === BLOCKS.TNT) {
        this.igniteTntAt(targetX, targetY, targetZ);
        const aId = this.invState.toolbarSlots[this.invState.activeSlot];
        if (aId === 'flint_steel') this.wearTool('flint_steel', 1);
        return;
      }
      if (targetB === BLOCKS.BED) {
        // Sleep in Bed: advance to crisp bright morning, restore HP & SAVE respawn point!
        this.spawnX = targetX;
        this.spawnY = targetY + 1;
        this.spawnZ = targetZ;
        const nextDay = Math.floor(this.timeOfDay / (Math.PI * 2)) + 1;
        this.timeOfDay = nextDay * Math.PI * 2 + 0.55;
        this.hp = this.maxHp;
        this.food = this.maxFood;
        soundEngine.playSleep();
        this.spawnParticles(targetX + 0.5, targetY + 1.0, targetZ + 0.5, 10, 0.98, 0.88, 0.45, 2.0, -1.5, 0.1, 0.9);
        this.saveNow();
        this.emitHUD();
        return;
      }

      // Check clicking near an existing boat or minecart to mount it!
      if (this.ridingVehicleId === null) {
        for (const v of this.vehicles) {
          if (v.group.position.distanceTo(hitPt) < 1.8) {
            this.ridingVehicleId = v.id;
            this.emitHUD();
            return;
          }
        }
      }

      const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
      if (activeId === 'bow' && this.tryShootPlayerBow()) return;
      if (activeId === 'snowball' || activeId === 'dynamite') {
        this.throwItem(activeId);
        return;
      }
      if (activeId === 'boat') {
        const px = targetX + norm.x;
        const py = targetY + norm.y;
        const pz = targetZ + norm.z;
        const waterHere = isWaterBlock(targetB) || isWaterBlock(this.getGlobalBlock(px, py - 1, pz)) || isWaterBlock(this.getGlobalBlock(px, py, pz));
        if (waterHere) {
          if (this.gameMode !== 'creative') {
            const consumed = consumeItemFromInventory(this.invState, 'boat', 1);
            if (!consumed) return;
            this.invState = consumed;
          }
          this.spawnVehicle('boat', targetX + 0.5, (isWaterBlock(targetB) ? targetY : py) + 0.82, targetZ + 0.5);
          this.updateHandVisual();
          return;
        }
      }
      if (activeId === 'minecart' && targetB === BLOCKS.RAIL) {
        if (this.gameMode !== 'creative') {
          const consumed = consumeItemFromInventory(this.invState, 'minecart', 1);
          if (!consumed) return;
          this.invState = consumed;
        }
        this.spawnVehicle('minecart', targetX + 0.5, targetY + 0.08, targetZ + 0.5);
        this.updateHandVisual();
        return;
      }

      // Hoe: till Dirt / Grass into Farmland!
      if (isHoeTool(activeId) && canTillBlock(targetB) && this.getGlobalBlock(targetX, targetY + 1, targetZ) === BLOCKS.AIR) {
        let nearWater = this.weather !== 'clear';
        for (let dx = -4; dx <= 4 && !nearWater; dx++) {
          for (let dz = -4; dz <= 4 && !nearWater; dz++) {
            if (isWaterBlock(this.getGlobalBlock(targetX + dx, targetY, targetZ + dz))) nearWater = true;
          }
        }
        this.setGlobalBlock(targetX, targetY, targetZ, nearWater ? BLOCKS.FARMLAND_WET : BLOCKS.FARMLAND);
        this.wearTool(activeId, 1);
        soundEngine.playMineHit('dirt', 0.5);
        this.spawnParticles(targetX + 0.5, targetY + 1.0, targetZ + 0.5, 6, 0.48, 0.32, 0.18, 2.2, 10, 0.08, 0.4);
        this.emitHUD();
        return;
      }

      // Plant Wheat Seeds on Farmland!
      if (activeId === 'wheat_seeds' && isFarmlandBlock(targetB) && this.getGlobalBlock(targetX, targetY + 1, targetZ) === BLOCKS.AIR) {
        const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, 'wheat_seeds', 1);
        if (consumed) {
          this.invState = consumed;
          this.setGlobalBlock(targetX, targetY + 1, targetZ, BLOCKS.WHEAT_0);
          soundEngine.playPlace('grass');
          this.updateHandVisual();
          this.emitHUD();
        }
        return;
      }

      // Bone Meal: accelerate wheat growth!
      if (isBoneMealItem(activeId) && isWheatCropBlock(targetB)) {
        const nextStage = applyBoneMealToCrop(targetB);
        if (nextStage !== null) {
          const consumed = this.gameMode === 'creative' ? this.invState : consumeItemFromInventory(this.invState, 'bone', 1);
          if (consumed) {
            this.invState = consumed;
            this.setGlobalBlock(targetX, targetY, targetZ, nextStage);
            soundEngine.playPlace('grass');
            this.spawnParticles(targetX + 0.5, targetY + 0.45, targetZ + 0.5, 9, 0.35, 0.92, 0.45, 2.0, 2, 0.08, 0.55);
            this.updateHandVisual();
            this.emitHUD();
          }
        }
        return;
      }

      // Right-click mature wheat: harvest directly & replant stage 0!
      if (targetB === BLOCKS.WHEAT_3 && !this.isCrouching) {
        const outcome = getCropReplantOutcome(targetB);
        if (outcome) {
          for (const d of outcome.drops) {
            this.invState = addItemToInventory(this.invState, d.itemId, d.count);
          }
          this.setGlobalBlock(targetX, targetY, targetZ, outcome.replantedBlock);
          this.spawnParticles(targetX + 0.5, targetY + 0.55, targetZ + 0.5, 8, 0.95, 0.82, 0.25, 2.2, 6, 0.08, 0.5);
          this.awardXp(1);
          soundEngine.playPickup();
          this.updateHandVisual();
          this.emitHUD();
        }
        return;
      }

      // Flint & Steel on Obsidian: ignite Nether Portal!
      if (activeId === 'flint_steel' && targetB === BLOCKS.OBSIDIAN) {
        const px = targetX + norm.x;
        const py = targetY + norm.y;
        const pz = targetZ + norm.z;
        if (this.getGlobalBlock(px, py, pz) === BLOCKS.AIR) {
          for (let dy = 0; dy < 3; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const cx = px + dx;
              const cy = py + dy;
              if (this.getGlobalBlock(cx, cy, pz) === BLOCKS.AIR) {
                const hasFrameSide =
                  this.getGlobalBlock(cx, cy - 1, pz) === BLOCKS.OBSIDIAN ||
                  this.getGlobalBlock(cx, cy - 1, pz) === BLOCKS.NETHER_PORTAL;
                if (dx === 0 || hasFrameSide) {
                  this.setGlobalBlock(cx, cy, pz, BLOCKS.NETHER_PORTAL, true, true);
                }
              }
            }
          }
          this.rebuildChunkMesh(Math.floor(px / CHUNK_SIZE), Math.floor(pz / CHUNK_SIZE));
          this.wearTool('flint_steel', 1);
          soundEngine.playPortal();
          this.spawnParticles(px + 0.5, py + 0.8, pz + 0.5, 14, 0.72, 0.25, 0.96, 3.0, -2.0, 0.12, 0.8);
          this.emitHUD();
        }
        return;
      }

      const def = activeId !== null ? ITEM_MAP.get(activeId) : undefined;
      if (!def) {
        if (this.invState.equipment.offhand) {
          this.isBlocking = true;
          this.emitHUD();
        }
        return;
      }

      // Bucket scooping water or lava!
      if (activeId === 'bucket') {
        const px = targetX + norm.x;
        const py = targetY + norm.y;
        const pz = targetZ + norm.z;
        const checkId = getFluidKind(this.getGlobalBlock(px, py, pz)) ? this.getGlobalBlock(px, py, pz) : targetB;
        const fx = getFluidKind(this.getGlobalBlock(px, py, pz)) ? px : targetX;
        const fy = getFluidKind(this.getGlobalBlock(px, py, pz)) ? py : targetY;
        const fz = getFluidKind(this.getGlobalBlock(px, py, pz)) ? pz : targetZ;
        const fk = getFluidKind(checkId);
        if (fk) {
          this.setGlobalBlock(fx, fy, fz, BLOCKS.AIR);
          this.fluidLevels.delete(`${fx},${fy},${fz}`);
          const consumed = consumeItemFromInventory(this.invState, 'bucket', 1);
          if (consumed) {
            this.invState = addItemToInventory(consumed, fk === 'lava' ? 'lava_bucket' : 'water_bucket', 1);
            soundEngine.playPickup();
            this.updateHandVisual();
            this.emitHUD();
          }
          return;
        }
      }

      // Pouring water/lava bucket to create a flowing source block!
      if (activeId === 'water_bucket' || activeId === 'lava_bucket') {
        const px = targetX + norm.x;
        const py = targetY + norm.y;
        const pz = targetZ + norm.z;
        const consumed = consumeItemFromInventory(this.invState, activeId, 1);
        if (consumed) {
          this.invState = addItemToInventory(consumed, 'bucket', 1);
          this.fluidLevels.set(`${px},${py},${pz}`, 0);
          this.setGlobalBlock(px, py, pz, activeId === 'lava_bucket' ? BLOCKS.LAVA : BLOCKS.WATER);
          this.enqueueFluid(px, py, pz);
          this.placeBounce = 0.16;
          if (activeId === 'lava_bucket') {
            soundEngine.playPlace('nether');
          } else {
            soundEngine.playSplash();
          }
          this.updateHandVisual();
          this.emitHUD();
        }
        return;
      }

      if (def.type === 'food' && canEatFoodItem(this.hp, this.maxHp, this.food, this.maxFood)) {
        this.tryEatFood();
        return;
      }

      if (def.type === 'block') {
        const px = targetX + norm.x;
        const py = targetY + norm.y;
        const pz = targetZ + norm.z;

        // Lily pads place directly above water
        const placeY =
          isLilyPadBlock(def.id as number) && isWaterBlock(this.getGlobalBlock(targetX, targetY, targetZ))
            ? targetY + 1
            : py;
        const placeX = isLilyPadBlock(def.id as number) && placeY === targetY + 1 ? targetX : px;
        const placeZ = isLilyPadBlock(def.id as number) && placeY === targetY + 1 ? targetZ : pz;

        // Prevent placing inside player AABB
        const pMinX = this.camera.position.x - this.playerWidth / 2;
        const pMaxX = this.camera.position.x + this.playerWidth / 2;
        const pMinY = this.camera.position.y - this.playerHeight;
        const pMaxY = this.camera.position.y;
        const pMinZ = this.camera.position.z - this.playerWidth / 2;
        const pMaxZ = this.camera.position.z + this.playerWidth / 2;
        if (
          !(pMaxX <= placeX || pMinX >= placeX + 1 || pMaxY <= placeY || pMinY >= placeY + 1 || pMaxZ <= placeZ || pMinZ >= placeZ + 1)
        ) {
          return;
        }

        let placeBlockId = def.id as BlockId;
        if (placeBlockId === BLOCKS.TORCH && norm.y === 0) {
          if (norm.z === 1) placeBlockId = BLOCKS.WALL_TORCH_N;
          else if (norm.z === -1) placeBlockId = BLOCKS.WALL_TORCH_S;
          else if (norm.x === 1) placeBlockId = BLOCKS.WALL_TORCH_W;
          else if (norm.x === -1) placeBlockId = BLOCKS.WALL_TORCH_E;
        }

        if (this.gameMode !== 'creative') {
          const consumed = consumeItemFromInventory(this.invState, def.id, 1);
          if (!consumed) return;
          this.invState = consumed;
        }
        const placeYaw = _euler.setFromQuaternion(this.camera.quaternion, 'YXZ').y;
        const facing = yawToBlockFacing(placeYaw);
        if (
          isWalkableStairBlock(placeBlockId) ||
          placeBlockId === BLOCKS.WOOD_CHAIR ||
          placeBlockId === BLOCKS.STONE_BENCH ||
          placeBlockId === BLOCKS.SIGN_POST ||
          placeBlockId === BLOCKS.RAIL
        ) {
          this.blockFacing.set(this.dimKey(`${placeX},${placeY},${placeZ}`), facing);
        }
        this.setGlobalBlock(placeX, placeY, placeZ, placeBlockId);
        soundEngine.playPlace(classifyBlockSoundMaterial(placeBlockId));
        this.placeBounce = 0.16;
        this.updateHandVisual();
        if (placeBlockId === BLOCKS.SIGN_POST) {
          this.editingSignKey = this.dimKey(`${placeX},${placeY},${placeZ}`);
          this.setState('sign');
          return;
        }
        this.emitHUD();
        return;
      }

      // Holding a weapon/tool/raw item with a left-hand shield raises the shield on right-click!
      if (this.invState.equipment.offhand) {
        this.isBlocking = true;
        this.emitHUD();
      }
    }
  }

  private tryShootPlayerBow(): boolean {
    const consumed = consumeItemFromInventory(this.invState, 'arrow', 1);
    if (!consumed) return false;
    this.invState = consumed;
    this.camera.getWorldDirection(_rayDir);
    const start = this.camera.position.clone().addScaledVector(_rayDir, 0.7);
    const target = this.camera.position.clone().addScaledVector(_rayDir, 20);
    this.shootArrow(start, target, true);
    this.updateHandVisual();
    this.emitHUD();
    return true;
  }

  private tryEatFood() {
    if (this.eatTimer > 0) return;
    const activeId = this.invState.toolbarSlots[this.invState.activeSlot];
    const def = activeId !== null ? ITEM_MAP.get(activeId) : undefined;
    if (!def || def.type !== 'food' || !canEatFoodItem(this.hp, this.maxHp, this.food, this.maxFood)) return;
    const consumed = consumeItemFromInventory(this.invState, def.id, 1);
    if (!consumed) return;
    this.invState = consumed;
    this.hp = Math.min(this.maxHp, this.hp + (def.heal ?? 2));
    this.food = Math.min(this.maxFood, this.food + 3);
    this.eatTimer = this.eatDuration;
    this.eatParticleTimer = 0.04;
    this.eatColor =
      def.id === 'honeycomb'
        ? [0.96, 0.78, 0.18]
        : def.id === 'cooked_fish'
          ? [0.68, 0.82, 0.9]
          : def.id === 'rotten_flesh'
            ? [0.55, 0.42, 0.24]
            : def.id === 'bread'
              ? [0.88, 0.68, 0.34]
              : [0.76, 0.42, 0.24];
    soundEngine.playEat();
    const stillHoldingSame = this.invState.toolbarSlots[this.invState.activeSlot] === def.id;
    this.pendingEatHandRefresh = !stillHoldingSame;
    if (stillHoldingSame) {
      this.updateHandVisual();
    }
    this.emitHUD();
  }

  private isPlayerInWater(): boolean {
    const feetBlock = this.getGlobalBlock(
      this.camera.position.x,
      this.camera.position.y - this.playerHeight + 0.35,
      this.camera.position.z
    );
    return isWaterBlock(feetBlock);
  }

  private checkCollision(pos: THREE.Vector3): boolean {
    const w = this.playerWidth / 2 - 0.04;
    const minX = Math.floor(pos.x - w);
    const maxX = Math.floor(pos.x + w);
    const minY = Math.floor(pos.y - this.playerHeight + 0.01);
    const maxY = Math.floor(pos.y - 0.05);
    const minZ = Math.floor(pos.z - w);
    const maxZ = Math.floor(pos.z + w);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const b = this.getGlobalBlock(x, y, z);
          if (isPassableBlock(b)) continue;
          if (isLilyPadBlock(b)) {
            // Lily pads act as thin solid stepping stones at the top of water (y - 0.11)
            const footY = pos.y - this.playerHeight;
            if (footY < y - 0.05 && footY > y - 0.45) return true;
            continue;
          }
          return true;
        }
      }
    }
    return false;
  }

  private updatePlayer(dt: number) {
    const inWater = this.isPlayerInWater();
    const headBlock = this.getGlobalBlock(this.camera.position.x, this.camera.position.y - 0.1, this.camera.position.z);
    this.inWaterUnder = isWaterBlock(headBlock);

    // Detect if player is underground inside a dark cave (solid rock overhead & below surface)
    const pbx = Math.floor(this.camera.position.x);
    const pby = Math.floor(this.camera.position.y);
    const pbz = Math.floor(this.camera.position.z);
    const surfH = getTerrainHeightAt(pbx, pbz);
    let solidOverhead = 0;
    if (pby < surfH - 2) {
      for (let sy = pby + 1; sy <= Math.min(CHUNK_HEIGHT - 1, pby + 24); sy++) {
        const ob = this.getGlobalBlock(pbx, sy, pbz);
        if (ob !== BLOCKS.AIR && !isWaterBlock(ob) && ob !== BLOCKS.LAVA && !isNonSolidFlora(ob)) {
          solidOverhead++;
          if (solidOverhead >= 2) break;
        }
      }
    }
    this.inCave = solidOverhead >= 2;

    if (inWater && !this.wasInWater) {
      // Water entry splash burst!
      soundEngine.playSplash();
      this.spawnParticles(
        this.camera.position.x,
        this.camera.position.y - this.playerHeight + 0.65,
        this.camera.position.z,
        14,
        0.72,
        0.95,
        1.0,
        4.2,
        11,
        0.1,
        0.6
      );
    }
    this.wasInWater = inWater;

    const floorBlock = this.getGlobalBlock(
      this.camera.position.x,
      this.camera.position.y - this.playerHeight - 0.12,
      this.camera.position.z
    );
    const rawFeetBlock = this.getGlobalBlock(
      this.camera.position.x,
      this.camera.position.y - this.playerHeight + 0.25,
      this.camera.position.z
    );
    const rawChestBlock = this.getGlobalBlock(
      this.camera.position.x,
      this.camera.position.y - this.playerHeight + 1.05,
      this.camera.position.z
    );
    const onLadder = rawFeetBlock === BLOCKS.LADDER || rawChestBlock === BLOCKS.LADDER;
    const shiftHeld = this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight');
    const ctrlHeld = this.keysHeld.has('ControlLeft') || this.keysHeld.has('ControlRight');

    this.isCrouching = shiftHeld && !onLadder && !inWater && !this.isSitting;
    this.crouchBlend = THREE.MathUtils.lerp(this.crouchBlend, this.isCrouching ? 1 : 0, 1 - Math.exp(-16 * dt));

    // Vehicle riding mode (Boat on water / Minecart on rails)
    if (this.ridingVehicleId !== null) {
      const v = this.vehicles.find((item) => item.id === this.ridingVehicleId);
      if (!v) {
        this.ridingVehicleId = null;
      } else {
        this.camera.getWorldDirection(_vec3A);
        _vec3A.y = 0;
        if (_vec3A.lengthSq() > 0.0001) _vec3A.normalize();
        const fwd = (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp') ? 1 : 0) - (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown') ? 1 : 0);
        const speed = v.kind === 'boat' ? 9.5 : 12.2;
        if (fwd !== 0) {
          v.vel.x = THREE.MathUtils.lerp(v.vel.x, _vec3A.x * fwd * speed, 1 - Math.exp(-5 * dt));
          v.vel.z = THREE.MathUtils.lerp(v.vel.z, _vec3A.z * fwd * speed, 1 - Math.exp(-5 * dt));
        } else {
          v.vel.x *= Math.exp(-2.8 * dt);
          v.vel.z *= Math.exp(-2.8 * dt);
        }
        const nx = v.group.position.x + v.vel.x * dt;
        const nz = v.group.position.z + v.vel.z * dt;
        if (v.kind === 'boat') {
          const under = this.getGlobalBlock(nx, v.group.position.y - 0.5, nz);
          const atBody = this.getGlobalBlock(nx, v.group.position.y + 0.1, nz);
          if (isPassableBlock(atBody) && (isWaterBlock(under) || isWaterBlock(this.getGlobalBlock(nx, v.group.position.y - 0.2, nz)))) {
            v.group.position.x = nx;
            v.group.position.z = nz;
            if (Math.hypot(v.vel.x, v.vel.z) > 1.2 && Math.random() < 0.35) {
              this.spawnParticles(nx, v.group.position.y + 0.05, nz, 2, 0.78, 0.96, 1, 2.0, 6, 0.07, 0.38);
            }
          } else {
            v.vel.set(0, 0, 0);
          }
        } else {
          const railAhead = this.getGlobalBlock(nx, Math.floor(v.group.position.y), nz) === BLOCKS.RAIL;
          if (railAhead) {
            v.group.position.x = nx;
            v.group.position.z = nz;
            if (Math.hypot(v.vel.x, v.vel.z) > 2.2 && Math.random() < 0.25) {
              this.spawnParticles(nx, v.group.position.y + 0.15, nz, 2, 1, 0.85, 0.3, 2.4, 8, 0.06, 0.25);
            }
          } else {
            v.vel.set(0, 0, 0);
          }
        }
        if (Math.hypot(v.vel.x, v.vel.z) > 0.3) {
          v.yaw = Math.atan2(v.vel.x, v.vel.z);
          v.group.rotation.y = v.yaw;
        }
        this.camera.position.set(v.group.position.x, v.group.position.y + this.playerHeight - 0.18, v.group.position.z);
        this.playerVel.set(0, 0, 0);
        this.peakAirY = null;
        this.onGround = true;
        return;
      }
    }

    if (this.wardenSpawnCooldown > 0) this.wardenSpawnCooldown = Math.max(0, this.wardenSpawnCooldown - dt);
    if (this.sculkNoiseLevel > 0) this.sculkNoiseLevel = Math.max(0, this.sculkNoiseLevel - dt * 0.22);

    const isSprinting =
      ctrlHeld &&
      (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) &&
      !inWater &&
      !this.isCrouching &&
      canSprintWithFood(this.food, this.gameMode === 'creative');
    const isMovingHoriz =
      this.keysHeld.has('KeyW') ||
      this.keysHeld.has('KeyS') ||
      this.keysHeld.has('KeyA') ||
      this.keysHeld.has('KeyD') ||
      Math.abs(this.mobileMoveX) > 0.1 ||
      Math.abs(this.mobileMoveY) > 0.1;
    if (this.gameMode !== 'creative') {
      if (isSprinting) {
        this.food = Math.max(0, this.food - EXHAUSTION_COSTS.sprintPerSec * dt);
        this.emitSculkVibration(0.6 * dt, this.camera.position.x, this.camera.position.y - 1.2, this.camera.position.z);
      } else if (inWater && isMovingHoriz) {
        this.food = Math.max(0, this.food - EXHAUSTION_COSTS.swimPerSec * dt);
      }
      if (this.food >= 8 && this.hp < this.maxHp) {
        this.foodHealTimer += dt;
        if (this.foodHealTimer >= 4.2) {
          this.foodHealTimer = 0;
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
      } else {
        this.foodHealTimer = 0;
      }
    } else {
      this.foodHealTimer = 0;
    }
    this.inWeb = rawFeetBlock === BLOCKS.COBWEB || rawChestBlock === BLOCKS.COBWEB;

    const rawSpeed = computePlayerMoveSpeed({
      inWater,
      isSprinting,
      isCrouching: this.isCrouching,
      onMud: floorBlock === BLOCKS.MUD || floorBlock === BLOCKS.SOUL_SAND,
      onIce: floorBlock === BLOCKS.PACKED_ICE,
      onBlueIce: floorBlock === BLOCKS.ICE || floorBlock === BLOCKS.BLUE_ICE,
      inCobweb: this.inWeb,
    });
    const baseSpeed = this.isFlying ? rawSpeed * 1.9 : rawSpeed;

    const targetFov = isSprinting ? 77 : this.isCrouching ? 69 : 72;
    if (Math.abs(this.currentFov - targetFov) > 0.05) {
      this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, 1 - Math.exp(-10 * dt));
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.getWorldDirection(_vec3A);
    _vec3A.y = 0;
    if (_vec3A.lengthSq() > 0.0001) _vec3A.normalize();
    _vec3B.set(-_vec3A.z, 0, _vec3A.x);

    this.playerDir.set(0, 0, 0);
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) this.playerDir.add(_vec3A);
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) this.playerDir.sub(_vec3A);
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) this.playerDir.sub(_vec3B);
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) this.playerDir.add(_vec3B);
    if (Math.abs(this.mobileMoveY) > 0.05) this.playerDir.addScaledVector(_vec3A, -this.mobileMoveY);
    if (Math.abs(this.mobileMoveX) > 0.05) this.playerDir.addScaledVector(_vec3B, this.mobileMoveX);
    if (this.playerDir.lengthSq() > 1) this.playerDir.normalize();

    if (this.isSitting) {
      if (this.playerDir.lengthSq() > 0.02 || this.keysHeld.has('Space') || this.mobileJumpHeld) {
        this.isSitting = false;
      } else {
        this.sitHealTimer += dt;
        if (this.sitHealTimer >= 3.2 && this.hp < this.maxHp) {
          this.sitHealTimer = 0;
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
        this.playerDir.set(0, 0, 0);
      }
    }

    const moveX = this.playerDir.x * baseSpeed * dt;
    const moveZ = this.playerDir.z * baseSpeed * dt;
    if (this.playerDir.lengthSq() > 0.01) {
      this.playerWalkCycle += dt * (isSprinting ? 10.6 : this.isCrouching ? 5.2 : 7.6);
    }

    const guardLedge = this.isCrouching && this.onGround && this.hasGroundSupportAt(this.camera.position.x, this.camera.position.z);

    if (moveX !== 0) {
      this.camera.position.x += moveX;
      if (this.checkCollision(this.camera.position)) {
        // Auto step-up onto 1-block ledge or lily pad if head clear
        this.camera.position.y += 1.02;
        if (this.checkCollision(this.camera.position)) {
          this.camera.position.y -= 1.02;
          this.camera.position.x -= moveX;
        }
      } else if (guardLedge && !this.hasGroundSupportAt(this.camera.position.x, this.camera.position.z)) {
        this.camera.position.x -= moveX;
      }
    }
    if (moveZ !== 0) {
      this.camera.position.z += moveZ;
      if (this.checkCollision(this.camera.position)) {
        this.camera.position.y += 1.02;
        if (this.checkCollision(this.camera.position)) {
          this.camera.position.y -= 1.02;
          this.camera.position.z -= moveZ;
        }
      } else if (guardLedge && !this.hasGroundSupportAt(this.camera.position.x, this.camera.position.z)) {
        this.camera.position.z -= moveZ;
      }
    }

    const jumpHeld = this.keysHeld.has('Space') || this.mobileJumpHeld;
    if (this.isFlying) {
      const targetVy = jumpHeld ? 7.8 : shiftHeld ? -7.8 : 0;
      this.playerVel.y = THREE.MathUtils.lerp(this.playerVel.y, targetVy, 1 - Math.exp(-12 * dt));
    } else if (onLadder) {
      if (jumpHeld || this.keysHeld.has('KeyW') || this.mobileMoveY < -0.35) {
        this.playerVel.y = 4.2;
      } else if (shiftHeld) {
        this.playerVel.y = -3.8;
      } else {
        this.playerVel.y = 0;
      }
    } else if (inWater) {
      this.playerVel.y = jumpHeld ? 3.7 : Math.max(-1.85, this.playerVel.y - 7 * dt);
    } else {
      this.playerVel.y -= 22 * dt;
    }

    if (this.playerVel.y < -1) {
      this.lastFallSpeed = Math.max(this.lastFallSpeed, -this.playerVel.y);
    }

    const yStep = this.playerVel.y * dt;
    this.camera.position.y += yStep;
    if (!this.onGround && !this.isFlying && !onLadder && !inWater) {
      if (this.peakAirY === null || this.camera.position.y > this.peakAirY) {
        this.peakAirY = this.camera.position.y;
      }
    } else if (inWater || this.isFlying || onLadder) {
      this.peakAirY = null;
    }

    if (this.checkCollision(this.camera.position)) {
      if (this.playerVel.y < 0) {
        if (!this.wasOnGround && this.lastFallSpeed > 3.2) {
          const landMat = inWater ? 'water' : classifyBlockSoundMaterial(floorBlock);
          soundEngine.playLand(Math.min(1.25, this.lastFallSpeed / 12), landMat);
          this.lastFallSpeed = 0;
        }
        if (this.peakAirY !== null) {
          const fallDist = this.peakAirY - this.camera.position.y;
          const fallDmg = computeFallDamage(
            fallDist,
            this.gameMode === 'creative',
            this.isFlying,
            inWater,
            floorBlock === BLOCKS.HAY_BALE
          );
          if (fallDmg > 0) {
            this.damagePlayer(fallDmg, false);
          }
          this.peakAirY = null;
        }
        this.onGround = true;
        this.wasOnGround = true;
        if (this.isFlying && shiftHeld) this.isFlying = false;
        this.coyoteTimer = 0.1;
        const feetY = this.camera.position.y - this.playerHeight;
        const blockY = Math.floor(feetY + 0.45);
        const hitBlock = this.getGlobalBlock(this.camera.position.x, blockY, this.camera.position.z);
        if (isLilyPadBlock(hitBlock)) {
          this.camera.position.y = blockY - 0.05 + this.playerHeight;
        } else {
          this.camera.position.y = Math.floor(feetY) + 1 + this.playerHeight;
        }
      } else {
        this.camera.position.y -= yStep;
      }
      this.playerVel.y = 0;
    } else {
      this.onGround = false;
      this.wasOnGround = false;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.mobileJumpHeld && !this.isFlying && !inWater && (this.onGround || this.coyoteTimer > 0)) {
      this.jumpBuffer = Math.max(this.jumpBuffer, 0.08);
    }

    if (this.jumpBuffer > 0 && !this.isFlying) {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      if ((this.onGround || this.coyoteTimer > 0) && !inWater) {
        this.playerVel.y = 8.4;
        this.onGround = false;
        this.wasOnGround = false;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        if (this.gameMode !== 'creative') {
          this.food = Math.max(0, this.food - EXHAUSTION_COSTS.jump);
        }
        this.emitSculkVibration(0.9, this.camera.position.x, this.camera.position.y - this.playerHeight, this.camera.position.z);
        soundEngine.playJump(false);
      }
    }

    // Distance-synced material footsteps (with cave echo) & viewmodel bob
    const horizMoved = Math.hypot(moveX, moveZ);
    if (horizMoved > 0 && (this.onGround || inWater)) {
      this.stepDist += horizMoved;
      if (this.stepDist > 1.85) {
        this.stepDist = 0;
        const surf = inWater ? 'water' : classifyBlockSoundMaterial(floorBlock);
        const stepVol = this.isCrouching ? 0.55 : isSprinting ? 1.15 : 1.0;
        soundEngine.playStep(surf, this.inCave, stepVol);
        if (inWater) {
          this.spawnParticles(this.camera.position.x, this.camera.position.y - this.playerHeight + 0.5, this.camera.position.z, 7, 0.72, 0.94, 1.0, 2.8, 9, 0.085, 0.48);
        }
      }
    }

    // Continuous water splashing spray while actively wading/swimming
    if (inWater && horizMoved > 0.01) {
      this.waterSplashTimer -= dt;
      if (this.waterSplashTimer <= 0) {
        this.waterSplashTimer = 0.22;
        this.spawnParticles(
          this.camera.position.x + (Math.random() - 0.5) * 0.4,
          this.camera.position.y - this.playerHeight + 0.52,
          this.camera.position.z + (Math.random() - 0.5) * 0.4,
          3,
          0.8,
          0.96,
          1.0,
          2.0,
          8,
          0.075,
          0.42
        );
      }
    }

    // 1. Eating food animation (food pulled toward center-mouth, triple crunch bobs + crumb particles)
    if (this.eatTimer > 0) {
      this.eatTimer = Math.max(0, this.eatTimer - dt);
      const p = 1 - this.eatTimer / this.eatDuration;
      const bringIn = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5);
      const chew = Math.sin(p * Math.PI * 6);
      this.handGroup.position.set(
        -0.28 * bringIn + chew * 0.014,
        0.09 * bringIn - Math.abs(chew) * 0.055,
        0.16 * bringIn + chew * 0.032
      );
      this.handGroup.rotation.set(0.28 * bringIn + chew * 0.16, 0.42 * bringIn, 0.24 * bringIn);
      this.eatParticleTimer -= dt;
      if (this.eatParticleTimer <= 0) {
        this.eatParticleTimer = 0.14;
        this.camera.getWorldDirection(_vec3A);
        const mx = this.camera.position.x + _vec3A.x * 0.48;
        const my = this.getRenderEyeY() - 0.16 + _vec3A.y * 0.35;
        const mz = this.camera.position.z + _vec3A.z * 0.48;
        this.spawnParticles(mx, my, mz, 5, this.eatColor[0], this.eatColor[1], this.eatColor[2], 1.6, 8, 0.05, 0.38);
      }
      if (this.eatTimer === 0 && this.pendingEatHandRefresh) {
        this.pendingEatHandRefresh = false;
        this.updateHandVisual();
      }
    } else if ((this.isMiningHeld || this.mobileMineHeld) && this.targetBlockCoord && this.targetBlockId !== null) {
      // 2. Weighty asymmetric block-slam animation (windup pull-back -> sharp diagonal chop -> impact rebound)
      this.mineSwingPhase = (this.mineSwingPhase + dt * 2.95) % 1;
      const slam = computeMiningSlamCurve(this.mineSwingPhase);
      this.handGroup.position.set(slam.offX, slam.offY, slam.offZ);
      this.handGroup.rotation.set(slam.pitch, slam.yaw, slam.roll);
      if (slam.impactImpulse > 0.5) {
        this.mineImpactRecoil = Math.max(this.mineImpactRecoil, 0.42 * slam.impactImpulse);
      }
    } else if (this.swingTimer > 0) {
      this.swingTimer = Math.max(0, this.swingTimer - dt);
      const slam = computeMiningSlamCurve(1 - this.swingTimer / 0.24);
      this.handGroup.position.set(slam.offX, slam.offY, slam.offZ);
      this.handGroup.rotation.set(slam.pitch, slam.yaw, slam.roll);
    } else if (this.placeBounce > 0) {
      this.placeBounce = Math.max(0, this.placeBounce - dt);
      const s = Math.sin((1 - this.placeBounce / 0.16) * Math.PI);
      this.handGroup.position.set(0, -s * 0.08, -s * 0.08);
      this.handGroup.rotation.set(-s * 0.35, 0, 0);
    } else {
      const freq = isSprinting ? 12.2 : this.isCrouching ? 5.8 : 8.8;
      const amp = isSprinting ? 0.032 : this.isCrouching ? 0.012 : 0.022;
      const bob = horizMoved > 0 && this.onGround ? Math.sin(this.uTime.value * freq) * amp : Math.sin(this.uTime.value * 2) * 0.005;
      this.handGroup.position.set(0, bob, 0);
      this.handGroup.rotation.set(0, 0, 0);
    }

    // Larger left-hand Shield raise animation swinging closer & shielding center-left firmly when blocking!
    const targetBlock = this.isBlocking && this.invState.equipment.offhand ? 1 : 0;
    this.blockBlend = THREE.MathUtils.lerp(this.blockBlend, targetBlock, 1 - Math.exp(-16 * dt));
    const idleLeftBob = horizMoved > 0 && this.onGround ? Math.cos(this.uTime.value * 8.8) * 0.016 : Math.sin(this.uTime.value * 1.8) * 0.004;
    this.leftHandGroup.position.set(
      this.blockBlend * 0.34,
      idleLeftBob + this.blockBlend * 0.15,
      this.blockBlend * 0.24
    );
    this.leftHandGroup.rotation.set(
      -this.blockBlend * 0.05,
      -this.blockBlend * 0.22,
      -this.blockBlend * 0.09
    );
    this.leftHandGroup.scale.setScalar(1 + this.blockBlend * 0.18);

    // Cold breath smoke puffs when standing in snowy/icy biome!
    this.isSnowCold = this.currentBiome === 'snow';
    if (this.isSnowCold && this.gameState === 'playing') {
      this.breathTimer -= dt;
      if (this.breathTimer <= 0) {
        this.breathTimer = 2.1 + Math.random() * 1.1;
        this.camera.getWorldDirection(_vec3A);
        const bx = this.camera.position.x + _vec3A.x * 0.65;
        const by = this.camera.position.y - 0.18 + _vec3A.y * 0.45;
        const bz = this.camera.position.z + _vec3A.z * 0.65;
        this.spawnParticles(bx, by, bz, 3, 0.93, 0.97, 1.0, 0.42, -0.45, 0.09, 0.9);
      }
    }

    // Smooth camera micro-recoil during mining hits
    if (this.mineImpactRecoil > 0) {
      this.mineImpactRecoil = Math.max(0, this.mineImpactRecoil - dt * 6);
    }

    // Underwater Oxygen Bar & Drowning
    if (this.inWaterUnder) {
      if (this.gameMode !== 'creative') {
        this.oxygen = Math.max(0, this.oxygen - dt * 0.65);
        if (this.oxygen <= 0) {
          this.drownTimer += dt;
          if (this.drownTimer >= 1.45) {
            this.drownTimer = 0;
            this.damagePlayer(0.5, false, true);
          }
        }
      }
    } else {
      this.drownTimer = 0;
      if (this.oxygen < this.maxOxygen) {
        this.oxygen = Math.min(this.maxOxygen, this.oxygen + dt * 3.6);
      }
    }

    // Nether Portal dimension crossing
    if (this.portalCooldown > 0) {
      this.portalCooldown = Math.max(0, this.portalCooldown - dt);
      this.portalTimer = 0;
    } else if (rawFeetBlock === BLOCKS.NETHER_PORTAL || rawChestBlock === BLOCKS.NETHER_PORTAL) {
      this.portalTimer += dt;
      if (this.portalTimer >= 0.85) {
        this.switchDimension(this.dimension === 'overworld' ? 'nether' : 'overworld');
      }
    } else if (this.portalTimer > 0) {
      this.portalTimer = Math.max(0, this.portalTimer - dt * 2.5);
    }

    // Crisp 3D melee slash arc animation
    if (this.slashMesh) {
      if (this.slashTimer > 0) {
        this.slashTimer = Math.max(0, this.slashTimer - dt);
        const t = 1 - this.slashTimer / 0.18;
        this.slashMesh.visible = true;
        this.slashMesh.rotation.z = -1.2 + t * 2.1;
        this.slashMesh.scale.setScalar(0.85 + t * 0.35);
        (this.slashMesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
      } else {
        this.slashMesh.visible = false;
      }
    }

    // Check if player stepped inside hot molten lava
    const feetBlock = this.getGlobalBlock(this.camera.position.x, this.camera.position.y - this.playerHeight + 0.35, this.camera.position.z);
    this.inLava = feetBlock === BLOCKS.LAVA;
    if (this.inLava) {
      this.lavaDmgTimer -= dt;
      if (this.lavaDmgTimer <= 0) {
        this.damagePlayer(1);
        this.lavaDmgTimer = 0.75;
      }
    } else {
      this.lavaDmgTimer = 0.2;
    }

    if (this.camera.position.y < -15) {
      this.damagePlayer(10);
    }
  }

  private updateCrackOverlay(bx: number, by: number, bz: number, progress: number) {
    const stage = Math.max(0, Math.min(this.crackTextures.length - 1, Math.floor(progress * this.crackTextures.length)));
    const mat = this.crackMesh.material as THREE.MeshBasicMaterial;
    if (mat.map !== this.crackTextures[stage]) {
      mat.map = this.crackTextures[stage];
      mat.needsUpdate = true;
    }
    this.crackMesh.position.set(bx + 0.5, by + 0.5, bz + 0.5);
    this.crackMesh.visible = true;
    if (Math.abs(progress - this.lastMiningReported) > 0.02) {
      this.lastMiningReported = progress;
      this.callbacks.onMiningProgress?.(progress);
    }
  }

  private emitSculkVibration(amount: number, x: number, y: number, z: number) {
    if (this.gameMode === 'creative') return;
    const gx = Math.floor(x);
    const gz = Math.floor(z);
    const feetBlock = this.getGlobalBlock(gx, Math.floor(this.camera.position.y - this.playerHeight - 0.15), gz);
    const onSculk =
      this.currentBiome === 'deep_dark' ||
      feetBlock === DEEP_DARK_BLOCK_IDS.SCULK_SOIL ||
      feetBlock === DEEP_DARK_BLOCK_IDS.SCULK_STONE ||
      this.getGlobalBlock(gx, Math.floor(y - 0.5), gz) === DEEP_DARK_BLOCK_IDS.SCULK_SOIL;
    if (!onSculk) return;

    this.spawnParticles(x, y + 0.25, z, 5, 0.16, 0.88, 0.96, 2.2, -1.0, 0.11, 0.55);
    const hasActiveWarden = this.entities.some((e) => e.type === 'sculk_warden' && e.state !== 'ko');
    const res = shouldWakeWarden(amount, this.sculkNoiseLevel, true, hasActiveWarden, this.wardenSpawnCooldown);
    this.sculkNoiseLevel = res.nextNoise;
    if (res.wake) {
      soundEngine.playWardenRoar();
      this.wardenSpawnCooldown = 28;
      const sx = x + (Math.random() > 0.5 ? 5 : -5);
      const sz = z + (Math.random() > 0.5 ? 5 : -5);
      const groundY = getTerrainHeightAt(Math.floor(sx), Math.floor(sz)) + 1;
      const prevLen = this.entities.length;
      this.spawnMob(sx, groundY - 3.2, sz, 'sculk_warden', 'deep_dark');
      if (this.entities.length > prevLen) {
        const w = this.entities[this.entities.length - 1];
        w.emergeTimer = WARDEN_EMERGE_DURATION;
        w.rangedCooldown = WARDEN_SONIC_COOLDOWN;
      }
      this.shakeTrauma = Math.min(0.45, this.shakeTrauma + 0.34);
      this.addDamagePopup(this.camera.position.x, this.camera.position.y + 0.6, this.camera.position.z, 'Vệ Binh Thức Tỉnh!', '#22d3ee', true);
      this.emitHUD();
    }
  }

  private breakBlockAt(bx: number, by: number, bz: number, bId: BlockId) {
    // Drop stored chest items before deleting chest block
    if (bId === BLOCKS.CHEST) {
      const cKey = this.dimKey(`${bx},${by},${bz}`);
      const bag = this.chests.get(cKey);
      if (bag) {
        for (const [k, cnt] of Object.entries(bag)) {
          const itemId = Number.isNaN(Number(k)) ? (k as ItemId) : (Number(k) as ItemId);
          for (let i = 0; i < Math.min(cnt, 16); i++) {
            this.spawnDrop(bx, by, bz, itemId);
          }
        }
        this.chests.delete(cKey);
      }
    }
    if (bId === BLOCKS.SIGN_POST) {
      this.signs.delete(this.dimKey(`${bx},${by},${bz}`));
    }
    this.blockFacing.delete(this.dimKey(`${bx},${by},${bz}`));
    this.setGlobalBlock(bx, by, bz, BLOCKS.AIR);
    this.blocksMined++;
    const activeTool = this.invState.toolbarSlots[this.invState.activeSlot];
    if (this.gameMode !== 'creative') {
      this.food = Math.max(0, this.food - EXHAUSTION_COSTS.breakBlock);
    }
    this.emitSculkVibration(1.0, bx + 0.5, by + 0.5, bz + 0.5);
    if (activeTool && this.gameMode !== 'creative') this.wearTool(activeTool, 1);
    this.resetMining();
    soundEngine.playBreak(classifyBlockSoundMaterial(bId));
    const isFlora = isNonSolidFlora(bId) || isLilyPadBlock(bId);
    const [pr, pg, pb] = getBlockSampleColor(bId);
    this.spawnParticles(bx + 0.5, by + 0.5, bz + 0.5, isFlora ? 8 : 16, pr, pg, pb, 4.8, 15, 0.095, 0.55);

    if (isWheatCropBlock(bId)) {
      const wheatDrops = getWheatHarvestDrops(bId);
      for (const wd of wheatDrops) {
        for (let k = 0; k < wd.count; k++) {
          this.spawnDrop(bx, by, bz, wd.itemId);
        }
      }
      this.awardXp(4);
    } else if (canBlockDropWithTool(bId, activeTool)) {
      const dropId = getDropItemForBlock(bId);
      this.spawnDrop(bx, by, bz, dropId);
      if ((bId === BLOCKS.TALL_GRASS || bId === BLOCKS.FERN) && Math.random() < 0.38) {
        this.spawnDrop(bx, by, bz, 'wheat_seeds');
      }
      if (!isFlora && this.gameMode !== 'creative') {
        const isOre = bId === BLOCKS.COAL_ORE || bId === BLOCKS.IRON_ORE || bId === BLOCKS.GOLD_ORE || bId === BLOCKS.DIAMOND_ORE || bId === BLOCKS.EMERALD_ORE || bId === BLOCKS.COPPER_ORE || bId === BLOCKS.REDSTONE_ORE || bId === BLOCKS.LAPIS_ORE || bId === BLOCKS.DEEPSLATE_DIAMOND_ORE;
        this.awardXp(isOre ? 6 : 1);
      }
    }
    this.emitHUD();
  }

  private updateMining(dt: number) {
    if (!(this.isMiningHeld || this.mobileMineHeld) || this.gameState !== 'playing' || !this.targetBlockCoord || this.targetBlockId === null) {
      if (this.mineProgress > 0) this.resetMining();
      return;
    }
    const { x: bx, y: by, z: bz } = this.targetBlockCoord;
    const bId = this.targetBlockId;
    if (bId === BLOCKS.BEDROCK || bId === BLOCKS.AIR || isWaterBlock(bId) || bId === BLOCKS.LAVA) {
      this.resetMining();
      return;
    }

    const activeTool = this.invState.toolbarSlots[this.invState.activeSlot];
    if (this.gameMode === 'creative') {
      this.mineHitCooldown -= dt;
      if (this.mineHitCooldown <= 0) {
        this.mineHitCooldown = 0.16;
        this.breakBlockAt(bx, by, bz, bId);
      }
      return;
    }
    const levelMiningMul = 1 + getMiningSpeedBonusFromLevel(this.level);
    const duration = getMiningDuration(bId, activeTool) / (getEnchantedMiningMultiplier(this.invState.enchants, activeTool) * levelMiningMul);
    const key = `${bx},${by},${bz}`;
    if (key !== this.mineCoordKey) {
      this.mineCoordKey = key;
      this.mineProgress = 0;
    }

    this.mineProgress += dt / duration;
    this.food = Math.max(0, this.food - EXHAUSTION_COSTS.minePerSec * dt);
    this.mineHitCooldown -= dt;
    if (this.mineHitCooldown <= 0) {
      this.mineHitCooldown = 0.22;
      this.mineImpactRecoil = 0.4;
      this.shakeTrauma = Math.min(0.18, this.shakeTrauma + 0.09);
      const [pr, pg, pb] = getBlockSampleColor(bId);
      this.spawnParticles(bx + 0.5, by + 0.5, bz + 0.5, 4, pr, pg, pb, 2.8, 12, 0.075, 0.34);
      soundEngine.playMineHit(classifyBlockSoundMaterial(bId), this.mineProgress);
    }

    if (this.mineProgress >= 1) {
      this.breakBlockAt(bx, by, bz, bId);
    } else {
      this.updateCrackOverlay(bx, by, bz, this.mineProgress);
    }
  }

  private updateTargetHighlight() {
    if (this.gameState !== 'playing') {
      this.highlightMesh.visible = false;
      this.targetBlockName = null;
      this.targetBlockId = null;
      this.targetBlockCoord = null;
      return;
    }
    const px = this.camera.position.x;
    const py = this.getRenderEyeY();
    const pz = this.camera.position.z;
    const qx = this.camera.quaternion.x;
    const qy = this.camera.quaternion.y;
    const qz = this.camera.quaternion.z;
    const movedOrTurned =
      Math.abs(px - this.lastAimPx) > 0.002 ||
      Math.abs(py - this.lastAimPy) > 0.002 ||
      Math.abs(pz - this.lastAimPz) > 0.002 ||
      Math.abs(qx - this.lastAimQx) > 0.001 ||
      Math.abs(qy - this.lastAimQy) > 0.001 ||
      Math.abs(qz - this.lastAimQz) > 0.001 ||
      this.touchAimNdc !== null;
    if (!this.targetHighlightDirty && !movedOrTurned && this.targetHighlightTimer > 0) {
      return;
    }
    this.targetHighlightDirty = false;
    this.targetHighlightTimer = 0.08;
    this.lastAimPx = px;
    this.lastAimPy = py;
    this.lastAimPz = pz;
    this.lastAimQx = qx;
    this.lastAimQy = qy;
    this.lastAimQz = qz;

    this.getScreenRayDir(undefined, undefined, _rayDir);
    const hit = raycastVoxel(
      px,
      py,
      pz,
      _rayDir.x,
      _rayDir.y,
      _rayDir.z,
      6,
      this.getGlobalBlock,
      this.isHighlightBlock
    );
    if (hit) {
      this.highlightMesh.visible = true;
      this.highlightMesh.position.set(hit.bx + 0.5, hit.by + 0.5, hit.bz + 0.5);
      this.targetBlockName = ITEM_MAP.get(hit.blockId as ItemId)?.name ?? null;
      this.targetBlockId = hit.blockId as BlockId;
      this.targetBlockCoord = { x: hit.bx, y: hit.by, z: hit.bz };
      return;
    }
    this.highlightMesh.visible = false;
    this.targetBlockName = null;
    this.targetBlockId = null;
    this.targetBlockCoord = null;
  }

  private updateMobs(dt: number) {
    const isDay = Math.sin(this.timeOfDay) > 0.05;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const m = this.entities[i];
      if (m.state === 'ko') {
        m.koTimer -= dt;
        m.group.rotation.z = THREE.MathUtils.lerp(m.group.rotation.z, Math.PI / 2, 1 - Math.exp(-12 * dt));
        m.group.scale.setScalar(Math.max(0.05, m.koTimer / 0.35));
        if (m.koTimer <= 0) {
          this.scene.remove(m.group);
          const bx = Math.floor(m.group.position.x);
          const by = Math.floor(m.group.position.y);
          const bz = Math.floor(m.group.position.z);
          const drops = getMobDrops(m.type);
          for (const dropId of drops) {
            this.spawnDrop(bx + (Math.random() - 0.5) * 0.4, by, bz + (Math.random() - 0.5) * 0.4, dropId);
          }
          this.entities.splice(i, 1);
        }
        continue;
      }

      if (m.hurtFlash > 0) {
        m.hurtFlash -= dt;
        for (const mat of m.bodyMaterials) mat.emissive.setHex(m.hurtFlash > 0 ? 0xb91c1c : 0x000000);
      }

      if ((m.emergeTimer ?? 0) > 0) {
        m.emergeTimer = Math.max(0, (m.emergeTimer ?? 0) - dt);
        const targetY = getTerrainHeightAt(Math.floor(m.group.position.x), Math.floor(m.group.position.z)) + 1;
        const progress = 1 - m.emergeTimer / WARDEN_EMERGE_DURATION;
        m.group.position.y = targetY - 3.2 * (1 - progress);
        m.velY = 0;
        if (Math.random() < dt * 16) {
          this.spawnParticles(m.group.position.x, targetY + 0.2, m.group.position.z, 3, 0.12, 0.85, 0.94, 3.6, 8, 0.12, 0.65);
        }
        continue;
      }

      m.velY -= 20 * dt;
      m.group.position.y += m.velY * dt;
      const bx = Math.floor(m.group.position.x);
      const by = Math.floor(m.group.position.y);
      const bz = Math.floor(m.group.position.z);
      const floorB = this.getGlobalBlock(bx, by, bz);
      if (floorB !== BLOCKS.AIR && !isNonSolidFlora(floorB)) {
        m.group.position.y = isLilyPadBlock(floorB) ? by - 0.05 : by + 1;
        m.velY = 0;
      }

      if (m.loveTimer && m.loveTimer > 0) {
        m.loveTimer = Math.max(0, m.loveTimer - dt);
        if (Math.random() < dt * 2.5) {
          this.spawnParticles(m.group.position.x, m.group.position.y + 1.0, m.group.position.z, 1, 0.98, 0.35, 0.62, 0.6, -1.6, 0.1, 0.65);
        }
      }
      if (m.breedCooldown && m.breedCooldown > 0) {
        m.breedCooldown = Math.max(0, m.breedCooldown - dt);
      }

      const distToPlayer = this.camera.position.distanceTo(m.group.position);
      if (distToPlayer > 44 && !isBossMobType(m.type) && !m.tamed) {
        continue;
      }
      let moveSpeed = 0;

      if (m.type === 'zombie' || m.type === 'husk') {
        if (distToPlayer < 16 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 2.8;
          if (distToPlayer < 1.5 && m.timer <= 0) {
            this.damagePlayer(1);
            m.timer = 1.1;
          }
        }
        m.timer -= dt;
        if (isDay && m.type === 'zombie' && this.dimension === 'overworld') {
          m.hp -= dt * 4;
          m.hurtFlash = 0.08;
          if (m.hp <= 0) {
            m.state = 'ko';
            m.koTimer = 0.35;
          }
        }
      } else if (m.type === 'elder_guardian') {
        if (distToPlayer < 26 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 2.3;
          m.rangedCooldown = (m.rangedCooldown ?? 2.4) - dt;
          if (m.rangedCooldown <= 0 && distToPlayer > 3.5) {
            this.shootArrow(m.group.position, this.camera.position, false, 0x2dd4bf);
            m.rangedCooldown = 2.6;
          }
          if (distToPlayer < 2.2 && m.timer <= 0) {
            this.damagePlayer(3, true);
            m.timer = 1.4;
          }
        }
        m.timer -= dt;
      } else if (m.type === 'lava_overlord') {
        if (distToPlayer < 26 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 2.65;
          m.rangedCooldown = (m.rangedCooldown ?? 2.2) - dt;
          if (m.rangedCooldown <= 0 && distToPlayer > 3.2) {
            this.shootArrow(m.group.position, this.camera.position, false, 0xf97316);
            m.rangedCooldown = 2.1;
          }
          if (distToPlayer < 2.3 && m.timer <= 0) {
            this.damagePlayer(3, true);
            m.timer = 1.25;
          }
        }
        m.timer -= dt;
      } else if (m.type === 'sculk_warden') {
        if (distToPlayer < 42 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 2.95;
          m.rangedCooldown = (m.rangedCooldown ?? WARDEN_SONIC_COOLDOWN) - dt;
          if (m.rangedCooldown <= 0 && distToPlayer > 3.2 && distToPlayer < 24) {
            // Wall-piercing Sonic Boom attack straight through solid blocks!
            soundEngine.playSonicBoom();
            const start = _vec3A.set(m.group.position.x, m.group.position.y + 1.8, m.group.position.z);
            const end = this.camera.position;
            const steps = Math.max(8, Math.min(24, Math.floor(distToPlayer * 1.6)));
            for (let s = 1; s <= steps; s++) {
              const t = s / steps;
              this.spawnParticles(
                THREE.MathUtils.lerp(start.x, end.x, t),
                THREE.MathUtils.lerp(start.y, end.y, t),
                THREE.MathUtils.lerp(start.z, end.z, t),
                2,
                0.15,
                0.92,
                1.0,
                1.6,
                0,
                0.18,
                0.55
              );
            }
            this.shakeTrauma = Math.min(0.42, this.shakeTrauma + 0.28);
            this.damagePlayer(WARDEN_SONIC_DAMAGE, true);
            m.rangedCooldown = WARDEN_SONIC_COOLDOWN;
          }
          if (distToPlayer < 2.8 && m.timer <= 0) {
            this.damagePlayer(WARDEN_MELEE_DAMAGE, true);
            this.shakeTrauma = Math.min(0.35, this.shakeTrauma + 0.2);
            m.timer = 1.35;
          }
        }
        m.timer -= dt;
      } else if ((m.type === 'wolf' || m.type === 'fox') && m.tamed) {
        if (m.isSitting) {
          moveSpeed = 0;
          m.dir.set(0, 0, 0);
        } else if (m.type === 'wolf') {
          // Loyal tamed wolf protects owner: hunts nearby hostiles or trots beside player
          let nearestHostile: MobEntity | null = null;
          let minHostileDist = 14;
          for (const other of this.entities) {
            if (other.state === 'ko' || !isHostileMobType(other.type)) continue;
            const d = other.group.position.distanceTo(m.group.position);
            if (d < minHostileDist) {
              minHostileDist = d;
              nearestHostile = other;
            }
          }
          m.timer -= dt;
          if (nearestHostile) {
            m.dir.subVectors(nearestHostile.group.position, m.group.position).setY(0).normalize();
            moveSpeed = 4.5;
            if (minHostileDist < 1.65 && m.timer <= 0) {
              nearestHostile.hp -= 4;
              nearestHostile.hurtFlash = 0.14;
              nearestHostile.velY = 3.2;
              m.timer = 0.85;
              soundEngine.playHit();
              this.addDamagePopup(nearestHostile.group.position.x, nearestHostile.group.position.y + 1.4, nearestHostile.group.position.z, '-4', '#fb923c', false);
              if (nearestHostile.hp <= 0) {
                nearestHostile.state = 'ko';
                nearestHostile.koTimer = 0.35;
                this.mobsDefeated++;
              }
            }
          } else if (distToPlayer > 26 && this.onGround) {
            m.group.position.set(this.camera.position.x + 1.6, this.camera.position.y - this.playerHeight + 0.5, this.camera.position.z + 1.6);
          } else if (distToPlayer > 5.2) {
            m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
            moveSpeed = 3.9;
          }
        } else {
          // Loyal tamed fox trots beside owner with playful hops
          if (distToPlayer > 26 && this.onGround) {
            m.group.position.set(this.camera.position.x - 1.5, this.camera.position.y - this.playerHeight + 0.5, this.camera.position.z + 1.5);
          } else if (distToPlayer > 4.2) {
            m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
            moveSpeed = 4.1;
            if (m.velY === 0 && Math.random() < dt * 1.3) {
              m.velY = 3.1;
            }
          }
        }
      } else if (m.type === 'creeper') {
        if (m.state === 'swell') {
          m.timer -= dt;
          m.group.scale.setScalar(1 + (1.4 - m.timer) * 0.22);
          for (const mat of m.bodyMaterials) mat.emissive.setHex(Math.sin(m.timer * 32) > 0 ? 0xffffff : 0x000000);
          if (m.timer <= 0) {
            this.explodeAt(bx, by, bz, 3);
            this.scene.remove(m.group);
            this.entities.splice(i, 1);
            continue;
          }
        } else if (distToPlayer < 3.2 && this.gameState === 'playing') {
          m.state = 'swell';
          m.timer = 1.4;
          soundEngine.playFuse();
        } else if (distToPlayer < 13 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 2.9;
        }
      } else if (m.type === 'spider') {
        if (distToPlayer < 15 && this.gameState === 'playing') {
          m.dir.subVectors(this.camera.position, m.group.position).setY(0).normalize();
          moveSpeed = 3.9;
          if (distToPlayer < 1.65 && m.timer <= 0) {
            this.damagePlayer(1);
            m.velY = 3.6;
            m.timer = 1.05;
          }
        }
        m.timer -= dt;
      } else if (m.type === 'skeleton') {
        if (distToPlayer < 16 && distToPlayer > 5.5 && this.gameState === 'playing') {
          m.group.lookAt(this.camera.position.x, m.group.position.y, this.camera.position.z);
          m.timer -= dt;
          if (m.timer <= 0) {
            this.shootArrow(m.group.position, this.camera.position, false);
            m.timer = 2.2;
          }
        } else if (distToPlayer <= 5.5 && this.gameState === 'playing') {
          m.dir.subVectors(m.group.position, this.camera.position).setY(0).normalize();
          moveSpeed = 2.4;
        }
      } else if (m.type === 'frog') {
        m.timer -= dt;
        if (m.timer <= 0) {
          m.dir.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
          m.velY = 4.6;
          m.timer = 1.8 + Math.random() * 2.5;
        }
        if (m.velY > 0.1) moveSpeed = 2.4;
      } else if (m.type === 'villager') {
        // Villagers stay politely anchored right beside their home doorway!
        const hx = m.homeX ?? m.group.position.x;
        const hz = m.homeZ ?? m.group.position.z;
        const dxHome = hx - m.group.position.x;
        const dzHome = hz - m.group.position.z;
        const distHome = Math.hypot(dxHome, dzHome);
        const leash = m.leashRadius ?? 4.0;

        if (distToPlayer < 3.8 && this.gameState === 'playing') {
          // Politely pause and look toward the player when trading/nearby
          moveSpeed = 0;
          m.group.lookAt(this.camera.position.x, m.group.position.y, this.camera.position.z);
        } else if (!isDay && distHome > 0.8) {
          m.dir.set(dxHome, 0, dzHome).normalize();
          moveSpeed = 1.25;
        } else if (distHome > leash) {
          m.dir.set(dxHome, 0, dzHome).normalize();
          moveSpeed = 1.3;
        } else {
          m.timer -= dt;
          if (m.timer <= 0) {
            // 65% chance to stand peacefully, 35% tiny stroll inside home yard
            if (Math.random() < 0.65) {
              m.dir.set(0, 0, 0);
              m.timer = 2.8 + Math.random() * 3.5;
            } else {
              m.dir.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
              m.timer = 1.1 + Math.random() * 1.4;
            }
          }
          moveSpeed = m.dir.lengthSq() > 0.01 ? 0.85 : 0;
        }
      } else {
        // Golem, Pig, Cow, Sheep, Chicken, Wolf, Fox, Dolphin, Fish
        m.timer -= dt;
        if (m.timer <= 0) {
          m.dir.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
          m.timer = 2.5 + Math.random() * 3.5;
        }
        moveSpeed = m.type === 'golem' ? 1.1 : 1.4;
      }

      if (moveSpeed > 0 && m.dir.lengthSq() > 0.001) {
        const nextX = m.group.position.x + m.dir.x * moveSpeed * dt;
        const nextZ = m.group.position.z + m.dir.z * moveSpeed * dt;
        const ahead = this.getGlobalBlock(Math.floor(nextX), by + 1, Math.floor(nextZ));
        const belowAhead = this.getGlobalBlock(Math.floor(nextX), by, Math.floor(nextZ));
        const isSafe = !(m.type === 'villager' && (isWaterBlock(belowAhead) || belowAhead === BLOCKS.LAVA));
        if (isSafe && (ahead === BLOCKS.AIR || isNonSolidFlora(ahead))) {
          m.group.position.x = nextX;
          m.group.position.z = nextZ;
        } else if (m.type !== 'villager' && m.velY === 0) {
          m.velY = 5.4;
        }
        m.group.lookAt(m.group.position.x + m.dir.x, m.group.position.y, m.group.position.z + m.dir.z);
        m.walkPhase += moveSpeed * dt * 4.5;
        for (let li = 0; li < m.limbs.length; li++) {
          m.limbs[li].rotation.x = Math.sin(m.walkPhase + (li % 2 === 0 ? 0 : Math.PI)) * 0.55;
        }
      } else if (m.isSitting) {
        for (let li = 0; li < m.limbs.length; li++) {
          m.limbs[li].rotation.x = li < 2 ? -0.35 : 0.72;
        }
      } else if (m.type === 'villager') {
        for (let li = 0; li < m.limbs.length; li++) m.limbs[li].rotation.x = 0;
      }

      // Occasional soft vocal sounds for nearby mobs
      if (this.gameState === 'playing' && distToPlayer < 18) {
        m.vocalTimer = (m.vocalTimer ?? 6) - dt;
        if (m.vocalTimer <= 0) {
          m.vocalTimer = 7 + Math.random() * 11;
          const atten = Math.max(0.15, 1 - distToPlayer / 18);
          soundEngine.playMobSound(m.type, atten);
        }
      }
    }

    // Age & expire floating damage popups
    for (let i = this.damagePopups.length - 1; i >= 0; i--) {
      this.damagePopups[i].age += dt;
      this.damagePopups[i].worldPos.y += dt * 1.15;
      if (this.damagePopups[i].age >= 0.9) {
        this.damagePopups.splice(i, 1);
      }
    }

    // Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.mesh.position.addScaledVector(p.dir, 18 * dt);
      p.life -= dt;
      const b = this.getGlobalBlock(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z);
      if (p.life <= 0 || (b !== BLOCKS.AIR && !isNonSolidFlora(b))) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
      } else if (p.fromPlayer) {
        let hitAny = false;
        for (const m of this.entities) {
          if (m.state === 'ko') continue;
          if (p.mesh.position.distanceTo(_vec3A.set(m.group.position.x, m.group.position.y + 0.75, m.group.position.z)) < 1.1) {
            const bowDmg = 5 + getEnchantedWeaponBonusDamage(this.invState.enchants, 'bow') + getCombatBonusFromLevel(this.level);
            m.hp -= bowDmg;
            m.hurtFlash = 0.14;
            m.velY = 3.2;
            soundEngine.playHit();
            this.spawnParticles(m.group.position.x, m.group.position.y + 0.8, m.group.position.z, 6, 0.9, 0.2, 0.2, 3.5);
            this.addDamagePopup(m.group.position.x, m.group.position.y + 1.5, m.group.position.z, `-${bowDmg}`, '#93c5fd', bowDmg > 6);
            if (m.hp <= 0) {
              m.state = 'ko';
              m.koTimer = 0.35;
              this.mobsDefeated++;
              this.awardXp(isBossMobType(m.type) ? 45 : 7, m.group.position);
              this.emitHUD();
            }
            hitAny = true;
            break;
          }
        }
        if (hitAny) {
          this.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.Material).dispose();
          this.projectiles.splice(i, 1);
        }
      } else if (this.gameState === 'playing' && p.mesh.position.distanceTo(this.camera.position) < 0.95) {
        this.damagePlayer(2, true);
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
      }
    }

    // Ambient biome-aware spawns — hostiles ONLY spawn in dark low-light areas, <= 5 per chunk, >= 24 blocks from player!
    if (this.dimension === 'overworld' && this.entities.length < 28 && Math.random() < 0.03) {
      const angle = Math.random() * Math.PI * 2;
      const tryDarkCave = isDay && Math.random() < 0.35;
      const dist = isDay && !tryDarkCave ? 12 + Math.random() * 24 : 25 + Math.random() * 18;
      const sx = this.camera.position.x + Math.cos(angle) * dist;
      const sz = this.camera.position.z + Math.sin(angle) * dist;
      const gx = Math.floor(sx);
      const gz = Math.floor(sz);
      const scx = Math.floor(gx / CHUNK_SIZE);
      const scz = Math.floor(gz / CHUNK_SIZE);
      const spBiome = getBiomeAt(gx, gz);
      const surfY = getTerrainHeightAt(gx, gz, spBiome) + 1.2;

      if (tryDarkCave && this.chunks.has(`${scx},${scz}`)) {
        // Attempt underground colossal cavern hostile spawn in complete darkness
        const caveTryY = Math.max(24, Math.floor(surfY - 12 - Math.random() * 34));
        const bodyB = this.getGlobalBlock(gx, caveTryY, gz);
        const headB = this.getGlobalBlock(gx, caveTryY + 1, gz);
        const floorB = this.getGlobalBlock(gx, caveTryY - 1, gz);
        if (
          bodyB === BLOCKS.AIR &&
          headB === BLOCKS.AIR &&
          floorB !== BLOCKS.AIR &&
          !isNonSolidFlora(floorB) &&
          floorB !== BLOCKS.LAVA &&
          canSpawnHostileAt(sx, sz, this.camera.position.x, this.camera.position.z) &&
          canSpawnHostileInChunk(this.countHostilesInChunk(scx, scz)) &&
          isDarkEnoughForHostileSpawn(this.getBlockLightLevelAt(sx, caveTryY, sz))
        ) {
          const cavePool: MobType[] = ['zombie', 'skeleton', 'spider', 'creeper'];
          this.spawnMob(sx, caveTryY + 0.1, sz, cavePool[Math.floor(Math.random() * cavePool.length)], spBiome);
        }
      } else if (!isDay) {
        if (
          surfY > WATER_LEVEL &&
          canSpawnHostileAt(sx, sz, this.camera.position.x, this.camera.position.z) &&
          canSpawnHostileInChunk(this.countHostilesInChunk(scx, scz)) &&
          isDarkEnoughForHostileSpawn(this.getBlockLightLevelAt(sx, surfY, sz))
        ) {
          const mobPool: MobType[] =
            spBiome === 'desert' ? ['husk', 'skeleton', 'spider', 'creeper'] : ['zombie', 'creeper', 'skeleton', 'spider'];
          this.spawnMob(sx, surfY, sz, mobPool[Math.floor(Math.random() * mobPool.length)], spBiome);
        }
      } else if (surfY > WATER_LEVEL) {
        const mobPool: MobType[] =
          spBiome === 'swamp'
            ? ['frog', 'sheep', 'chicken', 'cow']
            : spBiome === 'snow'
              ? ['wolf', 'sheep', 'cow']
              : spBiome === 'sakura_glade'
                ? ['fox', 'sheep', 'chicken']
                : ['sheep', 'chicken', 'cow', 'pig'];
        this.spawnMob(sx, surfY, sz, mobPool[Math.floor(Math.random() * mobPool.length)], spBiome);
      } else if (spBiome === 'ocean' || spBiome === 'river') {
        const wy = Math.min(WATER_LEVEL - 0.6, surfY + 2.2);
        this.spawnMob(sx, wy, sz, spBiome === 'ocean' && Math.random() < 0.45 ? 'dolphin' : 'fish', spBiome);
      }
    }
  }

  private shootArrow(startPos: THREE.Vector3, targetPos: THREE.Vector3, fromPlayer = false, customColorHex?: number) {
    soundEngine.playArrow();
    const mesh = new THREE.Mesh(
      customColorHex ? new THREE.BoxGeometry(0.18, 0.18, 0.26) : new THREE.BoxGeometry(0.06, 0.06, 0.55),
      new THREE.MeshStandardMaterial({
        color: customColorHex ?? (fromPlayer ? 0xfbbf24 : 0xf1f5f9),
        emissive: customColorHex ?? 0x000000,
        emissiveIntensity: customColorHex ? 1.2 : 0,
        roughness: 0.4,
      })
    );
    mesh.position.copy(startPos);
    if (!fromPlayer) mesh.position.y += 1.05;
    const dir = new THREE.Vector3().subVectors(targetPos, mesh.position).normalize();
    mesh.quaternion.setFromUnitVectors(_vec3C.set(0, 0, 1), dir);
    this.scene.add(mesh);
    this.projectiles.push({ mesh, dir, life: 3.0, fromPlayer });
  }

  private updateDrops(dt: number) {
    for (let i = this.droppedItems.length - 1; i >= 0; i--) {
      const d = this.droppedItems[i];
      d.life += dt;
      d.velocity.y -= 15 * dt;
      d.obj.position.addScaledVector(d.velocity, dt);
      const by = Math.floor(d.obj.position.y - 0.16);
      const b = this.getGlobalBlock(d.obj.position.x, by, d.obj.position.z);
      if (b !== BLOCKS.AIR && !isNonSolidFlora(b)) {
        d.baseY = by + 1.24;
        d.obj.position.y = d.baseY + Math.sin(d.life * 3.4 + d.phase) * 0.065;
        d.shadow.position.set(d.obj.position.x, by + 1.02, d.obj.position.z);
        d.shadow.visible = true;
        d.velocity.y = 0;
        d.velocity.x *= 0.65;
        d.velocity.z *= 0.65;
      } else {
        d.shadow.visible = false;
      }

      // Smooth magnetic pull arc toward player when close
      const dist = d.obj.position.distanceTo(this.camera.position);
      if (this.gameState === 'playing' && d.life > 0.25 && dist < 3.0) {
        _vec3A.subVectors(this.camera.position, d.obj.position).normalize();
        d.obj.position.addScaledVector(_vec3A, dt * 8.5);
        d.shadow.visible = false;
      }

      d.obj.rotation.y += dt * 1.9;
      if (this.gameState === 'playing' && d.life > 0.25 && dist < 1.35) {
        this.scene.remove(d.obj);
        this.scene.remove(d.shadow);
        disposeItemObject(d.obj);
        this.invState = addItemToInventory(this.invState, d.id, 1);
        this.recordPickup(d.id, 1);
        soundEngine.playPickup();
        this.updateHandVisual();
        this.emitHUD();
        this.droppedItems.splice(i, 1);
      } else if (d.life > 90) {
        this.scene.remove(d.obj);
        this.scene.remove(d.shadow);
        disposeItemObject(d.obj);
        this.droppedItems.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number) {
    // Ambient biome particles (Swamp fireflies, Snow flurries, Forest falling leaves)
    if (Math.random() < (this.currentBiome === 'swamp' ? 0.35 : 0.18)) {
      const px = this.camera.position.x + (Math.random() - 0.5) * 24;
      const pz = this.camera.position.z + (Math.random() - 0.5) * 24;
      if (this.currentBiome === 'swamp') {
        this.spawnParticles(px, WATER_LEVEL + 1.5 + Math.random() * 2.5, pz, 1, 0.78, 1.0, 0.35, 0.4, -0.1, 0.08, 2.2);
      } else if (this.currentBiome === 'snow') {
        this.spawnParticles(px, this.camera.position.y + 8, pz, 1, 0.95, 0.98, 1.0, 0.8, 2.0, 0.09, 2.4);
      } else if (this.currentBiome === 'forest') {
        this.spawnParticles(px, this.camera.position.y + 6, pz, 1, 0.35, 0.78, 0.3, 0.6, 1.4, 0.08, 2.2);
      } else if (this.currentBiome === 'forest_sleep') {
        const pick = Math.random();
        const r = pick < 0.33 ? 0.96 : pick < 0.66 ? 0.95 : 0.85;
        const g = pick < 0.33 ? 0.78 : pick < 0.66 ? 0.49 : 0.22;
        const b = pick < 0.33 ? 0.18 : pick < 0.66 ? 0.09 : 0.18;
        this.spawnParticles(px, this.camera.position.y + 6, pz, 1, r, g, b, 0.75, 1.35, 0.09, 2.5);
      }
    }

    let anyUpdated = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyUpdated = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const s = p.scale * Math.min(1, (p.life / p.maxLife) * 1.4);
      _scale.set(s, s, s);
      _quat.identity();
      _vec3A.set(p.x, p.y, p.z);
      _mat4.compose(_vec3A, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      if (this.particleColorsDirty) {
        this.particleMesh.setColorAt(i, _color.setRGB(p.r, p.g, p.b));
      }
    }
    if (anyUpdated) this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleColorsDirty && this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
      this.particleColorsDirty = false;
    }
  }

  private updateAtmosphere(dt: number) {
    // 5 minutes daytime + 5 minutes nighttime = 600s full day-night cycle
    this.timeOfDay += dt * ((Math.PI * 2) / 600);
    const sunSin = Math.sin(this.timeOfDay);
    const sunCos = Math.cos(this.timeOfDay);
    const sunDir = _vec3A.set(sunCos * 0.68, sunSin, 0.42).normalize();
    this.uSunDir.value.copy(sunDir);

    // Snap shadow camera target to world grid to stop shadow shimmering while moving
    const snap = this.graphicsQuality === 'ultra' ? 0.5 : 1.0;
    const tx = Math.round(this.camera.position.x / snap) * snap;
    const ty = Math.round(this.camera.position.y / snap) * snap;
    const tz = Math.round(this.camera.position.z / snap) * snap;
    this.sunLight.target.position.set(tx, ty, tz);
    this.sunLight.position.set(tx + sunDir.x * 92, ty + sunDir.y * 92, tz + sunDir.z * 92);
    this.sunLight.target.updateMatrixWorld();

    if (this.skyDomeMesh) {
      this.skyDomeMesh.position.copy(this.camera.position);
    }
    this.sunDiscMesh.position.copy(this.camera.position).addScaledVector(sunDir, 175);
    this.sunDiscMesh.lookAt(this.camera.position);
    this.sunGlowMesh.position.copy(this.sunDiscMesh.position);
    this.sunGlowMesh.lookAt(this.camera.position);

    this.moonMesh.position.copy(this.camera.position).addScaledVector(sunDir, -170);
    this.moonMesh.lookAt(this.camera.position);
    this.moonHaloMesh.position.copy(this.moonMesh.position);
    this.moonHaloMesh.lookAt(this.camera.position);
    this.starsPoints.position.copy(this.camera.position);

    // Refresh biome cheaply every 0.25s instead of every frame
    this.biomeSyncAccum += dt;
    if (this.biomeSyncAccum >= 0.25 || !this.fogInitialized) {
      this.biomeSyncAccum = 0;
      this.currentBiome = getBiomeAt(Math.floor(this.camera.position.x), Math.floor(this.camera.position.z));
    }

    this.caveBlend = THREE.MathUtils.lerp(this.caveBlend, this.inCave ? 1 : 0, Math.min(1, dt * 4.5));

    // Dynamic Weather Lifecycle (Overworld) + Lightning / Thunder + Pooled Rain Streaks
    if (this.dimension === 'overworld') {
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        const r = Math.random();
        this.weather = r < 0.62 ? 'clear' : r < 0.85 ? 'rain' : 'storm';
        this.weatherTimer = this.weather === 'clear' ? 115 + Math.random() * 65 : 55 + Math.random() * 45;
      }
      if (this.weather === 'storm') {
        if (Math.random() < dt * 0.14) {
          this.lightningFlash = 1.0;
          this.thunderDelay = 0.25 + Math.random() * 0.45;
        }
      }
      if (this.thunderDelay >= 0) {
        this.thunderDelay -= dt;
        if (this.thunderDelay <= 0) {
          this.thunderDelay = -1;
          soundEngine.playThunder();
        }
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.8);
      }
    } else {
      this.weather = 'clear';
      this.lightningFlash = 0;
    }

    if (this.rainMesh) {
      const showWeather =
        this.dimension === 'overworld' &&
        this.weather !== 'clear' &&
        !this.inCave &&
        !this.inWaterUnder &&
        this.gameState !== 'title';
      this.rainMesh.visible = showWeather;
      if (showWeather) {
        const isSand = this.currentBiome === 'desert';
        const isSnowBiome = this.currentBiome === 'snow';
        this.rainMat.color.setHex(isSand ? 0xd4a359 : isSnowBiome ? 0xf8fafc : 0xcbeafe);
        this.rainMat.opacity = isSand ? 0.48 : this.weather === 'storm' ? 0.64 : 0.48;
        const speedMult = isSnowBiome ? 0.28 : this.weather === 'storm' ? 1.45 : 1.0;
        const px = this.camera.position.x;
        const py = this.camera.position.y;
        const pz = this.camera.position.z;
        for (let i = 0; i < this.rainDrops.length; i++) {
          const drop = this.rainDrops[i];
          drop.y -= drop.speed * speedMult * dt;
          if (isSand) drop.x += 12 * dt;
          if (drop.y < -6) drop.y = 10 + Math.random() * 4;
          if (drop.x > 13) drop.x -= 26;
          _vec3B.set(px + drop.x, py + drop.y, pz + drop.z);
          _quat.identity();
          if (_vec3B.y <= WATER_LEVEL + 0.08) {
            // Never let rain drops penetrate underwater
            _scale.set(0, 0, 0);
          } else if (isSand) {
            _scale.set(2.2, 0.22, 2.2);
          } else if (isSnowBiome) {
            _scale.set(2.0, 0.14, 2.0);
          } else {
            _scale.set(1, this.weather === 'storm' ? 1.45 : 1.0, 1);
          }
          _mat4.compose(_vec3B, _quat, _scale);
          this.rainMesh.setMatrixAt(i, _mat4);
        }
        this.rainMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // Twinkling star sparkles around nearby Amethyst Clusters, Budding Amethyst & Diamond Ore (ultra mode only for zero lag on low-end PCs)
    if (this.crystalSparklePoints && this.gameState !== 'title') {
      if (this.graphicsQuality !== 'ultra') {
        this.crystalSparklePoints.visible = false;
      } else {
        this.crystalScanTimer -= dt;
        if (this.crystalScanTimer <= 0) {
          this.crystalScanTimer = 0.9;
          this.crystalSparkleAnchors.length = 0;
          const bx0 = Math.floor(this.camera.position.x);
          const by0 = Math.floor(this.camera.position.y);
          const bz0 = Math.floor(this.camera.position.z);
          const rad = 5;
          for (let dx = -rad; dx <= rad && this.crystalSparkleAnchors.length < 32; dx += 2) {
            for (let dy = -4; dy <= 4 && this.crystalSparkleAnchors.length < 32; dy += 2) {
              for (let dz = -rad; dz <= rad && this.crystalSparkleAnchors.length < 32; dz += 2) {
                const bid = this.getGlobalBlock(bx0 + dx, by0 + dy, bz0 + dz);
              if (
                bid === BLOCKS.AMETHYST_CLUSTER ||
                bid === 302 ||
                bid === BLOCKS.DIAMOND_ORE ||
                bid === BLOCKS.DEEPSLATE_DIAMOND_ORE
              ) {
                const isDiamond = bid === BLOCKS.DIAMOND_ORE || bid === BLOCKS.DEEPSLATE_DIAMOND_ORE;
                this.crystalSparkleAnchors.push({
                  x: bx0 + dx + 0.5,
                  y: by0 + dy + 0.5,
                  z: bz0 + dz + 0.5,
                  isDiamond,
                  phase: ((bx0 + dx) * 1.7 + (by0 + dy) * 2.3 + (bz0 + dz) * 3.1) % 6.28,
                });
              }
            }
          }
        }
      }
      const nStars = this.crystalSparkleAnchors.length;
      const geo = this.crystalSparklePoints.geometry;
      if (nStars > 0) {
        const tNow = this.uTime.value;
        for (let i = 0; i < nStars; i++) {
          const a = this.crystalSparkleAnchors[i];
          const tw = 0.5 + 0.5 * Math.sin(tNow * 4.2 + a.phase);
          const flash = tw * tw;
          this.crystalSparklePos[i * 3] = a.x + Math.sin(tNow * 1.3 + a.phase) * 0.28;
          this.crystalSparklePos[i * 3 + 1] = a.y + Math.cos(tNow * 1.1 + a.phase * 1.5) * 0.26;
          this.crystalSparklePos[i * 3 + 2] = a.z + Math.cos(tNow * 1.5 - a.phase) * 0.28;
          if (a.isDiamond) {
            this.crystalSparkleCol[i * 3] = 0.45 * flash;
            this.crystalSparkleCol[i * 3 + 1] = 0.95 * flash;
            this.crystalSparkleCol[i * 3 + 2] = 1.0 * flash;
          } else {
            this.crystalSparkleCol[i * 3] = 0.94 * flash;
            this.crystalSparkleCol[i * 3 + 1] = 0.62 * flash;
            this.crystalSparkleCol[i * 3 + 2] = 1.0 * flash;
          }
        }
        (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
        geo.setDrawRange(0, nStars);
        this.crystalSparklePoints.visible = true;
      } else {
          this.crystalSparklePoints.visible = false;
        }
      }
    }

    const target = computeDynamicFogTarget({
      biome: this.currentBiome,
      timeOfDay: this.timeOfDay,
      playerY: this.camera.position.y,
      inWater: this.inWaterUnder,
      inLava: this.inLava,
      caveBlend: this.caveBlend,
      balancedMode: this.graphicsQuality === 'balanced',
      nightBrightness: this.nightBrightness,
      dimension: this.dimension,
      weather: this.weather,
      lightningFlash: this.lightningFlash,
    });

    const dayFactor = target.dayFactor;
    const blend = this.fogInitialized ? 1 - Math.exp(-dt * (this.inWaterUnder || this.inLava ? 9.0 : 2.2)) : 1;
    this.fogInitialized = true;

    const fog = this.scene.fog as THREE.FogExp2;
    const bg = this.scene.background as THREE.Color;
    _fogTargetCol.setHex(target.fogHex);
    _skyTargetCol.setHex(target.skyHex);
    _hemiSkyCol.setHex(target.hemiSkyHex);
    _hemiGroundCol.setHex(target.hemiGroundHex);
    _sunTargetCol.setHex(target.sunColorHex);
    _mistTargetCol.setHex(target.mistHex);

    fog.color.lerp(_fogTargetCol, blend);
    fog.density = THREE.MathUtils.lerp(fog.density, target.density, blend);
    bg.lerp(_skyTargetCol, blend);

    // Sync procedural 3-stop atmospheric sky dome shader uniforms cleanly with lighting & caves
    this.uDayFactor.value = dayFactor;
    this.uCaveMix.value = this.caveBlend;
    if (this.inWaterUnder || this.inLava || this.dimension === 'nether' || this.caveBlend > 0.72) {
      _skyZenithTarget.copy(fog.color);
      _skyHorizonTarget.copy(fog.color);
    } else {
      _skyZenithTarget.copy(_skyTargetCol).lerp(_hemiSkyCol, 0.2).multiplyScalar(dayFactor > 0.2 ? 0.62 : 0.78);
      _skyHorizonTarget.copy(fog.color);
    }
    this.uSkyZenith.value.lerp(_skyZenithTarget, blend);
    this.uSkyHorizon.value.lerp(_skyHorizonTarget, blend);
    this.uSunGlowCol.value.lerp(_sunTargetCol, blend);

    this.hemiLight.color.lerp(_hemiSkyCol, blend);
    this.hemiLight.groundColor.lerp(_hemiGroundCol, blend);
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, target.hemiIntensity * 1.12, blend);
    if (this.ambientLight) {
      const ambTarget =
        this.dimension === 'nether'
          ? 0.42
          : (0.12 + dayFactor * 0.24 * (1 - this.caveBlend * 0.65)) *
            (this.graphicsQuality === 'balanced' ? 1.06 : 1.0);
      this.ambientLight.intensity = THREE.MathUtils.lerp(this.ambientLight.intensity, ambTarget, blend);
      this.ambientLight.color.lerp(_hemiSkyCol, blend * 0.5);
    }
    this.sunLight.color.lerp(_sunTargetCol, blend);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, target.sunIntensity * 1.42, blend);

    // Real-world directional shadows opposite sun; throttled ~10Hz + instant refresh on chunk edit or snap move!
    const isDaySun = this.dimension === 'overworld' && sunSin > 0.02 && this.caveBlend < 0.85;
    this.sunLight.castShadow = !this.isSoftwareGl && isDaySun;
    if (this.sunLight.castShadow) {
      this.shadowUpdateAccum += dt;
      if (this.forceShadowRefresh || tx !== this.lastShadowTx || tz !== this.lastShadowTz || this.shadowUpdateAccum >= 0.1) {
        this.renderer.shadowMap.needsUpdate = true;
        this.shadowUpdateAccum = 0;
        this.forceShadowRefresh = false;
        this.lastShadowTx = tx;
        this.lastShadowTz = tz;
      }
    }
    const contactFade =
      this.dimension === 'overworld'
        ? THREE.MathUtils.clamp((sunSin + 0.01) / 0.28, 0, 1) * (1 - this.caveBlend * 0.7)
        : 0.45;
    if (this.mobShadowMat) {
      this.mobShadowMat.opacity = 0.34 * contactFade;
    }
    if (this.dropShadowMat) {
      this.dropShadowMat.opacity = 0.36 * contactFade;
    }
    if (this.farWireframeMat) {
      this.farWireframeMat.color.copy(fog.color).multiplyScalar(sunSin > 0.02 ? 0.52 : 0.72);
      this.farWireframeMat.opacity = this.dimension === 'overworld' ? (sunSin > 0.02 ? 0.42 : 0.28) * (1 - this.caveBlend) : 0;
    }
    if (this.farWireframeGroup) {
      this.farWireframeGroup.visible = this.dimension === 'overworld' && this.caveBlend < 0.85;
    }

    (this.starsPoints.material as THREE.PointsMaterial).opacity =
      this.dimension === 'nether' ? 0 : THREE.MathUtils.clamp(1 - dayFactor * 1.4, 0, 0.92) * (1 - this.caveBlend);

    // When the bright Moon dips below the horizon, it disappears cleanly as the Sun rises opposite!
    const isOverworld = this.dimension === 'overworld';
    const moonVisible = isOverworld && sunSin <= -0.02 && this.caveBlend < 0.85;
    const sunVisible = isOverworld && sunSin > -0.02 && this.caveBlend < 0.85;
    this.moonMesh.visible = moonVisible;
    this.moonHaloMesh.visible = moonVisible;
    this.sunDiscMesh.visible = sunVisible;
    this.sunGlowMesh.visible = sunVisible;
    this.cloudGroup.visible = isOverworld;

    // Project sun screen position for soft god-ray glare overlay
    if (sunVisible && !this.inWaterUnder && this.gameState !== 'title') {
      this.projVec.copy(this.sunDiscMesh.position).project(this.camera);
      if (this.projVec.z >= -1 && this.projVec.z <= 1) {
        const sx = (this.projVec.x * 0.5 + 0.5) * 100;
        const sy = (-this.projVec.y * 0.5 + 0.5) * 100;
        const distCenter = Math.hypot(this.projVec.x, this.projVec.y);
        const alpha = THREE.MathUtils.clamp((1.25 - distCenter) * dayFactor * (1 - this.caveBlend) * 0.42, 0, 0.35);
        this.sunScreenPos = alpha > 0.02 ? { x: sx, y: sy, alpha } : null;
      } else {
        this.sunScreenPos = null;
      }
    } else {
      this.sunScreenPos = null;
    }

    // Gentle biome ambient sounds & calm procedural pentatonic background music
    if (this.gameState === 'playing') {
      soundEngine.tickAmbientAndMusic(dt, this.currentBiome, this.inCave, sunSin <= 0, this.dimension);
    }

    if (this.cloudMat) {
      const duskWarmth = Math.max(0, 1 - Math.abs(sunSin) * 3.8) * (1 - this.caveBlend);
      _color.setRGB(
        THREE.MathUtils.lerp(0.28, 1.0, dayFactor) + duskWarmth * 0.16,
        THREE.MathUtils.lerp(0.34, 0.99, dayFactor) - duskWarmth * 0.06,
        THREE.MathUtils.lerp(0.5, 0.96, dayFactor) - duskWarmth * 0.2
      );
      this.cloudMat.color.lerp(_color, blend);
      this.cloudMat.opacity = THREE.MathUtils.lerp(0.52, 0.92, dayFactor);
      if (this.cloudMatB) {
        this.cloudMatB.color.copy(this.cloudMat.color);
        this.cloudMatB.opacity = this.cloudMat.opacity;
      }
    }

    // Dappled sunlight shafts filtering through nearby leaves during sunny forest/grove hours
    if (this.sunShaftGroup) {
      const inWoodedBiome =
        this.currentBiome === 'forest' ||
        this.currentBiome === 'forest_sleep' ||
        this.currentBiome === 'sakura_glade' ||
        this.currentBiome === 'jungle' ||
        this.currentBiome === 'spruce_forest' ||
        this.currentBiome === 'plains';
      const showShafts = dayFactor > 0.35 && this.caveBlend < 0.25 && !this.inWaterUnder && inWoodedBiome && this.gameState !== 'title';
      this.sunShaftGroup.visible = showShafts;
      if (showShafts) {
        this.sunShaftGroup.position.set(this.camera.position.x, this.camera.position.y - 1.2, this.camera.position.z);
        const beamAlpha = THREE.MathUtils.clamp((dayFactor - 0.35) * 0.36, 0, 0.22);
        const tilt = Math.atan2(sunCos * 0.68, Math.max(0.25, sunSin)) * 0.45;
        for (let i = 0; i < this.sunShaftGroup.children.length; i++) {
          const beam = this.sunShaftGroup.children[i];
          beam.rotation.z = tilt + Math.sin(this.uTime.value * 0.45 + i) * 0.04;
          this.sunShaftMats[i].opacity = beamAlpha * (0.72 + Math.sin(this.uTime.value * 0.9 + i * 1.3) * 0.25);
        }
      }
    }

    if (this.mistPlane && this.mistMat) {
      this.mistMat.color.lerp(_mistTargetCol, blend);
      this.mistMat.opacity = THREE.MathUtils.lerp(this.mistMat.opacity, target.mistOpacity, blend);
      this.mistPlane.visible = this.mistMat.opacity > 0.015;
      if (this.mistPlane.visible) {
        const mistY = Math.min(this.camera.position.y - 2.6, WATER_LEVEL + 1.35);
        this.mistPlane.position.set(this.camera.position.x, mistY, this.camera.position.z);
      }
    }

    // Handheld dynamic torch / lantern / campfire / 50 lamps glow in dark caves!
    if (this.handTorchLight) {
      const heldId = this.invState.toolbarSlots[this.invState.activeSlot];
      const lamp = typeof heldId === 'number' ? LAMP_BY_ID.get(heldId) : undefined;
      const lightSpec = lamp
        ? { color: new THREE.Color(lamp.r, lamp.g, lamp.b).getHex(), power: 5.4 * lamp.power }
        : heldId === BLOCKS.CAMPFIRE
          ? { color: 0xffae4a, power: 6.2 }
          : heldId === BLOCKS.TITANIUM_BEACON
            ? { color: 0x93e5ff, power: 7.4 }
            : heldId === BLOCKS.SILVER_LANTERN
              ? { color: 0xdbeafe, power: 5.8 }
              : heldId === BLOCKS.DARK_CRYSTAL_LAMP
                ? { color: 0xc084fc, power: 5.6 }
                : heldId === BLOCKS.SEA_LANTERN
                  ? { color: 0x7eeeff, power: 5.2 }
                  : heldId === BLOCKS.LANTERN
                    ? { color: 0xffca75, power: 5.2 }
                    : heldId === BLOCKS.GLOWSTONE
                      ? { color: 0xffd97d, power: 5.0 }
                      : heldId === BLOCKS.TORCH
                        ? { color: 0xffbe6b, power: 4.8 }
                        : null;
      if (lightSpec && this.gameState !== 'title') {
        const flicker = Math.sin(this.uTime.value * 8.4) * 0.22 + Math.cos(this.uTime.value * 13.1) * 0.14;
        const envBoost = THREE.MathUtils.lerp(1 - dayFactor * 0.55, 1.45, this.caveBlend);
        this.camera.getWorldDirection(_vec3A);
        this.handTorchLight.position.copy(this.camera.position).addScaledVector(_vec3A, 0.55);
        this.handTorchLight.color.setHex(lightSpec.color);
        this.handTorchLight.intensity = Math.max(0.4, lightSpec.power * envBoost + flicker);
      } else {
        this.handTorchLight.intensity = 0;
      }
    }

    // Ambient echoing water drip & deep rumble sound while exploring dark caves
    if (this.inCave && this.gameState === 'playing') {
      this.caveAmbienceTimer -= dt;
      if (this.caveAmbienceTimer <= 0) {
        if (Math.random() < 0.72) {
          soundEngine.playCaveDrip();
          this.caveAmbienceTimer = 3.8 + Math.random() * 5.2;
        } else {
          soundEngine.playCaveEcho();
          this.caveAmbienceTimer = 9.0 + Math.random() * 7.5;
        }
      }
    }

    // Update pooled dynamic torch lights to the 4 nearest placed torches/lanterns (throttled, zero per-frame allocations)
    if (this.torchLights.length > 0 && this.torchPositions.length > 0) {
      this.torchUpdateTimer -= dt;
      if (this.torchUpdateTimer <= 0) {
        this.torchUpdateTimer = 0.22;
        const cx = this.camera.position.x;
        const cy = this.camera.position.y;
        const cz = this.camera.position.z;
        const top = this.cachedTopTorches;
        top.length = 0;
        const topDist: number[] = [];
        for (let i = 0; i < this.torchPositions.length; i++) {
          const t = this.torchPositions[i];
          const dx = t.x - cx;
          const dy = t.y - cy;
          const dz = t.z - cz;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq > 576) continue;
          let pos = top.length;
          if (pos < this.torchLights.length) {
            top.push(t);
            topDist.push(dSq);
          } else if (dSq < topDist[pos - 1]) {
            top[pos - 1] = t;
            topDist[pos - 1] = dSq;
          } else {
            continue;
          }
          for (let j = top.length - 1; j > 0 && topDist[j] < topDist[j - 1]; j--) {
            const td = topDist[j]; topDist[j] = topDist[j - 1]; topDist[j - 1] = td;
            const tt = top[j]; top[j] = top[j - 1]; top[j - 1] = tt;
          }
        }
      }
      const flicker = Math.sin(this.uTime.value * 9.5) * 0.25 + Math.cos(this.uTime.value * 14.3) * 0.15;
      const boost = THREE.MathUtils.lerp(1 - dayFactor * 0.35, 1.55, this.caveBlend);
      for (let i = 0; i < this.torchLights.length; i++) {
        const pl = this.torchLights[i];
        if (i < this.cachedTopTorches.length) {
          const t = this.cachedTopTorches[i];
          const bid = this.getGlobalBlock(t.x, t.y, t.z);
          const lamp = LAMP_BY_ID.get(bid);
          if (lamp) {
            pl.color.setRGB(lamp.r, lamp.g, lamp.b);
            pl.intensity = boost * (3.8 * lamp.power + flicker);
          } else {
            pl.color.setHex(
              bid === BLOCKS.TITANIUM_BEACON
                ? 0x80e8ff
                : bid === BLOCKS.SILVER_LANTERN
                  ? 0xdbeafe
                  : bid === BLOCKS.DARK_CRYSTAL_LAMP
                    ? 0xc084fc
                    : bid === BLOCKS.CAMPFIRE
                      ? 0xffa644
                      : 0xffb55c
            );
            pl.intensity = boost * ((bid === BLOCKS.TITANIUM_BEACON ? 5.2 : bid === BLOCKS.CAMPFIRE ? 4.8 : 3.6) + flicker);
          }
          pl.position.set(t.x + 0.5, t.y + 0.85, t.z + 0.5);
        } else {
          pl.intensity = 0;
        }
      }
    }

    for (const c of this.cloudGroup.children) {
      const data = c.userData as { angle: number; dist: number; heightOff: number; speed: number };
      data.angle += dt * data.speed;
      c.position.set(
        this.camera.position.x + Math.cos(data.angle) * data.dist,
        Math.max(176, this.camera.position.y + data.heightOff),
        this.camera.position.z + Math.sin(data.angle) * data.dist
      );
      c.lookAt(this.camera.position);
    }
  }

  private updateCrops(dt: number) {
    this.cropTickAccum += dt;
    if (this.cropTickAccum < 1.2 || this.dimension !== 'overworld') return;
    this.cropTickAccum = 0;

    const px = Math.floor(this.camera.position.x);
    const pz = Math.floor(this.camera.position.z);
    for (let s = 0; s < 16; s++) {
      const rx = px + Math.floor((Math.random() - 0.5) * 40);
      const rz = pz + Math.floor((Math.random() - 0.5) * 40);
      const baseH = getTerrainHeightAt(rx, rz);
      for (let dy = -3; dy <= 5; dy++) {
        const y = baseH + dy;
        const b = this.getGlobalBlock(rx, y, rz);
        if (isFarmlandBlock(b)) {
          let wet = this.weather !== 'clear';
          for (let dx = -4; dx <= 4 && !wet; dx++) {
            for (let dz = -4; dz <= 4 && !wet; dz++) {
              if (isWaterBlock(this.getGlobalBlock(rx + dx, y, rz + dz))) wet = true;
            }
          }
          if (wet && b === BLOCKS.FARMLAND) {
            this.setGlobalBlock(rx, y, rz, BLOCKS.FARMLAND_WET, true, true);
          } else if (!wet && b === BLOCKS.FARMLAND_WET && Math.random() < 0.2) {
            this.setGlobalBlock(rx, y, rz, BLOCKS.FARMLAND, true, true);
          }
          const above = this.getGlobalBlock(rx, y + 1, rz);
          if (isWheatCropBlock(above) && Math.random() < (wet ? 0.55 : 0.2)) {
            const nextStage = getNextWheatStage(above);
            if (nextStage !== null) {
              this.setGlobalBlock(rx, y + 1, rz, nextStage, true, true);
              if (Math.abs(rx - px) < 16 && Math.abs(rz - pz) < 16) {
                this.spawnParticles(rx + 0.5, y + 1.45, rz + 0.5, 4, 0.38, 0.9, 0.42, 1.2, 1, 0.06, 0.4);
              }
            }
          }
        }
      }
    }
  }

  private emitHUD() {
    const phaseKind = getTimeOfDayPhase(this.timeOfDay);
    const isNight = phaseKind === 'night';
    const timeOfDayLabel = getTimeOfDayLabel(phaseKind);

    let activeBoss: BossHUDInfo | null = null;
    let bestBossDist = 44;
    let tamedWolvesCount = 0;
    for (const m of this.entities) {
      if (m.state === 'ko') continue;
      if ((m.type === 'wolf' || m.type === 'fox') && m.tamed) tamedWolvesCount++;
      if (isBossMobType(m.type)) {
        const d = this.camera.position.distanceTo(m.group.position);
        if (d < bestBossDist) {
          bestBossDist = d;
          activeBoss = {
            id: String(m.id),
            name:
              m.type === 'sculk_warden'
                ? 'Vệ Binh Bóng Tối (Warden)'
                : m.type === 'elder_guardian'
                  ? 'Thần Biển Cả (Elder Guardian)'
                  : 'Chúa Tể Dung Nham (Lava Overlord)',
            hp: Math.max(0, Math.ceil(m.hp)),
            maxHp: m.maxHp,
            type: m.type as 'elder_guardian' | 'lava_overlord' | 'sculk_warden',
          };
        }
      }
    }

    const viewW = this.container.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280);
    const viewH = this.container.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720);
    const projectedPopups: NonNullable<HUDState['damagePopups']> = [];
    for (const dp of this.damagePopups) {
      this.projVec.copy(dp.worldPos).project(this.camera);
      if (this.projVec.z >= -1 && this.projVec.z <= 1) {
        projectedPopups.push({
          id: dp.id,
          text: dp.text,
          x: (this.projVec.x * 0.5 + 0.5) * viewW,
          y: (-this.projVec.y * 0.5 + 0.5) * viewH,
          color: dp.color,
          crit: dp.crit,
          opacity: Math.max(0, 1 - dp.age / 0.9),
        });
      }
    }

    // Project nearby sign post custom labels onto screen space
    const nearbySigns: NonNullable<HUDState['nearbySigns']> = [];
    for (const [sKey, sText] of this.signs.entries()) {
      const isNetherKey = sKey.startsWith('n:');
      if (isNetherKey !== (this.dimension === 'nether')) continue;
      const raw = isNetherKey ? sKey.slice(2) : sKey;
      const [sxStr, syStr, szStr] = raw.split(',');
      const sx = Number(sxStr) + 0.5;
      const sy = Number(syStr) + 1.15;
      const sz = Number(szStr) + 0.5;
      const d = Math.hypot(sx - this.camera.position.x, sy - this.camera.position.y, sz - this.camera.position.z);
      if (d > 14) continue;
      this.projVec.set(sx, sy, sz).project(this.camera);
      if (this.projVec.z >= -1 && this.projVec.z <= 1) {
        nearbySigns.push({
          key: sKey,
          text: sText,
          x: (this.projVec.x * 0.5 + 0.5) * viewW,
          y: (-this.projVec.y * 0.5 + 0.5) * viewH,
          opacity: Math.max(0.15, Math.min(1, 1 - (d - 4) / 10)),
        });
      }
    }
    const ridingVehicle = this.ridingVehicleId !== null
      ? (this.vehicles.find((v) => v.id === this.ridingVehicleId)?.kind ?? null)
      : null;

    const armorBonus = getEnchantedArmorBonus(this.invState.enchants, Object.values(this.invState.equipment));
    this.callbacks.onHUDUpdate({
      hp: Math.round(this.hp * 2) / 2,
      maxHp: this.maxHp,
      food: Math.ceil(this.food),
      maxFood: this.maxFood,
      oxygen: Math.ceil(this.oxygen),
      maxOxygen: this.maxOxygen,
      coords: {
        x: Math.floor(this.camera.position.x),
        y: Math.floor(this.camera.position.y - this.playerHeight),
        z: Math.floor(this.camera.position.z),
      },
      biome: this.currentBiome,
      dimension: this.dimension,
      weather: this.weather,
      timeOfDayLabel,
      isNight,
      activeSlot: this.invState.activeSlot,
      toolbarSlots: this.invState.toolbarSlots,
      inventory: this.invState.inventory,
      blocksMined: this.blocksMined,
      mobsDefeated: this.mobsDefeated,
      daysSurvived: Math.max(1, Math.floor(this.timeOfDay / (Math.PI * 2)) + 1),
      targetName: this.targetBlockName,
      targetBlockId: this.targetBlockId,
      graphicsQuality: this.graphicsQuality,
      muted: soundEngine.muted,
      lastPickup: this.lastPickup,
      activeSlotKey: this.activeSlotKey,
      activeFurnace: this.openFurnaceKey ? (this.furnaces.get(this.openFurnaceKey) ?? null) : null,
      inLava: this.inLava,
      inWater: this.inWaterUnder,
      inCave: this.inCave,
      armorPoints: Math.min(20, getTotalArmorPoints(this.invState.equipment) + armorBonus),
      equipment: this.invState.equipment,
      durability: this.invState.durability,
      enchants: this.invState.enchants ?? {},
      homeCoords: { x: Math.floor(this.spawnX), y: Math.floor(this.spawnY), z: Math.floor(this.spawnZ) },
      yaw: _euler.setFromQuaternion(this.camera.quaternion, 'YXZ').y,
      activeChest: this.openChestKey ? { key: this.openChestKey, items: this.chests.get(this.openChestKey) ?? {} } : null,
      mobileControls: this.mobileControls,
      isBlocking: this.isBlocking,
      cameraMode: this.cameraMode,
      isSitting: this.isSitting,
      isCrouching: this.isCrouching,
      isEating: this.eatTimer > 0,
      isSnowCold: this.isSnowCold,
      inWeb: this.inWeb,
      recipeCount: TOTAL_RECIPE_COUNT,
      nightBrightness: this.nightBrightness,
      activeBoss,
      damagePopups: projectedPopups,
      tamedWolvesCount,
      portalProgress: Math.min(1, this.portalTimer / 0.85),
      gameMode: this.gameMode,
      isFlying: this.isFlying,
      waypoints: this.waypoints,
      worldId: this.worldId,
      worldName: this.worldName,
      worldSeed: this.worldSeed,
      masterVolume: this.settings.masterVolume,
      musicVolume: this.settings.musicVolume,
      sfxVolume: this.settings.sfxVolume,
      mouseSensitivity: this.settings.mouseSensitivity,
      fpsCap: this.settings.fpsCap,
      drawDistance: this.settings.drawDistance,
      sunScreen: this.sunScreenPos,
      xp: this.xp,
      xpToNext: getXpForNextLevel(this.level),
      level: this.level,
      pinnedRecipes: this.settings.pinnedRecipes,
      keybinds: this.settings.keybinds,
      ridingVehicle,
      editingSignKey: this.editingSignKey,
      editingSignText: this.editingSignKey ? (this.signs.get(this.editingSignKey) ?? '') : '',
      nearbySigns,
      activeVillagerProfession: this.activeVillagerProfession,
    });
  }

  private updateExplosivesAndEffects(dt: number) {
    // 1. Primed TNT pulsing fuse countdown
    for (let i = this.primedTnts.length - 1; i >= 0; i--) {
      const pt = this.primedTnts[i];
      pt.fuse -= dt;
      const flash = Math.sin(pt.fuse * 26) > 0;
      const mat = pt.mesh.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(flash ? 0xffffff : 0x330000);
      const pulse = pt.fuse < 0.7 ? 1 + (0.7 - pt.fuse) * 0.25 : 1;
      pt.mesh.scale.setScalar(pulse);
      if (Math.random() < 0.35) {
        this.spawnParticles(pt.mesh.position.x, pt.mesh.position.y + 0.55, pt.mesh.position.z, 1, 0.9, 0.9, 0.85, 1.4, -2, 0.08, 0.45);
      }
      if (pt.fuse <= 0) {
        const bx = Math.floor(pt.mesh.position.x);
        const by = Math.floor(pt.mesh.position.y);
        const bz = Math.floor(pt.mesh.position.z);
        this.scene.remove(pt.mesh);
        pt.mesh.geometry.dispose();
        mat.dispose();
        this.primedTnts.splice(i, 1);
        this.explodeAt(bx, by, bz, 3);
      }
    }

    // 2. Thrown snowballs & dynamite
    for (let i = this.throwables.length - 1; i >= 0; i--) {
      const th = this.throwables[i];
      th.life -= dt;
      th.vel.y -= 18 * dt;
      th.mesh.position.addScaledVector(th.vel, dt);
      if (th.kind === 'dynamite') {
        th.mesh.rotation.x += dt * 11;
        th.mesh.rotation.z += dt * 6;
        if (Math.random() < 0.5) {
          this.spawnParticles(th.mesh.position.x, th.mesh.position.y, th.mesh.position.z, 1, 1, 0.7, 0.2, 1.2, 2, 0.06, 0.25);
        }
      }
      let hitSolid = !isPassableBlock(this.getGlobalBlock(th.mesh.position.x, th.mesh.position.y, th.mesh.position.z));
      let hitMob: MobEntity | null = null;
      for (const m of this.entities) {
        if (m.state === 'ko') continue;
        if (th.mesh.position.distanceTo(_vec3A.set(m.group.position.x, m.group.position.y + 0.75, m.group.position.z)) < 1.05) {
          hitMob = m;
          break;
        }
      }
      if (th.kind === 'snowball' && (hitSolid || hitMob || th.life <= 0)) {
        this.spawnParticles(th.mesh.position.x, th.mesh.position.y, th.mesh.position.z, 10, 0.94, 0.97, 1, 3.6, 12, 0.08, 0.45);
        if (hitMob) {
          hitMob.hp -= 1;
          hitMob.hurtFlash = 0.14;
          hitMob.velY = 3.8;
          soundEngine.playHit();
          this.addDamagePopup(hitMob.group.position.x, hitMob.group.position.y + 1.4, hitMob.group.position.z, '-1', '#e0f2fe', false);
          if (hitMob.hp <= 0) {
            hitMob.state = 'ko';
            hitMob.koTimer = 0.35;
            this.mobsDefeated++;
            this.awardXp(5, hitMob.group.position);
          }
        }
        this.scene.remove(th.mesh);
        th.mesh.geometry.dispose();
        (th.mesh.material as THREE.Material).dispose();
        this.throwables.splice(i, 1);
      } else if (th.kind === 'dynamite' && (hitSolid || hitMob || th.life <= 0)) {
        const bx = Math.floor(th.mesh.position.x);
        const by = Math.floor(th.mesh.position.y);
        const bz = Math.floor(th.mesh.position.z);
        this.scene.remove(th.mesh);
        th.mesh.geometry.dispose();
        (th.mesh.material as THREE.Material).dispose();
        this.throwables.splice(i, 1);
        this.explodeAt(bx, by, bz, 2);
      }
    }

    // 3. Expanding explosion shockwave rings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      const t = Math.min(1, sw.age / sw.maxAge);
      const ease = 1 - (1 - t) * (1 - t);
      const s = 0.6 + ease * sw.maxRadius;
      sw.mesh.scale.set(s, s, s);
      const mat = sw.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - t) * 0.85);
      if (sw.age >= sw.maxAge) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        mat.dispose();
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private updateFurnaces(dt: number) {
    let anyChanged = false;
    let forceHud = false;
    for (const [key, state] of this.furnaces.entries()) {
      const wasLit = state.isLit;
      const res = stepFurnace(state, dt);
      this.furnaces.set(key, res.next);
      if (res.consumedFuelId === 'lava_bucket') {
        // Return empty iron bucket when lava bucket burns out!
        this.invState = addItemToInventory(this.invState, 'bucket', 1);
      }
      if (key !== 'portable' && wasLit !== res.next.isLit) {
        const keyIsNether = key.startsWith('n:');
        if (keyIsNether === (this.dimension === 'nether')) {
          const rawKey = keyIsNether ? key.slice(2) : key;
          const [fx, fy, fz] = rawKey.split(',').map(Number);
          const cur = this.getGlobalBlock(fx, fy, fz);
          if (cur === BLOCKS.FURNACE || cur === BLOCKS.FURNACE_LIT) {
            this.setGlobalBlock(fx, fy, fz, res.next.isLit ? BLOCKS.FURNACE_LIT : BLOCKS.FURNACE);
          }
        }
      }
      if (res.next.isLit && key !== 'portable' && Math.random() < Math.min(dt * 3.5, 0.85)) {
        const keyIsNether = key.startsWith('n:');
        if (keyIsNether === (this.dimension === 'nether')) {
          const rawKey = keyIsNether ? key.slice(2) : key;
          const [fx, fy, fz] = rawKey.split(',').map(Number);
          this.spawnParticles(fx + 0.5, fy + 1.05, fz + 0.5, 1, 0.95, 0.55, 0.16, 0.8, -1.2, 0.08, 0.75);
        }
      }
      if (key === this.openFurnaceKey) {
        anyChanged = true;
        if (wasLit !== res.next.isLit || res.completedItem) forceHud = true;
      }
    }
    if (this.gameState === 'furnace' && anyChanged) {
      this.furnaceHudAccum += dt;
      if (forceHud || this.furnaceHudAccum >= 0.1) {
        this.furnaceHudAccum = 0;
        this.emitHUD();
      }
    }
  }

  private updateFluids(dt: number) {
    if (this.fluidQueue.length === 0) return;
    this.waterTickAccum += dt;
    this.lavaTickAccum += dt;
    const doWater = this.waterTickAccum >= 0.24;
    const doLava = this.lavaTickAccum >= 0.76;
    if (!doWater && !doLava) return;
    if (doWater) this.waterTickAccum = 0;
    if (doLava) this.lavaTickAccum = 0;

    const batch = Math.min(this.fluidQueue.length, 18);
    const pending: { x: number; y: number; z: number }[] = [];
    for (let i = 0; i < batch; i++) {
      const node = this.fluidQueue.shift()!;
      const k = `${node.x},${node.y},${node.z}`;
      this.fluidQueueSet.delete(k);
      const id = this.getGlobalBlock(node.x, node.y, node.z);
      const kind = getFluidKind(id);
      if (!kind) continue;
      if (kind === 'water' && !doWater) {
        pending.push(node);
        continue;
      }
      if (kind === 'lava' && !doLava) {
        pending.push(node);
        continue;
      }

      const level = this.fluidLevels.get(k) ?? 0;
      const maxSpread = kind === 'water' ? WATER_MAX_SPREAD : LAVA_MAX_SPREAD;
      const fluidBlock: BlockId = kind === 'lava' ? BLOCKS.LAVA : BLOCKS.WATER;

      // 1. Flow downward first (gravity)
      const by = node.y - 1;
      if (by > 1) {
        const below = this.getGlobalBlock(node.x, by, node.z);
        const belowKind = getFluidKind(below);
        if (belowKind && belowKind !== kind) {
          const mix = getFluidMixResult(belowKind, kind, this.fluidLevels.get(`${node.x},${by},${node.z}`) ?? 0);
          if (mix) {
            this.setGlobalBlock(node.x, by, node.z, mix, true, true);
            this.spawnParticles(node.x + 0.5, by + 1.0, node.z + 0.5, 5, 0.9, 0.94, 1.0, 1.8, -2.5, 0.12, 0.6);
          }
        } else if (canFluidReplace(below)) {
          this.fluidLevels.set(`${node.x},${by},${node.z}`, 1);
          this.setGlobalBlock(node.x, by, node.z, fluidBlock, true, true);
          this.enqueueFluid(node.x, by, node.z);
          continue;
        }
      }

      // 2. Spread sideways if below is solid/fluid and spread level allows
      if (level < maxSpread) {
        const nextLevel = level + 1;
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        for (const [dx, dz] of dirs) {
          const nx = node.x + dx;
          const nz = node.z + dz;
          const nbr = this.getGlobalBlock(nx, node.y, nz);
          const nbrKind = getFluidKind(nbr);
          if (nbrKind && nbrKind !== kind) {
            const mix = getFluidMixResult(nbrKind, kind, this.fluidLevels.get(`${nx},${node.y},${nz}`) ?? 0);
            if (mix) {
              this.setGlobalBlock(nx, node.y, nz, mix, true, true);
              this.spawnParticles(nx + 0.5, node.y + 0.9, nz + 0.5, 5, 0.92, 0.95, 1.0, 1.6, -2.2, 0.12, 0.6);
            }
          } else if (canFluidReplace(nbr)) {
            this.fluidLevels.set(`${nx},${node.y},${nz}`, nextLevel);
            this.setGlobalBlock(nx, node.y, nz, fluidBlock, true, true);
            this.enqueueFluid(nx, node.y, nz);
          } else if (nbrKind === kind) {
            const nbrLvl = this.fluidLevels.get(`${nx},${node.y},${nz}`) ?? 0;
            if (nbrLvl > nextLevel) {
              this.fluidLevels.set(`${nx},${node.y},${nz}`, nextLevel);
              this.enqueueFluid(nx, node.y, nz);
            }
          }
        }
      }
    }
    for (const p of pending) this.enqueueFluid(p.x, p.y, p.z);
  }

  private updateFallingLeaves(dt: number) {
    // Biome-specific falling leaves, pink sakura petals & snowflakes rendered in ONE pooled InstancedMesh draw call!
    const isSleep = this.currentBiome === 'forest_sleep';
    const isSnow = this.currentBiome === 'snow';
    const isSakura = this.currentBiome === 'sakura_glade';
    const isJungle = this.currentBiome === 'jungle';
    const spawnInterval = isSleep ? 0.065 : isSakura ? 0.068 : isSnow ? 0.085 : isJungle ? 0.24 : 0.36;
    const maxDrops = this.isSoftwareGl
      ? (isSleep || isSakura ? 24 : isSnow ? 18 : 12)
      : isSleep
        ? 72
        : isSakura
          ? 70
          : isSnow
            ? 60
            : isJungle
              ? 36
              : 26;

    const pushLeafColor = (kind: 'oak' | 'birch' | 'yellow' | 'orange' | 'red' | 'sakura' | 'snow'): [number, number, number] => {
      if (kind === 'sakura') return [0.98, 0.66, 0.83];
      if (kind === 'snow') return [0.97, 0.98, 1.0];
      if (kind === 'birch') return [0.85, 0.66, 0.2];
      if (kind === 'yellow') return [0.96, 0.77, 0.19];
      if (kind === 'orange') return [0.95, 0.49, 0.09];
      if (kind === 'red') return [0.84, 0.21, 0.18];
      return [0.37, 0.64, 0.2];
    };

    this.leafSpawnAccum += dt;
    if (this.leafSpawnAccum >= spawnInterval && this.leafDrops.length < maxDrops && this.leafDrops.length < MAX_LEAF_DROPS) {
      this.leafSpawnAccum = 0;
      const rx = Math.floor(this.camera.position.x + (Math.random() - 0.5) * 24);
      const rz = Math.floor(this.camera.position.z + (Math.random() - 0.5) * 24);
      if (isSakura && !this.inCave && Math.random() < 0.72) {
        const startY = Math.max(this.camera.position.y + 4 + Math.random() * 7, getTerrainHeightAt(rx, rz) + 5 + Math.random() * 4);
        const [r, g, b] = pushLeafColor('sakura');
        this.leafDrops.push({
          x: rx + Math.random(),
          y: startY,
          z: rz + Math.random(),
          vx: 0.48 + Math.random() * 0.45,
          vy: -0.78 - Math.random() * 0.38,
          vz: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          life: 8.5,
          scale: 0.85 + Math.random() * 0.45,
          r,
          g,
          b,
          kind: 'sakura',
        });
        this.leafColorsDirty = true;
      } else if (isSnow && !this.inCave) {
        const [r, g, b] = pushLeafColor('snow');
        this.leafDrops.push({
          x: rx + Math.random(),
          y: this.camera.position.y + 8 + Math.random() * 4,
          z: rz + Math.random(),
          vx: 0.45 + Math.random() * 0.55,
          vy: -1.7 - Math.random() * 0.8,
          vz: (Math.random() - 0.5) * 0.5,
          phase: Math.random() * Math.PI * 2,
          life: 6.5,
          scale: 0.55 + Math.random() * 0.45,
          r,
          g,
          b,
          kind: 'snow',
        });
        this.leafColorsDirty = true;
      } else {
        const topY = getTerrainHeightAt(rx, rz);
        for (let dy = 3; dy <= 10; dy++) {
          const b = this.getGlobalBlock(rx, topY + dy, rz);
          if (
            b === BLOCKS.LEAVES ||
            b === BLOCKS.BIRCH_LEAVES ||
            b === BLOCKS.SWAMP_LEAVES ||
            b === BLOCKS.SPRUCE_LEAVES ||
            b === BLOCKS.DARK_OAK_LEAVES ||
            b === BLOCKS.ACACIA_LEAVES ||
            b === BLOCKS.SLEEP_LEAVES_YELLOW ||
            b === BLOCKS.SLEEP_LEAVES_ORANGE ||
            b === BLOCKS.SLEEP_LEAVES_RED ||
            b === BLOCKS.SAKURA_LEAVES ||
            b === BLOCKS.SNOW_LEAVES ||
            b === EXTRA_BLOCK_IDS.JUNGLE_LEAVES
          ) {
            const kind: 'oak' | 'birch' | 'yellow' | 'orange' | 'red' | 'sakura' | 'snow' =
              b === BLOCKS.SAKURA_LEAVES
                ? 'sakura'
                : b === BLOCKS.SNOW_LEAVES
                  ? 'snow'
                  : b === BLOCKS.BIRCH_LEAVES
                    ? 'birch'
                    : b === BLOCKS.SLEEP_LEAVES_YELLOW
                      ? 'yellow'
                      : b === BLOCKS.SLEEP_LEAVES_ORANGE
                        ? 'orange'
                        : b === BLOCKS.SLEEP_LEAVES_RED
                          ? 'red'
                          : 'oak';
            const [cr, cg, cb] = pushLeafColor(kind);
            this.leafDrops.push({
              x: rx + Math.random(),
              y: topY + dy - 0.1,
              z: rz + Math.random(),
              vx: 0.35 + Math.random() * 0.4,
              vy: -0.9 - Math.random() * 0.38,
              vz: (Math.random() - 0.5) * 0.4,
              phase: Math.random() * Math.PI * 2,
              life: 7.5,
              scale: 1.0,
              r: cr,
              g: cg,
              b: cb,
              kind,
            });
            this.leafColorsDirty = true;
            break;
          }
        }
      }
    }

    for (let i = this.leafDrops.length - 1; i >= 0; i--) {
      const lf = this.leafDrops[i];
      lf.life -= dt;
      lf.phase += dt * 3.2;
      lf.x += (lf.vx + Math.sin(lf.phase) * 0.55) * dt;
      lf.y += lf.vy * dt;
      lf.z += (lf.vz + Math.cos(lf.phase * 0.8) * 0.4) * dt;

      const bx = Math.floor(lf.x);
      const by = Math.floor(lf.y);
      const bz = Math.floor(lf.z);
      const below = this.getGlobalBlock(bx, by, bz);
      if (lf.life <= 0 || (below !== BLOCKS.AIR && !isNonSolidFlora(below))) {
        if (lf.kind !== 'snow' && below !== BLOCKS.AIR && !isWaterBlock(below) && below !== BLOCKS.LAVA && !isNonSolidFlora(below)) {
          if (this.getGlobalBlock(bx, by + 1, bz) === BLOCKS.AIR && Math.random() < (lf.kind === 'sakura' ? 0.22 : 0.16)) {
            this.setGlobalBlock(bx, by + 1, bz, lf.kind === 'sakura' ? BLOCKS.FALLEN_PETAL : BLOCKS.FALLEN_LEAF, true, true);
          }
        }
        const last = this.leafDrops.length - 1;
        if (i !== last) this.leafDrops[i] = this.leafDrops[last];
        this.leafDrops.pop();
        this.leafColorsDirty = true;
      }
    }

    const activeCount = this.leafDrops.length;
    if (activeCount > 0 || this.prevLeafActiveCount > 0) {
      for (let i = 0; i < activeCount; i++) {
        const lf = this.leafDrops[i];
        _vec3A.set(lf.x, lf.y, lf.z);
        _leafEuler.set(Math.sin(lf.phase) * 0.7, lf.phase * 0.9, Math.cos(lf.phase) * 0.6);
        _quat.setFromEuler(_leafEuler);
        _scale.set(lf.scale, lf.scale, lf.scale);
        _mat4.compose(_vec3A, _quat, _scale);
        this.leafInstanceMesh.setMatrixAt(i, _mat4);
        if (this.leafColorsDirty) {
          this.leafInstanceMesh.setColorAt(i, _color.setRGB(lf.r, lf.g, lf.b));
        }
      }
      if (activeCount < this.prevLeafActiveCount) {
        _mat4.makeScale(0, 0, 0);
        for (let i = activeCount; i < this.prevLeafActiveCount; i++) {
          this.leafInstanceMesh.setMatrixAt(i, _mat4);
        }
      }
      this.leafInstanceMesh.instanceMatrix.needsUpdate = true;
      if (this.leafColorsDirty && this.leafInstanceMesh.instanceColor) {
        this.leafInstanceMesh.instanceColor.needsUpdate = true;
        this.leafColorsDirty = false;
      }
      this.prevLeafActiveCount = activeCount;
    }
  }

  private startLoop() {
    this.lastTimestamp = performance.now();
    const tick = () => {
      if (this.isDisposed) return;
      const now = performance.now();
      const capMs = getEffectiveFrameIntervalMs(this.settings.fpsCap);
      if (capMs > 0 && now - this.lastRenderTimeMs < capMs - 1.5) {
        if (this.isSoftwareGl) {
          this.frameId = window.setTimeout(tick, 4);
        } else {
          this.frameId = requestAnimationFrame(tick);
        }
        return;
      }
      this.lastRenderTimeMs = now;
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.uTime.value += dt;
      if (this.lavaMat) {
        this.lavaMat.emissiveIntensity = 0.82 + Math.sin(this.uTime.value * 3.1) * 0.18;
      }

      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      } else {
        const simDt = dt;
        const furnaceDt = Math.min(Math.max(rawDt, 0.001), 2.0);
        if (this.gameState === 'title') {
          this.titleOrbitAngle += simDt * 0.14;
          const cx = this.spawnX + 0.5 + Math.cos(this.titleOrbitAngle) * 16;
          const cz = this.spawnZ + 0.5 + Math.sin(this.titleOrbitAngle) * 16;
          const groundY = Math.max(WATER_LEVEL + 1, getTerrainHeightAt(Math.floor(cx), Math.floor(cz)));
          this.camera.position.set(cx, groundY + 7.5 + Math.sin(this.titleOrbitAngle * 1.5) * 1.2, cz);
          this.camera.lookAt(this.spawnX + 0.5, this.spawnY + 1, this.spawnZ + 0.5);
          this.handGroup.visible = false;
          this.leftHandGroup.visible = false;
          this.processChunkQueue();
          this.updateAtmosphere(simDt);
          this.updateParticles(simDt);
          this.updateFallingLeaves(simDt);
          this.updateFarWireframeAndBirds(simDt);
          this.updateMobs(simDt);
        } else if (this.gameState === 'playing') {
          this.handGroup.visible = true;
          this.leftHandGroup.visible = true;
          this.elapsedSeconds += simDt;
          this.targetHighlightTimer = Math.max(0, this.targetHighlightTimer - simDt);
          this.updatePlayer(simDt);
          this.loadChunksAround(this.camera.position.x, this.camera.position.z, false);
          this.processChunkQueue();
          this.updateChunkLayerVisibility(false);
          this.updateTargetHighlight();
          this.updateMining(simDt);
          this.updateCrops(simDt);
          this.updateFluids(simDt);
          this.updateFurnaces(furnaceDt);
          this.updateFallingLeaves(simDt);
          this.updateFarWireframeAndBirds(simDt);
          this.updateAtmosphere(simDt);
          this.updateDrops(simDt);
          this.updateMobs(simDt);
          this.updateExplosivesAndEffects(simDt);
          this.updateParticles(simDt);
          this.hudSyncAccum += simDt;
          if (this.hudSyncAccum >= 0.15) {
            this.hudSyncAccum = 0;
            this.emitHUD();
          }
          this.saveAccum += simDt;
          if (this.saveAccum >= 5.0) {
            this.saveAccum = 0;
            this.saveNow();
          }
        } else if (
          this.gameState === 'furnace' ||
          this.gameState === 'crafting' ||
          this.gameState === 'chest' ||
          this.gameState === 'enchanting'
        ) {
          this.updateFurnaces(furnaceDt);
          this.updateAtmosphere(simDt);
        }
      }

      if (this.shakeTrauma > 0) {
        this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.2);
        const shake = this.shakeTrauma * this.shakeTrauma * 0.04;
        _euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
        _euler.z = (Math.random() - 0.5) * shake;
        this.camera.quaternion.setFromEuler(_euler);
      } else {
        _euler.setFromQuaternion(this.camera.quaternion, 'YXZ');
        if (Math.abs(_euler.z) > 1e-5) {
          _euler.z = 0;
          this.camera.quaternion.setFromEuler(_euler);
        }
      }

      // Render 3rd-person handsome balanced character rig without mutating physics camera position!
      const isThird = this.cameraMode !== 'first' && this.gameState !== 'title' && this.playerRig !== null;
      if (isThird && this.playerRig) {
        this.handGroup.visible = false;
        this.leftHandGroup.visible = false;
        const eyeX = this.camera.position.x;
        const eyeY = this.camera.position.y;
        const eyeZ = this.camera.position.z;
        _savedQuat.copy(this.camera.quaternion);
        const savedEuler = _euler.setFromQuaternion(_savedQuat, 'YXZ');
        const playerYaw = savedEuler.y;

        this.playerRig.root.visible = true;
        const moving = this.playerDir.lengthSq() > 0.01 && !this.isSitting;
        posePlayerRig(this.playerRig, {
          eyeX,
          eyeY,
          eyeZ,
          playerHeight: this.playerHeight,
          playerYaw,
          headPitch: savedEuler.x,
          moving,
          walkCycle: this.playerWalkCycle,
          isSitting: this.isSitting,
          crouchBlend: this.crouchBlend,
          isBlocking: this.isBlocking,
          isMining: this.isMiningHeld || this.mobileMineHeld,
          minePhase: this.mineSwingPhase,
          eatProgress: this.eatTimer > 0 ? 1 - this.eatTimer / this.eatDuration : 0,
        });

        const heldId = this.invState.toolbarSlots[this.invState.activeSlot];
        const eqHash = `${this.invState.equipment.helmet}|${this.invState.equipment.chestplate}|${this.invState.equipment.leggings}|${this.invState.equipment.boots}|${this.invState.equipment.offhand}|${heldId}`;
        if (eqHash !== this.lastRigEquipHash) {
          this.lastRigEquipHash = eqHash;
          syncPlayerRigEquipment(this.playerRig, this.invState.equipment, heldId, {
            opaque: this.opaqueMat,
            cutout: this.cutoutMat,
          });
        }

        const dir = _vec3B;
        this.camera.getWorldDirection(dir);
        const offsetSign = this.cameraMode === 'third_back' ? -1 : 1;
        const targetDist = this.cameraMode === 'third_back' ? 3.8 : 3.3;
        let finalDist = targetDist;
        for (let step = 0.6; step <= targetDist; step += 0.45) {
          const tx = eyeX + dir.x * offsetSign * step;
          const ty = eyeY + 0.35 + dir.y * offsetSign * step;
          const tz = eyeZ + dir.z * offsetSign * step;
          if (!isPassableBlock(this.getGlobalBlock(tx, ty, tz))) {
            finalDist = Math.max(0.7, step - 0.4);
            break;
          }
        }
        this.camera.position.set(
          eyeX + dir.x * offsetSign * finalDist,
          eyeY + 0.35 + dir.y * offsetSign * finalDist,
          eyeZ + dir.z * offsetSign * finalDist
        );
        this.camera.lookAt(eyeX, eyeY - 0.15 - this.crouchBlend * 0.25, eyeZ);

        this.renderer.render(this.scene, this.camera);

        this.camera.position.set(eyeX, eyeY, eyeZ);
        this.camera.quaternion.copy(_savedQuat);
      } else {
        if (this.playerRig) this.playerRig.root.visible = false;
        const physicsEyeY = this.camera.position.y;
        const eatNod = this.eatTimer > 0 ? Math.sin((1 - this.eatTimer / this.eatDuration) * Math.PI * 6) * 0.015 : 0;
        if (this.gameState !== 'title') {
          this.camera.position.y = this.getRenderEyeY() - this.mineImpactRecoil * 0.055 + eatNod;
        }
        this.renderer.render(this.scene, this.camera);
        this.camera.position.y = physicsEyeY;
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.isDisposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('pointerlockerror', this.onPointerLockError);
    document.removeEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('pagehide', this.onPageSave);
    window.removeEventListener('beforeunload', this.onPageSave);

    for (const c of this.chunks.values()) {
      c.mesh.children.forEach((child) => {
        if (child instanceof THREE.Mesh) child.geometry.dispose();
      });
    }
    if (this.mistPlane) {
      this.mistPlane.geometry.dispose();
      this.mistMat.alphaMap?.dispose();
      this.mistMat.dispose();
    }
    if (this.mobShadowGeo) {
      this.mobShadowGeo.dispose();
      this.mobShadowGeo = null;
    }
    if (this.mobShadowMat) {
      this.mobShadowMat.dispose();
      this.mobShadowMat = null;
    }
    if (this.farWireframeLine) {
      this.farWireframeLine.geometry.dispose();
      this.farWireframeLine = null;
    }
    if (this.farWireframeMat) {
      this.farWireframeMat.dispose();
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  private initFarWireframeAndBirds() {
    // Distant wireframe horizon contour ring ("chỉ hiện khung")
    this.farWireframeGroup = new THREE.Group();
    this.farWireframeMat = new THREE.LineBasicMaterial({
      color: 0x4b6a7f,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      fog: false,
    });
    this.scene.add(this.farWireframeGroup);

    // Ambient colorful voxel birds gliding above forests, plains, jungles & sakura groves
    this.birdGroup = new THREE.Group();
    const palettes = [
      { body: 0x3b82f6, wing: 0x1d4ed8, belly: 0xe2e8f0 }, // bluejay
      { body: 0xef4444, wing: 0x7f1d1d, belly: 0xfde68a }, // robin
      { body: 0xf59e0b, wing: 0x92400e, belly: 0xfef3c7 }, // golden finch
      { body: 0xf8fafc, wing: 0xcbd5e1, belly: 0xffffff }, // white dove
      { body: 0xf472b6, wing: 0xbe185d, belly: 0xfce7f3 }, // sakura finch
      { body: 0x1e293b, wing: 0x0f172a, belly: 0xe2e8f0 }, // swallow
    ];
    const birdCount = this.isSoftwareGl || this.graphicsQuality === 'balanced' ? 6 : 10;
    const bodyGeo = new THREE.BoxGeometry(0.18, 0.14, 0.34);
    const wingGeo = new THREE.BoxGeometry(0.32, 0.04, 0.18);
    const beakGeo = new THREE.BoxGeometry(0.06, 0.05, 0.11);
    const tailGeo = new THREE.BoxGeometry(0.12, 0.04, 0.18);
    const beakMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    for (let i = 0; i < birdCount; i++) {
      const p = palettes[i % palettes.length];
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshLambertMaterial({ color: p.body });
      const wingMat = new THREE.MeshLambertMaterial({ color: p.wing });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.castShadow = false;
      const beak = new THREE.Mesh(beakGeo, beakMat);
      beak.position.set(0, 0.01, 0.22);
      const tail = new THREE.Mesh(tailGeo, wingMat);
      tail.position.set(0, 0.03, -0.22);
      tail.rotation.x = 0.2;

      const wingL = new THREE.Mesh(wingGeo, wingMat);
      wingL.position.set(-0.22, 0.03, 0);
      wingL.castShadow = false;
      const wingR = new THREE.Mesh(wingGeo, wingMat);
      wingR.position.set(0.22, 0.03, 0);
      wingR.castShadow = false;

      g.add(body, beak, tail, wingL, wingR);
      this.birdGroup.add(g);
      const angle = (i / birdCount) * Math.PI * 2;
      this.birds.push({
        group: g,
        wingL,
        wingR,
        offsetX: (Math.random() - 0.5) * 34,
        offsetZ: (Math.random() - 0.5) * 34,
        radius: 14 + Math.random() * 24,
        angle,
        speed: 0.18 + Math.random() * 0.18,
        alt: 13 + Math.random() * 14,
        flapPhase: Math.random() * Math.PI * 2,
        groundH: GROUND_LEVEL,
        sampleTimer: (i * 0.09) % 0.45,
      });
    }
    this.scene.add(this.birdGroup);
  }

  private rebuildFarWireframe(centerX: number, centerZ: number) {
    if (this.farWireframeLine) {
      this.farWireframeGroup.remove(this.farWireframeLine);
      this.farWireframeLine.geometry.dispose();
      this.farWireframeLine = null;
    }
    const drawDist = this.settings.drawDistance || 2;
    const innerR = Math.max(44, (drawDist + 0.5) * CHUNK_SIZE);
    const outerR = innerR + 96;
    const step = 32;
    const snapX = Math.floor(centerX / step) * step;
    const snapZ = Math.floor(centerZ / step) * step;
    const halfCells = Math.ceil(outerR / step);
    const positions: number[] = [];

    const heightCache = new Map<string, number>();
    const sampleH = (wx: number, wz: number) => {
      const key = `${wx},${wz}`;
      const cached = heightCache.get(key);
      if (cached !== undefined) return cached;
      const val = Math.max(WATER_LEVEL, getTerrainHeightAt(wx, wz)) + 0.3;
      heightCache.set(key, val);
      return val;
    };

    for (let ix = -halfCells; ix < halfCells; ix++) {
      for (let iz = -halfCells; iz < halfCells; iz++) {
        const wx0 = snapX + ix * step;
        const wz0 = snapZ + iz * step;
        const wx1 = wx0 + step;
        const wz1 = wz0 + step;
        const cx = wx0 + step * 0.5 - snapX;
        const cz = wz0 + step * 0.5 - snapZ;
        const dist = Math.hypot(cx, cz);
        if (dist < innerR || dist > outerR) continue;

        const h00 = sampleH(wx0, wz0);
        const h10 = sampleH(wx1, wz0);
        const h01 = sampleH(wx0, wz1);
        const h11 = sampleH(wx1, wz1);
        positions.push(
          wx0, h00, wz0, wx1, h10, wz0,
          wx0, h00, wz0, wx0, h01, wz1,
          wx1, h10, wz0, wx1, h11, wz1,
          wx0, h01, wz1, wx1, h11, wz1
        );
      }
    }
    if (positions.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.farWireframeLine = new THREE.LineSegments(geo, this.farWireframeMat);
    this.farWireframeGroup.add(this.farWireframeLine);
    this.lastWireX = snapX;
    this.lastWireZ = snapZ;
    this.lastWireDrawDist = drawDist;
  }

  private updateFarWireframeAndBirds(dt: number) {
    if (this.gameState !== 'playing') return;
    const px = this.camera.position.x;
    const pz = this.camera.position.z;
    const drawDist = this.settings.drawDistance || 2;
    if (
      this.dimension === 'overworld' &&
      (Number.isNaN(this.lastWireX) ||
        drawDist !== this.lastWireDrawDist ||
        Math.hypot(px - this.lastWireX, pz - this.lastWireZ) > 48)
    ) {
      this.rebuildFarWireframe(px, pz);
    }

    if (this.birdGroup) {
      const showBirds = this.dimension === 'overworld' && this.caveBlend < 0.7;
      this.birdGroup.visible = showBirds;
      if (showBirds) {
        for (const b of this.birds) {
          b.angle += b.speed * dt;
          b.flapPhase += dt * 11.5;
          const bx = px + b.offsetX + Math.cos(b.angle) * b.radius;
          const bz = pz + b.offsetZ + Math.sin(b.angle) * b.radius;
          b.sampleTimer -= dt;
          if (b.sampleTimer <= 0) {
            b.sampleTimer = 0.45;
            b.groundH = Math.max(WATER_LEVEL + 1, getTerrainHeightAt(Math.floor(bx), Math.floor(bz)));
          }
          const by = b.groundH + b.alt + Math.sin(b.flapPhase * 0.12) * 1.4;
          b.group.position.set(bx, by, bz);
          b.group.rotation.y = -b.angle;
          const flap = Math.sin(b.flapPhase) * 0.65;
          b.wingL.rotation.z = flap;
          b.wingR.rotation.z = -flap;
        }
      }
    }
  }
}
