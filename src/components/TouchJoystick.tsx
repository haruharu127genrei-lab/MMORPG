import React, { useRef, useState } from 'react';

interface TouchJoystickProps {
  onMove: (x: number, y: number) => void;
  onJump: () => void;
}

export const TouchJoystick: React.FC<TouchJoystickProps> = ({ onMove, onJump }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxRadius = 34;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxRadius, dy / maxRadius);
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="lg:hidden fixed bottom-28 left-4 z-20 flex items-end gap-3 pointer-events-auto select-none">
      <div
        ref={padRef}
        data-testid="touch-joystick"
        onPointerDown={(e) => {
          e.stopPropagation();
          activePointerRef.current = e.pointerId;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {}
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerRef.current !== e.pointerId) return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerRef.current !== e.pointerId) return;
          e.stopPropagation();
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {}
          resetStick();
        }}
        onPointerCancel={resetStick}
        className="relative w-24 h-24 rounded-full bg-slate-950/70 border-2 border-sky-400/50 shadow-xl flex items-center justify-center touch-none"
        aria-label="移動スティック"
      >
        <div
          className="w-10 h-10 rounded-full bg-sky-400/85 border-2 border-white/80 shadow-md transition-transform duration-75"
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      <button
        type="button"
        tabIndex={-1}
        data-testid="touch-jump-btn"
        onPointerDown={(e) => {
          e.stopPropagation();
          onJump();
        }}
        className="w-14 h-14 rounded-full bg-amber-500/85 active:scale-95 text-slate-950 font-extrabold text-xs border-2 border-amber-200/80 shadow-xl flex items-center justify-center touch-none cursor-pointer"
      >
        JUMP
      </button>
    </div>
  );
};
