import type { PlayerState } from './rules';

export const ROYAL_PASS_SEASON_ID = 'season_1_starlight';
export const ROYAL_PASS_SEASON_NAME = 'シーズン1：星穹のロイヤル覇者';
export const ROYAL_PASS_XP_PER_TIER = 100;
export const ROYAL_PASS_MAX_TIER = 20;

export interface RoyalPassRewardItem {
  label: string;
  gold?: number;
  stones?: number;
  equipShards?: number;
  casinoCoins?: number;
  guildMedals?: number;
  combatItems?: Record<string, number>;
  unlockTitle?: string;
}

export interface RoyalPassTierDefinition {
  tier: number;
  requiredXp: number;
  freeReward: RoyalPassRewardItem;
  royalReward: RoyalPassRewardItem;
}

export interface RoyalPassState {
  seasonId: string;
  xp: number;
  unlockedRoyal: boolean;
  unlockedAt: string | null;
  claimedFreeTiers: number[];
  claimedRoyalTiers: number[];
}

export const ROYAL_PASS_TIERS: RoyalPassTierDefinition[] = Array.from(
  { length: ROYAL_PASS_MAX_TIER },
  (_, idx) => {
    const tier = idx + 1;
    const isMilestone = tier % 5 === 0;
    const isFinal = tier === ROYAL_PASS_MAX_TIER;

    const freeReward: RoyalPassRewardItem = isFinal
      ? {
          label: '35,000 G + 強化石×80 + 欠片×40',
          gold: 35000,
          stones: 80,
          equipShards: 40,
        }
      : isMilestone
      ? {
          label: `${(tier * 1200).toLocaleString()} G + 強化石×${tier * 2} + コイン×${tier * 15}`,
          gold: tier * 1200,
          stones: tier * 2,
          casinoCoins: tier * 15,
        }
      : tier % 2 === 0
      ? {
          label: `強化石×${8 + tier} + 特級ポーション×3`,
          stones: 8 + tier,
          combatItems: { item_hi_potion: 3 },
        }
      : {
          label: `${(1800 + tier * 400).toLocaleString()} G + 欠片×${3 + Math.floor(tier / 2)}`,
          gold: 1800 + tier * 400,
          equipShards: 3 + Math.floor(tier / 2),
        };

    const royalReward: RoyalPassRewardItem = isFinal
      ? {
          label: '👑 称号「星穹のロイヤル覇者」+ 150,000 G + 強化石×300 + コイン×2,000',
          gold: 150000,
          stones: 300,
          equipShards: 120,
          casinoCoins: 2000,
          guildMedals: 40,
          unlockTitle: '星穹のロイヤル覇者',
        }
      : isMilestone
      ? {
          label: `💎 ${(tier * 3500).toLocaleString()} G + 強化石×${tier * 6} + 欠片×${tier * 3} + コイン×${tier * 45}`,
          gold: tier * 3500,
          stones: tier * 6,
          equipShards: tier * 3,
          casinoCoins: tier * 45,
        }
      : tier % 2 === 0
      ? {
          label: `👑 強化石×${20 + tier * 2} + カジノコイン×${120 + tier * 15}`,
          stones: 20 + tier * 2,
          casinoCoins: 120 + tier * 15,
        }
      : {
          label: `👑 ${(5000 + tier * 900).toLocaleString()} G + 欠片×${10 + tier} + ギルドメダル×4`,
          gold: 5000 + tier * 900,
          equipShards: 10 + tier,
          guildMedals: 4,
        };

    return {
      tier,
      requiredXp: tier * ROYAL_PASS_XP_PER_TIER,
      freeReward,
      royalReward,
    };
  }
);

export function createInitialRoyalPassState(): RoyalPassState {
  return {
    seasonId: ROYAL_PASS_SEASON_ID,
    xp: 0,
    unlockedRoyal: false,
    unlockedAt: null,
    claimedFreeTiers: [],
    claimedRoyalTiers: [],
  };
}

export function ensureRoyalPassState(player: PlayerState): RoyalPassState {
  const cur = player.royalPass;
  const hasVipAutoUnlock = Boolean(player.vipPass?.active);
  if (!cur || cur.seasonId !== ROYAL_PASS_SEASON_ID) {
    return {
      ...createInitialRoyalPassState(),
      unlockedRoyal: hasVipAutoUnlock,
      unlockedAt: hasVipAutoUnlock ? new Date().toISOString() : null,
    };
  }
  return {
    ...cur,
    unlockedRoyal: cur.unlockedRoyal || hasVipAutoUnlock,
    claimedFreeTiers: Array.isArray(cur.claimedFreeTiers) ? cur.claimedFreeTiers : [],
    claimedRoyalTiers: Array.isArray(cur.claimedRoyalTiers) ? cur.claimedRoyalTiers : [],
  };
}

export function getRoyalPassTierFromXp(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  return Math.min(ROYAL_PASS_MAX_TIER, Math.floor(safeXp / ROYAL_PASS_XP_PER_TIER));
}

