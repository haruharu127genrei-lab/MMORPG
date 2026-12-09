import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PLAYER_STATE,
  SKILLS,
  ALL_ACTIVE_SKILLS,
  SKILL_MAX_LEVEL,
  getEquippedSkills,
  getEffectiveSkillStats,
  changeEquippedSkill,
  getSkillEnhanceCost,
  enhancePlayerSkill,
  NORMAL_ATTACK_SKILL,
  COMMAND_COMBOS,
  COMBAT_ITEMS,
  ENCHANT_POOL,
  RECIPES,
  getWeaponAuraInfo,
  getEnhanceCost,
  computeTotalAtk,
  computeTotalCrit,
  getPlayerSpeedMultiplier,
  attemptWeaponEnhance,
  calculateSkillDamage,
  calculatePartyBonus,
  craftRecipe,
  resolveFishingCatch,
  spinAstralRoulette,
  EQUIPMENT_RARITIES,
  getEquipmentRarityFrameClass,
  getEquipmentRarityBorderClass,
  getEquippedSlotStatSummary,
  computeEquipmentBonuses,
  rollEquipmentRarity,
  createEquipmentItem,
  equipItemToPlayer,
  appraiseNewEquipment,
  getEquipmentGachaCost,
  enchantEquipmentSlot,
  dismantleEquipment,
  exchangeShardsForEquipment,
  getInfiniteBossFloorConfig,
  resetInfiniteBossDungeon,
  LABYRINTH_TOTAL_FLOORS,
  getLabyrinthFloorConfig,
  getLabyrinthDepthAtmosphere,
  resetLabyrinthDungeon,
  LABYRINTH_CENTER,
  LABYRINTH_STAIR_PORTAL_WORLD,
  LABYRINTH_UPPER_PLATFORM_Y,
  INFINITE_ARENA_CENTER,
  INFINITE_ARENA_OUTER_BLOCK_RADIUS,
  INFINITE_ARENA_INNER_RADIUS,
  getLabyrinthFloorElevation,
  resolveLabyrinthCollision,
  isAtLabyrinthStairPortal,
  resolveInfiniteArenaFenceCollision,
  purchaseLandAndOpenShop,
  upgradePlayerShop,
  collectAllShopRevenue,
  computeFulfillmentInfo,
  claimFulfillmentDailyBonus,
  INITIAL_P2P_TRADE_OFFERS,
  executePlayerTrade,
  createPlayerTradeListingFromBag,
  INITIAL_ARMOR_ITEM,
  INITIAL_ACCESSORY_ITEM,
  RAID_BOSS_CONFIG,
  RAID_BOSS_RESPAWN_INTERVAL_SEC,
  RAID_HERALD_OVERWORLD_CHANCE,
  generateLabyrinthFloorLayout,
  getLabyrinthSpawnWorld,
  getLabyrinthStairPortalWorld,
  PLAYER_COLLISION_RADIUS,
  PLAYER_HURTBOX_RADIUS,
  ENEMY_BEHAVIOR_PATTERNS,
  getEnemyBehaviorPattern,
  getEnemyHitboxRadius,
  getEnemyAttackReach,
  evaluateEnemyAiDecision,
  WEATHER_CONFIGS,
  getWeatherConfig,
  getWeatherSkillBonus,
  pickMonsterArchetypeForWeather,
  getNextAutoWeather,
  MONSTER_DROP_ITEMS,
  getMonsterDropForKill,
  summarizeOwnedEquipment,
  MAX_GEAR_ENHANCE_LV,
  ALLY_ATTACK_UNLOCK_LV,
  ALLY_ROLE_UNLOCK_LV,
  ADVANCED_CONTENT_UNLOCK_LV,
  getExpForNextLevel,
  awardPlayerExp,
  getAlchemyProgress,
  grantAlchemyExp,
  saveEquipmentPreset,
  applyEquipmentPreset,
  shouldAutoSellEquipment,
  shouldAutoSellMonsterDrop,
  executeAutoSell,
  getGearEnhanceLv,
  attemptGearEnhance,
  getGearEvolutionRequirement,
  evolveGearSlot,
  RAID_BOSS_RANK_CONFIGS,
  getRaidBossRankConfig,
  canAlliesAttack,
  canAssignAllyRoles,
  setAllyRole,
  changePlayerJob,
  resolveColosseumClear,
  resolveArenaVictory,
  COLOSSEUM_CHALLENGES,
  ARENA_DUELISTS,
  getLabyrinthMiniBossConfig,
  openLabyrinthTreasureChest,
  resolveLabyrinthLostVillagerAid,
  INFINITE_BOSS_EVADE_START_FLOOR,
  INFINITE_BOSS_SUMMON_START_FLOOR,
  INFINITE_BOSS_MAX_ACTIVE_MINIONS,
  getInfiniteBossEvasionChance,
  shouldInfiniteBossEvade,
  shouldInfiniteBossSummon,
  FORGE_CRAFT_TIERS,
  craftEquipmentByTier,
  MULTIPLAYER_ROOMS,
  sanitizeMultiplayerRoomId,
  upsertMultiplayerPeer,
  removeMultiplayerPeer,
  getEquipmentDropChance,
  getRarityProbabilities,
  getCasinoSlotTripleOdds,
  CASINO_COIN_SELL_RATE,
  WORLD_BIOMES,
  getBiomeAtPosition,
  SNOW_VILLAGE_CENTER,
  VILLAGE_NPCS,
  SECOND_LABYRINTH_CENTER,
  SECOND_LABYRINTH_TOTAL_FLOORS,
  getSecondLabyrinthFloorConfig,
  generateSecondLabyrinthFloorLayout,
  resolveSecondLabyrinthCollision,
  resetSecondLabyrinthDungeon,
  CHRISTMAS_BOSS_CONFIG,
  getSantaBossHpMultiplier,
  getSantaBossScaledHp,
  getChristmasPresentStatus,
  claimChristmasPresent,
  NAMAHAGE_BOSS_CONFIG,
  isJanuaryEventPlayable,
  getJanuaryEventStatus,
  claimJanuaryEventGift,
  formatRealTimeClock,
} from './rules.ts';

test('weapon aura tiers match specification (+3 green, +5 blue, +7 purple, +10 gold)', () => {
  assert.equal(getWeaponAuraInfo(0).name, 'なし');
  assert.equal(getWeaponAuraInfo(3).name, '翠緑');
  assert.equal(getWeaponAuraInfo(5).name, '蒼光');
  assert.equal(getWeaponAuraInfo(7).name, '紫電');
  assert.equal(getWeaponAuraInfo(10).name, '黄金神話');
});

test('weapon enhancement succeeds on low roll and deducts gold and stones', () => {
  const p = { ...INITIAL_PLAYER_STATE, weaponLv: 0, gold: 2000, stones: 5 };
  const cost = getEnhanceCost(0);
  const res = attemptWeaponEnhance(p, 10); // 10 <= 100%
  assert.equal(res.status, 'success');
  assert.equal(res.updatedPlayer.weaponLv, 1);
  assert.equal(res.updatedPlayer.gold, 2000 - cost.gold);
  assert.equal(res.updatedPlayer.stones, 5 - cost.stones);
  assert.ok(computeTotalAtk(res.updatedPlayer) > computeTotalAtk(p));
});

test('weapon enhancement fails gracefully when roll exceeds success rate', () => {
  const p = { ...INITIAL_PLAYER_STATE, weaponLv: 5, gold: 5000, stones: 5 };
  const cost = getEnhanceCost(5);
  assert.ok(cost.successRate > 0 && cost.successRate < 95);
  const res = attemptWeaponEnhance(p, 95); // 95 > successRate
  assert.equal(res.status, 'failed');
  assert.equal(res.updatedPlayer.weaponLv, 5);
  assert.equal(res.updatedPlayer.gold, 5000 - cost.gold);
});

test('skill damage scales with weapon level, combo count, and stagger state', () => {
  const p0 = { ...INITIAL_PLAYER_STATE, weaponLv: 0 };
  const p5 = { ...INITIAL_PLAYER_STATE, weaponLv: 5 };
  const skill = SKILLS[0];
  const dmg0 = calculateSkillDamage(p0, skill, 0, false).damage;
  const dmg5 = calculateSkillDamage(p5, skill, 4, true).damage;
  assert.ok(dmg5 > dmg0);
});

test('party bonus grants +25% EXP and +15% Gold when party has 2+ members', () => {
  assert.deepEqual(calculatePartyBonus(1), { expMultiplier: 1.0, goldMultiplier: 1.0 });
  assert.deepEqual(calculatePartyBonus(3), { expMultiplier: 1.25, goldMultiplier: 1.15 });
});

test('crafting consumes material, restores HP/MP, and applies buff', () => {
  const p = { ...INITIAL_PLAYER_STATE, hp: 400 };
  const mats = { 'ドラゴンの霜降り肉': 2 };
  const res = craftRecipe(p, mats, RECIPES[0]);
  assert.equal(res.success, true);
  assert.equal(res.updatedMaterials['ドラゴンの霜降り肉'], 1);
  assert.equal(res.updatedPlayer.hp, p.maxHp);
  assert.ok(res.updatedPlayer.buff !== null);
});

test('mount and spirit pet increase movement speed, total ATK, and crit rate', () => {
  const base = INITIAL_PLAYER_STATE;
  const mounted = { ...INITIAL_PLAYER_STATE, activeMount: 'drake', activePet: 'phoenix' };
  assert.equal(getPlayerSpeedMultiplier(base), 1.0);
  assert.ok(getPlayerSpeedMultiplier(mounted) > 1.8);
  assert.ok(computeTotalAtk(mounted) > computeTotalAtk(base) + 100);
  assert.ok(computeTotalCrit(mounted) > computeTotalCrit(base));
});

test('fishing in sweet spot catches high-rarity fish and rewards gold and stones', () => {
  const p = { ...INITIAL_PLAYER_STATE, gold: 1000, stones: 2 };
  const res = resolveFishingCatch(p, true, 0.9);
  assert.equal(res.fish.id, 'ancient_coelacanth');
  assert.ok(res.updatedPlayer.gold > p.gold);
  assert.ok(res.updatedPlayer.stones > p.stones);
  assert.ok(res.updatedPlayer.maxHp > p.maxHp);
});

test('astral roulette deducts 1000 G and grants prize', () => {
  const p = { ...INITIAL_PLAYER_STATE, gold: 3000, weaponLv: 2 };
  const res = spinAstralRoulette(p, 0.05); // index 0: r_mythic_scroll (+1 weaponLv)
  assert.equal(res.success, true);
  assert.equal(res.updatedPlayer.weaponLv, 3);
  assert.equal(res.updatedPlayer.gold, 2000);
});

test('11-tier equipment rarity system defines E through Legend and scales stat bonuses monotonically', () => {
  const expectedOrder = [
    'E',
    'D',
    'C',
    'B',
    'A',
    'S',
    'SS',
    'SSS',
    'SSSS',
    'SSSSS',
    'レジェンド',
  ];
  assert.deepEqual(
    EQUIPMENT_RARITIES.map((r) => r.id),
    expectedOrder
  );

  for (let i = 1; i < EQUIPMENT_RARITIES.length; i++) {
    assert.ok(EQUIPMENT_RARITIES[i].atkBonus > EQUIPMENT_RARITIES[i - 1].atkBonus);
    assert.ok(EQUIPMENT_RARITIES[i].maxHpBonus > EQUIPMENT_RARITIES[i - 1].maxHpBonus);
  }
});

test('random rarity rolling, difficulty-scaled gacha cost, and equipping Legend gear boosts stats', () => {
  const basePlayer = { ...INITIAL_PLAYER_STATE, gold: 15000 };
  const lowestRoll = rollEquipmentRarity(0.0, 'normal');
  const highestRoll = rollEquipmentRarity(0.9999, 'boss');
  assert.equal(lowestRoll.id, 'E');
  assert.equal(highestRoll.id, 'レジェンド');

  assert.ok(
    getEquipmentGachaCost(false, 'hell').goldCost >
      getEquipmentGachaCost(false, 'normal').goldCost
  );
  assert.ok(
    getEquipmentGachaCost(true, 'normal').goldCost >
      getEquipmentGachaCost(false, 'normal').goldCost
  );

  const legendWeapon = createEquipmentItem('weapon', 'レジェンド', '深淵の黒曜聖剣');
  const equippedRes = equipItemToPlayer(basePlayer, legendWeapon);
  assert.equal(equippedRes.updatedPlayer.weaponRarity, 'レジェンド');
  assert.ok(computeTotalAtk(equippedRes.updatedPlayer) > computeTotalAtk(basePlayer) + 500);
  assert.ok(computeTotalCrit(equippedRes.updatedPlayer) > computeTotalCrit(basePlayer) + 20);
  assert.ok(equippedRes.updatedPlayer.maxHp > basePlayer.maxHp);
  assert.ok(equippedRes.updatedPlayer.maxMp > basePlayer.maxMp);

  const appraiseRes = appraiseNewEquipment(basePlayer, 0.999, 0.4, true, 'hard'); // chest slot, Legend
  assert.equal(appraiseRes.success, true);
  assert.equal(appraiseRes.autoEquipped, true);
  assert.equal(appraiseRes.updatedPlayer.chestItem?.rarity, 'レジェンド');
  assert.equal(appraiseRes.updatedPlayer.armorItem?.rarity, 'レジェンド');
});

test('equipment enchanting, dismantling into shards, shard exchange, and infinite boss floor scaling work', () => {
  const startP = { ...INITIAL_PLAYER_STATE, gold: 10000, stones: 10, equipShards: 120 };
  const enchRes = enchantEquipmentSlot(startP, 'weapon', 0.1, 0.95);
  assert.equal(enchRes.success, true);
  assert.equal(enchRes.enchants.length, 2);
  assert.ok(computeTotalAtk(enchRes.updatedPlayer) > computeTotalAtk(startP));

  const bagItem = createEquipmentItem('accessory', 'SS', '試練の星辰指輪');
  const withBag = { ...enchRes.updatedPlayer, equipmentBag: [bagItem] };
  const disRes = dismantleEquipment(withBag, bagItem);
  assert.ok(disRes.shardsGained > 0);
  assert.equal((disRes.updatedPlayer.equipmentBag || []).length, 0);
  assert.ok((disRes.updatedPlayer.equipShards || 0) > (withBag.equipShards || 0));

  const exRes = exchangeShardsForEquipment(disRes.updatedPlayer, 'weapon', 'SSS', 42);
  assert.equal(exRes.success, true);
  assert.equal(exRes.updatedPlayer.weaponRarity, 'SSS');

  const f1 = getInfiniteBossFloorConfig(1);
  const f10 = getInfiniteBossFloorConfig(10);
  assert.ok(f10.hpMultiplier > f1.hpMultiplier);
  assert.ok(f10.goldReward > f1.goldReward);

  const deepPlayer = {
    ...exRes.updatedPlayer,
    hp: 200,
    mp: 30,
    infiniteFloor: 8,
    highestInfiniteFloor: 12,
  };
  const floorReset = resetInfiniteBossDungeon(deepPlayer, false);
  assert.equal(floorReset.updatedPlayer.infiniteFloor, 1);
  assert.equal(floorReset.updatedPlayer.highestInfiniteFloor, 12);
  assert.equal(floorReset.updatedPlayer.hp, deepPlayer.maxHp);
  assert.equal(floorReset.updatedPlayer.mp, deepPlayer.maxMp);

  const fullReset = resetInfiniteBossDungeon(deepPlayer, true);
  assert.equal(fullReset.updatedPlayer.infiniteFloor, 1);
  assert.equal(fullReset.updatedPlayer.highestInfiniteFloor, 1);
});

