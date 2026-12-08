import type {
  EquipmentItem,
  EquipmentRarityId,
  EquipmentSlot,
  PlayerState,
} from './rules';

export type ConstellationBranchId = 'origin' | 'crimson' | 'azure' | 'golden';

export interface ConstellationNodeDefinition {
  id: string;
  branch: ConstellationBranchId;
  name: string;
  shortLabel: string;
  description: string;
  maxRank: number;
  costPerRank: number;
  isKeystone?: boolean;
  prerequisites: string[];
  prereqMode?: 'all' | 'any';
  x: number; // SVG viewBox 0..600
  y: number; // SVG viewBox 0..440
  perRank: {
    atkPct?: number;
    critBonus?: number;
    critDamagePct?: number;
    bossDamagePct?: number;
    staggerPct?: number;
    maxHpPct?: number;
    maxMpPct?: number;
    cooldownReductionPct?: number;
    damageTakenReductionPct?: number;
    healPowerPct?: number;
    killHealPct?: number;
    moveSpeedPct?: number;
    goldGainPct?: number;
    expGainPct?: number;
    dropRatePct?: number;
    mapDropPct?: number;
    treasureGoldPct?: number;
  };
}

export interface ConstellationState {
  nodeRanks: Record<string, number>;
  bonusPoints: number;
  respecCount: number;
}

export interface ConstellationBonuses {
  atkPct: number;
  critBonus: number;
  critDamagePct: number;
  bossDamagePct: number;
  staggerPct: number;
  maxHpPct: number;
  maxMpPct: number;
  cooldownReductionPct: number;
  damageTakenReductionPct: number;
  healPowerPct: number;
  killHealPct: number;
  moveSpeedPct: number;
  goldGainPct: number;
  expGainPct: number;
  dropRatePct: number;
  mapDropPct: number;
  treasureGoldPct: number;
  hasAstralEchoKeystone: boolean;
  hasStarlightWardKeystone: boolean;
  hasFortuneCompassKeystone: boolean;
  unlockedNodeCount: number;
  totalRanks: number;
}

export type TreasureMapRarity = 'common' | 'rare' | 'mythic';

export interface ActiveTreasureHunt {
  id: string;
  rarity: TreasureMapRarity;
  biomeName: string;
  hintText: string;
  x: number;
  z: number;
  startedAt: string;
}

export interface TreasureHuntState {
  maps: Record<TreasureMapRarity, number>;
  activeHunt: ActiveTreasureHunt | null;
  totalExcavated: number;
  mythicExcavated: number;
  claimedStarterMap: boolean;
}

export interface TreasureCompassInfo {
  distanceMeters: number;
  worldAngleRad: number;
  relativeArrowDeg: number;
  cardinalDir: string;
  heatLevel: 'cold' | 'warm' | 'hot' | 'buried';
  heatLabel: string;
  canDig: boolean;
  isVisibleIn3D: boolean;
}

export const DEFAULT_CONSTELLATION_STATE: ConstellationState = {
  nodeRanks: {},
  bonusPoints: 0,
  respecCount: 0,
};

export const DEFAULT_TREASURE_HUNT_STATE: TreasureHuntState = {
  maps: { common: 1, rare: 0, mythic: 0 },
  activeHunt: null,
  totalExcavated: 0,
  mythicExcavated: 0,
  claimedStarterMap: true,
};

export const TREASURE_MAP_META: Record<
  TreasureMapRarity,
  {
    name: string;
    shortName: string;
    desc: string;
    buyPriceGold?: number;
    accentClass: string;
    textClass: string;
    beaconColorHex: number;
  }
> = {
  common: {
    name: '古びた宝の地図',
    shortName: '並・古地図',
    desc: 'サンクチュアリ各地に眠る旅人の秘宝を示す羊皮紙。魔石・装備・星辰の魔晶石を発見できる。',
    buyPriceGold: 2500,
    accentClass: 'border-amber-400/50 bg-amber-950/35',
    textClass: 'text-amber-300',
    beaconColorHex: 0xf59e0b,
  },
  rare: {
    name: '銀刻の秘宝地図',
    shortName: '希少・古地図',
    desc: '古代王国の宝物庫の位置が記された銀の星図。高ランク装備や星輝ポイント獲得の好機。',
    accentClass: 'border-sky-400/60 bg-sky-950/40',
    textClass: 'text-sky-300',
    beaconColorHex: 0x38bdf8,
  },
  mythic: {
    name: '星辰の神話古地図',
    shortName: '神話・古地図',
    desc: '星神の遺産が眠る禁断の座標。星辰の魔晶石・レジェンド級装備・星輝ポイント+1が確定！',
    accentClass: 'border-rose-400/70 bg-rose-950/45',
    textClass: 'text-rose-300',
    beaconColorHex: 0xf43f5e,
  },
};

export const CONSTELLATION_BRANCH_META: Record<
  ConstellationBranchId,
  {
    name: string;
    subtitle: string;
    strokeHex: string;
    glowHex: string;
    textClass: string;
    borderClass: string;
  }
> = {
  origin: {
    name: '起源の星',
    subtitle: 'すべての星盤の起点',
    strokeHex: '#f8fafc',
    glowHex: '#fde047',
    textClass: 'text-amber-200',
    borderClass: 'border-amber-300/60',
  },
  crimson: {
    name: '紅蓮の戦神座',
    subtitle: '攻撃・会心・ボス特効',
    strokeHex: '#f43f5e',
    glowHex: '#fb7185',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-400/60',
  },
  azure: {
    name: '蒼穹の守護座',
    subtitle: '耐久・CT短縮・回復',
    strokeHex: '#38bdf8',
    glowHex: '#7dd3fc',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-400/60',
  },
  golden: {
    name: '黄金の探究座',
    subtitle: '機動力・報酬・秘宝発掘',
    strokeHex: '#f59e0b',
    glowHex: '#fcd34d',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-400/60',
  },
};

