import React from 'react';
import { getDurabilityColor, getDurabilityRatio } from '../game/durability';
import { formatEnchantsLabel } from '../game/enchanting';
import { DEFAULT_KEYBINDS, formatKeyCode } from '../game/progression';
import { ALL_RECIPES } from '../game/recipes5000';
import { BiomeType, HUDState, ITEM_MAP, ItemId } from '../game/types';
import { Minimap } from './Minimap';
import { SpriteIcon } from './SpriteIcon';

interface GameHUDProps {
  hud: HUDState;
  atlasUrl: string;
  damageFlashKey: number;
  miningRingRef: React.RefObject<SVGCircleElement | null>;
  onSelectSlot: (idx: number) => void;
  onOpenCrafting: () => void;
  onOpenFurnace: () => void;
  onPause: () => void;
  onToggleMute: () => void;
  onToggleGraphics: () => void;
  onCycleCamera?: () => void;
  onSwapSlots?: (srcIdx: number, dstIdx: number) => void;
  onAssignSlot?: (slotIdx: number, itemId: ItemId) => void;
  onAddWaypoint?: (name: string, x?: number, y?: number, z?: number, color?: string) => void;
  onRemoveWaypoint?: (id: string) => void;
}

const BIOME_LABELS: Record<BiomeType, { name: string; color: string }> = {
  plains: { name: 'Đồng Bằng Xanh', color: '#86efac' },
  swamp: { name: 'Đầm Lầy Lá Súng', color: '#6ee7b7' },
  forest: { name: 'Rừng Rậm Cây Đổ', color: '#a3e635' },
  forest_sleep: { name: 'Rừng Ngủ Thu', color: '#fb923c' },
  snow: { name: 'Đỉnh Tuyết Băng', color: '#bae6fd' },
  desert: { name: 'Sa Mạc Cát Vàng', color: '#fde047' },
  ocean: { name: 'Biển Lớn Xanh Thẳm', color: '#38bdf8' },
  volcanic: { name: 'Hồ Nham Thạch', color: '#fb923c' },
  river: { name: 'Sông Suối Trong Xanh', color: '#5eead4' },
  sakura_glade: { name: 'Thung Lũng Anh Đào', color: '#f9a8d4' },
  jungle: { name: 'Rừng Rậm Nhiệt Đới', color: '#4ade80' },
  spruce_forest: { name: 'Rừng Vân Sam', color: '#5eead4' },
  deep_dark: { name: 'Vùng Bóng Tối Sâu', color: '#22d3ee' },
};

const ArmorIcon: React.FC<{ level: 'full' | 'half' | 'empty' }> = ({ level }) => (
  <svg viewBox="0 0 18 18" className="w-5 h-5 sm:w-[23px] sm:h-[23px] pixelated drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]" aria-hidden="true">
    <path
      d="M4 2h3l2 2 2-2h3v2l2 2-2 3-1-1v7H5V8L4 9 2 6l2-2V2z"
      fill="#0d110e"
    />
    <path
      d="M5 3h2l2 2 2-2h2v2l1.2 1.2L13 8l-1-1v7H6V7L5 8 3.8 6.2 5 5V3z"
      fill={level === 'empty' ? '#262b28' : '#38bdf8'}
    />
    {level === 'half' && (
      <path d="M9 5l2-2h2v2l1.2 1.2L13 8l-1-1v7H9V5z" fill="#262b28" />
    )}
    {level !== 'empty' && <rect x="6" y="4" width="2" height="2" fill="#bae6fd" />}
  </svg>
);

