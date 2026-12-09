import {
  ALL_EQUIPMENT_SLOTS,
  DifficultyId,
  EquipmentItem,
  EquipmentRarityId,
  INITIAL_PLAYER_STATE,
  PlayerState,
  STARTER_SKILL_IDS,
  createInitialPlayerState,
  normalizeEquipmentSlot,
  normalizePlayerEquipmentState,
} from './rules';
import type { CloudSaveSlotSummary } from '../components/GameModals';

export const AUTOSAVE_KEY = 'aetheria_autosave_v2';
export const AUTOSAVE_BACKUP_KEY = 'aetheria_autosave_v2_bak';
export const SAVE_SLOTS_KEY = 'aetheria_local_save_slots_v2';
export const SAVE_SLOTS_BACKUP_KEY = 'aetheria_local_save_slots_v2_bak';
export const LEGACY_SAVE_SLOTS_KEY = 'aetheria_local_save_slots_v1';

export const DEFAULT_INITIAL_MATERIALS: Record<string, number> = {
  '生命の薬草': 5,
  '青銅の鉱脈': 4,
  '星辰の魔晶石': 2,
  'ドラゴンの霜降り肉': 3,
};

export interface AutosaveSnapshot {
  version: 2;
  savedAtMs: number;
  player: PlayerState;
  materials: Record<string, number>;
  difficulty: DifficultyId;
}

interface ChecksumEnvelope<T> {
  v: 2;
  savedAtMs: number;
  checksum: string;
  data: T;
}

const VALID_DIFFICULTIES: ReadonlySet<string> = new Set(['easy', 'normal', 'hard', 'nightmare']);
const VALID_RARITIES: ReadonlySet<string> = new Set([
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
]);

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function computePayloadChecksum(payloadJson: string): string {
  // Deterministic 32-bit FNV-1a checksum to detect truncated/corrupted writes on mobile/PC reloads
  let hash = 0x811c9dc5;
  for (let i = 0; i < payloadJson.length; i += 1) {
    hash ^= payloadJson.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function safeFiniteInt(value: unknown, fallback: number, min = 0, max = 999_999_999): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

function safeFiniteNum(value: unknown, fallback: number, min = 0, max = 999_999_999): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function sanitizeEquipmentItem(raw: unknown): EquipmentItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim().length > 0 ? obj.id : '';
  const baseName = typeof obj.baseName === 'string' && obj.baseName.trim().length > 0 ? obj.baseName : '';
  if (!id || !baseName) return null;
  const rarity: EquipmentRarityId = VALID_RARITIES.has(String(obj.rarity || ''))
    ? (String(obj.rarity) as EquipmentRarityId)
    : 'E';
  const slot = normalizeEquipmentSlot(typeof obj.slot === 'string' ? obj.slot : 'chest');
  if (!ALL_EQUIPMENT_SLOTS.includes(slot)) return null;

  return {
    id,
    slot,
    baseName: baseName.slice(0, 80),
    rarity,
    enhanceLv: safeFiniteInt(obj.enhanceLv, 0, 0, 999),
    baseAtk: obj.baseAtk !== undefined ? safeFiniteInt(obj.baseAtk, 0, 0, 9_999_999) : undefined,
    baseCrit: obj.baseCrit !== undefined ? safeFiniteNum(obj.baseCrit, 0, 0, 100) : undefined,
    baseHp: obj.baseHp !== undefined ? safeFiniteInt(obj.baseHp, 0, 0, 99_999_999) : undefined,
    baseMp: obj.baseMp !== undefined ? safeFiniteInt(obj.baseMp, 0, 0, 99_999_999) : undefined,
    atkBonus: safeFiniteInt(obj.atkBonus, 0, 0, 9_999_999),
    critBonus: safeFiniteNum(obj.critBonus, 0, 0, 100),
    maxHpBonus: safeFiniteInt(obj.maxHpBonus, 0, 0, 99_999_999),
    maxMpBonus: safeFiniteInt(obj.maxMpBonus, 0, 0, 99_999_999),
    sellValue: safeFiniteInt(obj.sellValue, 10, 0, 99_999_999),
    obtainedFrom:
      typeof obj.obtainedFrom === 'string' && obj.obtainedFrom.trim()
        ? obj.obtainedFrom.slice(0, 80)
        : '冒険の記録',
    enchants: Array.isArray(obj.enchants) ? obj.enchants.slice(0, 10) : [],
    extraBonus:
      obj.extraBonus && typeof obj.extraBonus === 'object'
        ? {
            atk: safeFiniteInt((obj.extraBonus as Record<string, unknown>).atk, 0, 0, 999_999),
            crit: safeFiniteNum((obj.extraBonus as Record<string, unknown>).crit, 0, 0, 100),
            hp: safeFiniteInt((obj.extraBonus as Record<string, unknown>).hp, 0, 0, 9_999_999),
            mp: safeFiniteInt((obj.extraBonus as Record<string, unknown>).mp, 0, 0, 9_999_999),
            isRareStarterBonus: Boolean(
              (obj.extraBonus as Record<string, unknown>).isRareStarterBonus
            ),
          }
        : undefined,
  };
}

function sanitizeNumberRecord(raw: unknown, maxKeys = 120): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= maxKeys) break;
    if (!k || k.length > 80) continue;
    const num = Number(v);
    if (Number.isFinite(num) && num >= 0) {
      out[k] = Math.min(999_999_999, Math.floor(num));
      count += 1;
    }
  }
  return out;
}

