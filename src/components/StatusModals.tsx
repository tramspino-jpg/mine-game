import React, { useEffect, useState } from 'react';
import {
  DEFAULT_KEYBINDS,
  formatKeyCode,
  KEYBIND_ACTIONS,
  KEYBIND_LABELS,
  KeybindAction,
} from '../game/progression';
import { FpsCapOption, GameMode, UserSettings } from '../game/settings';
import { GraphicsQuality, HUDState } from '../game/types';

interface PauseModalProps {
  hud: HUDState;
  graphicsQuality: GraphicsQuality;
  muted: boolean;
  mobileControls: boolean;
  nightBrightness: number;
  onResume: () => void;
  onRestart: () => void;
  onNewWorld: () => void;
  onTitle: () => void;
  onToggleGraphics: () => void;
  onToggleMute: () => void;
  onToggleMobileControls: () => void;
  onChangeNightBrightness: (val: number) => void;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onSetGameMode: (mode: GameMode) => void;
}

const NIGHT_PRESETS = [
  { label: 'Tối thật', value: 0.35 },
  { label: 'Mặc định', value: 1.0 },
  { label: 'Sáng rõ', value: 1.3 },
];

const FPS_OPTIONS: { label: string; value: FpsCapOption }[] = [
  { label: 'Không giới hạn', value: 0 },
  { label: '60 FPS', value: 60 },
  { label: '30 FPS', value: 30 },
];