test('30-floor underground labyrinth, land purchase & my shop, fulfillment system, and P2P trade work', () => {
  assert.equal(LABYRINTH_TOTAL_FLOORS, 30);
  const b1 = getLabyrinthFloorConfig(1);
  const b5 = getLabyrinthFloorConfig(5);
  const b30 = getLabyrinthFloorConfig(30);
  assert.equal(b1.isBossFloor, false);
  assert.equal(b5.isBossFloor, true);
  assert.equal(b30.isBossFloor, true);
  assert.ok(b30.goldReward > b5.goldReward);

  const labPlayer = { ...INITIAL_PLAYER_STATE, labyrinthFloor: 21, highestLabyrinthFloor: 27 };
  const labReset = resetLabyrinthDungeon(labPlayer, false);
  assert.equal(labReset.updatedPlayer.labyrinthFloor, 1);
  assert.equal(labReset.updatedPlayer.highestLabyrinthFloor, 27);

  // Land purchase & shop opening
  const richPlayer = { ...INITIAL_PLAYER_STATE, gold: 25000, equipShards: 30 };
  const shopRes = purchaseLandAndOpenShop(richPlayer, 'plot_plaza_east', '星辰の武具工房', 'weapon');
  assert.equal(shopRes.success, true);
  assert.equal((shopRes.updatedPlayer.ownedShops || []).length, 1);

  const upgRes = upgradePlayerShop(shopRes.updatedPlayer, 'plot_plaza_east');
  assert.equal(upgRes.success, true);
  assert.equal(upgRes.updatedPlayer.ownedShops?.[0].shopLevel, 2);

  const fInfo = computeFulfillmentInfo(upgRes.updatedPlayer, { kills: 25, fishCaught: 5 });
  assert.ok(fInfo.totalScore > 50);
  assert.ok(fInfo.shopIncomeBonusMultiplier >= 1.0);

  const revRes = collectAllShopRevenue(upgRes.updatedPlayer, fInfo.shopIncomeBonusMultiplier);
  assert.equal(revRes.success, true);
  assert.ok(revRes.totalCollected > 0);

  const dailyRes = claimFulfillmentDailyBonus(revRes.updatedPlayer, fInfo);
  assert.ok(dailyRes.updatedPlayer.gold > revRes.updatedPlayer.gold);

  // Player-to-Player Trade
  const tradeRes = executePlayerTrade(dailyRes.updatedPlayer, INITIAL_P2P_TRADE_OFFERS[2]);
  assert.equal(tradeRes.success, true);
  assert.equal(tradeRes.updatedPlayer.tradeCompletedCount, 1);

  const bagItem = createEquipmentItem('weapon', 'S', '出品テスト聖剣');
  const listRes = createPlayerTradeListingFromBag(
    { ...tradeRes.updatedPlayer, equipmentBag: [bagItem] },
    bagItem,
    2400,
    5
  );
  assert.equal(listRes.success, true);
  assert.ok(listRes.offer !== null);
});

test('labyrinth depth atmosphere scales fog density and wall/floor lighting across all 30 floors', () => {
  let prevDensity = 0;
  let prevHemi = Infinity;
  let prevEnv = Infinity;
  for (let f = 1; f <= LABYRINTH_TOTAL_FLOORS; f++) {
    const atmos = getLabyrinthDepthAtmosphere(f);
    assert.equal(atmos.floor, f);
    assert.ok(atmos.fogDensity > prevDensity, `floor ${f} fogDensity should increase monotonically`);
    assert.ok(atmos.fogDensity <= 0.02, `floor ${f} fogDensity must remain within scene scale`);
    assert.ok(atmos.hemiIntensity < prevHemi, `floor ${f} hemiIntensity should decrease with depth`);
    assert.ok(
      atmos.environmentIntensity < prevEnv,
      `floor ${f} environmentIntensity should decrease with depth`
    );
    prevDensity = atmos.fogDensity;
    prevHemi = atmos.hemiIntensity;
    prevEnv = atmos.environmentIntensity;
  }

  const f1 = getLabyrinthDepthAtmosphere(1);
  const f7 = getLabyrinthDepthAtmosphere(7);
  const f13 = getLabyrinthDepthAtmosphere(13);
  const f19 = getLabyrinthDepthAtmosphere(19);
  const f30 = getLabyrinthDepthAtmosphere(30);

  assert.equal(f1.stratumId, 'shallow');
  assert.equal(f7.stratumId, 'twilight');
  assert.equal(f13.stratumId, 'navy');
  assert.equal(f19.stratumId, 'midnight');
  assert.equal(f30.stratumId, 'abyssal');

  // Verify B30F shifts to dark blue-black fog (blue channel > red and green, much darker than B1F)
  const r30 = (f30.fogColorHex >> 16) & 0xff;
  const g30 = (f30.fogColorHex >> 8) & 0xff;
  const b30 = f30.fogColorHex & 0xff;
  const b1 = f1.fogColorHex & 0xff;
  assert.ok(b30 > r30 && b30 > g30, 'B30F fog color should be dark blue-black');
  assert.ok(b30 < b1 && r30 < 10 && g30 < 12, 'B30F should be significantly darker than B1F');
});

test('labyrinth staircase elevation climbs smoothly to upper landing and triggers top portal', () => {
  // Ground floor stays at y = 0
  assert.equal(getLabyrinthFloorElevation(LABYRINTH_CENTER.x, LABYRINTH_CENTER.z), 0);

  // Stair ramp z from -27 to -38 ascends smoothly from 0 to 3.6m
  const yStart = getLabyrinthFloorElevation(LABYRINTH_CENTER.x, LABYRINTH_CENTER.z - 27);
  const yMid = getLabyrinthFloorElevation(LABYRINTH_CENTER.x, LABYRINTH_CENTER.z - 32.5);
  const yTop = getLabyrinthFloorElevation(LABYRINTH_CENTER.x, LABYRINTH_CENTER.z - 38);
  assert.equal(yStart, 0);
  assert.ok(yMid > 1.5 && yMid < 2.1, `mid stair height should be ~1.8m, got ${yMid}`);
  assert.equal(yTop, LABYRINTH_UPPER_PLATFORM_Y);

  // Upper Sanctuary Landing stays elevated at 3.6m
  assert.equal(
    getLabyrinthFloorElevation(LABYRINTH_STAIR_PORTAL_WORLD.x, LABYRINTH_STAIR_PORTAL_WORLD.z),
    LABYRINTH_UPPER_PLATFORM_Y
  );

  // Portal only triggers when player has climbed onto the elevated platform
  assert.equal(
    isAtLabyrinthStairPortal(LABYRINTH_STAIR_PORTAL_WORLD.x, LABYRINTH_STAIR_PORTAL_WORLD.z, 0),
    false
  );
  assert.equal(
    isAtLabyrinthStairPortal(
      LABYRINTH_STAIR_PORTAL_WORLD.x,
      LABYRINTH_STAIR_PORTAL_WORLD.z,
      LABYRINTH_UPPER_PLATFORM_Y
    ),
    true
  );

  // South Entry Vestibule & Wing Partition walls push entities out of solid wall bounds
  const blockedVestibule = resolveLabyrinthCollision(
    LABYRINTH_CENTER.x + 15,
    LABYRINTH_CENTER.z + 27.2,
    LABYRINTH_CENTER.x + 15,
    LABYRINTH_CENTER.z + 30,
    0,
    0.85
  );
  assert.ok(blockedVestibule.z >= LABYRINTH_CENTER.z + 27.6 + 0.85 - 1e-6);

  const blockedWing = resolveLabyrinthCollision(
    LABYRINTH_CENTER.x + 24,
    LABYRINTH_CENTER.z,
    LABYRINTH_CENTER.x + 20,
    LABYRINTH_CENTER.z,
    0,
    0.85
  );
  assert.ok(blockedWing.x <= LABYRINTH_CENTER.x + 22.4 - 0.85 + 1e-6);
});

test('infinite arena perimeter fence blocks unauthorized foot entry and contains authorized fighters', () => {
  // Walking from outside (south of gate) is blocked at INFINITE_ARENA_OUTER_BLOCK_RADIUS
  const outsideAttempt = resolveInfiniteArenaFenceCollision(
    INFINITE_ARENA_CENTER.x,
    INFINITE_ARENA_CENTER.z + 18,
    false
  );
  assert.equal(outsideAttempt.blockedByFence, true);
  const pushedDist = Math.hypot(
    outsideAttempt.x - INFINITE_ARENA_CENTER.x,
    outsideAttempt.z - INFINITE_ARENA_CENTER.z
  );
  assert.ok(Math.abs(pushedDist - INFINITE_ARENA_OUTER_BLOCK_RADIUS) < 1e-4);

  // Walking outside the fence ring is unobstructed
  const outsideClear = resolveInfiniteArenaFenceCollision(
    INFINITE_ARENA_CENTER.x,
    INFINITE_ARENA_CENTER.z + 30,
    false
  );
  assert.equal(outsideClear.blockedByFence, false);

  // Authorized player (teleported via move button) stays safely inside INFINITE_ARENA_INNER_RADIUS
  const insideCenter = resolveInfiniteArenaFenceCollision(
    INFINITE_ARENA_CENTER.x + 5,
    INFINITE_ARENA_CENTER.z + 5,
    true
  );
  assert.equal(insideCenter.blockedByFence, false);
  assert.equal(insideCenter.x, INFINITE_ARENA_CENTER.x + 5);

  const insideEdge = resolveInfiniteArenaFenceCollision(
    INFINITE_ARENA_CENTER.x,
    INFINITE_ARENA_CENTER.z + 25,
    true
  );
  assert.equal(insideEdge.blockedByFence, false);
  const clampedDist = Math.hypot(
    insideEdge.x - INFINITE_ARENA_CENTER.x,
    insideEdge.z - INFINITE_ARENA_CENTER.z
  );
  assert.ok(Math.abs(clampedDist - INFINITE_ARENA_INNER_RADIUS) < 1e-4);
});

test('initial equipment is locked to E rank across weapon, armor, and accessory', () => {
  assert.equal(INITIAL_PLAYER_STATE.weaponRarity, 'E');
  assert.equal(INITIAL_ARMOR_ITEM.rarity, 'E');
  assert.equal(INITIAL_ACCESSORY_ITEM.rarity, 'E');
  assert.equal(INITIAL_PLAYER_STATE.armorItem?.rarity, 'E');
  assert.equal(INITIAL_PLAYER_STATE.accessoryItem?.rarity, 'E');
});

test('player collision/hurtbox stays small while enemy hitboxes and raid boss reach are enlarged', () => {
  assert.ok(PLAYER_COLLISION_RADIUS < 0.6);
  assert.ok(PLAYER_HURTBOX_RADIUS < 0.5);
  assert.ok(getEnemyHitboxRadius('goblin') >= 3.0);
  assert.ok(getEnemyHitboxRadius('golem') > getEnemyHitboxRadius('goblin'));
  assert.ok(getEnemyHitboxRadius('boss') >= 5.0);
  assert.ok(getEnemyHitboxRadius('raid_boss') > getEnemyHitboxRadius('boss'));

  assert.equal(RAID_BOSS_CONFIG.baseHp, 6200);
  const p1 = getEnemyAttackReach('raid_boss', false);
  const p2 = getEnemyAttackReach('raid_boss', true);
  assert.ok(p2.triggerRange > p1.triggerRange);
  assert.ok(p2.strikeRadius > p1.strikeRadius);
  assert.ok(p2.effectiveHitRadius > p1.effectiveHitRadius);
});

test('external JSON data configs hydrate skills, equipment pools, monsters, and boss AI patterns', () => {
  assert.equal(SKILLS.length, 4);
  assert.equal(NORMAL_ATTACK_SKILL.cooldownSec, 0.5);
  assert.equal(COMMAND_COMBOS.length, 3);
  assert.equal(COMBAT_ITEMS.length, 5);
  assert.equal(ENCHANT_POOL.length, 7);
  assert.equal(EQUIPMENT_RARITIES.length, 11);

  const raidPattern = getEnemyBehaviorPattern('raid_boss');
  assert.equal(raidPattern.policy, 'two_phase_raid');
  assert.equal(raidPattern.allyRaidSynergyMultiplier, 1.35);
  assert.ok(raidPattern.phases.phase2);
  assert.ok(raidPattern.phases.phase2.baseDamage > raidPattern.phases.phase1.baseDamage);
  assert.ok(ENEMY_BEHAVIOR_PATTERNS.boss.partBreak);
  assert.equal(ENEMY_BEHAVIOR_PATTERNS.mage.policy, 'ranged_kiter');
});

test('world weather system configures 4 weather states, modifies skill effects, and shifts monster spawn rates', () => {
  assert.deepEqual(
    WEATHER_CONFIGS.map((w) => w.id),
    ['sunny', 'rain', 'storm', 'blizzard']
  );

  // Skill modifiers: blizzard boosts absolute_zero +45% dmg / +50% stagger
  const az = SKILLS.find((s) => s.id === 'absolute_zero')!;
  const hs = SKILLS.find((s) => s.id === 'holy_slash')!;
  const cj = SKILLS.find((s) => s.id === 'crusader_judgment')!;

  const azBlizzard = calculateSkillDamage(INITIAL_PLAYER_STATE, az, 0, false, 'blizzard');
  const azStorm = calculateSkillDamage(INITIAL_PLAYER_STATE, az, 0, false, 'storm');
  assert.equal(azBlizzard.weatherMultiplier, 1.45);
  assert.equal(azStorm.weatherMultiplier, 1.0);
  assert.ok(azBlizzard.damage > azStorm.damage);
  assert.ok(azBlizzard.weatherBonusLabel !== null);

  // Sunny boosts holy_slash +15% dmg and sacred_aegis +20% heal
  const hsSunny = calculateSkillDamage(INITIAL_PLAYER_STATE, hs, 0, false, 'sunny');
  assert.equal(hsSunny.weatherMultiplier, 1.15);
  assert.equal(getWeatherSkillBonus('sunny', 'sacred_aegis').healMultiplier, 1.2);

  // Storm boosts crusader_judgment +30% dmg / +25% stagger
  const cjStorm = calculateSkillDamage(INITIAL_PLAYER_STATE, cj, 0, false, 'storm');
  assert.equal(cjStorm.weatherMultiplier, 1.3);
  assert.equal(getWeatherSkillBonus('storm', 'crusader_judgment').staggerMultiplier, 1.25);

  // Spawn distribution reflects weather weights (rain favors mage 60%, blizzard favors golem 60%)
  const sampleCount = 100;
  let rainMages = 0;
  let blizzardGolems = 0;
  for (let i = 0; i < sampleCount; i++) {
    const r = (i + 0.5) / sampleCount;
    if (pickMonsterArchetypeForWeather('rain', r) === 'mage') rainMages++;
    if (pickMonsterArchetypeForWeather('blizzard', r) === 'golem') blizzardGolems++;
  }
  assert.equal(rainMages, 60);
  assert.equal(blizzardGolems, 60);

  // Auto weather cycles to a different weather
  const nextW = getNextAutoWeather('sunny', 0.2);
  assert.notEqual(nextW, 'sunny');
  assert.ok(getWeatherConfig(nextW).label.length > 0);
});

