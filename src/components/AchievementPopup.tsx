import React, { useEffect, useState } from 'react';
import { Achievement } from '../game/achievements';
import { soundFX } from '../game/sound';

interface AchievementPopupProps {
  queue: Achievement[];
  onDismiss: (id: string) => void;
}

export const AchievementPopup: React.FC<AchievementPopupProps> = ({ queue, onDismiss }) => {
  const current = queue[0];
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!current) return;

    soundFX.playAchievement();
    setProgress(100);

    const startTime = Date.now();
    const duration = 5200; // 5.2 seconds

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onDismiss(current.id);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [current, onDismiss]);

  if (!current) return null;

  const renderIcon = () => {
    switch (current.iconType) {
      case 'hammer':
        return (
          <path
            d="M15 4l5 5-2 2-2-2-5 5-2-2 5-5-2-2 3-1z M6 13l5 5-4 4a2 2 0 0 1-3-3l4-4z"
            fill="#fbbf24"
          />
        );
      case 'crown':
        return (
          <path
            d="M3 18h18v3H3z M4 16l3-9 5 5 5-5 3 9z"
            fill="#fbbf24"
          />
        );
      case 'dragon':
        return (
          <path
            d="M12 2l3 5 5-2-2 5 5 3-5 3 2 5-5-2-3 5-3-5-5 2 2-5-5-3 5-3-2-5 5 2z"
            fill="#ef4444"
          />
        );
      case 'leaf':
        return (
          <path
            d="M17 3c-5 0-9 4-9 9 0 2 .5 4 1.5 5.5L3 21l3.5-6.5C8 13.5 10 13 12 13c5 0 9-4 9-9 0-.5 0-.8-.1-1z"
            fill="#22c55e"
          />
        );
      case 'coin':
        return (
          <path
            d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V18h-2v-1.07A4 4 0 0 1 8 13h2a2 2 0 0 0 2 2 2 2 0 0 0 0-4h-1a4 4 0 0 1 0-8V6h2v1.07A4 4 0 0 1 15 11h-2a2 2 0 0 0-2-2 2 2 0 0 0 0 4h1a4 4 0 0 1 1 7.93z"
            fill="#facc15"
          />
        );
      case 'combo':
        return (
          <path
            d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
            fill="#38bdf8"
          />
        );
      default:
        // sword
        return (
          <path
            d="M19.5 4.5l-4 4-2-2 4-4 2 2z M14.5 9.5l-8 8-2-2 8-8 2 2z M4.5 19.5l-2 2 1.5 1.5 2-2-1.5-1.5z M3.5 15.5l5 5-1.5 1.5-5-5 1.5-1.5z"
            fill="#fbbf24"
          />
        );
    }
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      data-testid="achievement-popup"
      className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-auto w-[94vw] sm:w-[500px] max-w-[540px]"
    >
      <div className="relative overflow-hidden rounded-xl border-2 border-amber-400 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-3 sm:p-4 shadow-[0_0_35px_rgba(245,158,11,0.55),0_12px_28px_rgba(0,0,0,0.85)] text-white">
        {/* Subtle decorative golden corner brackets */}
        <div className="absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-amber-300/80 pointer-events-none" />
        <div className="absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-amber-300/80 pointer-events-none" />
        <div className="absolute bottom-2 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-amber-300/80 pointer-events-none" />
        <div className="absolute bottom-2 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-amber-300/80 pointer-events-none" />

        <div className="flex items-center gap-3 sm:gap-4">
          {/* Ornate Medallion Seal */}
          <div className="relative shrink-0 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-amber-400 via-amber-600 to-amber-900 p-0.5 shadow-md">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center border border-amber-300/70">
              <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8">
                {renderIcon()}
              </svg>
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-[11px] font-display font-bold tracking-widest text-amber-300 uppercase">
                ★ 偉業達成 · {current.subtitle} ★
              </span>
              {queue.length > 1 && (
                <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded font-mono font-semibold">
                  +{queue.length - 1}件
                </span>
              )}
            </div>

            <h3 className="font-display text-sm sm:text-base font-bold text-white tracking-wide truncate mt-0.5">
              【{current.title}】
            </h3>

            <p className="text-[11px] sm:text-xs text-slate-300 truncate">
              {current.desc}
            </p>

            <div className="text-[10px] sm:text-[11px] text-emerald-400 font-semibold mt-1 truncate">
              {current.rewardText}
            </div>
          </div>

          {/* Instant Close Button */}
          <button
            type="button"
            aria-label="アチーブメント通知を閉じる"
            onClick={() => onDismiss(current.id)}
            className="absolute top-2.5 right-2.5 text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800/60 cursor-pointer transition flex items-center justify-center"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Countdown Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-950">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-all duration-75 origin-left"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
