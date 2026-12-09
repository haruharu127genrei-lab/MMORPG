import React from 'react';
import { ArrowLeft, Award, Calendar, Check, Target } from 'lucide-react';
import {
  WEEKLY_MISSIONS,
  ensureWeeklyMissionState,
} from '../game/weeklyMissions';
import type { PlayerState } from '../game/rules';

interface WeeklyMissionsModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  onClaimMission: (missionId: string) => void;
  onOpenRoyalPass: () => void;
}

export const WeeklyMissionsModal: React.FC<WeeklyMissionsModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  onClaimMission,
  onOpenRoyalPass,
}) => {
  if (!open) return null;

  const state = ensureWeeklyMissionState(player);
  const completedCount = WEEKLY_MISSIONS.filter(
    (m) => (state.progress[m.id] || 0) >= m.target
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-2xl border border-sky-500/50 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-sky-300 flex items-center gap-2">
              <Calendar className="w-5 h-5 shrink-0" />
              <span className="truncate">ウィークリーミッション（{state.weekKey}）</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              毎週月曜にリセット。達成すると大量のGold・強化石・カジノコイン・ロイヤルパスXPを獲得できます！
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[44px] px-3 rounded-xl border border-sky-400/50 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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

        <div className="border-b border-slate-800 bg-slate-900/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200 tabular-nums">
            今週の達成状況: {completedCount} / {WEEKLY_MISSIONS.length}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRoyalPass();
            }}
            className="min-h-[38px] px-3 rounded-lg border border-amber-400/60 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold inline-flex items-center gap-1.5"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>ロイヤルパスを見る</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {WEEKLY_MISSIONS.map((mission) => {
            const cur = Math.min(mission.target, state.progress[mission.id] || 0);
            const done = cur >= mission.target;
            const claimed = state.claimedIds.includes(mission.id);
            const pct = Math.round((cur / mission.target) * 100);

            return (
              <div
                key={mission.id}
                className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  done && !claimed
                    ? 'border-emerald-400/60 bg-emerald-950/25'
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-950 text-sky-300 flex items-center justify-center shrink-0">
                      {done ? <Check className="w-4 h-4 text-emerald-400" /> : <Target className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-white truncate">
                        {mission.title}
                      </div>
                      <div className="text-xs text-slate-300">{mission.desc}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          done ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-300 tabular-nums shrink-0">
                      {cur} / {mission.target}
                    </span>
                  </div>

                  <div className="text-[11px] text-amber-200/90 tabular-nums">
                    報酬: {mission.rewardGold.toLocaleString()}G ・ 強化石+{mission.rewardStones} ・
                    欠片+{mission.rewardShards} ・ コイン+{mission.rewardCasinoCoins} ・ パスXP+
                    {mission.rewardRoyalPassXp}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!done || claimed}
                  onClick={() => onClaimMission(mission.id)}
                  className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs shrink-0 ${
                    claimed
                      ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                      : done
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {claimed ? '受取済み' : done ? '報酬を受け取る' : '進行中'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
