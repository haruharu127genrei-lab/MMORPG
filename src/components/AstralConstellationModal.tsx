import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Sword,
  X,
} from 'lucide-react';
import type {
  PlayerState,
  TreasureCompassInfo,
  TreasureMapRarity,
} from '../game/rules';
import {
  CONSTELLATION_BRANCH_META,
  CONSTELLATION_EDGES,
  CONSTELLATION_NODES,
  TREASURE_MAP_META,
  computeConstellationBonuses,
  getAvailableConstellationPoints,
  getConstellationRespecCost,
  getConstellationState,
  getEarnedConstellationPoints,
  getSpentConstellationPoints,
  getTreasureHuntState,
  isConstellationNodePrerequisitesMet,
} from '../game/rules';

interface AstralConstellationModalProps {
  player: PlayerState;
  initialTab?: 'constellation' | 'treasure';
  compassInfo: TreasureCompassInfo | null;
  onClose: () => void;
  onBackToMenu?: () => void;
  onUpgradeNode: (nodeId: string) => void;
  onRespec: () => void;
  onStartHunt: (rarity: TreasureMapRarity) => void;
  onAbandonHunt: () => void;
  onBuyCommonMap: () => void;
  onSynthesizeMap: (fromRarity: 'common' | 'rare') => void;
}

const BRANCH_HEX: Record<string, string> = {
  origin: '#fde047',
  crimson: '#f43f5e',
  azure: '#38bdf8',
  golden: '#f59e0b',
};