function sanitizeStringArray(raw: unknown, maxItems = 500): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (out.length >= maxItems) break;
    if (typeof item === 'string' && item.trim().length > 0) {
      const cleaned = item.trim().slice(0, 120);
      if (!seen.has(cleaned)) {
        seen.add(cleaned);
        out.push(cleaned);
      }
    }
  }
  return out;
}

export function sanitizeMaterials(raw: unknown): Record<string, number> {
  const parsed = sanitizeNumberRecord(raw, 200);
  if (Object.keys(parsed).length === 0) {
    return { ...DEFAULT_INITIAL_MATERIALS };
  }
  return parsed;
}

export function sanitizeDifficulty(raw: unknown): DifficultyId {
  if (typeof raw === 'string' && VALID_DIFFICULTIES.has(raw)) {
    return raw as DifficultyId;
  }
  return 'normal';
}

export function sanitizePlayerState(raw: unknown): PlayerState {
  const base = createInitialPlayerState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }
  const src = raw as Record<string, unknown>;
  const maxHp = safeFiniteInt(src.maxHp, base.maxHp, 100, 99_999_999);
  const maxMp = safeFiniteInt(src.maxMp, base.maxMp, 50, 99_999_999);
  const hp = safeFiniteInt(src.hp, maxHp, 1, maxHp);
  const mp = safeFiniteInt(src.mp, maxMp, 0, maxMp);

  const sanitizedBag = Array.isArray(src.equipmentBag)
    ? src.equipmentBag
        .map((entry) => sanitizeEquipmentItem(entry))
        .filter((entry): entry is EquipmentItem => entry !== null)
        .slice(0, 180)
    : [];

  const mergedCombatItems: Record<string, number> = {
    ...(INITIAL_PLAYER_STATE.combatItems || {}),
    ...sanitizeNumberRecord(src.combatItems, 60),
  };

  const rawRoyalPass =
    src.royalPass && typeof src.royalPass === 'object'
      ? (src.royalPass as Record<string, unknown>)
      : null;
  const sanitizedRoyalPass = rawRoyalPass
    ? {
        seasonId:
          typeof rawRoyalPass.seasonId === 'string' && rawRoyalPass.seasonId
            ? rawRoyalPass.seasonId.slice(0, 40)
            : 'season_1',
        xp: safeFiniteInt(rawRoyalPass.xp, 0, 0, 99_999_999),
        unlockedRoyal: Boolean(rawRoyalPass.unlockedRoyal),
        unlockedAt: typeof rawRoyalPass.unlockedAt === 'string' ? rawRoyalPass.unlockedAt : null,
        claimedFreeTiers: Array.isArray(rawRoyalPass.claimedFreeTiers)
          ? rawRoyalPass.claimedFreeTiers
              .map((n) => safeFiniteInt(n, -1, 1, 100))
              .filter((n) => n >= 1)
          : [],
        claimedRoyalTiers: Array.isArray(rawRoyalPass.claimedRoyalTiers)
          ? rawRoyalPass.claimedRoyalTiers
              .map((n) => safeFiniteInt(n, -1, 1, 100))
              .filter((n) => n >= 1)
          : [],
      }
    : null;

  const rawWeekly =
    src.weeklyMissions && typeof src.weeklyMissions === 'object'
      ? (src.weeklyMissions as Record<string, unknown>)
      : null;
  const sanitizedWeekly = rawWeekly
    ? {
        weekKey:
          typeof rawWeekly.weekKey === 'string' && rawWeekly.weekKey
            ? rawWeekly.weekKey.slice(0, 40)
            : '',
        progress: sanitizeNumberRecord(rawWeekly.progress, 60),
        claimedIds: sanitizeStringArray(rawWeekly.claimedIds, 60),
      }
    : null;

  const rawVip =
    src.vipPass && typeof src.vipPass === 'object'
      ? (src.vipPass as Record<string, unknown>)
      : null;
  const sanitizedVip = rawVip
    ? {
        active: Boolean(rawVip.active),
        subscriptionId:
          typeof rawVip.subscriptionId === 'string' ? rawVip.subscriptionId.slice(0, 120) : null,
        activatedAt:
          typeof rawVip.activatedAt === 'string' ? rawVip.activatedAt : new Date().toISOString(),
        planName:
          typeof rawVip.planName === 'string' && rawVip.planName
            ? rawVip.planName.slice(0, 80)
            : 'エセリアVIP',
        goldBonusPct: safeFiniteInt(rawVip.goldBonusPct, 20, 0, 300),
        expBonusPct: safeFiniteInt(rawVip.expBonusPct, 20, 0, 300),
      }
    : null;

  const rawLinkedGoogle =
    src.linkedGoogleAccount && typeof src.linkedGoogleAccount === 'object'
      ? (src.linkedGoogleAccount as Record<string, unknown>)
      : null;
  const sanitizedLinkedGoogle =
    rawLinkedGoogle &&
    typeof rawLinkedGoogle.uid === 'string' &&
    rawLinkedGoogle.uid.trim().length > 0
      ? {
          uid: rawLinkedGoogle.uid.trim().slice(0, 128),
          email:
            typeof rawLinkedGoogle.email === 'string' && rawLinkedGoogle.email.trim().length > 0
              ? rawLinkedGoogle.email.trim().slice(0, 160)
              : null,
          displayName:
            typeof rawLinkedGoogle.displayName === 'string' &&
            rawLinkedGoogle.displayName.trim().length > 0
              ? rawLinkedGoogle.displayName.trim().slice(0, 80)
              : null,
          linkedAt:
            typeof rawLinkedGoogle.linkedAt === 'string'
              ? rawLinkedGoogle.linkedAt.slice(0, 40)
              : new Date().toISOString(),
          lastLoginAt:
            typeof rawLinkedGoogle.lastLoginAt === 'string'
              ? rawLinkedGoogle.lastLoginAt.slice(0, 40)
              : new Date().toISOString(),
          loginCount: safeFiniteInt(rawLinkedGoogle.loginCount, 1, 1, 999_999),
        }
      : null;

  const candidate: PlayerState = {
    ...base,
    ...(src as Partial<PlayerState>),
    name:
      typeof src.name === 'string' && src.name.trim().length > 0
        ? src.name.trim().slice(0, 32)
        : base.name,
    nameRegistered: Boolean(src.nameRegistered),
    linkedGoogleAccount: sanitizedLinkedGoogle,
    level: safeFiniteInt(src.level, base.level, 1, 9999),
    job:
      typeof src.job === 'string' && src.job.trim().length > 0
        ? src.job.trim().slice(0, 40)
        : base.job,
    hp,
    maxHp,
    mp,
    maxMp,
    baseAtk: safeFiniteInt(src.baseAtk, base.baseAtk, 1, 9_999_999),
    crit: safeFiniteNum(src.crit, base.crit, 0, 100),
    gold: safeFiniteInt(src.gold, base.gold, 0, 999_999_999),
    exp: safeFiniteInt(src.exp, base.exp, 0, 999_999_999),
    weaponName:
      typeof src.weaponName === 'string' && src.weaponName.trim().length > 0
        ? src.weaponName.trim().slice(0, 80)
        : base.weaponName,
    weaponLv: safeFiniteInt(src.weaponLv, base.weaponLv, 0, 999),
    weaponRarity: VALID_RARITIES.has(String(src.weaponRarity || ''))
      ? (String(src.weaponRarity) as EquipmentRarityId)
      : base.weaponRarity,
    weaponItem: sanitizeEquipmentItem(src.weaponItem) || base.weaponItem,
    headItem: sanitizeEquipmentItem(src.headItem) || base.headItem,
    chestItem: sanitizeEquipmentItem(src.chestItem) || sanitizeEquipmentItem(src.armorItem) || base.chestItem,
    legsItem: sanitizeEquipmentItem(src.legsItem) || base.legsItem,
    bootsItem: sanitizeEquipmentItem(src.bootsItem) || base.bootsItem,
    armorItem: sanitizeEquipmentItem(src.armorItem) || sanitizeEquipmentItem(src.chestItem) || base.armorItem,
    accessoryItem: sanitizeEquipmentItem(src.accessoryItem) || base.accessoryItem,
    equipmentBag: sanitizedBag,
    stones: safeFiniteInt(src.stones, base.stones, 0, 99_999_999),
    equipShards: safeFiniteInt(src.equipShards, base.equipShards || 0, 0, 99_999_999),
    combatItems: mergedCombatItems,
    infiniteFloor: safeFiniteInt(src.infiniteFloor, 1, 1, 99_999),
    highestInfiniteFloor: safeFiniteInt(src.highestInfiniteFloor, 0, 0, 99_999),
    labyrinthFloor: safeFiniteInt(src.labyrinthFloor, 1, 1, 999),
    highestLabyrinthFloor: safeFiniteInt(src.highestLabyrinthFloor, 0, 0, 999),
    labyrinthClearedCount: safeFiniteInt(src.labyrinthClearedCount, 0, 0, 999_999),
    secondLabyrinthFloor: safeFiniteInt(src.secondLabyrinthFloor, 1, 1, 999),
    highestSecondLabyrinthFloor: safeFiniteInt(src.highestSecondLabyrinthFloor, 0, 0, 999),
    secondLabyrinthClearedCount: safeFiniteInt(src.secondLabyrinthClearedCount, 0, 0, 999_999),
    fulfillmentPts: safeFiniteInt(src.fulfillmentPts, base.fulfillmentPts || 0, 0, 99_999_999),
    guildMedals: safeFiniteInt(src.guildMedals, base.guildMedals || 0, 0, 99_999_999),
    casinoCoins: safeFiniteInt(src.casinoCoins, base.casinoCoins || 0, 0, 999_999_999),
    casinoTotalSpentCoins: safeFiniteInt(src.casinoTotalSpentCoins, 0, 0, 999_999_999),
    casinoTotalWonCoins: safeFiniteInt(src.casinoTotalWonCoins, 0, 0, 999_999_999),
    claimedOrderIds: sanitizeStringArray(src.claimedOrderIds, 500),
    refundedCashoutIds: sanitizeStringArray(src.refundedCashoutIds, 500),
    claimedCompensationIds: sanitizeStringArray(src.claimedCompensationIds, 500),
    loginBonusState:
      src.loginBonusState && typeof src.loginBonusState === 'object'
        ? {
            lastDailyDateKey:
              typeof (src.loginBonusState as Record<string, unknown>).lastDailyDateKey === 'string'
                ? String((src.loginBonusState as Record<string, unknown>).lastDailyDateKey).slice(0, 20)
                : null,
            dailyStreak: safeFiniteInt(
              (src.loginBonusState as Record<string, unknown>).dailyStreak,
              0,
              0,
              99_999
            ),
            totalLoginDays: safeFiniteInt(
              (src.loginBonusState as Record<string, unknown>).totalLoginDays,
              0,
              0,
              99_999
            ),
            lastDailyRouletteSlotId:
              typeof (src.loginBonusState as Record<string, unknown>).lastDailyRouletteSlotId ===
              'string'
                ? String(
                    (src.loginBonusState as Record<string, unknown>).lastDailyRouletteSlotId
                  ).slice(0, 60)
                : null,
            beginnerDaysDelivered: safeFiniteInt(
              (src.loginBonusState as Record<string, unknown>).beginnerDaysDelivered,
              0,
              0,
              7
            ),
            lastBeginnerDateKey:
              typeof (src.loginBonusState as Record<string, unknown>).lastBeginnerDateKey ===
              'string'
                ? String((src.loginBonusState as Record<string, unknown>).lastBeginnerDateKey).slice(
                    0,
                    20
                  )
                : null,
            beginnerCompleted: Boolean(
              (src.loginBonusState as Record<string, unknown>).beginnerCompleted
            ),
          }
        : null,
    presentBoxItems: Array.isArray(src.presentBoxItems)
      ? src.presentBoxItems
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .slice(0, 120)
          .map((item) => {
            const rawCat = String(item.category || 'system');
            const category = (
              rawCat === 'daily_login' ||
              rawCat === 'beginner_login' ||
              rawCat === 'compensation_all' ||
              rawCat === 'compensation_individual'
                ? rawCat
                : 'system'
            ) as
              | 'daily_login'
              | 'beginner_login'
              | 'compensation_all'
              | 'compensation_individual'
              | 'system';
            const rw =
              item.rewards && typeof item.rewards === 'object'
                ? (item.rewards as Record<string, unknown>)
                : {};
            return {
              id: String(item.id || '').slice(0, 80),
              category,
              title: String(item.title || 'プレゼント').slice(0, 100),
              message: String(item.message || '').slice(0, 320),
              sender: String(item.sender || '運営事務局').slice(0, 60),
              rewards: {
                gold: safeFiniteInt(rw.gold, 0, 0, 99_999_999) || undefined,
                stones: safeFiniteInt(rw.stones, 0, 0, 9_999_999) || undefined,
                equipShards: safeFiniteInt(rw.equipShards, 0, 0, 9_999_999) || undefined,
                casinoCoins: safeFiniteInt(rw.casinoCoins, 0, 0, 99_999_999) || undefined,
                guildMedals: safeFiniteInt(rw.guildMedals, 0, 0, 9_999_999) || undefined,
                combatItems:
                  rw.combatItems && typeof rw.combatItems === 'object'
                    ? sanitizeNumberRecord(rw.combatItems, 20)
                    : undefined,
                titleUnlock:
                  typeof rw.titleUnlock === 'string' && rw.titleUnlock.trim()
                    ? rw.titleUnlock.trim().slice(0, 60)
                    : undefined,
              },
              createdAt:
                typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
              expiresAt: typeof item.expiresAt === 'string' ? item.expiresAt : null,
              claimedAt: typeof item.claimedAt === 'string' ? item.claimedAt : null,
              compensationId:
                typeof item.compensationId === 'string' ? item.compensationId.slice(0, 64) : undefined,
            };
          })
          .filter((item) => item.id.length > 0)
      : [],
    lockedEquipmentIds: sanitizeStringArray(src.lockedEquipmentIds, 300),
    unlockedSkillIds: Array.from(
      new Set([...STARTER_SKILL_IDS, ...sanitizeStringArray(src.unlockedSkillIds, 120)])
    ),
    skillBooks: sanitizeNumberRecord(src.skillBooks, 120),
    discoveredLandmarkIds: sanitizeStringArray(src.discoveredLandmarkIds, 100),
    unlockedTitles: sanitizeStringArray(src.unlockedTitles, 120),
    defeatedCalamityBossIds: sanitizeNumberRecord(src.defeatedCalamityBossIds, 100),
    royalPass: sanitizedRoyalPass,
    weeklyMissions: sanitizedWeekly,
    vipPass: sanitizedVip,
    activeTitle:
      typeof src.activeTitle === 'string' && src.activeTitle.trim().length > 0
        ? src.activeTitle.trim().slice(0, 60)
        : base.activeTitle,
  };

  return normalizePlayerEquipmentState(candidate);
}