test('monster drops resolve per archetype and summarizeOwnedEquipment groups identical gear with counts', () => {
  assert.equal(MONSTER_DROP_ITEMS.length, 40);

  const goblinDrop = getMonsterDropForKill('goblin', false, false, false, 0.9);
  assert.equal(goblinDrop.item.name, '闇ゴブリンの魔角');
  assert.equal(goblinDrop.quantity, 1);

  const goblinBonusDrop = getMonsterDropForKill('goblin', false, false, false, 0.1);
  assert.equal(goblinBonusDrop.quantity, 2);

  const raidDrop = getMonsterDropForKill('raid_boss', false, false, true, 0.9);
  assert.equal(raidDrop.item.name, '星蝕竜の冥星核');
  assert.equal(raidDrop.quantity, 4);
  assert.equal(raidDrop.bonusMaterial?.name, '古龍の紅蓮聖核');

  const infDrop = getMonsterDropForKill('boss', true, false, true, 0.9);
  assert.equal(infDrop.item.name, '境界覇者の虚空印章');
  assert.equal(infDrop.quantity, 3);
  assert.equal(infDrop.bonusMaterial?.name, '古龍の紅蓮聖核');

  const dupArmor = createEquipmentItem('chest', 'E', INITIAL_ARMOR_ITEM.baseName, 'ドロップ');
  const rareSword = createEquipmentItem('weapon', 'S', '星天の神剣', 'ボス討伐');
  const p = {
    ...INITIAL_PLAYER_STATE,
    equipmentBag: [dupArmor, rareSword, { ...rareSword, id: 'rare_sword_2' }],
  };

  const summary = summarizeOwnedEquipment(p);
  assert.equal(summary.equippedCount, 6);
  assert.equal(summary.bagCount, 3);
  assert.equal(summary.totalOwned, 9);
  assert.equal(summary.rarityCounts.S, 2);
  assert.equal(summary.rarityCounts.E, 7);

  const sGroup = summary.groups.find((g) => g.rarity === 'S' && g.slot === 'weapon');
  assert.ok(sGroup);
  assert.equal(sGroup.totalCount, 2);
  assert.equal(sGroup.bagCount, 2);
  assert.equal(sGroup.equippedCount, 0);

  const armorGroup = summary.groups.find(
    (g) => g.slot === 'chest' && g.baseName === INITIAL_ARMOR_ITEM.baseName
  );
  assert.ok(armorGroup);
  assert.equal(armorGroup.totalCount, 2);
  assert.equal(armorGroup.equippedCount, 1);
  assert.equal(armorGroup.bagCount, 1);
});

test('raid boss respawn timer is 5 minutes (300s) and herald rate is elevated', () => {
  assert.equal(RAID_BOSS_RESPAWN_INTERVAL_SEC, 300);
  assert.ok(RAID_HERALD_OVERWORLD_CHANCE >= 0.05 && RAID_HERALD_OVERWORLD_CHANCE <= 0.25);
});

test('procedural labyrinth generates distant stairs and varies staircase coordinates from 2F onward', () => {
  const seed = 424242;
  const f1 = generateLabyrinthFloorLayout(1, seed);
  const f2 = generateLabyrinthFloorLayout(2, seed);
  const f3 = generateLabyrinthFloorLayout(3, seed);
  const f2Same = generateLabyrinthFloorLayout(2, seed);

  // Deterministic for same (floor, seed)
  assert.equal(f2.stairLocalX, f2Same.stairLocalX);
  assert.equal(f2.portalLocalZ, f2Same.portalLocalZ);

  // Distance between spawn and stairs is far (> 70m) on every floor
  for (const layout of [f1, f2, f3]) {
    const spawn = getLabyrinthSpawnWorld(layout);
    const portal = getLabyrinthStairPortalWorld(layout);
    const dist = Math.hypot(portal.x - spawn.x, portal.z - spawn.z);
    assert.ok(dist >= 70, `floor ${layout.floor} spawn-to-stair distance should be >= 70m, got ${dist}`);
    assert.ok(layout.innerWalls.length >= 4, 'procedural labyrinth should generate chamber partition walls');
    assert.equal(getLabyrinthFloorElevation(portal.x, portal.z, layout), LABYRINTH_UPPER_PLATFORM_Y);
    assert.equal(isAtLabyrinthStairPortal(portal.x, portal.z, LABYRINTH_UPPER_PLATFORM_Y, layout), true);
  }

  // 2F+ shifts staircase coordinates relative to 1F and across floors
  assert.notEqual(f1.stairLocalX, f2.stairLocalX);
  assert.notEqual(f2.stairLocalX, f3.stairLocalX);
});

test('enemy NPC tactical AI triggers reinforcements at mid-low HP and flees when critically injured', () => {
  // Normal at full HP
  assert.equal(
    evaluateEnemyAiDecision({
      archetype: 'goblin',
      isBoss: false,
      hpRatio: 0.9,
      distToPlayer: 12,
      hasCalledReinforcements: false,
      fleeTimer: 0,
    }).nextState,
    'normal'
  );

  // Calls reinforcements once around mid-low HP (<= 55%)
  const reinforceDecision = evaluateEnemyAiDecision({
    archetype: 'goblin',
    isBoss: false,
    hpRatio: 0.5,
    distToPlayer: 14,
    hasCalledReinforcements: false,
    fleeTimer: 0,
  });
  assert.equal(reinforceDecision.nextState, 'calling_reinforcements');
  assert.equal(reinforceDecision.triggerCallReinforcements, true);

  // Flees at critical HP (<= 28%) even after calling reinforcements
  const fleeDecision = evaluateEnemyAiDecision({
    archetype: 'goblin',
    isBoss: false,
    hpRatio: 0.24,
    distToPlayer: 12,
    hasCalledReinforcements: true,
    fleeTimer: 0,
  });
  assert.equal(fleeDecision.nextState, 'fleeing');
  assert.equal(fleeDecision.startFlee, true);

  // Mage flees slightly earlier when player closes in (<= 38% HP & < 9.5m)
  assert.equal(
    evaluateEnemyAiDecision({
      archetype: 'mage',
      isBoss: false,
      hpRatio: 0.35,
      distToPlayer: 8,
      hasCalledReinforcements: true,
      fleeTimer: 0,
    }).nextState,
    'fleeing'
  );

  // Bosses & raid bosses never flee or call reinforcements
  assert.equal(
    evaluateEnemyAiDecision({
      archetype: 'boss',
      isBoss: true,
      hpRatio: 0.15,
      distToPlayer: 8,
      hasCalledReinforcements: false,
      fleeTimer: 0,
    }).nextState,
    'normal'
  );
  assert.equal(
    evaluateEnemyAiDecision({
      archetype: 'raid_boss',
      isBoss: true,
      hpRatio: 0.1,
      distToPlayer: 8,
      hasCalledReinforcements: false,
      fleeTimer: 0,
    }).nextState,
    'normal'
  );
});

test('skill change requires Skill Book unlock for non-starters and swaps across unlocked skills without duplicates', () => {
  assert.equal(ALL_ACTIVE_SKILLS.length, 62);

  const initialEquipped = getEquippedSkills(INITIAL_PLAYER_STATE);
  assert.deepEqual(
    initialEquipped.map((s) => s.id),
    ['holy_slash', 'crusader_judgment', 'absolute_zero', 'sacred_aegis']
  );

  // Unlearned skill is rejected before acquiring & learning its Skill Book
  const blocked = changeEquippedSkill(INITIAL_PLAYER_STATE, '1', 'meteor_impact');
  assert.equal(blocked.success, false);

  // After unlocking via Skill Book, equipping into slot 1 succeeds
  const unlockedPlayer = {
    ...INITIAL_PLAYER_STATE,
    unlockedSkillIds: [...(INITIAL_PLAYER_STATE.unlockedSkillIds || []), 'meteor_impact'],
  };
  const res1 = changeEquippedSkill(unlockedPlayer, '1', 'meteor_impact');
  assert.equal(res1.success, true);
  assert.equal(res1.swappedWithSlot, undefined);
  assert.equal(getEquippedSkills(res1.updatedPlayer)[0].id, 'meteor_impact');
  assert.equal(getEquippedSkills(res1.updatedPlayer)[0].key, '1');

  // Assigning slot 3's skill ('absolute_zero') into slot 2 cleanly swaps slots 2 and 3
  const res2 = changeEquippedSkill(res1.updatedPlayer, '2', 'absolute_zero');
  assert.equal(res2.success, true);
  assert.equal(res2.swappedWithSlot, '3');
  const afterSwapIds = getEquippedSkills(res2.updatedPlayer).map((s) => s.id);
  assert.deepEqual(afterSwapIds, [
    'meteor_impact',
    'absolute_zero',
    'crusader_judgment',
    'sacred_aegis',
  ]);
});

test('skill enhancement boosts damage, stagger, heal, radius and lowers cooldown up to max level', () => {
  const baseSkill = SKILLS[0];
  const baseCost = getSkillEnhanceCost(1);
  assert.equal(baseCost.isMax, false);
  assert.ok(baseCost.goldCost > 0 && baseCost.stoneCost >= 1);

  const lv1Stats = getEffectiveSkillStats(INITIAL_PLAYER_STATE, baseSkill);
  const lv1Dmg = calculateSkillDamage(INITIAL_PLAYER_STATE, baseSkill, 0, false).damage;

  const enhanced1 = enhancePlayerSkill(INITIAL_PLAYER_STATE, baseSkill.id);
  assert.equal(enhanced1.success, true);
  assert.equal(enhanced1.newLevel, 2);
  assert.equal(enhanced1.updatedPlayer.gold, INITIAL_PLAYER_STATE.gold - baseCost.goldCost);
  assert.equal(enhanced1.updatedPlayer.stones, INITIAL_PLAYER_STATE.stones - baseCost.stoneCost);

  const lv2Stats = getEffectiveSkillStats(enhanced1.updatedPlayer, baseSkill);
  const lv2Dmg = calculateSkillDamage(enhanced1.updatedPlayer, baseSkill, 0, false).damage;
  assert.ok(lv2Stats.baseDmg > lv1Stats.baseDmg);
  assert.ok(lv2Stats.staggerDmg > lv1Stats.staggerDmg);
  assert.ok(lv2Stats.cooldownSec < lv1Stats.cooldownSec);
  assert.ok(lv2Dmg > lv1Dmg);

  // Normal attack can also be enhanced while keeping fixed 0.5s cooldown
  const normUp = enhancePlayerSkill(enhanced1.updatedPlayer, NORMAL_ATTACK_SKILL.id);
  assert.equal(normUp.success, true);
  const normStats = getEffectiveSkillStats(normUp.updatedPlayer, NORMAL_ATTACK_SKILL);
  assert.equal(normStats.level, 2);
  assert.equal(normStats.cooldownSec, 0.5);

  // Insufficient stones/gold fails gracefully
  const brokePlayer = { ...INITIAL_PLAYER_STATE, gold: 0, stones: 0 };
  const brokeAttempt = enhancePlayerSkill(brokePlayer, baseSkill.id);
  assert.equal(brokeAttempt.success, false);

  // Max level guard
  const maxPlayer = {
    ...INITIAL_PLAYER_STATE,
    skillLevels: { [baseSkill.id]: SKILL_MAX_LEVEL },
  };
  const maxAttempt = enhancePlayerSkill(maxPlayer, baseSkill.id);
  assert.equal(maxAttempt.success, false);
  assert.equal(getSkillEnhanceCost(SKILL_MAX_LEVEL).isMax, true);
});

test('player leveling uses 50/100/150/200 early steps then progressive curve and unlocks Lv.10/25/50 milestones', () => {
  assert.equal(INITIAL_PLAYER_STATE.level, 1);
  assert.equal(INITIAL_PLAYER_STATE.exp, 0);
  assert.equal(getExpForNextLevel(1), 50);
  assert.equal(getExpForNextLevel(2), 100);
  assert.equal(getExpForNextLevel(3), 150);
  assert.equal(getExpForNextLevel(4), 200);
  for (let lv = 4; lv < 55; lv++) {
    assert.ok(getExpForNextLevel(lv + 1) > getExpForNextLevel(lv));
    assert.ok(getExpForNextLevel(lv + 1) - getExpForNextLevel(lv) >= 50);
  }

  const partial = awardPlayerExp(INITIAL_PLAYER_STATE, 49);
  assert.equal(partial.levelsGained, 0);
  assert.equal(partial.updatedPlayer.level, 1);

  const lv2 = awardPlayerExp(partial.updatedPlayer, 1);
  assert.equal(lv2.levelsGained, 1);
  assert.equal(lv2.updatedPlayer.level, 2);
  assert.ok(lv2.updatedPlayer.maxHp > INITIAL_PLAYER_STATE.maxHp);

  // Reach Lv.10, Lv.25, Lv.50
  const giant = awardPlayerExp(INITIAL_PLAYER_STATE, 400000);
  assert.ok(giant.updatedPlayer.level >= ADVANCED_CONTENT_UNLOCK_LV);
  assert.ok(giant.unlockedMilestones.some((m) => m.includes('Lv.10')));
  assert.ok(giant.unlockedMilestones.some((m) => m.includes('Lv.25')));
  assert.ok(giant.unlockedMilestones.some((m) => m.includes('Lv.50')));
});

test('alchemy proficiency increases from gathering/crafting and unlocks gated recipes', () => {
  const gatedRecipe = RECIPES.find((r) => (r.unlockAlchemyLv || 1) >= 5)!;
  assert.ok(gatedRecipe);

  const mats = { [gatedRecipe.requiredMaterial]: 5 };
  const blocked = craftRecipe(INITIAL_PLAYER_STATE, mats, gatedRecipe);
  assert.equal(blocked.success, false);

  const alchRes = grantAlchemyExp(INITIAL_PLAYER_STATE, 900);
  assert.ok(alchRes.newLevel >= 5);
  assert.ok(getAlchemyProgress(alchRes.updatedPlayer).level >= 5);

  const allowed = craftRecipe(alchRes.updatedPlayer, mats, gatedRecipe, true);
  assert.equal(allowed.success, true);
});

test('equipment presets save up to 3 loadouts and return stat diffs when switching', () => {
  const legendSword = createEquipmentItem('weapon', 'SSS', '覇王の神剣');
  const upgradedPlayer = equipItemToPlayer(INITIAL_PLAYER_STATE, legendSword).updatedPlayer;

  const saved1 = saveEquipmentPreset(INITIAL_PLAYER_STATE, 1, '初期装備');
  const saved2 = saveEquipmentPreset(saved1.updatedPlayer, 2, '決戦用SSS');
  assert.equal(saved2.updatedPlayer.equipmentPresets?.filter(Boolean).length, 2);

  // Re-save preset 2 with the SSS weapon
  const upgradedWithPresets = {
    ...upgradedPlayer,
    equipmentPresets: saved2.updatedPlayer.equipmentPresets,
  };
  const saved2Strong = saveEquipmentPreset(upgradedWithPresets, 2, '決戦用SSS');

  // Switch from SSS loadout back to preset 1 (E loadout) => negative atkDiff
  const switchedTo1 = applyEquipmentPreset(saved2Strong.updatedPlayer, 1);
  assert.equal(switchedTo1.success, true);
  assert.ok(switchedTo1.statDiff.atkDiff < 0);

  // Switch back to preset 2 => positive atkDiff
  const switchedTo2 = applyEquipmentPreset(switchedTo1.updatedPlayer, 2);
  assert.equal(switchedTo2.success, true);
  assert.ok(switchedTo2.statDiff.atkDiff > 0);
  assert.equal(switchedTo2.updatedPlayer.weaponRarity, 'SSS');
});

test('auto-sell filters equipment by rarity threshold and monster drops by tier index', () => {
  const lowSword = createEquipmentItem('weapon', 'D', '鉄の剣');
  const highSword = createEquipmentItem('weapon', 'SSS', '星辰の神剣');
  const settings = {
    enabled: true,
    sellEquipment: true,
    maxRarity: 'B' as const,
    sellMonsterDrops: true,
    maxDropTierIndex: 1,
  };

  assert.equal(shouldAutoSellEquipment(lowSword, settings), true);
  assert.equal(shouldAutoSellEquipment(highSword, settings), false);
  assert.equal(shouldAutoSellMonsterDrop(MONSTER_DROP_ITEMS[0].name, settings), true);
  assert.equal(shouldAutoSellMonsterDrop(MONSTER_DROP_ITEMS[6].name, settings), false);

  const p = {
    ...INITIAL_PLAYER_STATE,
    gold: 0,
    equipmentBag: [lowSword, highSword],
    autoSellSettings: settings,
  };
  const mats = {
    [MONSTER_DROP_ITEMS[0].name]: 3,
    [MONSTER_DROP_ITEMS[6].name]: 2,
  };
  const res = executeAutoSell(p, mats);
  assert.equal(res.soldEquipCount, 1);
  assert.equal(res.soldDropCount, 3);
  assert.equal(res.updatedPlayer.equipmentBag?.length, 1);
  assert.equal(res.updatedMaterials[MONSTER_DROP_ITEMS[0].name], 0);
  assert.equal(res.updatedMaterials[MONSTER_DROP_ITEMS[6].name], 2);
  assert.ok(res.totalGoldGained > 0);
});