const HeartIcon: React.FC<{ level: 'full' | 'half' | 'empty' }> = ({ level }) => (
  <svg viewBox="0 0 18 18" className="w-[17px] h-[17px] sm:w-[29px] sm:h-[29px] pixelated drop-shadow-[0_2px_2px_rgba(0,0,0,0.92)]" aria-hidden="true">
    <path
      d="M4 2h3v1h1v1h2V3h1V2h3v1h1v1h1v4h-1v2h-1v1h-1v1h-1v1h-1v1H8v-1H7v-1H6v-1H5v-1H4V8H3V4h1V2z"
      fill="#0d110e"
    />
    <path
      d="M4 3h3v1h1v1h2V4h1V3h3v1h1v4h-1v2h-1v1h-1v1h-1v1H8v-1H7v-1H6v-1H5V8H4V3z"
      fill={level === 'empty' ? '#262b28' : '#ef4444'}
    />
    {level === 'half' && (
      <path d="M9 5h1V4h1V3h3v1h1v4h-1v2h-1v1h-1v1h-1v1H9V5z" fill="#262b28" />
    )}
    {level !== 'empty' && <rect x="5" y="4" width="2" height="2" fill="#fca5a5" />}
    {level === 'full' && <rect x="11" y="9" width="2" height="2" fill="#b91c1c" opacity="0.55" />}
  </svg>
);

const DrumstickIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg viewBox="0 0 18 18" className="w-[17px] h-[17px] sm:w-[29px] sm:h-[29px] pixelated drop-shadow-[0_2px_2px_rgba(0,0,0,0.92)]" aria-hidden="true">
    <path d="M9 2h5v2h2v5h-2v2h-2v1H9v1H7v2H5v1H2v-3h1v-2h2V9h1V7h1V4h2V2z" fill="#0d110e" />
    <path
      d="M9 3h5v2h1v4h-2v2h-2v1H9v1H7v2H5v-1H3v-2h2v-2h1V8h1V5h2V3z"
      fill={filled ? '#b45309' : '#262b28'}
    />
    {filled && <rect x="10" y="4" width="3" height="4" fill="#ea580c" />}
    {filled && <rect x="11" y="4" width="1.5" height="2" fill="#fdba74" />}
    {filled && <rect x="4" y="13" width="2" height="2" fill="#f5ead6" />}
  </svg>
);