function writeCheckedEnvelope<T>(
  primaryKey: string,
  backupKey: string,
  data: T,
  savedAtMs: number,
  storage: Storage
): boolean {
  const dataJson = JSON.stringify(data);
  const envelope: ChecksumEnvelope<T> = {
    v: 2,
    savedAtMs,
    checksum: computePayloadChecksum(dataJson),
    data,
  };
  const serialized = JSON.stringify(envelope);
  // Write backup first, then primary, so a reload interrupting the write never corrupts both copies
  try {
    storage.setItem(backupKey, serialized);
  } catch {
    // Backup quota failure is non-fatal if primary succeeds
  }
  storage.setItem(primaryKey, serialized);
  return true;
}

function readCheckedEnvelope<T>(
  primaryKey: string,
  backupKey: string,
  storage: Storage
): { data: T; savedAtMs: number; recoveredFromBackup: boolean } | null {
  const tryParse = (raw: string | null): { data: T; savedAtMs: number } | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<ChecksumEnvelope<T>>;
      if (parsed && parsed.v === 2 && parsed.data !== undefined && typeof parsed.checksum === 'string') {
        const expected = computePayloadChecksum(JSON.stringify(parsed.data));
        if (expected !== parsed.checksum) {
          return null;
        }
        return {
          data: parsed.data,
          savedAtMs: safeFiniteInt(parsed.savedAtMs, Date.now(), 0, 9_999_999_999_999),
        };
      }
      return null;
    } catch {
      return null;
    }
  };

  const primary = tryParse(storage.getItem(primaryKey));
  if (primary) {
    return { ...primary, recoveredFromBackup: false };
  }
  const backup = tryParse(storage.getItem(backupKey));
  if (backup) {
    // Self-heal primary key from verified backup
    try {
      const backupRaw = storage.getItem(backupKey);
      if (backupRaw) storage.setItem(primaryKey, backupRaw);
    } catch {
      // Ignore self-heal write failure
    }
    return { ...backup, recoveredFromBackup: true };
  }
  return null;
}

