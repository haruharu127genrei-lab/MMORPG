import test from 'node:test';
import assert from 'node:assert/strict';

import {
  EXPANDED_MONSTER_SPECS,
  AUTHENTIC_CRAFTING_MATERIALS,
  isExpandedMonsterArchetype,
} from './expandedMonsters';
import {
  MONSTER_CATALOG,
  ITEM_CATALOG,
  resolveMonsterArchetypeFromName,
} from './journal';
import {
  INITIAL_PLAYER_STATE,
  ENEMY_BEHAVIOR_PATTERNS,
  MONSTER_DROP_ITEMS,
  MONSTER_SPAWN_NAMES,
  FORGE_CRAFT_TIERS,
  RECIPES,
  MATERIAL_SOURCE_GUIDES,
  createEquipmentItem,
  getEquipmentDropChance,
  getMonsterDropForKill,
  craftEquipmentByTier,
  craftRecipe,
  getMaxCraftableCount,
  executePlayerTrade,
  createPlayerTradeListingFromBag,
} from './rules';
import {
  createInitialAuctionListings,
  cancelPlayerTradeListing,
  createEquipmentAuctionListing,
  createMaterialAuctionListing,
  getMinimumNextBid,
  placeAuctionBid,
  buyoutAuctionListing,
  cancelAuctionListing,
  settleAuctionListing,
  formatAuctionRemaining,
} from './tradeAndAuction';

test('adds exactly 25 new non-boss monsters with bee and animal families fully integrated', () => {
  assert.equal(EXPANDED_MONSTER_SPECS.length, 25);

  const uniqueArchetypes = new Set(EXPANDED_MONSTER_SPECS.map((m) => m.archetype));
  assert.equal(uniqueArchetypes.size, 25);

  // Strictly NO new bosses
  const newBosses = EXPANDED_MONSTER_SPECS.filter((m) => (m.category as string) === 'boss');
  assert.equal(newBosses.length, 0);

  // Bee and animal species prominently represented
  const beeSpecies = EXPANDED_MONSTER_SPECS.filter((m) => m.family === 'bee');
  const animalSpecies = EXPANDED_MONSTER_SPECS.filter((m) => m.family === 'animal');
  assert.ok(beeSpecies.length >= 8, `expected >= 8 bee species, got ${beeSpecies.length}`);
  assert.ok(animalSpecies.length >= 12, `expected >= 12 animal species, got ${animalSpecies.length}`);

  // Boss count in MONSTER_CATALOG must remain strictly unchanged (4 original bosses)
  const totalBossesInCatalog = MONSTER_CATALOG.filter((m) => m.category === 'boss').length;
  assert.equal(totalBossesInCatalog, 4);

  // Every new monster is registered across catalog, behaviors, spawn names, drops, and name resolver
  for (const spec of EXPANDED_MONSTER_SPECS) {
    assert.equal(isExpandedMonsterArchetype(spec.archetype), true);
    assert.ok(MONSTER_CATALOG.some((c) => c.archetype === spec.archetype && c.category !== 'boss'));
    assert.ok(ENEMY_BEHAVIOR_PATTERNS[spec.archetype]);
    assert.ok((MONSTER_SPAWN_NAMES.field as Record<string, string>)[spec.archetype]?.length >= 2);
    assert.ok(MONSTER_DROP_ITEMS.some((d) => d.archetype === spec.archetype && d.name === spec.dropName));
    assert.equal(resolveMonsterArchetypeFromName(spec.name), spec.archetype);
    assert.ok(ITEM_CATALOG.some((i) => i.name === spec.dropName));
  }
});

