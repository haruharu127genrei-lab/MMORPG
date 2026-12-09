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
  CASINO_BREAK_EVEN_TARGET_RATIO,
  CASINO_KAROPAY_COINS_PER_DOLLAR,
  CASINO_KAROPAY_MAX_COINS,
  CASINO_KAROPAY_MIN_COINS,
  applyBillingRewardsToPlayer,
  calculateKaroPayCashoutDollars,
  computeBreakEvenCashoutQuote,
  getBillingProductById,
  validateCasinoCashoutInput,
} from './billing';
import {
  BEGINNER_LOGIN_DAYS,
  BEGINNER_LOGIN_MIN_GOLD,
  BEGINNER_LOGIN_TOTAL_DAYS,
  DAILY_LOGIN_BASE_GOLD,
  DAILY_LOGIN_ROULETTE_SLOTS,
  ServerCompensationRecord,
  canSpinDailyLoginRoulette,
  claimAllPresentBoxItems,
  claimPresentBoxItem,
  deliverBeginnerLoginDayToPresentBox,
  doesCompensationMatchPlayer,
  getNextDeliverableBeginnerDay,
  getUnclaimedPresentCount,
  mergeServerCompensationsIntoPresentBox,
  spinDailyLoginRouletteToPresentBox,
  validateCompensationPayload,
} from './loginBonusAndPresents';
import { sanitizePlayerState } from './saveStorage';
import {
  OPERATOR_SHARED_ANTICHEAT_POLICY,
  RAPID_INPUT_MAX_PER_WINDOW,
  RAPID_INPUT_WINDOW_MS,
  RapidInputGuard,
  validateAntiCheatReportPayload,
} from './antiCheatGuard';
import { detectIOSBrowserEnvironment } from '../hooks/usePWAInstall';
import {
  PLAYER_NAME_MAX_LENGTH,
  buildLinkedGoogleAccountRecord,
  maskEmailForDisplay,
  sanitizePlayerNameInput,
  suggestPlayerNameFromGoogle,
  validatePlayerName,
} from './playerProfile';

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

