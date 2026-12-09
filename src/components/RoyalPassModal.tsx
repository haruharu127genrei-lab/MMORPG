import React from 'react';
import { ArrowLeft, Award, Crown, Gift, Lock } from 'lucide-react';
import {
  ROYAL_PASS_MAX_TIER,
  ROYAL_PASS_SEASON_NAME,
  ROYAL_PASS_TIERS,
  ROYAL_PASS_XP_PER_TIER,
  ensureRoyalPassState,
  getRoyalPassClaimableCount,
  getRoyalPassTierFromXp,
} from '../game/royalPass';
import type { PlayerState } from '../game/rules';

interface RoyalPassModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  onClaimReward: (tier: number, track: 'free' | 'royal') => void;
  onClaimAll: () => void;
  onOpenRoyalPassPurchase: () => void;
}

export const RoyalPassModal: React.FC<RoyalPassModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  onClaimReward,
  onClaimAll,
  onOpenRoyalPassPurchase,
}) => {
  if (!open) return null;

  const rp = ensureRoyalPassState(player);
  const currentTier = getRoyalPassTierFromXp(rp.xp);
  const maxXp = ROYAL_PASS_MAX_TIER * ROYAL_PASS_XP_PER_TIER;
  const xpInCurrentTier = currentTier >= ROYAL_PASS_MAX_TIER ? ROYAL_PASS_XP_PER_TIER : rp.xp % ROYAL_PASS_XP_PER_TIER;
  const claimableCount = getRoyalPassClaimableCount(player);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border border-amber-400/60 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-amber-300 flex items-center gap-2">
              <Award className="w-5 h-5 shrink-0" />
              <span className="truncate">ロイヤルパス — {ROYAL_PASS_SEASON_NAME}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              モンスター討伐・災厄ボス撃破・ウィークリーミッション達成でパスXPを獲得し、全20ティアの豪華報酬を解放！
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[44px] px-3 rounded-xl border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tier & Status Summary */}
        <div className="border-b border-slate-800 bg-slate-900/75 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-[220px] flex-1">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold tabular-nums">
              <span className="text-amber-300">
                現在ティア: Tier {currentTier} / {ROYAL_PASS_MAX_TIER}
              </span>
              <span className="text-slate-300">
                総XP: {rp.xp.toLocaleString()} / {maxXp.toLocaleString()}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((xpInCurrentTier / ROYAL_PASS_XP_PER_TIER) * 100))}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-slate-400">
              {currentTier >= ROYAL_PASS_MAX_TIER
                ? '最高ティアに到達しました！'
                : `次のティアまであと ${ROYAL_PASS_XP_PER_TIER - xpInCurrentTier} XP`}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {claimableCount > 0 && (
              <button
                type="button"
                onClick={onClaimAll}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>受け取れる報酬を一括受取 ({claimableCount})</span>
              </button>
            )}
            {rp.unlockedRoyal ? (
              <div className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-amber-400/60 bg-amber-500/20 text-amber-200 font-extrabold text-xs">
                <Crown className="w-4 h-4 shrink-0" />
                <span>ロイヤルパス解放済み</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenRoyalPassPurchase}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span>ロイヤルパスを解放する（KaroPay $50,000）</span>
              </button>
            )}
          </div>
        </div>

        {/* Tier List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {ROYAL_PASS_TIERS.map((row) => {
            const reached = currentTier >= row.tier;
            const freeClaimed = rp.claimedFreeTiers.includes(row.tier);
            const royalClaimed = rp.claimedRoyalTiers.includes(row.tier);
            const canClaimFree = reached && !freeClaimed;
            const canClaimRoyal = reached && rp.unlockedRoyal && !royalClaimed;

            return (
              <div
                key={row.tier}
                className={`rounded-xl border p-3 grid grid-cols-1 md:grid-cols-[84px_1fr_1fr] gap-2.5 items-center ${
                  reached
                    ? 'border-amber-500/40 bg-slate-900'
                    : 'border-slate-800 bg-slate-900/50 opacity-85'
                }`}
              >
                <div className="flex md:flex-col items-center justify-between md:justify-center gap-1 text-center">
                  <div
                    className={`px-2.5 py-1 rounded-lg font-black text-sm tabular-nums ${
                      reached ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Tier {row.tier}
                  </div>
                  <div className="text-[10px] text-slate-400 tabular-nums">
                    {row.requiredXp} XP
                  </div>
                </div>

                {/* Free Track */}
                <div className="rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-sky-300">無料報酬</div>
                    <div className="text-xs font-semibold text-slate-100 mt-0.5">
                      {row.freeReward.label}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaimFree}
                    onClick={() => onClaimReward(row.tier, 'free')}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold shrink-0 ${
                      freeClaimed
                        ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                        : canClaimFree
                        ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {freeClaimed ? '受取済' : reached ? '受取' : '未到達'}
                  </button>
                </div>

                {/* Royal Premium Track */}
                <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-amber-300 inline-flex items-center gap-1">
                      <Crown className="w-3 h-3 shrink-0" />
                      <span>ロイヤル限定報酬</span>
                    </div>
                    <div className="text-xs font-semibold text-amber-100 mt-0.5">
                      {row.royalReward.label}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canClaimRoyal}
                    onClick={() => onClaimReward(row.tier, 'royal')}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold shrink-0 inline-flex items-center gap-1 ${
                      royalClaimed
                        ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                        : canClaimRoyal
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : !rp.unlockedRoyal
                        ? 'bg-slate-800 text-amber-300/70 border border-amber-500/30 cursor-not-allowed'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {royalClaimed ? (
                      '受取済'
                    ) : !rp.unlockedRoyal ? (
                      <>
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>要解放</span>
                      </>
                    ) : reached ? (
                      '受取'
                    ) : (
                      '未到達'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