export function saveAutosaveSnapshot(
  snapshot: Omit<AutosaveSnapshot, 'version' | 'savedAtMs'> & { savedAtMs?: number },
  storageOverride?: Storage
): boolean {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return false;
  const savedAtMs = snapshot.savedAtMs ?? Date.now();
  const payload: AutosaveSnapshot = {
    version: 2,
    savedAtMs,
    player: sanitizePlayerState(snapshot.player),
    materials: sanitizeMaterials(snapshot.materials),
    difficulty: sanitizeDifficulty(snapshot.difficulty),
  };

  try {
    return writeCheckedEnvelope(AUTOSAVE_KEY, AUTOSAVE_BACKUP_KEY, payload, savedAtMs, storage);
  } catch {
    // Mobile Safari/WebView low-quota fallback: compact equipment bag & drop backup
    try {
      const compactPayload: AutosaveSnapshot = {
        ...payload,
        player: {
          ...payload.player,
          equipmentBag: (payload.player.equipmentBag || []).slice(0, 50),
        },
      };
      const dataJson = JSON.stringify(compactPayload);
      const envelope: ChecksumEnvelope<AutosaveSnapshot> = {
        v: 2,
        savedAtMs,
        checksum: computePayloadChecksum(dataJson),
        data: compactPayload,
      };
      storage.removeItem(AUTOSAVE_BACKUP_KEY);
      storage.setItem(AUTOSAVE_KEY, JSON.stringify(envelope));
      return true;
    } catch {
      return false;
    }
  }
}