test('Casino Coin -> KaroPay 50:50 break-even cashout calibration and validation', () => {
  assert.equal(CASINO_KAROPAY_COINS_PER_DOLLAR, 20);
  assert.equal(CASINO_BREAK_EVEN_TARGET_RATIO, 0.5);
  assert.equal(calculateKaroPayCashoutDollars(1000), 50);
  assert.equal(calculateKaroPayCashoutDollars(10000), 500);

  // Full active play (playerSpentCoins >= coinAmount) within 50% pool returns full 1.0x base ($500 for 10,000 coins = 50% of $1,000 pack)
  const activeQuote = computeBreakEvenCashoutQuote(10000, {
    totalRevenueDollars: 10000,
    totalCashedOutDollars: 2000,
    playerSpentCoins: 12000,
  });
  assert.equal(activeQuote.baseDollars, 500);
  assert.equal(activeQuote.serverBalanceFactor, 1);
  assert.equal(activeQuote.consumptionFactor, 1);
  assert.equal(activeQuote.karopayDollars, 500);

  // Unplayed immediate cashout scales down via consumptionFactor (0.70x)
  const unplayedQuote = computeBreakEvenCashoutQuote(10000, {
    totalRevenueDollars: 10000,
    totalCashedOutDollars: 0,
    playerSpentCoins: 0,
  });
  assert.equal(unplayedQuote.consumptionFactor, 0.7);
  assert.equal(unplayedQuote.karopayDollars, 350);

  // High server payout ratio (>50%) throttles payout dynamically via serverBalanceFactor
  const overBudgetQuote = computeBreakEvenCashoutQuote(10000, {
    totalRevenueDollars: 2000,
    totalCashedOutDollars: 1200,
    playerSpentCoins: 10000,
  });
  assert.ok(overBudgetQuote.serverBalanceFactor < 1);
  assert.ok(overBudgetQuote.karopayDollars < 500);

  // Valid request
  const valid = validateCasinoCashoutInput(2000, 'karon_user_01', {
    totalRevenueDollars: 10000,
    totalCashedOutDollars: 0,
    playerSpentCoins: 2000,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.karopayDollars, 100);
  assert.equal(valid.karopayRecipient, 'karon_user_01');

  // Reject below minimum
  const tooLow = validateCasinoCashoutInput(CASINO_KAROPAY_MIN_COINS - 20, 'karon_user_01');
  assert.equal(tooLow.valid, false);

  // Reject above maximum
  const tooHigh = validateCasinoCashoutInput(CASINO_KAROPAY_MAX_COINS + 20, 'karon_user_01');
  assert.equal(tooHigh.valid, false);

  // Reject non-multiple of CASINO_KAROPAY_COINS_PER_DOLLAR (20)
  const nonMultiple = validateCasinoCashoutInput(1010, 'karon_user_01');
  assert.equal(nonMultiple.valid, false);

  // Reject invalid/unsafe recipient characters
  const badRecipient = validateCasinoCashoutInput(1000, '<script>alert(1)</script>');
  assert.equal(badRecipient.valid, false);
});

test('Daily Login Bonus awards guaranteed 100G + roulette reward into Present Box once per day', () => {
  assert.equal(DAILY_LOGIN_BASE_GOLD, 100);
  assert.ok(DAILY_LOGIN_ROULETTE_SLOTS.length >= 6);

  let player = createInitialPlayerState();
  const day1 = '2026-12-08';
  assert.equal(canSpinDailyLoginRoulette(player, day1), true);

  const forcedSlot = DAILY_LOGIN_ROULETTE_SLOTS.find((s) => s.id === 'roulette_shards_10')!;
  assert.ok(forcedSlot);
  const spinRes = spinDailyLoginRouletteToPresentBox(player, day1, () => 0.5, forcedSlot);
  assert.equal(spinRes.ok, true);
  assert.ok(spinRes.present);
  assert.equal(spinRes.present!.category, 'daily_login');
  assert.equal(
    spinRes.present!.rewards.gold,
    DAILY_LOGIN_BASE_GOLD + (forcedSlot.rewards.gold || 0)
  );
  assert.equal(spinRes.present!.rewards.equipShards, forcedSlot.rewards.equipShards);

  player = spinRes.updatedPlayer;
  assert.equal(canSpinDailyLoginRoulette(player, day1), false);
  assert.equal(getUnclaimedPresentCount(player), 1);

  // Second spin on the same day must be rejected
  const dupSpin = spinDailyLoginRouletteToPresentBox(player, day1, () => 0.5, forcedSlot);
  assert.equal(dupSpin.ok, false);

  // Next day increments streak and allows spinning again
  const day2 = '2026-12-09';
  assert.equal(canSpinDailyLoginRoulette(player, day2), true);
  const jackpotSlot = DAILY_LOGIN_ROULETTE_SLOTS.find((s) => s.id === 'roulette_jackpot')!;
  assert.ok(jackpotSlot);
  const spin2 = spinDailyLoginRouletteToPresentBox(player, day2, () => 0.5, jackpotSlot);
  assert.equal(spin2.ok, true);
  assert.equal(spin2.present!.rewards.gold, DAILY_LOGIN_BASE_GOLD + (jackpotSlot.rewards.gold || 0));
  assert.equal(spin2.present!.rewards.stones, jackpotSlot.rewards.stones);
  assert.equal(spin2.updatedPlayer.loginBonusState?.dailyStreak, 2);
});

test('7-Day Beginner Login Bonus gives at least 300G every day and unlocks Day 7 title via Present Box', () => {
  assert.equal(BEGINNER_LOGIN_TOTAL_DAYS, 7);
  assert.equal(BEGINNER_LOGIN_DAYS.length, 7);
  assert.equal(BEGINNER_LOGIN_MIN_GOLD, 300);

  for (let i = 0; i < BEGINNER_LOGIN_DAYS.length; i++) {
    const def = BEGINNER_LOGIN_DAYS[i];
    assert.equal(def.day, i + 1);
    assert.ok(
      (def.rewards.gold || 0) >= 300,
      `Beginner Day ${def.day} must award at least 300G`
    );
  }

  let player = createInitialPlayerState();
  for (let d = 1; d <= 7; d++) {
    const dateKey = `2026-12-${String(10 + d).padStart(2, '0')}`;
    assert.equal(getNextDeliverableBeginnerDay(player, dateKey)?.day, d);

    const deliverRes = deliverBeginnerLoginDayToPresentBox(player, dateKey);
    assert.equal(deliverRes.ok, true);
    assert.equal(deliverRes.dayDef?.day, d);
    assert.ok((deliverRes.present!.rewards.gold || 0) >= 300);
    player = deliverRes.updatedPlayer;

    // Cannot deliver a second beginner day on the same calendar date
    assert.equal(getNextDeliverableBeginnerDay(player, dateKey), null);
    const sameDayRetry = deliverBeginnerLoginDayToPresentBox(player, dateKey);
    assert.equal(sameDayRetry.ok, false);
  }

  // All 7 days delivered -> no more deliverable days
  assert.equal(getNextDeliverableBeginnerDay(player, '2026-12-25'), null);
  assert.equal(getUnclaimedPresentCount(player), 7);

  // Claim all 7 beginner bonuses from Present Box
  const goldBefore = player.gold;
  const claimAll = claimAllPresentBoxItems(player);
  assert.equal(claimAll.claimedCount, 7);
  assert.ok(claimAll.updatedPlayer.gold >= goldBefore + 300 * 7);
  assert.equal(getUnclaimedPresentCount(claimAll.updatedPlayer), 0);
  assert.ok((claimAll.updatedPlayer.unlockedTitles || []).includes('新星の開拓者'));
});

test('Operator Compensation validation, all vs individual targeting, Present Box merge, and idempotent claim', () => {
  // Reject invalid individual compensation missing target
  const missingTarget = validateCompensationPayload({
    scope: 'individual',
    title: '個別補填',
    message: 'テスト補填',
    rewards: { gold: 500 },
  });
  assert.equal(missingTarget.valid, false);

  // Reject zero-reward compensation
  const emptyRewards = validateCompensationPayload({
    scope: 'all',
    title: '無報酬テスト',
    message: 'テスト',
    rewards: { gold: 0, stones: 0 },
  });
  assert.equal(emptyRewards.valid, false);

  // Valid all-player compensation
  const validAll = validateCompensationPayload({
    scope: 'all',
    title: 'メンテナンス補填',
    message: 'ご協力ありがとうございます',
    rewards: { gold: 500, stones: 5, equipShards: 10 },
  });
  assert.equal(validAll.valid, true);

  // Valid individual compensation
  const validInd = validateCompensationPayload({
    scope: 'individual',
    targetPlayerName: 'Alice',
    title: '個別お詫び補填',
    message: '不具合補填です',
    rewards: { gold: 1200, casinoCoins: 50, combatItems: { item_hi_potion: 3 } },
  });
  assert.equal(validInd.valid, true);

  const compAll: ServerCompensationRecord = {
    id: 'comp_all_001',
    scope: 'all',
    targetPlayerName: null,
    targetPlayerUid: null,
    title: validAll.sanitized!.title,
    message: validAll.sanitized!.message,
    rewards: validAll.sanitized!.rewards,
    createdAt: '2026-12-08T10:00:00.000Z',
    expiresAt: null,
    createdBy: 'admin',
    revoked: false,
  };
  const compAlice: ServerCompensationRecord = {
    id: 'comp_ind_alice',
    scope: 'individual',
    targetPlayerName: 'Alice',
    targetPlayerUid: null,
    title: validInd.sanitized!.title,
    message: validInd.sanitized!.message,
    rewards: validInd.sanitized!.rewards,
    createdAt: '2026-12-08T10:05:00.000Z',
    expiresAt: null,
    createdBy: 'admin',
    revoked: false,
  };
  const compRevoked: ServerCompensationRecord = {
    ...compAll,
    id: 'comp_revoked',
    revoked: true,
  };

  // Targeting isolation: Bob only sees compAll, Alice sees compAll + compAlice, neither sees revoked
  assert.equal(doesCompensationMatchPlayer(compAll, 'Bob'), true);
  assert.equal(doesCompensationMatchPlayer(compAlice, 'Bob'), false);
  assert.equal(doesCompensationMatchPlayer(compAlice, 'alice'), true); // case-insensitive
  assert.equal(doesCompensationMatchPlayer(compRevoked, 'Alice'), false);

  let alice = { ...createInitialPlayerState(), name: 'Alice' };
  const merged1 = mergeServerCompensationsIntoPresentBox(alice, [compAll, compAlice, compRevoked]);
  assert.equal(merged1.newlyAddedCount, 2);
  alice = merged1.updatedPlayer;
  assert.equal(getUnclaimedPresentCount(alice), 2);

  // Re-merging same compensations does not create duplicates
  const mergedDup = mergeServerCompensationsIntoPresentBox(alice, [compAll, compAlice]);
  assert.equal(mergedDup.newlyAddedCount, 0);

  // Claim individual present & verify rewards + idempotency
  const alicePresentId = alice.presentBoxItems!.find(
    (item) => item.compensationId === 'comp_ind_alice'
  )!.id;
  const goldBefore = alice.gold;
  const potionsBefore = alice.combatItems?.item_hi_potion || 0;
  const claimRes = claimPresentBoxItem(alice, alicePresentId);
  assert.equal(claimRes.ok, true);
  alice = claimRes.updatedPlayer;
  assert.equal(alice.gold, goldBefore + 1200);
  assert.equal(alice.combatItems?.item_hi_potion, potionsBefore + 3);
  assert.ok(alice.claimedCompensationIds?.includes('comp_ind_alice'));

  // Double-claim rejected & re-sync after claim does not re-add claimed compensation
  assert.equal(claimPresentBoxItem(alice, alicePresentId).ok, false);
  assert.equal(
    mergeServerCompensationsIntoPresentBox(alice, [compAll, compAlice]).newlyAddedCount,
    0
  );

  // Save sanitization preserves loginBonusState, presentBoxItems, and claimedCompensationIds
  const sanitized = sanitizePlayerState(alice);
  assert.equal(sanitized.presentBoxItems?.length, 2);
  assert.ok(sanitized.claimedCompensationIds?.includes('comp_ind_alice'));
});

test('Initial player name validation and lightweight Google login account persistence', () => {
  // Reject blank or whitespace-only names
  assert.equal(validatePlayerName('').valid, false);
  assert.equal(validatePlayerName('   ').valid, false);

  // Reject unsafe script/HTML characters and over-length names
  assert.equal(validatePlayerName('<script>').valid, false);
  assert.equal(validatePlayerName('a'.repeat(PLAYER_NAME_MAX_LENGTH + 1)).valid, false);
  assert.equal(sanitizePlayerNameInput('  <b>カイト</b>  '), 'bカイトb');

  // Accept valid Japanese / alphanumeric player names
  const validName = validatePlayerName('  カイト_01  ');
  assert.equal(validName.valid, true);
  assert.equal(validName.sanitized, 'カイト_01');

  // Email masking and Google display name suggestion
  assert.equal(maskEmailForDisplay('hero.player@gmail.com'), 'he***@gmail.com');
  assert.equal(suggestPlayerNameFromGoogle('Sakura Knight', 'sakura@gmail.com'), 'Sakura Knight');
  assert.equal(suggestPlayerNameFromGoogle('', 'adventurer99@gmail.com'), 'adventurer99');

  // Lightweight Google login record creation, server profile merge, and saveStorage round-trip
  const firstLink = buildLinkedGoogleAccountRecord(
    null,
    { uid: 'uid_google_123', email: 'hero@gmail.com', displayName: 'Hero' },
    null,
    '2026-12-08T01:00:00.000Z'
  );
  assert.equal(firstLink.uid, 'uid_google_123');
  assert.equal(firstLink.loginCount, 1);
  assert.equal(firstLink.linkedAt, '2026-12-08T01:00:00.000Z');

  const secondLink = buildLinkedGoogleAccountRecord(
    firstLink,
    { uid: 'uid_google_123', email: 'hero@gmail.com', displayName: 'Hero' },
    {
      uid: 'uid_google_123',
      firstLoginAt: '2026-12-08T01:00:00.000Z',
      lastLoginAt: '2026-12-08T05:00:00.000Z',
      loginCount: 3,
    }
  );
  assert.equal(secondLink.linkedAt, '2026-12-08T01:00:00.000Z');
  assert.equal(secondLink.loginCount, 3);

  const savedPlayer = sanitizePlayerState({
    ...createInitialPlayerState(),
    name: validName.sanitized,
    nameRegistered: true,
    linkedGoogleAccount: secondLink,
  });
  assert.equal(savedPlayer.name, 'カイト_01');
  assert.equal(savedPlayer.nameRegistered, true);
  assert.equal(savedPlayer.linkedGoogleAccount?.uid, 'uid_google_123');
  assert.equal(savedPlayer.linkedGoogleAccount?.loginCount, 3);
});

test('RapidInputGuard enforces 200 inputs per 5s window, reports excess, and recovers after window expiry', () => {
  assert.equal(RAPID_INPUT_WINDOW_MS, 5000);
  assert.equal(RAPID_INPUT_MAX_PER_WINDOW, 200);
  assert.equal(OPERATOR_SHARED_ANTICHEAT_POLICY.length, 2);

  // 1. Fast natural human tapping (50 taps across ~4.5s with human jitter) must pass with zero reports
  const humanGuard = new RapidInputGuard();
  let t = 100_000;
  const jitterPattern = [72, 95, 118, 84, 132, 79, 105, 91, 126, 88];
  for (let i = 0; i < 50; i += 1) {
    t += jitterPattern[i % jitterPattern.length];
    const res = humanGuard.recordInput('normal_attack', true, t);
    assert.equal(res.allowed, true);
    assert.equal(res.report, null);
  }

  // 2. Manual rapid tapping exceeding 200 inputs inside 5 seconds:
  //    First 200 allowed, 201st+ silently blocked and emits report; rolling window recovers after 5s
  const capGuard = new RapidInputGuard();
  let t2 = 200_000;
  let reportCount = 0;
  let capturedViolation: string | null = null;
  // Use wide variable spacing totaling ~4800ms for 200 taps (~24ms avg with irregular bursts)
  // Note: keep intervals mixed so we verify the 200/5s cap cleanly
  for (let i = 1; i <= 205; i += 1) {
    // Alternating bursty timestamps within 4900ms window
    t2 += i % 2 === 0 ? 18 : 28;
    const res = capGuard.recordInput('normal_attack', true, t2);
    if (i <= 200) {
      assert.equal(res.allowed, true, `Input #${i} should be allowed`);
    } else {
      assert.equal(res.allowed, false, `Input #${i} (>200 in 5s) must be blocked`);
    }
    if (res.report) {
      reportCount += 1;
      capturedViolation = res.report.violationType;
      assert.ok(
        res.report.signals.includes('window_200_exceeded') ||
          res.report.violationType === 'auto_clicker_tool'
      );
    }
  }
  assert.ok(reportCount >= 1, 'Must emit at least one operator report when exceeding 200 in 5s');
  assert.ok(capturedViolation !== null);

  // After rolling 5-second window expires, inputs are allowed again
  const afterWindow = capGuard.recordInput('normal_attack', true, t2 + RAPID_INPUT_WINDOW_MS + 100);
  assert.equal(afterWindow.allowed, true);
  assert.equal(afterWindow.windowCount5s, 1);
});

test('RapidInputGuard detects auto-clicker tools (untrusted events, robotic constant interval, inhuman CPS, sub-5ms bursts) and validates server report payloads', () => {
  // (a) Untrusted synthetic DOM events
  const synthGuard = new RapidInputGuard();
  let synthReported = false;
  for (let i = 0; i < 6; i += 1) {
    const res = synthGuard.recordInput('synthetic_click', false, 300_000 + i * 120);
    if (res.report) {
      synthReported = true;
      assert.equal(res.report.violationType, 'auto_clicker_tool');
      assert.ok(res.report.signals.includes('untrusted_synthetic_events'));
    }
  }
  assert.equal(synthReported, true);

  // (b) Robotic fixed-interval auto-clicker (35 clicks spaced at exact 60ms)
  const robotGuard = new RapidInputGuard();
  let robotReported = false;
  for (let i = 0; i < 36; i += 1) {
    const res = robotGuard.recordInput('pointer_tap', true, 400_000 + i * 60);
    if (res.report) {
      robotReported = true;
      assert.equal(res.report.violationType, 'auto_clicker_tool');
      assert.ok(res.report.signals.includes('robotic_constant_interval'));
    }
  }
  assert.equal(robotReported, true);

  // (c) Sub-5ms software burst injection
  const burstGuard = new RapidInputGuard();
  let burstReported = false;
  for (let i = 0; i < 15; i += 1) {
    const res = burstGuard.recordInput('normal_attack', true, 500_000 + i * 2);
    if (res.report) {
      burstReported = true;
      assert.equal(res.report.violationType, 'auto_clicker_tool');
      assert.ok(res.report.signals.includes('sub_5ms_burst'));
    }
  }
  assert.equal(burstReported, true);

  // (d) Payload validation accepts valid payload and strips unsafe chars, rejects unknown signals
  const okPayload = validateAntiCheatReportPayload({
    violationType: 'rate_limit_exceeded',
    signals: ['window_200_exceeded', 'unknown_fake_signal'],
    actionType: 'normal_attack',
    playerName: '<b>Tester</b>',
    metrics: {
      windowCount5s: 204,
      peakCps: 45,
      meanIntervalMs: 24.5,
      stdDevMs: 6.2,
      maxBinRatio: 0.42,
      untrustedCount: 0,
      sub5msCount: 0,
    },
  });
  assert.equal(okPayload.valid, true);
  assert.deepEqual(okPayload.sanitized?.signals, ['window_200_exceeded']);
  assert.equal(okPayload.sanitized?.playerName, 'bTester/b');

  const badPayload = validateAntiCheatReportPayload({
    violationType: 'invalid_type',
    signals: ['window_200_exceeded'],
  });
  assert.equal(badPayload.valid, false);
});

test('detectIOSBrowserEnvironment distinguishes Safari vs Discord/LINE/X in-app browsers and standalone mode', () => {
  // 1. iPhone Safari (browser mode -> auto-show Safari Add to Home Screen guide)
  const iphoneSafariUA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const safariRes = detectIOSBrowserEnvironment(iphoneSafariUA, 5, false);
  assert.equal(safariRes.isIOS, true);
  assert.equal(safariRes.iosBrowserKind, 'safari');
  assert.equal(safariRes.isIOSInAppBrowser, false);
  assert.equal(safariRes.shouldShowIOSInstallBanner, true);

  // 2. iPhone Safari launched from Home Screen (standalone -> NEVER show banner)
  const standaloneRes = detectIOSBrowserEnvironment(iphoneSafariUA, 5, true);
  assert.equal(standaloneRes.isIOS, true);
  assert.equal(standaloneRes.isStandalone, true);
  assert.equal(standaloneRes.shouldShowIOSInstallBanner, false);

  // 3. Discord in-app browser on iOS
  const discordRes = detectIOSBrowserEnvironment(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Discord/250.0',
    5,
    false
  );
  assert.equal(discordRes.isIOS, true);
  assert.equal(discordRes.iosBrowserKind, 'in_app');
  assert.equal(discordRes.isIOSInAppBrowser, true);
  assert.equal(discordRes.inAppBrowserName, 'Discord');
  assert.equal(discordRes.shouldShowIOSInstallBanner, true);

  // 4. LINE in-app browser on iOS
  const lineRes = detectIOSBrowserEnvironment(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.10.0',
    5,
    false
  );
  assert.equal(lineRes.isIOSInAppBrowser, true);
  assert.equal(lineRes.inAppBrowserName, 'LINE');

  // 5. X (Twitter) in-app browser on iOS
  const xRes = detectIOSBrowserEnvironment(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21G80 Twitter for iPhone',
    5,
    false
  );
  assert.equal(xRes.isIOSInAppBrowser, true);
  assert.equal(xRes.inAppBrowserName, 'X (Twitter)');

  // 6. iPadOS desktop-mode Safari (Macintosh UA + touch points > 1)
  const ipadDesktopRes = detectIOSBrowserEnvironment(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
    5,
    false
  );
  assert.equal(ipadDesktopRes.isIOS, true);
  assert.equal(ipadDesktopRes.iosBrowserKind, 'safari');
  assert.equal(ipadDesktopRes.shouldShowIOSInstallBanner, true);

  // 7. Android Chrome & Desktop Chrome -> never show iOS banner
  const androidRes = detectIOSBrowserEnvironment(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
    5,
    false
  );
  assert.equal(androidRes.isIOS, false);
  assert.equal(androidRes.shouldShowIOSInstallBanner, false);
});




