import type { PlayerState } from './rules';

export const DAILY_LOGIN_BASE_GOLD = 100;
export const BEGINNER_LOGIN_TOTAL_DAYS = 7;
export const BEGINNER_LOGIN_MIN_GOLD = 300;
export const COMPENSATION_ID_PATTERN = /^cmp_[a-zA-Z0-9_-]{8,32}$/;

export type PresentBoxCategory =
  | 'daily_login'
  | 'beginner_login'
  | 'compensation_all'
  | 'compensation_individual'
  | 'system';

export interface PresentRewardBundle {
  gold?: number;
  stones?: number;
  equipShards?: number;
  casinoCoins?: number;
  guildMedals?: number;
  combatItems?: Record<string, number>;
  titleUnlock?: string;
}

export interface PresentBoxItem {
  id: string;
  category: PresentBoxCategory;
  title: string;
  message: string;
  sender: string;
  rewards: PresentRewardBundle;
  createdAt: string;
  expiresAt?: string | null;
  claimedAt?: string | null;
  compensationId?: string;
}

export interface LoginBonusState {
  lastDailyDateKey: string | null;
  dailyStreak: number;
  totalLoginDays: number;
  lastDailyRouletteSlotId: string | null;
  beginnerDaysDelivered: number;
  lastBeginnerDateKey: string | null;
  beginnerCompleted: boolean;
}

export interface DailyRouletteSlot {
  id: string;
  label: string;
  shortLabel: string;
  rarity: 'normal' | 'rare' | 'jackpot';
  weight: number;
  color: string;
  rewards: PresentRewardBundle;
}

export interface BeginnerLoginDayDefinition {
  day: number;
  title: string;
  subtitle: string;
  rewards: PresentRewardBundle;
}

export interface ServerCompensationRecord {
  id: string;
  scope: 'all' | 'individual';
  targetPlayerName: string | null;
  targetPlayerUid: string | null;
  title: string;
  message: string;
  rewards: PresentRewardBundle;
  createdAt: string;
  expiresAt: string | null;
  createdBy: string;
  revoked?: boolean;
}

export const COMBAT_ITEM_LABELS: Record<string, string> = {
  item_hi_potion: 'ハイポーション',
  item_ether_tonic: 'エーテル霊薬',
  item_berserk_horn: '闘神の角笛',
  item_chrono_hourglass: '時の砂時計',
  item_dragon_bomb: '竜炎爆弾',
};

export const DAILY_LOGIN_ROULETTE_SLOTS: DailyRouletteSlot[] = [
  {
    id: 'roulette_stones_3',
    label: '強化魔石 ×3',
    shortLabel: '魔石×3',
    rarity: 'normal',
    weight: 24,
    color: '#7c3aed',
    rewards: { stones: 3 },
  },
  {
    id: 'roulette_stones_5',
    label: '強化魔石 ×5',
    shortLabel: '魔石×5',
    rarity: 'rare',
    weight: 15,
    color: '#6d28d9',
    rewards: { stones: 5 },
  },
  {
    id: 'roulette_stones_gold',
    label: '強化魔石 ×2 + 追加100G',
    shortLabel: '魔石2+100G',
    rarity: 'normal',
    weight: 18,
    color: '#d97706',
    rewards: { stones: 2, gold: 100 },
  },
  {
    id: 'roulette_shards_10',
    label: '装備結晶 ×10',
    shortLabel: '結晶×10',
    rarity: 'normal',
    weight: 14,
    color: '#0891b2',
    rewards: { equipShards: 10 },
  },
  {
    id: 'roulette_casino_300',
    label: 'カジノコイン ×300',
    shortLabel: 'コイン300',
    rarity: 'normal',
    weight: 11,
    color: '#ca8a04',
    rewards: { casinoCoins: 300 },
  },
  {
    id: 'roulette_guild_3',
    label: 'ギルド勲章 ×3 + 魔石 ×2',
    shortLabel: '勲章3+魔石2',
    rarity: 'rare',
    weight: 8,
    color: '#059669',
    rewards: { guildMedals: 3, stones: 2 },
  },
  {
    id: 'roulette_potions',
    label: 'ハイポーション ×5 + エーテル ×3',
    shortLabel: '回復薬セット',
    rarity: 'normal',
    weight: 7,
    color: '#2563eb',
    rewards: { combatItems: { item_hi_potion: 5, item_ether_tonic: 3 } },
  },
  {
    id: 'roulette_jackpot',
    label: '大当たり！強化魔石 ×10 + 追加500G',
    shortLabel: '大当たり!',
    rarity: 'jackpot',
    weight: 3,
    color: '#e11d48',
    rewards: { stones: 10, gold: 500 },
  },
];