export function loadAutosaveSnapshot(storageOverride?: Storage): AutosaveSnapshot | null {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return null;
  const loaded = readCheckedEnvelope<AutosaveSnapshot>(AUTOSAVE_KEY, AUTOSAVE_BACKUP_KEY, storage);
  if (!loaded || !loaded.data || typeof loaded.data !== 'object') return null;
  return {
    version: 2,
    savedAtMs: loaded.savedAtMs,
    player: sanitizePlayerState(loaded.data.player),
    materials: sanitizeMaterials(loaded.data.materials),
    difficulty: sanitizeDifficulty(loaded.data.difficulty),
  };
}

export function clearAutosaveSnapshot(storageOverride?: Storage): void {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return;
  try {
    storage.removeItem(AUTOSAVE_KEY);
    storage.removeItem(AUTOSAVE_BACKUP_KEY);
  } catch {
    // Ignore storage clear errors
  }
}

function sanitizeSingleSaveSlot(raw: unknown): CloudSaveSlotSummary | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const slotIndex = safeFiniteInt(obj.slotIndex, 0, 1, 20);
  if (slotIndex < 1) return null;

  let sanitizedStateJson: Record<string, unknown> | undefined = undefined;
  if (obj.stateJson && typeof obj.stateJson === 'object' && !Array.isArray(obj.stateJson)) {
    const sj = obj.stateJson as Record<string, unknown>;
    sanitizedStateJson = {
      ...sj,
      player: sj.player ? sanitizePlayerState(sj.player) : undefined,
      materials: sj.materials ? sanitizeMaterials(sj.materials) : undefined,
      difficulty: sanitizeDifficulty(sj.difficulty),
      savedAtMs: safeFiniteInt(sj.savedAtMs, 0, 0, 9_999_999_999_999),
    };
  }

  return {
    slotIndex,
    slotName:
      typeof obj.slotName === 'string' && obj.slotName.trim()
        ? obj.slotName.trim().slice(0, 80)
        : `スロット ${slotIndex}`,
    gold: safeFiniteInt(obj.gold, 0, 0, 999_999_999),
    stones: safeFiniteInt(obj.stones, 0, 0, 99_999_999),
    weaponLv: safeFiniteInt(obj.weaponLv, 1, 0, 999),
    weaponRarity: VALID_RARITIES.has(String(obj.weaponRarity || ''))
      ? String(obj.weaponRarity)
      : 'E',
    infiniteFloor: safeFiniteInt(obj.infiniteFloor, 1, 1, 99_999),
    labyrinthFloor: safeFiniteInt(obj.labyrinthFloor, 1, 1, 999),
    fulfillmentPts: safeFiniteInt(obj.fulfillmentPts, 0, 0, 99_999_999),
    updatedAt:
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? obj.updatedAt
        : new Date().toLocaleString('ja-JP'),
    stateJson: sanitizedStateJson,
  };
}

