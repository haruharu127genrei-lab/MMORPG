import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialPlayerState } from './rules';
import {
  BOSS_GIMMICK_META,
  CALAMITY_BOSSES,
  RANDOM_SUMMON_MONSTER_POOL,
  getCalamityBossById,
  pickBossGimmick,
  pickRandomSummonMonsters,
} from './bossCatalog';
import {
  ROYAL_PASS_MAX_TIER,
  ROYAL_PASS_TIERS,
  ROYAL_PASS_XP_PER_TIER,
  claimAllRoyalPassRewards,
  claimRoyalPassTierReward,
  ensureRoyalPassState,
  getRoyalPassClaimableCount,
  getRoyalPassTierFromXp,
  grantRoyalPassXp,
  unlockRoyalPassPremium,
} from './royalPass';
import {
  WEEKLY_MISSIONS,
  claimWeeklyMissionReward,
  getClaimableWeeklyMissionCount,
  getWeeklyMissionIsoWeekKey,
  incrementWeeklyMissionProgress,
} from './weeklyMissions';
import {
  CASINO_KAROPAY_COINS_PER_DOLLAR,
  CASINO_KAROPAY_MAX_COINS,
  CASINO_KAROPAY_MIN_COINS,
  applyBillingRewardsToPlayer,
  calculateKaroPayCashoutDollars,
  getBillingProductById,
  validateCasinoCashoutInput,
} from './billing';

test('25 Calamity Bosses catalog integrity and chaotic gimmicks', () => {
  assert.equal(CALAMITY_BOSSES.length, 25);

  const ids = new Set<string>();
  const names = new Set<string>();
  for (let i = 0; i < CALAMITY_BOSSES.length; i++) {
    const boss = CALAMITY_BOSSES[i];
    assert.equal(boss.index, i + 1);
    assert.ok(!ids.has(boss.id), `duplicate boss id ${boss.id}`);
    assert.ok(!names.has(boss.name), `duplicate boss name ${boss.name}`);
    ids.add(boss.id);
    names.add(boss.name);

    assert.ok(boss.baseHp >= 1000);
    assert.ok(boss.baseAtk >= 20);
    assert.ok(boss.gimmicks.length >= 2, `boss ${boss.id} should have >=2 gimmicks`);
    for (const g of boss.gimmicks) {
      assert.ok(BOSS_GIMMICK_META[g], `unknown gimmick ${g}`);
    }
    assert.equal(getCalamityBossById(boss.id)?.name, boss.name);
  }

  // Every boss must support picking a gimmick and random minion summon pool
  const sampleBoss = CALAMITY_BOSSES[24];
  const pickedGimmick = pickBossGimmick(sampleBoss, () => 0.42);
  assert.ok(sampleBoss.gimmicks.includes(pickedGimmick));

  const summons = pickRandomSummonMonsters(3, () => 0.25);
  assert.equal(summons.length, 3);
  for (const s of summons) {
    assert.ok(RANDOM_SUMMON_MONSTER_POOL.includes(s));
  }
});