export const BEGINNER_LOGIN_DAYS: BeginnerLoginDayDefinition[] = [
  {
    day: 1,
    title: '1日目：冒険スタート応援',
    subtitle: '序盤の回復薬と武具強化の元手を支給',
    rewards: {
      gold: 300,
      stones: 3,
      combatItems: { item_hi_potion: 5 },
    },
  },
  {
    day: 2,
    title: '2日目：鍛冶＆スキル支援',
    subtitle: '装備結晶とエーテルで火力を伸ばそう',
    rewards: {
      gold: 400,
      equipShards: 10,
      combatItems: { item_ether_tonic: 4 },
    },
  },
  {
    day: 3,
    title: '3日目：ギルド活動スタート',
    subtitle: '強化魔石とギルド勲章で装備を一段階上へ',
    rewards: {
      gold: 500,
      stones: 5,
      guildMedals: 3,
    },
  },
  {
    day: 4,
    title: '4日目：カジノ＆戦闘バフ体験',
    subtitle: 'カジノコインと闘神の角笛をお届け',
    rewards: {
      gold: 600,
      casinoCoins: 500,
      combatItems: { item_berserk_horn: 2 },
    },
  },
  {
    day: 5,
    title: '5日目：中盤装備ステップアップ',
    subtitle: '大量の魔石と結晶で高レアリティへ挑戦',
    rewards: {
      gold: 800,
      stones: 8,
      equipShards: 15,
    },
  },
  {
    day: 6,
    title: '6日目：迷宮・ボス攻略準備',
    subtitle: '1,000Gと切り札アイテムで強敵に備えよう',
    rewards: {
      gold: 1000,
      stones: 10,
      combatItems: { item_chrono_hourglass: 2, item_dragon_bomb: 2 },
    },
  },
  {
    day: 7,
    title: '7日目：初心者完走グランド報酬',
    subtitle: '1,500G・豪華素材＋限定称号『新星の開拓者』',
    rewards: {
      gold: 1500,
      stones: 20,
      equipShards: 30,
      casinoCoins: 1000,
      titleUnlock: '新星の開拓者',
    },
  },
];

export const DEFAULT_LOGIN_BONUS_STATE: LoginBonusState = {
  lastDailyDateKey: null,
  dailyStreak: 0,
  totalLoginDays: 0,
  lastDailyRouletteSlotId: null,
  beginnerDaysDelivered: 0,
  lastBeginnerDateKey: null,
  beginnerCompleted: false,
};

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return null;
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  dt.setDate(dt.getDate() - 1);
  return getTodayDateKey(dt);
}

export function ensureLoginBonusState(player: PlayerState): LoginBonusState {
  const raw = player.loginBonusState;
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LOGIN_BONUS_STATE };
  }
  const beginnerDaysDelivered = Math.max(
    0,
    Math.min(BEGINNER_LOGIN_TOTAL_DAYS, Math.floor(Number(raw.beginnerDaysDelivered) || 0))
  );
  return {
    lastDailyDateKey: typeof raw.lastDailyDateKey === 'string' ? raw.lastDailyDateKey : null,
    dailyStreak: Math.max(0, Math.floor(Number(raw.dailyStreak) || 0)),
    totalLoginDays: Math.max(0, Math.floor(Number(raw.totalLoginDays) || 0)),
    lastDailyRouletteSlotId:
      typeof raw.lastDailyRouletteSlotId === 'string' ? raw.lastDailyRouletteSlotId : null,
    beginnerDaysDelivered,
    lastBeginnerDateKey:
      typeof raw.lastBeginnerDateKey === 'string' ? raw.lastBeginnerDateKey : null,
    beginnerCompleted:
      Boolean(raw.beginnerCompleted) || beginnerDaysDelivered >= BEGINNER_LOGIN_TOTAL_DAYS,
  };
}

export function canSpinDailyLoginRoulette(
  player: PlayerState,
  dateKey: string = getTodayDateKey()
): boolean {
  const state = ensureLoginBonusState(player);
  return state.lastDailyDateKey !== dateKey;
}