test('equipment drop rates are halved across all enemy tiers while relic drops are boosted', () => {
  assert.equal(getEquipmentDropChance({ isBoss: false }), 0.045);
  assert.equal(getEquipmentDropChance({ isBoss: false, isDungeonElite: true }), 0.08);
  assert.equal(getEquipmentDropChance({ isBoss: false, isMiniBoss: true }), 0.15);
  assert.equal(getEquipmentDropChance({ isBoss: true, isMiniBoss: true }), 0.15);
  assert.equal(getEquipmentDropChance({ isBoss: true }), 0.26);
  assert.equal(getEquipmentDropChance({ isBoss: true, isRaidBoss: true }), 0.36);
  assert.equal(getEquipmentDropChance({ isBoss: true, isInfiniteBoss: true }), 0.36);
  assert.equal(getEquipmentDropChance({ isBoss: true, isEventBoss: true }), 0.36);

  // Bee kill yields species relic + authentic bee crafting material on low roll
  const beeDrop = getMonsterDropForKill('killer_hornet', false, false, false, 0.12);
  assert.equal(beeDrop.item.name, 'キラーホーネットの凶針');
  assert.equal(beeDrop.quantity, 2);
  assert.equal(beeDrop.bonusMaterial?.name, '蜂王の硬質毒針');
  assert.ok((beeDrop.bonusMaterial?.quantity || 0) >= 1);

  // Animal kill yields species relic + authentic animal crafting material
  const animalDrop = getMonsterDropForKill('forest_bear', false, false, false, 0.12);
  assert.equal(animalDrop.item.name, '森熊の重爪');
  assert.equal(animalDrop.bonusMaterial?.name, '野獣の極上剛革');

  // Boss kill yields boosted relic count (3-4) + 古龍の紅蓮聖核
  const bossDrop = getMonsterDropForKill('boss', false, false, true, 0.2);
  assert.equal(bossDrop.quantity, 4);
  assert.equal(bossDrop.bonusMaterial?.name, '古龍の紅蓮聖核');
});

test('authentic crafting requires rare monster/boss materials for forging and high-end alchemy', () => {
  assert.equal(AUTHENTIC_CRAFTING_MATERIALS.length, 6);
  for (const mat of AUTHENTIC_CRAFTING_MATERIALS) {
    assert.ok(ITEM_CATALOG.some((i) => i.name === mat.name));
    assert.ok(MATERIAL_SOURCE_GUIDES[mat.name], `Missing guide for ${mat.name}`);
  }

  // Forge crafting blocks players who only have basic ore
  const oreOnlyResult = craftEquipmentByTier(
    { ...INITIAL_PLAYER_STATE, gold: 50000 },
    { '青銅の鉱脈': 99, '星辰の魔晶石': 99 },
    'weapon',
    'standard',
    0.5
  );
  assert.equal(oreOnlyResult.success, false);
  assert.ok(oreOnlyResult.message.includes('蜂王の硬質毒針'));
  assert.ok(oreOnlyResult.message.includes('野獣の極上剛革'));

  // Authentic multi-material alchemy recipe validation
  const royalElixir = RECIPES.find((r) => r.id === 'royal_honey_elixir');
  assert.ok(royalElixir);
  assert.ok((royalElixir.extraMaterials?.length || 0) >= 1);

  const skilledAlchemist = { ...INITIAL_PLAYER_STATE, alchemyLevel: 20 };
  const insufficientMats = { '黄金ローヤルゼリー': 5, '生命の薬草': 0 };
  assert.equal(getMaxCraftableCount(skilledAlchemist, insufficientMats, royalElixir), 0);
  const failedAlchemy = craftRecipe(skilledAlchemist, insufficientMats, royalElixir);
  assert.equal(failedAlchemy.success, false);

  const sufficientMats = { '黄金ローヤルゼリー': 4, '生命の薬草': 4 };
  assert.equal(getMaxCraftableCount(skilledAlchemist, sufficientMats, royalElixir), 2);
  const okAlchemy = craftRecipe(skilledAlchemist, sufficientMats, royalElixir);
  assert.equal(okAlchemy.success, true);
  assert.equal(okAlchemy.updatedMaterials['黄金ローヤルゼリー'], 2);
  assert.equal(okAlchemy.updatedMaterials['生命の薬草'], 2);
  assert.ok(FORGE_CRAFT_TIERS.some((t) => t.id === 'legendary'));
});

test('P2P trade prevents self-purchase, uses clean escrow, and supports listing cancellation', () => {
  const sword = createEquipmentItem('weapon', 'SS', '星天の刃');
  const seller = { ...INITIAL_PLAYER_STATE, gold: 5000, equipShards: 10, equipmentBag: [sword] };

  const listed = createPlayerTradeListingFromBag(seller, sword, 3200, 4);
  assert.equal(listed.success, true);
  assert.ok(listed.offer);
  assert.equal(listed.offer!.isOwnListing, true);
  // Escrow: gold & shards are NOT minted upfront when listing
  assert.equal(listed.updatedPlayer.gold, 5000);
  assert.equal(listed.updatedPlayer.equipShards, 10);
  assert.equal((listed.updatedPlayer.equipmentBag || []).length, 0);

  // Self-purchase must be blocked
  const selfBuy = executePlayerTrade(listed.updatedPlayer, listed.offer!);
  assert.equal(selfBuy.success, false);

  // Cancelling own listing returns the escrowed item to bag
  const cancelled = cancelPlayerTradeListing(listed.updatedPlayer, listed.offer!);
  assert.equal(cancelled.success, true);
  assert.equal((cancelled.updatedPlayer.equipmentBag || []).length, 1);
  assert.equal((cancelled.updatedPlayer.equipmentBag || [])[0].id, sword.id);
});