export const CONSTELLATION_NODES: ConstellationNodeDefinition[] = [
  // Origin
  {
    id: 'origin_star',
    branch: 'origin',
    name: '起源の星・エセリア',
    shortLabel: '起源',
    description: '星盤の力を目覚めさせ、ATK+5%・最大HP+5%・最大MP+5%を獲得する。',
    maxRank: 1,
    costPerRank: 1,
    prerequisites: [],
    x: 300,
    y: 215,
    perRank: { atkPct: 5, maxHpPct: 5, maxMpPct: 5 },
  },

  // Crimson Vanguard (Top-Left)
  {
    id: 'crimson_might',
    branch: 'crimson',
    name: '覇王の剛腕',
    shortLabel: '剛腕',
    description: 'ランクごとに最終攻撃力を +4% 強化する。',
    maxRank: 5,
    costPerRank: 1,
    prerequisites: ['origin_star'],
    x: 222,
    y: 170,
    perRank: { atkPct: 4 },
  },
  {
    id: 'crimson_precision',
    branch: 'crimson',
    name: '必殺の炯眼',
    shortLabel: '炯眼',
    description: 'ランクごとに会心率を +2% 強化する。',
    maxRank: 4,
    costPerRank: 1,
    prerequisites: ['crimson_might'],
    x: 152,
    y: 196,
    perRank: { critBonus: 2 },
  },
  {
    id: 'crimson_lethality',
    branch: 'crimson',
    name: '斬星の刃',
    shortLabel: '斬星',
    description: 'ランクごとに会心ダメージ倍率を +10% 強化する。',
    maxRank: 4,
    costPerRank: 1,
    prerequisites: ['crimson_might'],
    x: 178,
    y: 112,
    perRank: { critDamagePct: 10 },
  },
  {
    id: 'crimson_boss_slayer',
    branch: 'crimson',
    name: '巨獣討滅',
    shortLabel: '討滅',
    description: 'ランクごとにボス・レイド・イベント強敵への与ダメージを +8% 強化する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['crimson_precision'],
    x: 94,
    y: 150,
    perRank: { bossDamagePct: 8 },
  },
  {
    id: 'crimson_stagger',
    branch: 'crimson',
    name: '破砕の星撃',
    shortLabel: '破砕',
    description: 'ランクごとに体幹・部位破壊ダメージを +12% 強化する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['crimson_lethality'],
    x: 120,
    y: 72,
    perRank: { staggerPct: 12 },
  },
  {
    id: 'crimson_keystone',
    branch: 'crimson',
    name: '星辰追撃',
    shortLabel: '星辰追撃',
    description: '【キーストーン】ATK+10%。会心発生時に星辰の追撃（追加ダメージ+22%）を発動する。',
    maxRank: 1,
    costPerRank: 3,
    isKeystone: true,
    prerequisites: ['crimson_boss_slayer', 'crimson_stagger'],
    prereqMode: 'any',
    x: 54,
    y: 94,
    perRank: { atkPct: 10, critDamagePct: 22 },
  },

  // Azure Aegis (Top-Right)
  {
    id: 'azure_vitality',
    branch: 'azure',
    name: '星鎧の加護',
    shortLabel: '星鎧',
    description: 'ランクごとに最大HPを +6% 増加させる。',
    maxRank: 5,
    costPerRank: 1,
    prerequisites: ['origin_star'],
    x: 378,
    y: 170,
    perRank: { maxHpPct: 6 },
  },
  {
    id: 'azure_mana',
    branch: 'azure',
    name: '蒼穹の魔泉',
    shortLabel: '魔泉',
    description: 'ランクごとに最大MPを +8% 増加させる。',
    maxRank: 4,
    costPerRank: 1,
    prerequisites: ['azure_vitality'],
    x: 448,
    y: 196,
    perRank: { maxMpPct: 8 },
  },
  {
    id: 'azure_haste',
    branch: 'azure',
    name: '星流の加速',
    shortLabel: '加速',
    description: 'ランクごとに全アクティブスキルのクールタイムを 4% 短縮する。',
    maxRank: 4,
    costPerRank: 1,
    prerequisites: ['azure_vitality'],
    x: 422,
    y: 112,
    perRank: { cooldownReductionPct: 4 },
  },
  {
    id: 'azure_guard',
    branch: 'azure',
    name: '不壊の星壁',
    shortLabel: '星壁',
    description: 'ランクごとにすべての被ダメージを 6% 軽減する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['azure_mana'],
    x: 506,
    y: 150,
    perRank: { damageTakenReductionPct: 6 },
  },
  {
    id: 'azure_sustain',
    branch: 'azure',
    name: '星光の再生',
    shortLabel: '再生',
    description: 'ランクごとに回復スキル効果 +10%、敵撃破時に最大HPの 3% を回復する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['azure_haste'],
    x: 480,
    y: 72,
    perRank: { healPowerPct: 10, killHealPct: 3 },
  },
  {
    id: 'azure_keystone',
    branch: 'azure',
    name: '不屈の星盾',
    shortLabel: '不屈星盾',
    description: '【キーストーン】被ダメージ常時-10%。HP35%以下になる強打を受けた際にHP12%＆MP25を即時回復する。',
    maxRank: 1,
    costPerRank: 3,
    isKeystone: true,
    prerequisites: ['azure_guard', 'azure_sustain'],
    prereqMode: 'any',
    x: 546,
    y: 94,
    perRank: { damageTakenReductionPct: 10, maxHpPct: 8 },
  },

  // Golden Seeker (Bottom)
  {
    id: 'golden_stride',
    branch: 'golden',
    name: '星風の疾駆',
    shortLabel: '疾駆',
    description: 'ランクごとにフィールド移動速度を +5% 引き上げる。',
    maxRank: 4,
    costPerRank: 1,
    prerequisites: ['origin_star'],
    x: 300,
    y: 286,
    perRank: { moveSpeedPct: 5 },
  },
  {
    id: 'golden_wealth',
    branch: 'golden',
    name: '黄金の導き',
    shortLabel: '黄金',
    description: 'ランクごとに敵撃破時の獲得ゴールドを +10% 増加させる。',
    maxRank: 5,
    costPerRank: 1,
    prerequisites: ['golden_stride'],
    x: 230,
    y: 326,
    perRank: { goldGainPct: 10 },
  },
  {
    id: 'golden_wisdom',
    branch: 'golden',
    name: '星詠みの叡智',
    shortLabel: '叡智',
    description: 'ランクごとに獲得経験値(EXP)を +10% 増加させる。',
    maxRank: 5,
    costPerRank: 1,
    prerequisites: ['golden_stride'],
    x: 370,
    y: 326,
    perRank: { expGainPct: 10 },
  },
  {
    id: 'golden_drop',
    branch: 'golden',
    name: '幸運の星屑',
    shortLabel: '幸運',
    description: 'ランクごとに装備・レア素材ドロップ期待値を +12% 強化する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['golden_wealth'],
    x: 215,
    y: 388,
    perRank: { dropRatePct: 12 },
  },
  {
    id: 'golden_cartographer',
    branch: 'golden',
    name: '古地図鑑定眼',
    shortLabel: '鑑定眼',
    description: 'ランクごとに古地図ドロップ率 +15%、秘宝発掘ゴールド +15% を付与する。',
    maxRank: 3,
    costPerRank: 2,
    prerequisites: ['golden_wisdom'],
    x: 385,
    y: 388,
    perRank: { mapDropPct: 15, treasureGoldPct: 15 },
  },
  {
    id: 'golden_keystone',
    branch: 'golden',
    name: '秘宝の羅針盤',
    shortLabel: '秘宝羅針',
    description: '【キーストーン】秘宝発掘時に星辰の魔晶石+2個が追加確定し、高レア装備の出現率が大幅上昇する。',
    maxRank: 1,
    costPerRank: 3,
    isKeystone: true,
    prerequisites: ['golden_drop', 'golden_cartographer'],
    prereqMode: 'any',
    x: 300,
    y: 406,
    perRank: { dropRatePct: 15, mapDropPct: 20, treasureGoldPct: 25 },
  },
];

