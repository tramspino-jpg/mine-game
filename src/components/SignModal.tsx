import React, { useState } from 'react';
import { sanitizeSignText } from '../game/progression';

interface SignModalProps {
  initialText: string;
  onSave: (text: string) => void;
  onClose: () => void;
}

export const SignModal: React.FC<SignModalProps> = ({ initialText, onSave, onClose }) => {
  const [text, setText] = useState(initialText);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(sanitizeSignText(text));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-modal-title"
        className="w-full max-w-md rounded-xl bg-[#141e18] border-2 border-[#3c5746] text-white shadow-[0_24px_60px_rgba(0,0,0,0.78)] p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <h2 id="sign-modal-title" className="font-display text-lg font-bold">
            Ghi Chữ Lên Biển Báo
          </h2>
          <span className="text-[11px] text-slate-400">Tối đa 2 dòng</span>
        </div>

        <div className="rounded-lg bg-[#9c6e3f] border-4 border-[#5c3c1e] p-3 shadow-inner">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            maxLength={61}
            autoFocus
            placeholder={'VD: Nhà gỗ của tôi\nChào mừng ghé thăm!'}
            className="w-full bg-transparent text-[#2d1c0d] placeholder:text-[#5c3c1e]/75 font-display font-bold text-center text-base leading-snug outline-none resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg bg-[#213027] hover:bg-[#2b3f33] text-xs font-semibold text-slate-200 cursor-pointer"
          >
            Hủy (Esc)
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#4d9e3d] hover:bg-[#5cb849] border-b-2 border-[#2c6621] text-xs font-bold text-white cursor-pointer"
          >
            Lưu Biển Báo
          </button>
        </div>
      </form>
    </div>
  );
};