export function getNextDeliverableBeginnerDay(
  player: PlayerState,
  dateKey: string = getTodayDateKey()
): BeginnerLoginDayDefinition | null {
  const state = ensureLoginBonusState(player);
  if (state.beginnerCompleted || state.beginnerDaysDelivered >= BEGINNER_LOGIN_TOTAL_DAYS) {
    return null;
  }
  if (state.lastBeginnerDateKey === dateKey) {
    return null;
  }
  const nextDayNumber = state.beginnerDaysDelivered + 1;
  return BEGINNER_LOGIN_DAYS.find((d) => d.day === nextDayNumber) || null;
}

export function pickWeightedDailyRouletteSlot(rng: () => number = Math.random): DailyRouletteSlot {
  const totalWeight = DAILY_LOGIN_ROULETTE_SLOTS.reduce((sum, s) => sum + s.weight, 0);
  let roll = Math.max(0, Math.min(0.999999, rng())) * totalWeight;
  for (const slot of DAILY_LOGIN_ROULETTE_SLOTS) {
    roll -= slot.weight;
    if (roll < 0) return slot;
  }
  return DAILY_LOGIN_ROULETTE_SLOTS[0];
}

export function mergeRewardBundles(
  a: PresentRewardBundle,
  b: PresentRewardBundle
): PresentRewardBundle {
  const combatItems: Record<string, number> = { ...(a.combatItems || {}) };
  if (b.combatItems) {
    for (const [k, v] of Object.entries(b.combatItems)) {
      if (v > 0) combatItems[k] = (combatItems[k] || 0) + v;
    }
  }
  return {
    gold: (a.gold || 0) + (b.gold || 0),
    stones: (a.stones || 0) + (b.stones || 0),
    equipShards: (a.equipShards || 0) + (b.equipShards || 0),
    casinoCoins: (a.casinoCoins || 0) + (b.casinoCoins || 0),
    guildMedals: (a.guildMedals || 0) + (b.guildMedals || 0),
    combatItems: Object.keys(combatItems).length > 0 ? combatItems : undefined,
    titleUnlock: b.titleUnlock || a.titleUnlock,
  };
}

export function spinDailyLoginRouletteToPresentBox(
  player: PlayerState,
  dateKey: string = getTodayDateKey(),
  rng: () => number = Math.random,
  forcedSlot?: DailyRouletteSlot
): {
  ok: boolean;
  updatedPlayer: PlayerState;
  slot: DailyRouletteSlot | null;
  present: PresentBoxItem | null;
} {
  const state = ensureLoginBonusState(player);
  if (state.lastDailyDateKey === dateKey) {
    return { ok: false, updatedPlayer: player, slot: null, present: null };
  }

  const slot = forcedSlot || pickWeightedDailyRouletteSlot(rng);
  const prevKey = getPreviousDateKey(dateKey);
  const nextStreak = state.lastDailyDateKey && state.lastDailyDateKey === prevKey
    ? state.dailyStreak + 1
    : 1;

  const combinedRewards = mergeRewardBundles({ gold: DAILY_LOGIN_BASE_GOLD }, slot.rewards);
  const nowIso = new Date().toISOString();
  const present: PresentBoxItem = {
    id: `prs_daily_${dateKey}`,
    category: 'daily_login',
    title: `毎日ログインボーナス (${dateKey})`,
    message: `連続${nextStreak}日目！基本報酬 ${DAILY_LOGIN_BASE_GOLD}G ＋ ルーレット当選【${slot.label}】が届きました。`,
    sender: 'エセリアログイン窓口',
    rewards: combinedRewards,
    createdAt: nowIso,
    expiresAt: null,
    claimedAt: null,
  };

  const existingPresents = (player.presentBoxItems || []).filter((p) => p.id !== present.id);
  const nextState: LoginBonusState = {
    ...state,
    lastDailyDateKey: dateKey,
    dailyStreak: nextStreak,
    totalLoginDays: state.totalLoginDays + 1,
    lastDailyRouletteSlotId: slot.id,
  };

  return {
    ok: true,
    slot,
    present,
    updatedPlayer: {
      ...player,
      loginBonusState: nextState,
      presentBoxItems: [present, ...existingPresents].slice(0, 120),
    },
  };
}

