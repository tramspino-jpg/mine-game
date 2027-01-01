import React from 'react';
import { canExecuteTrade, getItemCount } from '../game/crafting';
import { VILLAGER_PROFESSION_DEFS } from '../game/decorExpansion';
import { HUDState, ITEM_MAP } from '../game/types';
import { SpriteIcon } from './SpriteIcon';

interface TradeModalProps {
  hud: HUDState;
  atlasUrl: string;
  onTrade: (tradeId: string, repeat?: number) => void;
  onClose: () => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({ hud, atlasUrl, onTrade, onClose }) => {
  const profKey = hud.activeVillagerProfession ?? 'farmer';
  const prof = VILLAGER_PROFESSION_DEFS[profKey];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trade-title"
        className="w-full max-w-xl rounded-xl bg-[#141e18] border-2 border-[#364d3e] text-slate-100 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="trade-title" className="font-display text-xl font-bold text-white">
                Dân Làng · {prof.name}
              </h2>
              <span
                className="w-3 h-3 rounded-sm border border-white/30 inline-block"
                style={{ backgroundColor: `#${prof.robeHex.toString(16).padStart(6, '0')}` }}
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-slate-300/80 mt-0.5">{prof.roleDesc}</p>
            <p className="text-xs text-emerald-200/85 mt-1">
              Ngọc Lục Bảo hiện có:{' '}
              <span className="font-mono-num font-bold text-emerald-300">
                {getItemCount(hud.inventory, 'emerald')}
              </span>
              <span className="text-slate-400 ml-2">· +2 XP mỗi lần giao dịch</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#233429] hover:bg-[#2d4435] text-sm font-semibold text-white cursor-pointer"
          >
            Đóng
          </button>
        </div>

        <div className="flex flex-col gap-2 max-h-[62vh] overflow-y-auto pr-1">
          {prof.trades.map((offer) => {
            const costDef = ITEM_MAP.get(offer.costId);
            const rewardDef = ITEM_MAP.get(offer.rewardId);
            if (!costDef || !rewardDef) return null;
            const can = canExecuteTrade(hud.inventory, offer);
            const have = getItemCount(hud.inventory, offer.costId);
            const can5 = have >= offer.costCount * 5;

            return (
              <div
                key={offer.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#1b2921] border border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <SpriteIcon atlasUrl={atlasUrl} col={costDef.sprite[0]} row={costDef.sprite[1]} size={30} itemId={costDef.id} />
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {costDef.name} <span className="font-mono-num text-slate-300">({have}/{offer.costCount})</span>
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold shrink-0" aria-hidden="true">→</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <SpriteIcon atlasUrl={atlasUrl} col={rewardDef.sprite[0]} row={rewardDef.sprite[1]} size={30} itemId={rewardDef.id} />
                    <span className="text-xs font-semibold text-white truncate">
                      {rewardDef.name} <span className="font-mono-num text-lime-300">×{offer.rewardCount}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {can5 && (
                    <button
                      type="button"
                      onClick={() => onTrade(offer.id, 5)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                    >
                      ×5
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!can}
                    onClick={() => onTrade(offer.id, 1)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      can ? 'bg-[#4d9e3d] hover:bg-[#5cb849] text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Đổi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
