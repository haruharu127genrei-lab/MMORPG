import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  ControlPreferences,
  DEFAULT_CONTROL_PREFERENCES,
  DEFAULT_PC_KEY_BINDINGS,
  MOBILE_CONTROL_PRESETS,
  PC_CONTROL_PRESETS,
  PC_KEY_ACTION_META,
  PcKeyAction,
  applyMobilePreset,
  applyPcPreset,
  formatKeyCodeLabel,
  rebindPcKey,
} from '../game/controlSettings';

interface ControlSettingsModalProps {
  open: boolean;
  initialTab?: 'mobile' | 'pc';
  preferences: ControlPreferences;
  onChange: (next: ControlPreferences) => void;
  onClose: () => void;
  onBackToMenu?: () => void;
}

interface SliderRowProps {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
  testId?: string;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  valueText,
  value,
  min,
  max,
  step,
  onChange,
  testId,
}) => {
  const decrement = () => {
    const next = Math.max(min, Number((value - step).toFixed(2)));
    onChange(next);
  };
  const increment = () => {
    const next = Math.min(max, Number((value + step).toFixed(2)));
    onChange(next);
  };
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 sm:p-3">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-xs font-bold text-slate-200">{label}</span>
        <span className="text-xs font-mono font-extrabold text-amber-300 tabular-nums">
          {valueText}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={decrement}
          aria-label={`${label}を下げる`}
          className="min-w-[36px] min-h-[36px] rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-sm cursor-pointer shrink-0"
        >
          −
        </button>
        <input
          type="range"
          data-testid={testId}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-amber-400 h-2 cursor-pointer"
        />
        <button
          type="button"
          onClick={increment}
          aria-label={`${label}を上げる`}
          className="min-w-[36px] min-h-[36px] rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-extrabold text-sm cursor-pointer shrink-0"
        >
          ＋
        </button>
      </div>
    </div>
  );
};

