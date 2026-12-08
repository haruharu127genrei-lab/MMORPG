import React, { useEffect, useState } from 'react';
import { PWAInstallButton } from './PWAControls';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenControlSettings?: () => void;
  settingsOpen?: boolean;
  controlHintText?: string;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onOpenControlSettings,
  settingsOpen = false,
  controlHintText,
}) => {
  const { isTouchDevice, isPortrait, enterLandscapeFullscreen } = usePWAInstall();
  const [portraitTipDismissed, setPortraitTipDismissed] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (settingsOpen) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartGame, settingsOpen]);

  const handleStartWithMobileOrientation = () => {
    if (isTouchDevice) {
      void enterLandscapeFullscreen();
    }
    onStartGame();
  };

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-8 md:p-14 overflow-y-auto pointer-events-auto"
      style={{
        background:
          'linear-gradient(90deg, rgba(6, 10, 22, 0.88) 0%, rgba(6, 10, 22, 0.62) 48%, rgba(6, 10, 22, 0.18) 100%)',
      }}
    >
      {/* Top negative space balance */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11px] sm:text-xs tracking-widest text-amber-300/90 font-semibold">
          <span>AETHERIA CHRONICLES</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">SANCTUARY PLAINS REALTIME REALM</span>
        </div>

        {isTouchDevice && isPortrait && !portraitTipDismissed && (
          <div
            data-testid="mobile-landscape-hint"
            className="flex items-center gap-2 rounded-lg border border-sky-400/50 bg-slate-900/95 px-3 py-1.5 text-[11px] text-sky-200"
          >
            <span>横画面にすると広く快適に操作できます</span>
            <button
              type="button"
              onClick={() => setPortraitTipDismissed(true)}
              aria-label="横画面案内を閉じる"
              className="px-1.5 py-0.5 text-slate-300 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Left-third focal Title Lockup with Custom Inline SVG Crest */}
      <div className="max-w-xl my-auto py-4">
        <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-5">
          <svg
            viewBox="0 0 72 72"
            className="w-12 h-12 sm:w-16 sm:h-16 shrink-0"
            aria-hidden="true"
          >
            <polygon
              points="36,4 64,20 64,52 36,68 8,52 8,20"
              fill="#0f172a"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
            <polygon
              points="36,11 57,23 57,49 36,61 15,49 15,23"
              fill="#1e293b"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <path
              d="M36 16 L41 32 L54 36 L41 40 L36 56 L31 40 L18 36 L31 32 Z"
              fill="#fbbf24"
            />
            <circle cx="36" cy="36" r="5" fill="#e0f2fe" />
          </svg>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold tracking-widest text-sky-300">
              エセリア・オンライン 3D MMORPG
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mt-1"
              style={{ textWrap: 'balance' }}
            >
              AETHERIA ONLINE
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed mb-6 sm:mb-8 max-w-lg">
          サンクチュアリ平原を舞台に、二次職スキル連携・古代鍛冶炉での武具精錬オーラ・生活採取と錬金調理・そして巨大ワールドボス「獄炎竜イグニス」の部位破壊討伐に挑む3DアクションRPG。
        </p>

        <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              handleStartWithMobileOrientation();
            }}
            className="min-h-[44px] px-5 sm:px-7 py-3 sm:py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:translate-y-0.5 text-slate-950 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap shrink-0"
          >
            ワールドへ接続して冒険を始める
          </button>
          {onOpenControlSettings && (
            <button
              type="button"
              data-testid="title-open-control-settings-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenControlSettings();
              }}
              className="min-h-[44px] px-4 py-3 rounded-lg border border-sky-400/70 bg-slate-900/95 hover:bg-slate-800 text-sky-100 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap shrink-0"
            >
              ⚙️ 操作・初期設定
            </button>
          )}
          <PWAInstallButton />
        </div>
      </div>

      {/* Bottom single-line flat borderless control hint */}
      <div className="text-[11px] sm:text-xs text-slate-300/90 tracking-wide leading-relaxed">
        {controlHintText ||
          'スマホ: 横画面フルスクリーン推奨 · 左スティック移動 · 画面ドラッグ視点回転 · タップ攻撃 / PC: WASD · Shift · Space · 1–4 スキル'}
      </div>
    </div>
  );
};
