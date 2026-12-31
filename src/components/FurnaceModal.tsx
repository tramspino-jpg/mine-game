import React from 'react';
import { getAvailableFuels } from '../game/crafting';
import { getFuelBurnTime, getSmeltingRecipe, SMELTING_RECIPES } from '../game/furnace';
import { HUDState, ITEM_MAP, ItemId } from '../game/types';
import { SpriteIcon } from './SpriteIcon';

interface FurnaceModalProps {
  hud: HUDState;
  atlasUrl: string;
  onSetInput: (itemId: ItemId, maxCount?: number) => void;
  onSetFuel: (itemId: ItemId, maxCount?: number) => void;
  onCollectOutput: () => void;
  onReturnInputs: () => void;
  onOpenCrafting: () => void;
  onClose: () => void;
}

export const FurnaceModal: React.FC<FurnaceModalProps> = ({
  hud,
  atlasUrl,
  onSetInput,
  onSetFuel,
  onCollectOutput,
  onReturnInputs,
  onOpenCrafting,
  onClose,
}) => {
  const furnace = hud.activeFurnace;
  const inputDef = furnace?.inputId ? ITEM_MAP.get(furnace.inputId) : null;
  const fuelDef = furnace?.fuelId ? ITEM_MAP.get(furnace.fuelId) : null;
  const outputDef = furnace?.outputId ? ITEM_MAP.get(furnace.outputId) : null;

  const burnFrac =
    furnace && furnace.burnTotal > 0 ? Math.max(0, Math.min(1, furnace.burnRemaining / furnace.burnTotal)) : 0;
  const smeltFrac =
    furnace && furnace.smeltDuration > 0
      ? Math.max(0, Math.min(1, furnace.smeltProgress / furnace.smeltDuration))
      : 0;

  // All smeltable items currently in inventory
  const smeltableInBag = Object.entries(hud.inventory)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => {
      const id = (/^\d+$/.test(key) ? Number(key) : key) as ItemId;
      const recipe = getSmeltingRecipe(id);
      const def = ITEM_MAP.get(id);
      return recipe && def ? { id, count, def, recipe } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const fuelsInBag = getAvailableFuels(hud.inventory);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="furnace-title"
        className="w-full max-w-3xl rounded-xl bg-[#181513] border-2 border-[#594433] text-slate-100 shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-5 sm:p-6 flex flex-col gap-5 max-h-[90vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 id="furnace-title" className="font-display text-xl font-bold text-amber-200 flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-sm bg-orange-500 shadow-[0_0_8px_#f97316]" />
              Lò Nung Quặng
            </h2>
            <p className="text-xs text-amber-100/70 mt-0.5">
              Nung sắt, vàng, đồng, cát, thịt bằng lá rụng, gỗ, ván gỗ, than hoặc xô nham thạch
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCrafting}
              className="px-3 py-1.5 rounded-lg bg-[#233429] hover:bg-[#2d4435] border border-emerald-500/30 text-xs font-semibold text-emerald-100 cursor-pointer"
            >
              Chế tạo [E]
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-[#382d25] hover:bg-[#4a3b30] text-xs font-semibold text-white cursor-pointer"
            >
              Đóng (F)
            </button>
          </div>
        </div>

        {/* Classic Minecraft Furnace Visual Chamber */}
        <div className="rounded-xl bg-[#221d1a] border border-amber-500/20 p-4 flex flex-col sm:flex-row items-center justify-center gap-6">
          {/* Input & Fuel Stack */}
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={onReturnInputs}
              title="Nhấn để lấy lại nguyên liệu"
              className="relative w-16 h-16 rounded-lg bg-[#141110] border-2 border-[#4d3d31] hover:border-amber-400/60 flex flex-col items-center justify-center cursor-pointer"
            >
              {inputDef && furnace ? (
                <>
                  <SpriteIcon atlasUrl={atlasUrl} col={inputDef.sprite[0]} row={inputDef.sprite[1]} size={38} itemId={inputDef.id} />
                  <span className="absolute bottom-0.5 right-1 text-[11px] font-bold font-mono-num text-white drop-shadow-[0_1px_2px_#000]">
                    {furnace.inputCount}
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-slate-400 text-center px-1">Quặng</span>
              )}
            </button>

            {/* Live Animated Flame Fuel Gauge */}
            <div className="flex flex-col items-center gap-0.5" title={`Lửa còn ${furnace?.burnRemaining.toFixed(1) ?? '0.0'}s`}>
              <div className="relative w-8 h-8 rounded bg-[#141110] border border-white/10 overflow-hidden flex items-end justify-center">
                <div
                  className="w-full bg-gradient-to-t from-red-600 via-orange-500 to-amber-300 transition-[height] duration-100"
                  style={{ height: `${Math.round(burnFrac * 100)}%` }}
                />
                <svg viewBox="0 0 16 16" className="absolute inset-1 w-6 h-6 pointer-events-none" aria-hidden="true">
                  <path
                    d="M8 1c1 3 4 4 4 8a4 4 0 1 1-8 0c0-2 1-4 2-5 0 2 1 2 1 2s1-2 1-5z"
                    fill={furnace?.isLit ? 'rgba(255,244,196,0.9)' : 'rgba(120,113,108,0.45)'}
                  />
                </svg>
              </div>
              <span className="text-[10px] font-mono-num text-amber-300">
                {furnace && furnace.burnRemaining > 0 ? `${furnace.burnRemaining.toFixed(1)}s` : 'Tắt'}
              </span>
            </div>

            <button
              type="button"
              onClick={onReturnInputs}
              title="Nhấn để lấy lại nhiên liệu"
              className="relative w-16 h-16 rounded-lg bg-[#141110] border-2 border-[#4d3d31] hover:border-orange-400/60 flex flex-col items-center justify-center cursor-pointer"
            >
              {fuelDef && furnace ? (
                <>
                  <SpriteIcon atlasUrl={atlasUrl} col={fuelDef.sprite[0]} row={fuelDef.sprite[1]} size={38} itemId={fuelDef.id} />
                  <span className="absolute bottom-0.5 right-1 text-[11px] font-bold font-mono-num text-amber-200 drop-shadow-[0_1px_2px_#000]">
                    {furnace.fuelCount}
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-slate-400 text-center px-1">Củi/Than</span>
              )}
            </button>
          </div>

          {/* Smelting Progress Arrow */}
          <div className="flex flex-col items-center gap-1.5 min-w-[120px]">
            <div className="w-28 h-5 rounded-full bg-[#141110] border border-white/15 overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 transition-[width] duration-100"
                style={{ width: `${Math.round(smeltFrac * 100)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold font-mono-num text-white drop-shadow-[0_1px_2px_#000]">
                {Math.round(smeltFrac * 100)}%
              </span>
            </div>
            <span className="text-[11px] text-slate-300 font-mono-num">
              {furnace && furnace.smeltDuration > 0
                ? `${furnace.smeltProgress.toFixed(1)} / ${furnace.smeltDuration.toFixed(1)}s`
                : 'Chọn quặng & nhiên liệu'}
            </span>
          </div>

          {/* Output Slot (Click to Collect) */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={!outputDef || !furnace || furnace.outputCount <= 0}
              onClick={onCollectOutput}
              className={`relative w-20 h-20 rounded-xl border-2 flex flex-col items-center justify-center transition-transform ${
                outputDef && furnace && furnace.outputCount > 0
                  ? 'bg-[#2a2216] border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:scale-105 cursor-pointer'
                  : 'bg-[#141110] border-[#4d3d31] cursor-default'
              }`}
            >
              {outputDef && furnace ? (
                <>
                  <SpriteIcon atlasUrl={atlasUrl} col={outputDef.sprite[0]} row={outputDef.sprite[1]} size={46} itemId={outputDef.id} />
                  <span className="absolute bottom-1 right-1.5 text-xs font-bold font-mono-num text-amber-200 drop-shadow-[0_1px_2px_#000]">
                    {furnace.outputCount}
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-slate-500">Thành phẩm</span>
              )}
            </button>
            <button
              type="button"
              disabled={!outputDef || !furnace || furnace.outputCount <= 0}
              onClick={onCollectOutput}
              className={`px-3 py-1 rounded text-xs font-bold ${
                outputDef && furnace && furnace.outputCount > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-[#1c1305] cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Lấy đồ
            </button>
          </div>
        </div>

        {/* Pickers: Left = Smeltable items, Right = Fuels with burn times */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-1">
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
              Nguyên liệu nung trong túi
            </h3>
            {smeltableInBag.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 rounded-lg bg-[#1f1a17] border border-white/5">
                Đào quặng sắt, vàng, đồng, cát hoặc thịt sống để đưa vào lò.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {smeltableInBag.map(({ id, count, def, recipe }) => {
                  const outDef = ITEM_MAP.get(recipe.outputId);
                  return (
                    <div
                      key={String(id)}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#241e1a] border border-white/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <SpriteIcon atlasUrl={atlasUrl} col={def.sprite[0]} row={def.sprite[1]} size={28} itemId={def.id} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {def.name} <span className="font-mono-num text-amber-200">×{count}</span>
                          </div>
                          <div className="text-[10px] text-slate-300 truncate">
                            → {outDef?.name} ({recipe.duration}s)
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSetInput(id, 1)}
                          className="px-2 py-1 rounded bg-[#382d25] hover:bg-[#4b3c31] text-[11px] font-bold text-amber-100 cursor-pointer"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetInput(id)}
                          className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-500 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Tất cả
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="text-[10px] text-slate-400 pt-1">
              Mẹo: {SMELTING_RECIPES.slice(0, 4).map((r) => `${ITEM_MAP.get(r.inputId)?.name} (${r.duration}s)`).join(' · ')}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-orange-300 uppercase tracking-wider">
              Nhiên liệu đốt (chuyển nhanh 1 hoặc cả bó)
            </h3>
            {fuelsInBag.length === 0 ? (
              <p className="text-xs text-slate-400 p-3 rounded-lg bg-[#1f1a17] border border-white/5">
                Nhặt lá rụng dưới gốc cây, chặt gỗ, ván gỗ hoặc đào than đá!
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {fuelsInBag.map(({ id, count }) => {
                  const def = ITEM_MAP.get(id);
                  if (!def) return null;
                  return (
                    <div
                      key={String(id)}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#241e1a] border border-white/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <SpriteIcon atlasUrl={atlasUrl} col={def.sprite[0]} row={def.sprite[1]} size={28} itemId={def.id} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {def.name} <span className="font-mono-num text-orange-200">×{count}</span>
                          </div>
                          <div className="text-[10px] text-amber-300 font-mono-num">
                            Cháy {getFuelBurnTime(id)}s / cái
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSetFuel(id, 1)}
                          className="px-2 py-1 rounded bg-[#382a20] hover:bg-[#4e392a] text-[11px] font-bold text-orange-100 cursor-pointer"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetFuel(id)}
                          className="px-2 py-1 rounded bg-orange-600 hover:bg-orange-500 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Tất cả
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