test('gear enhancement supports up to +100 across all 6 slots (weapon, head, chest, legs, boots, accessory), and aura scales up to +100', () => {
  assert.equal(MAX_GEAR_ENHANCE_LV, 100);
  assert.equal(getWeaponAuraInfo(15).name, '白銀聖光');
  assert.equal(getWeaponAuraInfo(60).name, '創世神話');
  assert.equal(getWeaponAuraInfo(100).name, '星界創世・極');

  let p = { ...INITIAL_PLAYER_STATE, gold: 500000000, stones: 50000 };
  const allSlots = ['weapon', 'head', 'chest', 'legs', 'boots', 'accessory'] as const;
  for (let i = 0; i < 100; i++) {
    for (const s of allSlots) {
      p = attemptGearEnhance(p, s, 0, true).updatedPlayer;
    }
  }
  for (const s of allSlots) {
    assert.equal(getGearEnhanceLv(p, s), 100);
  }
  assert.ok(computeTotalAtk(p) > computeTotalAtk(INITIAL_PLAYER_STATE) + 4000);
  assert.ok(p.maxHp > INITIAL_PLAYER_STATE.maxHp + 8000);

  const capped = attemptGearEnhance(p, 'chest', 0, true);
  assert.equal(capped.status, 'max_level');
});

test('all 6 gear slots require +100 enhancement to evolve and can evolve from E to Legend when gold and relics are satisfied', () => {
  let p = { ...INITIAL_PLAYER_STATE, gold: 500000000, stones: 50000 };
  let mats: Record<string, number> = {};
  MONSTER_DROP_ITEMS.forEach((d) => {
    mats[d.name] = 999;
  });

  // Enhance weapon to +99 -> evolution MUST still be blocked until +100
  for (let i = 0; i < 99; i++) {
    p = attemptGearEnhance(p, 'weapon', 0, true).updatedPlayer;
  }
  assert.equal(getGearEnhanceLv(p, 'weapon'), 99);
  const failAt99 = evolveGearSlot(p, 'weapon', mats);
  assert.equal(failAt99.success, false, 'evolution must be blocked below +100');

  // Finish +100 on all 6 slots
  p = attemptGearEnhance(p, 'weapon', 0, true).updatedPlayer;
  const otherSlots = ['head', 'chest', 'legs', 'boots', 'accessory'] as const;
  for (let i = 0; i < 100; i++) {
    for (const s of otherSlots) {
      p = attemptGearEnhance(p, s, 0, true).updatedPlayer;
    }
  }

  // Fails if relic is missing
  const noRelicFail = evolveGearSlot(p, 'chest', {});
  assert.equal(noRelicFail.success, false);

  // Evolve all 6 slots through all 10 steps (E -> レジェンド)
  const allSlots = ['weapon', 'head', 'chest', 'legs', 'boots', 'accessory'] as const;
  for (let step = 0; step < 10; step++) {
    for (const s of allSlots) {
      const curRarity =
        s === 'weapon'
          ? p.weaponRarity || 'E'
          : s === 'head'
          ? p.headItem?.rarity || 'E'
          : s === 'chest'
          ? p.chestItem?.rarity || 'E'
          : s === 'legs'
          ? p.legsItem?.rarity || 'E'
          : s === 'boots'
          ? p.bootsItem?.rarity || 'E'
          : p.accessoryItem?.rarity || 'E';
      const req = getGearEvolutionRequirement(curRarity, s)!;
      assert.ok(req);
      assert.equal(req.requiredEnhanceLv, 100);
      const res = evolveGearSlot(p, s, mats);
      assert.equal(res.success, true, res.message);
      p = res.updatedPlayer;
      mats = res.updatedMaterials;
    }
  }

  assert.equal(p.weaponRarity, 'レジェンド');
  assert.equal(p.headItem?.rarity, 'レジェンド');
  assert.equal(p.chestItem?.rarity, 'レジェンド');
  assert.equal(p.armorItem?.rarity, 'レジェンド');
  assert.equal(p.legsItem?.rarity, 'レジェンド');
  assert.equal(p.bootsItem?.rarity, 'レジェンド');
  assert.equal(p.accessoryItem?.rarity, 'レジェンド');
  assert.equal(getGearEvolutionRequirement('レジェンド', 'weapon'), null);
});

test('raid boss ranks E..S scale HP/ATK/rewards monotonically', () => {
  assert.deepEqual(
    RAID_BOSS_RANK_CONFIGS.map((r) => r.rank),
    ['E', 'D', 'C', 'B', 'A', 'S']
  );
  for (let i = 1; i < RAID_BOSS_RANK_CONFIGS.length; i++) {
    assert.ok(RAID_BOSS_RANK_CONFIGS[i].hpMult > RAID_BOSS_RANK_CONFIGS[i - 1].hpMult);
    assert.ok(RAID_BOSS_RANK_CONFIGS[i].atkMult > RAID_BOSS_RANK_CONFIGS[i - 1].atkMult);
    assert.ok(RAID_BOSS_RANK_CONFIGS[i].rewardMult > RAID_BOSS_RANK_CONFIGS[i - 1].rewardMult);
  }
  assert.equal(getRaidBossRankConfig('S').rank, 'S');
});

test('ally attack unlocks at Lv.10+, ally roles at Lv.25+, and job/colosseum/arena unlock at Lv.50+', () => {
  assert.equal(ALLY_ATTACK_UNLOCK_LV, 10);
  assert.equal(ALLY_ROLE_UNLOCK_LV, 25);
  assert.equal(ADVANCED_CONTENT_UNLOCK_LV, 50);

  assert.equal(canAlliesAttack(9), false);
  assert.equal(canAlliesAttack(10), true);
  assert.equal(canAssignAllyRoles(24), false);
  assert.equal(canAssignAllyRoles(25), true);

  assert.equal(setAllyRole({ ...INITIAL_PLAYER_STATE, level: 24 }, 'p1', 'berserker').success, false);
  const roleOk = setAllyRole({ ...INITIAL_PLAYER_STATE, level: 25 }, 'p1', 'berserker');
  assert.equal(roleOk.success, true);
  assert.equal(roleOk.updatedPlayer.allyRoles?.p1, 'berserker');

  // Lv.50 gating for Job Change, Colosseum, and Arena
  const lv49 = { ...INITIAL_PLAYER_STATE, level: 49 };
  assert.equal(changePlayerJob(lv49, 'dragon_breaker').success, false);
  assert.equal(resolveColosseumClear(lv49, {}, 1).success, false);
  assert.equal(resolveArenaVictory(lv49, {}, ARENA_DUELISTS[0].id).success, false);

  const lv50 = { ...INITIAL_PLAYER_STATE, level: 50 };
  const jobRes = changePlayerJob(lv50, 'dragon_breaker');
  assert.equal(jobRes.success, true);
  assert.equal(jobRes.updatedPlayer.job, 'ドラゴンブレイカー');
  assert.ok(computeTotalAtk(jobRes.updatedPlayer) > computeTotalAtk(lv50));

  const coloRes = resolveColosseumClear(jobRes.updatedPlayer, {}, COLOSSEUM_CHALLENGES[0].wave);
  assert.equal(coloRes.success, true);
  assert.equal(coloRes.updatedPlayer.colosseumBestWave, 1);
  assert.ok(coloRes.updatedPlayer.gold > lv50.gold);

  const arenaRes = resolveArenaVictory(coloRes.updatedPlayer, coloRes.updatedMaterials, ARENA_DUELISTS[0].id);
  assert.equal(arenaRes.success, true);
  assert.equal(arenaRes.updatedPlayer.arenaWins, 1);
  assert.ok((arenaRes.updatedPlayer.guildMedals || 0) > (lv50.guildMedals || 0));
});

test('getEquipmentRarityFrameClass and getEquipmentRarityBorderClass provide distinct border classes for all 11 rarity tiers', () => {
  const frameClasses = EQUIPMENT_RARITIES.map((r) => getEquipmentRarityFrameClass(r.id));
  const borderClasses = EQUIPMENT_RARITIES.map((r) => getEquipmentRarityBorderClass(r.id));
  assert.equal(frameClasses.length, 11);
  assert.equal(new Set(frameClasses).size, 11);
  assert.equal(new Set(borderClasses).size, 11);
  for (const cls of [...frameClasses, ...borderClasses]) {
    assert.ok(cls.includes('border-'));
  }
  assert.equal(getEquipmentRarityFrameClass(undefined), getEquipmentRarityFrameClass('E'));
  assert.equal(getEquipmentRarityBorderClass(undefined), getEquipmentRarityBorderClass('E'));
});

test('getEquippedSlotStatSummary totals match computeEquipmentBonuses plus weaponLv ATK across all 6 slots', () => {
  const weapon = { ...createEquipmentItem('weapon', 'SS', '星辰の聖剣'), enhanceLv: 8 };
  const head = { ...createEquipmentItem('head', 'S', '蒼穹の聖冠'), enhanceLv: 6 };
  const chest = { ...createEquipmentItem('chest', 'A', '竜鱗の重鎧'), enhanceLv: 5 };
  const legs = { ...createEquipmentItem('legs', 'B', '黒曜の脚甲'), enhanceLv: 4 };
  const boots = { ...createEquipmentItem('boots', 'A', '疾風の戦靴'), enhanceLv: 3 };
  const acc = { ...createEquipmentItem('accessory', 'S', '深淵の指輪'), enhanceLv: 4 };
  let p = equipItemToPlayer(INITIAL_PLAYER_STATE, weapon).updatedPlayer;
  p = equipItemToPlayer(p, head).updatedPlayer;
  p = equipItemToPlayer(p, chest).updatedPlayer;
  p = equipItemToPlayer(p, legs).updatedPlayer;
  p = equipItemToPlayer(p, boots).updatedPlayer;
  p = equipItemToPlayer(p, acc).updatedPlayer;
  p = enchantEquipmentSlot({ ...p, gold: 50000, stones: 50 }, 'weapon', 0.1, 0.9).updatedPlayer;

  const allSums = (['weapon', 'head', 'chest', 'legs', 'boots', 'accessory'] as const).map((s) =>
    getEquippedSlotStatSummary(p, s)
  );
  const totalEq = computeEquipmentBonuses(p);

  assert.equal(
    allSums.reduce((sum, x) => sum + x.atkBonus, 0),
    totalEq.atkBonus + p.weaponLv * 25
  );
  assert.equal(
    allSums.reduce((sum, x) => sum + x.critBonus, 0),
    totalEq.critBonus
  );
  assert.equal(
    allSums.reduce((sum, x) => sum + x.maxHpBonus, 0),
    totalEq.maxHpBonus
  );
  assert.equal(
    allSums.reduce((sum, x) => sum + x.maxMpBonus, 0),
    totalEq.maxMpBonus
  );
  assert.equal(allSums[0].enchants.length, (p.weaponEnchants || []).length);
});

