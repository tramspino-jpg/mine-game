import { useEffect, useRef, useState } from 'react';
import { ChestModal } from './components/ChestModal';
import { CraftingModal } from './components/CraftingModal';
import { EnchantModal } from './components/EnchantModal';
import { FurnaceModal } from './components/FurnaceModal';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { SignModal } from './components/SignModal';
import { GameOverModal, PauseModal } from './components/StatusModals';
import { TitleScreen } from './components/TitleScreen';
import { TradeModal } from './components/TradeModal';
import { createInitialInventory } from './game/crafting';
import { WebCraftEngine } from './game/engine';
import { WorldSlotMeta } from './game/settings';
import { listWorldSlots } from './game/storage';
import { GameState, HUDState } from './game/types';

const initialInv = createInitialInventory();

const INITIAL_HUD: HUDState = {
  hp: 10,
  maxHp: 10,
  food: 10,
  maxFood: 10,
  oxygen: 10,
  maxOxygen: 10,
  coords: { x: 8, y: 144, z: 8 },
  biome: 'plains',
  dimension: 'overworld',
  weather: 'clear',
  timeOfDayLabel: 'Ban ngày',
  isNight: false,
  activeSlot: initialInv.activeSlot,
  toolbarSlots: initialInv.toolbarSlots,
  inventory: initialInv.inventory,
  blocksMined: 0,
  mobsDefeated: 0,
  daysSurvived: 1,
  targetName: null,
  targetBlockId: null,
  graphicsQuality: 'ultra',
  muted: false,
  lastPickup: null,
  activeSlotKey: 0,
  armorPoints: 0,
  equipment: initialInv.equipment,
  enchants: initialInv.enchants,
  isBlocking: false,
  inWater: false,
  nightBrightness: 1.0,
  activeBoss: null,
  damagePopups: [],
  tamedWolvesCount: 0,
  portalProgress: 0,
  gameMode: 'survival',
  isFlying: false,
  waypoints: [],
  worldName: 'Thế Giới Chính',
  worldSeed: 20261229,
  masterVolume: 0.85,
  musicVolume: 0.42,
  sfxVolume: 0.85,
  mouseSensitivity: 1.0,
  fpsCap: 0,
  drawDistance: 3,
  sunScreen: null,
  xp: 0,
  xpToNext: 20,
  level: 1,
  pinnedRecipes: [],
  ridingVehicle: null,
  editingSignKey: null,
  editingSignText: '',
  nearbySigns: [],
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WebCraftEngine | null>(null);
  const miningRingRef = useRef<SVGCircleElement | null>(null);

  const [gameState, setGameState] = useState<GameState>('title');
  const [hud, setHud] = useState<HUDState>(INITIAL_HUD);
  const [atlasUrl, setAtlasUrl] = useState<string>('');
  const [damageFlashKey, setDamageFlashKey] = useState<number>(0);
  const [worldSlots, setWorldSlots] = useState<WorldSlotMeta[]>(() => listWorldSlots());

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    document.body.dataset.state = 'title';
    const engine = new WebCraftEngine(container, {
      onStateChange: (next) => {
        setGameState(next);
        if (next === 'title' || next === 'paused') {
          setWorldSlots(engine.getWorldSlots());
        }
      },
      onHUDUpdate: (nextHud) => setHud(nextHud),
      onDamageFlash: () => setDamageFlashKey((k) => k + 1),
      onAtlasReady: (url) => setAtlasUrl(url),
      onMiningProgress: (progress) => {
        const el = miningRingRef.current;
        if (!el) return;
        const clamped = Math.max(0, Math.min(1, progress));
        el.style.opacity = clamped > 0.01 ? '1' : '0';
        el.setAttribute('stroke-dashoffset', String(88 * (1 - clamped)));
      },
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startGame(false);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      <div
        ref={mountRef}
        data-testid="webgl-viewport"
        className="fixed inset-0 w-full h-full"
      />

      {gameState === 'title' && (
        <TitleScreen
          onStart={() => engineRef.current?.startGame()}
          onStartNew={() => {
            engineRef.current?.startNewRandomWorld();
            setWorldSlots(engineRef.current?.getWorldSlots() ?? []);
          }}
          onClearAllSaves={() => {
            engineRef.current?.clearAllSavedWorlds();
            setWorldSlots([]);
          }}
          worldSlots={worldSlots}
          onCreateWorld={(name, seed, mode) => {
            engineRef.current?.createAndStartWorld(name, seed, mode);
            setWorldSlots(engineRef.current?.getWorldSlots() ?? []);
          }}
          onLoadWorld={(worldId) => engineRef.current?.loadWorldSlot(worldId)}
          onDeleteWorld={(worldId) => {
            const next = engineRef.current?.deleteWorld(worldId) ?? [];
            setWorldSlots(next);
          }}
          graphicsQuality={hud.graphicsQuality}
          onToggleGraphics={() => engineRef.current?.toggleGraphicsQuality()}
          nightBrightness={hud.nightBrightness ?? 1.0}
          onChangeNightBrightness={(v) => engineRef.current?.setNightBrightness(v)}
        />
      )}

      {gameState !== 'title' && (
        <GameHUD
          hud={hud}
          atlasUrl={atlasUrl}
          damageFlashKey={damageFlashKey}
          miningRingRef={miningRingRef}
          onSelectSlot={(idx) => engineRef.current?.setActiveSlot(idx)}
          onOpenCrafting={() => engineRef.current?.setState('crafting')}
          onOpenFurnace={() => engineRef.current?.openFurnace()}
          onPause={() => engineRef.current?.setState('paused')}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleGraphics={() => engineRef.current?.toggleGraphicsQuality()}
          onCycleCamera={() => engineRef.current?.cycleCameraMode()}
          onSwapSlots={(src, dst) => engineRef.current?.swapToolbarSlots(src, dst)}
          onAssignSlot={(slot, itemId) => engineRef.current?.assignSlot(slot, itemId)}
          onAddWaypoint={(name, x, y, z, color) => engineRef.current?.addWaypoint(name, x, y, z, color)}
          onRemoveWaypoint={(id) => engineRef.current?.removeWaypoint(id)}
        />
      )}

      {gameState === 'crafting' && (
        <CraftingModal
          hud={hud}
          atlasUrl={atlasUrl}
          onCraft={(id) => engineRef.current?.craft(id)}
          onAssignSlot={(slot, itemId) => engineRef.current?.assignSlot(slot, itemId)}
          onSwapSlots={(src, dst) => engineRef.current?.swapToolbarSlots(src, dst)}
          onGrantCreativeItem={(itemId, count, slot) => engineRef.current?.grantCreativeItem(itemId, count, slot)}
          onEquip={(itemId) => engineRef.current?.equipItem(itemId)}
          onUnequip={(slot) => engineRef.current?.unequipSlot(slot)}
          onOpenFurnace={() => engineRef.current?.openFurnace()}
          onTogglePinRecipe={(id) => engineRef.current?.togglePinnedRecipe(id)}
          onClose={() => engineRef.current?.resumeGame()}
        />
      )}

      {gameState === 'furnace' && (
        <FurnaceModal
          hud={hud}
          atlasUrl={atlasUrl}
          onSetInput={(id, count) => engineRef.current?.setFurnaceInput(id, count)}
          onSetFuel={(id, count) => engineRef.current?.setFurnaceFuel(id, count)}
          onCollectOutput={() => engineRef.current?.collectFurnaceOutput()}
          onReturnInputs={() => engineRef.current?.returnFurnaceInputs()}
          onOpenCrafting={() => engineRef.current?.setState('crafting')}
          onClose={() => engineRef.current?.closeFurnace()}
        />
      )}

      {gameState === 'chest' && (
        <ChestModal
          hud={hud}
          atlasUrl={atlasUrl}
          onDeposit={(id, count) => engineRef.current?.depositToChest(id, count)}
          onWithdraw={(id, count) => engineRef.current?.withdrawFromChest(id, count)}
          onDepositAll={() => engineRef.current?.depositAllChest()}
          onWithdrawAll={() => engineRef.current?.withdrawAllChest()}
          onClose={() => engineRef.current?.closeChest()}
        />
      )}

      {gameState === 'enchanting' && (
        <EnchantModal
          hud={hud}
          atlasUrl={atlasUrl}
          onEnchant={(itemId, enchantId) => engineRef.current?.enchantItem(itemId, enchantId)}
          onClose={() => engineRef.current?.closeEnchanting()}
        />
      )}

      {gameState === 'playing' && hud.mobileControls && (
        <MobileControls
          onMove={(dx, dy) => engineRef.current?.setMobileMove(dx, dy)}
          onLook={(dx, dy) => engineRef.current?.addLookDelta(dx, dy)}
          onJump={(held) => engineRef.current?.setMobileJump(held)}
          onTouchMine={(held, x, y) => engineRef.current?.setMobileTouchMine(held, x, y)}
          onTouchUse={(x, y) => engineRef.current?.triggerMobileTouchUse(x, y)}
        />
      )}

      {gameState === 'trading' && (
        <TradeModal
          hud={hud}
          atlasUrl={atlasUrl}
          onTrade={(id, repeat) => engineRef.current?.trade(id, repeat)}
          onClose={() => engineRef.current?.resumeGame()}
        />
      )}

      {gameState === 'sign' && hud.editingSignKey && (
        <SignModal
          initialText={hud.editingSignText ?? ''}
          onSave={(text) => engineRef.current?.setSignText(hud.editingSignKey!, text)}
          onClose={() => engineRef.current?.closeSignEditor()}
        />
      )}

      {gameState === 'paused' && (
        <PauseModal
          hud={hud}
          graphicsQuality={hud.graphicsQuality}
          muted={hud.muted}
          mobileControls={Boolean(hud.mobileControls)}
          nightBrightness={hud.nightBrightness ?? 1.0}
          onResume={() => engineRef.current?.resumeGame()}
          onRestart={() => engineRef.current?.restartGame()}
          onNewWorld={() => engineRef.current?.startNewRandomWorld()}
          onTitle={() => engineRef.current?.returnToTitle()}
          onToggleGraphics={() => engineRef.current?.toggleGraphicsQuality()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleMobileControls={() => engineRef.current?.toggleMobileControls()}
          onChangeNightBrightness={(v) => engineRef.current?.setNightBrightness(v)}
          onUpdateSettings={(partial) => engineRef.current?.updateSettings(partial)}
          onSetGameMode={(mode) => engineRef.current?.setGameMode(mode)}
        />
      )}

      {gameState === 'gameover' && (
        <GameOverModal
          hud={hud}
          onRetry={() => engineRef.current?.restartGame()}
          onTitle={() => engineRef.current?.returnToTitle()}
        />
      )}
    </div>
  );
}
