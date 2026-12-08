import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MONSTER_CATALOG,
  ITEM_CATALOG,
  createInitialJournalState,
  recordMonsterEncounter,
  recordMonsterKill,
  recordBossPartBreak,
  recordItemCollection,
  recordPastRun,
  computeJournalCompletion,
  resolveMonsterArchetypeFromName,
  resolveItemIdByName,
  getMonsterCombatIntel,
} from './journal.ts';

test('initial journal seeds starting satchel items and keeps monsters undiscovered', () => {
  const journal = createInitialJournalState('2026/01/01 12:00');
  assert.equal(journal.startedAt, '2026/01/01 12:00');
  assert.equal(journal.monsters.goblin.encountered, false);
  assert.equal(journal.monsters.boss.encountered, false);
  assert.equal(journal.items.herb_life.discovered, true);
  assert.equal(journal.items.herb_life.totalCollected, 5);
  assert.equal(journal.items.fish_ancient_coelacanth.discovered, false);
  assert.equal(journal.pastRuns.length, 0);
});

test('recording monster encounter marks first discovery once and increments encounter count', () => {
  let journal = createInitialJournalState('2026/01/01 12:00');
  const first = recordMonsterEncounter(journal, 'goblin', '2026/01/01 12:05');
  assert.equal(first.isFirstDiscovery, true);
  assert.equal(first.state.monsters.goblin.encountered, true);
  assert.equal(first.state.monsters.goblin.firstSeenAt, '2026/01/01 12:05');
  assert.equal(first.state.monsters.goblin.encounterCount, 1);

  const second = recordMonsterEncounter(first.state, 'goblin', '2026/01/01 12:08');
  assert.equal(second.isFirstDiscovery, false);
  assert.equal(second.state.monsters.goblin.firstSeenAt, '2026/01/01 12:05');
  assert.equal(second.state.monsters.goblin.encounterCount, 2);
});

test('recording monster kill and boss part break updates lifetime stats and refine stones', () => {
  let journal = createInitialJournalState('2026/01/01 12:00');
  const initialStones = journal.items.refine_stone.totalCollected;

  journal = recordBossPartBreak(journal, '黄金の双角', 1000, 2, '2026/01/01 12:10');
  journal = recordMonsterKill(journal, 'boss', 5750, 5, '2026/01/01 12:12');

  assert.equal(journal.monsters.boss.encountered, true);
  assert.equal(journal.monsters.boss.defeatedCount, 1);
  assert.equal(journal.monsters.boss.partsBrokenCount, 1);
  assert.equal(journal.lifetime.totalKills, 1);
  assert.equal(journal.lifetime.totalBossesSlain, 1);
  assert.equal(journal.lifetime.totalPartBreaks, 1);
  assert.equal(journal.lifetime.totalGoldEarned, 6750);
  assert.equal(journal.items.refine_stone.totalCollected, initialStones + 7);
});

test('recording item collection by name or id unlocks catalog entry and tallies count', () => {
  const journal = createInitialJournalState('2026/01/01 12:00');
  const res = recordItemCollection(journal, '古代の覇王シーラカンス', 1, '2026/01/01 12:15');
  assert.equal(res.isFirstDiscovery, true);
  assert.equal(res.itemName, '古代の覇王シーラカンス');
  assert.equal(res.state.items.fish_ancient_coelacanth.discovered, true);
  assert.equal(res.state.items.fish_ancient_coelacanth.totalCollected, 1);

  assert.equal(resolveItemIdByName('精錬魔石パック'), 'refine_stone');
  assert.equal(resolveMonsterArchetypeFromName('【ワールドボス】獄炎竜イグニス'), 'boss');
  assert.equal(resolveMonsterArchetypeFromName('アイアン・ゴーレム (重装突撃)'), 'golem');
});

test('recording past runs archives newest first and updates career bests', () => {
  let journal = createInitialJournalState('2026/01/01 12:00');
  journal = recordPastRun(
    journal,
    {
      outcome: 'victory',
      kills: 14,
      bossesSlain: 1,
      maxDps: 890,
      maxCombo: 12,
      goldEarned: 11200,
      gathers: 4,
      weaponLv: 6,
      activeTitle: '竜殺しの英雄',
    },
    '2026/01/01 12:30'
  );

  assert.equal(journal.pastRuns.length, 1);
  assert.equal(journal.pastRuns[0].outcome, 'victory');
  assert.equal(journal.lifetime.bestDps, 890);
  assert.equal(journal.lifetime.bestCombo, 12);
  assert.equal(journal.lifetime.maxWeaponLv, 6);

  const summary = computeJournalCompletion(journal, 3, 12);
  assert.equal(summary.monstersTotal, MONSTER_CATALOG.length);
  assert.equal(summary.itemsTotal, ITEM_CATALOG.length);
  assert.equal(summary.achievementsUnlocked, 3);
  assert.ok(summary.overallPercent > 0 && summary.overallPercent <= 100);
});