test('Auction House handles listing, bidding, anti-snipe, buyout, cancel, and settlement cleanly', () => {
  const now = 1_700_000_000_000;
  const initial = createInitialAuctionListings(now);
  assert.ok(initial.length >= 4);
  assert.ok(initial.some((a) => a.kind === 'equipment'));
  assert.ok(initial.some((a) => a.kind === 'material'));

  const sellerKey = 'seller_1';
  const bidderKey = 'bidder_1';
  const relicItem = createEquipmentItem('weapon', 'SSS', '蜂王の聖槍');
  const seller = { ...INITIAL_PLAYER_STATE, name: '出品者', gold: 10000, equipmentBag: [relicItem] };
  const bidder = { ...INITIAL_PLAYER_STATE, name: '入札者', gold: 50000, equipmentBag: [] };

  // 1. Create equipment auction listing
  const created = createEquipmentAuctionListing(seller, sellerKey, relicItem, 4000, 9000, 30, now);
  assert.equal(created.success, true);
  assert.ok(created.listing);
  assert.equal((created.updatedPlayer.equipmentBag || []).length, 0);

  // 2. Seller cannot bid on own auction
  const selfBid = placeAuctionBid(seller, {}, sellerKey, created.listing!, 4000, now + 1000);
  assert.equal(selfBid.success, false);

  // 3. Valid bid near end triggers anti-snipe +60s extension
  const nearEnd = created.listing!.endsAt - 20_000;
  const firstBid = placeAuctionBid(bidder, {}, bidderKey, created.listing!, 4000, nearEnd);
  assert.equal(firstBid.success, true);
  assert.equal(firstBid.updatedPlayer.gold, 46000);
  assert.equal(firstBid.updatedListing.bidCount, 1);
  assert.equal(firstBid.updatedListing.highestBidderKey, bidderKey);
  assert.equal(firstBid.updatedListing.endsAt, nearEnd + 60_000);

  // 4. Re-bidding while already highest bidder charges only the delta
  const minNext = getMinimumNextBid(firstBid.updatedListing);
  const raiseBid = placeAuctionBid(
    firstBid.updatedPlayer,
    {},
    bidderKey,
    firstBid.updatedListing,
    minNext,
    nearEnd + 2000
  );
  assert.equal(raiseBid.success, true);
  assert.equal(raiseBid.updatedPlayer.gold, 50000 - minNext);

  // 5. Seller cannot cancel after bids exist
  const blockedCancel = cancelAuctionListing(created.updatedPlayer, {}, sellerKey, raiseBid.updatedListing);
  assert.equal(blockedCancel.success, false);

  // 6. After auction ends, winner claims item and seller receives 95% net proceeds
  const endedAt = raiseBid.updatedListing.endsAt + 1000;
  const winnerClaim = settleAuctionListing(raiseBid.updatedPlayer, {}, bidderKey, raiseBid.updatedListing, endedAt);
  assert.equal(winnerClaim.success, true);
  assert.equal((winnerClaim.updatedPlayer.equipmentBag || []).some((e) => e.id === relicItem.id), true);

  const sellerClaim = settleAuctionListing(created.updatedPlayer, {}, sellerKey, winnerClaim.updatedListing, endedAt);
  assert.equal(sellerClaim.success, true);
  const expectedNet = minNext - Math.floor(minNext * 0.05);
  assert.equal(sellerClaim.updatedPlayer.gold, 10000 + expectedNet);

  // 7. Material auction creation, 0-bid cancel, and instant buyout
  const matListingRes = createMaterialAuctionListing(
    seller,
    { '黄金ローヤルゼリー': 5 },
    sellerKey,
    '黄金ローヤルゼリー',
    3,
    1500,
    3000,
    60,
    now
  );
  assert.equal(matListingRes.success, true);
  assert.equal(matListingRes.updatedMaterials['黄金ローヤルゼリー'], 2);

  // Cancel before any bids returns materials
  const cancelledMat = cancelAuctionListing(
    matListingRes.updatedPlayer,
    matListingRes.updatedMaterials,
    sellerKey,
    matListingRes.listing!
  );
  assert.equal(cancelledMat.success, true);
  assert.equal(cancelledMat.updatedMaterials['黄金ローヤルゼリー'], 5);

  // Instant buyout delivers materials immediately
  const matListingRes2 = createMaterialAuctionListing(
    seller,
    { '黄金ローヤルゼリー': 5 },
    sellerKey,
    '黄金ローヤルゼリー',
    2,
    1500,
    3000,
    60,
    now
  );
  const boughtOut = buyoutAuctionListing(bidder, {}, bidderKey, matListingRes2.listing!, now + 5000);
  assert.equal(boughtOut.success, true);
  assert.equal(boughtOut.updatedMaterials['黄金ローヤルゼリー'], 2);
  assert.equal(boughtOut.updatedPlayer.gold, 47000);
  assert.equal(boughtOut.updatedListing.status, 'sold');
  assert.equal(formatAuctionRemaining(now + 125_000, now), '2分05秒');
});