export function sanitizeSaveSlots(raw: unknown): CloudSaveSlotSummary[] {
  if (!Array.isArray(raw)) return [];
  const bySlot = new Map<number, CloudSaveSlotSummary>();
  for (const entry of raw) {
    const clean = sanitizeSingleSaveSlot(entry);
    if (clean) {
      bySlot.set(clean.slotIndex, clean);
    }
  }
  return Array.from(bySlot.values()).sort((a, b) => a.slotIndex - b.slotIndex);
}

export function saveLocalSaveSlots(
  slots: CloudSaveSlotSummary[],
  storageOverride?: Storage
): boolean {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return false;
  const sanitized = sanitizeSaveSlots(slots);
  const now = Date.now();
  try {
    writeCheckedEnvelope(SAVE_SLOTS_KEY, SAVE_SLOTS_BACKUP_KEY, sanitized, now, storage);
    try {
      storage.setItem(LEGACY_SAVE_SLOTS_KEY, JSON.stringify(sanitized));
    } catch {
      // Legacy mirror is optional if quota is tight
    }
    return true;
  } catch {
    // Low-quota fallback on mobile Safari: trim bag snapshots inside save slots
    try {
      const compactSlots = sanitized.map((slot) => {
        if (!slot.stateJson || typeof slot.stateJson !== 'object') return slot;
        const playerObj = slot.stateJson.player as PlayerState | undefined;
        if (!playerObj) return slot;
        return {
          ...slot,
          stateJson: {
            ...slot.stateJson,
            player: {
              ...playerObj,
              equipmentBag: (playerObj.equipmentBag || []).slice(0, 40),
            },
          },
        };
      });
      storage.removeItem(SAVE_SLOTS_BACKUP_KEY);
      storage.removeItem(LEGACY_SAVE_SLOTS_KEY);
      const dataJson = JSON.stringify(compactSlots);
      const envelope: ChecksumEnvelope<CloudSaveSlotSummary[]> = {
        v: 2,
        savedAtMs: now,
        checksum: computePayloadChecksum(dataJson),
        data: compactSlots,
      };
      storage.setItem(SAVE_SLOTS_KEY, JSON.stringify(envelope));
      return true;
    } catch {
      return false;
    }
  }
}