export function deliverBeginnerLoginDayToPresentBox(
  player: PlayerState,
  dateKey: string = getTodayDateKey()
): {
  ok: boolean;
  updatedPlayer: PlayerState;
  dayDef: BeginnerLoginDayDefinition | null;
  present: PresentBoxItem | null;
} {
  const dayDef = getNextDeliverableBeginnerDay(player, dateKey);
  if (!dayDef) {
    return { ok: false, updatedPlayer: player, dayDef: null, present: null };
  }
  const state = ensureLoginBonusState(player);
  const nowIso = new Date().toISOString();
  const present: PresentBoxItem = {
    id: `prs_beginner_day_${dayDef.day}`,
    category: 'beginner_login',
    title: `初心者ログインボーナス ${dayDef.day}日目`,
    message: `${dayDef.title} — ${dayDef.subtitle}`,
    sender: '冒険者ギルド新兵支援課',
    rewards: {
      ...dayDef.rewards,
      gold: Math.max(BEGINNER_LOGIN_MIN_GOLD, dayDef.rewards.gold || 0),
    },
    createdAt: nowIso,
    expiresAt: null,
    claimedAt: null,
  };

  const existingPresents = (player.presentBoxItems || []).filter((p) => p.id !== present.id);
  const nextDays = dayDef.day;
  const nextState: LoginBonusState = {
    ...state,
    beginnerDaysDelivered: nextDays,
    lastBeginnerDateKey: dateKey,
    beginnerCompleted: nextDays >= BEGINNER_LOGIN_TOTAL_DAYS,
  };

  return {
    ok: true,
    dayDef,
    present,
    updatedPlayer: {
      ...player,
      loginBonusState: nextState,
      presentBoxItems: [present, ...existingPresents].slice(0, 120),
    },
  };
}

export function mergeServerCompensationsIntoPresentBox(
  player: PlayerState,
  serverCompensations: ServerCompensationRecord[]
): { updatedPlayer: PlayerState; newlyAddedCount: number } {
  if (!Array.isArray(serverCompensations) || serverCompensations.length === 0) {
    return { updatedPlayer: player, newlyAddedCount: 0 };
  }
  const claimedIds = new Set(player.claimedCompensationIds || []);
  const existing = player.presentBoxItems || [];
  const existingCompIds = new Set(
    existing.map((p) => p.compensationId).filter((id): id is string => Boolean(id))
  );

  const additions: PresentBoxItem[] = [];
  for (const comp of serverCompensations) {
    if (!comp || comp.revoked) continue;
    if (claimedIds.has(comp.id) || existingCompIds.has(comp.id)) continue;
    additions.push({
      id: `prs_${comp.id}`,
      category: comp.scope === 'individual' ? 'compensation_individual' : 'compensation_all',
      title: comp.title,
      message: comp.message,
      sender: comp.scope === 'individual' ? '運営事務局（個別補填）' : '運営事務局（全体補填）',
      rewards: comp.rewards,
      createdAt: comp.createdAt,
      expiresAt: comp.expiresAt,
      claimedAt: null,
      compensationId: comp.id,
    });
  }

  if (additions.length === 0) {
    return { updatedPlayer: player, newlyAddedCount: 0 };
  }

  return {
    newlyAddedCount: additions.length,
    updatedPlayer: {
      ...player,
      presentBoxItems: [...additions, ...existing].slice(0, 120),
    },
  };
}

export function applyPresentRewardsToPlayer(
  player: PlayerState,
  rewards: PresentRewardBundle
): PlayerState {
  const nextCombatItems: Record<string, number> = { ...(player.combatItems || {}) };
  if (rewards.combatItems) {
    for (const [itemId, qty] of Object.entries(rewards.combatItems)) {
      const safeQty = Math.max(0, Math.floor(Number(qty) || 0));
      if (safeQty > 0) {
        nextCombatItems[itemId] = (nextCombatItems[itemId] || 0) + safeQty;
      }
    }
  }
  const nextTitles = Array.isArray(player.unlockedTitles) ? [...player.unlockedTitles] : [];
  if (rewards.titleUnlock && !nextTitles.includes(rewards.titleUnlock)) {
    nextTitles.push(rewards.titleUnlock);
  }

  return {
    ...player,
    gold: player.gold + Math.max(0, Math.floor(Number(rewards.gold) || 0)),
    stones: player.stones + Math.max(0, Math.floor(Number(rewards.stones) || 0)),
    equipShards:
      (player.equipShards || 0) + Math.max(0, Math.floor(Number(rewards.equipShards) || 0)),
    casinoCoins:
      (player.casinoCoins || 0) + Math.max(0, Math.floor(Number(rewards.casinoCoins) || 0)),
    guildMedals:
      (player.guildMedals || 0) + Math.max(0, Math.floor(Number(rewards.guildMedals) || 0)),
    combatItems: nextCombatItems,
    unlockedTitles: nextTitles,
  };
}

