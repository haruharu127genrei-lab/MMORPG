import type { PlayerState } from './rules';

export type BillingMode = 'payment' | 'subscription';

export interface BillingSubscriptionSpec {
  interval: 'day' | 'week' | 'month';
  intervalCount: number;
}

export interface BillingRewardGrant {
  gold?: number;
  stones?: number;
  equipShards?: number;
  casinoCoins?: number;
  guildMedals?: number;
  combatItems?: Record<string, number>;
  unlockTitle?: string;
  unlockRoyalPass?: boolean;
  vipPass?: {
    planName: string;
    goldBonusPct: number;
    expBonusPct: number;
  };
}

export interface BillingProductDefinition {
  id: string;
  name: string;
  shortDesc: string;
  amount: number; // KaroEarth in-game dollars (positive integer)
  mode: BillingMode;
  subscription?: BillingSubscriptionSpec;
  badge?: string;
  accent: 'amber' | 'sky' | 'emerald' | 'purple';
  icon: string;
  rewardSummary: string[];
  rewards: BillingRewardGrant;
}

export interface BillingOrderRecord {
  orderId: string;
  productId: string;
  productName: string;
  amount: number;
  mode: BillingMode;
  sessionId: string;
  checkoutUrl: string;
  status: 'open' | 'paying' | 'paid' | 'expired' | 'canceled';
  fulfilled: boolean;
  payerName: string | null;
  subscriptionId: string | null;
  transferId: string | null;
  playerName: string;
  ownerUid: string | null;
  ownerEmail?: string | null;
  adminNote?: string | null;
  createdAt: string;
  expiresAt: string | null;
  paidAt: string | null;
  fulfilledAt: string | null;
  authMode: 'api_key' | 'receive_code';
}

export type OperatorNoticeCategory = 'important' | 'update' | 'event' | 'maintenance';

export interface OperatorNotice {
  id: string;
  category: OperatorNoticeCategory;
  title: string;
  body: string;
  pinned: boolean;
  publishedAt: string;
  updatedAt: string;
  author: string;
}