export function loadLocalSaveSlots(storageOverride?: Storage): CloudSaveSlotSummary[] {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return [];
  const checked = readCheckedEnvelope<CloudSaveSlotSummary[]>(
    SAVE_SLOTS_KEY,
    SAVE_SLOTS_BACKUP_KEY,
    storage
  );
  if (checked && Array.isArray(checked.data)) {
    return sanitizeSaveSlots(checked.data);
  }
  // Migrate seamlessly from legacy v1 key
  try {
    const legacyRaw = storage.getItem(LEGACY_SAVE_SLOTS_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      const migrated = sanitizeSaveSlots(parsed);
      if (migrated.length > 0) {
        saveLocalSaveSlots(migrated, storage);
      }
      return migrated;
    }
  } catch {
    return [];
  }
  return [];
}

export function clearLocalSaveSlots(storageOverride?: Storage): void {
  const storage = storageOverride || getDefaultStorage();
  if (!storage) return;
  try {
    storage.removeItem(SAVE_SLOTS_KEY);
    storage.removeItem(SAVE_SLOTS_BACKUP_KEY);
    storage.removeItem(LEGACY_SAVE_SLOTS_KEY);
  } catch {
    // Ignore storage clear errors
  }
}

function getSlotTimestampMs(slot: CloudSaveSlotSummary): number {
  const sj = slot.stateJson as Record<string, unknown> | undefined;
  if (sj && typeof sj.savedAtMs === 'number' && Number.isFinite(sj.savedAtMs) && sj.savedAtMs > 0) {
    return sj.savedAtMs;
  }
  const parsed = Date.parse(slot.updatedAt || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

export function mergeSaveSlots(
  localSlots: CloudSaveSlotSummary[],
  cloudSlots: CloudSaveSlotSummary[]
): CloudSaveSlotSummary[] {
  const merged = new Map<number, CloudSaveSlotSummary>();
  for (const local of sanitizeSaveSlots(localSlots)) {
    merged.set(local.slotIndex, local);
  }
  for (const cloud of sanitizeSaveSlots(cloudSlots)) {
    const existing = merged.get(cloud.slotIndex);
    if (!existing) {
      merged.set(cloud.slotIndex, cloud);
      continue;
    }
    const localTs = getSlotTimestampMs(existing);
    const cloudTs = getSlotTimestampMs(cloud);
    // Keep whichever is newer (or cloud if local has no timestamp)
    if (cloudTs >= localTs) {
      merged.set(cloud.slotIndex, cloud);
    }
  }
  return Array.from(merged.values()).sort((a, b) => a.slotIndex - b.slotIndex);
}