export const CONSTELLATION_EDGES: Array<{ from: string; to: string; branch: ConstellationBranchId }> =
  CONSTELLATION_NODES.flatMap((node) =>
    node.prerequisites.map((prereqId) => ({
      from: prereqId,
      to: node.id,
      branch: node.branch,
    }))
  );

export function getConstellationState(player: PlayerState): ConstellationState {
  return {
    nodeRanks: { ...(player.constellationState?.nodeRanks || {}) },
    bonusPoints: Math.max(0, Math.floor(player.constellationState?.bonusPoints || 0)),
    respecCount: Math.max(0, Math.floor(player.constellationState?.respecCount || 0)),
  };
}

export function getTreasureHuntState(player: PlayerState): TreasureHuntState {
  const raw = player.treasureHuntState;
  if (!raw) {
    return {
      maps: { common: 1, rare: 0, mythic: 0 },
      activeHunt: null,
      totalExcavated: 0,
      mythicExcavated: 0,
      claimedStarterMap: true,
    };
  }
  return {
    maps: {
      common: Math.max(0, Math.floor(raw.maps?.common || 0)),
      rare: Math.max(0, Math.floor(raw.maps?.rare || 0)),
      mythic: Math.max(0, Math.floor(raw.maps?.mythic || 0)),
    },
    activeHunt: raw.activeHunt ? { ...raw.activeHunt } : null,
    totalExcavated: Math.max(0, Math.floor(raw.totalExcavated || 0)),
    mythicExcavated: Math.max(0, Math.floor(raw.mythicExcavated || 0)),
    claimedStarterMap: raw.claimedStarterMap ?? true,
  };
}

export function getEarnedConstellationPoints(player: PlayerState): number {
  const level = Math.max(1, Math.floor(player.level || 1));
  const levelPoints = 1 + Math.floor((level - 1) / 2);
  const bonusPoints = Math.max(0, Math.floor(player.constellationState?.bonusPoints || 0));
  return levelPoints + bonusPoints;
}

export function getSpentConstellationPoints(state: ConstellationState): number {
  let spent = 0;
  for (const node of CONSTELLATION_NODES) {
    const rank = Math.max(0, Math.min(node.maxRank, Math.floor(state.nodeRanks[node.id] || 0)));
    spent += rank * node.costPerRank;
  }
  return spent;
}

export function getAvailableConstellationPoints(player: PlayerState): number {
  const state = getConstellationState(player);
  return Math.max(0, getEarnedConstellationPoints(player) - getSpentConstellationPoints(state));
}

export function isConstellationNodePrerequisitesMet(
  state: ConstellationState,
  node: ConstellationNodeDefinition
): boolean {
  if (node.prerequisites.length === 0) return true;
  if (node.prereqMode === 'any') {
    return node.prerequisites.some((id) => (state.nodeRanks[id] || 0) >= 1);
  }
  return node.prerequisites.every((id) => (state.nodeRanks[id] || 0) >= 1);
}