export const PauseModal: React.FC<PauseModalProps> = ({
  hud,
  graphicsQuality,
  muted,
  mobileControls,
  nightBrightness,
  onResume,
  onRestart,
  onNewWorld,
  onTitle,
  onToggleGraphics,
  onToggleMute,
  onToggleMobileControls,
  onChangeNightBrightness,
  onUpdateSettings,
  onSetGameMode,
}) => {
  const nightPct = Math.round(nightBrightness * 100);
  const masterPct = Math.round((hud.masterVolume ?? 0.85) * 100);
  const musicPct = Math.round((hud.musicVolume ?? 0.42) * 100);
  const sfxPct = Math.round((hud.sfxVolume ?? 0.85) * 100);
  const sensVal = hud.mouseSensitivity ?? 1.0;
  const drawDist = hud.drawDistance ?? 3;
  const fpsCap: FpsCapOption = hud.fpsCap ?? 0;
  const mode: GameMode = hud.gameMode ?? 'survival';
  const [rebindingAction, setRebindingAction] = useState<KeybindAction | null>(null);
  const keybinds = (hud.keybinds ?? DEFAULT_KEYBINDS) as Record<KeybindAction, string>;

  useEffect(() => {
    if (!rebindingAction) return;
    const onCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebindingAction(null);
        return;
      }
      onUpdateSettings({ keybinds: { ...DEFAULT_KEYBINDS, ...keybinds, [rebindingAction]: e.code } });
      setRebindingAction(null);
    };
    window.addEventListener('keydown', onCapture, { capture: true });
    return () => window.removeEventListener('keydown', onCapture, { capture: true });
  }, [rebindingAction, keybinds, onUpdateSettings]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="w-full max-w-2xl rounded-xl bg-[#101914] border-2 border-[#344c3d] text-white shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-5 flex flex-col gap-3 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h2 id="pause-title" className="font-display text-2xl font-bold tracking-tight">
              Tạm Dừng
            </h2>
            <p className="text-[11px] text-slate-400 font-mono-num">
              {hud.worldName ?? 'Thế Giới Chính'} · Seed {hud.worldSeed ?? 20261229}
            </p>
          </div>
          <span className="text-xs text-slate-400">Esc / P</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-lg bg-[#4d9e3d] hover:bg-[#5cb849] font-display font-bold text-base border-b-4 border-[#2c6621] cursor-pointer focus-visible:outline-2 focus-visible:outline-lime-300"
          >
            Tiếp Tục Chơi
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSetGameMode('survival')}
              className={`py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                mode === 'survival'
                  ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                  : 'bg-[#1e2d24] border-white/10 text-slate-300'
              }`}
            >
              Sinh Tồn
            </button>
            <button
              type="button"
              onClick={() => onSetGameMode('creative')}
              className={`py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                mode === 'creative'
                  ? 'bg-sky-600/35 border-sky-400 text-sky-100'
                  : 'bg-[#1e2d24] border-white/10 text-slate-300'
              }`}
            >
              Sáng Tạo (Bay)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Audio & Control Preferences */}
          <div className="rounded-lg bg-[#16221b] border border-white/10 p-3 flex flex-col gap-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
              Âm Thanh &amp; Điều Khiển
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-master-vol" className="text-slate-100">Âm lượng tổng</label>
                <span className="font-mono-num text-lime-300">{masterPct}%</span>
              </div>
              <input
                id="pause-master-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={hud.masterVolume ?? 0.85}
                onChange={(e) => onUpdateSettings({ masterVolume: parseFloat(e.target.value) })}
                className="w-full accent-lime-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-music-vol" className="text-slate-200">Nhạc nền &amp; môi trường</label>
                <span className="font-mono-num text-sky-300">{musicPct}%</span>
              </div>
              <input
                id="pause-music-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={hud.musicVolume ?? 0.42}
                onChange={(e) => onUpdateSettings({ musicVolume: parseFloat(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-sfx-vol" className="text-slate-200">Hiệu ứng (SFX)</label>
                <span className="font-mono-num text-amber-300">{sfxPct}%</span>
              </div>
              <input
                id="pause-sfx-vol"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={hud.sfxVolume ?? 0.85}
                onChange={(e) => onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-mouse-sens" className="text-slate-100">Độ nhạy chuột</label>
                <span className="font-mono-num text-emerald-200">{sensVal.toFixed(2)}×</span>
              </div>
              <input
                id="pause-mouse-sens"
                type="range"
                min={0.3}
                max={2.5}
                step={0.05}
                value={sensVal}
                onChange={(e) => onUpdateSettings({ mouseSensitivity: parseFloat(e.target.value) })}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 mt-auto">
              <button
                type="button"
                onClick={onToggleMute}
                className="py-2 px-2 rounded-lg bg-[#1e2d24] hover:bg-[#273a2f] border border-white/10 text-xs font-semibold cursor-pointer"
              >
                Âm thanh: {muted ? 'Tắt' : 'Bật'}
              </button>
              <button
                type="button"
                onClick={onToggleMobileControls}
                className="py-2 px-2 rounded-lg bg-[#1e2d24] hover:bg-[#273a2f] border border-white/10 text-xs font-semibold cursor-pointer"
              >
                Cảm ứng: {mobileControls ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>

          {/* Graphics & Performance */}
          <div className="rounded-lg bg-[#16221b] border border-white/10 p-3 flex flex-col gap-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
              Đồ Họa &amp; Hiệu Năng
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-draw-dist" className="text-slate-100">Tầm nhìn chunk</label>
                <span className="font-mono-num text-sky-300">{drawDist} chunk ({drawDist * 16}m)</span>
              </div>
              <input
                id="pause-draw-dist"
                type="range"
                min={2}
                max={6}
                step={1}
                value={drawDist}
                onChange={(e) => onUpdateSettings({ drawDistance: parseInt(e.target.value, 10) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="text-xs text-slate-200">Giới hạn khung hình (FPS)</div>
              <div className="grid grid-cols-3 gap-1.5">
                {FPS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ fpsCap: opt.value })}
                    className={`py-1.5 rounded-md text-[11px] font-semibold border cursor-pointer ${
                      fpsCap === opt.value
                        ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                        : 'bg-[#1e2d24] border-white/10 text-slate-300'
                    }`}
                  >
                    {opt.label === 'Không giới hạn' ? 'Tối đa' : opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pause-night-brightness" className="text-slate-100">
                  Độ sáng ban đêm
                </label>
                <span className="font-mono-num text-amber-300">{nightPct}%</span>
              </div>
              <input
                id="pause-night-brightness"
                type="range"
                min={0.2}
                max={1.5}
                step={0.05}
                value={nightBrightness}
                onChange={(e) => onChangeNightBrightness(parseFloat(e.target.value))}
                className="w-full accent-lime-400 cursor-pointer"
              />
              <div className="grid grid-cols-3 gap-1.5">
                {NIGHT_PRESETS.map((preset) => {
                  const active = Math.abs(nightBrightness - preset.value) < 0.04;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => onChangeNightBrightness(preset.value)}
                      className={`py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-lime-500/20 border-lime-400 text-lime-200'
                          : 'bg-[#1e2d24] hover:bg-[#273a2f] border-white/10 text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleGraphics}
              className="w-full py-2 px-3 rounded-lg bg-[#1e2d24] hover:bg-[#273a2f] border border-white/10 text-xs font-semibold cursor-pointer mt-auto"
            >
              Chất lượng đồ họa: {graphicsQuality === 'ultra' ? 'Siêu nét' : 'Cân bằng'}
            </button>
          </div>
        </div>

        {/* Compact Keybind Customization Panel */}
        <div className="rounded-lg bg-[#16221b] border border-white/10 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300/90">
              Tùy Chỉnh Phím Tắt
            </span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ keybinds: { ...DEFAULT_KEYBINDS } })}
              className="text-[10px] px-2 py-0.5 rounded bg-[#1e2d24] hover:bg-[#2a3f32] border border-white/10 text-slate-300 cursor-pointer"
            >
              Đặt lại mặc định
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {KEYBIND_ACTIONS.map((action) => {
              const active = rebindingAction === action;
              return (
                <button
                  key={action}
                  type="button"
                  onClick={() => setRebindingAction(active ? null : action)}
                  className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md border text-[11px] cursor-pointer ${
                    active
                      ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                      : 'bg-[#1e2d24] hover:bg-[#273a2f] border-white/10 text-slate-200'
                  }`}
                >
                  <span className="truncate">{KEYBIND_LABELS[action]}</span>
                  <span className="font-mono-num font-bold text-lime-300 shrink-0">
                    {active ? '...' : formatKeyCode(keybinds[action] ?? DEFAULT_KEYBINDS[action])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* World Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={onRestart}
            className="py-2 rounded-lg bg-[#1b2720] hover:bg-[#25352c] border border-white/10 text-xs font-semibold cursor-pointer"
          >
            Về Điểm Khởi Đầu
          </button>
          <button
            type="button"
            onClick={onNewWorld}
            className="py-2 rounded-lg bg-[#2e1e1c] hover:bg-[#3d2825] border border-red-400/25 text-xs font-semibold text-red-200 cursor-pointer"
            title="Tạo thế giới ngẫu nhiên mới, làm trống túi đồ hoàn toàn"
          >
            Thế Giới Mới (Trắng Túi)
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="py-2 rounded-lg bg-transparent hover:bg-white/5 border border-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            Màn Hình Chính
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  hud: HUDState;
  onRetry: () => void;
  onTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ hud, onRetry, onTitle }) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-red-950/65 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gameover-title"
        className="w-full max-w-md rounded-xl bg-[#181214] border-2 border-red-500/40 text-white shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-6 flex flex-col gap-5"
      >
        <div className="text-center">
          <h2 id="gameover-title" className="font-display text-3xl font-extrabold text-red-400">
            Bạn Đã Gục Ngã
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Đã đánh dấu điểm đỏ tại {hud.coords.x}, {hud.coords.z} trên bản đồ.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-lg bg-[#241a1d] border border-white/10">
            <div className="text-[11px] text-slate-400 uppercase">Khối đã đào</div>
            <div className="font-mono-num text-xl font-bold text-white mt-0.5">{hud.blocksMined}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#241a1d] border border-white/10">
            <div className="text-[11px] text-slate-400 uppercase">Quái đã hạ</div>
            <div className="font-mono-num text-xl font-bold text-white mt-0.5">{hud.mobsDefeated}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#241a1d] border border-white/10">
            <div className="text-[11px] text-slate-400 uppercase">Ngày</div>
            <div className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">{hud.daysSurvived}</div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRetry}
            className="w-full py-3 rounded-lg bg-[#4d9e3d] hover:bg-[#5cb849] font-display font-bold text-base border-b-4 border-[#2c6621] cursor-pointer focus-visible:outline-2 focus-visible:outline-lime-300"
          >
            Hồi Sinh &amp; Chơi Lại
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2.5 rounded-lg bg-[#241a1d] hover:bg-[#2f2226] border border-white/10 text-sm font-medium text-slate-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-lime-300"
          >
            Về Màn Hình Chính
          </button>
        </div>
      </div>
    </div>
  );
};
