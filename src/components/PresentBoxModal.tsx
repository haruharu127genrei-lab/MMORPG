import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCheck, Gift, RefreshCw, Sparkles } from 'lucide-react';
import type { PlayerState } from '../game/rules';
import {
  PresentBoxItem,
  canSpinDailyLoginRoulette,
  formatPresentRewardSummary,
  getTodayDateKey,
  getUnclaimedPresentCount,
} from '../game/loginBonusAndPresents';

interface PresentBoxModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  isSyncingServer: boolean;
  onRefreshCompensations: () => void;
  onClaimPresent: (presentId: string) => void;
  onClaimAllPresents: () => void;
  onOpenLoginBonus: () => void;
}

const CATEGORY_LABEL: Record<PresentBoxItem['category'], string> = {
  daily_login: '毎日ログイン',
  beginner_login: '初心者ログイン',
  compensation_all: '運営全体補填',
  compensation_individual: '運営個別補填',
  system: 'システム報酬',
};

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ja-JP', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const PresentBoxModal: React.FC<PresentBoxModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  isSyncingServer,
  onRefreshCompensations,
  onClaimPresent,
  onClaimAllPresents,
  onOpenLoginBonus,
}) => {
  const [filter, setFilter] = useState<'unclaimed' | 'login' | 'compensation' | 'claimed'>(
    'unclaimed'
  );

  const items = player.presentBoxItems || [];
  const unclaimedCount = getUnclaimedPresentCount(player);
  const canSpinToday = canSpinDailyLoginRoulette(player, getTodayDateKey());

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'unclaimed') return !item.claimedAt;
      if (filter === 'claimed') return Boolean(item.claimedAt);
      if (filter === 'login') {
        return !item.claimedAt && (item.category === 'daily_login' || item.category === 'beginner_login');
      }
      if (filter === 'compensation') {
        return (
          !item.claimedAt &&
          (item.category === 'compensation_all' || item.category === 'compensation_individual')
        );
      }
      return true;
    });
  }, [items, filter]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="プレゼントボックス"
      data-testid="present-box-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border border-sky-400/60 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-sky-300 flex items-center gap-2">
              <Gift className="w-5 h-5 shrink-0" />
              <span className="truncate">プレゼントボックス</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              ログインボーナス・初心者ボーナス・運営からの補填をここで受け取れます（未受取 {unclaimedCount}件）
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                data-testid="present-box-back-btn"
                onClick={onBackToMenu}
                className="min-h-[40px] px-3 rounded-xl border border-amber-400/60 bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              data-testid="present-box-close-btn"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Action & Filter Strip */}
        <div className="border-b border-slate-800 bg-slate-900/75 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'unclaimed', label: `未受取 (${unclaimedCount})` },
                { id: 'login', label: 'ログイン報酬' },
                { id: 'compensation', label: '運営補填' },
                { id: 'claimed', label: '受取履歴' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                data-testid={`present-tab-${t.id}`}
                onClick={() => setFilter(t.id)}
                className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                  filter === t.id
                    ? 'border-sky-300 bg-sky-400 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSyncingServer}
              onClick={onRefreshCompensations}
              className="min-h-[38px] px-3 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingServer ? 'animate-spin' : ''}`} />
              <span>補填を確認</span>
            </button>

            <button
              type="button"
              data-testid="present-claim-all-btn"
              disabled={unclaimedCount === 0}
              onClick={onClaimAllPresents}
              className="min-h-[38px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-4 h-4 shrink-0" />
              <span>一括受取 ({unclaimedCount})</span>
            </button>
          </div>
        </div>

        {/* Unspun Daily Roulette Prompt */}
        {canSpinToday && (
          <div className="mx-4 mt-3 rounded-xl border border-amber-400/50 bg-amber-950/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-amber-200 font-bold">
              本日の毎日ログインルーレット（確定100G＋抽選）がまだ実行されていません。
            </span>
            <button
              type="button"
              onClick={onOpenLoginBonus}
              className="min-h-[34px] px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ログインボーナスを開く</span>
            </button>
          </div>
        )}

        {/* Present List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-2">
              <div className="text-sm font-bold text-slate-300">
                {filter === 'claimed'
                  ? 'まだ受け取った履歴はありません'
                  : '現在受け取れるプレゼントはありません'}
              </div>
              <p className="text-xs text-slate-400">
                毎日のログインルーレットや初心者ボーナス、運営からの補填がここに届きます。
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isClaimed = Boolean(item.claimedAt);
              const isCompensation =
                item.category === 'compensation_all' ||
                item.category === 'compensation_individual';

              return (
                <div
                  key={item.id}
                  data-testid={`present-item-${item.id}`}
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isClaimed
                      ? 'border-slate-800 bg-slate-900/60 opacity-75'
                      : isCompensation
                      ? 'border-rose-400/55 bg-rose-950/20'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap">
                      <span
                        className={
                          isCompensation
                            ? 'font-bold text-rose-300'
                            : 'font-bold text-sky-300'
                        }
                      >
                        {CATEGORY_LABEL[item.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.sender}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatShortDate(item.createdAt)}</span>
                      {item.expiresAt && !isClaimed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 tabular-nums">
                            期限 {formatShortDate(item.expiresAt)}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="text-sm font-extrabold text-white">{item.title}</div>
                    {item.message && (
                      <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>
                    )}

                    <div className="text-xs font-extrabold text-amber-300 tabular-nums pt-0.5">
                      報酬: {formatPresentRewardSummary(item.rewards)}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {isClaimed ? (
                      <span className="text-xs font-bold text-slate-400 tabular-nums whitespace-nowrap">
                        受取済 ({formatShortDate(item.claimedAt)})
                      </span>
                    ) : (
                      <button
                        type="button"
                        data-testid={`claim-present-${item.id}`}
                        onClick={() => onClaimPresent(item.id)}
                        className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer whitespace-nowrap"
                      >
                        受け取る
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