export function computeConstellationBonuses(player: PlayerState): ConstellationBonuses {
  const state = player.constellationState;
  const result: ConstellationBonuses = {
    atkPct: 0,
    critBonus: 0,
    critDamagePct: 0,
    bossDamagePct: 0,
    staggerPct: 0,
    maxHpPct: 0,
    maxMpPct: 0,
    cooldownReductionPct: 0,
    damageTakenReductionPct: 0,
    healPowerPct: 0,
    killHealPct: 0,
    moveSpeedPct: 0,
    goldGainPct: 0,
    expGainPct: 0,
    dropRatePct: 0,
    mapDropPct: 0,
    treasureGoldPct: 0,
    hasAstralEchoKeystone: false,
    hasStarlightWardKeystone: false,
    hasFortuneCompassKeystone: false,
    unlockedNodeCount: 0,
    totalRanks: 0,
  };
  if (!state || !state.nodeRanks) return result;

  for (const node of CONSTELLATION_NODES) {
    const rank = Math.max(0, Math.min(node.maxRank, Math.floor(state.nodeRanks[node.id] || 0)));
    if (rank <= 0) continue;
    result.unlockedNodeCount += 1;
    result.totalRanks += rank;
    const p = node.perRank;
    if (p.atkPct) result.atkPct += p.atkPct * rank;
    if (p.critBonus) result.critBonus += p.critBonus * rank;
    if (p.critDamagePct) result.critDamagePct += p.critDamagePct * rank;
    if (p.bossDamagePct) result.bossDamagePct += p.bossDamagePct * rank;
    if (p.staggerPct) result.staggerPct += p.staggerPct * rank;
    if (p.maxHpPct) result.maxHpPct += p.maxHpPct * rank;
    if (p.maxMpPct) result.maxMpPct += p.maxMpPct * rank;
    if (p.cooldownReductionPct) result.cooldownReductionPct += p.cooldownReductionPct * rank;
    if (p.damageTakenReductionPct) result.damageTakenReductionPct += p.damageTakenReductionPct * rank;
    if (p.healPowerPct) result.healPowerPct += p.healPowerPct * rank;
    if (p.killHealPct) result.killHealPct += p.killHealPct * rank;
    if (p.moveSpeedPct) result.moveSpeedPct += p.moveSpeedPct * rank;
    if (p.goldGainPct) result.goldGainPct += p.goldGainPct * rank;
    if (p.expGainPct) result.expGainPct += p.expGainPct * rank;
    if (p.dropRatePct) result.dropRatePct += p.dropRatePct * rank;
    if (p.mapDropPct) result.mapDropPct += p.mapDropPct * rank;
    if (p.treasureGoldPct) result.treasureGoldPct += p.treasureGoldPct * rank;

    if (node.id === 'crimson_keystone') result.hasAstralEchoKeystone = true;
    if (node.id === 'azure_keystone') result.hasStarlightWardKeystone = true;
    if (node.id === 'golden_keystone') result.hasFortuneCompassKeystone = true;
  }

  // Clamp defensive/CDR percentages to safe upper bounds
  result.cooldownReductionPct = Math.min(40, result.cooldownReductionPct);
  result.damageTakenReductionPct = Math.min(45, result.damageTakenReductionPct);
  return result;
}

export function getConstellationRespecCost(player: PlayerState): number {
  const count = getConstellationState(player).respecCount;
  return Math.min(5000, 1000 + count * 500);
}

export function upgradeConstellationNode(
  player: PlayerState,
  nodeId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  newRank: number;
  titleUnlocked: string | null;
  message: string;
} {
  const node = CONSTELLATION_NODES.find((n) => n.id === nodeId);
  if (!node) {
    return {
      success: false,
      updatedPlayer: player,
      newRank: 0,
      titleUnlocked: null,
      message: '指定された星座ノードが見つかりません。',
    };
  }

  const state = getConstellationState(player);
  const currentRank = Math.max(0, Math.floor(state.nodeRanks[node.id] || 0));
  if (currentRank >= node.maxRank) {
    return {
      success: false,
      updatedPlayer: player,
      newRank: currentRank,
      titleUnlocked: null,
      message: `『${node.name}』はすでに最大ランク (${node.maxRank}/${node.maxRank}) です。`,
    };
  }

  if (!isConstellationNodePrerequisitesMet(state, node)) {
    return {
      success: false,
      updatedPlayer: player,
      newRank: currentRank,
      titleUnlocked: null,
      message: `前提となる星座ノードを解放すると『${node.name}』を習得できます。`,
    };
  }

  const available = getAvailableConstellationPoints(player);
  if (available < node.costPerRank) {
    return {
      success: false,
      updatedPlayer: player,
      newRank: currentRank,
      titleUnlocked: null,
      message: `星輝ポイントが不足しています（必要: ${node.costPerRank}pt / 所持: ${available}pt）。`,
    };
  }

  const prevBonuses = computeConstellationBonuses(player);
  const nextRank = currentRank + 1;
  const nextState: ConstellationState = {
    ...state,
    nodeRanks: {
      ...state.nodeRanks,
      [node.id]: nextRank,
    },
  };

  let updatedPlayer: PlayerState = {
    ...player,
    constellationState: nextState,
  };

  const nextBonuses = computeConstellationBonuses(updatedPlayer);
  // Adjust maxHp / maxMp smoothly when vitality/mana/origin rank increases
  const prevHpFactor = 1 + prevBonuses.maxHpPct / 100;
  const nextHpFactor = 1 + nextBonuses.maxHpPct / 100;
  const prevMpFactor = 1 + prevBonuses.maxMpPct / 100;
  const nextMpFactor = 1 + nextBonuses.maxMpPct / 100;

  if (nextHpFactor !== prevHpFactor) {
    const baseMaxHp = Math.round(player.maxHp / prevHpFactor);
    const newMaxHp = Math.max(100, Math.round(baseMaxHp * nextHpFactor));
    const deltaHp = Math.max(0, newMaxHp - player.maxHp);
    updatedPlayer = {
      ...updatedPlayer,
      maxHp: newMaxHp,
      hp: Math.min(newMaxHp, player.hp + deltaHp),
    };
  }
  if (nextMpFactor !== prevMpFactor) {
    const baseMaxMp = Math.round(player.maxMp / prevMpFactor);
    const newMaxMp = Math.max(50, Math.round(baseMaxMp * nextMpFactor));
    const deltaMp = Math.max(0, newMaxMp - player.maxMp);
    updatedPlayer = {
      ...updatedPlayer,
      maxMp: newMaxMp,
      mp: Math.min(newMaxMp, player.mp + deltaMp),
    };
  }

  let titleUnlocked: string | null = null;
  if (node.isKeystone) {
    const masteryTitle = '星盤を統べる者';
    const prevUnlocked = updatedPlayer.unlockedTitles || [];
    if (!prevUnlocked.includes(masteryTitle)) {
      updatedPlayer = {
        ...updatedPlayer,
        unlockedTitles: [...prevUnlocked, masteryTitle],
      };
      titleUnlocked = masteryTitle;
    }
  }

  return {
    success: true,
    updatedPlayer,
    newRank: nextRank,
    titleUnlocked,
    message: `星座『${node.name}』を Rank ${nextRank}/${node.maxRank} に強化しました！${
      titleUnlocked ? ` 称号≪${titleUnlocked}≫を解放！` : ''
    }`,
  };
}