export function claimPresentBoxItem(
  player: PlayerState,
  presentId: string
): {
  ok: boolean;
  updatedPlayer: PlayerState;
  present: PresentBoxItem | null;
  rewardSummary: string;
} {
  const list = player.presentBoxItems || [];
  const target = list.find((p) => p.id === presentId);
  if (!target || target.claimedAt) {
    return { ok: false, updatedPlayer: player, present: null, rewardSummary: '' };
  }

  const nowIso = new Date().toISOString();
  let updated = applyPresentRewardsToPlayer(player, target.rewards);
  const nextList = list.map((p) => (p.id === presentId ? { ...p, claimedAt: nowIso } : p));
  const nextClaimedCompIds = [...(updated.claimedCompensationIds || [])];
  if (target.compensationId && !nextClaimedCompIds.includes(target.compensationId)) {
    nextClaimedCompIds.push(target.compensationId);
  }

  updated = {
    ...updated,
    presentBoxItems: nextList,
    claimedCompensationIds: nextClaimedCompIds.slice(-300),
  };

  return {
    ok: true,
    updatedPlayer: updated,
    present: { ...target, claimedAt: nowIso },
    rewardSummary: formatPresentRewardSummary(target.rewards),
  };
}

export function claimAllPresentBoxItems(player: PlayerState): {
  updatedPlayer: PlayerState;
  claimedCount: number;
  totalRewards: PresentRewardBundle;
} {
  const list = player.presentBoxItems || [];
  const unclaimed = list.filter((p) => !p.claimedAt);
  if (unclaimed.length === 0) {
    return { updatedPlayer: player, claimedCount: 0, totalRewards: {} };
  }

  let updated = player;
  let totalRewards: PresentRewardBundle = {};
  const nowIso = new Date().toISOString();
  const nextClaimedCompIds = new Set(player.claimedCompensationIds || []);

  for (const item of unclaimed) {
    updated = applyPresentRewardsToPlayer(updated, item.rewards);
    totalRewards = mergeRewardBundles(totalRewards, item.rewards);
    if (item.compensationId) {
      nextClaimedCompIds.add(item.compensationId);
    }
  }

  const nextList = list.map((p) => (p.claimedAt ? p : { ...p, claimedAt: nowIso }));
  updated = {
    ...updated,
    presentBoxItems: nextList,
    claimedCompensationIds: Array.from(nextClaimedCompIds).slice(-300),
  };

  return {
    updatedPlayer: updated,
    claimedCount: unclaimed.length,
    totalRewards,
  };
}

export function getUnclaimedPresentCount(player: PlayerState): number {
  return (player.presentBoxItems || []).filter((p) => !p.claimedAt).length;
}

export function formatPresentRewardSummary(rewards: PresentRewardBundle): string {
  const parts: string[] = [];
  if (rewards.gold && rewards.gold > 0) parts.push(`${rewards.gold.toLocaleString()} G`);
  if (rewards.stones && rewards.stones > 0) parts.push(`強化魔石 ×${rewards.stones}`);
  if (rewards.equipShards && rewards.equipShards > 0) parts.push(`装備結晶 ×${rewards.equipShards}`);
  if (rewards.casinoCoins && rewards.casinoCoins > 0) {
    parts.push(`カジノコイン ×${rewards.casinoCoins.toLocaleString()}`);
  }
  if (rewards.guildMedals && rewards.guildMedals > 0) parts.push(`ギルド勲章 ×${rewards.guildMedals}`);
  if (rewards.combatItems) {
    for (const [id, qty] of Object.entries(rewards.combatItems)) {
      if (qty > 0) {
        parts.push(`${COMBAT_ITEM_LABELS[id] || id} ×${qty}`);
      }
    }
  }
  if (rewards.titleUnlock) parts.push(`称号『${rewards.titleUnlock}』`);
  return parts.length > 0 ? parts.join(' · ') : '報酬なし';
}

