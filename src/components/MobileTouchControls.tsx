import React, { useEffect, useRef, useState } from 'react';

export interface MobileQuickSkill {
  key: string;
  name: string;
  mpCost: number;
  enoughMp: boolean;
  cooldownRemaining: number;
  level: number;
  bonusActive?: boolean;
  onTrigger: () => void;
}

export interface MobileContextAction {
  label: string;
  accent?: 'emerald' | 'amber' | 'rose' | 'sky';
  onAction: () => void;
}

interface MobileTouchControlsProps {
  visible: boolean;
  dashActive: boolean;
  dodgeCooldown?: number;
  targetLocked?: boolean;
  unifiedMode?: boolean;
  skills?: MobileQuickSkill[];
  contextAction?: MobileContextAction | null;
  onNormalAttack?: () => void;
  onMoveInput: (moveX: number, moveY: number) => void;
  onToggleDash: () => void;
  onJump: () => void;
  onDodge?: () => void;
  onCycleTargetLock?: () => void;
  onResetCamera: () => void;
}

const DEADZONE = 0.12;

export const MobileTouchControls: React.FC<MobileTouchControlsProps> = ({
  visible,
  dashActive,
  dodgeCooldown = 0,
  targetLocked = false,
  unifiedMode = false,
  skills,
  contextAction,
  onNormalAttack,
  onMoveInput,
  onToggleDash,
  onJump,
  onDodge,
  onCycleTargetLock,
  onResetCamera,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const maxRadius = unifiedMode ? 32 : 38;

  const resetJoystick = () => {
    activePointerIdRef.current = null;
    setIsDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    onMoveInput(0, 0);
  };

  useEffect(() => {
    if (!visible) {
      resetJoystick();
    }
  }, [visible]);

  useEffect(() => {
    const handleBlur = () => resetJoystick();
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('blur', handleBlur);
      onMoveInput(0, 0);
    };
  }, [onMoveInput]);

  if (!visible) return null;

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const offsetX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const offsetY = dist > 0 ? Math.sin(angle) * clampedDist : 0;

    setKnobOffset({ x: offsetX, y: offsetY });

    const normMag = clampedDist / maxRadius;
    if (normMag < DEADZONE) {
      onMoveInput(0, 0);
    } else {
      const scaled = (normMag - DEADZONE) / (1 - DEADZONE);
      onMoveInput(
        (dist > 0 ? Math.cos(angle) : 0) * scaled,
        (dist > 0 ? Math.sin(angle) : 0) * scaled
      );
    }
  };

  const contextBtnClasses =
    contextAction?.accent === 'amber'
      ? 'bg-amber-400 text-slate-950 border-amber-100'
      : contextAction?.accent === 'rose'
      ? 'bg-rose-500 text-white border-rose-200'
      : contextAction?.accent === 'sky'
      ? 'bg-sky-400 text-slate-950 border-sky-100'
      : 'bg-emerald-400 text-slate-950 border-emerald-100';

  return (
    <div
      data-testid="mobile-touch-controls"
      className="w-full flex items-end justify-between px-1.5 sm:px-3 pb-1 pointer-events-none select-none gap-2"
    >
      {/* Left Thumb Zone: Virtual Analog Movement Pad + Sprint Toggle */}
      <div className="flex items-end gap-1.5 pointer-events-none">
        <div
          ref={padRef}
          role="application"
          aria-label="移動用バーチャルスティック"
          data-testid="mobile-virtual-joystick"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            activePointerIdRef.current = e.pointerId;
            setIsDragging(true);
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
            updateStickFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (activePointerIdRef.current !== e.pointerId) return;
            e.preventDefault();
            e.stopPropagation();
            updateStickFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (activePointerIdRef.current !== e.pointerId) return;
            e.stopPropagation();
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {}
            resetJoystick();
          }}
          onPointerCancel={(e) => {
            if (activePointerIdRef.current !== e.pointerId) return;
            resetJoystick();
          }}
          className={`pointer-events-auto touch-none relative rounded-full border-2 flex items-center justify-center shadow-xl transition-colors ${
            unifiedMode ? 'w-24 h-24' : 'w-28 h-28'
          } ${
            isDragging
              ? 'bg-slate-900/85 border-amber-400/90'
              : 'bg-slate-950/70 border-slate-400/55'
          }`}
        >
          <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[8px] text-slate-300/75 font-bold pointer-events-none">
            ▲
          </span>
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] text-slate-300/75 font-bold pointer-events-none">
            ▼
          </span>
          <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[8px] text-slate-300/75 font-bold pointer-events-none">
            ◀
          </span>
          <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-slate-300/75 font-bold pointer-events-none">
            ▶
          </span>

          <div
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
            className={`rounded-full border-2 shadow-lg flex items-center justify-center pointer-events-none transition-colors ${
              unifiedMode ? 'w-11 h-11' : 'w-12 h-12'
            } ${
              isDragging
                ? 'bg-amber-400 border-amber-100 text-slate-950'
                : 'bg-slate-800/95 border-slate-300/70 text-slate-100'
            }`}
          >
            <span className="text-[10px] font-extrabold tracking-tight">移動</span>
          </div>
        </div>

        {unifiedMode && (
          <div className="pointer-events-auto flex flex-col gap-1 touch-none">
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-dash-btn"
              aria-pressed={dashActive}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onToggleDash();
              }}
              className={`min-w-[44px] min-h-[40px] px-2 rounded-xl border text-[10px] font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap ${
                dashActive
                  ? 'bg-amber-400 border-amber-100 text-slate-950'
                  : 'bg-slate-950/85 border-slate-500/70 text-slate-200'
              }`}
            >
              💨{dashActive ? 'ON' : '走'}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-camera-reset-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onResetCamera();
              }}
              className="min-w-[44px] min-h-[40px] px-2 rounded-xl bg-slate-950/85 border border-slate-500/70 text-slate-100 text-[10px] font-bold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap"
            >
              📷視点
            </button>
          </div>
        )}
      </div>

      {/* Right Thumb Zone: Unified Mobile Combat Cluster OR Standard Action Pad */}
      {unifiedMode ? (
        <div
          data-testid="mobile-action-pad"
          className="pointer-events-auto flex flex-col items-end gap-1.5 touch-none max-w-[66vw]"
        >
          {/* Context-sensitive Interact CTA (NPC / Chest / Villager / Treasure / Arena) */}
          {contextAction && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-context-action-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                contextAction.onAction();
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border-2 text-xs font-extrabold shadow-xl cursor-pointer active:scale-95 whitespace-nowrap ${contextBtnClasses}`}
            >
              {contextAction.label}
            </button>
          )}

          {/* Compact 4-Skill Chips directly above thumb */}
          {skills && skills.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
              {skills.map((sk) => {
                const onCd = sk.cooldownRemaining > 0.05;
                return (
                  <button
                    key={sk.key}
                    type="button"
                    tabIndex={-1}
                    data-testid={`mobile-skill-btn-${sk.key}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.blur();
                      sk.onTrigger();
                    }}
                    className={`relative min-w-[52px] min-h-[44px] px-1.5 py-1 rounded-xl border flex flex-col items-center justify-center shadow-lg cursor-pointer active:scale-95 overflow-hidden whitespace-nowrap shrink-0 ${
                      onCd
                        ? 'bg-slate-950/90 border-slate-700 text-slate-400'
                        : sk.enoughMp
                        ? sk.bonusActive
                          ? 'bg-slate-900/95 border-cyan-400 text-white'
                          : 'bg-slate-900/92 border-amber-400/70 text-white'
                        : 'bg-slate-950/85 border-red-800/80 text-slate-400'
                    }`}
                  >
                    {onCd ? (
                      <span className="text-[11px] font-mono-num font-extrabold text-amber-300">
                        {sk.cooldownRemaining.toFixed(1)}s
                      </span>
                    ) : (
                      <>
                        <span className="text-[10px] font-extrabold leading-tight max-w-[58px] truncate">
                          {sk.name}
                        </span>
                        <span
                          className={`text-[9px] font-mono-num font-bold leading-none mt-0.5 ${
                            sk.enoughMp ? 'text-sky-300' : 'text-red-400'
                          }`}
                        >
                          MP{sk.mpCost}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary Action Row: Lock-On + Dodge + Jump + Big Attack Button */}
          <div className="flex items-end gap-1.5">
            {onCycleTargetLock && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-lockon-btn"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onCycleTargetLock();
                }}
                className={`min-w-[46px] min-h-[46px] px-2 rounded-xl border text-[11px] font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap ${
                  targetLocked
                    ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-100'
                }`}
              >
                🎯{targetLocked ? '中' : ''}
              </button>
            )}
            {onDodge && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dodge-btn"
                disabled={dodgeCooldown > 0}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onDodge();
                }}
                className={`min-w-[54px] min-h-[48px] px-2.5 rounded-2xl border-2 font-extrabold text-[11px] shadow-xl cursor-pointer active:scale-95 whitespace-nowrap font-mono-num ${
                  dodgeCooldown > 0
                    ? 'bg-slate-900/90 border-slate-600 text-slate-400'
                    : 'bg-cyan-500/95 border-cyan-200 text-slate-950'
                }`}
              >
                {dodgeCooldown > 0 ? `${dodgeCooldown.toFixed(1)}s` : '🌀回避'}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-jump-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onJump();
              }}
              className="min-w-[52px] min-h-[48px] px-2.5 rounded-2xl bg-sky-500/95 border-2 border-sky-200/80 text-slate-950 font-extrabold text-[11px] shadow-xl cursor-pointer active:scale-95 whitespace-nowrap"
            >
              🦘跳
            </button>
            {onNormalAttack && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-attack-btn"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onNormalAttack();
                }}
                className="min-w-[70px] min-h-[60px] px-3.5 rounded-2xl bg-emerald-400 border-2 border-emerald-100 text-slate-950 font-extrabold text-sm shadow-2xl cursor-pointer active:scale-95 whitespace-nowrap flex flex-col items-center justify-center"
              >
                <span className="leading-none">⚔️</span>
                <span className="text-[11px] font-black mt-0.5 leading-none">攻撃</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          data-testid="mobile-action-pad"
          className="pointer-events-auto flex flex-col items-end gap-2 touch-none"
        >
          <div className="flex items-center gap-1.5">
            {onCycleTargetLock && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-lockon-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleTargetLock();
                }}
                className={`min-w-[46px] min-h-[44px] px-2.5 py-1.5 rounded-xl border text-[11px] font-bold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap ${
                  targetLocked
                    ? 'bg-cyan-500/90 border-cyan-200 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-100'
                }`}
              >
                🎯 {targetLocked ? 'ロック中' : 'ロック'}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-camera-reset-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onResetCamera();
              }}
              className="min-w-[46px] min-h-[44px] px-2.5 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-800 active:scale-95 border border-slate-500/70 text-slate-100 text-[11px] font-bold shadow-lg cursor-pointer whitespace-nowrap"
            >
              📷 視点
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-dash-btn"
              aria-pressed={dashActive}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleDash();
              }}
              className={`min-w-[54px] min-h-[44px] px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap transition ${
                dashActive
                  ? 'bg-amber-500/90 border-amber-200 text-slate-950'
                  : 'bg-slate-950/85 border-slate-500/70 text-slate-200'
              }`}
            >
              💨 {dashActive ? '疾走ON' : '疾走'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onDodge && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dodge-btn"
                disabled={dodgeCooldown > 0}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onDodge();
                }}
                className={`min-w-[66px] min-h-[54px] px-3.5 py-2 rounded-2xl border-2 font-extrabold text-xs shadow-xl cursor-pointer active:scale-95 whitespace-nowrap font-mono-num ${
                  dodgeCooldown > 0
                    ? 'bg-slate-900/85 border-slate-600 text-slate-400'
                    : 'bg-emerald-500/90 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                }`}
              >
                {dodgeCooldown > 0 ? `回避 ${dodgeCooldown.toFixed(1)}s` : '🌀 回避'}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-jump-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onJump();
              }}
              className="min-w-[68px] min-h-[54px] px-4 py-2 rounded-2xl bg-sky-500/90 hover:bg-sky-400 active:scale-95 border-2 border-sky-200/80 text-slate-950 font-extrabold text-xs shadow-xl cursor-pointer whitespace-nowrap"
            >
              🦘 ジャンプ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