export function respecConstellation(player: PlayerState): {
  success: boolean;
  updatedPlayer: PlayerState;
  costGold: number;
  refundedPoints: number;
  message: string;
} {
  const state = getConstellationState(player);
  const spent = getSpentConstellationPoints(state);
  const costGold = getConstellationRespecCost(player);

  if (spent <= 0) {
    return {
      success: false,
      updatedPlayer: player,
      costGold,
      refundedPoints: 0,
      message: 'リセットできる解放済みノードがありません。',
    };
  }

  if (player.gold < costGold) {
    return {
      success: false,
      updatedPlayer: player,
      costGold,
      refundedPoints: 0,
      message: `星盤リセットには ${costGold.toLocaleString()} G が必要です。`,
    };
  }

  const prevBonuses = computeConstellationBonuses(player);
  const prevHpFactor = 1 + prevBonuses.maxHpPct / 100;
  const prevMpFactor = 1 + prevBonuses.maxMpPct / 100;

  const restoredMaxHp = Math.max(100, Math.round(player.maxHp / prevHpFactor));
  const restoredMaxMp = Math.max(50, Math.round(player.maxMp / prevMpFactor));

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - costGold,
    maxHp: restoredMaxHp,
    hp: Math.min(restoredMaxHp, player.hp),
    maxMp: restoredMaxMp,
    mp: Math.min(restoredMaxMp, player.mp),
    constellationState: {
      ...state,
      nodeRanks: {},
      respecCount: state.respecCount + 1,
    },
  };

  return {
    success: true,
    updatedPlayer,
    costGold,
    refundedPoints: spent,
    message: `星盤を初期化し、星輝ポイント ${spent}pt をすべて返還しました（-${costGold.toLocaleString()} G）。`,
  };
}

// ==========================================
// Ancient Map Treasure Hunt System
// ==========================================

interface TreasureBiomeZone {
  biomeName: string;
  hintText: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  rarities: TreasureMapRarity[];
}

const TREASURE_BIOME_ZONES: TreasureBiomeZone[] = [
  {
    biomeName: 'サンクチュアリ東平原',
    hintText: '草原の風車が望める東の丘陵地帯に、古い石標が埋まっているようだ。',
    minX: 38,
    maxX: 92,
    minZ: -28,
    maxZ: 46,
    rarities: ['common', 'rare'],
  },
  {
    biomeName: '星見の古遺跡周辺',
    hintText: '北西の古代石柱の影、星明かりが差し込む窪地に秘宝の気配がある。',
    minX: -94,
    maxX: -46,
    minZ: -86,
    maxZ: -32,
    rarities: ['common', 'rare', 'mythic'],
  },
  {
    biomeName: '桜吹雪の霊林',
    hintText: '南西の桜樹が舞う静寂の森に、いにしえの宝箱が隠されている。',
    minX: -112,
    maxX: -54,
    minZ: 56,
    maxZ: 112,
    rarities: ['common', 'rare'],
  },
  {
    biomeName: '灼熱の溶岩台地',
    hintText: '北東の赤き岩肌と熱気が立ち込める高台の端に、神話級の反応を検知。',
    minX: 66,
    maxX: 122,
    minZ: -122,
    maxZ: -66,
    rarities: ['rare', 'mythic'],
  },
  {
    biomeName: '白銀のフロスト雪原',
    hintText: '南東の雪村フロストヘイヴン近郊、凍てつく雪原の彼方に眠る秘宝。',
    minX: 92,
    maxX: 140,
    minZ: 74,
    maxZ: 130,
    rarities: ['rare', 'mythic'],
  },
];

export function rollTreasureMapDrop(
  player: PlayerState,
  source: 'normal' | 'elite' | 'boss' | 'fishing',
  rng: () => number = Math.random
): TreasureMapRarity | null {
  const bonuses = computeConstellationBonuses(player);
  const mult = 1 + bonuses.mapDropPct / 100;

  if (source === 'boss') {
    const chance = Math.min(0.65, 0.24 * mult);
    if (rng() > chance) return null;
    const r = rng();
    if (r < 0.38) return 'mythic';
    if (r < 0.8) return 'rare';
    return 'common';
  }
  if (source === 'elite') {
    const chance = Math.min(0.45, 0.14 * mult);
    if (rng() > chance) return null;
    return rng() < 0.35 ? 'rare' : 'common';
  }
  if (source === 'fishing') {
    const chance = Math.min(0.4, 0.16 * mult);
    if (rng() > chance) return null;
    const r = rng();
    if (r < 0.08) return 'mythic';
    if (r < 0.35) return 'rare';
    return 'common';
  }

  // Normal field monster
  const chance = Math.min(0.25, 0.065 * mult);
  if (rng() > chance) return null;
  return rng() < 0.18 ? 'rare' : 'common';
}

