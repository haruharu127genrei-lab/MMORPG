import React from 'react';
import {
  AdventureJournalState,
  MONSTER_CATALOG,
  MonsterArchetype,
  getMonsterCombatIntel,
} from '../game/journal';

interface MonsterDetailPopupProps {
  archetype: MonsterArchetype;
  journal: AdventureJournalState;
  catalogOrder?: MonsterArchetype[];
  onSelectArchetype: (next: MonsterArchetype) => void;
  onClose: () => void;
  onSummonRaidBoss?: () => void;
}

export const MonsterDetailPopup: React.FC<MonsterDetailPopupProps> = ({
  archetype,
  journal,
  catalogOrder,
  onSelectArchetype,
  onClose,
  onSummonRaidBoss,
}) => {
  const order =
    catalogOrder && catalogOrder.length > 0
      ? catalogOrder
      : MONSTER_CATALOG.map((m) => m.archetype);
  const currentIdx = Math.max(0, order.indexOf(archetype));
  const prevArchetype = order[(currentIdx - 1 + order.length) % order.length];
  const nextArchetype = order[(currentIdx + 1) % order.length];

  const record = journal.monsters[archetype];
  const intel = getMonsterCombatIntel(archetype, record);
  const { entry, isDiscovered, isIntelUnlocked } = intel;
  const isRaid = entry.archetype === 'raid_boss';

  const rankBadgeClass =
    entry.rank === '極限レイド'
      ? 'bg-fuchsia-500/20 border-fuchsia-400/80 text-fuchsia-200'
      : entry.rank === '神話級ボス'
      ? 'bg-rose-500/20 border-rose-400/80 text-rose-200'
      : entry.rank === '強敵'
      ? 'bg-amber-500/20 border-amber-400/80 text-amber-200'
      : entry.rank === '精鋭'
      ? 'bg-sky-500/20 border-sky-400/80 text-sky-200'
      : 'bg-slate-800 border-slate-600 text-slate-200';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="モンスター図鑑詳細"
      data-testid="monster-detail-popup"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/88 p-2 sm:p-5 rounded-xl pointer-events-auto overscroll-contain touch-pan-y"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[90dvh] flex flex-col bg-slate-950 border-2 border-amber-400/80 rounded-xl shadow-2xl overflow-hidden tabular-nums"
      >
        {/* Header */}
        <div className="flex justify-between items-start gap-3 px-4 py-3.5 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border-b border-slate-800 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rankBadgeClass}`}>
                {entry.rank}
              </span>
              <span
                data-testid="monster-detail-intel-badge"
                className={`px-2 py-0.5 rounded border text-[10px] font-extrabold ${
                  isIntelUnlocked
                    ? 'bg-emerald-500/20 border-emerald-400/75 text-emerald-200'
                    : isDiscovered
                    ? 'bg-amber-500/15 border-amber-500/60 text-amber-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {isIntelUnlocked
                  ? `✅ 討伐解析済 (${intel.defeatedCount}体討伐)`
                  : isDiscovered
                  ? '🔒 未討伐（討伐で弱点・部位解析）'
                  : '🔒 未遭遇'}
              </span>
            </div>
            <h4 className="font-extrabold text-sm sm:text-base text-white truncate">
              {isDiscovered ? entry.name : `？？？ (${entry.rank}・未遭遇)`}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              出現場所: {entry.habitat}
              {isDiscovered ? ` · 基準HP ${entry.baseHp.toLocaleString()}` : ''}
            </p>
          </div>
          <button
            type="button"
            data-testid="close-monster-detail-btn"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-bold cursor-pointer shrink-0"
          >
            閉じる ✕
          </button>
        </div>

        {/* Scrollable Detail Body */}
        <div className="overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 space-y-3.5 flex-1 min-h-0">
          {/* Encounter & Defeat Stats Bar */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2">
              <div className="text-[10px] text-slate-400">遭遇回数</div>
              <div className="text-sm font-extrabold text-sky-300 mt-0.5">
                {intel.encounterCount}回
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2">
              <div className="text-[10px] text-slate-400">討伐回数</div>
              <div className="text-sm font-extrabold text-amber-300 mt-0.5">
                {intel.defeatedCount}体
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2">
              <div className="text-[10px] text-slate-400">部位破壊</div>
              <div className="text-sm font-extrabold text-rose-300 mt-0.5">
                {intel.partsBrokenCount}回
              </div>
            </div>
          </div>

          {/* Section 1: Weakness Elements (Unlocked ONLY when defeatedCount >= 1) */}
          <div
            data-testid="monster-detail-weakness-section"
            className={`rounded-xl p-3.5 border space-y-2.5 ${
              isIntelUnlocked
                ? 'bg-slate-900/95 border-amber-500/50'
                : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="text-xs font-extrabold text-amber-300">
                ⚡ 弱点属性（討伐により判明）
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">
                {isIntelUnlocked ? '解析完了' : '討伐 1体で解放'}
              </span>
            </div>

            {isIntelUnlocked ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {intel.weaknessElements.map((el) => (
                    <div
                      key={el.id}
                      data-testid={`weakness-element-${el.id}`}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold flex items-center gap-1.5 ${el.badgeClass}`}
                    >
                      <span>{el.icon}</span>
                      <span>{el.label}</span>
                      <span className="text-[10px] opacity-85 font-semibold">
                        ({el.recommendedSkills})
                      </span>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-slate-300 bg-slate-950/75 border border-slate-800 rounded-lg px-3 py-1.5">
                  <span className="text-amber-300 font-bold">推奨戦法: </span>
                  {entry.weakness}
                </div>
              </div>
            ) : (
              <div
                data-testid="weakness-locked-notice"
                className="bg-slate-950/85 border border-slate-800 rounded-lg px-3 py-2.5 space-y-1.5"
              >
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-500 text-xs font-bold">
                    🔒 弱点属性 ？？？
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-500 text-xs font-bold">
                    🔒 推奨属性スキル ？？？
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  このモンスターを<strong className="text-amber-300">1体討伐</strong>すると、弱点属性と推奨属性スキルが判明します。
                </p>
              </div>
            )}
          </div>

          {/* Section 2: Part Break & Effective Attack Types (Unlocked ONLY when defeatedCount >= 1) */}
          <div
            data-testid="monster-detail-partbreak-section"
            className={`rounded-xl p-3.5 border space-y-2.5 ${
              isIntelUnlocked
                ? 'bg-slate-900/95 border-sky-500/50'
                : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="text-xs font-extrabold text-sky-300">
                🎯 {intel.hasDedicatedBreakableParts ? '部位破壊に有効な攻撃タイプ' : '体幹・急所破壊に有効な攻撃タイプ'}（討伐により判明）
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">
                {isIntelUnlocked
                  ? intel.hasDedicatedBreakableParts
                    ? '部位破壊対象あり'
                    : '体幹ブレイク急所'
                  : '討伐 1体で解放'}
              </span>
            </div>

            {isIntelUnlocked ? (
              <div className="space-y-2.5">
                {/* Effective Attack Type Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {intel.effectiveAttackTypes.map((atk) => (
                    <div
                      key={atk.id}
                      data-testid={`effective-attack-type-${atk.id}`}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold flex items-center gap-1.5 ${atk.badgeClass}`}
                    >
                      <span>{atk.icon}</span>
                      <span>{atk.label}</span>
                    </div>
                  ))}
                </div>

                {/* Per-Part Breakdown Table */}
                <div className="space-y-2">
                  {intel.partBreakTargets.map((target, idx) => (
                    <div
                      key={`${target.partName}_${idx}`}
                      className="bg-slate-950/85 border border-slate-800 rounded-lg p-2.5 space-y-1"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-1.5">
                        <span className="text-xs font-extrabold text-white">
                          {intel.hasDedicatedBreakableParts ? `部位${idx + 1}: ` : '急所: '}
                          {target.partName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-extrabold ${target.effectiveTypeMeta.badgeClass}`}
                        >
                          有効: {target.effectiveTypeMeta.icon} {target.effectiveTypeMeta.label}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 flex flex-wrap justify-between gap-1">
                        <span className="text-amber-200/90">条件: {target.condition}</span>
                        <span className="text-slate-400">
                          例: {target.effectiveTypeMeta.skillHint}
                        </span>
                      </div>
                      <div className="text-[11px] text-emerald-300">
                        破壊効果: {target.effect}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                data-testid="partbreak-locked-notice"
                className="bg-slate-950/85 border border-slate-800 rounded-lg px-3 py-2.5 space-y-1.5"
              >
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-500 text-xs font-bold">
                    🔒 有効攻撃タイプ ？？？
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-500 text-xs font-bold">
                    🔒 部位破壊詳細 ？？？
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  このモンスターを<strong className="text-sky-300">1体討伐</strong>すると、部位破壊・体幹ブレイクに有効な攻撃タイプと破壊効果が判明します。
                </p>
              </div>
            )}
          </div>

          {/* Section 3: Ecology, Tactics & Drops */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs">
            <div className="font-extrabold text-slate-200">📜 生態・攻略メモ・戦利品</div>
            {isDiscovered ? (
              <div className="space-y-1.5 text-[11px] leading-relaxed">
                <p className="text-slate-200">{entry.summary}</p>
                <p className="text-sky-300">
                  <strong className="text-sky-200">討伐攻略:</strong> {entry.tactics}
                </p>
                <p className="text-emerald-400">
                  <strong className="text-emerald-300">主な戦利品:</strong> {entry.drops}
                </p>
                {intel.firstSeenAt && (
                  <p className="text-slate-500 text-[10px]">
                    初遭遇日時: {intel.firstSeenAt}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-[11px] text-slate-400">
                <p>
                  {entry.habitat} を探索して遭遇・交戦すると生態情報と戦利品データが記録されます。さらに1体討伐すると弱点属性と部位破壊の有効攻撃タイプが解析されます。
                </p>
                {isRaid && onSummonRaidBoss && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSummonRaidBoss();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs cursor-pointer"
                  >
                    🐉 レイド祭壇へ転移して召喚
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center gap-2 px-4 py-2.5 bg-slate-900 border-t border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => onSelectArchetype(prevArchetype)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
          >
            ◀ 前のモンスター
          </button>
          <span className="text-[11px] text-slate-400 font-semibold">
            {currentIdx + 1} / {order.length}
          </span>
          <button
            type="button"
            onClick={() => onSelectArchetype(nextArchetype)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
          >
            次のモンスター ▶
          </button>
        </div>
      </div>
    </div>
  );
};
