import React, { useRef, useState } from 'react';

interface MobileControlsProps {
  onMove: (dx: number, dy: number) => void;
  onLook: (dx: number, dy: number) => void;
  onJump: (held: boolean) => void;
  onTouchMine: (held: boolean, clientX?: number, clientY?: number) => void;
  onTouchUse: (clientX: number, clientY: number) => void;
}

const STICK_RADIUS = 40;
const STICK_DEADZONE = 5;
const HOLD_TO_MINE_MS = 155;
const DRAG_CANCEL_PX = 15;

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onLook,
  onJump,
  onTouchMine,
  onTouchUse,
}) => {
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const stickTouchId = useRef<number | null>(null);
  const jumpTouchId = useRef<number | null>(null);
  const lookTouchRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    mining: boolean;
    holdTimer: number | null;
  } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [jumpHeld, setJumpHeld] = useState(false);
  const [mineIndicator, setMineIndicator] = useState<{ x: number; y: number } | null>(null);

  const vibrateLight = (ms = 10) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // Ignore if vibration is unsupported
    }
  };

  const updateStick = (clientX: number, clientY: number) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < STICK_DEADZONE) {
      setKnob({ x: dx, y: dy });
      onMove(0, 0);
      return;
    }
    if (dist > STICK_RADIUS) {
      dx = (dx / dist) * STICK_RADIUS;
      dy = (dy / dist) * STICK_RADIUS;
    }
    const clampedDist = Math.min(dist, STICK_RADIUS);
    const normMag = (clampedDist - STICK_DEADZONE) / (STICK_RADIUS - STICK_DEADZONE);
    setKnob({ x: dx, y: dy });
    onMove((dx / clampedDist) * normMag, (dy / clampedDist) * normMag);
  };

  const resetStick = () => {
    stickTouchId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const clearWorldTouch = (triggerTapUse: boolean) => {
    const cur = lookTouchRef.current;
    if (!cur) return;
    if (cur.holdTimer !== null) {
      window.clearTimeout(cur.holdTimer);
    }
    setMineIndicator(null);
    if (cur.mining) {
      onTouchMine(false);
    } else if (triggerTapUse && !cur.moved) {
      vibrateLight(8);
      onTouchUse(cur.lastX, cur.lastY);
    }
    lookTouchRef.current = null;
  };

  const startWorldTouch = (id: number, x: number, y: number) => {
    clearWorldTouch(false);
    const holdTimer = window.setTimeout(() => {
      const cur = lookTouchRef.current;
      if (cur && cur.id === id && !cur.moved) {
        cur.mining = true;
        setMineIndicator({ x: cur.lastX, y: cur.lastY });
        vibrateLight(14);
        onTouchMine(true, cur.lastX, cur.lastY);
      }
    }, HOLD_TO_MINE_MS);
    lookTouchRef.current = {
      id,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      moved: false,
      mining: false,
      holdTimer,
    };
  };

  const moveWorldTouch = (id: number, x: number, y: number) => {
    const cur = lookTouchRef.current;
    if (!cur || cur.id !== id) return;
    const dx = x - cur.lastX;
    const dy = y - cur.lastY;
    const totalMoved = Math.hypot(x - cur.startX, y - cur.startY);
    if (!cur.moved && !cur.mining && totalMoved > DRAG_CANCEL_PX) {
      cur.moved = true;
      if (cur.holdTimer !== null) {
        window.clearTimeout(cur.holdTimer);
        cur.holdTimer = null;
      }
    }
    cur.lastX = x;
    cur.lastY = y;
    if (cur.mining) {
      setMineIndicator({ x, y });
      onTouchMine(true, x, y);
      if (totalMoved > DRAG_CANCEL_PX * 1.4) {
        onLook(dx * 0.72, dy * 0.72);
      }
    } else if (cur.moved) {
      onLook(dx, dy);
    }
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Full-screen pure touch world pad: Tap = Place/Interact, Hold = Mine, Drag = Look */}
      <div
        aria-label="Vùng cảm ứng đào, đặt khối và xoay góc nhìn"
        className="absolute inset-0 top-12 bottom-20 pointer-events-auto touch-none"
        onTouchStart={(e) => {
          if (lookTouchRef.current) return;
          const t = e.changedTouches[0];
          if (!t) return;
          startWorldTouch(t.identifier, t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          const t = Array.from(e.changedTouches).find((c) => c.identifier === cur.id);
          if (!t) return;
          moveWorldTouch(t.identifier, t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          const ended = Array.from(e.changedTouches).some((c) => c.identifier === cur.id);
          if (ended) clearWorldTouch(true);
        }}
        onTouchCancel={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          const ended = Array.from(e.changedTouches).some((c) => c.identifier === cur.id);
          if (ended) clearWorldTouch(false);
        }}
      />

      {/* Touch hold-to-mine visual halo directly under finger */}
      {mineIndicator && (
        <div
          aria-hidden="true"
          className="fixed w-12 h-12 -ml-6 -mt-6 rounded-full border-2 border-amber-300/90 bg-amber-400/15 shadow-[0_0_16px_rgba(251,191,36,0.5)] pointer-events-none animate-pulse"
          style={{ left: mineIndicator.x, top: mineIndicator.y }}
        />
      )}

      {/* Smooth multi-touch left thumbstick with deadzone */}
      <div
        ref={stickBaseRef}
        aria-label="Cần di chuyển cảm ứng"
        className="absolute left-3 sm:left-5 bottom-24 sm:bottom-26 w-24 h-24 rounded-full bg-black/32 border-2 border-white/35 flex items-center justify-center pointer-events-auto touch-none"
        onTouchStart={(e) => {
          e.stopPropagation();
          if (stickTouchId.current !== null) return;
          const t = e.changedTouches[0];
          if (!t) return;
          stickTouchId.current = t.identifier;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          e.stopPropagation();
          const id = stickTouchId.current;
          if (id === null) return;
          const t = Array.from(e.changedTouches).find((c) => c.identifier === id);
          if (!t) return;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          const id = stickTouchId.current;
          if (id !== null && Array.from(e.changedTouches).some((c) => c.identifier === id)) {
            resetStick();
          }
        }}
        onTouchCancel={(e) => {
          e.stopPropagation();
          const id = stickTouchId.current;
          if (id !== null && Array.from(e.changedTouches).some((c) => c.identifier === id)) {
            resetStick();
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || (e.buttons & 1) === 0) return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== 'mouse') return;
          e.stopPropagation();
          resetStick();
        }}
      >
        <div
          className="w-10 h-10 rounded-full bg-white/60 border-2 border-white/90 shadow-md"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Ergonomic right-side Jump / Swim / Climb button with isolated touch tracking */}
      <button
        type="button"
        aria-label="Nhảy hoặc leo thang"
        onTouchStart={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const t = e.changedTouches[0];
          if (t) jumpTouchId.current = t.identifier;
          setJumpHeld(true);
          vibrateLight(8);
          onJump(true);
        }}
        onTouchEnd={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = jumpTouchId.current;
          if (id === null || Array.from(e.changedTouches).some((c) => c.identifier === id)) {
            jumpTouchId.current = null;
            setJumpHeld(false);
            onJump(false);
          }
        }}
        onTouchCancel={(e) => {
          e.stopPropagation();
          jumpTouchId.current = null;
          setJumpHeld(false);
          onJump(false);
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
          setJumpHeld(true);
          onJump(true);
        }}
        onMouseUp={(e) => {
          e.stopPropagation();
          setJumpHeld(false);
          onJump(false);
        }}
        onMouseLeave={() => {
          if (jumpHeld) {
            setJumpHeld(false);
            onJump(false);
          }
        }}
        className={`absolute right-4 sm:right-6 bottom-24 sm:bottom-26 w-22 h-22 rounded-full border-2 flex items-center justify-center pointer-events-auto touch-none cursor-pointer transition-transform ${
          jumpHeld
            ? 'bg-emerald-400/78 border-white scale-95 shadow-[0_0_24px_rgba(52,211,153,0.65)]'
            : 'bg-black/40 border-white/45 active:bg-emerald-400/65 shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
        }`}
      >
        <svg viewBox="0 0 24 24" className="w-10 h-10 text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.7)]" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
};