export function addTreasureMap(
  player: PlayerState,
  rarity: TreasureMapRarity,
  count: number = 1
): PlayerState {
  const state = getTreasureHuntState(player);
  return {
    ...player,
    treasureHuntState: {
      ...state,
      maps: {
        ...state.maps,
        [rarity]: state.maps[rarity] + Math.max(1, Math.floor(count)),
      },
    },
  };
}

export function buyCommonTreasureMap(player: PlayerState): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  const price = TREASURE_MAP_META.common.buyPriceGold || 2500;
  if (player.gold < price) {
    return {
      success: false,
      updatedPlayer: player,
      message: `古地図の購入には ${price.toLocaleString()} G が必要です。`,
    };
  }
  const next = addTreasureMap({ ...player, gold: player.gold - price }, 'common', 1);
  return {
    success: true,
    updatedPlayer: next,
    message: `『古びた宝の地図』を購入しました（-${price.toLocaleString()} G）。`,
  };
}

export function synthesizeTreasureMap(
  player: PlayerState,
  fromRarity: 'common' | 'rare'
): {
  success: boolean;
  updatedPlayer: PlayerState;
  targetRarity: TreasureMapRarity;
  message: string;
} {
  const targetRarity: TreasureMapRarity = fromRarity === 'common' ? 'rare' : 'mythic';
  const state = getTreasureHuntState(player);
  if (state.maps[fromRarity] < 3) {
    return {
      success: false,
      updatedPlayer: player,
      targetRarity,
      message: `合成には『${TREASURE_MAP_META[fromRarity].name}』が3枚必要です。`,
    };
  }
  const updatedPlayer: PlayerState = {
    ...player,
    treasureHuntState: {
      ...state,
      maps: {
        ...state.maps,
        [fromRarity]: state.maps[fromRarity] - 3,
        [targetRarity]: state.maps[targetRarity] + 1,
      },
    },
  };
  return {
    success: true,
    updatedPlayer,
    targetRarity,
    message: `古地図3枚を解読合成し、『${TREASURE_MAP_META[targetRarity].name}』を1枚生成しました！`,
  };
}

export function startTreasureHunt(
  player: PlayerState,
  rarity: TreasureMapRarity,
  rng: () => number = Math.random
): {
  success: boolean;
  updatedPlayer: PlayerState;
  hunt: ActiveTreasureHunt | null;
  message: string;
} {
  const state = getTreasureHuntState(player);
  if (state.activeHunt) {
    return {
      success: false,
      updatedPlayer: player,
      hunt: state.activeHunt,
      message: `現在『${state.activeHunt.biomeName}』の秘宝探索が進行中です。発掘するか破棄してください。`,
    };
  }
  if (state.maps[rarity] <= 0) {
    return {
      success: false,
      updatedPlayer: player,
      hunt: null,
      message: `『${TREASURE_MAP_META[rarity].name}』を所持していません。`,
    };
  }

  const eligibleZones = TREASURE_BIOME_ZONES.filter((z) => z.rarities.includes(rarity));
  const zone = eligibleZones[Math.floor(rng() * eligibleZones.length)] || TREASURE_BIOME_ZONES[0];
  const x = Math.round(zone.minX + rng() * (zone.maxX - zone.minX));
  const z = Math.round(zone.minZ + rng() * (zone.maxZ - zone.minZ));

  const hunt: ActiveTreasureHunt = {
    id: `hunt_${Date.now()}_${Math.floor(rng() * 10000)}`,
    rarity,
    biomeName: zone.biomeName,
    hintText: zone.hintText,
    x,
    z,
    startedAt: new Date().toISOString(),
  };

  const updatedPlayer: PlayerState = {
    ...player,
    treasureHuntState: {
      ...state,
      maps: {
        ...state.maps,
        [rarity]: state.maps[rarity] - 1,
      },
      activeHunt: hunt,
    },
  };

  return {
    success: true,
    updatedPlayer,
    hunt,
    message: `『${TREASURE_MAP_META[rarity].name}』を解読！目的地: ${zone.biomeName}（画面上の秘宝コンパスを追ってください）`,
  };
}

export function abandonTreasureHunt(player: PlayerState): PlayerState {
  const state = getTreasureHuntState(player);
  if (!state.activeHunt) return player;
  return {
    ...player,
    treasureHuntState: {
      ...state,
      activeHunt: null,
    },
  };
}

export function computeTreasureCompass(
  playerX: number,
  playerZ: number,
  cameraYawRad: number,
  activeHunt: ActiveTreasureHunt | null
): TreasureCompassInfo | null {
  if (!activeHunt) return null;
  const dx = activeHunt.x - playerX;
  const dz = activeHunt.z - playerZ;
  const distanceMeters = Math.hypot(dx, dz);

  // World angle from -Z (North) clockwise toward +X (East)
  const worldAngleRad = Math.atan2(dx, -dz);
  const worldDeg = ((worldAngleRad * 180) / Math.PI + 360) % 360;

  // Cardinal direction
  const dirs = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
  const cardinalDir = dirs[Math.round(worldDeg / 45) % 8];

  // Relative angle for arrow rotation (0deg = straight ahead in camera look direction)
  // Camera look vector in WorldCanvas is (-sin(yaw), -cos(yaw))
  const lookAngleRad = Math.atan2(-Math.sin(cameraYawRad), -Math.cos(cameraYawRad));
  const relRad = worldAngleRad - lookAngleRad;
  const relativeArrowDeg = (((relRad * 180) / Math.PI) % 360 + 360) % 360;

  let heatLevel: TreasureCompassInfo['heatLevel'] = 'cold';
  let heatLabel = '反応微弱';
  if (distanceMeters <= 5.2) {
    heatLevel = 'buried';
    heatLabel = '真下に秘宝！発掘可能';
  } else if (distanceMeters <= 24) {
    heatLevel = 'hot';
    heatLabel = '強い反応（至近）';
  } else if (distanceMeters <= 65) {
    heatLevel = 'warm';
    heatLabel = '魔力反応あり';
  }

  return {
    distanceMeters: Number(distanceMeters.toFixed(1)),
    worldAngleRad,
    relativeArrowDeg,
    cardinalDir,
    heatLevel,
    heatLabel,
    canDig: distanceMeters <= 5.2,
    isVisibleIn3D: distanceMeters <= 38,
  };
}

