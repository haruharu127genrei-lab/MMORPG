import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialPlayerState } from './rules';
import {
  AUTOSAVE_BACKUP_KEY,
  AUTOSAVE_KEY,
  LEGACY_SAVE_SLOTS_KEY,
  SAVE_SLOTS_KEY,
  clearAutosaveSnapshot,
  clearLocalSaveSlots,
  computePayloadChecksum,
  loadAutosaveSnapshot,
  loadLocalSaveSlots,
  mergeSaveSlots,
  saveAutosaveSnapshot,
  saveLocalSaveSlots,
  sanitizePlayerState,
} from './saveStorage';
import type { CloudSaveSlotSummary } from '../components/GameModals';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

test('Autosave round-trip persists player state and self-heals from backup on primary corruption', () => {
  const storage = createMemoryStorage();
  const basePlayer = {
    ...createInitialPlayerState(),
    level: 27,
    gold: 123456,
    stones: 88,
    casinoCoins: 4500,
    casinoTotalSpentCoins: 3200,
  };
  const materials = { '生命の薬草': 19, '星辰の魔晶石': 7 };

  const ok = saveAutosaveSnapshot(
    { player: basePlayer, materials, difficulty: 'hard' },
    storage
  );
  assert.equal(ok, true);
  assert.ok(storage.getItem(AUTOSAVE_KEY));
  assert.ok(storage.getItem(AUTOSAVE_BACKUP_KEY));

  // Normal read succeeds
  const loaded = loadAutosaveSnapshot(storage);
  assert.ok(loaded);
  assert.equal(loaded!.player.level, 27);
  assert.equal(loaded!.player.gold, 123456);
  assert.equal(loaded!.player.casinoTotalSpentCoins, 3200);
  assert.equal(loaded!.difficulty, 'hard');
  assert.equal(loaded!.materials['生命の薬草'], 19);

  // Corrupt primary key (simulating interrupted write during mobile Safari tab kill / reload)
  storage.setItem(AUTOSAVE_KEY, '{"v":2,"checksum":"deadbeef","data":{"player":{"gold":');

  // Loader must recover cleanly from backup mirror and repair primary key
  const recovered = loadAutosaveSnapshot(storage);
  assert.ok(recovered, 'should recover from backup when primary JSON is truncated');
  assert.equal(recovered!.player.level, 27);
  assert.equal(recovered!.player.gold, 123456);
  // Primary key should be self-healed now
  const healedRaw = storage.getItem(AUTOSAVE_KEY);
  assert.ok(healedRaw && healedRaw.includes('"gold":123456'));

  clearAutosaveSnapshot(storage);
  assert.equal(loadAutosaveSnapshot(storage), null);
});

test('Checksum mismatch detects silent tampering or partial overwrite and falls back to backup', () => {
  const storage = createMemoryStorage();
  const p = { ...createInitialPlayerState(), gold: 77777 };
  saveAutosaveSnapshot(
    { player: p, materials: { '生命の薬草': 5 }, difficulty: 'normal' },
    storage
  );

  const primaryRaw = JSON.parse(storage.getItem(AUTOSAVE_KEY)!);
  primaryRaw.data.player.gold = 999999; // Mutated without updating checksum
  storage.setItem(AUTOSAVE_KEY, JSON.stringify(primaryRaw));

  const recovered = loadAutosaveSnapshot(storage);
  assert.ok(recovered);
  assert.equal(recovered!.player.gold, 77777);
  assert.notEqual(computePayloadChecksum('a'), computePayloadChecksum('b'));
});

test('sanitizePlayerState repairs NaN, Infinity, negative HP, and missing nested fields safely', () => {
  const broken = {
    level: Number.NaN,
    hp: -50,
    maxHp: 0,
    mp: Number.POSITIVE_INFINITY,
    gold: -999,
    stones: 'not-a-number',
    weaponLv: -3,
    weaponRarity: 'INVALID_RARITY',
    equipped: null,
    equipmentBag: [null, { bad: true }],
  };
  const clean = sanitizePlayerState(broken);
  assert.ok(Number.isFinite(clean.level) && clean.level >= 1);
  assert.ok(clean.maxHp >= 1);
  assert.ok(clean.hp >= 1 && clean.hp <= clean.maxHp);
  assert.ok(Number.isFinite(clean.mp) && clean.mp >= 0);
  assert.equal(clean.gold, 0);
  assert.ok(Array.isArray(clean.equipmentBag));
});

test('Local save slots migrate seamlessly from legacy v1 key and mergeSaveSlots keeps newer timestamps', () => {
  const storage = createMemoryStorage();
  const legacySlots: CloudSaveSlotSummary[] = [
    {
      slotIndex: 1,
      slotName: '冒険記録1',
      gold: 5000,
      stones: 20,
      weaponLv: 5,
      weaponRarity: 'B',
      infiniteFloor: 4,
      labyrinthFloor: 3,
      fulfillmentPts: 100,
      updatedAt: '2026-12-01T10:00:00.000Z',
      stateJson: {
        savedAtMs: 1_700_000_000_000,
        player: { ...createInitialPlayerState(), gold: 5000 },
        materials: { '生命の薬草': 5 },
        difficulty: 'normal',
      },
    },
  ];
  storage.setItem(LEGACY_SAVE_SLOTS_KEY, JSON.stringify(legacySlots));

  const migrated = loadLocalSaveSlots(storage);
  assert.equal(migrated.length, 1);
  assert.equal(migrated[0].gold, 5000);
  assert.ok(storage.getItem(SAVE_SLOTS_KEY), 'v2 slot key should be populated after migration');

  // Newer local slot must win over older cloud slot, while newer cloud slot wins over older local slot
  const localSlots: CloudSaveSlotSummary[] = [
    {
      ...legacySlots[0],
      slotIndex: 1,
      gold: 99000,
      stateJson: { savedAtMs: 2_000_000_000_000 },
    },
    {
      ...legacySlots[0],
      slotIndex: 2,
      gold: 1000,
      stateJson: { savedAtMs: 1_500_000_000_000 },
    },
  ];
  const cloudSlots: CloudSaveSlotSummary[] = [
    {
      ...legacySlots[0],
      slotIndex: 1,
      gold: 4000,
      stateJson: { savedAtMs: 1_800_000_000_000 },
    },
    {
      ...legacySlots[0],
      slotIndex: 2,
      gold: 88000,
      stateJson: { savedAtMs: 1_900_000_000_000 },
    },
  ];

  const merged = mergeSaveSlots(localSlots, cloudSlots);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].gold, 99000, 'newer local slot 1 must not be overwritten by older cloud save');
  assert.equal(merged[1].gold, 88000, 'newer cloud slot 2 should update older local save');

  saveLocalSaveSlots(merged, storage);
  clearLocalSaveSlots(storage);
  assert.equal(loadLocalSaveSlots(storage).length, 0);
});
