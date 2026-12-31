import React, { useRef, useState } from 'react';

interface MobileControlsProps {
  onMove: (dx: number, dy: number) => void;
  onLook: (dx: number, dy: number) => void;
  onJump: (held: boolean) => void;
  onMine: (held: boolean) => void;
  onUse: () => void;
}

const STICK_RADIUS = 38;

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onLook,
  onJump,
  onMine,
  onUse,
}) => {
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const stickTouchId = useRef<number | null>(null);
  const lookTouchRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const updateStick = (clientX: number, clientY: number) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > STICK_RADIUS) {
      dx = (dx / dist) * STICK_RADIUS;
      dy = (dy / dist) * STICK_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / STICK_RADIUS, dy / STICK_RADIUS);
  };

  const resetStick = () => {
    stickTouchId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Right-half touch camera look pad */}
      <div
        className="absolute right-0 top-16 bottom-28 w-1/2 pointer-events-auto touch-none"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          lookTouchRef.current = { id: t.identifier, x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          const t = Array.from(e.changedTouches).find((c) => c.identifier === cur.id);
          if (!t) return;
          onLook(t.clientX - cur.x, t.clientY - cur.y);
          lookTouchRef.current = { id: t.identifier, x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={() => {
          lookTouchRef.current = null;
        }}
        onTouchCancel={() => {
          lookTouchRef.current = null;
        }}
      />

      {/* Left virtual thumbstick */}
      <div
        ref={stickBaseRef}
        aria-label="Cần di chuyển cảm ứng"
        className="absolute left-4 bottom-28 w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-[#0e1511]/62 border-2 border-[#4d6655] flex items-center justify-center pointer-events-auto touch-none"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          stickTouchId.current = t.identifier;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const id = stickTouchId.current;
          if (id === null) return;
          const t = Array.from(e.changedTouches).find((c) => c.identifier === id);
          if (!t) return;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== 'mouse') return;
          resetStick();
        }}
      >
        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-400/80 border-2 border-white shadow-md transition-transform duration-75"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right-side action buttons: Mine, Use, Jump */}
      <div className="absolute right-4 bottom-28 flex flex-col items-end gap-2 pointer-events-auto touch-none">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Đào hoặc đánh"
            onTouchStart={(e) => {
              e.preventDefault();
              onMine(true);
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onMine(false);
            }}
            onTouchCancel={() => onMine(false)}
            onMouseDown={() => onMine(true)}
            onMouseUp={() => onMine(false)}
            onMouseLeave={() => onMine(false)}
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-amber-600/85 active:bg-amber-500 border-2 border-amber-200/70 text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            Đào
          </button>
          <button
            type="button"
            aria-label="Đặt hoặc dùng"
            onTouchStart={(e) => {
              e.preventDefault();
              onUse();
            }}
            onClick={() => onUse()}
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-sky-600/85 active:bg-sky-500 border-2 border-sky-200/70 text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            Dùng
          </button>
        </div>
        <button
          type="button"
          aria-label="Nhảy hoặc leo thang"
          onTouchStart={(e) => {
            e.preventDefault();
            onJump(true);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            onJump(false);
          }}
          onTouchCancel={() => onJump(false)}
          onMouseDown={() => onJump(true)}
          onMouseUp={() => onJump(false)}
          onMouseLeave={() => onJump(false)}
          className="w-28 h-11 sm:h-12 rounded-xl bg-emerald-600/85 active:bg-emerald-500 border-2 border-emerald-200/70 text-white text-xs font-bold shadow-lg cursor-pointer"
        >
          Nhảy / Leo
        </button>
      </div>
    </div>
  );
};
