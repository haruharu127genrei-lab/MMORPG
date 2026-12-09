import React, { useMemo, useState } from 'react';
import { ArrowLeft, Skull, Swords } from 'lucide-react';
import {
  BOSS_GIMMICK_META,
  CALAMITY_BOSSES,
  CalamityBossDefinition,
} from '../game/bossCatalog';
import type { PlayerState } from '../game/rules';

interface CalamityBossModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  onSummonBoss: (boss: CalamityBossDefinition) => void;
}

const TIER_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Tier 1 (初級災厄)',
  2: 'Tier 2 (中級災厄)',
  3: 'Tier 3 (上級災厄)',
  4: 'Tier 4 (覇王災厄)',
  5: 'Tier 5 (終焉神域)',
};

export const CalamityBossModal: React.FC<CalamityBossModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  onSummonBoss,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');

  const defeatedMap = player.defeatedCalamityBossIds || {};
  const uniqueDefeatedCount = useMemo(
    () => CALAMITY_BOSSES.filter((b) => (defeatedMap[b.id] || 0) > 0).length,
    [defeatedMap]
  );

  const filteredBosses = useMemo(
    () =>
      tierFilter === 'all'
        ? CALAMITY_BOSSES
        : CALAMITY_BOSSES.filter((b) => b.tier === tierFilter),
    [tierFilter]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-2xl border border-rose-500/55 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-rose-300 flex items-center gap-2">
              <Skull className="w-5 h-5 shrink-0" />
              <span className="truncate">災厄ボス討伐録（全25種・カオスギミック搭載）</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ランダム魔物召喚・操作反転・暗闇スモーク・反射バリア・煽り回復など厄介ギミック持ちの新規25ボスに挑戦！
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[44px] px-3 rounded-xl border border-rose-400/50 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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

        {/* Tier Filter & Progress */}
        <div className="border-b border-slate-800 bg-slate-900/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
              <button
                key={String(t)}
                type="button"
                onClick={() => setTierFilter(t)}
                className={`min-h-[38px] px-3 rounded-lg border text-xs font-extrabold ${
                  tierFilter === t
                    ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t === 'all' ? 'すべて (25)' : `Tier ${t}`}
              </button>
            ))}
          </div>
          <div className="text-xs font-extrabold text-amber-300 tabular-nums">
            制覇数: {uniqueDefeatedCount} / {CALAMITY_BOSSES.length} 種
          </div>
        </div>

        {/* 25 Bosses Grid */}
        <div className="flex-1 overflow-y-auto px-4 py-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredBosses.map((boss) => {
            const kills = defeatedMap[boss.id] || 0;
            const accentCss = `#${boss.accentColorHex.toString(16).padStart(6, '0')}`;
            return (
              <div
                key={boss.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 flex flex-col justify-between gap-2.5"
                style={{ borderLeftWidth: '4px', borderLeftColor: accentCss }}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-400">
                        No.{String(boss.index).padStart(2, '0')} ・ {TIER_LABELS[boss.tier]} ・ 推奨Lv.
                        {boss.recommendedLv}
                      </div>
                      <div className="font-extrabold text-sm sm:text-base text-white leading-snug">
                        {boss.name}
                      </div>
                      <div className="text-[11px] text-rose-300/90 italic mt-0.5">
                        {boss.tauntLine}
                      </div>
                    </div>
                    {kills > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-extrabold shrink-0 tabular-nums">
                        {kills}回撃破
                      </span>
                    )}
                  </div>

                  {/* Gimmick Breakdown */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {boss.gimmicks.map((gid) => {
                      const meta = BOSS_GIMMICK_META[gid];
                      return (
                        <span
                          key={gid}
                          title={meta.shortDesc}
                          className="px-2 py-0.5 rounded border border-purple-500/40 bg-purple-950/50 text-purple-200 text-[11px] font-bold"
                        >
                          {meta.label}
                        </span>
                      );
                    })}
                  </div>

                  <div className="text-[11px] text-slate-300 tabular-nums pt-1 border-t border-slate-800/80 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>HP: {boss.baseHp.toLocaleString()}</span>
                    <span>ATK: {boss.baseAtk}</span>
                    <span className="text-amber-300">
                      報酬: {boss.goldReward.toLocaleString()}G / 石+{boss.stoneReward} / コイン+
                      {boss.casinoCoinReward} / パスXP+{boss.royalPassXp}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSummonBoss(boss)}
                  className="min-h-[44px] w-full rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>この災厄ボスを召喚して挑む</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