export function validateOperatorNoticeInput(raw: unknown): {
  valid: boolean;
  sanitized?: {
    category: OperatorNoticeCategory;
    title: string;
    body: string;
    pinned: boolean;
  };
  error?: string;
} {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const validCategories: OperatorNoticeCategory[] = ['important', 'update', 'event', 'maintenance'];
  const rawCat = String(obj.category || 'update').trim() as OperatorNoticeCategory;
  const category: OperatorNoticeCategory = validCategories.includes(rawCat) ? rawCat : 'update';
  const title = String(obj.title || '')
    .replace(/[\r\n\t<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const body = String(obj.body || '')
    .replace(/[<>]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, 1500);
  const pinned = Boolean(obj.pinned);

  if (title.length < 2) {
    return { valid: false, error: 'お知らせタイトルは2文字以上80文字以内で入力してください。' };
  }
  if (body.length < 4) {
    return { valid: false, error: 'お知らせ本文は4文字以上1500文字以内で入力してください。' };
  }
  return { valid: true, sanitized: { category, title, body, pinned } };
}

export const KAROPAY_DEFAULT_API_BASE = 'https://karopay.karon.jp';
export const KAROPAY_ALLOWED_HOSTS = new Set(['karopay.karon.jp']);

/**
 * Authoritative server & client catalog.
 * Prices are NEVER accepted from the browser; server resolves `amount` strictly by `productId`.
 */
export const BILLING_CATALOG: BillingProductDefinition[] = [
  {
    id: 'starter_pack',
    name: '冒険者スターターパック',
    shortDesc: '序盤〜中盤の装備強化と回復アイテムを一気に補強する人気パック',
    amount: 500,
    mode: 'payment',
    badge: '初回おすすめ',
    accent: 'emerald',
    icon: 'PACK',
    rewardSummary: [
      '45,000 G',
      '精錬強化石 ×150',
      '特級回復ポーション ×25',
      '魔力霊水 ×15',
    ],
    rewards: {
      gold: 45000,
      stones: 150,
      combatItems: {
        item_hi_potion: 25,
        item_ether_tonic: 15,
      },
    },
  },
  {
    id: 'refine_stone_pack',
    name: '古代鍛冶・精錬強化石パック',
    shortDesc: '武器・防具の＋100進化を目指す冒険者向けの強化資材セット',
    amount: 750,
    mode: 'payment',
    badge: '強化向け',
    accent: 'sky',
    icon: 'STONE',
    rewardSummary: [
      '精錬強化石 ×320',
      '武具の欠片 ×90',
      '60,000 G',
    ],
    rewards: {
      gold: 60000,
      stones: 320,
      equipShards: 90,
    },
  },
  {
    id: 'royal_casino_shard_pack',
    name: '王宮カジノ＆武具欠片パック',
    shortDesc: '王宮カジノのVIP景品交換や高レア装備交換に使える贅沢セット',
    amount: 1000,
    mode: 'payment',
    badge: '人気',
    accent: 'purple',
    icon: 'CASINO',
    rewardSummary: [
      'カジノコイン ×10,000',
      '武具の欠片 ×160',
      'ギルドメダル ×45',
      '轟雷爆弾 ×15',
    ],
    rewards: {
      casinoCoins: 10000,
      equipShards: 160,
      guildMedals: 45,
      combatItems: {
        item_dragon_bomb: 15,
      },
    },
  },
  {
    id: 'starlight_legend_pack',
    name: '星光レジェンド支援パック',
    shortDesc: '全資材を大容量で獲得し、限定称号「星光の支援者」を解放',
    amount: 2500,
    mode: 'payment',
    badge: '大容量',
    accent: 'amber',
    icon: 'LEGEND',
    rewardSummary: [
      '250,000 G',
      '精錬強化石 ×800',
      '武具の欠片 ×320',
      'カジノコイン ×20,000',
      '限定称号「星光の支援者」',
    ],
    rewards: {
      gold: 250000,
      stones: 800,
      equipShards: 320,
      casinoCoins: 20000,
      combatItems: {
        item_hi_potion: 40,
        item_chrono_hourglass: 15,
      },
      unlockTitle: '星光の支援者',
    },
  },
  {
    id: 'vip_monthly_pass',
    name: 'エセリア月額パス',
    shortDesc: 'KaroPay月額サブスク。獲得ゴールド+25%・獲得EXP+25%＆毎月特典',
    amount: 1000,
    mode: 'subscription',
    subscription: { interval: 'month', intervalCount: 1 },
    badge: '月額パス',
    accent: 'amber',
    icon: 'VIP',
    rewardSummary: [
      'VIP特権: 討伐Gold +25% / EXP +25%',
      '限定称号「エセリアVIP会員」',
      '即座に 80,000 G & 精錬強化石 ×240',
      'KaroPay /subscriptions からいつでも解約可',
    ],
    rewards: {
      gold: 80000,
      stones: 240,
      equipShards: 80,
      unlockTitle: 'エセリアVIP会員',
      vipPass: {
        planName: 'エセリア月額パス',
        goldBonusPct: 25,
        expBonusPct: 25,
      },
    },
  },
  {
    id: 'vip_royal_permanent',
    name: 'エセリア ロイヤルVIPパス',
    shortDesc: '1回払いで永久VIP特権(Gold+35%/EXP+35%)＆大規模スタート資材を解放',
    amount: 15000,
    mode: 'payment',
    badge: '永久VIP',
    accent: 'purple',
    icon: 'ROYAL_VIP',
    rewardSummary: [
      '永久VIP特権: 討伐Gold +35% / EXP +35%',
      '限定称号「ロイヤルVIP」',
      '400,000 G & 精錬強化石 ×1,500 & 欠片 ×500',
      'カジノコイン ×60,000',
    ],
    rewards: {
      gold: 400000,
      stones: 1500,
      equipShards: 500,
      casinoCoins: 60000,
      unlockTitle: 'ロイヤルVIP',
      vipPass: {
        planName: 'エセリア ロイヤルVIPパス',
        goldBonusPct: 35,
        expBonusPct: 35,
      },
    },
  },
  {
    id: 'royal_pass_s1',
    name: 'シーズン1 ロイヤルパス',
    shortDesc: '全20ティアのロイヤル限定報酬トラックを完全解放＋パスXP+300＆最高級資材',
    amount: 50000,
    mode: 'payment',
    badge: '最上位パス',
    accent: 'amber',
    icon: 'PASS',
    rewardSummary: [
      'シーズン1 ロイヤルパス有料トラック完全解放',
      '即座に ロイヤルパスXP +300（3ティア分）',
      '1,000,000 G & 精錬強化石 ×3,000 & 欠片 ×1,000',
      'カジノコイン ×150,000 & 限定称号「ロイヤルチャレンジャー」',
    ],
    rewards: {
      gold: 1000000,
      stones: 3000,
      equipShards: 1000,
      casinoCoins: 150000,
      unlockTitle: 'ロイヤルチャレンジャー',
      unlockRoyalPass: true,
    },
  },
];

export function getBillingProductById(productId: string): BillingProductDefinition | null {
  return BILLING_CATALOG.find((p) => p.id === productId) || null;
}

/**
 * Validates that a KaroPay API base or checkout URL uses HTTPS on an allowed KaroPay host.
 * Protects against unsafe redirect URLs.
 */
export function resolveSafeKaroPayBaseUrl(rawBase?: string | null): string {
  const candidate = String(rawBase || '').trim() || KAROPAY_DEFAULT_API_BASE;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return KAROPAY_DEFAULT_API_BASE;
    if (!KAROPAY_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return KAROPAY_DEFAULT_API_BASE;
    }
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return KAROPAY_DEFAULT_API_BASE;
  }
}

export function isSafeKaroPayCheckoutUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return (
      parsed.protocol === 'https:' &&
      KAROPAY_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase()) &&
      (parsed.pathname.startsWith('/checkout/') || parsed.pathname.startsWith('/pay/'))
    );
  } catch {
    return false;
  }
}