test('Casino rates enforce 1,000 G -> 1 Coin and 1,000 Coins -> $1 KaroPay (manual-only)', async () => {
  const {
    CASINO_COIN_BUY_RATE,
    CASINO_COIN_SELL_RATE,
    buyCasinoCoins,
    createInitialPlayerState,
  } = await import('./rules');
  const {
    CASINO_KAROPAY_COINS_PER_DOLLAR,
    CASINO_KAROPAY_MIN_COINS,
    calculateKaroPayCashoutDollars,
    validateCasinoCashoutInput,
    computeBreakEvenCashoutQuote,
  } = await import('./billing');

  assert.equal(CASINO_COIN_BUY_RATE, 1000);
  assert.equal(CASINO_COIN_SELL_RATE, 800);
  assert.equal(CASINO_KAROPAY_COINS_PER_DOLLAR, 1000);
  assert.equal(CASINO_KAROPAY_MIN_COINS, 1000);

  const player = { ...createInitialPlayerState(), gold: 2500, casinoCoins: 0 };
  const buy1 = buyCasinoCoins(player, 1);
  assert.equal(buy1.success, true);
  assert.equal(buy1.updatedPlayer.gold, 1500);
  assert.equal(buy1.updatedPlayer.casinoCoins, 1);

  const buyTooMuch = buyCasinoCoins(buy1.updatedPlayer, 2);
  assert.equal(buyTooMuch.success, false);

  assert.equal(calculateKaroPayCashoutDollars(1000), 1);
  assert.equal(calculateKaroPayCashoutDollars(5000), 5);
  assert.equal(calculateKaroPayCashoutDollars(999), 0);

  const validReq = validateCasinoCashoutInput(3000, 'KaroPlayer_01');
  assert.equal(validReq.valid, true);
  assert.equal(validReq.karopayDollars, 3);

  const belowMin = validateCasinoCashoutInput(500, 'KaroPlayer_01');
  assert.equal(belowMin.valid, false);

  const quote = computeBreakEvenCashoutQuote(10000);
  assert.equal(quote.karopayDollars, 10);
  assert.equal(quote.effectiveMultiplier, 1);
});

test('World Map discovery gates both Warp and Pin Setting until physically visited', async () => {
  const {
    WORLD_LANDMARKS,
    createInitialPlayerState,
    checkLandmarkDiscovery,
    canWarpToLandmark,
    canPinLandmark,
  } = await import('./rules');

  const unvisitedLandmark = WORLD_LANDMARKS.find((lm) => lm.category === 'biome')!;
  assert.ok(unvisitedLandmark, 'expected at least one biome landmark');

  const freshPlayer = { ...createInitialPlayerState(), discoveredLandmarkIds: [] };

  // Before visiting: BOTH warp and pin must be blocked
  const warpBlocked = canWarpToLandmark(freshPlayer, unvisitedLandmark);
  const pinBlocked = canPinLandmark(freshPlayer, unvisitedLandmark);
  assert.equal(warpBlocked.allowed, false);
  assert.equal(pinBlocked.allowed, false);

  // Visit landmark coordinates -> discovers the landmark
  const discovered = checkLandmarkDiscovery(freshPlayer, unvisitedLandmark.x, unvisitedLandmark.z);
  assert.equal(discovered.discovered?.id, unvisitedLandmark.id);

  // After visiting: BOTH warp and pin are unlocked
  const warpAllowed = canWarpToLandmark(discovered.updatedPlayer, unvisitedLandmark);
  const pinAllowed = canPinLandmark(discovered.updatedPlayer, unvisitedLandmark);
  assert.equal(warpAllowed.allowed, true);
  assert.equal(pinAllowed.allowed, true);
});

