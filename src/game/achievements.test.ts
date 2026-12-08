import test from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, checkNewAchievements } from './achievements.ts';
import type { GameStats } from './achievements.ts';
import { INITIAL_PLAYER_STATE } from './rules.ts';

const baseStats: GameStats = {
  kills: 0,
  bossesSlain: 0,
  gathers: 0,
  maxDps: 0,
  maxCombo: 0,
  goldEarned: 0,
};

test('no achievements unlocked initially with zero stats', () => {
  const unlocked = new Set<string>();
  const newlyUnlocked = checkNewAchievements(baseStats, INITIAL_PLAYER_STATE, unlocked);
  assert.equal(newlyUnlocked.length, 0);
});

test('100 kills unlocks veteran slayer achievement', () => {
  const stats = { ...baseStats, kills: 100 };
  const unlocked = new Set<string>(['first_blood', 'slayer_10']);
  const newlyUnlocked = checkNewAchievements(stats, INITIAL_PLAYER_STATE, unlocked);
  const found = newlyUnlocked.find((a) => a.id === 'slayer_100');
  assert.ok(found, 'slayer_100 should be unlocked');
  assert.equal(found?.title, '百戦錬磨の討伐者');
});

test('+10 weapon refine unlocks mythic blacksmith achievement', () => {
  const player = { ...INITIAL_PLAYER_STATE, weaponLv: 10 };
  const unlocked = new Set<string>(['enhance_5']);
  const newlyUnlocked = checkNewAchievements(baseStats, player, unlocked);
  const found = newlyUnlocked.find((a) => a.id === 'enhance_10');
  assert.ok(found, 'enhance_10 should be unlocked');
  assert.equal(found?.title, '神話の鍛冶王');
});

test('already unlocked achievements are never re-triggered (idempotency)', () => {
  const stats = { ...baseStats, kills: 120, bossesSlain: 1 };
  const player = { ...INITIAL_PLAYER_STATE, weaponLv: 10, gold: 35000 };
  const allIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const newlyUnlocked = checkNewAchievements(stats, player, allIds);
  assert.equal(newlyUnlocked.length, 0);
});
