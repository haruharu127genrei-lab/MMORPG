import React, { useMemo, useState } from 'react';
import {
  PlayerState,
  SkillDefinition,
  ALL_ACTIVE_SKILLS,
  NORMAL_ATTACK_SKILL,
  SKILL_MAX_LEVEL,
  DEFAULT_EQUIPPED_SKILL_IDS,
  getEquippedSkills,
  getEffectiveSkillStats,
  getSkillEnhanceCost,
} from '../game/rules';

interface SkillPanelProps {
  player: PlayerState;
  onCloseModal: () => void;
  onChangeSkillSlot: (slot: '1' | '2' | '3' | '4', skillId: string) => void;
  onEnhanceSkill: (skillId: string) => void;
}

const SLOTS: Array<'1' | '2' | '3' | '4'> = ['1', '2', '3', '4'];

export const SkillPanel: React.FC<SkillPanelProps> = ({
  player,
  onCloseModal,
  onChangeSkillSlot,
  onEnhanceSkill,
}) => {
  const [activeTab, setActiveTab] = useState<'change' | 'enhance'>('change');
  const [selectedSlot, setSelectedSlot] = useState<'1' | '2' | '3' | '4'>('1');

  const equippedSkills = useMemo(() => getEquippedSkills(player), [player]);
  const equippedMap = player.equippedSkillIds || DEFAULT_EQUIPPED_SKILL_IDS;

  // Put normal attack + equipped skills first, then unequipped skills for enhancement view
  const enhanceOrderSkills = useMemo(() => {
    const equippedIdSet = new Set(equippedSkills.map((s) => s.id));
    const reserve = ALL_ACTIVE_SKILLS.filter((s) => !equippedIdSet.has(s.id));
    return [NORMAL_ATTACK_SKILL, ...equippedSkills, ...reserve];
  }, [equippedSkills]);

  const findSlotForSkill = (skillId: string): '1' | '2' | '3' | '4' | null => {
    for (const sl of SLOTS) {
      if (equippedMap[sl] === skillId) return sl;
    }
    return null;
  };

  return (
    <div
      role="dialog"
      aria-label="スキルチェンジ・強化"
      data-testid="skill-panel-modal"
      className="bg-slate-950 border-2 border-cyan-500/70 rounded-2xl p-4 sm:p-5 w-[860px] max-w-full max-h-[86vh] flex flex-col shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0 gap-2">
        <div>
          <h3 className="text-lg font-bold text-cyan-300">
            ⚡ スキルチェンジ・スキル強化
          </h3>
          <p className="text-xs text-slate-400">
            全12種のスキルから4枠のセット自由入替（無料）と、G・精錬魔石を使ったスキルLv強化（最大Lv.{SKILL_MAX_LEVEL}）
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseModal}
          className="text-slate-400 hover:text-white px-2.5 py-1 text-xs cursor-pointer shrink-0"
        >
          閉じる [Esc]
        </button>
      </div>

      {/* Resource & Current 4 Active Slots Bar */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-xl p-2.5 mb-2.5 shrink-0 space-y-2">
        <div className="flex flex-wrap justify-between items-center gap-2 text-xs tabular-nums">
          <div className="flex items-center gap-3">
            <span className="text-slate-300 font-bold">現在の装備スキル [1〜4]:</span>
            <span className="text-[10px] text-slate-400">
              クリックでチェンジ先スロットを選択
            </span>
          </div>
          <div className="flex items-center gap-3 font-extrabold">
            <span className="text-amber-300">💰 {player.gold.toLocaleString()} G</span>
            <span className="text-purple-300">💎 精錬魔石 {player.stones} 個</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {equippedSkills.map((sk) => {
            const eff = getEffectiveSkillStats(player, sk);
            const isSelected = selectedSlot === sk.key;
            return (
              <button
                key={sk.key}
                type="button"
                data-testid={`skill-slot-card-${sk.key}`}
                onClick={() => setSelectedSlot(sk.key)}
                className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950/70 border-cyan-400 ring-1 ring-cyan-400/70'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex justify-between items-center gap-1 mb-0.5">
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono-num font-extrabold">
                    スロット [{sk.key}]
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-[10px] font-mono-num font-bold">
                    Lv.{eff.level}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-white truncate">
                  {sk.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono-num truncate">
                  威力{eff.baseDmg} · MP{eff.mpCost} · CT{eff.cooldownSec}s
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Mode Tabs: Skill Change | Skill Enhance */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-2.5 shrink-0">
        <button
          type="button"
          data-testid="skill-tab-change"
          onClick={() => setActiveTab('change')}
          className={`py-2 px-3 rounded-md text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'change'
              ? 'bg-cyan-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          🔄 スキルチェンジ (セット入れ替え)
        </button>
        <button
          type="button"
          data-testid="skill-tab-enhance"
          onClick={() => setActiveTab('enhance')}
          className={`py-2 px-3 rounded-md text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'enhance'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          ⚡ スキル強化 (威力・体幹・CT強化)
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="overflow-y-auto flex-1 pr-1 space-y-2.5 tabular-nums">
        {activeTab === 'change' && (
          <>
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-cyan-200">
                チェンジ対象スロット:
              </span>
              <div className="flex items-center gap-1.5">
                {SLOTS.map((sl) => (
                  <button
                    key={sl}
                    type="button"
                    data-testid={`select-target-slot-${sl}`}
                    onClick={() => setSelectedSlot(sl)}
                    className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer border transition ${
                      selectedSlot === sl
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    スロット [{sl}]
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_ACTIVE_SKILLS.map((sk) => {
                const eff = getEffectiveSkillStats(player, sk);
                const currentInSlot = findSlotForSkill(sk.id);
                const isInTargetSlot = currentInSlot === selectedSlot;
                const hexCss = `#${sk.colorHex.toString(16).padStart(6, '0')}`;

                return (
                  <div
                    key={sk.id}
                    data-testid={`skill-change-card-${sk.id}`}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                      isInTargetSlot
                        ? 'bg-cyan-950/35 border-cyan-400/80'
                        : currentInSlot
                        ? 'bg-slate-900 border-amber-500/45'
                        : 'bg-slate-900/90 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                            style={{ backgroundColor: hexCss }}
                          />
                          <span className="text-sm font-extrabold text-white truncate">
                            {sk.fullName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 text-[10px] font-bold">
                            Lv.{eff.level}
                          </span>
                          {currentInSlot && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50 text-[10px] font-extrabold">
                              枠[{currentInSlot}]装着
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 mb-1.5">{sk.roleClue}</p>
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-num text-slate-200">
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                          威力 {eff.baseDmg}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                          体幹 {eff.staggerDmg}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-sky-300">
                          MP {eff.mpCost}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                          CT {eff.cooldownSec}s
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800">
                          範囲 {eff.radius}m
                        </span>
                        {eff.healAmount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
                            回復 +{eff.healAmount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={isInTargetSlot}
                        data-testid={`equip-skill-btn-${sk.id}`}
                        onClick={() => onChangeSkillSlot(selectedSlot, sk.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                          isInTargetSlot
                            ? 'bg-slate-800 text-slate-500 cursor-default'
                            : currentInSlot
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer'
                        }`}
                      >
                        {isInTargetSlot
                          ? `スロット[${selectedSlot}]に装着中`
                          : currentInSlot
                          ? `枠[${currentInSlot}]と枠[${selectedSlot}]を入替`
                          : `スロット[${selectedSlot}]にセット`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'enhance' && (
          <div className="space-y-2">
            <div className="bg-amber-950/25 border border-amber-500/40 rounded-xl px-3 py-2 text-[11px] text-amber-200">
              ⚡ スキル強化は確定成功（失敗なし）：Lvが1上がるごとに <strong>基礎威力+14% · 体幹削り+8% · クールタイム短縮(-3.5%) · 回復+12%</strong>（3Lv毎に範囲+0.3m）！
            </div>

            <div className="grid grid-cols-1 gap-2">
              {enhanceOrderSkills.map((sk) => {
                const eff = getEffectiveSkillStats(player, sk);
                const nextPlayerPreview: PlayerState = {
                  ...player,
                  skillLevels: {
                    ...(player.skillLevels || {}),
                    [sk.id]: Math.min(SKILL_MAX_LEVEL, eff.level + 1),
                  },
                };
                const nextEff = getEffectiveSkillStats(nextPlayerPreview, sk);
                const cost = getSkillEnhanceCost(eff.level);
                const canAfford =
                  !cost.isMax &&
                  player.gold >= cost.goldCost &&
                  player.stones >= cost.stoneCost;
                const isNormal = sk.id === NORMAL_ATTACK_SKILL.id;
                const equippedSlot = isNormal ? null : findSlotForSkill(sk.id);

                return (
                  <div
                    key={sk.id}
                    data-testid={`skill-enhance-row-${sk.id}`}
                    className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isNormal || equippedSlot
                        ? 'bg-slate-900 border-amber-500/45'
                        : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/50 text-[10px] font-extrabold font-mono-num">
                          Lv.{eff.level} / {SKILL_MAX_LEVEL}
                        </span>
                        {isNormal ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-extrabold">
                            通常攻撃 (CT0秒)
                          </span>
                        ) : equippedSlot ? (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-[10px] font-extrabold">
                            装備中 枠[{equippedSlot}]
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-bold">
                            控えスキル
                          </span>
                        )}
                        <span className="text-sm font-extrabold text-white truncate">
                          {sk.fullName}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num text-slate-300">
                        <span>
                          威力: <strong className="text-white">{eff.baseDmg}</strong>
                          {!cost.isMax && (
                            <span className="text-emerald-300"> → {nextEff.baseDmg}</span>
                          )}
                        </span>
                        <span>
                          体幹: <strong className="text-white">{eff.staggerDmg}</strong>
                          {!cost.isMax && (
                            <span className="text-emerald-300"> → {nextEff.staggerDmg}</span>
                          )}
                        </span>
                        {sk.cooldownSec > 0 && (
                          <span>
                            CT: <strong className="text-white">{eff.cooldownSec}s</strong>
                            {!cost.isMax && nextEff.cooldownSec < eff.cooldownSec && (
                              <span className="text-cyan-300"> → {nextEff.cooldownSec}s</span>
                            )}
                          </span>
                        )}
                        <span>
                          範囲: <strong className="text-white">{eff.radius}m</strong>
                          {!cost.isMax && nextEff.radius > eff.radius && (
                            <span className="text-amber-300"> → {nextEff.radius}m</span>
                          )}
                        </span>
                        {eff.healAmount > 0 && (
                          <span>
                            回復: <strong className="text-emerald-300">{eff.healAmount}</strong>
                            {!cost.isMax && (
                              <span className="text-emerald-200"> → {nextEff.healAmount}</span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      {!cost.isMax ? (
                        <div className="text-right text-[10px] font-mono-num leading-tight">
                          <div
                            className={
                              player.gold >= cost.goldCost ? 'text-amber-300' : 'text-red-400'
                            }
                          >
                            {cost.goldCost.toLocaleString()} G
                          </div>
                          <div
                            className={
                              player.stones >= cost.stoneCost
                                ? 'text-purple-300'
                                : 'text-red-400'
                            }
                          >
                            精錬魔石 {cost.stoneCost} 個
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs font-extrabold text-amber-300">
                          ★ MAX到達 ★
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={!canAfford}
                        data-testid={`enhance-skill-btn-${sk.id}`}
                        onClick={() => onEnhanceSkill(sk.id)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${
                          cost.isMax
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40 cursor-default'
                            : canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {cost.isMax ? '最大強化済' : `⚡ 強化 (Lv.${eff.level + 1})`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
