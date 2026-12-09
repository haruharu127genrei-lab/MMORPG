import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CalendarCheck, Check, Gift, Sparkles } from 'lucide-react';
import type { PlayerState } from '../game/rules';
import {
  BEGINNER_LOGIN_DAYS,
  BEGINNER_LOGIN_TOTAL_DAYS,
  DAILY_LOGIN_BASE_GOLD,
  DAILY_LOGIN_ROULETTE_SLOTS,
  DailyRouletteSlot,
  canSpinDailyLoginRoulette,
  ensureLoginBonusState,
  formatPresentRewardSummary,
  getNextDeliverableBeginnerDay,
  getTodayDateKey,
  getUnclaimedPresentCount,
  pickWeightedDailyRouletteSlot,
} from '../game/loginBonusAndPresents';

interface LoginBonusModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  onCompleteDailyRouletteSpin: (slot: DailyRouletteSlot, dateKey: string) => void;
  onDeliverBeginnerDay: (dateKey: string) => void;
  onOpenPresentBox: () => void;
}

export const LoginBonusModal: React.FC<LoginBonusModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  onCompleteDailyRouletteSpin,
  onDeliverBeginnerDay,
  onOpenPresentBox,
}) => {
  const [tab, setTab] = useState<'daily' | 'beginner'>('daily');
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonSlot, setWonSlot] = useState<DailyRouletteSlot | null>(null);
  const [beginnerDeliveredNotice, setBeginnerDeliveredNotice] = useState<string | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const todayKey = getTodayDateKey();
  const state = ensureLoginBonusState(player);
  const canSpinToday = canSpinDailyLoginRoulette(player, todayKey);
  const nextBeginnerDay = getNextDeliverableBeginnerDay(player, todayKey);
  const unclaimedCount = getUnclaimedPresentCount(player);
  const sliceCount = DAILY_LOGIN_ROULETTE_SLOTS.length;
  const sliceAngle = 360 / sliceCount;

  const handleSpin = () => {
    if (!canSpinToday || isSpinning) return;
    const chosenSlot = pickWeightedDailyRouletteSlot();
    const slotIndex = DAILY_LOGIN_ROULETTE_SLOTS.findIndex((s) => s.id === chosenSlot.id);
    const targetSliceCenter = slotIndex * sliceAngle + sliceAngle / 2;
    const currentNormalized = ((wheelAngle % 360) + 360) % 360;
    const desiredFinalAngle = (360 - targetSliceCenter + 360) % 360;
    const delta = (desiredFinalAngle - currentNormalized + 360) % 360;
    const fullSpins = 5 * 360;
    const nextAngle = wheelAngle + fullSpins + delta;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    setIsSpinning(true);
    setWonSlot(null);
    setWheelAngle(nextAngle);

    const finish = () => {
      setIsSpinning(false);
      setWonSlot(chosenSlot);
      onCompleteDailyRouletteSpin(chosenSlot, todayKey);
    };

    if (prefersReducedMotion) {
      finish();
    } else {
      spinTimerRef.current = window.setTimeout(finish, 2600);
    }
  };

  const handleClaimBeginnerToBox = () => {
    if (!nextBeginnerDay) return;
    onDeliverBeginnerDay(todayKey);
    setBeginnerDeliveredNotice(
      `${nextBeginnerDay.day}日目の初心者ボーナス（${formatPresentRewardSummary(nextBeginnerDay.rewards)}）をプレゼントBOXへ送りました。`
    );
  };

  const lastSlotObj =
    wonSlot ||
    DAILY_LOGIN_ROULETTE_SLOTS.find((s) => s.id === state.lastDailyRouletteSlotId) ||
    null;

  return (
    <div
      role="dialog"
      aria-label="ログインボーナス"
      data-testid="login-bonus-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border border-amber-400/60 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-amber-300 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 shrink-0" />
              <span className="truncate">ログインボーナス ＆ 初心者7日間ボーナス</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              連続ログイン {state.dailyStreak}日 · 累計 {state.totalLoginDays}日 · 報酬はすべてプレゼントBOXへ届きます
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                data-testid="login-bonus-back-btn"
                onClick={onBackToMenu}
                className="min-h-[40px] px-3 rounded-xl border border-amber-400/60 bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              data-testid="login-bonus-close-btn"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab Bar + Quick Present Box Action */}
        <div className="border-b border-slate-800 bg-slate-900/75 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="login-tab-daily"
              onClick={() => setTab('daily')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                tab === 'daily'
                  ? 'border-amber-300 bg-amber-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              毎日ルーレット（100G＋抽選）
              {canSpinToday ? ' · 未実行' : ''}
            </button>
            <button
              type="button"
              data-testid="login-tab-beginner"
              onClick={() => setTab('beginner')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                tab === 'beginner'
                  ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              初心者7日間（毎日300G〜）
              {nextBeginnerDay ? ` · ${nextBeginnerDay.day}日目可` : ''}
            </button>
          </div>

          <button
            type="button"
            data-testid="login-open-present-box-btn"
            onClick={onOpenPresentBox}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-sky-400/70 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>プレゼントBOXを開く</span>
            {unclaimedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-sky-400 text-slate-950 text-[10px] font-black tabular-nums">
                {unclaimedCount}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {tab === 'daily' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Roulette Wheel Column */}
              <div className="lg:col-span-6 flex flex-col items-center space-y-3">
                <div className="text-center">
                  <div className="text-sm font-extrabold text-white">
                    毎日確定 <span className="text-amber-300 tabular-nums">{DAILY_LOGIN_BASE_GOLD} G</span> ＋ ランダム魔石ルーレット
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    1日1回ルーレットを回すと、確定100Gと当選報酬がプレゼントBOXへ届きます
                  </div>
                </div>

                {/* SVG Wheel with 12-o'clock Pointer */}
                <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                  {/* Top Pointer */}
                  <div
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[22px] border-t-amber-300 drop-shadow"
                    aria-hidden="true"
                  />

                  <div
                    className="w-full h-full rounded-full border-4 border-amber-400/80 shadow-2xl overflow-hidden"
                    style={{
                      transform: `rotate(${wheelAngle}deg)`,
                      transition: isSpinning
                        ? 'transform 2.6s cubic-bezier(0.16, 1, 0.3, 1)'
                        : 'none',
                    }}
                  >
                    <svg viewBox="0 0 200 200" className="w-full h-full">
                      {DAILY_LOGIN_ROULETTE_SLOTS.map((slot, idx) => {
                        const startDeg = idx * sliceAngle - 90;
                        const endDeg = startDeg + sliceAngle;
                        const startRad = (startDeg * Math.PI) / 180;
                        const endRad = (endDeg * Math.PI) / 180;
                        const x1 = 100 + 100 * Math.cos(startRad);
                        const y1 = 100 + 100 * Math.sin(startRad);
                        const x2 = 100 + 100 * Math.cos(endRad);
                        const y2 = 100 + 100 * Math.sin(endRad);
                        const midDeg = idx * sliceAngle + sliceAngle / 2;

                        return (
                          <g key={slot.id}>
                            <path
                              d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                              fill={slot.color}
                              stroke="#0f172a"
                              strokeWidth="1.5"
                            />
                            <text
                              x="100"
                              y="34"
                              fill="#ffffff"
                              fontSize="8.5"
                              fontWeight="800"
                              textAnchor="middle"
                              transform={`rotate(${midDeg} 100 100)`}
                            >
                              {slot.shortLabel}
                            </text>
                          </g>
                        );
                      })}
                      <circle cx="100" cy="100" r="22" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
                      <text
                        x="100"
                        y="103"
                        fill="#fde68a"
                        fontSize="9"
                        fontWeight="900"
                        textAnchor="middle"
                      >
                        +100G
                      </text>
                    </svg>
                  </div>
                </div>

                {/* Primary Spin Button or Completed Banner */}
                {canSpinToday ? (
                  <button
                    type="button"
                    data-testid="daily-roulette-spin-btn"
                    disabled={isSpinning}
                    onClick={handleSpin}
                    className="min-h-[46px] px-7 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-extrabold text-sm shadow-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{isSpinning ? '抽選中...' : '本日のログインルーレットを回す'}</span>
                  </button>
                ) : (
                  <div className="w-full rounded-xl border border-emerald-500/50 bg-emerald-950/35 px-4 py-3 text-center space-y-2">
                    <div className="text-xs font-extrabold text-emerald-300">
                      本日のログインボーナス（{todayKey}）はプレゼントBOXへ配布済みです
                    </div>
                    {lastSlotObj && (
                      <div className="text-xs text-slate-200 tabular-nums">
                        本日の獲得予定: 確定 {DAILY_LOGIN_BASE_GOLD} G ＋ {lastSlotObj.label}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={onOpenPresentBox}
                      className="min-h-[38px] px-4 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                    >
                      プレゼントBOXで受け取る
                    </button>
                  </div>
                )}
              </div>

              {/* Reward Table Column */}
              <div className="lg:col-span-6 space-y-2">
                <div className="text-xs font-extrabold text-slate-300">
                  ルーレット当選ラインナップ（すべて確定100Gに追加されます）
                </div>
                <div className="divide-y divide-slate-800/90 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
                  {DAILY_LOGIN_ROULETTE_SLOTS.map((slot) => {
                    const isLastWon = wonSlot?.id === slot.id;
                    return (
                      <div
                        key={slot.id}
                        className={`px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${
                          isLastWon ? 'bg-amber-500/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-sm shrink-0"
                            style={{ backgroundColor: slot.color }}
                            aria-hidden="true"
                          />
                          <span className="font-bold text-white truncate">{slot.label}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                          {slot.rarity === 'jackpot'
                            ? '超大当たり · 3%'
                            : slot.rarity === 'rare'
                            ? `レア · ${slot.weight}%`
                            : `${slot.weight}%`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'beginner' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-4 py-3">
                <div>
                  <div className="text-sm font-extrabold text-emerald-300">
                    初心者応援 7日間ログインボーナス（毎日最低 300 G 以上確定）
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5 tabular-nums">
                    進行度: {state.beginnerDaysDelivered} / {BEGINNER_LOGIN_TOTAL_DAYS} 日目配布済 · 合計 6,100 G ＋ 魔石・装備結晶・回復薬・限定称号
                  </div>
                </div>
                {nextBeginnerDay ? (
                  <button
                    type="button"
                    data-testid="beginner-deliver-btn"
                    onClick={handleClaimBeginnerToBox}
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs cursor-pointer whitespace-nowrap"
                  >
                    {nextBeginnerDay.day}日目をプレゼントBOXへ送る
                  </button>
                ) : (
                  <span className="text-xs font-bold text-slate-300">
                    {state.beginnerCompleted
                      ? '全7日間の初心者ボーナスを完走しました'
                      : '本日分はプレゼントBOXへ配布済みです'}
                  </span>
                )}
              </div>

              {beginnerDeliveredNotice && (
                <div className="rounded-xl border border-sky-400/50 bg-sky-950/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200 font-bold">
                  <span>{beginnerDeliveredNotice}</span>
                  <button
                    type="button"
                    onClick={onOpenPresentBox}
                    className="min-h-[34px] px-3 rounded-lg bg-sky-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                  >
                    BOXを開く
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {BEGINNER_LOGIN_DAYS.map((dayDef) => {
                  const delivered = state.beginnerDaysDelivered >= dayDef.day;
                  const isTodayUnlock = nextBeginnerDay?.day === dayDef.day;
                  return (
                    <div
                      key={dayDef.day}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2 ${
                        isTodayUnlock
                          ? 'border-emerald-400 bg-emerald-950/35'
                          : delivered
                          ? 'border-slate-700 bg-slate-900/70 opacity-85'
                          : 'border-slate-800 bg-slate-900'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold text-amber-300 tabular-nums">
                            DAY {dayDef.day}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            {delivered ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <Check className="w-3.5 h-3.5" /> BOX配布済
                              </span>
                            ) : isTodayUnlock ? (
                              <span className="text-emerald-300">本日受取可</span>
                            ) : (
                              '翌日以降'
                            )}
                          </span>
                        </div>
                        <div className="text-sm font-extrabold text-white">{dayDef.title}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">{dayDef.subtitle}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-xs font-bold text-amber-200 tabular-nums">
                        {formatPresentRewardSummary(dayDef.rewards)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