test('royal casino exchanges coins, resolves slots/high-low/roulette payouts, and redeems VIP prizes', async () => {
  const {
    CASINO_COIN_BUY_RATE,
    CASINO_COIN_SELL_RATE,
    CASINO_PRIZES,
    buyCasinoCoins,
    sellCasinoCoins,
    playCasinoSlot,
    playCasinoHighLow,
    playCasinoRoulette,
    redeemCasinoPrize,
  } = await import('./rules');

  // Coin exchange (1,000 G -> 1 Casino Coin, sell 800 G/coin)
  assert.equal(CASINO_COIN_BUY_RATE, 1000);
  const poor = buyCasinoCoins({ ...INITIAL_PLAYER_STATE, gold: 5000 }, 10);
  assert.equal(poor.success, false);

  const rich = buyCasinoCoins({ ...INITIAL_PLAYER_STATE, gold: 150000, casinoCoins: 100 }, 100);
  assert.equal(rich.success, true);
  assert.equal(rich.updatedPlayer.gold, 150000 - 100 * CASINO_COIN_BUY_RATE);
  assert.equal(rich.updatedPlayer.casinoCoins, 200);

  const cashed = sellCasinoCoins(rich.updatedPlayer, 50);
  assert.equal(cashed.success, true);
  assert.equal(cashed.goldGained, 50 * CASINO_COIN_SELL_RATE);
  assert.equal(cashed.updatedPlayer.casinoCoins, 150);

  const buy1000 = buyCasinoCoins({ ...INITIAL_PLAYER_STATE, gold: 1_100_000, casinoCoins: 50 }, 1000);
  assert.equal(buy1000.success, true);
  assert.equal(buy1000.updatedPlayer.casinoCoins, 1050);

  const sellAll = sellCasinoCoins(buy1000.updatedPlayer, buy1000.updatedPlayer.casinoCoins || 0);
  assert.equal(sellAll.success, true);
  assert.equal(sellAll.updatedPlayer.casinoCoins, 0);
  assert.equal(sellAll.goldGained, 1050 * CASINO_COIN_SELL_RATE);

  // Slot: insufficient coins rejected
  const slotFail = playCasinoSlot({ ...INITIAL_PLAYER_STATE, casinoCoins: 5 }, 50, [0, 0, 0]);
  assert.equal(slotFail.success, false);

  // Slot: 777 jackpot (modern 3-of-a-kind only, tripleMult = 300, sell rate = 800 G/coin)
  assert.equal(CASINO_COIN_SELL_RATE, 800);
  const jackpot = playCasinoSlot({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 20, [0.001, 0.001, 0.001]);
  assert.equal(jackpot.success, true);
  assert.equal(jackpot.reels[0].id, '7');
  assert.equal(jackpot.payout, 20 * 300);
  assert.equal(jackpot.updatedPlayer.casinoCoins, 100 - 20 + 6000);

  // Slot: pair does NOT pay out (strictly requires 3 matching symbols)
  const pair = playCasinoSlot({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 20, [0.99, 0.99, 0.5]);
  assert.equal(pair.success, true);
  assert.equal(pair.payout, 0);
  assert.equal(pair.updatedPlayer.casinoCoins, 80);

  // High & Low: win, push, lose
  const hlWin = playCasinoHighLow({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 20, 4, 'high', 0.95);
  assert.equal(hlWin.success, true);
  assert.equal(hlWin.result, 'win');
  assert.equal(hlWin.payout, 40);
  assert.equal(hlWin.updatedPlayer.casinoCoins, 120);

  const hlPush = playCasinoHighLow({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 20, 1, 'high', 0.0);
  assert.equal(hlPush.result, 'push');
  assert.equal(hlPush.payout, 20);
  assert.equal(hlPush.updatedPlayer.casinoCoins, 100);

  const hlLose = playCasinoHighLow({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 20, 12, 'high', 0.0);
  assert.equal(hlLose.result, 'lose');
  assert.equal(hlLose.payout, 0);
  assert.equal(hlLose.updatedPlayer.casinoCoins, 80);

  // Roulette: zero (35x), red (2x), single number (35x)
  const rZero = playCasinoRoulette({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 10, 'zero', 0.0);
  assert.equal(rZero.won, true);
  assert.equal(rZero.pocket, 0);
  assert.equal(rZero.color, 'green');
  assert.equal(rZero.payout, 350);

  // Pocket 1 is red (1 / 37 ~= 0.027..0.054 -> 0.04 => floor(0.04*37)=1)
  const rRed = playCasinoRoulette({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 10, 'red', 0.04);
  assert.equal(rRed.pocket, 1);
  assert.equal(rRed.color, 'red');
  assert.equal(rRed.won, true);
  assert.equal(rRed.payout, 20);

  const rExact = playCasinoRoulette({ ...INITIAL_PLAYER_STATE, casinoCoins: 100 }, 10, 1, 0.04);
  assert.equal(rExact.won, true);
  assert.equal(rExact.payout, 350);

  // VIP prize redemption: stones & Legend accessory
  const stonesPrize = redeemCasinoPrize({ ...INITIAL_PLAYER_STATE, casinoCoins: 200, stones: 0 }, 'casino_stones_5');
  assert.equal(stonesPrize.success, true);
  assert.equal(stonesPrize.updatedPlayer.stones, 5);
  assert.equal(stonesPrize.updatedPlayer.casinoCoins, 50);

  const legendPrizeConfig = CASINO_PRIZES.find((p) => p.id === 'casino_legend_acc')!;
  const legendPrize = redeemCasinoPrize(
    { ...INITIAL_PLAYER_STATE, casinoCoins: legendPrizeConfig.coinCost },
    legendPrizeConfig.id
  );
  assert.equal(legendPrize.success, true);
  assert.equal(legendPrize.grantedItem?.rarity, 'レジェンド');
  assert.equal(legendPrize.updatedPlayer.equipmentBag?.some((i) => i.baseName === '運命の黄金ダイス指輪'), true);
});

test('labyrinth maze seals outer-edge bypasses across all 30 floors while placing chest, mini-boss, and lost villager', () => {
  for (let f = 1; f <= LABYRINTH_TOTAL_FLOORS; f++) {
    const layout = generateLabyrinthFloorLayout(f, 404);
    assert.equal(layout.floor, f);
    // Horizontal baffle walls must extend flush to +/-52 so outer edges (x = +/-49.5) are sealed
    const touchesLeftEdge = layout.innerWalls.some((w) => w.minX <= -51.5);
    const touchesRightEdge = layout.innerWalls.some((w) => w.maxX >= 51.5);
    assert.equal(touchesLeftEdge, true, `floor ${f} should seal left edge`);
    assert.equal(touchesRightEdge, true, `floor ${f} should seal right edge`);
    assert.ok(layout.monsterSpawns.length >= 5, `floor ${f} should have monster spawns`);
    assert.ok(Number.isFinite(layout.miniBossSpawn.x) && Number.isFinite(layout.miniBossSpawn.z));
    assert.ok(Number.isFinite(layout.chestPos.x) && Number.isFinite(layout.chestPos.z));
    assert.ok(Number.isFinite(layout.villagerPos.x) && Number.isFinite(layout.villagerPos.z));
  }

  // Explicitly test edge-walk blocking on floor 1 baffle row (around z=28)
  const b1Layout = generateLabyrinthFloorLayout(1, 101);
  const leftBaffle = b1Layout.innerWalls.find((w) => w.minX <= -51.5)!;
  const edgeMidZ = (leftBaffle.minZ + leftBaffle.maxZ) / 2;
  const blockedLeftEdge = resolveLabyrinthCollision(
    LABYRINTH_CENTER.x - 49.5,
    LABYRINTH_CENTER.z + edgeMidZ,
    LABYRINTH_CENTER.x - 49.5,
    LABYRINTH_CENTER.z + leftBaffle.maxZ + 2,
    0,
    0.85,
    b1Layout
  );
  assert.ok(
    blockedLeftEdge.z >= LABYRINTH_CENTER.z + leftBaffle.maxZ + 0.85 - 1e-5,
    'walking along left edge should be blocked by horizontal maze wall'
  );

  // Chest, Mini-Boss, and Lost Villager helpers
  const miniCfg = getLabyrinthMiniBossConfig(15);
  assert.ok(miniCfg.name.includes('B15F 小ボス'));
  assert.ok(miniCfg.goldReward > 0 && miniCfg.hp > 1000);

  const chestRes = openLabyrinthTreasureChest(INITIAL_PLAYER_STATE, 10, 0.5, 0.2);
  assert.ok(chestRes.goldGained > 0 && chestRes.stonesGained > 0 && chestRes.shardsGained > 0);
  assert.ok(chestRes.grantedItem !== undefined);
  assert.ok(chestRes.updatedPlayer.gold > INITIAL_PLAYER_STATE.gold);

  const hurtPlayer = { ...INITIAL_PLAYER_STATE, hp: 300, mp: 50 };
  const villagerRes = resolveLabyrinthLostVillagerAid(hurtPlayer, 12);
  assert.ok(villagerRes.hpHealed > 0 && villagerRes.mpRestored > 0);
  assert.ok(villagerRes.updatedPlayer.gold > hurtPlayer.gold);
  assert.ok(villagerRes.dialogue.length > 0);
});

test('infinite boss rush gimmicks: evasion starts at 10F+ and minion summon starts at 30F+', () => {
  assert.equal(INFINITE_BOSS_EVADE_START_FLOOR, 10);
  assert.equal(INFINITE_BOSS_SUMMON_START_FLOOR, 30);

  // Below 10F: never evades
  assert.equal(getInfiniteBossEvasionChance(9), 0);
  assert.equal(shouldInfiniteBossEvade(9, false, 0.0), false);

  // 10F+: evades on low roll unless staggered
  assert.ok(getInfiniteBossEvasionChance(10) >= 0.18);
  assert.equal(shouldInfiniteBossEvade(10, false, 0.05), true);
  assert.equal(shouldInfiniteBossEvade(10, true, 0.05), false);

  // Below 30F: never summons
  assert.equal(
    shouldInfiniteBossSummon({
      infiniteFloor: 29,
      hpRatio: 0.6,
      isStaggered: false,
      activeMinionCount: 0,
      summonCooldown: 0,
      roll0to1: 0.1,
    }),
    false
  );

  // 30F+: summons when healthy enough (< 92% HP), off cooldown, not staggered, and below minion cap
  assert.equal(
    shouldInfiniteBossSummon({
      infiniteFloor: 30,
      hpRatio: 0.75,
      isStaggered: false,
      activeMinionCount: 1,
      summonCooldown: 0,
      roll0to1: 0.2,
    }),
    true
  );

  // Blocked if staggered, on cooldown, full HP, or minion cap reached
  assert.equal(
    shouldInfiniteBossSummon({
      infiniteFloor: 30,
      hpRatio: 0.75,
      isStaggered: true,
      activeMinionCount: 0,
      summonCooldown: 0,
      roll0to1: 0.1,
    }),
    false
  );
  assert.equal(
    shouldInfiniteBossSummon({
      infiniteFloor: 30,
      hpRatio: 0.75,
      isStaggered: false,
      activeMinionCount: INFINITE_BOSS_MAX_ACTIVE_MINIONS,
      summonCooldown: 0,
      roll0to1: 0.1,
    }),
    false
  );
});

test('direct tier equipment crafting works without minigame and validates authentic multi-material resources', () => {
  assert.equal(FORGE_CRAFT_TIERS.length, 4);
  const richPlayer = { ...INITIAL_PLAYER_STATE, gold: 40000 };
  const mats = {
    '青銅の鉱脈': 20,
    '星辰の魔晶石': 15,
    '蜂王の硬質毒針': 10,
    '野獣の極上剛革': 10,
    '黄金ローヤルゼリー': 10,
    '霊獣の魔導牙': 10,
    '深淵の錬成核': 10,
    '古龍の紅蓮聖核': 5,
  };

  const stdRes = craftEquipmentByTier(richPlayer, mats, 'weapon', 'standard', 0.9);
  assert.equal(stdRes.success, true);
  assert.ok(stdRes.craftedItem);
  assert.equal(stdRes.craftedItem!.slot, 'weapon');
  assert.equal(stdRes.craftedItem!.rarity, 'A');
  assert.equal(stdRes.updatedPlayer.gold, 38800);
  assert.equal(stdRes.updatedMaterials['青銅の鉱脈'], 17);
  assert.equal(stdRes.updatedMaterials['蜂王の硬質毒針'], 8);
  assert.equal(stdRes.updatedMaterials['野獣の極上剛革'], 8);

  const mythicRes = craftEquipmentByTier(richPlayer, mats, 'accessory', 'mythic', 0.99);
  assert.equal(mythicRes.success, true);
  assert.equal(mythicRes.craftedItem!.slot, 'accessory');
  assert.equal(mythicRes.craftedItem!.rarity, 'SSS');
  assert.equal(mythicRes.updatedMaterials['青銅の鉱脈'], 12);
  assert.equal(mythicRes.updatedMaterials['星辰の魔晶石'], 11);
  assert.equal(mythicRes.updatedMaterials['黄金ローヤルゼリー'], 7);
  assert.equal(mythicRes.updatedMaterials['深淵の錬成核'], 8);

  const legendRes = craftEquipmentByTier(richPlayer, mats, 'weapon', 'legendary', 0.99);
  assert.equal(legendRes.success, true);
  assert.equal(legendRes.craftedItem!.rarity, 'レジェンド');
  assert.equal(legendRes.updatedMaterials['古龍の紅蓮聖核'], 3);

  const poorRes = craftEquipmentByTier(INITIAL_PLAYER_STATE, { '青銅の鉱脈': 5 }, 'chest', 'standard', 0.5);
  assert.equal(poorRes.success, false);
  assert.equal(poorRes.craftedItem, undefined);
});

test('multiplayer room IDs sanitize safely and peer state upserts/removes idempotently', () => {
  assert.ok(MULTIPLAYER_ROOMS.some((r) => r.id === 'world-1'));
  assert.equal(sanitizeMultiplayerRoomId('  Raid Lobby!! 777  '), 'raidlobby777');
  assert.equal(sanitizeMultiplayerRoomId('party-alpha_2'), 'party-alpha_2');
  assert.equal(sanitizeMultiplayerRoomId('   '), 'world-1');

  const p1 = { id: 'peer_1', name: 'A', x: 1, z: 2 };
  const p2 = { id: 'peer_2', name: 'B', x: 5, z: 6 };
  const self = { id: 'self_0', name: 'Me', x: 0, z: 0 };

  let peers = upsertMultiplayerPeer([], self, 'self_0');
  assert.equal(peers.length, 0, 'self peer must never be inserted into remote peers');

  peers = upsertMultiplayerPeer(peers, p1, 'self_0');
  peers = upsertMultiplayerPeer(peers, p2, 'self_0');
  assert.equal(peers.length, 2);

  // Idempotent update merges cleanly without duplicating
  peers = upsertMultiplayerPeer(peers, { ...p1, x: 99 }, 'self_0');
  assert.equal(peers.length, 2);
  assert.equal(peers.find((p) => p.id === 'peer_1')?.x, 99);

  peers = removeMultiplayerPeer(peers, 'peer_1');
  assert.equal(peers.length, 1);
  assert.equal(peers[0].id, 'peer_2');
});

test('infinite boss rush ranking formats durations, ranks higher floor then faster clear time, updates same run in-place, and tracks personal best', async () => {
  const {
    formatBossRushDuration,
    compareInfiniteBossRushRecords,
    upsertInfiniteBossRushRecord,
  } = await import('./rules');

  assert.equal(formatBossRushDuration(0), '00:00.0');
  assert.equal(formatBossRushDuration(65430), '01:05.4');
  assert.equal(formatBossRushDuration(3661200), '1:01:01.2');

  let state: import('./rules').InfiniteBossRushRankingState = {
    bestRecord: null,
    records: [],
  };

  // First clear: Floor 3 in 45.0s => new best, rank 1
  const r1 = upsertInfiniteBossRushRecord(state, {
    id: 'run_a',
    playerName: 'アーク',
    playerJob: '星剣士',
    playerLevel: 20,
    weaponLabel: '星屑の剣 +5 [A]',
    clearedFloor: 3,
    clearTimeMs: 45000,
    difficulty: 'normal',
    recordedAt: '2026-12-01T10:00:00.000Z',
  });
  state = r1.nextState;
  assert.equal(r1.isNewBest, true);
  assert.equal(r1.rank, 1);
  assert.equal(state.records.length, 1);
  assert.equal(state.bestRecord?.clearedFloor, 3);

  // Same run advances to Floor 5 in 80.0s => updates in-place without duplicating run_a
  const r2 = upsertInfiniteBossRushRecord(state, {
    id: 'run_a',
    playerName: 'アーク',
    playerJob: '星剣士',
    playerLevel: 21,
    weaponLabel: '星屑の剣 +5 [A]',
    clearedFloor: 5,
    clearTimeMs: 80000,
    difficulty: 'normal',
    recordedAt: '2026-12-01T10:01:00.000Z',
  });
  state = r2.nextState;
  assert.equal(r2.isNewBest, true);
  assert.equal(r2.rank, 1);
  assert.equal(state.records.length, 1);
  assert.equal(state.bestRecord?.clearedFloor, 5);
  assert.equal(state.bestRecord?.clearTimeMs, 80000);

  // Another run clears Floor 5 faster (62.5s) => beats run_a on tie-breaker and becomes new best
  const r3 = upsertInfiniteBossRushRecord(state, {
    id: 'run_b',
    playerName: 'アーク',
    playerJob: '星剣士',
    playerLevel: 25,
    weaponLabel: '星辰の聖剣 +12 [SS]',
    clearedFloor: 5,
    clearTimeMs: 62500,
    difficulty: 'hard',
    recordedAt: '2026-12-01T11:00:00.000Z',
  });
  state = r3.nextState;
  assert.equal(r3.isNewBest, true);
  assert.equal(r3.rank, 1);
  assert.equal(state.records.length, 2);
  assert.equal(state.bestRecord?.id, 'run_b');
  assert.ok(compareInfiniteBossRushRecords(state.records[0], state.records[1]) < 0);

  // Lower floor run (Floor 2) does not become new best and ranks 3rd
  const r4 = upsertInfiniteBossRushRecord(state, {
    id: 'run_c',
    playerName: 'アーク',
    playerJob: '星剣士',
    playerLevel: 15,
    weaponLabel: '鉄の剣 +1 [E]',
    clearedFloor: 2,
    clearTimeMs: 12000,
    difficulty: 'story',
    recordedAt: '2026-12-01T12:00:00.000Z',
  });
  state = r4.nextState;
  assert.equal(r4.isNewBest, false);
  assert.equal(r4.rank, 3);
  assert.equal(state.bestRecord?.id, 'run_b');

  // Verify maxEntries cap trims lowest ranked entries
  const capped = upsertInfiniteBossRushRecord(
    state,
    {
      id: 'run_d',
      playerName: 'アーク',
      playerJob: '星剣士',
      playerLevel: 30,
      weaponLabel: '神剣 +20 [SSS]',
      clearedFloor: 10,
      clearTimeMs: 150000,
      difficulty: 'hell',
      recordedAt: '2026-12-01T13:00:00.000Z',
    },
    3
  );
  assert.equal(capped.isNewBest, true);
  assert.equal(capped.rank, 1);
  assert.equal(capped.nextState.records.length, 3);
  assert.equal(capped.nextState.records.some((r) => r.id === 'run_c'), false);
});

test('equipment drop rates are toned down and gacha probabilities include sub-1% decimal tiers', () => {
  const normalChance = getEquipmentDropChance({ isBoss: false });
  const eliteChance = getEquipmentDropChance({ isBoss: false, isDungeonElite: true });
  const miniBossChance = getEquipmentDropChance({ isBoss: false, isMiniBoss: true });
  const bossChance = getEquipmentDropChance({ isBoss: true });
  const raidChance = getEquipmentDropChance({ isBoss: true, isRaidBoss: true });

  assert.ok(normalChance > 0 && normalChance <= 0.15);
  assert.ok(eliteChance > normalChance && eliteChance <= 0.25);
  assert.ok(miniBossChance > eliteChance && miniBossChance <= 0.35);
  assert.ok(bossChance > miniBossChance && bossChance < 0.7);
  assert.ok(raidChance >= bossChance);

  const normalProbs = getRarityProbabilities('normal');
  const subOne = normalProbs.filter((p) => p.rawPercent < 1);
  assert.ok(subOne.length >= 4, 'SSS/SSSS/SSSSS/レジェンド should all be below 1%');
  const legendProb = normalProbs.find((p) => p.id === 'レジェンド')!;
  assert.ok(legendProb.rawPercent > 0 && legendProb.rawPercent < 0.1);
  assert.ok(legendProb.percent.includes('.'));

  const slotOdds = getCasinoSlotTripleOdds();
  assert.ok(slotOdds.length >= 5);
  assert.ok(
    parseFloat(slotOdds[0].probabilityPercent) < 1,
    '777 triple odds should be realistic modern slot probability'
  );
});

test('new village, 3 biomes, second 30-floor labyrinth, and 11 new monster drops work properly', () => {
  assert.equal(WORLD_BIOMES.length, 3);
  assert.equal(
    getBiomeAtPosition(SNOW_VILLAGE_CENTER.x, SNOW_VILLAGE_CENTER.z).id,
    'snow_village'
  );
  assert.equal(
    getBiomeAtPosition(SNOW_VILLAGE_CENTER.x, SNOW_VILLAGE_CENTER.z).isSafeZone,
    true
  );
  assert.equal(getBiomeAtPosition(-145, 135).id, 'volcanic_caldera');
  assert.equal(getBiomeAtPosition(155, 0).id, 'sakura_forest');
  assert.equal(
    getBiomeAtPosition(SECOND_LABYRINTH_CENTER.x, SECOND_LABYRINTH_CENTER.z).id,
    'labyrinth_2'
  );

  // New NPCs in Snow Village & Christmas Plaza
  assert.ok(VILLAGE_NPCS.some((n) => n.id === 'npc_snow_elder'));
  assert.ok(VILLAGE_NPCS.some((n) => n.id === 'npc_santa_elf' && n.type === 'christmas'));

  // Second Labyrinth 30F scaling & collision
  assert.equal(SECOND_LABYRINTH_TOTAL_FLOORS, 30);
  const f1 = getSecondLabyrinthFloorConfig(1);
  const f30 = getSecondLabyrinthFloorConfig(30);
  assert.ok(f30.hpMultiplier > f1.hpMultiplier);
  assert.ok(f30.goldReward > f1.goldReward);
  const secLayout = generateSecondLabyrinthFloorLayout(5, 123);
  const colRes = resolveSecondLabyrinthCollision(
    SECOND_LABYRINTH_CENTER.x,
    SECOND_LABYRINTH_CENTER.z + 33,
    SECOND_LABYRINTH_CENTER.x,
    SECOND_LABYRINTH_CENTER.z + 33,
    0,
    0.85,
    secLayout
  );
  assert.ok(Number.isFinite(colRes.x) && Number.isFinite(colRes.z));
  const resetSec = resetSecondLabyrinthDungeon(
    { ...INITIAL_PLAYER_STATE, secondLabyrinthFloor: 14, highestSecondLabyrinthFloor: 14 },
    false
  );
  assert.equal(resetSec.updatedPlayer.secondLabyrinthFloor, 1);
  assert.equal(resetSec.updatedPlayer.highestSecondLabyrinthFloor, 14);

  // All 11 new monsters resolve unique drops & behavior configs
  const newMonsters = [
    'frost_wolf',
    'magma_golem',
    'sakura_kitsune',
    'crystal_wyrm',
    'snow_yeti',
    'skeleton_swordsman',
    'goblin_axeman',
    'orc_halberdier',
    'dark_mage_staff',
    'frost_knight_lance',
    'santa_boss',
  ] as const;
  for (const arch of newMonsters) {
    const drop = getMonsterDropForKill(arch, false, false, arch === 'santa_boss');
    assert.ok(drop.item.name.length > 0 && drop.quantity >= 1);
    assert.ok(getEnemyBehaviorPattern(arch).baseHp > 0);
  }
});

test('Christmas event Santa boss config, fixed 1.25x HP per defeat scaling, Dec 24 present lock/unlock, and real-time clock formatting', () => {
  assert.ok(CHRISTMAS_BOSS_CONFIG.name.includes('サンタクロース'));
  assert.ok(CHRISTMAS_BOSS_CONFIG.goldReward > 0);

  // Santa boss HP scales by fixed 1.25x for every 1 defeat (x1 -> x1.25 -> x1.5625 -> x1.953125 ...)
  assert.equal(getSantaBossHpMultiplier(0), 1);
  assert.equal(getSantaBossHpMultiplier(1), 1.25);
  assert.equal(getSantaBossHpMultiplier(2), Math.pow(1.25, 2));
  assert.equal(getSantaBossHpMultiplier(3), Math.pow(1.25, 3));
  assert.equal(getSantaBossHpMultiplier(5), Math.pow(1.25, 5));
  const baseSantaHp = getSantaBossScaledHp(0, 1);
  assert.equal(getSantaBossScaledHp(1, 1), Math.round(baseSantaHp * 1.25));
  assert.equal(getSantaBossScaledHp(2, 1), Math.round(baseSantaHp * Math.pow(1.25, 2)));
  assert.equal(getSantaBossScaledHp(3, 1), Math.round(baseSantaHp * Math.pow(1.25, 3)));
  assert.equal(getSantaBossScaledHp(2, 1.5), Math.round(baseSantaHp * 1.5 * Math.pow(1.25, 2)));
  // Safe cap prevents Infinity
  assert.equal(Number.isFinite(getSantaBossScaledHp(999, 1)), true);

  // Dec 1: locked, contents not disclosed
  const dec1 = new Date(2026, 11, 1, 15, 30, 45);
  const statusLocked = getChristmasPresentStatus(dec1, null);
  assert.equal(statusLocked.isUnlockDay, false);
  assert.equal(statusLocked.canClaim, false);
  assert.ok(statusLocked.daysRemaining >= 22);
  assert.equal(statusLocked.headline.includes('12月24日'), true);
  assert.equal(statusLocked.detailMessage.includes('聖夜サンタの奇跡の星鈴'), false);

  const blockedClaim = claimChristmasPresent(INITIAL_PLAYER_STATE, dec1, null);
  assert.equal(blockedClaim.success, false);
  assert.equal(blockedClaim.updatedPlayer.gold, INITIAL_PLAYER_STATE.gold);

  // Dec 24: unlocked and claimable once per year
  const dec24 = new Date(2026, 11, 24, 9, 0, 0);
  const statusOpen = getChristmasPresentStatus(dec24, null);
  assert.equal(statusOpen.isUnlockDay, true);
  assert.equal(statusOpen.canClaim, true);

  const claimed = claimChristmasPresent(INITIAL_PLAYER_STATE, dec24, null);
  assert.equal(claimed.success, true);
  assert.equal(claimed.claimedYear, 2026);
  assert.ok(claimed.updatedPlayer.gold > INITIAL_PLAYER_STATE.gold);
  assert.equal(claimed.grantedItem?.rarity, 'レジェンド');

  // Second claim in same year rejected
  const duplicateClaim = claimChristmasPresent(claimed.updatedPlayer, dec24, 2026);
  assert.equal(duplicateClaim.success, false);

  // Real-time clock includes date, weekday, and HH:MM:SS
  const formatted = formatRealTimeClock(dec1);
  assert.equal(formatted.dateText, '2026/12/01 (火)');
  assert.equal(formatted.timeText, '15:30:45');
  assert.equal(formatted.fullText, '2026/12/01 (火) 15:30:45');
});

test('Plans 01-10: Just-Dodge Counter, Equip Lock/Diff/Best-Gear, Batch Enhance/Craft, Co-op Link, Landmarks, Daily Missions, Fishing Streak', async () => {
  const {
    JUST_DODGE_SKILL_DAMAGE_MULT,
    evaluateJustDodgeCounter,
    isEquipmentLocked,
    toggleEquipmentLock,
    computeEquipmentDiffAgainstEquipped,
    equipBestGearToPlayer,
    attemptBatchGearEnhance,
    getMaxCraftableCount,
    craftRecipeBatch,
    getMaterialSourceGuide,
    calculateCoopLinkBonus,
    WORLD_LANDMARKS,
    checkLandmarkDiscovery,
    getLandmarkDiscoverySummary,
    getDailyMissionsForDate,
    recordDailyMissionProgress,
    claimDailyMissionReward,
    dismantleEquipment,
    dismantleAllLowRarityEquipment,
    resolveFishingCatch,
  } = await import('./rules');

  // Plan 01: Just-Dodge Counter boosts active skills by 1.5x inside window, not expired
  assert.equal(
    evaluateJustDodgeCounter(5000, 1000).skillDamageMultiplier,
    JUST_DODGE_SKILL_DAMAGE_MULT
  );
  assert.equal(evaluateJustDodgeCounter(5000, 1000).active, true);
  assert.equal(evaluateJustDodgeCounter(5000, 6000).active, false);
  assert.equal(evaluateJustDodgeCounter(0, 1000).active, false);

  // Plan 05: Equipment Lock protects against dismantle & auto-sell, plus Diff & Auto Best Gear
  const lowSword = createEquipmentItem('weapon', 'D', '鉄の剣');
  const godSword = createEquipmentItem('weapon', 'レジェンド', '創世の神剣');
  const godArmor = createEquipmentItem('armor', 'SSS', '星辰の聖鎧');
  const lockedPlayer = toggleEquipmentLock(
    { ...INITIAL_PLAYER_STATE, equipmentBag: [lowSword, godSword, godArmor] },
    lowSword.id
  ).updatedPlayer;
  assert.equal(isEquipmentLocked(lockedPlayer, lowSword.id), true);
  const lockedDismantle = dismantleEquipment(lockedPlayer, lowSword);
  assert.equal(lockedDismantle.shardsGained, 0);
  assert.equal(lockedDismantle.updatedPlayer.equipmentBag?.some((i) => i.id === lowSword.id), true);
  const bulkRes = dismantleAllLowRarityEquipment(lockedPlayer, 4);
  assert.equal(bulkRes.dismantledCount, 0);
  assert.equal(bulkRes.updatedPlayer.equipmentBag?.some((i) => i.id === lowSword.id), true);

  const diff = computeEquipmentDiffAgainstEquipped(lockedPlayer, godSword);
  assert.ok(diff.atkDiff > 0 && diff.powerDiff > 0);
  const bestRes = equipBestGearToPlayer(lockedPlayer);
  assert.ok(bestRes.equippedCount > 0);
  assert.equal(bestRes.updatedPlayer.weaponRarity, 'レジェンド');
  assert.equal(bestRes.updatedPlayer.armorItem?.rarity, 'SSS');

  // Plan 06: Batch Enhance & Batch Craft + Material Source Guide
  const richPlayer = { ...INITIAL_PLAYER_STATE, gold: 500000, stones: 200 };
  const batchEnh = attemptBatchGearEnhance(richPlayer, 'weapon', 5, () => 0);
  assert.equal(batchEnh.endLv, 5);
  assert.equal(batchEnh.successes, 5);
  assert.equal(batchEnh.updatedPlayer.weaponLv, 5);

  const craftableRecipe = RECIPES[0];
  const craftMats = { [craftableRecipe.requiredMaterial]: craftableRecipe.requiredCount * 6 };
  assert.equal(getMaxCraftableCount(INITIAL_PLAYER_STATE, craftMats, craftableRecipe), 6);
  const batchCraft = craftRecipeBatch(INITIAL_PLAYER_STATE, craftMats, craftableRecipe, 5);
  assert.equal(batchCraft.craftedCount, 5);
  assert.equal(
    batchCraft.updatedMaterials[craftableRecipe.requiredMaterial],
    craftableRecipe.requiredCount
  );
  assert.ok(getMaterialSourceGuide(craftableRecipe.requiredMaterial));

  // Plan 08: Online Co-op Link Bonus caps at 3 peers
  assert.equal(calculateCoopLinkBonus(0).expBonusPercent, 0);
  assert.equal(calculateCoopLinkBonus(2).expBonusPercent, 20);
  assert.equal(calculateCoopLinkBonus(2).atkBonusPercent, 10);
  assert.equal(calculateCoopLinkBonus(5).linkedPeers, 3);
  assert.equal(calculateCoopLinkBonus(5).expBonusPercent, 30);

  // Plan 09: World Landmark Discovery awards first-visit bonus only once
  const firstLm = WORLD_LANDMARKS[0];
  const disc1 = checkLandmarkDiscovery(INITIAL_PLAYER_STATE, firstLm.x, firstLm.z);
  assert.equal(disc1.discovered?.id, firstLm.id);
  assert.ok(disc1.updatedPlayer.gold >= INITIAL_PLAYER_STATE.gold + firstLm.goldReward);
  const disc2 = checkLandmarkDiscovery(disc1.updatedPlayer, firstLm.x, firstLm.z);
  assert.equal(disc2.discovered, null);
  assert.ok(getLandmarkDiscoverySummary(disc1.updatedPlayer).discoveredCount >= 1);

  // Plan 10: Daily Missions progress, claim, all-clear streak, and Fishing Streak rare-fish bonus
  const testDate = new Date(2026, 11, 2, 12, 0, 0);
  const dateKey = '2026-12-02';
  const dailyMissions = getDailyMissionsForDate(dateKey);
  assert.equal(dailyMissions.length, 3);
  let pDaily = { ...INITIAL_PLAYER_STATE };
  pDaily = recordDailyMissionProgress(pDaily, 'kill', 20, testDate);
  pDaily = recordDailyMissionProgress(pDaily, 'gather_or_fish', 20, testDate);
  pDaily = recordDailyMissionProgress(pDaily, 'boss_or_dungeon', 5, testDate);
  for (const m of dailyMissions) {
    const claimRes = claimDailyMissionReward(pDaily, m.id, testDate);
    assert.equal(claimRes.success, true);
    pDaily = claimRes.updatedPlayer;
  }
  assert.equal(pDaily.dailyMissionState?.allClearBonusClaimed, true);
  assert.equal(pDaily.dailyMissionState?.streakDays, 1);

  const fishStreakRes = resolveFishingCatch(INITIAL_PLAYER_STATE, true, 0.5, 4);
  assert.equal(fishStreakRes.nextStreak, 5);
  assert.equal(fishStreakRes.streakBonusPercent, 16);
  assert.equal(fishStreakRes.updatedPlayer.fishingStreak, 5);
});

test('Infinite Boss Rush weekly ranking rewards grant Starlight Crystals, exclusive titles, mid-week tier upgrades, and weekly reset', async () => {
  const {
    getIsoWeekKey,
    getPreviousIsoWeekKey,
    getWeeklyResetInfo,
    isTitleUnlocked,
    evaluateWeeklyBossRushRewardStatus,
    claimWeeklyBossRushReward,
    computeTotalAtk,
  } = await import('./rules');

  // ISO week boundary check: Sun Dec 6, 2026 -> W49, Mon Dec 7, 2026 -> W50
  const sunW49 = new Date(2026, 11, 6, 23, 30, 0);
  const monW50 = new Date(2026, 11, 7, 0, 15, 0);
  assert.equal(getIsoWeekKey(sunW49), '2026-W49');
  assert.equal(getIsoWeekKey(monW50), '2026-W50');
  assert.equal(getPreviousIsoWeekKey(monW50), '2026-W49');
  assert.equal(getWeeklyResetInfo(sunW49).weekKey, '2026-W49');

  // Exclusive weekly titles are locked by default while starter title is unlocked
  assert.equal(isTitleUnlocked(INITIAL_PLAYER_STATE, '新米冒険者'), true);
  assert.equal(isTitleUnlocked(INITIAL_PLAYER_STATE, '星辰挑みし先駆者'), false);
  assert.equal(isTitleUnlocked(INITIAL_PLAYER_STATE, '深淵踏破の英傑'), false);
  assert.equal(isTitleUnlocked(INITIAL_PLAYER_STATE, '無限覇王・星辰の頂'), false);

  const mkRec = (id: string, playerName: string, clearedFloor: number, clearTimeMs: number, date: Date) => ({
    id,
    playerName,
    playerJob: '星剣士',
    playerLevel: 50,
    weaponLabel: '星剣 +10',
    clearedFloor,
    clearTimeMs,
    difficulty: 'normal' as const,
    recordedAt: date.toISOString(),
  });

  // Player ranks 4th in W49 online weekly leaderboard -> eligible for TOP10 reward (3 Starlight Crystals + title)
  const w49Date = new Date(2026, 11, 3, 15, 0, 0);
  const w49BoardRank4 = [
    mkRec('r1', 'Alpha', 40, 60000, w49Date),
    mkRec('r2', 'Beta', 35, 65000, w49Date),
    mkRec('r3', 'Gamma', 30, 70000, w49Date),
    mkRec('r4', INITIAL_PLAYER_STATE.name, 20, 80000, w49Date),
  ];

  const eval4 = evaluateWeeklyBossRushRewardStatus(INITIAL_PLAYER_STATE, {
    weeklyOnlineRecords: w49BoardRank4,
    now: w49Date,
  });
  assert.equal(eval4.currentWeek.rank, 4);
  assert.equal(eval4.currentWeek.canClaim, true);
  assert.equal(eval4.currentWeek.pendingCrystals, 3);
  assert.equal(eval4.currentWeek.pendingTitle, '星辰挑みし先駆者');

  const claim4 = claimWeeklyBossRushReward(
    INITIAL_PLAYER_STATE,
    { '星辰の魔晶石': 2 },
    eval4.currentWeek,
    true,
    w49Date
  );
  assert.equal(claim4.success, true);
  assert.equal(claim4.crystalsGained, 3);
  assert.equal(claim4.updatedMaterials['星辰の魔晶石'], 5);
  assert.equal(isTitleUnlocked(claim4.updatedPlayer, '星辰挑みし先駆者'), true);
  assert.equal(claim4.updatedPlayer.activeTitle, '星辰挑みし先駆者');
  assert.ok(computeTotalAtk(claim4.updatedPlayer) > computeTotalAtk(INITIAL_PLAYER_STATE));

  // Re-evaluating at same rank 4 in same week blocks duplicate claim
  const eval4Again = evaluateWeeklyBossRushRewardStatus(claim4.updatedPlayer, {
    weeklyOnlineRecords: w49BoardRank4,
    now: w49Date,
  });
  assert.equal(eval4Again.currentWeek.canClaim, false);

  // Climbing to Rank 1 in the same week allows claiming the upgrade difference (15 - 3 = 12 crystals) & 1st title
  const w49BoardRank1 = [
    ...w49BoardRank4,
    mkRec('r5', INITIAL_PLAYER_STATE.name, 55, 50000, w49Date),
  ];
  const eval1 = evaluateWeeklyBossRushRewardStatus(claim4.updatedPlayer, {
    weeklyOnlineRecords: w49BoardRank1,
    now: w49Date,
  });
  assert.equal(eval1.currentWeek.rank, 1);
  assert.equal(eval1.currentWeek.canClaim, true);
  assert.equal(eval1.currentWeek.isUpgradeClaim, true);
  assert.equal(eval1.currentWeek.pendingCrystals, 12);
  assert.equal(eval1.currentWeek.pendingStones, 11);
  assert.equal(eval1.currentWeek.pendingGold, 12000);
  assert.equal(eval1.currentWeek.pendingTitle, '無限覇王・星辰の頂');

  const claim1 = claimWeeklyBossRushReward(
    claim4.updatedPlayer,
    claim4.updatedMaterials,
    eval1.currentWeek,
    true,
    w49Date
  );
  assert.equal(claim1.success, true);
  assert.equal(claim1.updatedMaterials['星辰の魔晶石'], 17);
  assert.equal(isTitleUnlocked(claim1.updatedPlayer, '無限覇王・星辰の頂'), true);

  // Next week (W50): unclaimed previous-week reward (if player hadn't claimed W49) is detectable,
  // and a new W50 run grants fresh W50 weekly rewards!
  const evalPrevUnclaimed = evaluateWeeklyBossRushRewardStatus(INITIAL_PLAYER_STATE, {
    previousWeekOnlineRecords: w49BoardRank1,
    now: monW50,
  });
  assert.equal(evalPrevUnclaimed.previousWeek.weekKey, '2026-W49');
  assert.equal(evalPrevUnclaimed.previousWeek.rank, 1);
  assert.equal(evalPrevUnclaimed.previousWeek.canClaim, true);
  assert.equal(evalPrevUnclaimed.previousWeek.pendingCrystals, 15);

  const w50Board = [mkRec('r6', INITIAL_PLAYER_STATE.name, 30, 60000, monW50)];
  const evalW50 = evaluateWeeklyBossRushRewardStatus(claim1.updatedPlayer, {
    weeklyOnlineRecords: w50Board,
    now: monW50,
  });
  assert.equal(evalW50.currentWeek.weekKey, '2026-W50');
  assert.equal(evalW50.currentWeek.canClaim, true);
  assert.equal(evalW50.currentWeek.pendingCrystals, 15);
});

test('January limited event (1 month only: Jan 1 - Jan 31) and Namahage boss restriction', () => {
  assert.ok(NAMAHAGE_BOSS_CONFIG.name.includes('なまはげ'));
  assert.ok(NAMAHAGE_BOSS_CONFIG.goldReward > 0);
  assert.ok(NAMAHAGE_BOSS_CONFIG.starlightCrystalReward > 0);

  const behavior = getEnemyBehaviorPattern('namahage_boss');
  assert.ok(behavior.baseHp >= 5000);
  assert.equal(behavior.policy, 'world_boss');
  assert.ok(behavior.partBreak?.hornBreakLabel.includes('鬼面'));

  const drop = getMonsterDropForKill('namahage_boss', false, false, true, 0.9);
  assert.equal(drop.item.name, 'なまはげの鬼面');
  assert.equal(drop.quantity, 3);
  assert.equal(drop.bonusMaterial?.name, '古龍の紅蓮聖核');

  // Strictly playable ONLY during January (Jan 1 00:00:00 - Jan 31 23:59:59)
  const dec31Late = new Date(2026, 11, 31, 23, 59, 59);
  const jan1Start = new Date(2027, 0, 1, 0, 0, 0);
  const jan15Mid = new Date(2027, 0, 15, 12, 0, 0);
  const jan31End = new Date(2027, 0, 31, 23, 59, 59);
  const feb1Start = new Date(2027, 1, 1, 0, 0, 0);
  const dec6Now = new Date(2026, 11, 6, 18, 0, 0);

  assert.equal(isJanuaryEventPlayable(dec31Late), false);
  assert.equal(isJanuaryEventPlayable(dec6Now), false);
  assert.equal(isJanuaryEventPlayable(jan1Start), true);
  assert.equal(isJanuaryEventPlayable(jan15Mid), true);
  assert.equal(isJanuaryEventPlayable(jan31End), true);
  assert.equal(isJanuaryEventPlayable(feb1Start), false);

  // Outside January (Dec 6 and Feb 1): strictly locked, countdown points to next Jan 1
  const dec6Status = getJanuaryEventStatus(dec6Now, null);
  assert.equal(dec6Status.isActive, false);
  assert.equal(dec6Status.canPlay, false);
  assert.equal(dec6Status.canClaimGift, false);
  assert.ok(dec6Status.daysRemaining >= 25);
  assert.equal(dec6Status.nextStartLabel, '2027年1月1日 00:00');

  const feb1Status = getJanuaryEventStatus(feb1Start, null);
  assert.equal(feb1Status.isActive, false);
  assert.equal(feb1Status.canPlay, false);
  assert.equal(feb1Status.canClaimGift, false);
  assert.ok(feb1Status.daysRemaining >= 330);
  assert.equal(feb1Status.nextStartLabel, '2028年1月1日 00:00');

  // Gift claim is strictly blocked outside January
  const initialMats: Record<string, number> = { 星辰の魔晶石: 2 };
  const blockedDec = claimJanuaryEventGift(INITIAL_PLAYER_STATE, initialMats, dec6Now, null);
  assert.equal(blockedDec.success, false);
  assert.equal(blockedDec.updatedPlayer.gold, INITIAL_PLAYER_STATE.gold);
  assert.equal(blockedDec.updatedMaterials['星辰の魔晶石'], 2);

  const blockedFeb = claimJanuaryEventGift(INITIAL_PLAYER_STATE, initialMats, feb1Start, null);
  assert.equal(blockedFeb.success, false);

  // Inside January (Jan 1 & Jan 31): open and playable for the 1-month window
  const jan1Status = getJanuaryEventStatus(jan1Start, null);
  assert.equal(jan1Status.isActive, true);
  assert.equal(jan1Status.canPlay, true);
  assert.equal(jan1Status.canClaimGift, true);
  assert.equal(jan1Status.daysRemaining, 31);

  const jan31Status = getJanuaryEventStatus(jan31End, null);
  assert.equal(jan31Status.isActive, true);
  assert.equal(jan31Status.canPlay, true);
  assert.equal(jan31Status.daysRemaining, 0);

  // Gift claim succeeds once per year during January and rejects duplicate claim in same year
  const claimed = claimJanuaryEventGift(INITIAL_PLAYER_STATE, initialMats, jan15Mid, null);
  assert.equal(claimed.success, true);
  assert.equal(claimed.claimedYear, 2027);
  assert.equal(claimed.updatedPlayer.gold, INITIAL_PLAYER_STATE.gold + 7500);
  assert.equal(claimed.updatedMaterials['星辰の魔晶石'], 5);
  assert.equal(claimed.grantedItem?.baseName, '来訪神の福招き鬼面');
  assert.equal(claimed.grantedItem?.rarity, 'レジェンド');

  const duplicate = claimJanuaryEventGift(claimed.updatedPlayer, claimed.updatedMaterials, jan31End, 2027);
  assert.equal(duplicate.success, false);
});

test('Astral Constellation skill tree unlocks nodes, validates prereqs, boosts stats/speed/skill CD, unlocks keystone title, and respecs cleanly', async () => {
  const {
    CONSTELLATION_NODES,
    VILLAGE_NPCS,
    SKILLS,
    getEarnedConstellationPoints,
    getAvailableConstellationPoints,
    computeConstellationBonuses,
    upgradeConstellationNode,
    respecConstellation,
    computeTotalAtk,
    computeTotalCrit,
    getPlayerSpeedMultiplier,
    getEffectiveSkillStats,
    isTitleUnlocked,
  } = await import('./rules');

  assert.equal(CONSTELLATION_NODES.length, 19);
  assert.ok(VILLAGE_NPCS.some((n) => n.id === 'npc_astronomer' && n.type === 'astral'));

  // Retroactive points from player level
  const lv30Player = { ...INITIAL_PLAYER_STATE, level: 30, gold: 20000 };
  assert.equal(getEarnedConstellationPoints(lv30Player), 15);
  assert.equal(getAvailableConstellationPoints(lv30Player), 15);

  const baseAtk = computeTotalAtk(lv30Player);
  const baseCrit = computeTotalCrit(lv30Player);
  const baseSpeed = getPlayerSpeedMultiplier(lv30Player);
  const baseSkillCd = getEffectiveSkillStats(lv30Player, SKILLS[1]).cooldownSec;

  // Cannot unlock crimson_might before origin_star
  const blockedPrereq = upgradeConstellationNode(lv30Player, 'crimson_might');
  assert.equal(blockedPrereq.success, false);

  // Unlock origin -> crimson_might -> crimson_precision -> crimson_boss_slayer -> crimson_keystone
  let p = upgradeConstellationNode(lv30Player, 'origin_star').updatedPlayer;
  p = upgradeConstellationNode(p, 'crimson_might').updatedPlayer;
  p = upgradeConstellationNode(p, 'crimson_precision').updatedPlayer;
  p = upgradeConstellationNode(p, 'crimson_boss_slayer').updatedPlayer;
  const keystoneRes = upgradeConstellationNode(p, 'crimson_keystone');
  assert.equal(keystoneRes.success, true);
  assert.equal(keystoneRes.titleUnlocked, '星盤を統べる者');
  p = keystoneRes.updatedPlayer;
  assert.equal(isTitleUnlocked(p, '星盤を統べる者'), true);

  // Also test Azure haste & Golden stride
  p = upgradeConstellationNode(p, 'azure_vitality').updatedPlayer;
  p = upgradeConstellationNode(p, 'azure_haste').updatedPlayer;
  p = upgradeConstellationNode(p, 'golden_stride').updatedPlayer;

  const bonuses = computeConstellationBonuses(p);
  assert.equal(bonuses.hasAstralEchoKeystone, true);
  assert.ok(bonuses.atkPct >= 19);
  assert.ok(computeTotalAtk(p) > baseAtk);
  assert.ok(computeTotalCrit(p) > baseCrit);
  assert.ok(getPlayerSpeedMultiplier(p) > baseSpeed);
  assert.ok(getEffectiveSkillStats(p, SKILLS[1]).cooldownSec < baseSkillCd);

  // Full respec returns all spent points and deducts Gold
  const respecRes = respecConstellation(p);
  assert.equal(respecRes.success, true);
  assert.equal(respecRes.costGold, 1000);
  assert.equal(getAvailableConstellationPoints(respecRes.updatedPlayer), 15);
  assert.equal(computeConstellationBonuses(respecRes.updatedPlayer).totalRanks, 0);
});

test('Ancient Map Treasure Hunt buys/synthesizes maps, tracks 3D compass distance, excavates rewards + bonus Astral points + titles', async () => {
  const {
    getTreasureHuntState,
    buyCommonTreasureMap,
    synthesizeTreasureMap,
    startTreasureHunt,
    computeTreasureCompass,
    excavateActiveTreasure,
    addTreasureMap,
    isTitleUnlocked,
  } = await import('./rules');

  let p = { ...INITIAL_PLAYER_STATE, gold: 20000 };
  assert.equal(getTreasureHuntState(p).maps.common, 1);

  // Buy 2 more common maps -> 3 common -> synthesize 1 rare
  p = buyCommonTreasureMap(p).updatedPlayer;
  p = buyCommonTreasureMap(p).updatedPlayer;
  assert.equal(getTreasureHuntState(p).maps.common, 3);
  const synthRes = synthesizeTreasureMap(p, 'common');
  assert.equal(synthRes.success, true);
  assert.equal(synthRes.targetRarity, 'rare');
  p = synthRes.updatedPlayer;
  assert.equal(getTreasureHuntState(p).maps.common, 0);
  assert.equal(getTreasureHuntState(p).maps.rare, 1);

  // Start mythic hunt, verify compass proximity & dig trigger, then excavate
  p = addTreasureMap(p, 'mythic', 1);
  const startRes = startTreasureHunt(p, 'mythic', () => 0.25);
  assert.equal(startRes.success, true);
  assert.ok(startRes.hunt);
  p = startRes.updatedPlayer;

  const farCompass = computeTreasureCompass(0, 0, 0, startRes.hunt);
  assert.ok(farCompass && farCompass.distanceMeters > 10 && !farCompass.canDig);

  const nearCompass = computeTreasureCompass(startRes.hunt!.x + 2, startRes.hunt!.z - 1, 0, startRes.hunt);
  assert.ok(nearCompass && nearCompass.canDig && nearCompass.isVisibleIn3D && nearCompass.heatLevel === 'buried');

  const mats: Record<string, number> = { 星辰の魔晶石: 1 };
  const digRes = excavateActiveTreasure(p, mats, () => 0.1);
  assert.equal(digRes.success, true);
  assert.equal(digRes.bonusAstralPoint, 1);
  assert.ok(digRes.crystalsGained >= 6);
  assert.equal(digRes.updatedMaterials['星辰の魔晶石'], 1 + digRes.crystalsGained);
  assert.equal(digRes.titleUnlocked, '星辰秘宝の開拓者');
  assert.equal(isTitleUnlocked(digRes.updatedPlayer, '星辰秘宝の開拓者'), true);
  assert.equal(getTreasureHuntState(digRes.updatedPlayer).activeHunt, null);
  assert.equal(getTreasureHuntState(digRes.updatedPlayer).mythicExcavated, 1);
});

test('3D overworld terrain keeps all villages, NPCs, roads, lava pools, and Torii gate level while keeping outer biomes unburied by horizon mountains', async () => {
  const {
    getOverworldTerrainHeight,
    VILLAGE_NPCS,
    SNOW_VILLAGE_CENTER,
    CHRISTMAS_TREE_POS,
    SNOW_VILLAGE_TREE_POS,
    RAID_BOSS_CONFIG,
  } = await import('./rules');

  const flatCheckpoints: Array<[string, number, number]> = [
    ['Central Spawn', 0, 0],
    ['Sanctuary Landmark', 0, -24],
    ['North Stone Road Tip', 0, -42],
    ['Starlight Pond', -9.5, -5.5],
    ['Christmas Tree Plaza', CHRISTMAS_TREE_POS.x, CHRISTMAS_TREE_POS.z],
    ['Sanctuary Village Center', -44, 34],
    ['Village Road Midpoint', -22, 17],
    ['Astral Observatory', -24.5, 16.5],
    ['Abyssal Ruin Gate', 55, -55],
    ['Infinite Arena Center', 0, -135],
    ['Raid Altar Center', RAID_BOSS_CONFIG.arenaCenter.x, RAID_BOSS_CONFIG.arenaCenter.z],
    ['Snow Village Center', SNOW_VILLAGE_CENTER.x, SNOW_VILLAGE_CENTER.z],
    ['Snow Village Lodge NW', SNOW_VILLAGE_CENTER.x - 13, SNOW_VILLAGE_CENTER.z - 10],
    ['Snow Village Archway', SNOW_VILLAGE_CENTER.x - 16, SNOW_VILLAGE_CENTER.z - 16],
    ['Snow Village Christmas Tree', SNOW_VILLAGE_TREE_POS.x, SNOW_VILLAGE_TREE_POS.z],
    ['Volcanic Lava Pool 1', -145, 135],
    ['Volcanic Lava Pool 2', -175, 118],
    ['Volcanic Lava Pool 3', -118, 158],
    ['Sakura Torii Gate', 112, 0],
    ['Sakura Torii Pillar N', 112, -3.4],
    ['Sakura Torii Pillar S', 112, 3.4],
  ];

  for (const [label, x, z] of flatCheckpoints) {
    const y = getOverworldTerrainHeight(x, z);
    assert.ok(Math.abs(y) < 0.001, `${label} (${x}, ${z}) should be flat at 0m, got ${y}`);
  }

  // Every village/plaza NPC stands on flat ground without being buried
  for (const npc of VILLAGE_NPCS) {
    const y = getOverworldTerrainHeight(npc.x, npc.z);
    assert.ok(Math.abs(y) < 0.001, `NPC ${npc.id} (${npc.x}, ${npc.z}) should be level at 0m, got ${y}`);
  }

  // Outer playable biomes (Frost Tundra, Volcanic Caldera, Sakura Forest) are NOT buried under horizon mountains
  const biomePlayablePoints: Array<[string, number, number]> = [
    ['Frost Tundra N', 150, 95],
    ['Frost Tundra SE', 195, 185],
    ['Volcanic Caldera W', -195, 135],
    ['Volcanic Caldera S', -145, 185],
    ['Sakura Forest Center', 155, 0],
    ['Sakura Forest East', 210, 0],
  ];
  for (const [label, x, z] of biomePlayablePoints) {
    const y = getOverworldTerrainHeight(x, z);
    assert.ok(y >= -1.0 && y < 6.0, `${label} (${x}, ${z}) should be walkable hills, got ${y}m`);
  }

  // Horizon mountain ring rises dramatically outside the playable +/-275m perimeter
  assert.ok(getOverworldTerrainHeight(360, 0) > 15, 'East horizon ridge should rise above 15m');
  assert.ok(getOverworldTerrainHeight(-360, 0) > 15, 'West horizon ridge should rise above 15m');
  assert.ok(getOverworldTerrainHeight(0, 360) > 15, 'South horizon ridge should rise above 15m');
  assert.ok(getOverworldTerrainHeight(0, -360) > 15, 'North horizon ridge should rise above 15m');
});

test('weekly day-of-week modifiers apply Sat/Sun gold x1.5, Mon/Wed/Fri Boss Rush HP x1.5, Tue/Thu Labyrinth ATK x1.25', async () => {
  const { getWeeklyDayModifiers, applyWeeklyGoldBonus } = await import('./rules');

  // 2026-12-06 = Sunday, 07 = Monday, 08 = Tuesday, 09 = Wednesday, 10 = Thursday, 11 = Friday, 12 = Saturday
  const sun = getWeeklyDayModifiers(new Date(2026, 11, 6, 12, 0, 0));
  const mon = getWeeklyDayModifiers(new Date(2026, 11, 7, 12, 0, 0));
  const tue = getWeeklyDayModifiers(new Date(2026, 11, 8, 12, 0, 0));
  const wed = getWeeklyDayModifiers(new Date(2026, 11, 9, 12, 0, 0));
  const thu = getWeeklyDayModifiers(new Date(2026, 11, 10, 12, 0, 0));
  const fri = getWeeklyDayModifiers(new Date(2026, 11, 11, 12, 0, 0));
  const sat = getWeeklyDayModifiers(new Date(2026, 11, 12, 12, 0, 0));

  for (const d of [sat, sun]) {
    assert.equal(d.isWeekendGoldBoost, true);
    assert.equal(d.goldMultiplier, 1.5);
    assert.equal(d.infiniteBossRushHpMult, 1.0);
    assert.equal(d.labyrinthMonsterAtkMult, 1.0);
  }
  assert.equal(applyWeeklyGoldBonus(1000, new Date(2026, 11, 6, 12, 0, 0)).totalGold, 1500);
  assert.equal(applyWeeklyGoldBonus(1000, new Date(2026, 11, 7, 12, 0, 0)).totalGold, 1000);

  for (const d of [mon, wed, fri]) {
    assert.equal(d.isInfiniteBossHpBoost, true);
    assert.equal(d.infiniteBossRushHpMult, 1.5);
    assert.equal(d.goldMultiplier, 1.0);
    assert.equal(d.labyrinthMonsterAtkMult, 1.0);
  }

  for (const d of [tue, thu]) {
    assert.equal(d.isLabyrinthAtkBoost, true);
    assert.equal(d.labyrinthMonsterAtkMult, 1.25);
    assert.equal(d.goldMultiplier, 1.0);
    assert.equal(d.infiniteBossRushHpMult, 1.0);
  }
});

test('expanded weapon/armor catalogs, 4-part armor slots, legacy save migration, and distinct subterranean Labyrinth 2 layouts work cleanly', async () => {
  const {
    ALL_EQUIPMENT_SLOTS,
    normalizePlayerEquipmentState,
    generateSecondLabyrinthFloorLayout,
    getSecondLabyrinthFloorConfig,
    isLabyrinthPathReachable,
  } = await import('./rules');
  const weaponsData = (await import('./data/weapons.json')).default;
  const armorsData = (await import('./data/armors.json')).default;

  assert.ok(weaponsData.baseNames.length >= 16, 'Weapon catalog should have >= 16 varieties');
  assert.ok(armorsData.headNames.length >= 10, 'Head catalog should have >= 10 varieties');
  assert.ok(armorsData.chestNames.length >= 10, 'Chest catalog should have >= 10 varieties');
  assert.ok(armorsData.legsNames.length >= 10, 'Legs catalog should have >= 10 varieties');
  assert.ok(armorsData.bootsNames.length >= 10, 'Boots catalog should have >= 10 varieties');
  assert.equal(ALL_EQUIPMENT_SLOTS.length, 6);

  const legacyArmor = createEquipmentItem('chest', 'SS', '古代の聖鎧');
  const migrated = normalizePlayerEquipmentState({
    ...INITIAL_PLAYER_STATE,
    headItem: undefined,
    chestItem: undefined,
    legsItem: undefined,
    bootsItem: undefined,
    armorItem: legacyArmor,
  });
  assert.equal(migrated.chestItem?.baseName, '古代の聖鎧');
  assert.equal(migrated.armorItem?.baseName, '古代の聖鎧');
  assert.ok(migrated.headItem && migrated.headItem.slot === 'head');
  assert.ok(migrated.legsItem && migrated.legsItem.slot === 'legs');
  assert.ok(migrated.bootsItem && migrated.bootsItem.slot === 'boots');

  const lab1F1 = generateLabyrinthFloorLayout(1, 777);
  const lab2F1 = generateSecondLabyrinthFloorLayout(1, 777);
  assert.ok(getSecondLabyrinthFloorConfig(1).floorTitle.includes('地下ダンジョン'));
  assert.notDeepEqual(lab1F1.innerWalls, lab2F1.innerWalls);
  for (let fl = 1; fl <= 10; fl++) {
    const lay = generateSecondLabyrinthFloorLayout(fl, 777);
    assert.equal(
      isLabyrinthPathReachable(lay.spawnLocalX, lay.spawnLocalZ, lay.stairLocalX, lay.rampStartZ + 2.2, lay.innerWalls),
      true,
      `Second Labyrinth B${fl}F should guarantee reachable path to stairs`
    );
  }
});

test('initial currency (1000G / 20 stones), unified Santa rewards (3000G / 100 coins), randomized gear stats, and rank-based extraBonus rules', async () => {
  const {
    createInitialPlayerState,
    rollEquipmentExtraBonus,
    CHRISTMAS_BOSS_CONFIG,
    EQUIPMENT_EXTRA_BONUS_MIN,
    EQUIPMENT_EXTRA_BONUS_MAX,
    RARE_STARTER_EXTRA_BONUS_CHANCE,
  } = await import('./rules');

  // 1. Initial currency & unified Santa Boss rewards
  assert.equal(INITIAL_PLAYER_STATE.gold, 1000);
  assert.equal(INITIAL_PLAYER_STATE.stones, 20);
  assert.equal(CHRISTMAS_BOSS_CONFIG.goldReward, 3000);
  assert.equal(CHRISTMAS_BOSS_CONFIG.casinoCoinReward, 100);

  // 2. Randomized initial values for weapons & armor across different RNG outputs
  const lowWeapon = createEquipmentItem('weapon', 'E', 'テストの剣', 'テスト', undefined, {
    rng: () => 0.0,
    isStarterGear: false,
  });
  const highWeapon = createEquipmentItem('weapon', 'E', 'テストの剣', 'テスト', undefined, {
    rng: () => 0.99,
    isStarterGear: false,
  });
  assert.ok((lowWeapon.baseAtk ?? 0) > 0, 'E-rank weapon should have positive randomized baseAtk');
  assert.ok(
    (highWeapon.baseAtk ?? 0) > (lowWeapon.baseAtk ?? 0),
    `Weapon initial ATK should randomize with rng (low=${lowWeapon.baseAtk}, high=${highWeapon.baseAtk})`
  );

  const lowArmor = createEquipmentItem('chest', 'C', 'テストの鎧', 'テスト', undefined, {
    rng: () => 0.0,
  });
  const highArmor = createEquipmentItem('chest', 'C', 'テストの鎧', 'テスト', undefined, {
    rng: () => 0.99,
  });
  assert.ok(
    (highArmor.baseHp ?? 0) > (lowArmor.baseHp ?? 0),
    `Armor initial HP should randomize with rng (low=${lowArmor.baseHp}, high=${highArmor.baseHp})`
  );

  // 3. E & D rank non-starter gear have NO extraBonus (all 0)
  for (const r of ['E', 'D'] as const) {
    const item = createEquipmentItem('weapon', r, undefined, 'ドロップ', undefined, {
      rng: () => 0.01,
      isStarterGear: false,
    });
    assert.deepEqual(item.extraBonus, { atk: 0, crit: 0, hp: 0, mp: 0 });
  }

  // 4. C rank and above always receive extraBonus between 1 and 100 for ATK, Crit, HP, MP
  for (const rInfo of EQUIPMENT_RARITIES.filter((r) => r.rankIndex >= 2)) {
    const lowExtra = rollEquipmentExtraBonus(rInfo.id, { isStarterGear: false, rng: () => 0.0 });
    const highExtra = rollEquipmentExtraBonus(rInfo.id, { isStarterGear: false, rng: () => 0.9999 });
    for (const val of [lowExtra.atk, lowExtra.crit, lowExtra.hp, lowExtra.mp]) {
      assert.ok(val >= EQUIPMENT_EXTRA_BONUS_MIN && val <= EQUIPMENT_EXTRA_BONUS_MAX);
    }
    for (const val of [highExtra.atk, highExtra.crit, highExtra.hp, highExtra.mp]) {
      assert.ok(val >= EQUIPMENT_EXTRA_BONUS_MIN && val <= EQUIPMENT_EXTRA_BONUS_MAX);
    }
    assert.ok(highExtra.atk >= lowExtra.atk);
  }

  // 5. Starter gear very rarely receives starter extraBonus (< RARE_STARTER_EXTRA_BONUS_CHANCE)
  const normalStarter = createEquipmentItem('weapon', 'E', '初期剣', '初期装備', undefined, {
    rng: () => 0.5,
    isStarterGear: true,
  });
  assert.deepEqual(normalStarter.extraBonus, { atk: 0, crit: 0, hp: 0, mp: 0 });

  const rareStarter = createEquipmentItem('weapon', 'E', '初期剣', '初期装備', undefined, {
    rng: () => RARE_STARTER_EXTRA_BONUS_CHANCE * 0.2,
    isStarterGear: true,
  });
  assert.equal(rareStarter.extraBonus?.isRareStarterBonus, true);
  assert.ok(
    (rareStarter.extraBonus?.atk ?? 0) >= 1 &&
      (rareStarter.extraBonus?.crit ?? 0) >= 1 &&
      (rareStarter.extraBonus?.hp ?? 0) >= 1 &&
      (rareStarter.extraBonus?.mp ?? 0) >= 1
  );

  // 6. createInitialPlayerState creates valid 6-slot randomized starter gear with 1000G & 20 stones
  const freshPlayer = createInitialPlayerState(() => 0.42);
  assert.equal(freshPlayer.gold, 1000);
  assert.equal(freshPlayer.stones, 20);
  assert.ok(freshPlayer.weaponItem && freshPlayer.weaponItem.slot === 'weapon');
  assert.ok(freshPlayer.headItem && freshPlayer.headItem.slot === 'head');
  assert.ok(freshPlayer.chestItem && freshPlayer.chestItem.slot === 'chest');
  assert.ok(freshPlayer.legsItem && freshPlayer.legsItem.slot === 'legs');
  assert.ok(freshPlayer.bootsItem && freshPlayer.bootsItem.slot === 'boots');
  assert.ok(freshPlayer.accessoryItem && freshPlayer.accessoryItem.slot === 'accessory');
});