const BubbleIcon: React.FC<{ state: 'full' | 'pop' | 'empty' }> = ({ state }) => (
  <svg viewBox="0 0 16 16" className="w-5 h-5 sm:w-[22px] sm:h-[22px] pixelated drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]" aria-hidden="true">
    {state === 'full' && (
      <>
        <circle cx="8" cy="8" r="6" fill="#0ea5e9" fillOpacity="0.45" stroke="#bae6fd" strokeWidth="1.6" />
        <rect x="5" y="5" width="2.2" height="2.2" rx="0.6" fill="#ffffff" />
      </>
    )}
    {state === 'pop' && (
      <circle cx="8" cy="8" r="4.5" fill="none" stroke="#7dd3fc" strokeWidth="1.3" strokeDasharray="2 2" />
    )}
    {state === 'empty' && (
      <circle cx="8" cy="8" r="5" fill="none" stroke="#334155" strokeWidth="1.2" opacity="0.55" />
    )}
  </svg>
);

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  atlasUrl,
  damageFlashKey,
  miningRingRef,
  onSelectSlot,
  onOpenCrafting,
  onOpenFurnace,
  onPause,
  onToggleMute,
  onToggleGraphics,
  onCycleCamera,
  onSwapSlots,
  onAssignSlot,
  onAddWaypoint,
  onRemoveWaypoint,
}) => {
  const biomeInfo = BIOME_LABELS[hud.biome];
  const activeItemId = hud.toolbarSlots[hud.activeSlot];
  const activeItem = activeItemId !== null ? ITEM_MAP.get(activeItemId) : null;
  const targetItem = hud.targetBlockId !== null ? ITEM_MAP.get(hud.targetBlockId) : null;
  const pickupItem = hud.lastPickup ? ITEM_MAP.get(hud.lastPickup.id) : null;

  const offhandItem = hud.equipment.offhand !== null ? ITEM_MAP.get(hud.equipment.offhand) : null;
  const activeEnchantLabel = formatEnchantsLabel(hud.enchants, activeItemId);
  const weatherLabel =
    hud.dimension === 'nether'
      ? null
      : hud.weather === 'storm'
        ? hud.biome === 'desert'
          ? 'Bão cát'
          : hud.biome === 'snow'
            ? 'Bão tuyết'
            : 'Bão sấm'
        : hud.weather === 'rain'
          ? hud.biome === 'desert'
            ? 'Gió cát'
            : hud.biome === 'snow'
              ? 'Tuyết rơi dày'
              : 'Mưa rào'
          : null;
  const portalPct = hud.portalProgress ?? 0;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
      {hud.sunScreen && hud.sunScreen.alpha > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${hud.sunScreen.x.toFixed(1)}% ${hud.sunScreen.y.toFixed(1)}%, rgba(255,244,196,${(hud.sunScreen.alpha * 0.9).toFixed(3)}) 0%, rgba(255,220,145,${(hud.sunScreen.alpha * 0.38).toFixed(3)}) 18%, rgba(255,205,115,0) 48%)`,
          }}
        />
      )}
      {hud.inWater && (
        <div
          className="fixed inset-0 pointer-events-none bg-cyan-600/24 shadow-[inset_0_0_110px_rgba(6,118,158,0.72)]"
          aria-hidden="true"
        />
      )}
      {hud.inLava && (
        <div
          className="fixed inset-0 pointer-events-none bg-orange-600/35 shadow-[inset_0_0_90px_rgba(234,88,12,0.85)]"
          aria-hidden="true"
        />
      )}
      {hud.inCave && !hud.inWater && !hud.inLava && (
        <div
          className="fixed inset-0 pointer-events-none shadow-[inset_0_0_160px_rgba(2,4,8,0.88)]"
          aria-hidden="true"
        />
      )}
      {hud.isSnowCold && !hud.inWater && !hud.inLava && (
        <div
          className="fixed inset-0 pointer-events-none shadow-[inset_0_0_95px_rgba(186,230,253,0.42)]"
          aria-hidden="true"
        />
      )}
      {hud.inWeb && (
        <div
          className="fixed inset-0 pointer-events-none bg-slate-200/18 shadow-[inset_0_0_90px_rgba(241,245,249,0.55)]"
          aria-hidden="true"
        />
      )}
      {portalPct > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none bg-purple-700/35 shadow-[inset_0_0_140px_rgba(147,51,234,0.85)] transition-opacity"
          style={{ opacity: Math.min(1, portalPct) }}
          aria-hidden="true"
        />
      )}
      {damageFlashKey > 0 && (
        <div
          key={damageFlashKey}
          className="fixed inset-0 pointer-events-none damage-flash bg-red-600/45"
          aria-hidden="true"
        />
      )}

      {/* Floating 3D-Projected Damage & Taming Popups */}
      {hud.damagePopups && hud.damagePopups.length > 0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-20" aria-hidden="true">
          {hud.damagePopups.map((p) => (
            <div
              key={p.id}
              className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 font-mono-num font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap ${
                p.crit ? 'text-base sm:text-lg scale-110' : 'text-xs sm:text-sm'
              }`}
              style={{
                transform: `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -50%)`,
                color: p.color,
                opacity: p.opacity,
              }}
            >
              {p.text}
            </div>
          ))}
        </div>
      )}

      {/* Top Row: Corner Clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-4 w-full min-w-0">
        {/* Top-Left: Compact Location, Biome, Dimension, Weather & Companions */}
        <div className="bg-[#0e1511]/82 border-2 border-[#2d3b32] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_6px_18px_rgba(0,0,0,0.48)] rounded-lg px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex flex-col gap-0.5 min-w-0 max-w-[56vw] sm:max-w-none shrink">
          <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-medium text-slate-200 leading-tight">
            <span
              style={{ color: hud.dimension === 'nether' ? '#fb923c' : biomeInfo.color }}
              className="font-semibold whitespace-nowrap"
            >
              {hud.dimension === 'nether' ? 'Thế Giới Dung Nham' : biomeInfo.name}
            </span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="font-mono-num text-slate-200 whitespace-nowrap">
              {hud.coords.x}/{hud.coords.y}/{hud.coords.z}
            </span>
            <span aria-hidden="true" className="text-white/35 hidden sm:inline">·</span>
            <span className={`hidden sm:inline whitespace-nowrap ${hud.isNight ? 'text-indigo-300' : 'text-amber-200'}`}>
              {hud.dimension === 'nether' ? 'Tầng Lửa' : hud.timeOfDayLabel}
            </span>
          </div>
          {(hud.gameMode === 'creative' || hud.isFlying || hud.isSitting || hud.isCrouching || hud.isEating || hud.inWeb || hud.isSnowCold || weatherLabel || (hud.tamedWolvesCount ?? 0) > 0 || Boolean(hud.ridingVehicle) || (hud.pinnedRecipes && hud.pinnedRecipes.length > 0)) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold">
              {hud.gameMode === 'creative' && (
                <span className="text-sky-300">Sáng tạo</span>
              )}
              {hud.isFlying && (
                <span className="text-cyan-200">Đang bay [F tắt · Space/Shift]</span>
              )}
              {weatherLabel && (
                <span className={hud.weather === 'storm' ? 'text-amber-300' : 'text-sky-300'}>
                  {weatherLabel}
                </span>
              )}
              {(hud.tamedWolvesCount ?? 0) > 0 && (
                <span className="text-rose-200">
                  Sói hộ vệ ×{hud.tamedWolvesCount}
                </span>
              )}
              {hud.isSitting && <span className="text-rose-300">Đang ngồi · Hồi máu</span>}
              {!hud.isSitting && hud.isCrouching && <span className="text-amber-200">Đang ngồi [Shift]</span>}
              {hud.isEating && <span className="text-lime-300">Đang ăn...</span>}
              {hud.inWeb && <span className="text-slate-200">Mắc mạng nhện</span>}
              {hud.isSnowCold && <span className="text-sky-200">Trời lạnh · Thở khói</span>}
              {hud.ridingVehicle && (
                <span className="text-amber-200">
                  {hud.ridingVehicle === 'boat' ? 'Đang chèo thuyền' : 'Đang đi xe mỏ'} · [Shift] xuống
                </span>
              )}
              {hud.pinnedRecipes && hud.pinnedRecipes.length > 0 && (() => {
                const firstPin = ALL_RECIPES.find((r) => r.id === hud.pinnedRecipes?.[0]);
                return firstPin ? (
                  <span className="text-amber-300">★ Ghim: {firstPin.name}</span>
                ) : null;
              })()}
            </div>
          )}
        </div>

        {/* Top-Right: Compact Square Utility Controls + Minimap/Compass */}
        <div className="flex flex-col items-end gap-1.5 sm:gap-2 shrink-0">
        <div className="flex items-center gap-1 sm:gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCrafting();
            }}
            aria-label="Mở chế tạo (Phím E)"
            title="Chế tạo [E]"
            className="w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-lg bg-[#0e1511]/82 hover:bg-[#1a2920] border-2 border-[#2d3b32] text-xs font-semibold text-emerald-100 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span className="hidden sm:inline">Chế tạo [E]</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenFurnace();
            }}
            aria-label="Mở lò nung (Phím R)"
            title="Lò Nung [R]"
            className="w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-lg bg-[#241913]/88 hover:bg-[#382419] border-2 border-amber-500/40 text-xs font-semibold text-amber-200 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
              <path d="M8 1c1 3 4 4 4 8a4 4 0 1 1-8 0c0-2 1-4 2-5 0 2 1 2 1 2s1-2 1-5z" />
            </svg>
            <span className="hidden sm:inline">Lò nung [R]</span>
          </button>

          {onCycleCamera && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleCamera();
              }}
              aria-label="Đổi góc nhìn (Phím V)"
              title="Góc nhìn [V]"
              className="w-9 h-9 sm:w-auto sm:h-10 sm:px-2.5 rounded-lg bg-[#0e1511]/82 hover:bg-[#1a2920] border-2 border-[#2d3b32] text-xs font-semibold text-sky-200 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">
                {hud.cameraMode === 'third_back' ? 'Sau lưng [V]' : hud.cameraMode === 'third_front' ? 'Trước mặt [V]' : 'Góc 1 [V]'}
              </span>
              <span className="sm:hidden text-[10px]">V</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleGraphics();
            }}
            aria-label="Chuyển chất lượng đồ họa (Phím G)"
            title="Đồ họa [G]"
            className="hidden sm:flex h-10 px-3 rounded-lg bg-[#0e1511]/82 hover:bg-[#1a2920] border-2 border-[#2d3b32] text-xs font-semibold text-amber-200 items-center cursor-pointer whitespace-nowrap shrink-0"
          >
            {hud.graphicsQuality === 'ultra' ? 'Tối đa [G]' : 'Cân bằng [G]'}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Bật âm thanh (Phím M)' : 'Tắt âm thanh (Phím M)'}
            title="Âm thanh [M]"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0e1511]/82 hover:bg-[#1a2920] border-2 border-[#2d3b32] text-slate-100 flex items-center justify-center cursor-pointer shrink-0"
          >
            {hud.muted ? (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Tạm dừng (Phím P)"
            title="Tạm dừng [P]"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0e1511]/82 hover:bg-[#1a2920] border-2 border-[#2d3b32] text-slate-100 flex items-center justify-center cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
        </div>
        {hud.homeCoords && (
          <Minimap
            playerX={hud.coords.x}
            playerZ={hud.coords.z}
            homeX={hud.homeCoords.x}
            homeZ={hud.homeCoords.z}
            yaw={hud.yaw ?? 0}
            waypoints={hud.waypoints}
            onAddWaypoint={onAddWaypoint}
            onRemoveWaypoint={onRemoveWaypoint}
          />
        )}
        </div>
      </div>

      {/* Top-Center Boss HP Bar (only visible near an active Treasure Boss) */}
      {hud.activeBoss && (
        <div
          className="fixed top-16 sm:top-16 left-1/2 -translate-x-1/2 w-[min(90vw,420px)] pointer-events-none z-20"
          role="status"
          aria-label={`Boss ${hud.activeBoss.name}: ${Math.ceil(hud.activeBoss.hp)} trên ${hud.activeBoss.maxHp}`}
        >
          <div className="rounded-lg bg-[#120d16]/88 border-2 border-white/20 px-3 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.7)]">
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span
                className={
                  hud.activeBoss.type === 'sculk_warden'
                    ? 'text-cyan-300'
                    : hud.activeBoss.type === 'elder_guardian'
                      ? 'text-teal-300'
                      : 'text-orange-300'
                }
              >
                {hud.activeBoss.name}
              </span>
              <span className="font-mono-num text-white/90">
                {Math.max(0, Math.ceil(hud.activeBoss.hp))} / {hud.activeBoss.maxHp}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/75 overflow-hidden border border-white/10">
              <div
                className={`h-full transition-[width] duration-150 ${
                  hud.activeBoss.type === 'sculk_warden'
                    ? 'bg-gradient-to-r from-slate-900 via-cyan-500 to-teal-200'
                    : hud.activeBoss.type === 'elder_guardian'
                      ? 'bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-300'
                      : 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-300'
                }`}
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.activeBoss.hp / hud.activeBoss.maxHp) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Center Crosshair, Live Mining Progress Ring & Target Block Clue */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center">
        <div className="relative w-10 h-10 flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
            <circle
              ref={miningRingRef}
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="#a3e635"
              strokeWidth="3"
              strokeDasharray="88"
              strokeDashoffset="88"
              strokeLinecap="butt"
              style={{ opacity: 0, transition: 'opacity 80ms linear' }}
            />
          </svg>
          <span className="absolute w-4 h-[2px] bg-white/90 shadow-[0_0_2px_#000]" />
          <span className="absolute h-4 w-[2px] bg-white/90 shadow-[0_0_2px_#000]" />
        </div>
        {hud.targetName && (
          <div className="mt-2 px-2 py-0.5 rounded bg-[#0e1511]/78 border border-white/15 flex items-center gap-1.5 text-[11px] font-medium text-white shadow-[0_2px_6px_rgba(0,0,0,0.65)] whitespace-nowrap">
            {targetItem && (
              <SpriteIcon
                atlasUrl={atlasUrl}
                col={targetItem.sprite[0]}
                row={targetItem.sprite[1]}
                size={16}
                itemId={targetItem.id}
              />
            )}
            <span>{hud.targetName}</span>
          </div>
        )}
      </div>

      {/* Projected Wooden Sign Post Custom Labels */}
      {hud.nearbySigns && hud.nearbySigns.length > 0 && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {hud.nearbySigns.map((sign) => (
            <div
              key={sign.key}
              className="absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded bg-[#9c6e3f]/92 border-2 border-[#5c3c1e] text-[#26160a] font-display font-bold text-[11px] leading-tight whitespace-pre-line text-center shadow-[0_4px_12px_rgba(0,0,0,0.45)] max-w-[180px]"
              style={{ left: sign.x, top: sign.y, opacity: sign.opacity }}
            >
              {sign.text}
            </div>
          ))}
        </div>
      )}

      {/* Bottom Hotbar Dock + Pickup Feedback */}
      <div className="flex flex-col items-center gap-1.5 pb-0.5">
        {pickupItem && hud.lastPickup && (
          <div
            key={hud.lastPickup.key}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#142019]/88 border border-lime-400/35 text-xs font-semibold text-lime-200 shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
          >
            <SpriteIcon
              atlasUrl={atlasUrl}
              col={pickupItem.sprite[0]}
              row={pickupItem.sprite[1]}
              size={18}
              itemId={pickupItem.id}
            />
            <span>+{hud.lastPickup.count} {hud.lastPickup.name}</span>
          </div>
        )}

        {activeItem && (
          <div
            key={hud.activeSlotKey ?? activeItem.id}
            className="px-3 py-1 rounded-md bg-[#0e1511]/80 border border-white/12 text-xs font-medium text-white shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
          >
            <span className="font-semibold">{activeItem.name}</span>
            {activeEnchantLabel && (
              <>
                <span className="mx-1.5 text-white/40">·</span>
                <span className="text-fuchsia-300 font-semibold">{activeEnchantLabel}</span>
              </>
            )}
            <span className="mx-1.5 text-white/40">·</span>
            <span className="text-emerald-200">{activeItem.role}</span>
          </div>
        )}

        {/* Classic Minecraft Vitals Dock directly ABOVE the center Hotbar (hidden in Creative) */}
        {hud.gameMode !== 'creative' && (
        <div className="flex items-end justify-between w-full max-w-[360px] sm:max-w-[630px] px-1 gap-2 sm:gap-3">
          <div className="flex flex-col gap-0.5">
            {hud.armorPoints > 0 && (
              <div className="flex items-center gap-[1px] sm:gap-0.5" aria-label={`Giáp ${hud.armorPoints} trên 20`}>
                {Array.from({ length: 10 }).map((_, i) => {
                  const rem = hud.armorPoints - i * 2;
                  const level = rem >= 2 ? 'full' : rem === 1 ? 'half' : 'empty';
                  return <ArmorIcon key={i} level={level} />;
                })}
              </div>
            )}
            <div className="flex items-center gap-[1px] sm:gap-0.5" aria-label={`Sinh lực ${hud.hp} trên ${hud.maxHp}`}>
              {Array.from({ length: hud.maxHp }).map((_, i) => {
                const rem = hud.hp - i;
                const level = rem >= 0.75 ? 'full' : rem >= 0.25 ? 'half' : 'empty';
                return <HeartIcon key={i} level={level} />;
              })}
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            {(hud.inWater || hud.oxygen < hud.maxOxygen) && (
              <div className="flex items-center gap-[1px] sm:gap-0.5" aria-label={`Oxy ${Math.ceil(hud.oxygen)} trên ${hud.maxOxygen}`}>
                {Array.from({ length: hud.maxOxygen }).map((_, i) => {
                  const rem = hud.oxygen - i;
                  const state = rem >= 0.8 ? 'full' : rem > 0.15 ? 'pop' : 'empty';
                  return <BubbleIcon key={i} state={state} />;
                })}
              </div>
            )}
            <div className="flex items-center gap-[1px] sm:gap-0.5" aria-label={`Thể lực ${hud.food} trên ${hud.maxFood}`}>
              {Array.from({ length: hud.maxFood }).map((_, i) => (
                <DrumstickIcon key={i} filled={i < hud.food} />
              ))}
            </div>
          </div>
        </div>
        )}

        {/* Experience Level Bar directly above the hotbar */}
        {hud.gameMode !== 'creative' && (
          <div className="relative w-full max-w-[360px] sm:max-w-[492px] flex flex-col items-center gap-0.5 pt-0.5">
            <span className="text-[10px] leading-none font-mono-num font-extrabold text-lime-300 drop-shadow-[0_1px_2px_#000] pointer-events-none select-none">
              Cấp {hud.level ?? 1}
            </span>
            <div className="w-full h-1.5 rounded-full bg-black/75 border border-emerald-950 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-lime-500 to-emerald-300 transition-[width] duration-200"
                style={{
                  width: `${Math.min(100, Math.round(((hud.xp ?? 0) / Math.max(1, hud.xpToNext ?? 20)) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}
        {hud.isFlying && (
          <div className="-mt-1 text-[10px] font-semibold text-cyan-200 drop-shadow-[0_1px_2px_#000]">
            [{formatKeyCode((hud.keybinds ?? DEFAULT_KEYBINDS).fly)}] Tắt bay
          </div>
        )}

        <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 max-w-full">
          {/* Left-hand Off-hand Shield slot */}
          <div
            title={offhandItem ? `${offhandItem.name} (Giữ chuột phải để đỡ)` : 'Ô tay trái (Khiên)'}
            aria-label={offhandItem ? `Tay trái: ${offhandItem.name}` : 'Tay trái: Trống'}
            className={`relative w-9 h-9 sm:w-14 sm:h-14 pt-2 sm:pt-1 shrink-0 rounded-lg flex flex-col items-center justify-center border-2 shadow-[inset_0_2px_0_rgba(255,255,255,0.12),0_12px_28px_rgba(0,0,0,0.68)] transition-all ${
              hud.isBlocking
                ? 'bg-[#1f3b47] border-sky-300 scale-105 shadow-[0_0_16px_rgba(56,189,248,0.6)]'
                : 'bg-[#1a1e1c]/90 border-[#48524d]'
            }`}
          >
            <span className="absolute top-0.5 left-0.5 sm:left-1 text-[6px] sm:text-[8px] font-semibold uppercase text-sky-200/80 leading-none">
              {hud.isBlocking ? 'Đỡ!' : 'Trái'}
            </span>
            {offhandItem ? (
              <SpriteIcon
                atlasUrl={atlasUrl}
                col={offhandItem.sprite[0]}
                row={offhandItem.sprite[1]}
                size={22}
                itemId={offhandItem.id}
              />
            ) : (
              <span className="text-[8px] sm:text-[10px] text-white/30">Khiên</span>
            )}
            {(() => {
              const ratio = getDurabilityRatio(hud.durability, hud.equipment.offhand);
              if (ratio === null) return null;
              return (
                <div className="absolute bottom-1 left-1.5 right-1.5 h-1 rounded-full bg-black/75 overflow-hidden">
                  <div
                    className="h-full"
                    style={{ width: `${Math.round(ratio * 100)}%`, backgroundColor: getDurabilityColor(ratio) }}
                  />
                </div>
              );
            })()}
          </div>

          <div className="flex items-center gap-[2px] sm:gap-1 p-0.5 sm:p-1.5 rounded-lg bg-[#1a1e1c]/90 border-2 border-[#48524d] shadow-[inset_0_2px_0_rgba(255,255,255,0.12),0_12px_28px_rgba(0,0,0,0.68)] max-w-full">
          {hud.toolbarSlots.map((itemId, idx) => {
            const item = itemId !== null ? ITEM_MAP.get(itemId) : null;
            const count = item ? hud.inventory[String(item.id)] ?? 0 : 0;
            const active = idx === hud.activeSlot;
            const durRatio = getDurabilityRatio(hud.durability, itemId);
            return (
              <button
                key={idx}
                type="button"
                tabIndex={-1}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/webcraft-slot', String(idx));
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromSlotStr = e.dataTransfer.getData('text/webcraft-slot');
                  if (fromSlotStr !== '' && onSwapSlots) {
                    const srcIdx = parseInt(fromSlotStr, 10);
                    if (!Number.isNaN(srcIdx) && srcIdx !== idx) {
                      onSwapSlots(srcIdx, idx);
                    }
                    return;
                  }
                  const itemKey = e.dataTransfer.getData('text/webcraft-item');
                  if (itemKey && onAssignSlot) {
                    const num = Number(itemKey);
                    const parsedId = (Number.isNaN(num) ? itemKey : num) as ItemId;
                    onAssignSlot(idx, parsedId);
                  }
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectSlot(idx);
                }}
                aria-label={item ? `Ô ${idx + 1}: ${item.name}` : `Ô ${idx + 1}: Trống`}
                className={`relative w-[31px] h-[31px] sm:w-12 sm:h-12 shrink-0 flex items-center justify-center transition-transform cursor-pointer ${
                  active
                    ? 'bg-[#36443b] border-2 border-[#f4f7f2] scale-105 shadow-[0_0_0_2px_#121614,0_0_12px_rgba(255,255,255,0.35)] z-10'
                    : 'bg-[#212724] border-2 border-[#121614] hover:border-[#627068]'
                }`}
              >
                <span className="absolute top-0 left-0.5 sm:top-0.5 sm:left-1 text-[8px] sm:text-[10px] font-mono-num text-white/55">
                  {idx + 1}
                </span>
                {item && (
                  <SpriteIcon
                    atlasUrl={atlasUrl}
                    col={item.sprite[0]}
                    row={item.sprite[1]}
                    size={26}
                    itemId={item.id}
                  />
                )}
                {item && item.type !== 'tool' && count > 0 && (
                  <span className="absolute bottom-0 right-0.5 sm:bottom-0.5 sm:right-1 text-[9px] sm:text-xs font-bold font-mono-num text-white drop-shadow-[0_1px_2px_#000]">
                    {count}
                  </span>
                )}
                {durRatio !== null && (
                  <div className="absolute bottom-0.5 left-1 right-1 h-[3px] rounded-full bg-black/80 overflow-hidden">
                    <div
                      className="h-full"
                      style={{ width: `${Math.round(durRatio * 100)}%`, backgroundColor: getDurabilityColor(durRatio) }}
                    />
                  </div>
                )}
              </button>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
};