export function validateCompensationPayload(raw: unknown): {
  valid: boolean;
  error?: string;
  sanitized?: {
    scope: 'all' | 'individual';
    targetPlayerName: string | null;
    targetPlayerUid: string | null;
    title: string;
    message: string;
    rewards: PresentRewardBundle;
  };
} {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'リクエスト形式が不正です。' };
  }
  const obj = raw as Record<string, unknown>;
  const scope = obj.scope === 'individual' ? 'individual' : obj.scope === 'all' ? 'all' : null;
  if (!scope) {
    return { valid: false, error: '配布対象は「all（全員）」または「individual（個人）」を指定してください。' };
  }

  const cleanText = (val: unknown, maxLen: number) =>
    String(val ?? '')
      .replace(/[\r\n\t<>]/g, ' ')
      .trim()
      .slice(0, maxLen);

  const title = cleanText(obj.title, 80);
  if (title.length < 1) {
    return { valid: false, error: '補填タイトルを入力してください。' };
  }
  const message = cleanText(obj.message, 300) || '運営より補填をお送りいたします。';

  const targetPlayerName = scope === 'individual' ? cleanText(obj.targetPlayerName, 32) || null : null;
  const targetPlayerUid = scope === 'individual' ? cleanText(obj.targetPlayerUid, 128) || null : null;
  if (scope === 'individual' && !targetPlayerName && !targetPlayerUid) {
    return { valid: false, error: '個人補填の場合は対象プレイヤー名またはUIDを入力してください。' };
  }

  const rawRewards =
    obj.rewards && typeof obj.rewards === 'object' && !Array.isArray(obj.rewards)
      ? (obj.rewards as Record<string, unknown>)
      : {};

  const clampReward = (val: unknown, max: number) => {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(max, Math.floor(n));
  };

  const gold = clampReward(rawRewards.gold, 50_000_000);
  const stones = clampReward(rawRewards.stones, 100_000);
  const equipShards = clampReward(rawRewards.equipShards, 100_000);
  const casinoCoins = clampReward(rawRewards.casinoCoins, 10_000_000);
  const guildMedals = clampReward(rawRewards.guildMedals, 100_000);

  const combatItems: Record<string, number> = {};
  if (rawRewards.combatItems && typeof rawRewards.combatItems === 'object' && !Array.isArray(rawRewards.combatItems)) {
    for (const [k, v] of Object.entries(rawRewards.combatItems as Record<string, unknown>)) {
      if (!(k in COMBAT_ITEM_LABELS)) continue;
      const qty = clampReward(v, 999);
      if (qty > 0) combatItems[k] = qty;
    }
  }

  const totalItems =
    gold +
    stones +
    equipShards +
    casinoCoins +
    guildMedals +
    Object.values(combatItems).reduce((s, n) => s + n, 0);

  if (totalItems <= 0) {
    return { valid: false, error: 'ゴールド・魔石・結晶などの補填報酬を1つ以上設定してください。' };
  }

  return {
    valid: true,
    sanitized: {
      scope,
      targetPlayerName,
      targetPlayerUid,
      title,
      message,
      rewards: {
        gold: gold || undefined,
        stones: stones || undefined,
        equipShards: equipShards || undefined,
        casinoCoins: casinoCoins || undefined,
        guildMedals: guildMedals || undefined,
        combatItems: Object.keys(combatItems).length > 0 ? combatItems : undefined,
      },
    },
  };
}

export function doesCompensationMatchPlayer(
  comp: ServerCompensationRecord,
  playerName: string,
  playerUid?: string | null
): boolean {
  if (comp.revoked) return false;
  if (comp.expiresAt) {
    const expMs = Date.parse(comp.expiresAt);
    if (Number.isFinite(expMs) && expMs <= Date.now()) return false;
  }
  if (comp.scope === 'all') return true;
  const normUid = (playerUid || '').trim();
  if (comp.targetPlayerUid && normUid && comp.targetPlayerUid === normUid) {
    return true;
  }
  const normName = playerName.trim().toLowerCase();
  if (comp.targetPlayerName && normName && comp.targetPlayerName.trim().toLowerCase() === normName) {
    return true;
  }
  return false;
}
