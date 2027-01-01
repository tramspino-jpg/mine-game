import React, { useMemo, useState } from 'react';
import { ArmorSlotKey, isArmorItem, isShieldItem } from '../game/armor';
import { canCraftRecipe, getItemCount } from '../game/crafting';
import { getDurabilityColor, getDurabilityRatio } from '../game/durability';
import { ALL_RECIPES, getSuggestedRecipes, RECIPE_CATEGORIES, RecipeCategory, TOTAL_RECIPE_COUNT } from '../game/recipes5000';
import { sortInventoryEntries } from '../game/settings';
import { HUDState, ITEM_MAP, ItemId, ITEMS } from '../game/types';
import { PlayerPaperDoll } from './PlayerPaperDoll';
import { SpriteIcon } from './SpriteIcon';

interface CraftingModalProps {
  hud: HUDState;
  atlasUrl: string;
  onCraft: (recipeId: string) => void;
  onAssignSlot: (slotIndex: number, itemId: ItemId) => void;
  onSwapSlots: (srcIdx: number, dstIdx: number) => void;
  onGrantCreativeItem: (itemId: ItemId, count?: number, assignToSlot?: number) => void;
  onEquip: (itemId: ItemId) => void;
  onUnequip: (slot: ArmorSlotKey | 'offhand') => void;
  onOpenFurnace: () => void;
  onClose: () => void;
  onTogglePinRecipe?: (recipeId: string) => void;
}

const EQUIP_SLOTS: { key: ArmorSlotKey | 'offhand'; label: string }[] = [
  { key: 'helmet', label: 'Mũ' },
  { key: 'chestplate', label: 'Giáp' },
  { key: 'leggings', label: 'Quần' },
  { key: 'boots', label: 'Giày' },
  { key: 'offhand', label: 'Tay trái' },
];

const PAGE_SIZE = 48;

