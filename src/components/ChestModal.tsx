import React from 'react';
import { HUDState, ITEM_MAP, ItemId } from '../game/types';
import { SpriteIcon } from './SpriteIcon';

interface ChestModalProps {
  hud: HUDState;
  atlasUrl: string;
  onDeposit: (itemId: ItemId, count: number) => void;
  onWithdraw: (itemId: ItemId, count: number) => void;
  onDepositAll?: () => void;
  onWithdrawAll?: () => void;
  onClose: () => void;
}

function toEntries(bag: Record<string, number>) {
  return Object.entries(bag)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => {
      const numeric = Number(key);
      const id = (Number.isNaN(numeric) ? key : numeric) as ItemId;
      return { id, count, def: ITEM_MAP.get(id) };
    })
    .filter((e) => Boolean(e.def));
}

export const ChestModal: React.FC<ChestModalProps> = ({
  hud,
  atlasUrl,
  onDeposit,
  onWithdraw,
  onDepositAll,
  onWithdrawAll,
  onClose,
}) => {
  const chestItems = toEntries(hud.activeChest?.items ?? {});
  const invItems = toEntries(hud.inventory);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/58 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chest-title"
        className="w-full max-w-4xl rounded-xl bg-[#181410] border-2 border-amber-700/60 text-slate-100 shadow-[0_24px_60px_rgba(0,0,0,0.78)] p-4 sm:p-5 flex flex-col gap-3 max-h-[88vh]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 id="chest-title" className="font-display text-lg sm:text-xl font-bold text-amber-200">
              Rương Chứa Đồ
            </h2>
            <p className="text-xs text-amber-100/70 mt-0.5">
              Chuyển nhanh vật phẩm giữa Rương và Túi đồ · Đã tự động lưu vào máy
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {onDepositAll && (
              <button
                type="button"
                disabled={invItems.length === 0}
                onClick={onDepositAll}
                className="px-2.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-600 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                Cất hết vào rương
              </button>
            )}
            {onWithdrawAll && (
              <button
                type="button"
                disabled={chestItems.length === 0}
                onClick={onWithdrawAll}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                Lấy hết ra túi
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-[#2d231a] hover:bg-[#3d3024] border border-amber-500/35 text-xs font-semibold text-white cursor-pointer"
            >
              Đóng (E / Esc)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0 overflow-hidden">
          {/* Chest Contents */}
          <div className="flex flex-col gap-2 min-h-0 overflow-hidden rounded-lg bg-[#120e0b] border border-amber-600/30 p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">Trong rương</h3>
              <span className="text-xs font-mono-num text-amber-200/80">{chestItems.length} loại</span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">
              {chestItems.length === 0 ? (
                <p className="text-sm text-slate-400 py-10 text-center">Rương đang trống.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {chestItems.map(({ id, count, def }) => (
                    <div
                      key={String(id)}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#211a14] border border-white/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <SpriteIcon atlasUrl={atlasUrl} col={def!.sprite[0]} row={def!.sprite[1]} size={28} itemId={id} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{def!.name}</div>
                          <div className="text-[11px] font-mono-num text-amber-300">×{count}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onWithdraw(id, 1)}
                          className="px-2 py-1 rounded bg-[#2d4435] hover:bg-[#3a5944] text-[11px] font-bold text-emerald-100 cursor-pointer"
                        >
                          Lấy 1
                        </button>
                        {count > 1 && (
                          <button
                            type="button"
                            onClick={() => onWithdraw(id, count)}
                            className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Tất cả
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Player Inventory */}
          <div className="flex flex-col gap-2 min-h-0 overflow-hidden rounded-lg bg-[#0f1612] border border-emerald-600/30 p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">Túi đồ của bạn</h3>
              <span className="text-xs font-mono-num text-emerald-200/80">{invItems.length} loại</span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">
              {invItems.length === 0 ? (
                <p className="text-sm text-slate-400 py-10 text-center">Túi đồ đang trống.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {invItems.map(({ id, count, def }) => (
                    <div
                      key={String(id)}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#19261f] border border-white/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <SpriteIcon atlasUrl={atlasUrl} col={def!.sprite[0]} row={def!.sprite[1]} size={28} itemId={id} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{def!.name}</div>
                          <div className="text-[11px] font-mono-num text-emerald-300">×{count}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDeposit(id, 1)}
                          className="px-2 py-1 rounded bg-[#4a3723] hover:bg-[#5e472d] text-[11px] font-bold text-amber-100 cursor-pointer"
                        >
                          Cất 1
                        </button>
                        {count > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeposit(id, count)}
                            className="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Tất cả
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
