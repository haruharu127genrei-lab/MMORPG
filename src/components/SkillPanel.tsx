import React, { useMemo, useState } from 'react';
import {
  ALL_ACTIVE_SKILLS,
  NORMAL_ATTACK_SKILL,
  PlayerState,
  SKILL_BOOK_CATALOG,
  SKILL_BOOK_ELEMENT_META,
  SKILL_MAX_LEVEL,
  SkillBookElement,
  STARTER_SKILL_IDS,
  SkillDefinition,
  getEffectiveSkillStats,
  getEquippedSkills,
  getSkillEnhanceCost,
  getSkillLevel,
  getUnlockedSkillIds,
  isSkillUnlocked,
} from '../game/rules';

interface SkillPanelProps {
  player: PlayerState;
  onCloseModal: () => void;
  onChangeSkillSlot: (slot: '1' | '2' | '3' | '4', skillId: string) => void;
  onEnhanceSkill: (skillId: string) => void;
  onLearnSkillBook: (skillId: string) => void;
}

type SkillTab = 'change' | 'enhance' | 'books';
type BookFilter = 'all' | 'owned' | 'unlearned' | 'learned';

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export const SkillPanel: React.FC<SkillPanelProps> = ({
  player,
  onCloseModal,
  onChangeSkillSlot,
  onEnhanceSkill,
  onLearnSkillBook,
}) => {
  const [activeTab, setActiveTab] = useState<SkillTab>('change');
  const [selectedSlot, setSelectedSlot] = useState<'1' | '2' | '3' | '4'>('1');
  const [bookFilter, setBookFilter] = useState<BookFilter>('all');
  const [elementFilter, setElementFilter] = useState<'all' | SkillBookElement>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const equippedSkills = getEquippedSkills(player);
  const unlockedIds = useMemo(() => getUnlockedSkillIds(player), [player]);
  const unlockedActiveSkills = useMemo(
    () => ALL_ACTIVE_SKILLS.filter((s) => isSkillUnlocked(player, s.id)),
    [player]
  );

  const ownedBookTotal = useMemo(
    () => Object.values(player.skillBooks || {}).reduce((sum, n) => sum + Math.max(0, n || 0), 0),
    [player.skillBooks]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SKILL_BOOK_CATALOG.filter((book) => {
      const ownedCount = player.skillBooks?.[book.skillId] || 0;
      const unlocked = isSkillUnlocked(player, book.skillId);
      if (bookFilter === 'owned' && ownedCount <= 0) return false;
      if (bookFilter === 'unlearned' && unlocked) return false;
      if (bookFilter === 'learned' && !unlocked) return false;
      if (elementFilter !== 'all' && book.element !== elementFilter) return false;
      if (
        q &&
        !book.skill.name.toLowerCase().includes(q) &&
        !book.skill.fullName.toLowerCase().includes(q) &&
        !book.skill.roleClue.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const aOwned = player.skillBooks?.[a.skillId] || 0;
      const bOwned = player.skillBooks?.[b.skillId] || 0;
      if (aOwned !== bOwned) return bOwned - aOwned;
      const aUn = Number(isSkillUnlocked(player, a.skillId));
      const bUn = Number(isSkillUnlocked(player, b.skillId));
      return aUn - bUn;
    });
  }, [player, bookFilter, elementFilter, searchQuery]);

  const enhanceableSkills: SkillDefinition[] = [NORMAL_ATTACK_SKILL, ...unlockedActiveSkills];

  const getEquippedSlotForSkill = (skillId: string): '1' | '2' | '3' | '4' | null => {
    const idx = equippedSkills.findIndex((s) => s.id === skillId);
    if (idx === -1) return null;
    return String(idx + 1) as '1' | '2' | '3' | '4';
  };

  return (
    <div
      role="dialog"
      aria-label="スキルチェンジ・スキル強化・スキルブック"
      data-testid="skill-panel-modal"
      className="bg-slate-950/96 border border-sky-500/60 rounded-2xl p-4 sm:p-5 w-[760px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl text-slate-100"
    >
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-800 pb-3 mb-3 shrink-0">
        <div>
          <h3 className="font-extrabold text-base sm:text-lg text-sky-300">
            ⚡ スキル管理（スキルチェンジ・強化・スキルブック）
          </h3>
          <div className="text-xs text-slate-400 font-mono-num mt-0.5">
            習得済みスキル:{' '}
            <strong className="text-white">
              {unlockedIds.length} / {ALL_ACTIVE_SKILLS.length}
            </strong>{' '}
            · 所持スキルブック:{' '}
            <strong className="text-indigo-300">{ownedBookTotal} 冊</strong> · 所持金:{' '}
            <strong className="text-amber-300">{player.gold.toLocaleString()} G</strong> · 精錬魔石:{' '}
            <strong className="text-purple-300">{player.stones} 個</strong>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseModal}
          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
        >
          閉じる [Esc]
        </button>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 mb-3 shrink-0">
        <button
          type="button"
          data-testid="skill-tab-change"
          onClick={() => setActiveTab('change')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
            activeTab === 'change'
              ? 'bg-sky-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          🔄 スキルチェンジ ({unlockedActiveSkills.length})
        </button>
        <button
          type="button"
          data-testid="skill-tab-enhance"
          onClick={() => setActiveTab('enhance')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
            activeTab === 'enhance'
              ? 'bg-amber-500 text-slate-950 shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          ⚡ スキル強化 (上限Lv.{SKILL_MAX_LEVEL})
        </button>
        <button
          type="button"
          data-testid="skill-tab-books"
          onClick={() => setActiveTab('books')}
          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
            activeTab === 'books'
              ? 'bg-indigo-500 text-white shadow'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          📖 スキルブック ({ownedBookTotal}冊)
        </button>
      </div>

      {/* TAB 1: Skill Change (Strictly Unlocked Skills Only) */}
      {activeTab === 'change' && (
        <div className="overflow-y-auto space-y-3 pr-1 flex-1">
          {/* Active 4 Slots */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-xs font-bold text-amber-300 mb-2">
              変更先スロットを選択（現在: スロット [{selectedSlot}]）
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['1', '2', '3', '4'] as const).map((slot, idx) => {
                const skill = equippedSkills[idx];
                const lv = getSkillLevel(player, skill.id);
                const eff = getEffectiveSkillStats(player, skill);
                const active = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    data-testid={`skill-slot-select-${slot}`}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-lg border p-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-sky-400 bg-sky-950/60'
                        : 'border-slate-800 bg-slate-950/90 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-mono-num font-extrabold text-sky-300">[{slot}]</span>
                      <span className="font-mono-num text-amber-300 font-bold">Lv.{lv}</span>
                    </div>
                    <div className="text-xs font-extrabold text-white truncate">{skill.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono-num mt-0.5">
                      威力 {eff.baseDmg} · CT {eff.cooldownSec}s
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unlocked Skills Assignable List */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-white">
                習得済みスキル一覧（初期4種＋スキルブック習得分）
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('books')}
                className="text-[11px] text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
              >
                未習得スキルをスキルブックで増やす →
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              初期状態では <strong>聖剣斬り・神聖裁き・絶対零度・神聖領域</strong> の4種のみ使用可能です。新しいスキルはモンスター・ボス討伐でスキルブックを入手し習得すると解放されます。
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {unlockedActiveSkills.map((skill) => {
                const lv = getSkillLevel(player, skill.id);
                const eff = getEffectiveSkillStats(player, skill);
                const equippedInSlot = getEquippedSlotForSkill(skill.id);
                const isStarter = (STARTER_SKILL_IDS as readonly string[]).includes(skill.id);
                const accent = hexToCss(skill.colorHex);
                return (
                  <div
                    key={skill.id}
                    className="rounded-lg border border-slate-800 bg-slate-950/90 p-2.5 flex flex-col justify-between gap-2"
                    style={{ borderLeftWidth: 4, borderLeftColor: accent }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white truncate">
                          {skill.name}
                        </span>
                        <span className="text-[10px] font-mono-num text-amber-300 shrink-0">
                          Lv.{lv} {isStarter ? '· 初期' : '· 習得済'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {skill.fullName} — {skill.roleClue}
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono-num mt-1">
                        威力 {eff.baseDmg} · 体幹 {eff.staggerDmg} · MP {eff.mpCost} · CT {eff.cooldownSec}s
                        {eff.healAmount > 0 ? ` · 回復 +${eff.healAmount}` : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`equip-skill-btn-${skill.id}`}
                      onClick={() => onChangeSkillSlot(selectedSlot, skill.id)}
                      className={`w-full min-h-[32px] rounded-lg text-[11px] font-bold cursor-pointer transition ${
                        equippedInSlot === selectedSlot
                          ? 'bg-emerald-700/60 text-emerald-200 border border-emerald-500/50'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {equippedInSlot === selectedSlot
                        ? `スロット[${selectedSlot}]にセット中`
                        : equippedInSlot
                        ? `スロット[${equippedInSlot}]と入替して[${selectedSlot}]へ`
                        : `スロット[${selectedSlot}]にセット`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Skill Enhancement (Normal Attack + Unlocked Skills Only) */}
      {activeTab === 'enhance' && (
        <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
          <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-[11px] text-slate-300">
            習得済みスキルと通常攻撃（Eキー・CT 0.5秒）を最大 Lv.{SKILL_MAX_LEVEL} まで強化できます。未習得スキルはスキルブック習得後に強化可能になります。
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {enhanceableSkills.map((skill) => {
              const lv = getSkillLevel(player, skill.id);
              const eff = getEffectiveSkillStats(player, skill);
              const cost = getSkillEnhanceCost(lv);
              const canAfford =
                !cost.isMax && player.gold >= cost.goldCost && player.stones >= cost.stoneCost;
              const isNormal = skill.id === NORMAL_ATTACK_SKILL.id;

              return (
                <div
                  key={skill.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">
                        {isNormal ? '⚔️ ' : ''}
                        {skill.name}
                      </span>
                      <span className="text-xs font-mono-num font-bold text-amber-300">
                        Lv.{lv} / {SKILL_MAX_LEVEL}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{skill.roleClue}</div>
                    <div className="text-[11px] text-slate-200 font-mono-num mt-1.5">
                      威力 {eff.baseDmg} · 体幹 {eff.staggerDmg} · CT {eff.cooldownSec}秒 · 範囲 {eff.radius}m
                    </div>
                  </div>

                  {cost.isMax ? (
                    <div className="text-center py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                      MAX到達
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid={`enhance-skill-btn-${skill.id}`}
                      disabled={!canAfford}
                      onClick={() => onEnhanceSkill(skill.id)}
                      className="w-full min-h-[34px] rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-[11px] font-extrabold font-mono-num cursor-pointer transition"
                    >
                      強化する ({cost.goldCost.toLocaleString()} G + 魔石{cost.stoneCost})
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Skill Books (50 New Varieties + Classic Extra Skill Books) */}
      {activeTab === 'books' && (
        <div className="flex flex-col flex-1 min-h-0 space-y-2.5">
          {/* Drop Rate Guide */}
          <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/25 px-3 py-2 text-[11px] text-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span>
              <strong>ドロップ率：</strong> 通常モンスター <strong className="text-sky-300">1%</strong> · BOSS{' '}
              <strong className="text-amber-300">5%</strong> · レイドボス{' '}
              <strong className="text-rose-300">7%</strong> · ボスラッシュ <strong className="text-slate-400">0%（対象外）</strong>
            </span>
            <span className="font-mono-num text-indigo-300 font-bold">
              全{SKILL_BOOK_CATALOG.length}種（新規50種追加）
            </span>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: `すべて (${SKILL_BOOK_CATALOG.length})` },
                { id: 'owned', label: `所持中 (${ownedBookTotal})` },
                { id: 'unlearned', label: '未習得' },
                { id: 'learned', label: '習得済み' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookFilter(f.id)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  bookFilter === f.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}

            <select
              value={elementFilter}
              onChange={(e) => setElementFilter(e.target.value as 'all' | SkillBookElement)}
              aria-label="属性フィルター"
              className="min-h-[32px] rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
            >
              <option value="all">全属性</option>
              {(Object.keys(SKILL_BOOK_ELEMENT_META) as SkillBookElement[]).map((el) => (
                <option key={el} value={el}>
                  {SKILL_BOOK_ELEMENT_META[el].icon} {SKILL_BOOK_ELEMENT_META[el].label}
                </option>
              ))}
            </select>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="スキル名・効果で検索..."
              className="flex-1 min-w-[150px] min-h-[32px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          {/* Skill Book Catalog List */}
          <div className="overflow-y-auto flex-1 space-y-1.5 pr-1">
            {filteredBooks.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                条件に一致するスキルブックはありません。
              </div>
            ) : (
              filteredBooks.map((book) => {
                const owned = player.skillBooks?.[book.skillId] || 0;
                const unlocked = isSkillUnlocked(player, book.skillId);
                const elMeta = SKILL_BOOK_ELEMENT_META[book.element];

                return (
                  <div
                    key={book.skillId}
                    className={`rounded-lg border px-3 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs ${
                      owned > 0
                        ? 'border-indigo-400/60 bg-indigo-950/30'
                        : unlocked
                        ? 'border-emerald-500/35 bg-slate-900/80'
                        : 'border-slate-800 bg-slate-950/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-white">
                          {elMeta.icon} {book.skill.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {elMeta.label} · {book.rarity}
                        </span>
                        {unlocked ? (
                          <span className="text-[10px] font-bold text-emerald-300">習得済み</span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-500">未習得</span>
                        )}
                        {owned > 0 && (
                          <span className="text-[11px] font-mono-num font-extrabold text-amber-300">
                            所持 ×{owned}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {book.skill.fullName} — {book.skill.roleClue}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-num mt-0.5">
                        威力 {book.skill.baseDmg} · 体幹 {book.skill.staggerDmg} · MP {book.skill.mpCost} · CT{' '}
                        {book.skill.cooldownSec}s · 範囲 {book.skill.radius}m
                        {book.skill.healAmount ? ` · 回復 +${book.skill.healAmount}` : ''}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {owned > 0 ? (
                        <button
                          type="button"
                          data-testid={`learn-skillbook-btn-${book.skillId}`}
                          onClick={() => onLearnSkillBook(book.skillId)}
                          className={`min-h-[34px] px-3 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                            unlocked
                              ? 'bg-slate-800 hover:bg-slate-700 text-amber-200'
                              : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow'
                          }`}
                        >
                          {unlocked ? '研究分解 (+魔石2 / +300G)' : '📖 習得する'}
                        </button>
                      ) : unlocked ? (
                        <span className="text-[11px] text-emerald-400 font-bold px-2">使用可能</span>
                      ) : (
                        <span className="text-[11px] text-slate-500 px-2">ドロップ待ち</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