export const ControlSettingsModal: React.FC<ControlSettingsModalProps> = ({
  open,
  initialTab = 'mobile',
  preferences,
  onChange,
  onClose,
  onBackToMenu,
}) => {
  const [activeTab, setActiveTab] = useState<'mobile' | 'pc'>(initialTab);
  const [listeningAction, setListeningAction] = useState<PcKeyAction | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setListeningAction(null);
      setStatusNotice('');
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || !listeningAction) return;
    const handleCaptureKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setListeningAction(null);
        setStatusNotice('キー変更をキャンセルしました');
        return;
      }
      const res = rebindPcKey(preferences.pc.keyBindings, listeningAction, e.code);
      if (res.rejected) {
        setStatusNotice('このキーは割り当てできません（別のキーを押してください）');
        return;
      }
      onChange({
        ...preferences,
        pc: {
          ...preferences.pc,
          keyBindings: res.bindings,
        },
      });
      const actionMeta = PC_KEY_ACTION_META.find((m) => m.action === listeningAction);
      if (res.swappedWith) {
        const swappedMeta = PC_KEY_ACTION_META.find((m) => m.action === res.swappedWith);
        setStatusNotice(
          `「${actionMeta?.label ?? listeningAction}」を [${formatKeyCodeLabel(e.code)}] に変更（「${swappedMeta?.label ?? res.swappedWith}」と入れ替え）`
        );
      } else {
        setStatusNotice(
          `「${actionMeta?.label ?? listeningAction}」を [${formatKeyCodeLabel(e.code)}] に変更しました`
        );
      }
      setListeningAction(null);
    };
    window.addEventListener('keydown', handleCaptureKey, { capture: true });
    return () => window.removeEventListener('keydown', handleCaptureKey, { capture: true });
  }, [open, listeningAction, preferences, onChange]);

  if (!open) return null;

  const mobile = preferences.mobile;
  const pc = preferences.pc;

  const updateMobile = (patch: Partial<ControlPreferences['mobile']>) => {
    onChange({
      ...preferences,
      mobile: {
        ...mobile,
        ...patch,
      },
    });
  };

  const updatePc = (patch: Partial<ControlPreferences['pc']>) => {
    onChange({
      ...preferences,
      pc: {
        ...pc,
        ...patch,
      },
    });
  };

  // Preview pixel metrics (0.58x miniature scale so full layout fits cleanly inside modal)
  const previewRatio = 0.56;
  const pvJoyPx = Math.round(96 * mobile.joystickScale * previewRatio);
  const pvKnobPx = Math.round(42 * mobile.joystickScale * previewRatio);
  const pvAtkW = Math.round(72 * mobile.actionButtonScale * previewRatio);
  const pvAtkH = Math.round(60 * mobile.actionButtonScale * previewRatio);
  const pvActW = Math.round(52 * mobile.actionButtonScale * previewRatio);
  const pvActH = Math.round(48 * mobile.actionButtonScale * previewRatio);
  const pvSkillW = Math.round(52 * mobile.skillButtonScale * previewRatio);
  const pvSkillH = Math.round(42 * mobile.skillButtonScale * previewRatio);

  return (
    <div
      data-testid="control-settings-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-2 sm:p-4 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="操作・初期設定カスタマイズ"
    >
      <div className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 bg-slate-900/95 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
              操作・初期設定カスタマイズ
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              スマホのボタンサイズ・配置・透明度や、PCのキー配置・カメラ感度を自由に設定（自動保存）
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                onClick={() => {
                  setListeningAction(null);
                  onBackToMenu();
                }}
                className="min-h-[40px] px-3 rounded-lg border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              data-testid="close-control-settings-btn"
              onClick={() => {
                setListeningAction(null);
                onClose();
              }}
              className="min-w-[40px] min-h-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer shrink-0"
              aria-label="設定を閉じる"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Platform Switch Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5 bg-slate-950 shrink-0">
          <button
            type="button"
            data-testid="control-tab-mobile"
            onClick={() => {
              setListeningAction(null);
              setActiveTab('mobile');
            }}
            className={`flex-1 min-h-[44px] rounded-xl border text-xs sm:text-sm font-extrabold transition cursor-pointer whitespace-nowrap px-3 ${
              activeTab === 'mobile'
                ? 'bg-sky-600 border-sky-300 text-white shadow-md'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            スマホ操作・サイズ調整
          </button>
          <button
            type="button"
            data-testid="control-tab-pc"
            onClick={() => {
              setListeningAction(null);
              setActiveTab('pc');
            }}
            className={`flex-1 min-h-[44px] rounded-xl border text-xs sm:text-sm font-extrabold transition cursor-pointer whitespace-nowrap px-3 ${
              activeTab === 'pc'
                ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-md'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            PC操作・キー設定
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {/* Common Startup Defaults */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div className="text-xs font-extrabold text-amber-300 mb-2">
              起動時の初期レイアウト・画質プリセット
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                  初期UIモード
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'auto', label: '自動判定' },
                      { id: 'mobile', label: 'スマホUI' },
                      { id: 'desktop', label: 'PC標準UI' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...preferences,
                          defaultHudMode: opt.id,
                        })
                      }
                      className={`min-h-[38px] rounded-lg border text-[11px] font-bold cursor-pointer transition whitespace-nowrap ${
                        preferences.defaultHudMode === opt.id
                          ? 'bg-sky-600 border-sky-300 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                  初期描画品質
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'auto', label: '自動' },
                      { id: 'lite', label: '軽量' },
                      { id: 'balanced', label: '標準' },
                      { id: 'high', label: '高画質' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...preferences,
                          defaultGraphicsQuality: opt.id,
                        })
                      }
                      className={`min-h-[38px] rounded-lg border text-[11px] font-bold cursor-pointer transition whitespace-nowrap ${
                        preferences.defaultGraphicsQuality === opt.id
                          ? 'bg-amber-500 border-amber-200 text-slate-950'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {activeTab === 'mobile' && (
            <>
              {/* Mobile Quick Presets */}
              <section className="space-y-2">
                <div className="text-xs font-extrabold text-sky-300">
                  スマホ向けクイックプリセット
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MOBILE_CONTROL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`mobile-preset-${preset.id}`}
                      onClick={() => {
                        onChange(applyMobilePreset(preferences, preset.id));
                        setStatusNotice(`スマホ設定に「${preset.label}」を適用しました`);
                      }}
                      className="min-h-[54px] rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 hover:border-sky-400 p-2 text-left transition cursor-pointer"
                    >
                      <div className="text-xs font-extrabold text-white whitespace-nowrap truncate">
                        {preset.label}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        {preset.description}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Live Touch Layout Preview */}
              <section className="rounded-xl border border-sky-500/40 bg-slate-900/95 p-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-extrabold text-sky-200">
                    リアルタイム配置・サイズプレビュー
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {mobile.handedness === 'left' ? '左手攻撃 (反転)' : '右手攻撃 (標準)'} · 透明度{' '}
                    {Math.round(mobile.opacity * 100)}%
                  </span>
                </div>
                <div
                  className="relative w-full h-36 sm:h-40 rounded-lg border border-slate-700 overflow-hidden select-none"
                  style={{
                    background:
                      'linear-gradient(180deg, #16243d 0%, #1d354f 52%, #0c3d29 52%, #092c1e 100%)',
                  }}
                >
                  <div
                    className={`absolute inset-x-0 flex items-end justify-between transition-all ${
                      mobile.handedness === 'left' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                    style={{
                      bottom: `${Math.round(mobile.bottomOffsetPx * 0.45)}px`,
                      paddingLeft: `${Math.round(mobile.sideInsetPx * 0.55) + 6}px`,
                      paddingRight: `${Math.round(mobile.sideInsetPx * 0.55) + 6}px`,
                      opacity: mobile.opacity,
                    }}
                  >
                    {/* Left cluster: Joystick + Dash/Cam */}
                    <div
                      className={`flex items-end gap-1.5 ${
                        mobile.handedness === 'left' ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className="rounded-full border border-slate-400/70 bg-slate-950/85 flex items-center justify-center shrink-0"
                        style={{ width: `${pvJoyPx}px`, height: `${pvJoyPx}px` }}
                      >
                        <div
                          className="rounded-full border border-sky-300/80 bg-slate-800/95 flex items-center justify-center text-[8px] font-bold text-slate-200"
                          style={{ width: `${pvKnobPx}px`, height: `${pvKnobPx}px` }}
                        >
                          移動
                        </div>
                      </div>
                      {(mobile.showDashButton || mobile.showCameraResetButton) && (
                        <div className="flex flex-col gap-1">
                          {mobile.showDashButton && (
                            <div
                              className="rounded-lg border border-slate-500 bg-slate-900/90 flex items-center justify-center text-[8px] font-bold text-slate-200"
                              style={{
                                width: `${Math.max(22, Math.round(pvActW * 0.85))}px`,
                                height: `${Math.max(20, Math.round(pvActH * 0.72))}px`,
                              }}
                            >
                              走
                            </div>
                          )}
                          {mobile.showCameraResetButton && (
                            <div
                              className="rounded-lg border border-slate-500 bg-slate-900/90 flex items-center justify-center text-[8px] font-bold text-slate-200"
                              style={{
                                width: `${Math.max(22, Math.round(pvActW * 0.85))}px`,
                                height: `${Math.max(20, Math.round(pvActH * 0.72))}px`,
                              }}
                            >
                              視点
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right cluster: Skills + Actions */}
                    <div
                      className={`flex flex-col gap-1 ${
                        mobile.handedness === 'left' ? 'items-start' : 'items-end'
                      }`}
                    >
                      {mobile.showSkillButtons && (
                        <div className="flex items-center gap-1">
                          {['S1', 'S2', 'S3', 'S4'].map((lbl) => (
                            <div
                              key={lbl}
                              className="rounded-lg border border-sky-400/80 bg-slate-950/90 flex items-center justify-center text-[8px] font-bold text-sky-200"
                              style={{ width: `${pvSkillW}px`, height: `${pvSkillH}px` }}
                            >
                              {lbl}
                            </div>
                          ))}
                        </div>
                      )}
                      <div
                        className={`flex items-end gap-1 ${
                          mobile.handedness === 'left' ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        {mobile.showLockOnButton && (
                          <div
                            className="rounded-lg border border-slate-500 bg-slate-900/90 flex items-center justify-center text-[8px] font-bold text-rose-300"
                            style={{
                              width: `${Math.max(22, Math.round(pvActW * 0.78))}px`,
                              height: `${pvActH}px`,
                            }}
                          >
                            狙
                          </div>
                        )}
                        <div
                          className="rounded-lg border border-cyan-300 bg-cyan-600/90 flex items-center justify-center text-[8px] font-bold text-white"
                          style={{ width: `${pvActW}px`, height: `${pvActH}px` }}
                        >
                          回避
                        </div>
                        <div
                          className="rounded-lg border border-sky-300 bg-sky-600/90 flex items-center justify-center text-[8px] font-bold text-white"
                          style={{ width: `${pvActW}px`, height: `${pvActH}px` }}
                        >
                          跳
                        </div>
                        <div
                          className="rounded-xl border-2 border-emerald-200 bg-emerald-500/95 flex items-center justify-center text-[9px] font-extrabold text-slate-950"
                          style={{ width: `${pvAtkW}px`, height: `${pvAtkH}px` }}
                        >
                          攻撃
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Mobile Size & Position Sliders */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SliderRow
                  label="移動スティックの大きさ"
                  valueText={`${Math.round(mobile.joystickScale * 100)}%`}
                  value={mobile.joystickScale}
                  min={0.7}
                  max={1.5}
                  step={0.05}
                  testId="slider-mobile-joystick-scale"
                  onChange={(v) => updateMobile({ joystickScale: v })}
                />
                <SliderRow
                  label="攻撃・回避・跳ボタンの大きさ"
                  valueText={`${Math.round(mobile.actionButtonScale * 100)}%`}
                  value={mobile.actionButtonScale}
                  min={0.7}
                  max={1.5}
                  step={0.05}
                  testId="slider-mobile-action-scale"
                  onChange={(v) => updateMobile({ actionButtonScale: v })}
                />
                <SliderRow
                  label="スキルボタンの大きさ"
                  valueText={`${Math.round(mobile.skillButtonScale * 100)}%`}
                  value={mobile.skillButtonScale}
                  min={0.7}
                  max={1.45}
                  step={0.05}
                  testId="slider-mobile-skill-scale"
                  onChange={(v) => updateMobile({ skillButtonScale: v })}
                />
                <SliderRow
                  label="操作パッドの透明度"
                  valueText={`${Math.round(mobile.opacity * 100)}%`}
                  value={mobile.opacity}
                  min={0.45}
                  max={1.0}
                  step={0.05}
                  testId="slider-mobile-opacity"
                  onChange={(v) => updateMobile({ opacity: v })}
                />
                <SliderRow
                  label="下端からの持ち上げ余白"
                  valueText={`${mobile.bottomOffsetPx}px`}
                  value={mobile.bottomOffsetPx}
                  min={0}
                  max={64}
                  step={4}
                  testId="slider-mobile-bottom-offset"
                  onChange={(v) => updateMobile({ bottomOffsetPx: Math.round(v) })}
                />
                <SliderRow
                  label="左右端からの内側余白"
                  valueText={`${mobile.sideInsetPx}px`}
                  value={mobile.sideInsetPx}
                  min={0}
                  max={40}
                  step={2}
                  testId="slider-mobile-side-inset"
                  onChange={(v) => updateMobile({ sideInsetPx: Math.round(v) })}
                />
                <SliderRow
                  label="タッチ視点ドラッグ感度"
                  valueText={`${mobile.touchCameraSensitivity.toFixed(2)}x`}
                  value={mobile.touchCameraSensitivity}
                  min={0.4}
                  max={2.2}
                  step={0.1}
                  testId="slider-mobile-camera-sens"
                  onChange={(v) => updateMobile({ touchCameraSensitivity: v })}
                />
                <SliderRow
                  label="スティックの遊び (デッドゾーン)"
                  valueText={`${Math.round(mobile.joystickDeadzone * 100)}%`}
                  value={mobile.joystickDeadzone}
                  min={0.05}
                  max={0.3}
                  step={0.01}
                  testId="slider-mobile-deadzone"
                  onChange={(v) => updateMobile({ joystickDeadzone: v })}
                />
              </section>

              {/* Mobile Handedness & Button Visibility Toggles */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 space-y-3">
                <div>
                  <div className="text-xs font-extrabold text-slate-200 mb-1.5">
                    利き手レイアウト
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updateMobile({ handedness: 'right' })}
                      className={`min-h-[42px] rounded-lg border text-xs font-bold cursor-pointer transition ${
                        mobile.handedness === 'right'
                          ? 'bg-sky-600 border-sky-300 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      右手攻撃（左スティック・右ボタン）
                    </button>
                    <button
                      type="button"
                      onClick={() => updateMobile({ handedness: 'left' })}
                      className={`min-h-[42px] rounded-lg border text-xs font-bold cursor-pointer transition ${
                        mobile.handedness === 'left'
                          ? 'bg-sky-600 border-sky-300 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      左手攻撃（右スティック・左ボタン）
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold text-slate-200 mb-1.5">
                    スマホ挙動・表示ボタンの個別ON/OFF
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      {
                        label: 'タッチY軸反転',
                        active: mobile.invertTouchY,
                        onToggle: () => updateMobile({ invertTouchY: !mobile.invertTouchY }),
                      },
                      {
                        label: '初期ダッシュON',
                        active: mobile.defaultDashOn,
                        onToggle: () => updateMobile({ defaultDashOn: !mobile.defaultDashOn }),
                      },
                      {
                        label: 'パッド自動表示',
                        active: mobile.autoEnableTouchPad,
                        onToggle: () =>
                          updateMobile({ autoEnableTouchPad: !mobile.autoEnableTouchPad }),
                      },
                      {
                        label: 'スキル4ボタン表示',
                        active: mobile.showSkillButtons,
                        onToggle: () =>
                          updateMobile({ showSkillButtons: !mobile.showSkillButtons }),
                      },
                      {
                        label: 'ロックオンボタン',
                        active: mobile.showLockOnButton,
                        onToggle: () =>
                          updateMobile({ showLockOnButton: !mobile.showLockOnButton }),
                      },
                      {
                        label: 'ダッシュ切替ボタン',
                        active: mobile.showDashButton,
                        onToggle: () => updateMobile({ showDashButton: !mobile.showDashButton }),
                      },
                      {
                        label: '視点リセットボタン',
                        active: mobile.showCameraResetButton,
                        onToggle: () =>
                          updateMobile({ showCameraResetButton: !mobile.showCameraResetButton }),
                      },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.onToggle}
                        className={`min-h-[40px] rounded-lg border px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-between gap-1 cursor-pointer transition ${
                          item.active
                            ? 'bg-emerald-950/80 border-emerald-400/70 text-emerald-100'
                            : 'bg-slate-950 border-slate-700 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span
                          className={`text-[10px] font-extrabold shrink-0 ${
                            item.active ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          {item.active ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'pc' && (
            <>
              {/* PC Quick Presets */}
              <section className="space-y-2">
                <div className="text-xs font-extrabold text-amber-300">
                  PC向け操作プリセット
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PC_CONTROL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`pc-preset-${preset.id}`}
                      onClick={() => {
                        setListeningAction(null);
                        onChange(applyPcPreset(preferences, preset.id));
                        setStatusNotice(`PC設定に「${preset.label}」を適用しました`);
                      }}
                      className="min-h-[54px] rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 hover:border-amber-400 p-2.5 text-left transition cursor-pointer"
                    >
                      <div className="text-xs font-extrabold text-white">{preset.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        {preset.description}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* PC Keybind Customizer */}
              <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-amber-200">
                      キーバインド個別カスタマイズ
                    </div>
                    <div className="text-[11px] text-slate-400">
                      変更したいキーを押してから割り当てたいキーを入力（重複時は自動で入れ替え）
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setListeningAction(null);
                      updatePc({ keyBindings: { ...DEFAULT_PC_KEY_BINDINGS } });
                      setStatusNotice('キーバインドを標準配置にリセットしました');
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-[11px] font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    キー配置のみリセット
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {PC_KEY_ACTION_META.map((item) => {
                    const isListening = listeningAction === item.action;
                    const currentCode = pc.keyBindings[item.action];
                    return (
                      <div
                        key={item.action}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 ${
                          isListening
                            ? 'border-amber-400 bg-amber-950/45'
                            : 'border-slate-800 bg-slate-950/90'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-200 truncate">
                          {item.label}
                        </span>
                        <button
                          type="button"
                          data-testid={`rebind-${item.action}`}
                          onClick={() =>
                            setListeningAction(isListening ? null : item.action)
                          }
                          className={`min-w-[78px] min-h-[34px] px-2.5 rounded-md border text-xs font-mono font-extrabold cursor-pointer transition whitespace-nowrap ${
                            isListening
                              ? 'bg-amber-400 border-amber-200 text-slate-950 animate-pulse'
                              : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-amber-200'
                          }`}
                        >
                          {isListening ? '入力待ち...' : formatKeyCodeLabel(currentCode)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* PC Mouse, Camera & HUD Customization */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SliderRow
                  label="マウス視点ドラッグ感度"
                  valueText={`${pc.mouseSensitivity.toFixed(2)}x`}
                  value={pc.mouseSensitivity}
                  min={0.4}
                  max={2.2}
                  step={0.1}
                  testId="slider-pc-mouse-sens"
                  onChange={(v) => updatePc({ mouseSensitivity: v })}
                />
                <SliderRow
                  label="PC下部ホットバー拡大率"
                  valueText={`${Math.round(pc.hudScale * 100)}%`}
                  value={pc.hudScale}
                  min={0.85}
                  max={1.2}
                  step={0.05}
                  testId="slider-pc-hud-scale"
                  onChange={(v) => updatePc({ hudScale: v })}
                />
              </section>

              <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                      カメラ追従スピード
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'smooth', label: '滑らか' },
                          { id: 'balanced', label: '標準' },
                          { id: 'snappy', label: 'クイック' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updatePc({ cameraResponseSpeed: opt.id })}
                          className={`min-h-[38px] rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                            pc.cameraResponseSpeed === opt.id
                              ? 'bg-sky-600 border-sky-300 text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                      カメラ初期距離
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'close', label: '近い' },
                          { id: 'normal', label: '標準' },
                          { id: 'far', label: '遠い' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updatePc({ defaultCameraDistance: opt.id })}
                          className={`min-h-[38px] rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                            pc.defaultCameraDistance === opt.id
                              ? 'bg-amber-500 border-amber-200 text-slate-950'
                              : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                      ダッシュ入力方式
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(
                        [
                          { id: 'hold', label: '長押し' },
                          { id: 'toggle', label: 'トグル切替' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updatePc({ dashMode: opt.id })}
                          className={`min-h-[38px] rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                            pc.dashMode === opt.id
                              ? 'bg-emerald-600 border-emerald-300 text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    {
                      label: 'マウスY軸反転',
                      active: pc.invertMouseY,
                      onToggle: () => updatePc({ invertMouseY: !pc.invertMouseY }),
                    },
                    {
                      label: '自動カメラ追従',
                      active: pc.autoCameraFollow,
                      onToggle: () => updatePc({ autoCameraFollow: !pc.autoCameraFollow }),
                    },
                    {
                      label: '左クリック攻撃',
                      active: pc.leftClickAttack,
                      onToggle: () => updatePc({ leftClickAttack: !pc.leftClickAttack }),
                    },
                    {
                      label: '起動時パネル縮小',
                      active: pc.defaultHudCollapsed,
                      onToggle: () => updatePc({ defaultHudCollapsed: !pc.defaultHudCollapsed }),
                    },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.onToggle}
                      className={`min-h-[40px] rounded-lg border px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-between gap-1 cursor-pointer transition ${
                        item.active
                          ? 'bg-emerald-950/80 border-emerald-400/70 text-emerald-100'
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:bg-slate-900'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span
                        className={`text-[10px] font-extrabold shrink-0 ${
                          item.active ? 'text-emerald-300' : 'text-slate-500'
                        }`}
                      >
                        {item.active ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {statusNotice && (
            <div className="rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-200">
              ✓ {statusNotice}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-4 py-3 bg-slate-900/95 shrink-0">
          <button
            type="button"
            data-testid="reset-all-control-prefs-btn"
            onClick={() => {
              setListeningAction(null);
              onChange({
                ...DEFAULT_CONTROL_PREFERENCES,
                mobile: { ...DEFAULT_CONTROL_PREFERENCES.mobile },
                pc: {
                  ...DEFAULT_CONTROL_PREFERENCES.pc,
                  keyBindings: { ...DEFAULT_PC_KEY_BINDINGS },
                },
              });
              setStatusNotice('スマホ・PCのすべての操作設定を初期値に戻しました');
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-rose-500/60 bg-rose-950/50 hover:bg-rose-900/70 text-rose-200 text-xs font-bold cursor-pointer transition whitespace-nowrap"
          >
            ↺ すべて初期値に戻す
          </button>
          <button
            type="button"
            data-testid="save-close-control-settings-btn"
            onClick={() => {
              setListeningAction(null);
              onClose();
            }}
            className="min-h-[44px] px-6 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold cursor-pointer transition whitespace-nowrap shadow-lg"
          >
            設定を適用して閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