export interface KaroPayCheckoutSessionPayload {
  id?: string;
  status?: string;
  amount?: number;
  clientReferenceId?: string;
  payerName?: string | null;
  transferId?: string | null;
  paidAt?: string | null;
  expiresAt?: string | null;
  subscription?: { id?: string | null } | null;
}

/**
 * Verifies a KaroPay Checkout Session against our authoritative local order record.
 */
export function verifyKaroPaySessionAgainstOrder(
  order: Pick<BillingOrderRecord, 'orderId' | 'amount' | 'sessionId'>,
  session: KaroPayCheckoutSessionPayload | null | undefined
): { validPaid: boolean; reason: string } {
  if (!session || typeof session !== 'object') {
    return { validPaid: false, reason: 'SESSION_MISSING' };
  }
  if (session.id && session.id !== order.sessionId) {
    return { validPaid: false, reason: 'SESSION_ID_MISMATCH' };
  }
  if (session.status !== 'paid') {
    return { validPaid: false, reason: `STATUS_${String(session.status || 'UNKNOWN').toUpperCase()}` };
  }
  if (Number(session.amount) !== order.amount) {
    return { validPaid: false, reason: 'AMOUNT_MISMATCH' };
  }
  if (String(session.clientReferenceId || '') !== order.orderId) {
    return { validPaid: false, reason: 'REFERENCE_MISMATCH' };
  }
  return { validPaid: true, reason: 'OK' };
}

/**
 * Idempotently applies purchased product rewards to `PlayerState`.
 * Guards against duplicate redemption via `player.claimedOrderIds`.
 */
export function applyBillingRewardsToPlayer(
  player: PlayerState,
  product: BillingProductDefinition,
  orderId: string,
  subscriptionId: string | null = null,
  nowIso: string = new Date().toISOString()
): { updatedPlayer: PlayerState; applied: boolean; summaryText: string } {
  const claimed = Array.isArray(player.claimedOrderIds) ? player.claimedOrderIds : [];
  if (claimed.includes(orderId)) {
    return {
      updatedPlayer: player,
      applied: false,
      summaryText: 'この注文の特典はすでに受け取り済みです。',
    };
  }

  const r = product.rewards;
  const nextCombatItems: Record<string, number> = { ...(player.combatItems || {}) };
  if (r.combatItems) {
    for (const [itemId, qty] of Object.entries(r.combatItems)) {
      if (qty > 0) {
        nextCombatItems[itemId] = (nextCombatItems[itemId] || 0) + qty;
      }
    }
  }

  const existingTitles = Array.isArray(player.unlockedTitles) ? player.unlockedTitles : [];
  const nextTitles =
    r.unlockTitle && !existingTitles.includes(r.unlockTitle)
      ? [...existingTitles, r.unlockTitle]
      : existingTitles;

  // Preserve higher VIP tier if player upgrades from monthly VIP (25%) to Royal VIP (35%)
  let nextVip = player.vipPass || null;
  if (r.vipPass) {
    const curGoldBonus = nextVip?.active ? nextVip.goldBonusPct : 0;
    const curExpBonus = nextVip?.active ? nextVip.expBonusPct : 0;
    nextVip = {
      active: true,
      subscriptionId: subscriptionId || nextVip?.subscriptionId || null,
      activatedAt: nowIso,
      planName:
        r.vipPass.goldBonusPct >= curGoldBonus ? r.vipPass.planName : nextVip?.planName || r.vipPass.planName,
      goldBonusPct: Math.max(curGoldBonus, r.vipPass.goldBonusPct),
      expBonusPct: Math.max(curExpBonus, r.vipPass.expBonusPct),
    };
  }

  const existingRp = player.royalPass || {
    seasonId: 'season_1_starlight',
    xp: 0,
    unlockedRoyal: false,
    unlockedAt: null,
    claimedFreeTiers: [],
    claimedRoyalTiers: [],
  };
  const nextRoyalPass = r.unlockRoyalPass
    ? {
        ...existingRp,
        unlockedRoyal: true,
        unlockedAt: existingRp.unlockedAt || nowIso,
        xp: Math.min(2000, existingRp.xp + (product.id === 'royal_pass_s1' ? 300 : 0)),
      }
    : player.royalPass;

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + (r.gold || 0),
    stones: player.stones + (r.stones || 0),
    equipShards: (player.equipShards || 0) + (r.equipShards || 0),
    casinoCoins: (player.casinoCoins || 0) + (r.casinoCoins || 0),
    guildMedals: (player.guildMedals || 0) + (r.guildMedals || 0),
    combatItems: nextCombatItems,
    unlockedTitles: nextTitles,
    activeTitle: r.unlockTitle || player.activeTitle,
    vipPass: nextVip,
    royalPass: nextRoyalPass,
    claimedOrderIds: [...claimed, orderId].slice(-100),
  };

  return {
    updatedPlayer,
    applied: true,
    summaryText: `「${product.name}」の特典（${product.rewardSummary.slice(0, 3).join(' / ')}）を受け取りました。`,
  };
}

