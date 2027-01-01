import React, { useState } from 'react';
import { GameMode, parseSeedInput, WorldSlotMeta } from '../game/settings';
import { GraphicsQuality } from '../game/types';

interface TitleScreenProps {
  onStart: () => void;
  onStartNew?: () => void;
  onClearAllSaves?: () => void;
  worldSlots: WorldSlotMeta[];
  onCreateWorld: (name: string, seed: number, mode: GameMode) => void;
  onLoadWorld: (worldId: string) => void;
  onDeleteWorld: (worldId: string) => void;
  graphicsQuality: GraphicsQuality;
  onToggleGraphics: () => void;
  nightBrightness: number;
  onChangeNightBrightness: (val: number) => void;
}

const NIGHT_PRESETS = [
  { label: 'Tối thật (35%)', value: 0.35 },
  { label: 'Mặc định (100%)', value: 1.0 },
  { label: 'Sáng rõ (130%)', value: 1.3 },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onStartNew,
  onClearAllSaves,
  worldSlots,
  onCreateWorld,
  onLoadWorld,
  onDeleteWorld,
  graphicsQuality,
  onToggleGraphics,
  nightBrightness,
  onChangeNightBrightness,
}) => {
  const [panel, setPanel] = useState<'none' | 'worlds' | 'settings'>('none');
  const [newName, setNewName] = useState('Thế Giới Mới');
  const [newSeed, setNewSeed] = useState('');
  const [newMode, setNewMode] = useState<GameMode>('survival');
  const nightPct = Math.round(nightBrightness * 100);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateWorld(newName, parseSeedInput(newSeed), newMode);
  };

  const handleStartFresh = () => {
    if (onStartNew) {
      onStartNew();
    } else {
      onStart();
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-7 sm:p-10 md:p-14 pointer-events-none">
      {/* Directional contrast scrim strictly on left & bottom edges */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(108deg, rgba(8,14,11,0.86) 0%, rgba(8,14,11,0.54) 44%, rgba(8,14,11,0.12) 100%), linear-gradient(0deg, rgba(8,14,11,0.74) 0%, rgba(8,14,11,0) 24%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-xl mt-auto mb-auto flex flex-col items-start gap-5 pointer-events-auto">
        <svg
          viewBox="0 0 380 82"
          className="w-full max-w-[380px] h-auto drop-shadow-[0_8px_22px_rgba(0,0,0,0.7)]"
          role="img"
          aria-label="WebCraft V"
        >
          <defs>
            <linearGradient id="woodPlaque" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3f6a3c" />
              <stop offset="100%" stopColor="#1e3821" />
            </linearGradient>
          </defs>
          <rect x="4" y="10" width="60" height="60" rx="12" fill="url(#woodPlaque)" stroke="#a3e635" strokeWidth="2.5" />
          <path d="M17 44 C17 28, 50 28, 50 44 C50 54, 37 60, 34 50 L28 44 Z" fill="#4ade80" />
          <circle cx="34" cy="32" r="5.5" fill="#fb7185" />
          <text
            x="80"
            y="53"
            fill="#f8fafc"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="46"
            letterSpacing="-1"
          >
            WebCraft
          </text>
          <rect x="304" y="17" width="46" height="40" rx="8" fill="#65a30d" />
          <text
            x="327"
            y="45"
            textAnchor="middle"
            fill="#f7fee7"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="25"
          >
            V
          </text>
        </svg>

        <p className="text-base md:text-lg font-medium text-lime-200/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] -mt-2">
          Sinh Tồn &amp; Sáng Tạo · Làng Cổ · Hang Động · Bầu Trời Động
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={handleStartFresh}
            className="px-6 py-3.5 rounded-lg bg-[#4d9e3d] hover:bg-[#5cb849] active:translate-y-px text-white font-display font-bold text-base md:text-lg tracking-wide border-b-4 border-[#2c6621] shadow-[0_12px_30px_rgba(0,0,0,0.5)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-lime-300 flex flex-col items-center leading-tight"
          >
            <span>Bắt Đầu Sinh Tồn Mới</span>
            <span className="text-[11px] font-normal text-lime-100 opacity-90">Trắng túi · Spawn ngẫu nhiên</span>
          </button>

          {worldSlots.length > 0 && (
            <button
              type="button"
              onClick={onStart}
              className="px-5 py-3.5 rounded-lg bg-[#193222] hover:bg-[#23422e] active:translate-y-px text-emerald-200 font-display font-bold text-sm tracking-wide border border-emerald-400/40 shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              Tiếp Tục Thế Giới Cũ
            </button>
          )}

          <button
            type="button"
            onClick={() => setPanel((prev) => (prev === 'worlds' ? 'none' : 'worlds'))}
            aria-expanded={panel === 'worlds'}
            className="px-4 py-3.5 rounded-lg bg-[#111b15]/92 hover:bg-[#1a2920] text-amber-200 font-semibold text-sm border border-amber-400/35 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            {panel === 'worlds' ? 'Đóng Thế Giới' : `Thế Giới (${worldSlots.length})`}
          </button>

          <button
            type="button"
            onClick={() => setPanel((prev) => (prev === 'settings' ? 'none' : 'settings'))}
            aria-expanded={panel === 'settings'}
            className="px-4 py-3.5 rounded-lg bg-[#111b15]/92 hover:bg-[#1a2920] text-emerald-100 font-semibold text-sm border border-emerald-400/30 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-lime-300"
          >
            {panel === 'settings' ? 'Ẩn Cài Đặt' : 'Đồ Họa'}
          </button>
        </div>

        {panel === 'worlds' && (
          <section
            aria-label="Quản lý thế giới và tạo bản đồ mới"
            className="w-full max-w-md rounded-xl bg-[#0e1712]/95 border border-[#344b3d] p-4 text-slate-100 shadow-[0_18px_40px_rgba(0,0,0,0.65)] flex flex-col gap-3 max-h-[54vh] overflow-y-auto"
          >
            <form onSubmit={handleCreate} className="flex flex-col gap-2.5 border-b border-white/10 pb-3">
              <div className="text-xs font-bold uppercase tracking-wider text-lime-300">
                Tạo Thế Giới Mới
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  maxLength={28}
                  placeholder="Tên thế giới"
                  aria-label="Tên thế giới mới"
                  className="px-2.5 py-1.5 rounded-lg bg-[#090f0c] border border-[#324739] focus:border-lime-400 outline-none text-xs text-white"
                />
                <input
                  type="text"
                  value={newSeed}
                  onChange={(e) => setNewSeed(e.target.value)}
                  placeholder="Hạt giống (seed, tùy chọn)"
                  aria-label="Hạt giống thế giới"
                  className="px-2.5 py-1.5 rounded-lg bg-[#090f0c] border border-[#324739] focus:border-lime-400 outline-none text-xs text-white font-mono-num"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNewMode('survival')}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold border cursor-pointer ${
                    newMode === 'survival'
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : 'bg-[#17241d] border-white/10 text-slate-300'
                  }`}
                >
                  Sinh Tồn
                </button>
                <button
                  type="button"
                  onClick={() => setNewMode('creative')}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold border cursor-pointer ${
                    newMode === 'creative'
                      ? 'bg-sky-600/35 border-sky-400 text-sky-100'
                      : 'bg-[#17241d] border-white/10 text-slate-300'
                  }`}
                >
                  Sáng Tạo (Bay)
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md bg-[#4d9e3d] hover:bg-[#5cb849] text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  Tạo &amp; Chơi
                </button>
              </div>
            </form>

            {worldSlots.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Các thế giới đã lưu
                  </span>
                  {onClearAllSaves && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Xóa toàn bộ các thế giới đã lưu và làm mới dữ liệu?')) {
                          onClearAllSaves();
                        }
                      }}
                      className="text-[10px] text-red-300 hover:text-red-200 underline cursor-pointer"
                    >
                      Xóa tất cả
                    </button>
                  )}
                </div>
                {worldSlots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#16221b] border border-white/10"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{slot.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                            slot.mode === 'creative'
                              ? 'bg-sky-900/70 text-sky-200 border border-sky-500/30'
                              : 'bg-emerald-900/70 text-emerald-200 border border-emerald-500/30'
                          }`}
                        >
                          {slot.mode === 'creative' ? 'Sáng tạo' : 'Sinh tồn'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-num">
                        Seed {slot.seed} · Ngày {slot.daysSurvived} · Đào {slot.blocksMined}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadWorld(slot.id)}
                        className="px-2.5 py-1 rounded bg-lime-600/85 hover:bg-lime-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Mở
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWorld(slot.id)}
                        aria-label={`Xóa thế giới ${slot.name}`}
                        className="px-2 py-1 rounded bg-red-950/70 hover:bg-red-800/80 border border-red-400/25 text-[11px] font-semibold text-red-200 cursor-pointer"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {panel === 'settings' && (
          <section
            aria-label="Cài đặt đồ họa và độ sáng ban đêm"
            className="w-full max-w-md rounded-xl bg-[#0e1712]/94 border border-[#344b3d] p-4 sm:p-5 text-slate-100 shadow-[0_18px_40px_rgba(0,0,0,0.6)] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">Chất lượng đồ họa</div>
                <div className="text-xs text-slate-400">Bóng đổ thực, tầm nhìn xa &amp; sương mù</div>
              </div>
              <button
                type="button"
                onClick={onToggleGraphics}
                className="px-3.5 py-2 rounded-lg bg-[#1b2b22] hover:bg-[#24382c] border border-emerald-400/30 text-xs font-semibold text-lime-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-lime-300"
              >
                {graphicsQuality === 'ultra' ? 'Siêu nét' : 'Cân bằng'}
              </button>
            </div>

            <div className="border-t border-white/10 pt-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="title-night-brightness" className="font-semibold text-white">
                  Độ sáng ban đêm
                </label>
                <span className="font-mono-num text-xs font-bold text-amber-300">{nightPct}%</span>
              </div>
              <input
                id="title-night-brightness"
                type="range"
                min={0.2}
                max={1.5}
                step={0.05}
                value={nightBrightness}
                onChange={(e) => onChangeNightBrightness(parseFloat(e.target.value))}
                className="w-full accent-lime-400 cursor-pointer"
              />
              <div className="grid grid-cols-3 gap-2">
                {NIGHT_PRESETS.map((preset) => {
                  const active = Math.abs(nightBrightness - preset.value) < 0.04;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => onChangeNightBrightness(preset.value)}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-lime-500/20 border-lime-400 text-lime-200'
                          : 'bg-[#17241d] hover:bg-[#213329] border-white/10 text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      <p className="relative z-10 text-xs sm:text-sm text-emerald-100/85 tracking-wide">
        WASD Di chuyển · F Bay (Sáng tạo) · Space Lên · Shift Ngồi/Xuống · E Chế tạo · R Lò nung · V Góc nhìn · P Tạm dừng
      </p>
    </div>
  );
};