export interface TreasureExcavationResult {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  rarity: TreasureMapRarity | null;
  goldGained: number;
  stonesGained: number;
  shardsGained: number;
  crystalsGained: number;
  bonusAstralPoint: number;
  droppedEquipment: EquipmentItem | null;
  titleUnlocked: string | null;
  message: string;
}

const TREASURE_EQUIP_NAMES: Record<EquipmentSlot, string[]> = {
  weapon: ['星詠みの秘剣', '古代王の聖槍', '星辰の魔導大剣', '天叢雲の星刀'],
  head: ['星図の聖冠', '古代遺跡の守護兜', '星詠みの蒼輝サークレット'],
  chest: ['星図の聖鎧', '古代遺跡の守護鎧', '蒼穹の星辰プレート'],
  legs: ['星図の聖レギンス', '古代王のミスリルグリーブ', '星辰の守護脚甲'],
  boots: ['星詠みの天駆ブーツ', '古代遺跡の守護戦靴', '蒼穹の星辰ストライダー'],
  accessory: ['星見の羅針盤リング', '秘宝王の星輝アミュレット', '星辰の魔眼ブローチ'],
};

function buildTreasureEquipment(
  rarity: EquipmentRarityId,
  rng: () => number
): EquipmentItem {
  const slots: EquipmentSlot[] = ['weapon', 'head', 'chest', 'legs', 'boots', 'accessory'];
  const slot = slots[Math.floor(rng() * slots.length)];
  const pool = TREASURE_EQUIP_NAMES[slot];
  const baseName = pool[Math.floor(rng() * pool.length)];

  const rarityStats: Record<
    EquipmentRarityId,
    { atk: number; crit: number; hp: number; mp: number }
  > = {
    E: { atk: 12, crit: 1, hp: 60, mp: 20 },
    D: { atk: 24, crit: 2, hp: 110, mp: 35 },
    C: { atk: 40, crit: 3, hp: 180, mp: 55 },
    B: { atk: 65, crit: 4, hp: 280, mp: 80 },
    A: { atk: 98, crit: 6, hp: 420, mp: 115 },
    S: { atk: 145, crit: 8, hp: 620, mp: 160 },
    SS: { atk: 210, crit: 10, hp: 880, mp: 220 },
    SSS: { atk: 300, crit: 13, hp: 1250, mp: 300 },
    SSSS: { atk: 430, crit: 16, hp: 1800, mp: 420 },
    SSSSS: { atk: 620, crit: 20, hp: 2600, mp: 580 },
    'レジェンド': { atk: 880, crit: 25, hp: 3600, mp: 760 },
  };
  const s = rarityStats[rarity] || rarityStats.A;
  const isArmorPart = slot === 'head' || slot === 'chest' || slot === 'legs' || slot === 'boots';
  const randVar = () => 0.82 + rng() * 0.36;

  const baseAtk = Math.max(
    1,
    Math.round((slot === 'weapon' ? s.atk : s.atk * (slot === 'boots' ? 0.42 : 0.35)) * randVar())
  );
  const baseCrit = Math.max(
    0,
    Math.round((slot === 'accessory' ? s.crit : s.crit * (slot === 'boots' ? 0.65 : 0.5)) * randVar())
  );
  const baseHp = Math.max(
    1,
    Math.round(
      (isArmorPart
        ? s.hp * (slot === 'chest' ? 1.0 : slot === 'legs' ? 0.78 : 0.6)
        : s.hp * 0.35) * randVar()
    )
  );
  const baseMp = Math.max(
    1,
    Math.round((slot === 'accessory' ? s.mp : s.mp * (slot === 'head' ? 0.65 : 0.35)) * randVar())
  );

  const rankOrder: EquipmentRarityId[] = [
    'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'SSSS', 'SSSSS', 'レジェンド',
  ];
  const rankIdx = Math.max(0, rankOrder.indexOf(rarity));
  let extraAtk = 0;
  let extraCrit = 0;
  let extraHp = 0;
  let extraMp = 0;
  if (rankIdx >= 2) {
    const minExtra = Math.min(80, Math.max(1, (rankIdx - 2) * 10 + 1));
    const maxExtra = Math.min(100, Math.max(20, (rankIdx - 1) * 11 + 8));
    const rollExtra = () =>
      Math.max(1, Math.min(100, minExtra + Math.floor(rng() * (maxExtra - minExtra + 1))));
    extraAtk = rollExtra();
    extraCrit = rollExtra();
    extraHp = rollExtra();
    extraMp = rollExtra();
  }

  return {
    id: `treasure_eq_${Date.now()}_${Math.floor(rng() * 100000)}`,
    slot,
    baseName,
    rarity,
    enhanceLv: 0,
    baseAtk,
    baseCrit,
    baseHp,
    baseMp,
    extraBonus: { atk: extraAtk, crit: extraCrit, hp: extraHp, mp: extraMp },
    atkBonus: baseAtk + extraAtk,
    critBonus: baseCrit + extraCrit,
    maxHpBonus: baseHp + extraHp,
    maxMpBonus: baseMp + extraMp,
    sellValue: Math.max(150, Math.round(s.atk * 9)),
    obtainedFrom: '古地図トレジャーハント',
    enchants: [],
  };
}