export function grantRoyalPassXp(
  player: PlayerState,
  deltaXp: number
): { updatedPlayer: PlayerState; prevTier: number; nextTier: number; tieredUp: boolean } {
  const safeDelta = Math.max(0, Math.floor(deltaXp || 0));
  const rp = ensureRoyalPassState(player);
  if (safeDelta <= 0) {
    const tier = getRoyalPassTierFromXp(rp.xp);
    return { updatedPlayer: player, prevTier: tier, nextTier: tier, tieredUp: false };
  }
  const prevTier = getRoyalPassTierFromXp(rp.xp);
  const nextXp = Math.min(ROYAL_PASS_MAX_TIER * ROYAL_PASS_XP_PER_TIER, rp.xp + safeDelta);
  const nextTier = getRoyalPassTierFromXp(nextXp);
  const updatedPlayer: PlayerState = {
    ...player,
    royalPass: {
      ...rp,
      xp: nextXp,
    },
  };
  return {
    updatedPlayer,
    prevTier,
    nextTier,
    tieredUp: nextTier > prevTier,
  };
}

export function unlockRoyalPassPremium(
  player: PlayerState,
  nowIso: string = new Date().toISOString()
): PlayerState {
  const rp = ensureRoyalPassState(player);
  return {
    ...player,
    royalPass: {
      ...rp,
      unlockedRoyal: true,
      unlockedAt: rp.unlockedAt || nowIso,
    },
  };
}

function applySingleReward(player: PlayerState, reward: RoyalPassRewardItem): PlayerState {
  const nextCombatItems: Record<string, number> = { ...(player.combatItems || {}) };
  if (reward.combatItems) {
    for (const [k, v] of Object.entries(reward.combatItems)) {
      if (v > 0) nextCombatItems[k] = (nextCombatItems[k] || 0) + v;
    }
  }
  const existingTitles = Array.isArray(player.unlockedTitles) ? player.unlockedTitles : [];
  const nextTitles =
    reward.unlockTitle && !existingTitles.includes(reward.unlockTitle)
      ? [...existingTitles, reward.unlockTitle]
      : existingTitles;

  return {
    ...player,
    gold: player.gold + (reward.gold || 0),
    stones: player.stones + (reward.stones || 0),
    equipShards: (player.equipShards || 0) + (reward.equipShards || 0),
    casinoCoins: (player.casinoCoins || 0) + (reward.casinoCoins || 0),
    guildMedals: (player.guildMedals || 0) + (reward.guildMedals || 0),
    combatItems: nextCombatItems,
    unlockedTitles: nextTitles,
    activeTitle: reward.unlockTitle || player.activeTitle,
  };
}

export function claimRoyalPassTierReward(
  player: PlayerState,
  tier: number,
  track: 'free' | 'royal'
): { ok: boolean; updatedPlayer: PlayerState; message: string } {
  const tierDef = ROYAL_PASS_TIERS.find((t) => t.tier === tier);
  if (!tierDef) {
    return { ok: false, updatedPlayer: player, message: '指定されたティアが見つかりません。' };
  }
  const rp = ensureRoyalPassState(player);
  const currentTier = getRoyalPassTierFromXp(rp.xp);
  if (currentTier < tier) {
    return { ok: false, updatedPlayer: player, message: `ティア ${tier} に到達していません。` };
  }
  if (track === 'royal' && !rp.unlockedRoyal) {
    return {
      ok: false,
      updatedPlayer: player,
      message: 'ロイヤルパス（有料トラック）を解放すると受け取れます。',
    };
  }
  const claimedList = track === 'free' ? rp.claimedFreeTiers : rp.claimedRoyalTiers;
  if (claimedList.includes(tier)) {
    return { ok: false, updatedPlayer: player, message: 'この報酬はすでに受け取り済みです。' };
  }

  const reward = track === 'free' ? tierDef.freeReward : tierDef.royalReward;
  const rewardedPlayer = applySingleReward(player, reward);
  const nextRp: RoyalPassState = {
    ...rp,
    claimedFreeTiers: track === 'free' ? [...rp.claimedFreeTiers, tier] : rp.claimedFreeTiers,
    claimedRoyalTiers: track === 'royal' ? [...rp.claimedRoyalTiers, tier] : rp.claimedRoyalTiers,
  };

  return {
    ok: true,
    updatedPlayer: { ...rewardedPlayer, royalPass: nextRp },
    message: `ロイヤルパス Tier ${tier}（${track === 'royal' ? 'ロイヤル' : '無料'}）受取：${reward.label}`,
  };
}

export function claimAllRoyalPassRewards(player: PlayerState): {
  claimedCount: number;
  updatedPlayer: PlayerState;
} {
  let cur = player;
  let claimedCount = 0;
  const rp = ensureRoyalPassState(cur);
  const maxReached = getRoyalPassTierFromXp(rp.xp);
  for (let tier = 1; tier <= maxReached; tier++) {
    const fRes = claimRoyalPassTierReward(cur, tier, 'free');
    if (fRes.ok) {
      cur = fRes.updatedPlayer;
      claimedCount += 1;
    }
    if (rp.unlockedRoyal) {
      const rRes = claimRoyalPassTierReward(cur, tier, 'royal');
      if (rRes.ok) {
        cur = rRes.updatedPlayer;
        claimedCount += 1;
      }
    }
  }
  return { claimedCount, updatedPlayer: cur };
}

export function getRoyalPassClaimableCount(player: PlayerState): number {
  const rp = ensureRoyalPassState(player);
  const currentTier = getRoyalPassTierFromXp(rp.xp);
  let count = 0;
  for (let tier = 1; tier <= currentTier; tier++) {
    if (!rp.claimedFreeTiers.includes(tier)) count += 1;
    if (rp.unlockedRoyal && !rp.claimedRoyalTiers.includes(tier)) count += 1;
  }
  return count;
}