test('Operator notice validation sanitizes input and rejects empty notices', async () => {
  const { validateOperatorNoticeInput } = await import('./billing');

  const badEmpty = validateOperatorNoticeInput({ title: 'a', body: 'ok' });
  assert.equal(badEmpty.valid, false);

  const valid = validateOperatorNoticeInput({
    title: '  <メンテナンスのお知らせ>  ',
    body: '明日14:00よりサーバー調整を行います。',
    category: 'maintenance',
    pinned: true,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.title, 'メンテナンスのお知らせ');
  assert.equal(valid.sanitized?.category, 'maintenance');
  assert.equal(valid.sanitized?.pinned, true);
});

test('Daily missions unify all gold rewards to exactly 1000G', async () => {
  const { getDailyMissionsForDate } = await import('./rules');
  for (const dateKey of ['2026-01-01', '2026-06-15', '2026-12-09']) {
    const missions = getDailyMissionsForDate(dateKey);
    assert.equal(missions.length, 3);
    for (const m of missions) {
      assert.equal(m.goldReward, 1000, `Expected 1000G for ${m.id}, got ${m.goldReward}`);
    }
  }
});

test('Skill Books add 50 new varieties, enforce exact drop rates (normal 1%, boss 5%, raid 7%, boss rush 0%), and gate non-starter skills', async () => {
  const {
    NEW_SKILL_BOOKS,
    NEW_SKILL_BOOK_SKILLS,
    SKILL_BOOK_CATALOG,
    STARTER_SKILL_IDS,
    NORMAL_ATTACK_SKILL,
    createInitialPlayerState,
    getSkillBookDropChance,
    rollSkillBookDrop,
    isSkillUnlocked,
    changeEquippedSkill,
    enhancePlayerSkill,
    addSkillBookToPlayer,
    learnSkillFromBook,
  } = await import('./rules');

  // 50 distinct brand-new Skill Book skills
  assert.equal(NEW_SKILL_BOOKS.length, 50);
  assert.equal(NEW_SKILL_BOOK_SKILLS.length, 50);
  assert.equal(new Set(NEW_SKILL_BOOK_SKILLS.map((s) => s.id)).size, 50);
  assert.equal(SKILL_BOOK_CATALOG.length, 58);

  // Exact drop rates
  assert.equal(getSkillBookDropChance({ isBoss: false }), 0.01);
  assert.equal(getSkillBookDropChance({ isBoss: true }), 0.05);
  assert.equal(getSkillBookDropChance({ isBoss: true, isRaidBoss: true }), 0.07);
  assert.equal(getSkillBookDropChance({ isBoss: true, isInfiniteBoss: true }), 0);

  // Drop roll boundary checks
  assert.equal(rollSkillBookDrop({ isBoss: true, isInfiniteBoss: true }, 0.0, 0.1), null);
  assert.ok(rollSkillBookDrop({ isBoss: false }, 0.005, 0.2));
  assert.equal(rollSkillBookDrop({ isBoss: false }, 0.015, 0.2), null);
  assert.ok(rollSkillBookDrop({ isBoss: true }, 0.049, 0.3));
  assert.equal(rollSkillBookDrop({ isBoss: true }, 0.051, 0.3), null);
  assert.ok(rollSkillBookDrop({ isBoss: true, isRaidBoss: true }, 0.069, 0.4));
  assert.equal(rollSkillBookDrop({ isBoss: true, isRaidBoss: true }, 0.071, 0.4), null);

  // Initial player unlocks ONLY the 4 starter skills (+ normal attack)
  const fresh = createInitialPlayerState();
  assert.deepEqual(fresh.unlockedSkillIds, [...STARTER_SKILL_IDS]);
  for (const id of STARTER_SKILL_IDS) {
    assert.equal(isSkillUnlocked(fresh, id), true);
  }
  assert.equal(isSkillUnlocked(fresh, NORMAL_ATTACK_SKILL.id), true);

  const sampleBookSkill = NEW_SKILL_BOOKS[0].skillId;
  assert.equal(isSkillUnlocked(fresh, sampleBookSkill), false);
  assert.equal(changeEquippedSkill(fresh, '1', sampleBookSkill).success, false);
  assert.equal(enhancePlayerSkill(fresh, sampleBookSkill).success, false);

  // Adding & learning the Skill Book unlocks both equipping and enhancing
  const withBook = addSkillBookToPlayer(fresh, sampleBookSkill, 1);
  const learned = learnSkillFromBook(withBook, sampleBookSkill);
  assert.equal(learned.success, true);
  assert.equal(learned.alreadyUnlocked, false);
  assert.equal(isSkillUnlocked(learned.updatedPlayer, sampleBookSkill), true);
  assert.equal(changeEquippedSkill(learned.updatedPlayer, '1', sampleBookSkill).success, true);
  assert.equal(enhancePlayerSkill(learned.updatedPlayer, sampleBookSkill).success, true);
});

test('Normal Attack (E) has 0.5s cooldown and material buyback NPC prices stay <= 300G with ~10G common average', async () => {
  const {
    NORMAL_ATTACK_SKILL,
    BUYBACK_CATALOG,
    MONSTER_DROP_ITEMS,
    getEffectiveSkillStats,
    createInitialPlayerState,
  } = await import('./rules');

  assert.equal(NORMAL_ATTACK_SKILL.cooldownSec, 0.5);
  assert.equal(getEffectiveSkillStats(createInitialPlayerState(), NORMAL_ATTACK_SKILL).cooldownSec, 0.5);

  // Every single buyback item and monster drop MUST be capped at <= 300G
  for (const item of BUYBACK_CATALOG) {
    assert.ok(item.unitPrice > 0 && item.unitPrice <= 300, `${item.name} price ${item.unitPrice} exceeds 300G`);
  }
  for (const drop of MONSTER_DROP_ITEMS) {
    assert.ok(drop.unitPrice > 0 && drop.unitPrice <= 300, `${drop.name} price ${drop.unitPrice} exceeds 300G`);
  }

  // Common field drops & basic materials average ~10G
  const commonNames = ['生命の薬草', '青銅の鉱脈', '闇ゴブリンの魔角', 'ミツバチの透明翅', '荒猪の剛牙', '星詠みの魔導布'];
  const commonPrices = commonNames.map(
    (name) => BUYBACK_CATALOG.find((b) => b.name === name)?.unitPrice || 0
  );
  const avgCommon = commonPrices.reduce((s, p) => s + p, 0) / commonPrices.length;
  assert.ok(avgCommon >= 8 && avgCommon <= 13, `Expected common avg ~10G, got ${avgCommon}`);
});

test('Infinite Boss Rush multiplies HP x2 and attack speed x1.25 every 100 floors above 100F', async () => {
  const { getInfiniteBossFloorConfig } = await import('./rules');

  const f100 = getInfiniteBossFloorConfig(100);
  const f101 = getInfiniteBossFloorConfig(101);
  const f200 = getInfiniteBossFloorConfig(200);
  const f201 = getInfiniteBossFloorConfig(201);
  const f301 = getInfiniteBossFloorConfig(301);

  assert.equal(f100.centuryTier, 0);
  assert.equal(f100.centuryHpMultiplier, 1);
  assert.equal(f100.attackSpeedMultiplier, 1);

  // 101F..200F -> tier 1: HP x2, attack speed x1.25
  assert.equal(f101.centuryTier, 1);
  assert.equal(f101.centuryHpMultiplier, 2);
  assert.equal(f101.attackSpeedMultiplier, 1.25);
  assert.equal(f101.hpMultiplier, Number(((1 + 100 * 0.35) * 2).toFixed(2)));
  assert.equal(f200.centuryTier, 1);
  assert.equal(f200.attackSpeedMultiplier, 1.25);

  // 201F..300F -> tier 2: HP x4, attack speed x1.5625
  assert.equal(f201.centuryTier, 2);
  assert.equal(f201.centuryHpMultiplier, 4);
  assert.equal(f201.attackSpeedMultiplier, 1.5625);

  // 301F -> tier 3: HP x8, attack speed x1.9531
  assert.equal(f301.centuryTier, 3);
  assert.equal(f301.centuryHpMultiplier, 8);
  assert.equal(f301.attackSpeedMultiplier, Number(Math.pow(1.25, 3).toFixed(4)));
});