export function excavateActiveTreasure(
  player: PlayerState,
  materials: Record<string, number>,
  rng: () => number = Math.random
): TreasureExcavationResult {
  const huntState = getTreasureHuntState(player);
  const hunt = huntState.activeHunt;
  if (!hunt) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      rarity: null,
      goldGained: 0,
      stonesGained: 0,
      shardsGained: 0,
      crystalsGained: 0,
      bonusAstralPoint: 0,
      droppedEquipment: null,
      titleUnlocked: null,
      message: '現在進行中の古地図探索がありません。',
    };
  }

  const bonuses = computeConstellationBonuses(player);
  const goldMult = 1 + bonuses.treasureGoldPct / 100;
  const hasCompass = bonuses.hasFortuneCompassKeystone;

  let baseGold = 1600;
  let stonesGained = 4;
  let shardsGained = 14;
  let crystalsGained = 1;
  let equipRarity: EquipmentRarityId = 'B';

  if (hunt.rarity === 'common') {
    baseGold = 1250 + Math.floor(rng() * 1000);
    stonesGained = 3 + Math.floor(rng() * 3);
    shardsGained = 12 + Math.floor(rng() * 6);
    crystalsGained = 1;
    const r = rng();
    equipRarity = hasCompass
      ? r < 0.35 ? 'S' : r < 0.75 ? 'A' : 'B'
      : r < 0.15 ? 'S' : r < 0.5 ? 'A' : 'B';
  } else if (hunt.rarity === 'rare') {
    baseGold = 3400 + Math.floor(rng() * 2100);
    stonesGained = 6 + Math.floor(rng() * 5);
    shardsGained = 26 + Math.floor(rng() * 10);
    crystalsGained = 3;
    const r = rng();
    equipRarity = hasCompass
      ? r < 0.25 ? 'SSS' : r < 0.65 ? 'SS' : 'S'
      : r < 0.12 ? 'SSS' : r < 0.45 ? 'SS' : 'S';
  } else {
    // mythic
    baseGold = 8000 + Math.floor(rng() * 4500);
    stonesGained = 12 + Math.floor(rng() * 7);
    shardsGained = 55 + Math.floor(rng() * 15);
    crystalsGained = 6;
    const r = rng();
    equipRarity = hasCompass
      ? r < 0.3 ? 'レジェンド' : r < 0.72 ? 'SSSSS' : 'SSSS'
      : r < 0.15 ? 'レジェンド' : r < 0.52 ? 'SSSSS' : 'SSSS';
  }

  if (hasCompass) {
    crystalsGained += 2;
  }

  const goldGained = Math.round(baseGold * goldMult);
  const droppedEquipment = buildTreasureEquipment(equipRarity, rng);
  const nextTotalExcavated = huntState.totalExcavated + 1;
  const nextMythicExcavated =
    huntState.mythicExcavated + (hunt.rarity === 'mythic' ? 1 : 0);

  // Bonus Astral Skill Points: guaranteed +1 on mythic, +1 on every 2nd total excavation
  const bonusAstralPoint =
    hunt.rarity === 'mythic' ? 1 : nextTotalExcavated % 2 === 0 ? 1 : 0;

  const prevConstellation = getConstellationState(player);
  const nextUnlockedTitles = [...(player.unlockedTitles || [])];
  let titleUnlocked: string | null = null;

  if (nextMythicExcavated >= 1 && !nextUnlockedTitles.includes('星辰秘宝の開拓者')) {
    nextUnlockedTitles.push('星辰秘宝の開拓者');
    titleUnlocked = '星辰秘宝の開拓者';
  } else if (nextTotalExcavated >= 3 && !nextUnlockedTitles.includes('秘宝を導く星詠み師')) {
    nextUnlockedTitles.push('秘宝を導く星詠み師');
    titleUnlocked = '秘宝を導く星詠み師';
  }

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + goldGained,
    stones: player.stones + stonesGained,
    equipShards: (player.equipShards || 0) + shardsGained,
    equipmentBag: [...(player.equipmentBag || []), droppedEquipment],
    unlockedTitles: nextUnlockedTitles,
    constellationState: {
      ...prevConstellation,
      bonusPoints: prevConstellation.bonusPoints + bonusAstralPoint,
    },
    treasureHuntState: {
      ...huntState,
      activeHunt: null,
      totalExcavated: nextTotalExcavated,
      mythicExcavated: nextMythicExcavated,
    },
  };

  const updatedMaterials: Record<string, number> = {
    ...materials,
    '星辰の魔晶石': (materials['星辰の魔晶石'] || 0) + crystalsGained,
  };

  const parts = [
    `+${goldGained.toLocaleString()} G`,
    `星辰の魔晶石×${crystalsGained}`,
    `精錬魔石×${stonesGained}`,
    `[${droppedEquipment.rarity}] ${droppedEquipment.baseName}`,
  ];
  if (bonusAstralPoint > 0) parts.push(`星輝ポイント +${bonusAstralPoint}pt`);
  if (titleUnlocked) parts.push(`称号≪${titleUnlocked}≫解放`);

  return {
    success: true,
    updatedPlayer,
    updatedMaterials,
    rarity: hunt.rarity,
    goldGained,
    stonesGained,
    shardsGained,
    crystalsGained,
    bonusAstralPoint,
    droppedEquipment,
    titleUnlocked,
    message: `【秘宝発掘成功（${hunt.biomeName}）】${parts.join(' / ')}`,
  };
}