test('Royal Pass 20 tiers, XP progression, VIP/product unlock, and idempotent claiming', () => {
  assert.equal(ROYAL_PASS_TIERS.length, ROYAL_PASS_MAX_TIER);
  assert.equal(ROYAL_PASS_MAX_TIER, 20);

  let player = createInitialPlayerState();
  assert.equal(getRoyalPassTierFromXp(0), 0);
  assert.equal(getRoyalPassClaimableCount(player), 0);

  // Grant XP to reach Tier 3
  const xpRes = grantRoyalPassXp(player, ROYAL_PASS_XP_PER_TIER * 3 + 25);
  player = xpRes.updatedPlayer;
  assert.equal(xpRes.prevTier, 0);
  assert.equal(xpRes.nextTier, 3);
  assert.equal(xpRes.tieredUp, true);
  assert.equal(getRoyalPassClaimableCount(player), 3);

  // Royal track should be locked before purchase
  const lockedAttempt = claimRoyalPassTierReward(player, 1, 'royal');
  assert.equal(lockedAttempt.ok, false);

  // Free track claim works once and is idempotent
  const free1 = claimRoyalPassTierReward(player, 1, 'free');
  assert.equal(free1.ok, true);
  player = free1.updatedPlayer;
  const dupFree1 = claimRoyalPassTierReward(player, 1, 'free');
  assert.equal(dupFree1.ok, false);

  // Unlocking via KaroPay royal_pass_s1 product enables Royal track
  const rpProduct = getBillingProductById('royal_pass_s1');
  assert.ok(rpProduct, 'royal_pass_s1 product must exist in billing catalog');
  const grant = applyBillingRewardsToPlayer(player, rpProduct!, 'aeth_test_rp_0001');
  assert.equal(grant.applied, true);
  player = grant.updatedPlayer;
  assert.equal(ensureRoyalPassState(player).unlockedRoyal, true);
  // royal_pass_s1 also grants +300 bonus Royal Pass XP (Tier 3 -> Tier 6):
  // Tier 2..6 free (5) + Tier 1..6 royal (6) = 11 claimable
  assert.equal(getRoyalPassTierFromXp(ensureRoyalPassState(player).xp), 6);
  assert.equal(getRoyalPassClaimableCount(player), 11);

  const allRes = claimAllRoyalPassRewards(player);
  assert.equal(allRes.claimedCount, 11);
  player = allRes.updatedPlayer;
  assert.equal(getRoyalPassClaimableCount(player), 0);

  // Explicit unlock helper works cleanly
  const fresh = unlockRoyalPassPremium(createInitialPlayerState());
  assert.equal(ensureRoyalPassState(fresh).unlockedRoyal, true);
});

test('Weekly Missions progress, ISO week key, and reward + Royal Pass XP grant', () => {
  assert.ok(WEEKLY_MISSIONS.length >= 7);
  const sampleDate = new Date('2026-12-08T12:00:00Z');
  const weekKey = getWeeklyMissionIsoWeekKey(sampleDate);
  assert.match(weekKey, /^\d{4}-W\d{2}$/);

  let player = createInitialPlayerState();
  const baseGold = player.gold;
  const baseCoins = player.casinoCoins || 0;

  // Complete the 3 Calamity Boss weekly mission
  const p1 = incrementWeeklyMissionProgress(player, 'slay_calamity_bosses', 2, sampleDate);
  assert.equal(p1.newlyCompletedTitles.length, 0);
  const p2 = incrementWeeklyMissionProgress(p1.updatedPlayer, 'slay_calamity_bosses', 5, sampleDate);
  assert.equal(p2.newlyCompletedTitles.length, 1);
  player = p2.updatedPlayer;

  assert.equal(getClaimableWeeklyMissionCount(player, sampleDate), 1);

  const claimRes = claimWeeklyMissionReward(player, 'wm_calamity_3', sampleDate);
  assert.equal(claimRes.ok, true);
  player = claimRes.updatedPlayer;
  assert.ok(player.gold > baseGold);
  assert.ok((player.casinoCoins || 0) > baseCoins);
  assert.ok(ensureRoyalPassState(player).xp >= 450);

  // Double claim rejected
  const dupClaim = claimWeeklyMissionReward(player, 'wm_calamity_3', sampleDate);
  assert.equal(dupClaim.ok, false);
});

test('Casino Coin -> KaroPay balance cashout validation and conversion math', () => {
  assert.equal(CASINO_KAROPAY_COINS_PER_DOLLAR, 100);
  assert.equal(calculateKaroPayCashoutDollars(500), 5);
  assert.equal(calculateKaroPayCashoutDollars(12500), 125);

  // Valid request
  const valid = validateCasinoCashoutInput(1500, 'karon_user_01');
  assert.equal(valid.valid, true);
  assert.equal(valid.karopayDollars, 15);
  assert.equal(valid.karopayRecipient, 'karon_user_01');

  // Reject below minimum
  const tooLow = validateCasinoCashoutInput(CASINO_KAROPAY_MIN_COINS - 100, 'karon_user_01');
  assert.equal(tooLow.valid, false);

  // Reject above maximum
  const tooHigh = validateCasinoCashoutInput(CASINO_KAROPAY_MAX_COINS + 100, 'karon_user_01');
  assert.equal(tooHigh.valid, false);

  // Reject non-multiple of 100
  const nonMultiple = validateCasinoCashoutInput(550, 'karon_user_01');
  assert.equal(nonMultiple.valid, false);

  // Reject invalid/unsafe recipient characters
  const badRecipient = validateCasinoCashoutInput(1000, '<script>alert(1)</script>');
  assert.equal(badRecipient.valid, false);
});