export const AstralConstellationModal: React.FC<AstralConstellationModalProps> = ({
  player,
  initialTab = 'constellation',
  compassInfo,
  onClose,
  onBackToMenu,
  onUpgradeNode,
  onRespec,
  onStartHunt,
  onAbandonHunt,
  onBuyCommonMap,
  onSynthesizeMap,
}) => {
  const [activeTab, setActiveTab] = useState<'constellation' | 'treasure'>(initialTab);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('origin_star');
  const [confirmRespec, setConfirmRespec] = useState(false);

  const cState = useMemo(() => getConstellationState(player), [player]);
  const tState = useMemo(() => getTreasureHuntState(player), [player]);
  const bonuses = useMemo(() => computeConstellationBonuses(player), [player]);

  const earnedPts = getEarnedConstellationPoints(player);
  const spentPts = getSpentConstellationPoints(cState);
  const availablePts = getAvailableConstellationPoints(player);
  const respecCost = getConstellationRespecCost(player);

  const selectedNode =
    CONSTELLATION_NODES.find((n) => n.id === selectedNodeId) || CONSTELLATION_NODES[0];
  const selectedRank = cState.nodeRanks[selectedNode.id] || 0;
  const selectedPrereqMet = isConstellationNodePrerequisitesMet(cState, selectedNode);
  const selectedIsMax = selectedRank >= selectedNode.maxRank;
  const canUpgradeSelected =
    !selectedIsMax && selectedPrereqMet && availablePts >= selectedNode.costPerRank;

  const nodeMap = useMemo(() => {
    const m = new Map<string, (typeof CONSTELLATION_NODES)[number]>();
    for (const n of CONSTELLATION_NODES) m.set(n.id, n);
    return m;
  }, []);

  const activeBonusSummary = useMemo(() => {
    const items: Array<{ label: string; value: string }> = [];
    if (bonuses.atkPct > 0) items.push({ label: '攻撃力', value: `+${bonuses.atkPct}%` });
    if (bonuses.critBonus > 0) items.push({ label: '会心率', value: `+${bonuses.critBonus}%` });
    if (bonuses.critDamagePct > 0) items.push({ label: '会心ダメージ', value: `+${bonuses.critDamagePct}%` });
    if (bonuses.bossDamagePct > 0) items.push({ label: 'ボス与ダメージ', value: `+${bonuses.bossDamagePct}%` });
    if (bonuses.staggerPct > 0) items.push({ label: '体幹・部位破壊', value: `+${bonuses.staggerPct}%` });
    if (bonuses.maxHpPct > 0) items.push({ label: '最大HP', value: `+${bonuses.maxHpPct}%` });
    if (bonuses.maxMpPct > 0) items.push({ label: '最大MP', value: `+${bonuses.maxMpPct}%` });
    if (bonuses.cooldownReductionPct > 0) items.push({ label: 'スキルCT短縮', value: `-${bonuses.cooldownReductionPct}%` });
    if (bonuses.damageTakenReductionPct > 0) items.push({ label: '被ダメージ軽減', value: `-${bonuses.damageTakenReductionPct}%` });
    if (bonuses.healPowerPct > 0) items.push({ label: '回復効果', value: `+${bonuses.healPowerPct}%` });
    if (bonuses.killHealPct > 0) items.push({ label: '撃破時HP回復', value: `+${bonuses.killHealPct}%` });
    if (bonuses.moveSpeedPct > 0) items.push({ label: '移動速度', value: `+${bonuses.moveSpeedPct}%` });
    if (bonuses.goldGainPct > 0) items.push({ label: '獲得ゴールド', value: `+${bonuses.goldGainPct}%` });
    if (bonuses.expGainPct > 0) items.push({ label: '獲得EXP', value: `+${bonuses.expGainPct}%` });
    if (bonuses.dropRatePct > 0) items.push({ label: 'ドロップ期待値', value: `+${bonuses.dropRatePct}%` });
    if (bonuses.mapDropPct > 0) items.push({ label: '古地図ドロップ', value: `+${bonuses.mapDropPct}%` });
    if (bonuses.treasureGoldPct > 0) items.push({ label: '発掘ゴールド', value: `+${bonuses.treasureGoldPct}%` });
    return items;
  }, [bonuses]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-5 pointer-events-auto overscroll-contain touch-pan-y modal-dialog-shell"
      role="dialog"
      aria-modal="true"
      aria-label="星見の天文台・星座スキルツリーと古地図トレジャーハント"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-amber-400/30 bg-[#0b1124] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-4 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-wide text-slate-50">
              星見の天文台・星盤と秘宝探索
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span>星輝ポイント残 {availablePts}pt</span>
              <span aria-hidden="true">·</span>
              <span>累計 {earnedPts}pt (Lv連動 + 発掘ボーナス {cState.bonusPoints}pt)</span>
              <span aria-hidden="true">·</span>
              <span>秘宝発掘 {tState.totalExcavated}回</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Segmented Tab Controls */}
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#060a16] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('constellation')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'constellation'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                <span>星座スキルツリー</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('treasure')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'treasure'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>古地図トレジャーハント</span>
              </button>
            </div>

            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="flex h-9 px-3 items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>戻る</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#121a33] text-slate-300 hover:border-white/25 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-5">
          {activeTab === 'constellation' ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Interactive SVG Constellation Chart */}
              <div className="lg:col-span-7 flex flex-col">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-rose-300">
                      <Sword className="h-3.5 w-3.5" />
                      紅蓮の戦神座
                    </span>
                    <span className="flex items-center gap-1.5 text-sky-300">
                      <Shield className="h-3.5 w-3.5" />
                      蒼穹の守護座
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <Compass className="h-3.5 w-3.5" />
                      黄金の探究座
                    </span>
                  </div>
                  <span className="tabular-nums">
                    解放ノード {bonuses.unlockedNodeCount} / {CONSTELLATION_NODES.length}
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#060a17]">
                  <svg
                    viewBox="0 0 600 440"
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label="星座スキルツリー星図"
                  >
                    <defs>
                      <radialGradient id="astralBgGlow" cx="50%" cy="49%" r="55%">
                        <stop offset="0%" stopColor="#1e2952" stopOpacity="0.6" />
                        <stop offset="65%" stopColor="#091024" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#040712" stopOpacity="1" />
                      </radialGradient>
                    </defs>

                    <rect x="0" y="0" width="600" height="440" fill="url(#astralBgGlow)" />

                    {/* Astrolabe Reference Rings */}
                    <circle cx="300" cy="215" r="76" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
                    <circle cx="300" cy="215" r="148" fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 6" />
                    <circle cx="300" cy="215" r="218" fill="none" stroke="rgba(245,196,81,0.08)" />

                    {/* Subtle Static Background Starfield */}
                    {[
                      [42, 34], [118, 28], [244, 46], [358, 36], [492, 30], [562, 54],
                      [32, 270], [88, 342], [148, 412], [462, 416], [546, 338], [574, 246],
                      [262, 118], [336, 118], [278, 362], [322, 362],
                    ].map(([sx, sy], i) => (
                      <circle
                        key={i}
                        cx={sx}
                        cy={sy}
                        r={i % 3 === 0 ? 1.4 : 0.9}
                        fill="rgba(226,232,240,0.35)"
                      />
                    ))}

                    {/* Constellation Connecting Edges */}
                    {CONSTELLATION_EDGES.map((edge) => {
                      const fromNode = nodeMap.get(edge.from);
                      const toNode = nodeMap.get(edge.to);
                      if (!fromNode || !toNode) return null;
                      const fromRank = cState.nodeRanks[edge.from] || 0;
                      const toRank = cState.nodeRanks[edge.to] || 0;
                      const activeEdge = fromRank > 0 && toRank > 0;
                      const reachableEdge = fromRank > 0 && toRank === 0;
                      const color = BRANCH_HEX[edge.branch] || '#94a3b8';

                      return (
                        <line
                          key={`${edge.from}-${edge.to}`}
                          x1={fromNode.x}
                          y1={fromNode.y}
                          x2={toNode.x}
                          y2={toNode.y}
                          stroke={activeEdge ? color : reachableEdge ? 'rgba(226,232,240,0.38)' : 'rgba(148,163,184,0.16)'}
                          strokeWidth={activeEdge ? 2.6 : 1.4}
                          strokeDasharray={activeEdge ? undefined : '4 4'}
                        />
                      );
                    })}

                    {/* Constellation Nodes */}
                    {CONSTELLATION_NODES.map((node) => {
                      const rank = cState.nodeRanks[node.id] || 0;
                      const isUnlocked = rank > 0;
                      const isMax = rank >= node.maxRank;
                      const isPrereqMet = isConstellationNodePrerequisitesMet(cState, node);
                      const canUpgrade = !isMax && isPrereqMet && availablePts >= node.costPerRank;
                      const isSelected = node.id === selectedNode.id;
                      const accent = BRANCH_HEX[node.branch] || '#f8fafc';
                      const r = node.isKeystone ? 22 : node.id === 'origin_star' ? 21 : 16;

                      return (
                        <g
                          key={node.id}
                          transform={`translate(${node.x}, ${node.y})`}
                          onClick={() => setSelectedNodeId(node.id)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label={`${node.name} ランク ${rank}/${node.maxRank}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedNodeId(node.id);
                            }
                          }}
                        >
                          {/* Selection Halo */}
                          {isSelected && (
                            <circle
                              r={r + 6}
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth="1.6"
                              strokeOpacity="0.9"
                            />
                          )}

                          {/* Node Shape: Diamond for Keystone, Circle for Standard */}
                          {node.isKeystone ? (
                            <polygon
                              points={`0,${-r} ${r},0 0,${r} ${-r},0`}
                              fill={isUnlocked ? accent : canUpgrade ? '#1c2541' : '#0f172a'}
                              fillOpacity={isUnlocked ? 0.28 : 1}
                              stroke={isUnlocked || canUpgrade ? accent : '#475569'}
                              strokeWidth={isSelected ? 2.5 : isUnlocked ? 2.2 : 1.4}
                            />
                          ) : (
                            <circle
                              r={r}
                              fill={isUnlocked ? accent : canUpgrade ? '#1a2442' : '#0f172a'}
                              fillOpacity={isUnlocked ? 0.25 : 1}
                              stroke={isUnlocked || canUpgrade ? accent : '#475569'}
                              strokeWidth={isSelected ? 2.5 : isUnlocked ? 2.2 : 1.4}
                            />
                          )}

                          {/* Inner Star Core */}
                          <circle
                            r={isUnlocked ? 4.5 : 2.5}
                            fill={isUnlocked ? accent : canUpgrade ? '#e2e8f0' : '#475569'}
                          />

                          {/* Rank Label inside/below */}
                          <text
                            y={r + 13}
                            textAnchor="middle"
                            fill={isUnlocked ? '#f8fafc' : isPrereqMet ? '#cbd5e1' : '#64748b'}
                            fontSize="10"
                            fontWeight={isSelected || isUnlocked ? '700' : '500'}
                          >
                            {node.shortLabel}
                          </text>
                          <text
                            y={r + 24}
                            textAnchor="middle"
                            fill={isMax ? '#fde047' : isUnlocked ? accent : '#64748b'}
                            fontSize="9"
                            fontWeight="600"
                          >
                            {rank}/{node.maxRank}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Branch Legend Footer */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>ノードをクリックして詳細確認・強化できます（菱形は最奥キーストーン）</span>
                  <span className="tabular-nums text-slate-300">
                    消費済 {spentPts}pt / 残り {availablePts}pt
                  </span>
                </div>
              </div>

              {/* Right: Node Inspector & Active Bonus Summary */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5 border-t border-white/10 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className={CONSTELLATION_BRANCH_META[selectedNode.branch].textClass}>
                      {CONSTELLATION_BRANCH_META[selectedNode.branch].name}
                      {selectedNode.isKeystone ? ' · キーストーン' : ''}
                    </span>
                    <span className="tabular-nums text-slate-300">
                      Rank {selectedRank} / {selectedNode.maxRank}
                    </span>
                  </div>

                  <h3 className="mt-1 text-xl font-semibold text-white">
                    {selectedNode.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {selectedNode.description}
                  </p>

                  {/* Explicit Status Line (No Color-Only Signaling) */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-white/10 py-3 text-xs tabular-nums">
                    <span className="text-slate-400">状態:</span>
                    <span
                      className={
                        selectedIsMax
                          ? 'font-semibold text-amber-300'
                          : canUpgradeSelected
                            ? 'font-semibold text-emerald-300'
                            : 'font-medium text-slate-400'
                      }
                    >
                      {selectedIsMax
                        ? '最大ランク到達済'
                        : !selectedPrereqMet
                          ? '前提ノード未解放'
                          : availablePts < selectedNode.costPerRank
                            ? `星輝ポイント不足（必要 ${selectedNode.costPerRank}pt）`
                            : `強化可能（必要 ${selectedNode.costPerRank}pt）`}
                    </span>
                    {!selectedPrereqMet && selectedNode.prerequisites.length > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-slate-400">
                          条件:{' '}
                          {selectedNode.prerequisites
                            .map((id) => nodeMap.get(id)?.name || id)
                            .join(selectedNode.prereqMode === 'any' ? ' または ' : ' かつ ')}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Primary Action Button */}
                  <div className="mt-4">
                    <button
                      type="button"
                      disabled={!canUpgradeSelected}
                      onClick={() => onUpgradeNode(selectedNode.id)}
                      className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                        canUpgradeSelected
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
                          : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {selectedIsMax
                        ? '最大ランク到達済み'
                        : `この星座を強化する（星輝ポイント -${selectedNode.costPerRank}pt）`}
                    </button>
                  </div>

                  {/* Active Passive Totals */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                      <span>発動中の星盤パッシブ合計</span>
                      <span className="tabular-nums">合計 {bonuses.totalRanks} ランク</span>
                    </div>
                    {activeBonusSummary.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500">
                        まだ解放された星座パッシブがありません。中央の『起源の星・エセリア』から解放を始めましょう。
                      </p>
                    ) : (
                      <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                        {activeBonusSummary.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between border-b border-white/5 py-1"
                          >
                            <span className="text-slate-400">{item.label}</span>
                            <span className="font-semibold text-amber-200 tabular-nums">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {(bonuses.hasAstralEchoKeystone ||
                      bonuses.hasStarlightWardKeystone ||
                      bonuses.hasFortuneCompassKeystone) && (
                      <div className="mt-3 space-y-1 text-xs text-amber-200">
                        {bonuses.hasAstralEchoKeystone && (
                          <div>発動キーストーン: 星辰追撃（会心時+22%追撃）</div>
                        )}
                        {bonuses.hasStarlightWardKeystone && (
                          <div>発動キーストーン: 不屈の星盾（危機時HP12%＆MP25回復）</div>
                        )}
                        {bonuses.hasFortuneCompassKeystone && (
                          <div>発動キーストーン: 秘宝の羅針盤（発掘魔晶石+2＆高レアUP）</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Respec Footer */}
                <div className="border-t border-white/10 pt-4">
                  {!confirmRespec ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400 tabular-nums">
                        全ポイント振り直し ({respecCost.toLocaleString()} G)
                      </span>
                      <button
                        type="button"
                        disabled={spentPts <= 0 || player.gold < respecCost}
                        onClick={() => setConfirmRespec(true)}
                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          spentPts > 0 && player.gold >= respecCost
                            ? 'border-white/15 bg-[#121a33] text-slate-200 hover:border-amber-400/50 cursor-pointer'
                            : 'border-white/5 bg-slate-900/50 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>星盤リセット</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-amber-200 tabular-nums">
                        {respecCost.toLocaleString()} G で全 {spentPts}pt を返還しますか？
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmRespec(false)}
                          className="rounded-md border border-white/15 px-3 py-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          キャンセル
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onRespec();
                            setConfirmRespec(false);
                          }}
                          className="rounded-md bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500 cursor-pointer"
                        >
                          リセット実行
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Tab 2: Ancient Map Treasure Hunt */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-5">
                {/* Active Hunt Status */}
                <div className="rounded-xl border border-white/10 bg-[#080d1c] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-amber-300">
                      現在の秘宝探索ステータス
                    </span>
                    {tState.activeHunt && (
                      <span className="text-xs text-slate-400 tabular-nums">
                        {TREASURE_MAP_META[tState.activeHunt.rarity].shortName}
                      </span>
                    )}
                  </div>

                  {tState.activeHunt ? (
                    <div className="mt-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-semibold text-white">
                          目的地: {tState.activeHunt.biomeName}
                        </h3>
                        {compassInfo && (
                          <span className="text-sm font-semibold text-amber-300 tabular-nums">
                            {compassInfo.cardinalDir}へ {compassInfo.distanceMeters}m · {compassInfo.heatLabel}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        手掛かり: {tState.activeHunt.hintText}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <span className="text-xs text-slate-400">
                          38m以内で3D光の柱が出現、5m以内で [F] キーまたはボタンで発掘できます。
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap"
                          >
                            フィールドへ戻る
                          </button>
                          <button
                            type="button"
                            onClick={onAbandonHunt}
                            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200 cursor-pointer whitespace-nowrap"
                          >
                            探索を破棄
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-slate-400">
                      現在進行中の探索はありません。下の所持古地図から1枚を選んで解読すると、3Dワールド上に秘宝の座標とコンパスが表示されます。
                    </p>
                  )}
                </div>

                {/* Owned Maps List */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                    <span>所持している古地図（討伐・釣り・購入で入手）</span>
                    <span className="tabular-nums text-slate-300">
                      所持ゴールド: {player.gold.toLocaleString()} G
                    </span>
                  </div>

                  <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#080d1c]">
                    {(['common', 'rare', 'mythic'] as TreasureMapRarity[]).map((rarity) => {
                      const meta = TREASURE_MAP_META[rarity];
                      const count = tState.maps[rarity] || 0;
                      const canStart = count > 0 && !tState.activeHunt;
                      const canSynth =
                        (rarity === 'common' || rarity === 'rare') && count >= 3;

                      return (
                        <div
                          key={rarity}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-semibold ${meta.textClass}`}>
                                {meta.name}
                              </span>
                              <span aria-hidden="true" className="text-slate-600">·</span>
                              <span className="text-xs font-semibold text-white tabular-nums">
                                所持 {count}枚
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                              {meta.desc}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {rarity === 'common' && (
                              <button
                                type="button"
                                disabled={player.gold < (meta.buyPriceGold || 2500)}
                                onClick={onBuyCommonMap}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                                  player.gold >= (meta.buyPriceGold || 2500)
                                    ? 'border-white/15 bg-[#121a33] text-slate-200 hover:border-amber-400/50 cursor-pointer'
                                    : 'border-white/5 bg-slate-900/50 text-slate-600 cursor-not-allowed'
                                }`}
                              >
                                購入 ({(meta.buyPriceGold || 2500).toLocaleString()} G)
                              </button>
                            )}

                            {(rarity === 'common' || rarity === 'rare') && (
                              <button
                                type="button"
                                disabled={!canSynth}
                                onClick={() => onSynthesizeMap(rarity)}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                                  canSynth
                                    ? 'border-sky-400/40 bg-sky-950/50 text-sky-200 hover:bg-sky-900/60 cursor-pointer'
                                    : 'border-white/5 bg-slate-900/50 text-slate-600 cursor-not-allowed'
                                }`}
                              >
                                3枚→上位合成
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={!canStart}
                              onClick={() => onStartHunt(rarity)}
                              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                                canStart
                                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer'
                                  : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              探索を開始
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Guide & Milestones */}
              <div className="lg:col-span-5 flex flex-col gap-5 border-t border-white/10 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>発掘実績＆星輝ポイント連動</span>
                  </h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-slate-400">累計秘宝発掘回数</span>
                      <span className="font-semibold text-white tabular-nums">
                        {tState.totalExcavated} 回
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-slate-400">神話・古地図 発掘回数</span>
                      <span className="font-semibold text-rose-300 tabular-nums">
                        {tState.mythicExcavated} 回
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-slate-400">発掘ボーナス星輝ポイント</span>
                      <span className="font-semibold text-amber-300 tabular-nums">
                        +{cState.bonusPoints} pt
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  <div className="font-semibold text-slate-100">獲得できる主な秘宝報酬</div>
                  <p className="text-slate-400">
                    ・累計2回発掘するごとに <span className="text-amber-200">星輝ポイント +1pt</span>（神話古地図は毎回確定 +1pt）
                  </p>
                  <p className="text-slate-400">
                    ・星辰の魔晶石・精錬魔石・装備の欠片・限定名の高ランク装備（神話地図は SSSS〜レジェンド級）
                  </p>
                  <p className="text-slate-400">
                    ・累計3回発掘で称号≪秘宝を導く星詠み師≫、神話発掘で≪星辰秘宝の開拓者≫を解放
                  </p>
                  <p className="text-slate-400">
                    ・黄金の探究座キーストーン『秘宝の羅針盤』解放中は、発掘ごとに星辰の魔晶石がさらに+2個追加されます
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