test('bestiary catalog covers dungeon guardians, infinite bosses, and raid boss with resolution', () => {
  const archetypes = new Set(MONSTER_CATALOG.map((m) => m.archetype));
  assert.equal(archetypes.has('labyrinth_guardian'), true);
  assert.equal(archetypes.has('infinite_boss'), true);
  assert.equal(archetypes.has('raid_boss'), true);

  assert.equal(
    resolveMonsterArchetypeFromName('【レイドボス】星蝕の魔神龍アビス・バハムート'),
    'raid_boss'
  );
  assert.equal(
    resolveMonsterArchetypeFromName('【地下迷宮 B5F】深淵の番人'),
    'labyrinth_guardian'
  );
  assert.equal(
    resolveMonsterArchetypeFromName('[無限迷宮 第3層] 境界覇者・アストラルロード'),
    'infinite_boss'
  );

  let journal = createInitialJournalState('2026/01/01 12:00');
  journal = recordMonsterKill(journal, 'raid_boss', 18000, 12, '2026/01/01 13:00');
  assert.equal(journal.monsters.raid_boss.encountered, true);
  assert.equal(journal.monsters.raid_boss.defeatedCount, 1);
  assert.equal(journal.lifetime.totalBossesSlain, 1);

  assert.equal(archetypes.has('namahage_boss'), true);
  assert.equal(
    resolveMonsterArchetypeFromName('【1月限定ボス】荒ぶる来訪神・大鬼なまはげ'),
    'namahage_boss'
  );
  journal = recordMonsterKill(journal, 'namahage_boss', 16000, 10, '2026/01/02 10:00');
  assert.equal(journal.monsters.namahage_boss.defeatedCount, 1);
  assert.equal(journal.lifetime.totalBossesSlain, 2);
});

test('monster combat intel (weakness elements & part-break attack types) unlocks strictly after first defeat across all entries', () => {
  let journal = createInitialJournalState('2026/01/01 12:00');

  // Every monster in catalog defines valid weakness elements, effective attack types, and part break targets
  for (const m of MONSTER_CATALOG) {
    const lockedIntel = getMonsterCombatIntel(m.archetype, journal.monsters[m.archetype]);
    assert.equal(lockedIntel.isDiscovered, false);
    assert.equal(lockedIntel.isIntelUnlocked, false);
    assert.ok(lockedIntel.weaknessElements.length >= 1, `${m.archetype} should have weakness elements`);
    assert.ok(
      lockedIntel.effectiveAttackTypes.length >= 1,
      `${m.archetype} should have effective attack types`
    );
    assert.ok(
      lockedIntel.partBreakTargets.length >= 1,
      `${m.archetype} should have part break targets`
    );
  }

  // Encountering Ignis without defeating keeps weakness/part-break intel strictly locked
  journal = recordMonsterEncounter(journal, 'boss', '2026/01/01 12:10').state;
  const encounteredOnly = getMonsterCombatIntel('boss', journal.monsters.boss);
  assert.equal(encounteredOnly.isDiscovered, true);
  assert.equal(encounteredOnly.isIntelUnlocked, false);
  assert.equal(encounteredOnly.defeatedCount, 0);

  // Defeating Ignis unlocks weakness elements (ice/astral) and 2 dedicated breakable parts (horn/wings)
  journal = recordMonsterKill(journal, 'boss', 5000, 5, '2026/01/01 12:15');
  const defeatedIntel = getMonsterCombatIntel('boss', journal.monsters.boss);
  assert.equal(defeatedIntel.isDiscovered, true);
  assert.equal(defeatedIntel.isIntelUnlocked, true);
  assert.equal(defeatedIntel.defeatedCount, 1);
  assert.equal(defeatedIntel.hasDedicatedBreakableParts, true);
  assert.equal(defeatedIntel.weaknessElements.some((el) => el.id === 'ice'), true);
  assert.equal(defeatedIntel.partBreakTargets.length, 2);
  assert.equal(defeatedIntel.partBreakTargets[0].effectiveTypeMeta.id, 'impact');
});