export const CraftingModal: React.FC<CraftingModalProps> = ({
  hud,
  atlasUrl,
  onCraft,
  onAssignSlot,
  onSwapSlots,
  onGrantCreativeItem,
  onEquip,
  onUnequip,
  onOpenFurnace,
  onClose,
  onTogglePinRecipe,
}) => {
  const isCreative = hud.gameMode === 'creative';
  const [tab, setTab] = useState<'craft' | 'creative'>(isCreative ? 'creative' : 'craft');
  const [query, setQuery] = useState('');
  const [creativeQuery, setCreativeQuery] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('Tất cả');
  const [onlyCraftable, setOnlyCraftable] = useState(false);
  const [page, setPage] = useState(0);
  const [sortedView, setSortedView] = useState(false);

  const ownedEntries = useMemo(() => {
    if (sortedView) {
      return sortInventoryEntries(hud.inventory)
        .map(({ id, count }) => ({ id, count, def: ITEM_MAP.get(id) }))
        .filter((e) => Boolean(e.def));
    }
    return Object.entries(hud.inventory)
      .filter(([, count]) => count > 0)
      .map(([key, count]) => {
        const numeric = Number(key);
        const id = (Number.isNaN(numeric) ? key : numeric) as ItemId;
        return { id, count, def: ITEM_MAP.get(id) };
      })
      .filter((entry) => Boolean(entry.def));
  }, [hud.inventory, sortedView]);

  const creativeItems = useMemo(() => {
    const q = creativeQuery.trim().toLowerCase();
    return ITEMS.filter((it) => {
      if (!q) return true;
      return it.name.toLowerCase().includes(q) || String(it.id).toLowerCase().includes(q) || it.role.toLowerCase().includes(q);
    });
  }, [creativeQuery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_RECIPES.filter((r) => {
      if (category !== 'Tất cả' && r.category !== category) return false;
      if (q && !r.searchText.includes(q)) return false;
      if (onlyCraftable && !canCraftRecipe(hud.inventory, r)) return false;
      return true;
    });
  }, [query, category, onlyCraftable, hud.inventory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const suggestions = useMemo(
    () => getSuggestedRecipes(hud.inventory, 5, 5),
    [hud.inventory]
  );

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crafting-title"
        className="w-full max-w-5xl rounded-xl bg-[#141e18] border-2 border-[#364d3e] text-slate-100 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-4 sm:p-5 flex flex-col gap-3 max-h-[90vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 id="crafting-title" className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>{tab === 'creative' && isCreative ? 'Bảng Sáng Tạo' : 'Bàn Chế Tạo'}</span>
              <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-emerald-900/70 border border-emerald-500/40 text-emerald-200">
                {tab === 'creative' && isCreative
                  ? `${ITEMS.length} vật phẩm`
                  : `${TOTAL_RECIPE_COUNT.toLocaleString('vi-VN')} công thức`}
              </span>
            </h2>
            <p className="text-xs text-emerald-200/75 mt-0.5">
              Kéo thả vật phẩm vào thanh nhanh 1–9 bên dưới để sắp xếp tiện lợi
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isCreative && (
              <div className="flex items-center rounded-lg bg-[#0d1410] p-0.5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setTab('creative')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    tab === 'creative' ? 'bg-sky-600 text-white' : 'text-slate-300'
                  }`}
                >
                  Bảng Sáng Tạo
                </button>
                <button
                  type="button"
                  onClick={() => setTab('craft')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    tab === 'craft' ? 'bg-emerald-600 text-white' : 'text-slate-300'
                  }`}
                >
                  Chế Tạo
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onOpenFurnace}
              className="px-3 py-1.5 rounded-lg bg-amber-600/85 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer"
            >
              Lò Nung [R]
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-[#233429] hover:bg-[#2d4435] text-xs font-semibold text-white cursor-pointer"
            >
              Đóng (E)
            </button>
          </div>
        </div>

        {/* Main 2-column Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden flex-1 min-h-0">
          {tab === 'creative' && isCreative ? (
            <div className="lg:col-span-2 flex flex-col gap-2 overflow-hidden min-h-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={creativeQuery}
                  onChange={(e) => setCreativeQuery(e.target.value)}
                  placeholder="Tìm khối xây dựng, đèn, bậc thang, hàng rào, đá hoa cương..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#0d1410] border border-sky-500/40 focus:border-sky-300 outline-none text-sm text-white placeholder:text-slate-400"
                />
                <span className="text-xs font-mono-num text-sky-300 shrink-0">
                  {creativeItems.length} mục
                </span>
              </div>
              <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-1.5 content-start">
                {creativeItems.map((it) => (
                  <button
                    key={String(it.id)}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/webcraft-item', String(it.id));
                      e.dataTransfer.setData('text/webcraft-creative', '1');
                    }}
                    onClick={() => onGrantCreativeItem(it.id, 64)}
                    title={`${it.name} — Bấm để lấy ×64 vào ô ${hud.activeSlot + 1}`}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg bg-[#16232a] hover:bg-[#1e313b] border border-sky-500/25 hover:border-sky-400 cursor-pointer text-center"
                  >
                    <SpriteIcon atlasUrl={atlasUrl} col={it.sprite[0]} row={it.sprite[1]} size={28} itemId={it.id} />
                    <span className="text-[10px] font-medium text-slate-100 truncate w-full leading-tight">
                      {it.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2 flex flex-col gap-2 overflow-hidden min-h-0">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Tìm công thức (vd: lò nung, cúp đồng, kiếm, gạch, bậc thang, đèn đường...)"
                  className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#0d1410] border border-[#324739] focus:border-lime-400 outline-none text-sm text-white placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOnlyCraftable((v) => !v);
                    setPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    onlyCraftable
                      ? 'bg-lime-600 border-lime-400 text-white'
                      : 'bg-[#1b2921] border-white/15 text-slate-200 hover:bg-[#24372c]'
                  }`}
                >
                  Đủ nguyên liệu
                </button>
                <span className="text-xs font-mono-num text-emerald-300 whitespace-nowrap pr-1 shrink-0">
                  {filtered.length.toLocaleString('vi-VN')} kết quả
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1 pb-0.5">
                {RECIPE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setPage(0);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                      category === cat
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'bg-[#1b2921] border-white/10 text-slate-300 hover:bg-[#24372c]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {(() => {
                const pinnedIds = hud.pinnedRecipes ?? [];
                const pinnedList = pinnedIds
                  .map((pid) => ALL_RECIPES.find((r) => r.id === pid))
                  .filter((r): r is (typeof ALL_RECIPES)[number] => Boolean(r));
                if (pinnedList.length === 0) return null;
                return (
                  <div className="rounded-lg bg-[#19281f] border border-amber-400/30 p-2 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200">
                      <span>★ Công thức đã ghim ({pinnedList.length})</span>
                      {(hud.level ?? 1) > 1 && (
                        <span className="text-lime-300 font-mono-num">
                          Cấp {hud.level}: +{Math.min(35, ((hud.level ?? 1) - 1) * 3)}% thưởng +1
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {pinnedList.map((pr) => {
                        const out = ITEM_MAP.get(pr.outputId);
                        if (!out) return null;
                        const ok = canCraftRecipe(hud.inventory, pr);
                        return (
                          <div
                            key={`pin_${pr.id}`}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded border shrink-0 ${
                              ok ? 'bg-lime-900/45 border-lime-400/45' : 'bg-[#121d17] border-white/10'
                            }`}
                          >
                            <SpriteIcon atlasUrl={atlasUrl} col={out.sprite[0]} row={out.sprite[1]} size={18} itemId={out.id} />
                            <span className="text-[11px] font-medium text-white max-w-[120px] truncate">{pr.name}</span>
                            <button
                              type="button"
                              disabled={!ok}
                              onClick={() => onCraft(pr.id)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                                ok ? 'bg-[#4d9e3d] hover:bg-[#5cb849] text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              Chế
                            </button>
                            {onTogglePinRecipe && (
                              <button
                                type="button"
                                onClick={() => onTogglePinRecipe(pr.id)}
                                aria-label={`Bỏ ghim ${pr.name}`}
                                className="text-amber-300 hover:text-white text-xs leading-none cursor-pointer px-0.5"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Bảng Gợi Ý Công Thức — Smart suggestions from inventory */}
              {(suggestions.readyNow.length > 0 || suggestions.almostReady.length > 0) && (
                <div className="rounded-lg bg-[#16231d] border border-fuchsia-400/30 p-2 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-fuchsia-200">
                      Gợi ý công thức {suggestions.readyNow.length > 0 ? '· Chế được ngay' : '· Khởi đầu sinh tồn'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('Thạch Anh Tím');
                        setPage(0);
                      }}
                      className="text-[10px] text-fuchsia-300 hover:text-white underline cursor-pointer"
                    >
                      Xem Thạch Anh Tím
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {suggestions.readyNow.map((sr) => {
                      const out = ITEM_MAP.get(sr.outputId);
                      if (!out) return null;
                      return (
                        <button
                          key={`sug_ok_${sr.id}`}
                          type="button"
                          onClick={() => onCraft(sr.id)}
                          title={`Bấm để chế ${sr.name}`}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-900/55 hover:bg-emerald-800/70 border border-lime-400/45 shrink-0 cursor-pointer"
                        >
                          <SpriteIcon atlasUrl={atlasUrl} col={out.sprite[0]} row={out.sprite[1]} size={18} itemId={out.id} />
                          <span className="text-[11px] font-medium text-white max-w-[115px] truncate">{sr.name}</span>
                          <span className="text-[10px] font-bold text-lime-300">Chế</span>
                        </button>
                      );
                    })}
                    {suggestions.almostReady.map(({ recipe: sr, missingLabel }) => {
                      const out = ITEM_MAP.get(sr.outputId);
                      if (!out) return null;
                      return (
                        <button
                          key={`sug_al_${sr.id}`}
                          type="button"
                          onClick={() => {
                            setQuery(sr.name);
                            setCategory('Tất cả');
                            setOnlyCraftable(false);
                            setPage(0);
                          }}
                          title={`${sr.name} — ${missingLabel}`}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#101915] hover:bg-[#192822] border border-white/12 shrink-0 cursor-pointer text-left"
                        >
                          <SpriteIcon atlasUrl={atlasUrl} col={out.sprite[0]} row={out.sprite[1]} size={18} itemId={out.id} />
                          <div className="flex flex-col leading-tight max-w-[125px]">
                            <span className="text-[10px] font-medium text-slate-100 truncate">{sr.name}</span>
                            <span className="text-[9px] text-amber-300/90 truncate">{missingLabel}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2 content-start">
                {visible.length === 0 ? (
                  <p className="col-span-full text-sm text-slate-400 py-10 text-center">
                    Không tìm thấy công thức phù hợp.
                  </p>
                ) : (
                  visible.map((recipe) => {
                    const out = ITEM_MAP.get(recipe.outputId);
                    if (!out) return null;
                    const craftable = canCraftRecipe(hud.inventory, recipe);
                    const isPinned = (hud.pinnedRecipes ?? []).includes(recipe.id);
                    return (
                      <div
                        key={recipe.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                          craftable ? 'bg-[#1f3125] border-lime-500/35' : 'bg-[#1b2921] border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <SpriteIcon atlasUrl={atlasUrl} col={out.sprite[0]} row={out.sprite[1]} size={32} itemId={out.id} />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {recipe.name}{' '}
                              {!recipe.name.includes('×') && (
                                <span className="font-mono-num text-lime-300">×{recipe.outputCount}</span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-300 truncate">
                              {recipe.ingredients
                                .map((ing) => {
                                  const ingDef = ITEM_MAP.get(ing.id);
                                  const have = getItemCount(hud.inventory, ing.id);
                                  return `${ingDef?.name ?? ing.id} ${have}/${ing.count}`;
                                })
                                .join(' · ')}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {onTogglePinRecipe && (
                            <button
                              type="button"
                              onClick={() => onTogglePinRecipe(recipe.id)}
                              title={isPinned ? 'Bỏ ghim công thức' : 'Ghim công thức'}
                              aria-label={isPinned ? `Bỏ ghim ${recipe.name}` : `Ghim ${recipe.name}`}
                              className={`w-6 h-6 rounded flex items-center justify-center text-xs cursor-pointer border ${
                                isPinned
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-300'
                                  : 'bg-[#152019] border-white/10 text-slate-400 hover:text-amber-200'
                              }`}
                            >
                              {isPinned ? '★' : '☆'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!craftable}
                            onClick={() => onCraft(recipe.id)}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
                              craftable
                                ? 'bg-[#4d9e3d] hover:bg-[#5cb849] text-white'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            Chế
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                <button
                  type="button"
                  disabled={safePage <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1 rounded bg-[#1b2921] hover:bg-[#24372c] disabled:opacity-40 cursor-pointer"
                >
                  ← Trước
                </button>
                <span className="font-mono-num text-slate-300">
                  Trang {safePage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="px-3 py-1 rounded bg-[#1b2921] hover:bg-[#24372c] disabled:opacity-40 cursor-pointer"
                >
                  Sau →
                </button>
              </div>
            </div>
          )}

          {/* Equipment, Live 3D Paper-Doll & Sortable Inventory Grid */}
          <div className="flex flex-col gap-2 overflow-hidden min-h-0">
            <PlayerPaperDoll hud={hud} atlasUrl={atlasUrl} />
            <div className="p-2 rounded-lg bg-[#0f1713] border border-sky-500/30">
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">Giáp &amp; Khiên</h3>
                <span className="text-[11px] font-mono-num text-sky-200 font-semibold">
                  Giáp: {hud.armorPoints}/20
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {EQUIP_SLOTS.map(({ key, label }) => {
                  const eqId = hud.equipment[key];
                  const eqDef = eqId !== null ? ITEM_MAP.get(eqId) : null;
                  const eqRatio = getDurabilityRatio(hud.durability, eqId);
                  return (
                    <button
                      key={key}
                      type="button"
                      title={eqDef ? `Tháo ${eqDef.name}` : `Ô ${label}`}
                      onClick={() => {
                        if (eqId !== null) onUnequip(key);
                      }}
                      className={`relative h-14 rounded-md border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                        eqDef
                          ? 'bg-[#1a2c33] border-sky-400/60 hover:bg-[#223942]'
                          : 'bg-[#16201a] border-white/10 text-slate-500'
                      }`}
                    >
                      {eqDef ? (
                        <SpriteIcon atlasUrl={atlasUrl} col={eqDef.sprite[0]} row={eqDef.sprite[1]} size={24} itemId={eqDef.id} />
                      ) : (
                        <span className="text-[9px] text-white/30">Trống</span>
                      )}
                      <span className="text-[9px] text-slate-300 leading-none">{label}</span>
                      {eqRatio !== null && (
                        <div className="absolute bottom-0.5 left-1 right-1 h-[3px] rounded-full bg-black/80 overflow-hidden">
                          <div
                            className="h-full"
                            style={{ width: `${Math.round(eqRatio * 100)}%`, backgroundColor: getDurabilityColor(eqRatio) }}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                Kho đồ hiện có
              </h3>
              <button
                type="button"
                onClick={() => setSortedView((v) => !v)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
                  sortedView
                    ? 'bg-emerald-600/80 border-emerald-400 text-white'
                    : 'bg-[#1b2921] border-white/15 text-emerald-200 hover:bg-[#24372c]'
                }`}
              >
                {sortedView ? 'Đã sắp xếp' : 'Sắp xếp'}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">
              {ownedEntries.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">Túi đồ đang trống.</p>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {ownedEntries.map(({ id, count, def }) => {
                    const isEquip = isArmorItem(id) || isShieldItem(id);
                    const isEquipped =
                      hud.equipment.helmet === id ||
                      hud.equipment.chestplate === id ||
                      hud.equipment.leggings === id ||
                      hud.equipment.boots === id ||
                      hud.equipment.offhand === id;
                    return (
                      <button
                        key={String(id)}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/webcraft-item', String(id));
                        }}
                        onClick={() => (isEquip ? onEquip(id) : onAssignSlot(hud.activeSlot, id))}
                        className={`relative flex flex-col items-center gap-1 p-2 rounded-lg border cursor-pointer text-center ${
                          isEquipped
                            ? 'bg-[#1a2f38] border-sky-400'
                            : isEquip
                              ? 'bg-[#1a262c] hover:bg-[#22333b] border-sky-500/40'
                              : 'bg-[#1b2921] hover:bg-[#24372c] border-white/10 hover:border-lime-400/50'
                        }`}
                      >
                        {isEquipped && (
                          <span className="absolute top-0.5 right-1 text-[8px] font-bold text-sky-300">Mặc</span>
                        )}
                        <SpriteIcon atlasUrl={atlasUrl} col={def!.sprite[0]} row={def!.sprite[1]} size={30} itemId={def!.id} />
                        <span className="text-[11px] font-medium text-white truncate w-full">{def!.name}</span>
                        <span className="text-[10px] font-mono-num text-emerald-300">×{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Drag-and-Drop Hotbar Drop Strip */}
        <div className="border-t border-white/10 pt-2.5 flex flex-col items-center gap-1">
          <div className="text-[10px] text-slate-400">Thanh nhanh (kéo thả để hoán đổi hoặc gán đồ vào ô 1–9)</div>
          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            {hud.toolbarSlots.map((slotId, idx) => {
              const def = slotId !== null ? ITEM_MAP.get(slotId) : null;
              return (
                <div
                  key={idx}
                  draggable={slotId !== null}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/webcraft-slot', String(idx));
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fromSlot = e.dataTransfer.getData('text/webcraft-slot');
                    if (fromSlot !== '') {
                      const src = parseInt(fromSlot, 10);
                      if (!Number.isNaN(src) && src !== idx) onSwapSlots(src, idx);
                      return;
                    }
                    const itemKey = e.dataTransfer.getData('text/webcraft-item');
                    if (itemKey) {
                      const num = Number(itemKey);
                      const parsedId = (Number.isNaN(num) ? itemKey : num) as ItemId;
                      if (e.dataTransfer.getData('text/webcraft-creative') === '1') {
                        onGrantCreativeItem(parsedId, 64, idx);
                      } else {
                        onAssignSlot(idx, parsedId);
                      }
                    }
                  }}
                  className={`relative w-11 h-11 rounded-md border flex items-center justify-center ${
                    idx === hud.activeSlot
                      ? 'bg-[#2a3b31] border-lime-400'
                      : 'bg-[#0f1713] border-white/15'
                  }`}
                >
                  <span className="absolute top-0.5 left-1 text-[8px] font-mono-num text-white/45">
                    {idx + 1}
                  </span>
                  {def && (
                    <SpriteIcon atlasUrl={atlasUrl} col={def.sprite[0]} row={def.sprite[1]} size={24} itemId={def.id} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
