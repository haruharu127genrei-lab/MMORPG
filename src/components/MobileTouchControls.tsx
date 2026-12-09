import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Camera, Crosshair, Shield, Swords, Zap } from 'lucide-react';
import {
  DEFAULT_MOBILE_CONTROL_SETTINGS,
  MobileControlSettings,
} from '../game/controlSettings';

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
  settings?: MobileControlSettings;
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

export const MobileTouchControls: React.FC<MobileTouchControlsProps> = ({
  visible,
  dashActive,
  dodgeCooldown = 0,
  targetLocked = false,
  unifiedMode = false,
  settings = DEFAULT_MOBILE_CONTROL_SETTINGS,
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

  const joyScale = settings.joystickScale;
  const actionScale = settings.actionButtonScale;
  const skillScale = settings.skillButtonScale;
  const deadzone = settings.joystickDeadzone;
  const isLeftHanded = settings.handedness === 'left';

  const padSizePx = Math.round((unifiedMode ? 96 : 112) * joyScale);
  const knobSizePx = Math.round((unifiedMode ? 44 : 48) * joyScale);
  const maxRadius = Math.max(18, Math.round((unifiedMode ? 32 : 38) * joyScale));

  // Action button dynamic sizing
  const subBtnW = Math.round(44 * actionScale);
  const subBtnH = Math.round(40 * actionScale);
  const lockBtnSize = Math.round(46 * actionScale);
  const dodgeBtnW = Math.round((unifiedMode ? 54 : 66) * actionScale);
  const dodgeBtnH = Math.round((unifiedMode ? 48 : 54) * actionScale);
  const jumpBtnW = Math.round((unifiedMode ? 52 : 68) * actionScale);
  const jumpBtnH = Math.round((unifiedMode ? 48 : 54) * actionScale);
  const attackBtnW = Math.round(70 * actionScale);
  const attackBtnH = Math.round(60 * actionScale);
  const skillBtnW = Math.round(54 * skillScale);
  const skillBtnH = Math.round(44 * skillScale);

  const actionFontPx = Math.max(9, Math.round(11 * Math.min(1.25, Math.max(0.82, actionScale))));
  const skillFontPx = Math.max(9, Math.round(10 * Math.min(1.25, Math.max(0.82, skillScale))));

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
    if (normMag < deadzone) {
      onMoveInput(0, 0);
    } else {
      const scaled = (normMag - deadzone) / (1 - deadzone);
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
      style={{
        opacity: settings.opacity,
        paddingLeft: `calc(${settings.sideInsetPx}px + env(safe-area-inset-left, 0px))`,
        paddingRight: `calc(${settings.sideInsetPx}px + env(safe-area-inset-right, 0px))`,
        paddingBottom: `calc(${settings.bottomOffsetPx}px + env(safe-area-inset-bottom, 0px))`,
      }}
      className={`w-full flex items-end justify-between pointer-events-none select-none gap-2 ${
        isLeftHanded ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {/* Movement Thumb Zone: Virtual Analog Movement Pad + Sprint/Camera Sub-buttons */}
      <div
        className={`flex items-end gap-1.5 pointer-events-none ${
          isLeftHanded ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div
          ref={padRef}
          role="application"
          aria-label="移動用バーチャルスティック"
          data-testid="mobile-virtual-joystick"
          style={{
            width: `${padSizePx}px`,
            height: `${padSizePx}px`,
          }}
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
          className={`pointer-events-auto touch-none relative rounded-full border-2 flex items-center justify-center shadow-xl transition-colors shrink-0 ${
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
              width: `${knobSizePx}px`,
              height: `${knobSizePx}px`,
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
            className={`rounded-full border-2 shadow-lg flex items-center justify-center pointer-events-none transition-colors ${
              isDragging
                ? 'bg-amber-400 border-amber-100 text-slate-950'
                : 'bg-slate-800/95 border-slate-300/70 text-slate-100'
            }`}
          >
            <span
              style={{ fontSize: `${Math.max(9, Math.round(10 * Math.min(1.25, joyScale)))}px` }}
              className="font-extrabold tracking-tight"
            >
              移動
            </span>
          </div>
        </div>

        {unifiedMode && (settings.showDashButton || settings.showCameraResetButton) && (
          <div className="pointer-events-auto flex flex-col gap-1 touch-none">
            {settings.showDashButton && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dash-btn"
                aria-pressed={dashActive}
                style={{
                  minWidth: `${subBtnW}px`,
                  minHeight: `${subBtnH}px`,
                  fontSize: `${Math.max(9, actionFontPx - 1)}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onToggleDash();
                }}
                className={`px-2 rounded-xl border font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                  dashActive
                    ? 'bg-amber-400 border-amber-100 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{dashActive ? 'ON' : '走'}</span>
              </button>
            )}
            {settings.showCameraResetButton && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-camera-reset-btn"
                style={{
                  minWidth: `${subBtnW}px`,
                  minHeight: `${subBtnH}px`,
                  fontSize: `${Math.max(9, actionFontPx - 1)}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onResetCamera();
                }}
                className="px-2 rounded-xl bg-slate-950/85 border border-slate-500/70 text-slate-100 font-bold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap inline-flex items-center justify-center gap-1"
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>視点</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Action Thumb Zone: Unified Mobile Combat Cluster OR Standard Action Pad */}
      {unifiedMode ? (
        <div
          data-testid="mobile-action-pad"
          className={`pointer-events-auto flex flex-col gap-1.5 touch-none max-w-[68vw] ${
            isLeftHanded ? 'items-start' : 'items-end'
          }`}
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
          {settings.showSkillButtons && skills && skills.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
              {skills.map((sk) => {
                const onCd = sk.cooldownRemaining > 0.05;
                return (
                  <button
                    key={sk.key}
                    type="button"
                    tabIndex={-1}
                    data-testid={`mobile-skill-btn-${sk.key}`}
                    style={{
                      minWidth: `${skillBtnW}px`,
                      minHeight: `${skillBtnH}px`,
                    }}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.blur();
                      sk.onTrigger();
                    }}
                    className={`relative px-1.5 py-1 rounded-xl border flex flex-col items-center justify-center shadow-lg cursor-pointer active:scale-95 overflow-hidden whitespace-nowrap shrink-0 ${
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
                      <span
                        style={{ fontSize: `${skillFontPx + 1}px` }}
                        className="font-mono-num font-extrabold text-amber-300"
                      >
                        {sk.cooldownRemaining.toFixed(1)}s
                      </span>
                    ) : (
                      <>
                        <span
                          style={{
                            fontSize: `${skillFontPx}px`,
                            maxWidth: `${Math.round(58 * skillScale)}px`,
                          }}
                          className="font-extrabold leading-tight truncate"
                        >
                          {sk.name}
                        </span>
                        <span
                          style={{ fontSize: `${Math.max(8, skillFontPx - 1)}px` }}
                          className={`font-mono-num font-bold leading-none mt-0.5 ${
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
          <div
            className={`flex items-end gap-1.5 ${
              isLeftHanded ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {settings.showLockOnButton && onCycleTargetLock && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-lockon-btn"
                style={{
                  minWidth: `${lockBtnSize}px`,
                  minHeight: `${lockBtnSize}px`,
                  fontSize: `${actionFontPx}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onCycleTargetLock();
                }}
                className={`px-2 rounded-xl border font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                  targetLocked
                    ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-100'
                }`}
              >
                <Crosshair className="w-4 h-4 shrink-0" />
                {targetLocked ? <span>中</span> : null}
              </button>
            )}
            {onDodge && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dodge-btn"
                disabled={dodgeCooldown > 0}
                style={{
                  minWidth: `${dodgeBtnW}px`,
                  minHeight: `${dodgeBtnH}px`,
                  fontSize: `${actionFontPx}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onDodge();
                }}
                className={`px-2.5 rounded-2xl border-2 font-extrabold shadow-xl cursor-pointer active:scale-95 whitespace-nowrap font-mono-num inline-flex items-center justify-center gap-1 ${
                  dodgeCooldown > 0
                    ? 'bg-slate-900/90 border-slate-600 text-slate-400'
                    : 'bg-cyan-500/95 border-cyan-200 text-slate-950'
                }`}
              >
                {dodgeCooldown > 0 ? (
                  `${dodgeCooldown.toFixed(1)}s`
                ) : (
                  <>
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    <span>回避</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-jump-btn"
              style={{
                minWidth: `${jumpBtnW}px`,
                minHeight: `${jumpBtnH}px`,
                fontSize: `${actionFontPx}px`,
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onJump();
              }}
              className="px-2.5 rounded-2xl bg-sky-500/95 border-2 border-sky-200/80 text-slate-950 font-extrabold shadow-xl cursor-pointer active:scale-95 whitespace-nowrap inline-flex items-center justify-center gap-1"
            >
              <ArrowUp className="w-3.5 h-3.5 shrink-0" />
              <span>跳</span>
            </button>
            {onNormalAttack && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-attack-btn"
                style={{
                  minWidth: `${attackBtnW}px`,
                  minHeight: `${attackBtnH}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onNormalAttack();
                }}
                className="px-3.5 rounded-2xl bg-emerald-400 border-2 border-emerald-100 text-slate-950 font-extrabold text-sm shadow-2xl cursor-pointer active:scale-95 whitespace-nowrap flex flex-col items-center justify-center"
              >
                <Swords className="w-4 h-4 shrink-0" />
                <span
                  style={{ fontSize: `${actionFontPx}px` }}
                  className="font-black mt-0.5 leading-none"
                >
                  攻撃
                </span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          data-testid="mobile-action-pad"
          className={`pointer-events-auto flex flex-col gap-2 touch-none ${
            isLeftHanded ? 'items-start' : 'items-end'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {settings.showLockOnButton && onCycleTargetLock && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-lockon-btn"
                style={{
                  minWidth: `${lockBtnSize}px`,
                  minHeight: `${Math.round(44 * actionScale)}px`,
                  fontSize: `${actionFontPx}px`,
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleTargetLock();
                }}
                className={`px-2.5 py-1.5 rounded-xl border font-bold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                  targetLocked
                    ? 'bg-cyan-500/90 border-cyan-200 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-100'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5 shrink-0" />
                <span>{targetLocked ? 'ロック中' : 'ロック'}</span>
              </button>
            )}
            {settings.showCameraResetButton && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-camera-reset-btn"
                style={{
                  minWidth: `${lockBtnSize}px`,
                  minHeight: `${Math.round(44 * actionScale)}px`,
                  fontSize: `${actionFontPx}px`,
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onResetCamera();
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950/85 hover:bg-slate-800 active:scale-95 border border-slate-500/70 text-slate-100 font-bold shadow-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1"
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>視点</span>
              </button>
            )}
            {settings.showDashButton && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dash-btn"
                aria-pressed={dashActive}
                style={{
                  minWidth: `${Math.round(54 * actionScale)}px`,
                  minHeight: `${Math.round(44 * actionScale)}px`,
                  fontSize: `${actionFontPx}px`,
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleDash();
                }}
                className={`px-2.5 py-1.5 rounded-xl border font-extrabold shadow-lg cursor-pointer active:scale-95 whitespace-nowrap transition inline-flex items-center justify-center gap-1 ${
                  dashActive
                    ? 'bg-amber-500/90 border-amber-200 text-slate-950'
                    : 'bg-slate-950/85 border-slate-500/70 text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{dashActive ? '疾走ON' : '疾走'}</span>
              </button>
            )}
          </div>

          <div
            className={`flex items-center gap-2 ${
              isLeftHanded ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {onDodge && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="mobile-dodge-btn"
                disabled={dodgeCooldown > 0}
                style={{
                  minWidth: `${dodgeBtnW}px`,
                  minHeight: `${dodgeBtnH}px`,
                  fontSize: `${actionFontPx + 1}px`,
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onDodge();
                }}
                className={`px-3.5 py-2 rounded-2xl border-2 font-extrabold shadow-xl cursor-pointer active:scale-95 whitespace-nowrap font-mono-num inline-flex items-center justify-center gap-1 ${
                  dodgeCooldown > 0
                    ? 'bg-slate-900/85 border-slate-600 text-slate-400'
                    : 'bg-emerald-500/90 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                }`}
              >
                {dodgeCooldown > 0 ? (
                  `回避 ${dodgeCooldown.toFixed(1)}s`
                ) : (
                  <>
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>回避</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              data-testid="mobile-jump-btn"
              style={{
                minWidth: `${jumpBtnW}px`,
                minHeight: `${jumpBtnH}px`,
                fontSize: `${actionFontPx + 1}px`,
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
                onJump();
              }}
              className="px-4 py-2 rounded-2xl bg-sky-500/90 hover:bg-sky-400 active:scale-95 border-2 border-sky-200/80 text-slate-950 font-extrabold shadow-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1"
            >
              <ArrowUp className="w-4 h-4 shrink-0" />
              <span>ジャンプ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