export function applyVipRewardBonus(
  baseValue: number,
  bonusPct: number | undefined
): number {
  if (!bonusPct || bonusPct <= 0 || baseValue <= 0) return baseValue;
  return Math.round(baseValue * (1 + bonusPct / 100));
}

// --- Casino Coin -> KaroPay Balance Cashout (Fixed 1,000 Coins = $1 KaroPay, Manual Review Only) ---
// Rate: 1,000 G = 1 Casino Coin / 1,000 Casino Coins = $1 KaroPay (manual review only; no auto-payout).
export const CASINO_KAROPAY_COINS_PER_DOLLAR = 1000;
export const CASINO_KAROPAY_MIN_COINS = 1000; // $1 minimum
export const CASINO_KAROPAY_MAX_COINS = 1000000; // $1,000 maximum per request
export const CASINO_BREAK_EVEN_TARGET_RATIO = 0.5; // 50% revenue-to-payout break-even target

export interface BreakEvenCashoutContext {
  totalRevenueDollars?: number;
  totalCashedOutDollars?: number;
  playerSpentCoins?: number;
  playerWonCoins?: number;
}

export interface BreakEvenCashoutQuote {
  coinAmount: number;
  baseDollars: number;
  karopayDollars: number;
  effectiveCoinsPerDollar: number;
  serverBalanceFactor: number;
  consumptionFactor: number;
  effectiveMultiplier: number;
  projectedPayoutRatioPct: number;
  statusLabel: string;
}

export interface CasinoCashoutRequest {
  cashoutId: string;
  playerName: string;
  playerUid?: string | null;
  playerEmail?: string | null;
  karopayRecipient: string;
  coinAmount: number;
  karopayDollars: number;
  effectiveCoinsPerDollar?: number;
  breakEvenMultiplier?: number;
  status: 'pending' | 'paid' | 'rejected';
  transferId: string | null;
  adminNote: string | null;
  createdAt: string;
  processedAt: string | null;
}

export function calculateKaroPayCashoutDollars(coinAmount: number): number {
  const safe = Math.max(0, Math.floor(Number(coinAmount) || 0));
  return Math.floor(safe / CASINO_KAROPAY_COINS_PER_DOLLAR);
}

/**
 * Computes a revenue- and consumption-balanced ("ごぶごぶ" ~50:50) KaroPay cashout quote.
 * - Keeps overall KaroPay payouts aligned near 50% of billing revenue (preventing deficit).
 * - Rewards players who actively wager/consume coins inside the casino vs. immediate cashout.
 */
