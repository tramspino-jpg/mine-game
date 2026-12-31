import React, { useMemo, useState } from 'react';
import {
  ENCHANT_DEFS,
  EnchantId,
  formatEnchantsLabel,
  getApplicableEnchants,
  getEnchantLevel,
  isEnchantableItem,
} from '../game/enchanting';
import { getItemCount } from '../game/crafting';
import { HUDState, ITEM_MAP, ItemId } from '../game/types';
import { SpriteIcon } from './SpriteIcon';

interface EnchantModalProps {
  hud: HUDState;
  atlasUrl: string;
  onEnchant: (itemId: ItemId, enchantId: EnchantId) => void;
  onClose: () => void;
}

const GEM_IDS: ItemId[] = ['lapis', 'amethyst', 'fire_shard', 'dark_crystal', 'diamond'];

export const EnchantModal: React.FC<EnchantModalProps> = ({
  hud,
  atlasUrl,
  onEnchant,
  onClose,
}) => {
  const ownedGear = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: ItemId; count: number; equipped: boolean }[] = [];

    const addIfGear = (id: ItemId | null | undefined, count: number, equipped: boolean) => {
      if (!id || !isEnchantableItem(id)) return;
      const key = String(id);
      if (seen.has(key)) return;
      seen.add(key);
      list.push({ id, count: Math.max(1, count), equipped });
    };

    for (const eq of Object.values(hud.equipment)) {
      if (eq) addIfGear(eq, 1, true);
    }
    for (const [key, count] of Object.entries(hud.inventory)) {
      if (count <= 0) continue;
      const id = (/^\d+$/.test(key) ? Number(key) : key) as ItemId;
      addIfGear(id, count, false);
    }
    return list;
  }, [hud.equipment, hud.inventory]);

  const [selectedId, setSelectedId] = useState<ItemId | null>(ownedGear[0]?.id ?? null);
  const effectiveSelected =
    selectedId && ownedGear.some((g) => g.id === selectedId)
      ? selectedId
      : ownedGear[0]?.id ?? null;

  const selectedDef = effectiveSelected ? ITEM_MAP.get(effectiveSelected) : null;
  const applicable = useMemo(() => getApplicableEnchants(effectiveSelected), [effectiveSelected]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/62 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="enchant-title"
        className="w-full max-w-4xl rounded-xl bg-[#161024] border-2 border-purple-500/60 text-slate-100 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-4 sm:p-5 flex flex-col gap-4 max-h-[90vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-300/15 pb-3">
          <div>
            <h2 id="enchant-title" className="font-display text-lg sm:text-xl font-bold text-purple-200 flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-sm bg-fuchsia-400 shadow-[0_0_10px_#e879f9]" />
              Bàn Phù Phép Cổ Xưa
            </h2>
            <p className="text-xs text-purple-200/70 mt-0.5">
              Dùng đá quý hang sâu (Lưu Ly, Thạch Anh, Tinh Thể Lửa, Pha Lê Đen, Kim Cương) để cường hóa trang bị
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-[#2b1f44] hover:bg-[#3a2a5b] border border-purple-400/40 text-xs font-semibold text-white cursor-pointer"
          >
            Đóng (E / Esc)
          </button>
        </div>

        {/* Gem Stock Bar */}
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#100b1b] border border-purple-500/25 px-3 py-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 mr-1">Đá quý hiện có:</span>
          {GEM_IDS.map((gemId) => {
            const def = ITEM_MAP.get(gemId);
            if (!def) return null;
            const count = getItemCount(hud.inventory, gemId);
            return (
              <div
                key={String(gemId)}
                className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#1d1430] border border-white/10"
              >
                <SpriteIcon atlasUrl={atlasUrl} col={def.sprite[0]} row={def.sprite[1]} size={18} itemId={def.id} />
                <span className="text-xs text-slate-200">{def.name}:</span>
                <span className={`text-xs font-mono-num font-bold ${count > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                  {count}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 flex-1 min-h-0 overflow-hidden">
          {/* Left: Enchantable Gear List */}
          <div className="md:col-span-2 flex flex-col gap-2 min-h-0 overflow-hidden rounded-lg bg-[#100b1b] border border-purple-500/25 p-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
              Trang bị có thể phù phép
            </h3>
            <div className="flex-1 overflow-y-auto pr-1">
              {ownedGear.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Hãy chế tạo hoặc mang theo Kiếm, Rìu, Cúp, Xẻng, Cuốc, Cung, Khiên hoặc Giáp.
                </p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {ownedGear.map(({ id, equipped }) => {
                    const def = ITEM_MAP.get(id);
                    if (!def) return null;
                    const active = effectiveSelected === id;
                    const label = formatEnchantsLabel(hud.enchants, id);
                    return (
                      <button
                        key={String(id)}
                        type="button"
                        onClick={() => setSelectedId(id)}
                        className={`flex items-center gap-2.5 p-2 rounded-lg border text-left cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#2a1d47] border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.22)]'
                            : 'bg-[#1a132c] hover:bg-[#23193b] border-white/10'
                        }`}
                      >
                        <SpriteIcon atlasUrl={atlasUrl} col={def.sprite[0]} row={def.sprite[1]} size={28} itemId={def.id} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-white truncate">{def.name}</span>
                            {equipped && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-900/70 text-sky-200 shrink-0">
                                Đang mặc
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-fuchsia-300 truncate mt-0.5">
                            {label || 'Chưa phù phép'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Applicable Enchants */}
          <div className="md:col-span-3 flex flex-col gap-2 min-h-0 overflow-hidden rounded-lg bg-[#100b1b] border border-amber-400/25 p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {selectedDef ? `Phù phép cho ${selectedDef.name}` : 'Chọn 1 trang bị bên trái'}
              </h3>
              {selectedDef && (
                <span className="text-[11px] text-fuchsia-300 truncate">
                  {formatEnchantsLabel(hud.enchants, selectedDef.id) || 'Cấp cơ bản'}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {!effectiveSelected || applicable.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Không có phù phép khả dụng cho món đồ này.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {applicable.map((def) => {
                    const currentLvl = getEnchantLevel(hud.enchants, effectiveSelected, def.id);
                    const maxed = currentLvl >= def.maxLevel;
                    const cost = def.gemCost * (currentLvl + 1);
                    const gemDef = ITEM_MAP.get(def.gemId);
                    const haveGem = getItemCount(hud.inventory, def.gemId);
                    const canAfford = !maxed && haveGem >= cost;
                    return (
                      <div
                        key={def.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#1a132c] border border-white/10"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold" style={{ color: def.color }}>
                              {def.name}
                            </span>
                            <span className="text-[11px] font-mono-num px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-amber-200">
                              Cấp {currentLvl} / {def.maxLevel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5">{def.shortDesc}</p>
                          {!maxed && gemDef && (
                            <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
                              <SpriteIcon atlasUrl={atlasUrl} col={gemDef.sprite[0]} row={gemDef.sprite[1]} size={16} itemId={gemDef.id} />
                              <span className={haveGem >= cost ? 'text-emerald-300' : 'text-rose-300'}>
                                Cần {cost} {gemDef.name} (có {haveGem})
                              </span>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onEnchant(effectiveSelected, def.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold shrink-0 transition-colors ${
                            maxed
                              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default'
                              : canAfford
                                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_16px_rgba(168,85,247,0.45)] cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {maxed ? 'Tối đa' : `Phù phép +1`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="text-[11px] text-purple-200/60 border-t border-white/10 pt-2">
              Mẹo: {ENCHANT_DEFS.length} loại phù phép tự động áp dụng cho toàn bộ trang bị cùng loại và được lưu vĩnh viễn.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