export function computeBreakEvenCashoutQuote(
  coinAmountRaw: number,
  context: BreakEvenCashoutContext = {}
): BreakEvenCashoutQuote {
  const coinAmount = Math.max(0, Math.floor(Number(coinAmountRaw) || 0));
  const baseDollars = calculateKaroPayCashoutDollars(coinAmount);
  if (coinAmount <= 0 || baseDollars <= 0) {
    return {
      coinAmount: 0,
      baseDollars: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      serverBalanceFactor: 1,
      consumptionFactor: 1,
      effectiveMultiplier: 1,
      projectedPayoutRatioPct: 0,
      statusLabel: '固定レート（1,000コイン = $1・手動審査）',
    };
  }

  const revenueDollars = Math.max(0, Number(context.totalRevenueDollars) || 0);
  const cashedOutDollars = Math.max(0, Number(context.totalCashedOutDollars) || 0);
  const effectivePoolDollars = Math.max(2000, revenueDollars);
  const karopayDollars = baseDollars;
  const projectedPayoutRatioPct = Number(
    (((cashedOutDollars + karopayDollars) / effectivePoolDollars) * 100).toFixed(1)
  );

  return {
    coinAmount,
    baseDollars,
    karopayDollars,
    effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
    serverBalanceFactor: 1,
    consumptionFactor: 1,
    effectiveMultiplier: 1,
    projectedPayoutRatioPct,
    statusLabel: '固定レート（1,000コイン = $1・手動審査）',
  };
}

export function validateCasinoCashoutInput(
  coinAmountRaw: unknown,
  recipientRaw: unknown,
  context: BreakEvenCashoutContext = {}
): {
  valid: boolean;
  coinAmount: number;
  karopayDollars: number;
  effectiveCoinsPerDollar: number;
  breakEvenMultiplier: number;
  statusLabel: string;
  karopayRecipient: string;
  error?: string;
} {
  const coinAmount = Math.floor(Number(coinAmountRaw) || 0);
  const karopayRecipient = String(recipientRaw || '')
    .replace(/[\r\n\t<>]/g, '')
    .trim();

  if (!Number.isFinite(coinAmount) || coinAmount < CASINO_KAROPAY_MIN_COINS) {
    return {
      valid: false,
      coinAmount: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      breakEvenMultiplier: 1,
      statusLabel: '標準バランス（ごぶごぶ適正）',
      karopayRecipient,
      error: `最低換金額は ${CASINO_KAROPAY_MIN_COINS.toLocaleString()} コイン（基準 $${
        CASINO_KAROPAY_MIN_COINS / CASINO_KAROPAY_COINS_PER_DOLLAR
      }）からです。`,
    };
  }
  if (coinAmount > CASINO_KAROPAY_MAX_COINS) {
    return {
      valid: false,
      coinAmount: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      breakEvenMultiplier: 1,
      statusLabel: '標準バランス（ごぶごぶ適正）',
      karopayRecipient,
      error: `1回あたりの上限は ${CASINO_KAROPAY_MAX_COINS.toLocaleString()} コイン（基準 $${
        CASINO_KAROPAY_MAX_COINS / CASINO_KAROPAY_COINS_PER_DOLLAR
      }）までです。`,
    };
  }
  if (coinAmount % CASINO_KAROPAY_COINS_PER_DOLLAR !== 0) {
    return {
      valid: false,
      coinAmount: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      breakEvenMultiplier: 1,
      statusLabel: '標準バランス（ごぶごぶ適正）',
      karopayRecipient,
      error: `${CASINO_KAROPAY_COINS_PER_DOLLAR} コイン単位で指定してください。`,
    };
  }
  if (karopayRecipient.length < 2 || karopayRecipient.length > 48) {
    return {
      valid: false,
      coinAmount: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      breakEvenMultiplier: 1,
      statusLabel: '標準バランス（ごぶごぶ適正）',
      karopayRecipient,
      error: 'KaroPayの受取アカウント名・IDを2〜48文字で入力してください。',
    };
  }
  if (!/^[a-zA-Z0-9_.\-@]+$/.test(karopayRecipient)) {
    return {
      valid: false,
      coinAmount: 0,
      karopayDollars: 0,
      effectiveCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      breakEvenMultiplier: 1,
      statusLabel: '標準バランス（ごぶごぶ適正）',
      karopayRecipient,
      error: 'KaroPayアカウント名・IDは半角英数字と _ . - @ のみ使用できます。',
    };
  }

  const quote = computeBreakEvenCashoutQuote(coinAmount, context);
  return {
    valid: true,
    coinAmount,
    karopayDollars: quote.karopayDollars,
    effectiveCoinsPerDollar: quote.effectiveCoinsPerDollar,
    breakEvenMultiplier: quote.effectiveMultiplier,
    statusLabel: quote.statusLabel,
    karopayRecipient,
  };
}
