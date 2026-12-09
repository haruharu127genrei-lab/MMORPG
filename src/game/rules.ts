import weaponsData from './data/weapons.json';
import armorsData from './data/armors.json';
import skillsData from './data/skills.json';
import monstersData from './data/monsters.json';
import bossBehaviorsData from './data/bossBehaviors.json';
import {
  computeConstellationBonuses,
  DEFAULT_CONSTELLATION_STATE,
  DEFAULT_TREASURE_HUNT_STATE,
  type ConstellationState,
  type TreasureHuntState,
} from './astral';
export * from './astral';
import {
  AUTHENTIC_CRAFTING_MATERIALS,
  EXPANDED_MONSTER_MAP,
  EXPANDED_MONSTER_SPECS,
  isExpandedMonsterArchetype,
  type ExpandedMonsterArchetype,
} from './expandedMonsters';
export * from './expandedMonsters';
import {
  NEW_SKILL_BOOK_SKILLS,
  SKILL_BOOK_BY_ID,
  STARTER_SKILL_IDS,
  getUnlockedSkillIds,
  isSkillUnlocked,
} from './skillBooks';
export * from './skillBooks';

export type EquipmentRarityId =
  | 'E'
  | 'D'
  | 'C'
  | 'B'
  | 'A'
  | 'S'
  | 'SS'
  | 'SSS'
  | 'SSSS'
  | 'SSSSS'
  | 'レジェンド';

export type EquipmentSlot = 'weapon' | 'head' | 'chest' | 'legs' | 'boots' | 'accessory';

export const ALL_EQUIPMENT_SLOTS: EquipmentSlot[] = [
  'weapon',
  'head',
  'chest',
  'legs',
  'boots',
  'accessory',
];

export const ARMOR_EQUIPMENT_SLOTS: EquipmentSlot[] = ['head', 'chest', 'legs', 'boots'];

export const EQUIPMENT_SLOT_META: Record<
  EquipmentSlot,
  { id: EquipmentSlot; label: string; shortLabel: string; icon: string; defaultName: string }
> = {
  weapon: { id: 'weapon', label: '武器', shortLabel: '武器', icon: '⚔️', defaultName: '聖騎士の輝剣' },
  head: { id: 'head', label: '頭装備', shortLabel: '頭', icon: '🪖', defaultName: '聖堂騎士の兜' },
  chest: { id: 'chest', label: '胸装備', shortLabel: '胸', icon: '🛡️', defaultName: '聖堂騎士の重鎧' },
  legs: { id: 'legs', label: 'レギンス', shortLabel: '脚', icon: '👖', defaultName: '聖堂騎士のレギンス' },
  boots: { id: 'boots', label: '靴装備', shortLabel: '靴', icon: '👢', defaultName: '聖堂騎士の鉄靴' },
  accessory: { id: 'accessory', label: '装飾品', shortLabel: '装飾', icon: '💍', defaultName: '星見の祈りの指輪' },
};

export function normalizeEquipmentSlot(slot: string | undefined): EquipmentSlot {
  if (slot === 'armor' || slot === 'chest') return 'chest';
  if (slot === 'head' || slot === 'legs' || slot === 'boots' || slot === 'accessory' || slot === 'weapon') {
    return slot;
  }
  return 'chest';
}

export function getEquipmentSlotLabel(slot: EquipmentSlot): string {
  return EQUIPMENT_SLOT_META[normalizeEquipmentSlot(slot)].label;
}

export function getEquipmentSlotIcon(slot: EquipmentSlot): string {
  return EQUIPMENT_SLOT_META[normalizeEquipmentSlot(slot)].icon;
}

export interface EquipmentRarityInfo {
  id: EquipmentRarityId;
  rankIndex: number;
  label: string;
  weight: number;
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  sellValue: number;
  badgeClass: string;
  textClass: string;
}

export interface EnchantOption {
  id: string;
  name: string;
  tier: 'I' | 'II' | 'III' | '神話';
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  badgeColor: string;
}

export interface EquipmentExtraBonus {
  atk: number;
  crit: number;
  hp: number;
  mp: number;
  isRareStarterBonus?: boolean;
}

export interface EquipmentItem {
  id: string;
  slot: EquipmentSlot;
  baseName: string;
  rarity: EquipmentRarityId;
  enhanceLv?: number;
  baseAtk?: number;
  baseCrit?: number;
  baseHp?: number;
  baseMp?: number;
  extraBonus?: EquipmentExtraBonus;
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  sellValue: number;
  obtainedFrom: string;
  enchants?: EnchantOption[];
}

export type RaidBossRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type AllyRoleId = 'vanguard' | 'berserker' | 'cleric' | 'arcanist';
export type PlayerJobId = 'paladin' | 'holy_knight' | 'dragon_breaker' | 'archmage' | 'shadow_assassin';

export interface EquipmentPresetSlot {
  slotIndex: 1 | 2 | 3;
  name: string;
  weaponItem: EquipmentItem;
  headItem?: EquipmentItem;
  chestItem?: EquipmentItem;
  legsItem?: EquipmentItem;
  bootsItem?: EquipmentItem;
  armorItem: EquipmentItem;
  accessoryItem: EquipmentItem;
  savedAt: string;
}

export interface AutoSellSettings {
  enabled: boolean;
  maxRarity: EquipmentRarityId;
  sellEquipment: boolean;
  sellMonsterDrops: boolean;
  maxDropTierIndex: number;
}

export interface CombatItemDefinition {
  id: string;
  name: string;
  icon: string;
  priceGold: number;
  desc: string;
  healHpPercent?: number;
  restoreMpPercent?: number;
  atkMultiplierBonus?: number;
  critBonus?: number;
  resetCooldowns?: boolean;
  bossStaggerBurst?: number;
}

export interface CommandComboDefinition {
  id: string;
  name: string;
  sequence: string[];
  sequenceLabel: string;
  mpCost: number;
  cooldownSec: number;
  baseDmg: number;
  staggerDmg: number;
  radius: number;
  colorHex: number;
  desc: string;
}

export interface PlayerState {
  name: string;
  level: number;
  job: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  baseAtk: number;
  crit: number;
  gold: number;
  exp: number;
  weaponName: string;
  weaponLv: number;
  weaponRarity?: EquipmentRarityId;
  weaponEnchants?: EnchantOption[];
  weaponItem?: EquipmentItem;
  headItem?: EquipmentItem;
  chestItem?: EquipmentItem;
  legsItem?: EquipmentItem;
  bootsItem?: EquipmentItem;
  armorItem?: EquipmentItem;
  accessoryItem?: EquipmentItem;
  equipmentBag?: EquipmentItem[];
  stones: number;
  equipShards?: number;
  combatItems?: Record<string, number>;
  infiniteFloor?: number;
  highestInfiniteFloor?: number;
  labyrinthFloor?: number;
  highestLabyrinthFloor?: number;
  labyrinthClearedCount?: number;
  secondLabyrinthFloor?: number;
  highestSecondLabyrinthFloor?: number;
  secondLabyrinthClearedCount?: number;
  santaBossDefeatedCount?: number;
  namahageBossDefeatedCount?: number;
  fulfillmentPts?: number;
  ownedShops?: PlayerOwnedShop[];
  tradeCompletedCount?: number;
  activeTitle: string;
  activeMount?: string | null;
  activePet?: string | null;
  guildMedals?: number;
  equippedSkillIds?: Record<'1' | '2' | '3' | '4', string>;
  skillLevels?: Record<string, number>;
  unlockedSkillIds?: string[];
  skillBooks?: Record<string, number>;
  alchemyLevel?: number;
  alchemyExp?: number;
  equipmentPresets?: (EquipmentPresetSlot | null)[];
  autoSellSettings?: AutoSellSettings;
  allyRoles?: Record<string, AllyRoleId>;
  raidBossRank?: RaidBossRank;
  colosseumBestWave?: number;
  colosseumClears?: number;
  arenaWins?: number;
  arenaRank?: number;
  casinoCoins?: number;
  casinoTotalSpentCoins?: number;
  casinoTotalWonCoins?: number;
  lockedEquipmentIds?: string[];
  autoPotionEnabled?: boolean;
  discoveredLandmarkIds?: string[];
  dailyMissionState?: DailyMissionState;
  fishingStreak?: number;
  unlockedTitles?: string[];
  weeklyBossRushRewardState?: WeeklyBossRushRewardState;
  constellationState?: ConstellationState;
  treasureHuntState?: TreasureHuntState;
  vipPass?: {
    active: boolean;
    subscriptionId?: string | null;
    activatedAt: string;
    planName: string;
    goldBonusPct: number;
    expBonusPct: number;
  } | null;
  claimedOrderIds?: string[];
  royalPass?: {
    seasonId: string;
    xp: number;
    unlockedRoyal: boolean;
    unlockedAt: string | null;
    claimedFreeTiers: number[];
    claimedRoyalTiers: number[];
  } | null;
  weeklyMissions?: {
    weekKey: string;
    progress: Record<string, number>;
    claimedIds: string[];
  } | null;
  defeatedCalamityBossIds?: Record<string, number>;
  refundedCashoutIds?: string[];
  loginBonusState?: {
    lastDailyDateKey: string | null;
    dailyStreak: number;
    totalLoginDays: number;
    lastDailyRouletteSlotId: string | null;
    beginnerDaysDelivered: number;
    lastBeginnerDateKey: string | null;
    beginnerCompleted: boolean;
  } | null;
  presentBoxItems?: Array<{
    id: string;
    category:
      | 'daily_login'
      | 'beginner_login'
      | 'compensation_all'
      | 'compensation_individual'
      | 'system';
    title: string;
    message: string;
    sender: string;
    rewards: {
      gold?: number;
      stones?: number;
      equipShards?: number;
      casinoCoins?: number;
      guildMedals?: number;
      combatItems?: Record<string, number>;
      titleUnlock?: string;
    };
    createdAt: string;
    expiresAt?: string | null;
    claimedAt?: string | null;
    compensationId?: string;
  }>;
  claimedCompensationIds?: string[];
  nameRegistered?: boolean;
  linkedGoogleAccount?: LinkedGoogleAccountRecord | null;
  buff: {
    name: string;
    atkBonus: number;
    critBonus: number;
  } | null;
}

export interface LinkedGoogleAccountRecord {
  uid: string;
  email: string | null;
  displayName: string | null;
  linkedAt: string;
  lastLoginAt: string;
  loginCount: number;
}

export type ShopSpecialtyId = 'weapon' | 'alchemy' | 'gourmet' | 'jewel' | string;

export interface LandPlotDefinition {
  id: string;
  plotId: string;
  name: string;
  zoneName: string;
  zoneLabel: string;
  x: number;
  z: number;
  priceGold: number;
  baseIncome: number;
  fulfillmentBonus: number;
  desc: string;
}

export interface ShopSpecialtyDefinition {
  id: ShopSpecialtyId;
  name: string;
  label: string;
  icon: string;
  incomeMultiplier: number;
  incomeBonusPercent: number;
  atkPerk: number;
  desc: string;
}

export interface PlayerOwnedShop {
  plotId: string;
  plotName: string;
  zoneName: string;
  shopName: string;
  specialty: ShopSpecialtyId;
  specialtyId: ShopSpecialtyId;
  specialtyName: string;
  level: number;
  shopLevel: number;
  baseIncome: number;
  dailyIncome: number;
  unclaimedGold: number;
  totalEarned: number;
  x: number;
  z: number;
}

export interface PlayerTradeOffer {
  id: string;
  sellerName: string;
  traderName: string;
  item: EquipmentItem;
  offeredItem: EquipmentItem;
  priceGold: number;
  requestedGold: number;
  priceShards: number;
  requestedShards: number;
  desc: string;
  isOwnListing?: boolean;
}

export interface LabyrinthFloorConfig {
  floor: number;
  totalFloors: number;
  title: string;
  floorTitle: string;
  guardianName: string;
  bossName: string;
  isMilestoneBoss: boolean;
  isBossFloor: boolean;
  requiredKills: number;
  guardianCount: number;
  hpMultiplier: number;
  atkMultiplier: number;
  goldReward: number;
  stoneReward: number;
  shardReward: number;
  fulfillmentGain: number;
  fulfillmentReward: number;
}

export interface FulfillmentRankInfo {
  pts: number;
  totalScore: number;
  rankIndex: number;
  rankLevel: number;
  rankTitle: string;
  nextRankPts: number;
  nextThreshold: number;
  progressPercent: number;
  atkBonus: number;
  maxHpBonus: number;
  shopYieldMult: number;
  shopIncomeBonusMultiplier: number;
  dailyGoldBonus: number;
  dailyShardBonus: number;
}

export interface PartyMember {
  id: string;
  name: string;
  role: 'Tank' | 'Healer' | 'DPS';
  hpPercent: number;
}

export interface TitleInfo {
  name: string;
  desc: string;
  bonusText: string;
  atkBonus: number;
  critBonus: number;
  requiresUnlock?: boolean;
  unlockHint?: string;
  exclusiveCategory?: 'boss_rush_weekly' | 'astral' | 'treasure';
}

export interface MountDefinition {
  id: string;
  name: string;
  subtitle: string;
  desc: string;
  speedBonusPercent: number;
  atkBonus: number;
  critBonus: number;
  colorHex: number;
  accentHex: number;
}

export interface SpiritPetDefinition {
  id: string;
  name: string;
  subtitle: string;
  desc: string;
  atkBonus: number;
  critBonus: number;
  regenText: string;
  colorHex: number;
}

export interface FishDefinition {
  id: string;
  name: string;
  rarity: '★3 レア' | '★4 エピック' | '★5 レジェンド' | '★5 神話';
  goldValue: number;
  stoneReward: number;
  atkBonus: number;
  maxHpBonus: number;
  desc: string;
}

export interface GuildQuestDefinition {
  id: string;
  title: string;
  category: '討伐' | '採取' | '精錬' | '釣り' | '特務';
  desc: string;
  targetCount: number;
  rewardGold: number;
  rewardStones: number;
  rewardMedals: number;
}

export interface RoulettePrize {
  id: string;
  tier: string;
  name: string;
  desc: string;
  goldGain: number;
  stonesGain: number;
  atkGain: number;
  maxHpGain: number;
  weaponLvGain: number;
}

export interface SkillDefinition {
  key: '1' | '2' | '3' | '4';
  id: string;
  name: string;
  fullName: string;
  roleClue: string;
  mpCost: number;
  cooldownSec: number;
  baseDmg: number;
  staggerDmg: number;
  radius: number;
  colorHex: number;
  healAmount?: number;
}

export interface RecipeDefinition {
  id: string;
  name: string;
  category: 'Cooking' | 'Alchemy';
  requiredMaterial: string;
  requiredCount: number;
  extraMaterials?: Array<{ name: string; count: number }>;
  unlockAlchemyLv?: number;
  alchemyExpReward?: number;
  effectText: string;
  healHp: number;
  restoreMp: number;
  buff: {
    name: string;
    atkBonus: number;
    critBonus: number;
  } | null;
}

export interface MarketListing {
  id: string;
  seller: string;
  itemName: string;
  category: 'stone' | 'material' | 'consumable';
  price: number;
  quantity: number;
  desc: string;
}

export type DifficultyId = 'story' | 'normal' | 'hard' | 'hell';

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  desc: string;
  enemyHpMult: number;
  enemyAtkMult: number;
  rewardMult: number;
  badgeColor: string;
}

export const DIFFICULTY_TIERS: DifficultyConfig[] = [
  {
    id: 'story',
    name: '初級 (ストーリー)',
    desc: '敵HP 0.7倍 · 被ダメージ 0.6倍 · 報酬 0.9倍（気軽に探索を楽しめる設定）',
    enemyHpMult: 0.7,
    enemyAtkMult: 0.6,
    rewardMult: 0.9,
    badgeColor: 'text-emerald-300 border-emerald-500/50 bg-emerald-950/60',
  },
  {
    id: 'normal',
    name: '標準 (ノーマル)',
    desc: '敵HP 1.0倍 · 被ダメージ 1.0倍 · 報酬 1.0倍（標準のゲームバランス）',
    enemyHpMult: 1.0,
    enemyAtkMult: 1.0,
    rewardMult: 1.0,
    badgeColor: 'text-sky-300 border-sky-500/50 bg-sky-950/60',
  },
  {
    id: 'hard',
    name: '熟練 (ハード)',
    desc: '敵HP 1.6倍 · 被ダメージ 1.45倍 · 報酬 1.5倍（精錬とバフを活用する歯ごたえ）',
    enemyHpMult: 1.6,
    enemyAtkMult: 1.45,
    rewardMult: 1.5,
    badgeColor: 'text-amber-300 border-amber-500/50 bg-amber-950/60',
  },
  {
    id: 'hell',
    name: '極限 (ナイトメア)',
    desc: '敵HP 2.4倍 · 被ダメージ 2.0倍 · 報酬 2.5倍（+7以上の神話装備・ダンジョン向け）',
    enemyHpMult: 2.4,
    enemyAtkMult: 2.0,
    rewardMult: 2.5,
    badgeColor: 'text-red-300 border-red-500/50 bg-red-950/60',
  },
];

export interface VillageNpcDefinition {
  id: string;
  name: string;
  roleTitle: string;
  type: 'talk' | 'buyback' | 'dungeon' | 'christmas' | 'astral';
  x: number;
  z: number;
  robeColorHex: number;
  hatColorHex: number;
  greeting: string;
  dialogues: string[];
}

export const VILLAGE_NPCS: VillageNpcDefinition[] = [
  {
    id: 'npc_elder',
    name: '村長オルドラン',
    roleTitle: 'サンクチュアリ村長 (案内・回復)',
    type: 'talk',
    x: -44,
    z: 36,
    robeColorHex: 0x1e40af,
    hatColorHex: 0xfacc15,
    greeting: 'よくぞ参られた、聖騎士よ。ここが安息の地『サンクチュアリ村』じゃ。',
    dialogues: [
      '村の東には広大なサンクチュアリ平原が広がっておる。1日は10分で巡り、昼・夕・夜と表情を変えるぞ。',
      '北東の黒曜門（X:55, Z:-55）から『深淵の地下迷宮』へ挑める。強力な魔物が潜んでおるゆえ、鍛冶と料理で備えるのじゃ。',
      '傷ついた時はいつでもわしに話しかけるがよい。聖堂の祝福でHPとMPを全快してしんぜよう！',
    ],
  },
  {
    id: 'npc_guard',
    name: '衛兵隊長ヴァルド',
    roleTitle: '村の守備隊長 (戦闘指南)',
    type: 'talk',
    x: -36,
    z: 27,
    robeColorHex: 0x065f46,
    hatColorHex: 0x34d399,
    greeting: '異状なし！サンクチュアリ村の周囲は我ら守備隊が目を光らせている。',
    dialogues: [
      'スキルを使うとMPを消費するぞ。MPが切れたら時間経過の自然回復を待つか、スキル[4]やエリクサー調合を活用しろ！',
      '鍛冶炉や料理工房では『タイミングゲージ』の黄金ゾーンを狙え！大成功すれば精錬成功率+25%や極上料理ボーナスが付くぞ。',
      '敵の強さが物足りない、あるいは強すぎると感じたら、画面上部の『難易度変更』からいつでも調整可能だ。',
    ],
  },
  {
    id: 'npc_merchant',
    name: '王立買取商セリア',
    roleTitle: '高価買取専門NPC',
    type: 'buyback',
    x: -52,
    z: 29,
    robeColorHex: 0x9d174d,
    hatColorHex: 0xf472b6,
    greeting: 'いらっしゃいませ！フィールドで集めた素材や魔石を、露店以上の特別価格で高価買取いたしますわ！',
    dialogues: [
      '薬草・青銅の鉱脈・星辰の魔晶石・霜降り肉、そして余った精錬魔石まで、1個からでも一括でも即現金化いたします！',
    ],
  },
  {
    id: 'npc_sage',
    name: '迷宮導師ゼルファ',
    roleTitle: '深淵ダンジョン案内人',
    type: 'dungeon',
    x: 49,
    z: -49,
    robeColorHex: 0x4c1d95,
    hatColorHex: 0xc084fc,
    greeting: 'この先は『深淵の地下迷宮』……古のゴーレムと獄炎竜の眷属が巣食う禁断の領域だ。',
    dialogues: [
      '門をくぐれば瞬時に深淵迷宮の最深部（X:0, Z:-135）へ転移する。覚悟が決まったら転送門を起動せよ。',
    ],
  },
  {
    id: 'npc_snow_elder',
    name: '雪村の長老フレイア',
    roleTitle: '白銀の雪村・フロストヘイヴン長老 (案内・回復)',
    type: 'talk',
    x: 155,
    z: 147,
    robeColorHex: 0x0ea5e9,
    hatColorHex: 0xe0f2fe,
    greeting: 'ようこそ『白銀の雪村・フロストヘイヴン』へ！凍える雪原を越えてよく来たね。',
    dialogues: [
      'ここは新たに開拓された第二の村。雪原の結界に守られ、魔物は決して侵入できない安息地じゃ。',
      'この村の周囲にはフロストウルフやイエティ、氷騎士ランサーなど極寒の魔物が棲みついておる。',
      'さらに氷晶の第二迷宮『クリスタルアビス』へも転移門から挑めるぞ。疲れたらここで全回復していきなさい！',
    ],
  },
  {
    id: 'npc_frost_merchant',
    name: '雪国の毛皮商バルガス',
    roleTitle: 'フロストヘイヴン高価買取商',
    type: 'buyback',
    x: 148,
    z: 141,
    robeColorHex: 0x0f766e,
    hatColorHex: 0x67e8f9,
    greeting: 'おっ、雪原のハンターだな！極寒バイオームや第二迷宮で集めた素材を高価買取するぜ！',
    dialogues: [
      '氷狼の牙や雪巨獣の剛毛、精錬魔石まで何でも歓迎だ！まとめて現金化していってくれ！',
    ],
  },
  {
    id: 'npc_santa_elf',
    name: '聖夜の妖精ノエル',
    roleTitle: 'クリスマスイベント案内人 (ツリー広場)',
    type: 'christmas',
    x: 16,
    z: 17,
    robeColorHex: 0xdc2626,
    hatColorHex: 0x16a34a,
    greeting: 'メリークリスマス！巨大クリスマスツリー広場へようこそ！聖夜のイベントを開催中だよ🎄',
    dialogues: [
      'サンタクロースが『聖夜の覇王』として腕試しを待っているよ！イベント画面からいつでも挑戦できるんだ！',
      'そして特別なクリスマスプレゼントは12月24日に渡されるよ！当日になるまでお楽しみにしていてね🎁',
    ],
  },
  {
    id: 'npc_astronomer',
    name: '星詠み師アストレア',
    roleTitle: '星見の天文台・星座スキル＆古地図鑑定士',
    type: 'astral',
    x: -29,
    z: 18,
    robeColorHex: 0x312e81,
    hatColorHex: 0xf59e0b,
    greeting: 'ようこそ『星見の天文台』へ。星々の導きで秘められた星座の力を目覚めさせ、古地図の秘宝を解き明かしましょう。',
    dialogues: [
      'レベルアップや秘宝発掘で得られる『星輝ポイント』を星座盤に注げば、攻撃・守護・探究の3系統パッシブが永続強化されます。',
      '討伐や釣りで手に入る『古地図』を解読すれば、3Dワールドのどこかに眠る秘宝の位置がコンパスに浮かび上がりますよ。',
    ],
  },
];

export interface BuybackItemConfig {
  name: string;
  category: 'material' | 'stone';
  unitPrice: number;
  desc: string;
}

export interface MonsterDropItemDefinition {
  id: string;
  name: string;
  archetype:
    | 'goblin'
    | 'mage'
    | 'golem'
    | 'labyrinth_guardian'
    | 'infinite_boss'
    | 'boss'
    | 'raid_boss'
    | 'frost_wolf'
    | 'magma_golem'
    | 'sakura_kitsune'
    | 'crystal_wyrm'
    | 'snow_yeti'
    | 'skeleton_swordsman'
    | 'goblin_axeman'
    | 'orc_halberdier'
    | 'dark_mage_staff'
    | 'frost_knight_lance'
    | 'santa_boss'
    | 'namahage_boss'
    | ExpandedMonsterArchetype;
  sourceMonster: string;
  rarityLabel: string;
  unitPrice: number;
  desc: string;
}

export const MONSTER_DROP_ITEMS: MonsterDropItemDefinition[] = [
  {
    id: 'drop_goblin_horn',
    name: '闇ゴブリンの魔角',
    archetype: 'goblin',
    sourceMonster: 'シャドウゴブリン (強襲型)',
    rarityLabel: '★1 討伐素材',
    unitPrice: 8,
    desc: '闇の魔素を帯びたゴブリンの角。換金素材として取引される。',
  },
  {
    id: 'drop_astral_cloth',
    name: '星詠みの魔導布',
    archetype: 'mage',
    sourceMonster: 'アストラル・メイジ (遠隔型)',
    rarityLabel: '★2 討伐素材',
    unitPrice: 12,
    desc: '星辰の魔術師が纏う光の織布。希少な魔導具の材料。',
  },
  {
    id: 'drop_golem_core',
    name: '古代ゴーレムの動力核',
    archetype: 'golem',
    sourceMonster: 'アイアン・ゴーレム (重装突撃)',
    rarityLabel: '★3 希少素材',
    unitPrice: 24,
    desc: '古代機兵の胸部に内蔵された高出力魔導コア。',
  },
  {
    id: 'drop_labyrinth_crystal',
    name: '迷宮守護者の深淵結晶',
    archetype: 'labyrinth_guardian',
    sourceMonster: '地下迷宮の深淵守護者',
    rarityLabel: '★3 希少戦利品',
    unitPrice: 45,
    desc: '地下迷宮の守護者が宿す蒼黒い深淵の結晶片。',
  },
  {
    id: 'drop_infinite_sigil',
    name: '境界覇者の虚空印章',
    archetype: 'infinite_boss',
    sourceMonster: '無限迷宮の境界覇者',
    rarityLabel: '★4 激レア戦利品',
    unitPrice: 180,
    desc: '無限階層ボス撃破の証として刻まれる虚空の印章。',
  },
  {
    id: 'drop_ignis_scale',
    name: '獄炎竜の紅蓮鱗',
    archetype: 'boss',
    sourceMonster: '【ワールドボス】獄炎竜イグニス',
    rarityLabel: '★5 神話戦利品',
    unitPrice: 220,
    desc: '紅蓮の業火を弾く古龍イグニスの硬鱗。王立商会で高価買取。',
  },
  {
    id: 'drop_bahamut_core',
    name: '星蝕竜の冥星核',
    archetype: 'raid_boss',
    sourceMonster: '【レイドボス】アビス・バハムート',
    rarityLabel: '★5 極限戦利品',
    unitPrice: 300,
    desc: '星蝕の魔神龍が遺す至高の冥星核。極限レイド討伐の最高峰ドロップ（最高買取上限300G）。',
  },
  {
    id: 'drop_frost_fang',
    name: '氷狼の蒼牙',
    archetype: 'frost_wolf',
    sourceMonster: 'フロストウルフ (白銀の氷狼)',
    rarityLabel: '★2 討伐素材',
    unitPrice: 14,
    desc: '白銀の雪原に棲む氷狼の透き通った蒼い牙。',
  },
  {
    id: 'drop_magma_core',
    name: '溶岩のマグマ核',
    archetype: 'magma_golem',
    sourceMonster: 'マグマゴーレム (溶岩巨兵)',
    rarityLabel: '★3 希少素材',
    unitPrice: 28,
    desc: '火山巨兵の体内で燃え続ける高熱の溶岩核。',
  },
  {
    id: 'drop_sakura_tail',
    name: '桜狐の霊尾',
    archetype: 'sakura_kitsune',
    sourceMonster: '桜霊キツネ (九尾の桜妖狐)',
    rarityLabel: '★3 希少素材',
    unitPrice: 22,
    desc: '桜吹雪の魔力を帯びた幻想的な霊狐の尾羽。',
  },
  {
    id: 'drop_crystal_scale',
    name: '氷晶竜の鱗片',
    archetype: 'crystal_wyrm',
    sourceMonster: 'クリスタルワーム (氷晶の幼竜)',
    rarityLabel: '★3 希少戦利品',
    unitPrice: 36,
    desc: '氷晶の第二迷宮に眠る幼竜の輝く結晶鱗。',
  },
  {
    id: 'drop_yeti_fur',
    name: '雪巨獣の剛毛',
    archetype: 'snow_yeti',
    sourceMonster: 'アバランチ・イエティ (雪山の巨獣)',
    rarityLabel: '★3 希少素材',
    unitPrice: 40,
    desc: '極寒の吹雪をも弾く雪巨獣の純白の剛毛。',
  },
  {
    id: 'drop_armed_fragment',
    name: '魔物の鍛造武具片',
    archetype: 'skeleton_swordsman',
    sourceMonster: '武器持ち魔物各種',
    rarityLabel: '★3 討伐戦利品',
    unitPrice: 20,
    desc: '武器を携えた魔物たちから回収した重厚な武具の欠片。',
  },
  {
    id: 'drop_santa_bag',
    name: '聖夜のプレゼント袋',
    archetype: 'santa_boss',
    sourceMonster: '【クリスマスボス】聖夜の覇王サンタクロース',
    rarityLabel: '★5 聖夜限定戦利品',
    unitPrice: 280,
    desc: 'サンタクロースが落とした真っ赤な聖夜袋。王立商会で高値で取引される。',
  },
  {
    id: 'drop_namahage_mask',
    name: 'なまはげの鬼面',
    archetype: 'namahage_boss',
    sourceMonster: '【1月限定ボス】荒ぶる来訪神・大鬼なまはげ',
    rarityLabel: '★5 新春限定戦利品',
    unitPrice: 300,
    desc: '1月限定の来訪神なまはげが遺した迫力満点の赤鬼面。最高買取上限300Gで取引される。',
  },
  ...EXPANDED_MONSTER_SPECS.map((spec) => ({
    id: spec.dropItemId,
    name: spec.dropName,
    archetype: spec.archetype,
    sourceMonster: `${spec.name} (${spec.habitat})`,
    rarityLabel: spec.dropRarity,
    unitPrice: spec.dropSellPrice,
    desc: spec.dropDescription,
  })),
];

export function getMonsterDropForKill(
  archetype: string,
  isInfiniteBoss: boolean,
  isLabyrinthMonster: boolean,
  isBoss: boolean,
  rng0to1: number = Math.random()
): {
  item: MonsterDropItemDefinition;
  quantity: number;
  bonusMaterial?: { name: string; quantity: number };
} {
  const safeRoll = Number.isFinite(rng0to1) ? Math.max(0, Math.min(0.999999, rng0to1)) : 0.5;
  const secondaryRoll = (safeRoll * 7.31 + 0.17) % 1;

  let targetArchetype: MonsterDropItemDefinition['archetype'] = 'goblin';
  if (archetype === 'namahage_boss') targetArchetype = 'namahage_boss';
  else if (archetype === 'santa_boss') targetArchetype = 'santa_boss';
  else if (archetype === 'raid_boss') targetArchetype = 'raid_boss';
  else if (isInfiniteBoss) targetArchetype = 'infinite_boss';
  else if (isExpandedMonsterArchetype(archetype) && !isBoss) targetArchetype = archetype;
  else if (isLabyrinthMonster) targetArchetype = 'labyrinth_guardian';
  else if (archetype === 'boss' || isBoss) targetArchetype = 'boss';
  else if (
    archetype === 'frost_wolf' ||
    archetype === 'magma_golem' ||
    archetype === 'sakura_kitsune' ||
    archetype === 'crystal_wyrm' ||
    archetype === 'snow_yeti'
  ) {
    targetArchetype = archetype;
  } else if (
    archetype === 'skeleton_swordsman' ||
    archetype === 'goblin_axeman' ||
    archetype === 'orc_halberdier' ||
    archetype === 'dark_mage_staff' ||
    archetype === 'frost_knight_lance'
  ) {
    targetArchetype = 'skeleton_swordsman';
  } else if (archetype === 'mage') targetArchetype = 'mage';
  else if (archetype === 'golem') targetArchetype = 'golem';

  const item =
    MONSTER_DROP_ITEMS.find((d) => d.archetype === targetArchetype) || MONSTER_DROP_ITEMS[0];

  // Slightly boosted relic drop quantities to incentivize authentic equipment crafting
  const isMajorBoss =
    targetArchetype === 'boss' ||
    targetArchetype === 'infinite_boss' ||
    targetArchetype === 'santa_boss' ||
    targetArchetype === 'namahage_boss';

  const baseQty =
    targetArchetype === 'raid_boss'
      ? 4
      : isMajorBoss
      ? 3
      : isLabyrinthMonster && isBoss
      ? 2
      : 1;
  const extraQtyChance =
    targetArchetype === 'raid_boss'
      ? 0.5
      : isMajorBoss
      ? 0.4
      : isLabyrinthMonster && isBoss
      ? 0.45
      : 0.35;
  const quantity = baseQty + (safeRoll < extraQtyChance ? 1 : 0);

  // Authentic crafting material drop (relics from bees, animals, labyrinths, and bosses)
  let bonusMaterial: { name: string; quantity: number } | undefined;
  if (targetArchetype === 'raid_boss' || targetArchetype === 'infinite_boss') {
    bonusMaterial = { name: '古龍の紅蓮聖核', quantity: secondaryRoll < 0.4 ? 2 : 1 };
  } else if (isMajorBoss) {
    bonusMaterial = { name: '古龍の紅蓮聖核', quantity: 1 };
  } else if (isExpandedMonsterArchetype(archetype)) {
    const spec = EXPANDED_MONSTER_MAP[archetype];
    if (safeRoll < spec.craftingMaterialChance) {
      bonusMaterial = {
        name: spec.craftingMaterialName,
        quantity: secondaryRoll < 0.25 ? 2 : 1,
      };
    }
  } else if (
    targetArchetype === 'labyrinth_guardian' ||
    archetype === 'golem' ||
    archetype === 'magma_golem' ||
    archetype === 'crystal_wyrm' ||
    targetArchetype === 'skeleton_swordsman'
  ) {
    if (safeRoll < 0.55) {
      bonusMaterial = { name: '深淵の錬成核', quantity: 1 };
    }
  } else if (archetype === 'frost_wolf' || archetype === 'sakura_kitsune') {
    if (safeRoll < 0.58) {
      bonusMaterial = {
        name: secondaryRoll < 0.45 ? '霊獣の魔導牙' : '野獣の極上剛革',
        quantity: 1,
      };
    }
  } else if (archetype === 'snow_yeti') {
    if (safeRoll < 0.62) {
      bonusMaterial = { name: '野獣の極上剛革', quantity: 1 };
    }
  } else if (safeRoll < 0.38) {
    bonusMaterial = {
      name: secondaryRoll < 0.5 ? '蜂王の硬質毒針' : '野獣の極上剛革',
      quantity: 1,
    };
  }

  return { item, quantity, bonusMaterial };
}

export const BUYBACK_CATALOG: BuybackItemConfig[] = [
  {
    name: '生命の薬草',
    category: 'material',
    unitPrice: 8,
    desc: '平原の薬草（王立商会買取価格）',
  },
  {
    name: '青銅の鉱脈',
    category: 'material',
    unitPrice: 12,
    desc: '良質な青銅鉱石（王立商会買取価格）',
  },
  {
    name: '星辰の魔晶石',
    category: 'material',
    unitPrice: 30,
    desc: '高純度魔晶石（王立商会買取価格）',
  },
  {
    name: 'ドラゴンの霜降り肉',
    category: 'material',
    unitPrice: 45,
    desc: '希少な特上竜肉（王立商会買取価格）',
  },
  {
    name: '精錬魔石',
    category: 'stone',
    unitPrice: 80,
    desc: '保有している精錬魔石を即座に換金',
  },
  ...AUTHENTIC_CRAFTING_MATERIALS.map((m) => ({
    name: m.name,
    category: 'material' as const,
    unitPrice: m.sellPrice,
    desc: `${m.sourceHint}（${m.rarity}）`,
  })),
  ...MONSTER_DROP_ITEMS.map((d) => ({
    name: d.name,
    category: 'material' as const,
    unitPrice: d.unitPrice,
    desc: `${d.sourceMonster} ドロップ品（${d.rarityLabel}）`,
  })),
];

export const TITLES: TitleInfo[] = [
  { name: '新米冒険者', desc: 'エセリアの大地に降り立った者', bonusText: '攻撃力 +5', atkBonus: 5, critBonus: 0 },
  { name: '伝説の鍛冶師', desc: '武具を+5以上に精錬した者', bonusText: '攻撃力 +35 / 会心 +4%', atkBonus: 35, critBonus: 4 },
  { name: '竜殺しの英雄', desc: 'ワールドボスを討伐した者', bonusText: '攻撃力 +80 / 会心 +10%', atkBonus: 80, critBonus: 10 },
  { name: '大富豪', desc: '10,000 G以上を保有する経済の覇者', bonusText: '攻撃力 +20 / 会心 +5%', atkBonus: 20, critBonus: 5 },
  { name: '蒼穹の竜騎士', desc: '伝説の騎乗マウントと聖霊を従えし者', bonusText: '攻撃力 +50 / 会心 +8%', atkBonus: 50, critBonus: 8 },
  { name: '伝説の太公望', desc: '星見の泉の主を釣り上げた大釣り師', bonusText: '攻撃力 +45 / 会心 +7%', atkBonus: 45, critBonus: 7 },
  {
    name: '星辰挑みし先駆者',
    desc: '無限階層ボスラッシュ週間ランキングTOP10に入賞した精鋭',
    bonusText: '攻撃力 +70 / 会心 +8%',
    atkBonus: 70,
    critBonus: 8,
    requiresUnlock: true,
    unlockHint: '無限ボスラッシュ週間ランキング 4〜10位 報酬',
    exclusiveCategory: 'boss_rush_weekly',
  },
  {
    name: '深淵踏破の英傑',
    desc: '無限階層ボスラッシュ週間ランキングTOP3に入賞した強者',
    bonusText: '攻撃力 +105 / 会心 +12%',
    atkBonus: 105,
    critBonus: 12,
    requiresUnlock: true,
    unlockHint: '無限ボスラッシュ週間ランキング 2〜3位 報酬',
    exclusiveCategory: 'boss_rush_weekly',
  },
  {
    name: '無限覇王・星辰の頂',
    desc: '無限階層ボスラッシュ週間ランキング1位に輝いた絶対王者',
    bonusText: '攻撃力 +140 / 会心 +16%',
    atkBonus: 140,
    critBonus: 16,
    requiresUnlock: true,
    unlockHint: '無限ボスラッシュ週間ランキング 1位 専用報酬',
    exclusiveCategory: 'boss_rush_weekly',
  },
  {
    name: '星盤を統べる者',
    desc: '星座スキルツリーの最奥キーストーンを覚醒させた星辰の賢者',
    bonusText: '攻撃力 +75 / 会心 +10%',
    atkBonus: 75,
    critBonus: 10,
    requiresUnlock: true,
    unlockHint: '星座スキルツリーのキーストーンを1つ以上解放',
    exclusiveCategory: 'astral',
  },
  {
    name: '秘宝を導く星詠み師',
    desc: '古地図を解読し、エセリアの大地から秘宝を3回以上発掘した探究者',
    bonusText: '攻撃力 +55 / 会心 +8%',
    atkBonus: 55,
    critBonus: 8,
    requiresUnlock: true,
    unlockHint: '古地図トレジャーハントで秘宝を累計3回発掘',
    exclusiveCategory: 'treasure',
  },
  {
    name: '星辰秘宝の開拓者',
    desc: '神話級の古地図を解読し、伝説の秘宝を掘り当てた大冒険家',
    bonusText: '攻撃力 +90 / 会心 +11%',
    atkBonus: 90,
    critBonus: 11,
    requiresUnlock: true,
    unlockHint: '神話・古地図から秘宝を1回発掘',
    exclusiveCategory: 'treasure',
  },
];

export function isTitleUnlocked(player: PlayerState, titleName: string): boolean {
  const titleObj = TITLES.find((t) => t.name === titleName);
  if (!titleObj) return false;
  if (!titleObj.requiresUnlock) return true;
  if (player.activeTitle === titleName) return true;
  return (player.unlockedTitles || []).includes(titleName);
}

export const MOUNTS: MountDefinition[] = [
  {
    id: 'warhorse',
    name: '聖銀の軍馬 (シルヴァ・スレイプニル)',
    subtitle: 'SILVER WARHORSE',
    desc: '聖堂騎士団に伝わる白銀の重装軍馬。平原を疾風のごとく駆ける。',
    speedBonusPercent: 45,
    atkBonus: 20,
    critBonus: 4,
    colorHex: 0xe2e8f0,
    accentHex: 0x3b82f6,
  },
  {
    id: 'gryphon',
    name: '蒼穹のグリフォン (アズール・フェザー)',
    subtitle: 'AZURE GRYPHON',
    desc: '黄金の嘴と蒼き翼を持つ天空の霊獣。羽ばたきで高速移動が可能。',
    speedBonusPercent: 75,
    atkBonus: 45,
    critBonus: 8,
    colorHex: 0x0284c7,
    accentHex: 0xfacc15,
  },
  {
    id: 'drake',
    name: '獄炎の飛竜 (イグニス・ドレイク)',
    subtitle: 'HELLFIRE DRAKE',
    desc: '古代竜の血を引く紅蓮の騎竜。圧倒的な機動力と戦闘力補正を授ける。',
    speedBonusPercent: 95,
    atkBonus: 75,
    critBonus: 12,
    colorHex: 0xdc2626,
    accentHex: 0xf59e0b,
  },
];

export const SPIRIT_PETS: SpiritPetDefinition[] = [
  {
    id: 'sylphie',
    name: '光の妖精シルフィ',
    subtitle: 'FAIRY SYLPHIE',
    desc: 'プレイヤーの周囲を舞う翠光の精霊。攻撃力上昇と生命の癒やしを授ける。',
    atkBonus: 25,
    critBonus: 5,
    regenText: '攻撃力 +25 / 会心 +5% / 聖霊の癒やし',
    colorHex: 0x10b981,
  },
  {
    id: 'carbuncle',
    name: '蒼晶のカーバンクル',
    subtitle: 'CRYSTAL CARBUNCLE',
    desc: '額に星辰の宝石を宿す幻獣。会心率と魔力を大きく引き上げる。',
    atkBonus: 35,
    critBonus: 14,
    regenText: '攻撃力 +35 / 会心 +14% / 星晶の閃き',
    colorHex: 0x38bdf8,
  },
  {
    id: 'phoenix',
    name: '星霊フェニックス',
    subtitle: 'ASTRAL PHOENIX',
    desc: '不滅の黄金焔を纏う高位聖霊。全てのスキル威力を劇的に強化する。',
    atkBonus: 65,
    critBonus: 10,
    regenText: '攻撃力 +65 / 会心 +10% / 不死鳥の焔',
    colorHex: 0xf59e0b,
  },
];

export const FISH_SPECIES: FishDefinition[] = [
  {
    id: 'golden_koi',
    name: 'サンクチュアリ黄金鯉',
    rarity: '★3 レア',
    goldValue: 600,
    stoneReward: 1,
    atkBonus: 0,
    maxHpBonus: 0,
    desc: '黄金色の鱗を持つ縁起の良い霊魚。高値で取引される。',
  },
  {
    id: 'crystal_arowana',
    name: '深淵のクリスタルアロワナ',
    rarity: '★4 エピック',
    goldValue: 900,
    stoneReward: 3,
    atkBonus: 5,
    maxHpBonus: 0,
    desc: '体内に魔晶石を宿す神秘の古代魚。精錬魔石を多く得られる。',
  },
  {
    id: 'moon_jelly',
    name: '幻影の月光クラゲ',
    rarity: '★4 エピック',
    goldValue: 1000,
    stoneReward: 2,
    atkBonus: 8,
    maxHpBonus: 50,
    desc: '淡い蒼光を放つ幻想的な水棲生物。生命力と攻撃力を高める。',
  },
  {
    id: 'starlight_oarfish',
    name: '星辰のリュウグウノツカイ',
    rarity: '★5 レジェンド',
    goldValue: 1750,
    stoneReward: 4,
    atkBonus: 15,
    maxHpBonus: 80,
    desc: '星見の泉の深層に棲む白銀の竜魚。永久ステータス上昇を授ける。',
  },
  {
    id: 'ancient_coelacanth',
    name: '古代の覇王シーラカンス',
    rarity: '★5 神話',
    goldValue: 2750,
    stoneReward: 6,
    atkBonus: 25,
    maxHpBonus: 150,
    desc: '神話時代から生き続ける泉の主。釣り上げた者に莫大な富と力を与える。',
  },
];

export const GUILD_QUESTS: GuildQuestDefinition[] = [
  {
    id: 'q_goblin_hunt',
    title: '平原のモンスター掃討指令',
    category: '討伐',
    desc: 'フィールドのモンスターを累計3体討伐する',
    targetCount: 3,
    rewardGold: 1750,
    rewardStones: 3,
    rewardMedals: 2,
  },
  {
    id: 'q_gather_supply',
    title: '錬金術ギルドの素材調達依頼',
    category: '採取',
    desc: '薬草や鉱脈などのフィールド素材を累計2回採取する',
    targetCount: 2,
    rewardGold: 1400,
    rewardStones: 2,
    rewardMedals: 2,
  },
  {
    id: 'q_forge_trial',
    title: '古代鍛冶炉の精錬試練',
    category: '精錬',
    desc: '武具を+3（翠緑オーラ）以上に精錬する',
    targetCount: 3,
    rewardGold: 2500,
    rewardStones: 5,
    rewardMedals: 3,
  },
  {
    id: 'q_angler_quest',
    title: '星見の泉の生態調査',
    category: '釣り',
    desc: '星見の泉で魚を累計1匹以上釣り上げる',
    targetCount: 1,
    rewardGold: 1600,
    rewardStones: 3,
    rewardMedals: 2,
  },
  {
    id: 'q_dragon_bounty',
    title: '特務指令：獄炎竜イグニス討伐',
    category: '特務',
    desc: 'ワールドボス『獄炎竜イグニス』を1体討伐する',
    targetCount: 1,
    rewardGold: 7500,
    rewardStones: 10,
    rewardMedals: 5,
  },
];

export const ROULETTE_PRIZES: RoulettePrize[] = [
  {
    id: 'r_mythic_scroll',
    tier: '★神話大当たり★',
    name: '古代の確定精錬巻物',
    desc: '武器の精錬段階が即座に +1 上昇 & 精錬魔石 +3',
    goldGain: 0,
    stonesGain: 3,
    atkGain: 0,
    maxHpGain: 0,
    weaponLvGain: 1,
  },
  {
    id: 'r_gold_jackpot',
    tier: '★黄金特賞★',
    name: '王家の黄金財宝箱',
    desc: '5,000 G を即時獲得！',
    goldGain: 5000,
    stonesGain: 1,
    atkGain: 0,
    maxHpGain: 0,
    weaponLvGain: 0,
  },
  {
    id: 'r_stone_bundle',
    tier: '◎一等賞◎',
    name: '星辰の精錬魔石束',
    desc: '精錬魔石 +6個 & 1,500 G を獲得！',
    goldGain: 1500,
    stonesGain: 6,
    atkGain: 0,
    maxHpGain: 0,
    weaponLvGain: 0,
  },
  {
    id: 'r_dragon_elixir',
    tier: '◎英雄賞◎',
    name: '竜騎士の覚醒秘薬',
    desc: '基礎ATKが永久に +20 上昇 & HP/MP全回復！',
    goldGain: 1000,
    stonesGain: 2,
    atkGain: 20,
    maxHpGain: 100,
    weaponLvGain: 0,
  },
];

export const SKILLS: SkillDefinition[] = skillsData.activeSkills.map((s) => ({
  ...s,
  key: s.key as SkillDefinition['key'],
  colorHex: Number(s.colorHex),
}));

export const EXTRA_SKILLS: SkillDefinition[] = (skillsData.extraSkills || []).map((s) => ({
  ...s,
  key: s.key as SkillDefinition['key'],
  colorHex: Number(s.colorHex),
}));

export const ALL_ACTIVE_SKILLS: SkillDefinition[] = [
  ...SKILLS,
  ...EXTRA_SKILLS,
  ...NEW_SKILL_BOOK_SKILLS,
];

export const SKILL_MAX_LEVEL = 10;

export const DEFAULT_EQUIPPED_SKILL_IDS: Record<'1' | '2' | '3' | '4', string> = {
  '1': SKILLS[0].id,
  '2': SKILLS[1].id,
  '3': SKILLS[2].id,
  '4': SKILLS[3].id,
};

export const RECIPES: RecipeDefinition[] = [
  {
    id: 'dragon_steak',
    name: '竜肉の力強壮ステーキ',
    category: 'Cooking',
    requiredMaterial: 'ドラゴンの霜降り肉',
    requiredCount: 1,
    unlockAlchemyLv: 1,
    alchemyExpReward: 35,
    effectText: 'ATK +18 / 会心 +6% & HP全回復',
    healHp: 9999,
    restoreMp: 150,
    buff: { name: '竜肉強壮 (ATK+18/会心+6%)', atkBonus: 18, critBonus: 6 },
  },
  {
    id: 'high_elixir',
    name: '高純度エリクサー',
    category: 'Alchemy',
    requiredMaterial: '生命の薬草',
    requiredCount: 1,
    unlockAlchemyLv: 1,
    alchemyExpReward: 30,
    effectText: 'HP/MP即時全回復 & 聖再生',
    healHp: 9999,
    restoreMp: 9999,
    buff: { name: '聖再生 (ATK+10)', atkBonus: 10, critBonus: 2 },
  },
  {
    id: 'iron_heart_tonic',
    name: '蒼銅の剛躯霊薬',
    category: 'Alchemy',
    requiredMaterial: '青銅の鉱脈',
    requiredCount: 1,
    unlockAlchemyLv: 2,
    alchemyExpReward: 42,
    effectText: 'ATK +24 / 会心 +5% & HP+800回復',
    healHp: 800,
    restoreMp: 200,
    buff: { name: '蒼銅剛躯 (ATK+24/会心+5%)', atkBonus: 24, critBonus: 5 },
  },
  {
    id: 'starlight_draught',
    name: '星辰の覚醒秘薬',
    category: 'Alchemy',
    requiredMaterial: '星辰の魔晶石',
    requiredCount: 1,
    unlockAlchemyLv: 3,
    alchemyExpReward: 55,
    effectText: 'ATK +32 / 会心 +12% 覚醒バフ',
    healHp: 500,
    restoreMp: 9999,
    buff: { name: '星辰覚醒 (ATK+32/会心+12%)', atkBonus: 32, critBonus: 12 },
  },
  {
    id: 'astral_ambrosia',
    name: '星詠みの神聖アンブロシア',
    category: 'Cooking',
    requiredMaterial: 'ドラゴンの霜降り肉',
    requiredCount: 2,
    unlockAlchemyLv: 5,
    alchemyExpReward: 80,
    effectText: 'ATK +48 / 会心 +16% & 完全回復',
    healHp: 9999,
    restoreMp: 9999,
    buff: { name: '神聖饗宴 (ATK+48/会心+16%)', atkBonus: 48, critBonus: 16 },
  },
  {
    id: 'genesis_philosopher_elixir',
    name: '創世賢者の至高エリクサー',
    category: 'Alchemy',
    requiredMaterial: '星辰の魔晶石',
    requiredCount: 2,
    extraMaterials: [{ name: '黄金ローヤルゼリー', count: 1 }],
    unlockAlchemyLv: 7,
    alchemyExpReward: 120,
    effectText: 'ATK +75 / 会心 +22% & HP/MP全快',
    healHp: 9999,
    restoreMp: 9999,
    buff: { name: '賢者の加護 (ATK+75/会心+22%)', atkBonus: 75, critBonus: 22 },
  },
  {
    id: 'royal_honey_elixir',
    name: '黄金ローヤル・極上蜜薬',
    category: 'Alchemy',
    requiredMaterial: '黄金ローヤルゼリー',
    requiredCount: 2,
    extraMaterials: [{ name: '生命の薬草', count: 2 }],
    unlockAlchemyLv: 3,
    alchemyExpReward: 70,
    effectText: 'ATK +42 / 会心 +14% & HP/MP全回復',
    healHp: 9999,
    restoreMp: 9999,
    buff: { name: '黄金蜜の活力 (ATK+42/会心+14%)', atkBonus: 42, critBonus: 14 },
  },
  {
    id: 'spirit_fang_roast',
    name: '霊獣牙と竜肉の秘伝ロースト',
    category: 'Cooking',
    requiredMaterial: '霊獣の魔導牙',
    requiredCount: 2,
    extraMaterials: [
      { name: 'ドラゴンの霜降り肉', count: 2 },
      { name: '野獣の極上剛革', count: 1 },
    ],
    unlockAlchemyLv: 4,
    alchemyExpReward: 95,
    effectText: 'ATK +62 / 会心 +18% & HP全回復',
    healHp: 9999,
    restoreMp: 600,
    buff: { name: '霊獣の咆哮 (ATK+62/会心+18%)', atkBonus: 62, critBonus: 18 },
  },
  {
    id: 'abyssal_nectar_potion',
    name: '深淵聖核の覇王霊酒',
    category: 'Alchemy',
    requiredMaterial: '深淵の錬成核',
    requiredCount: 2,
    extraMaterials: [
      { name: '黄金ローヤルゼリー', count: 2 },
      { name: '古龍の紅蓮聖核', count: 1 },
    ],
    unlockAlchemyLv: 6,
    alchemyExpReward: 150,
    effectText: 'ATK +105 / 会心 +26% & 完全回復',
    healHp: 9999,
    restoreMp: 9999,
    buff: { name: '覇王覚醒 (ATK+105/会心+26%)', atkBonus: 105, critBonus: 26 },
  },
];

export const NORMAL_ATTACK_SKILL: SkillDefinition = {
  ...skillsData.normalAttack,
  key: skillsData.normalAttack.key as SkillDefinition['key'],
  colorHex: Number(skillsData.normalAttack.colorHex),
};

export const COMMAND_COMBOS: CommandComboDefinition[] = skillsData.commandCombos.map((c) => ({
  ...c,
  colorHex: Number(c.colorHex),
}));

export const COMBAT_ITEMS: CombatItemDefinition[] = skillsData.combatItems.map((item) => ({
  ...item,
}));

export const ENCHANT_POOL: EnchantOption[] = armorsData.enchants.map((enc) => ({
  ...enc,
  tier: enc.tier as EnchantOption['tier'],
}));

export const EQUIPMENT_RARITIES: EquipmentRarityInfo[] = armorsData.rarities.map((r) => ({
  ...r,
  id: r.id as EquipmentRarityId,
}));

export function getEquipmentRarityInfo(rarity?: EquipmentRarityId): EquipmentRarityInfo {
  if (!rarity) return EQUIPMENT_RARITIES[0];
  return EQUIPMENT_RARITIES.find((r) => r.id === rarity) || EQUIPMENT_RARITIES[0];
}

const RARITY_FRAME_CLASS_MAP: Record<EquipmentRarityId, string> = {
  E: 'border-slate-600/80 bg-slate-900/75 hover:border-slate-400',
  D: 'border-stone-500/85 bg-stone-900/70 hover:border-stone-300',
  C: 'border-emerald-500/85 bg-emerald-950/40 hover:border-emerald-400',
  B: 'border-teal-400/85 bg-teal-950/40 hover:border-teal-300',
  A: 'border-sky-400/90 bg-sky-950/45 hover:border-sky-300',
  S: 'border-indigo-400/90 bg-indigo-950/50 hover:border-indigo-300',
  SS: 'border-purple-400/90 bg-purple-950/50 hover:border-purple-300',
  SSS: 'border-fuchsia-400/95 bg-fuchsia-950/55 hover:border-fuchsia-300 shadow-[0_0_8px_rgba(232,121,249,0.22)]',
  SSSS: 'border-rose-400/95 bg-rose-950/55 hover:border-rose-300 shadow-[0_0_10px_rgba(251,113,133,0.25)]',
  SSSSS: 'border-orange-400/95 bg-orange-950/55 hover:border-orange-300 shadow-[0_0_12px_rgba(251,146,60,0.28)]',
  レジェンド:
    'border-amber-300 bg-gradient-to-r from-amber-950/75 via-yellow-950/55 to-amber-950/75 hover:border-yellow-200 shadow-[0_0_14px_rgba(251,191,36,0.38)]',
};

export function getEquipmentRarityFrameClass(rarity?: EquipmentRarityId): string {
  const info = getEquipmentRarityInfo(rarity);
  return RARITY_FRAME_CLASS_MAP[info.id] || RARITY_FRAME_CLASS_MAP.E;
}

const RARITY_BORDER_CLASS_MAP: Record<EquipmentRarityId, string> = {
  E: 'border-slate-600/90',
  D: 'border-stone-500/90',
  C: 'border-emerald-500/90',
  B: 'border-teal-400/90',
  A: 'border-sky-400/90',
  S: 'border-indigo-400/90',
  SS: 'border-purple-400/90',
  SSS: 'border-fuchsia-400/95',
  SSSS: 'border-rose-400/95',
  SSSSS: 'border-orange-400/95',
  レジェンド: 'border-amber-300',
};

export function getEquipmentRarityBorderClass(rarity?: EquipmentRarityId): string {
  const info = getEquipmentRarityInfo(rarity);
  return RARITY_BORDER_CLASS_MAP[info.id] || RARITY_BORDER_CLASS_MAP.E;
}

function getRarityWeightPool(
  luckBoost: 'normal' | 'elite' | 'boss' = 'normal'
): Array<{ info: EquipmentRarityInfo; weight: number }> {
  return EQUIPMENT_RARITIES.map((r) => {
    let w = r.weight;
    if (luckBoost === 'elite') {
      // Standard Gacha: lowers E/D slightly while keeping SSS/SSSS/SSSSS/Legend realistically rare (<1% for top tiers!)
      if (r.rankIndex === 0) w = Number((w * 0.45).toFixed(2));
      else if (r.rankIndex === 1) w = Number((w * 0.65).toFixed(2));
      else if (r.rankIndex >= 5 && r.rankIndex <= 7) w = Number((w * 1.45).toFixed(2));
      else if (r.rankIndex >= 8) w = Number((w * 1.35).toFixed(2));
    } else if (luckBoost === 'boss') {
      // High-Grade Mythic Awakening Gacha / Boss Pool: guarantees A+, with sub-1% rates for SSSSS (0.68%) & Legend (0.25%)
      if (r.rankIndex < 4) w = 0;
      else if (r.rankIndex === 4) w = 5200;
      else if (r.rankIndex === 5) w = 2650;
      else if (r.rankIndex === 6) w = 1280;
      else if (r.rankIndex === 7) w = 550;
      else if (r.rankIndex === 8) w = 225;
      else if (r.rankIndex === 9) w = 68;
      else if (r.rankIndex === 10) w = 27;
    }
    return { info: r, weight: w };
  });
}

/**
 * Halved equipment/weapon/accessory drop probability from defeated monsters and bosses
 * to encourage players to gather monster relics and craft authentic equipment.
 */
export function getEquipmentDropChance(params: {
  isBoss?: boolean;
  isMiniBoss?: boolean;
  isDungeonElite?: boolean;
  isRaidBoss?: boolean;
  isInfiniteBoss?: boolean;
  isChristmasBoss?: boolean;
  isEventBoss?: boolean;
}): number {
  if (params.isRaidBoss || params.isInfiniteBoss || params.isChristmasBoss || params.isEventBoss) return 0.36;
  if (params.isMiniBoss) return 0.15;
  if (params.isBoss) return 0.26;
  if (params.isDungeonElite) return 0.08;
  return 0.045;
}

export function rollEquipmentRarity(
  roll0to1: number,
  luckBoost: 'normal' | 'elite' | 'boss' = 'normal'
): EquipmentRarityInfo {
  const pool = getRarityWeightPool(luckBoost).filter((entry) => entry.weight > 0);
  const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let target = Math.max(0, Math.min(0.999999, roll0to1)) * totalWeight;
  for (const entry of pool) {
    if (target < entry.weight) {
      return entry.info;
    }
    target -= entry.weight;
  }
  return pool[pool.length - 1].info;
}

const EQUIPMENT_BASE_NAMES: Record<EquipmentSlot, string[]> = {
  weapon: weaponsData.baseNames,
  head: armorsData.headNames,
  chest: armorsData.chestNames,
  legs: armorsData.legsNames,
  boots: armorsData.bootsNames,
  accessory: armorsData.accessoryNames,
};

const SLOT_MULTIPLIERS: Record<
  EquipmentSlot,
  { atkMult: number; critMult: number; hpMult: number; mpMult: number }
> = {
  weapon: weaponsData.slotMultipliers,
  head: armorsData.slotMultipliers.head,
  chest: armorsData.slotMultipliers.chest,
  legs: armorsData.slotMultipliers.legs,
  boots: armorsData.slotMultipliers.boots,
  accessory: armorsData.slotMultipliers.accessory,
};

export const RARE_STARTER_EXTRA_BONUS_CHANCE = 0.05;
export const EQUIPMENT_EXTRA_BONUS_MIN = 1;
export const EQUIPMENT_EXTRA_BONUS_MAX = 100;

/**
 * Rolls ATK / Crit / HP / MP additional bonus ("追加補正") for equipment and weapons:
 * - E & D rank: NO additional bonus (0/0/0/0), EXCEPT initial-level / starter gear which has a very rare (5%) chance.
 * - C rank and above: random additional bonus per stat strictly in [1, 100], scaling cleanly with rarity tier.
 */
export function rollEquipmentExtraBonus(
  rarityId: EquipmentRarityId,
  options?: { isStarterGear?: boolean; rng?: () => number }
): EquipmentExtraBonus {
  const rInfo = getEquipmentRarityInfo(rarityId);
  const rng = options?.rng ?? Math.random;

  if (rInfo.rankIndex < 2) {
    // E & D rank: normally 0 extra bonus; very rarely grant a small bonus on starter/initial-level gear
    if (options?.isStarterGear && rng() < RARE_STARTER_EXTRA_BONUS_CHANCE) {
      const rollRare = () =>
        Math.max(1, Math.min(15, 1 + Math.floor(rng() * 15)));
      return {
        atk: rollRare(),
        crit: rollRare(),
        hp: rollRare(),
        mp: rollRare(),
        isRareStarterBonus: true,
      };
    }
    return { atk: 0, crit: 0, hp: 0, mp: 0 };
  }

  // C (rank 2) .. Legend (rank 10): strictly 1..100 per stat
  const tierOffset = rInfo.rankIndex - 2; // 0..8
  const minVal = Math.min(82, Math.max(EQUIPMENT_EXTRA_BONUS_MIN, 1 + tierOffset * 10));
  const maxVal = Math.min(EQUIPMENT_EXTRA_BONUS_MAX, Math.max(22, 22 + tierOffset * 10));
  const rollStat = () =>
    Math.max(
      EQUIPMENT_EXTRA_BONUS_MIN,
      Math.min(
        EQUIPMENT_EXTRA_BONUS_MAX,
        minVal + Math.floor(rng() * (maxVal - minVal + 1))
      )
    );

  return {
    atk: rollStat(),
    crit: rollStat(),
    hp: rollStat(),
    mp: rollStat(),
  };
}

export function createEquipmentItem(
  slotInput: EquipmentSlot | 'armor',
  rarityId: EquipmentRarityId,
  baseName?: string,
  obtainedFrom: string = '初期装備',
  variantRoll?: number,
  options?: { rng?: () => number; isStarterGear?: boolean }
): EquipmentItem {
  const slot = normalizeEquipmentSlot(slotInput);
  const rInfo = getEquipmentRarityInfo(rarityId);
  const rng = options?.rng ?? Math.random;
  const slotNames = EQUIPMENT_BASE_NAMES[slot];
  let chosenName = baseName;
  if (!chosenName) {
    // Pick from a tier-appropriate window of the expanded gear catalog so drops & crafting feel varied
    const maxIdx = slotNames.length - 1;
    const center = Math.round((rInfo.rankIndex / (EQUIPMENT_RARITIES.length - 1)) * maxIdx);
    const minBand = Math.max(0, center - 1);
    const maxBand = Math.min(maxIdx, center + 1);
    const roll = variantRoll !== undefined ? Math.max(0, Math.min(0.9999, variantRoll)) : rng();
    const pickIdx = minBand + Math.floor(roll * (maxBand - minBand + 1));
    chosenName = slotNames[Math.min(maxIdx, Math.max(0, pickIdx))];
  }

  const mult = SLOT_MULTIPLIERS[slot];
  // Randomized initial base stats (±20% variance per roll)
  const randFactor = () => 0.8 + rng() * 0.4;
  const baseAtk =
    rInfo.atkBonus > 0
      ? Math.max(1, Math.round(rInfo.atkBonus * mult.atkMult * randFactor()))
      : 0;
  const baseCrit =
    rInfo.critBonus > 0
      ? Math.max(0, Math.round(rInfo.critBonus * mult.critMult * randFactor()))
      : 0;
  const baseHp =
    rInfo.maxHpBonus > 0
      ? Math.max(1, Math.round(rInfo.maxHpBonus * mult.hpMult * randFactor()))
      : 0;
  const baseMp =
    rInfo.maxMpBonus > 0
      ? Math.max(1, Math.round(rInfo.maxMpBonus * mult.mpMult * randFactor()))
      : 0;

  const isStarterGear =
    options?.isStarterGear ?? (obtainedFrom === '初期装備' && rInfo.rankIndex === 0);
  const extraBonus = rollEquipmentExtraBonus(rInfo.id, { isStarterGear, rng });

  return {
    id: `eq_${slot}_${Date.now()}_${Math.floor(rng() * 100000)}`,
    slot,
    baseName: chosenName,
    rarity: rInfo.id,
    baseAtk,
    baseCrit,
    baseHp,
    baseMp,
    extraBonus,
    atkBonus: baseAtk + extraBonus.atk,
    critBonus: baseCrit + extraBonus.crit,
    maxHpBonus: baseHp + extraBonus.hp,
    maxMpBonus: baseMp + extraBonus.mp,
    sellValue: rInfo.sellValue,
    obtainedFrom,
  };
}

export function generateRandomEquipment(
  rollRarity0to1: number,
  rollSlot0to1: number,
  luckBoost: 'normal' | 'elite' | 'boss' = 'normal',
  obtainedFrom: string = 'モンスター討伐ドロップ'
): EquipmentItem {
  const slots = ALL_EQUIPMENT_SLOTS;
  const clampedSlotRoll = Math.max(0, Math.min(0.999999, rollSlot0to1));
  const slot = slots[Math.min(slots.length - 1, Math.floor(clampedSlotRoll * slots.length))];
  const rInfo = rollEquipmentRarity(rollRarity0to1, luckBoost);
  const variantRoll = (clampedSlotRoll * 97 + rollRarity0to1 * 31) % 1;
  return createEquipmentItem(slot, rInfo.id, undefined, obtainedFrom, variantRoll);
}

export const INITIAL_WEAPON_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'weapon',
    weaponsData.initialWeapon.rarity as EquipmentRarityId,
    weaponsData.initialWeapon.baseName,
    weaponsData.initialWeapon.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: weaponsData.initialWeapon.lv,
};

export const INITIAL_HEAD_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'head',
    armorsData.initialHead.rarity as EquipmentRarityId,
    armorsData.initialHead.baseName,
    armorsData.initialHead.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: 0,
};

export const INITIAL_CHEST_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'chest',
    armorsData.initialChest.rarity as EquipmentRarityId,
    armorsData.initialChest.baseName,
    armorsData.initialChest.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: 0,
};

export const INITIAL_LEGS_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'legs',
    armorsData.initialLegs.rarity as EquipmentRarityId,
    armorsData.initialLegs.baseName,
    armorsData.initialLegs.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: 0,
};

export const INITIAL_BOOTS_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'boots',
    armorsData.initialBoots.rarity as EquipmentRarityId,
    armorsData.initialBoots.baseName,
    armorsData.initialBoots.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: 0,
};

export const INITIAL_ARMOR_ITEM: EquipmentItem = INITIAL_CHEST_ITEM;

export const INITIAL_ACCESSORY_ITEM: EquipmentItem = {
  ...createEquipmentItem(
    'accessory',
    armorsData.initialAccessory.rarity as EquipmentRarityId,
    armorsData.initialAccessory.baseName,
    armorsData.initialAccessory.obtainedFrom,
    0.5,
    { rng: () => 0.5, isStarterGear: false }
  ),
  enhanceLv: 0,
};

export function getEquippedItemForSlot(
  player: PlayerState,
  slot: EquipmentSlot
): EquipmentItem | undefined {
  const s = normalizeEquipmentSlot(slot);
  if (s === 'weapon') return player.weaponItem;
  if (s === 'head') return player.headItem;
  if (s === 'chest') return player.chestItem || player.armorItem;
  if (s === 'legs') return player.legsItem;
  if (s === 'boots') return player.bootsItem;
  if (s === 'accessory') return player.accessoryItem;
  return undefined;
}

export function normalizePlayerEquipmentState(player: PlayerState): PlayerState {
  const rawWeapon: EquipmentItem = player.weaponItem
    ? {
        ...player.weaponItem,
        slot: 'weapon',
        baseName: player.weaponName || player.weaponItem.baseName,
        rarity: player.weaponRarity || player.weaponItem.rarity,
        enhanceLv: player.weaponLv ?? player.weaponItem.enhanceLv ?? 0,
        enchants: player.weaponEnchants || player.weaponItem.enchants || [],
      }
    : {
        ...createEquipmentItem(
          'weapon',
          player.weaponRarity || 'E',
          player.weaponName || weaponsData.initialWeapon.baseName,
          '初期装備',
          0.5,
          { rng: () => 0.5, isStarterGear: false }
        ),
        enhanceLv: player.weaponLv ?? 0,
        enchants: player.weaponEnchants || [],
      };
  const rawChest = player.chestItem || player.armorItem || INITIAL_CHEST_ITEM;
  const chestItem: EquipmentItem = {
    ...rawChest,
    slot: 'chest',
    enhanceLv: rawChest.enhanceLv ?? 0,
  };
  const headItem: EquipmentItem = {
    ...(player.headItem || INITIAL_HEAD_ITEM),
    slot: 'head',
    enhanceLv: player.headItem?.enhanceLv ?? 0,
  };
  const legsItem: EquipmentItem = {
    ...(player.legsItem || INITIAL_LEGS_ITEM),
    slot: 'legs',
    enhanceLv: player.legsItem?.enhanceLv ?? 0,
  };
  const bootsItem: EquipmentItem = {
    ...(player.bootsItem || INITIAL_BOOTS_ITEM),
    slot: 'boots',
    enhanceLv: player.bootsItem?.enhanceLv ?? 0,
  };
  const accessoryItem: EquipmentItem = {
    ...(player.accessoryItem || INITIAL_ACCESSORY_ITEM),
    slot: 'accessory',
    enhanceLv: player.accessoryItem?.enhanceLv ?? 0,
  };
  const normalizedBag = (player.equipmentBag || []).map((item) => ({
    ...item,
    slot: normalizeEquipmentSlot(item.slot),
  }));
  return {
    ...player,
    weaponItem: rawWeapon,
    headItem,
    chestItem,
    legsItem,
    bootsItem,
    armorItem: chestItem,
    accessoryItem,
    equipmentBag: normalizedBag,
  };
}

export const DEFAULT_AUTO_SELL_SETTINGS: AutoSellSettings = {
  enabled: false,
  maxRarity: 'D',
  sellEquipment: true,
  sellMonsterDrops: false,
  maxDropTierIndex: 1,
};

export const INITIAL_PLAYER_STATE: PlayerState = {
  name: 'アーク',
  level: 1,
  job: 'パラディン',
  hp: 600,
  maxHp: 600,
  mp: 240,
  maxMp: 240,
  baseAtk: 60,
  crit: 8,
  gold: 1000,
  exp: 0,
  weaponName: weaponsData.initialWeapon.baseName,
  weaponLv: weaponsData.initialWeapon.lv,
  weaponRarity: weaponsData.initialWeapon.rarity as EquipmentRarityId,
  weaponEnchants: [],
  weaponItem: INITIAL_WEAPON_ITEM,
  headItem: INITIAL_HEAD_ITEM,
  chestItem: INITIAL_CHEST_ITEM,
  legsItem: INITIAL_LEGS_ITEM,
  bootsItem: INITIAL_BOOTS_ITEM,
  armorItem: INITIAL_CHEST_ITEM,
  accessoryItem: INITIAL_ACCESSORY_ITEM,
  equipmentBag: [],
  stones: 20,
  equipShards: 15,
  combatItems: {
    item_hi_potion: 3,
    item_ether_tonic: 2,
    item_berserk_horn: 1,
    item_chrono_hourglass: 1,
    item_dragon_bomb: 1,
  },
  infiniteFloor: 1,
  highestInfiniteFloor: 0,
  labyrinthFloor: 1,
  highestLabyrinthFloor: 0,
  labyrinthClearedCount: 0,
  secondLabyrinthFloor: 1,
  highestSecondLabyrinthFloor: 0,
  secondLabyrinthClearedCount: 0,
  santaBossDefeatedCount: 0,
  fulfillmentPts: 40,
  ownedShops: [],
  tradeCompletedCount: 0,
  activeTitle: '新米冒険者',
  activeMount: null,
  activePet: null,
  guildMedals: 2,
  equippedSkillIds: { ...DEFAULT_EQUIPPED_SKILL_IDS },
  skillLevels: {},
  unlockedSkillIds: [...STARTER_SKILL_IDS],
  skillBooks: {},
  alchemyLevel: 1,
  alchemyExp: 0,
  equipmentPresets: [null, null, null],
  autoSellSettings: { ...DEFAULT_AUTO_SELL_SETTINGS },
  allyRoles: {
    ally1: 'vanguard',
    ally2: 'cleric',
    ally3: 'arcanist',
  },
  raidBossRank: 'E',
  colosseumBestWave: 0,
  colosseumClears: 0,
  arenaWins: 0,
  arenaRank: 1,
  casinoCoins: 100,
  casinoTotalSpentCoins: 0,
  casinoTotalWonCoins: 0,
  constellationState: { ...DEFAULT_CONSTELLATION_STATE, nodeRanks: {} },
  treasureHuntState: {
    ...DEFAULT_TREASURE_HUNT_STATE,
    maps: { ...DEFAULT_TREASURE_HUNT_STATE.maps },
  },
  buff: null,
};

/**
 * Generates a fresh starter PlayerState with randomized initial base values on all 6 starter gear slots
 * (plus a very rare 5% chance of starter extra bonus on each initial-level piece).
 */
export function createInitialPlayerState(rng: () => number = Math.random): PlayerState {
  const starterWeapon: EquipmentItem = {
    ...createEquipmentItem(
      'weapon',
      weaponsData.initialWeapon.rarity as EquipmentRarityId,
      weaponsData.initialWeapon.baseName,
      weaponsData.initialWeapon.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: weaponsData.initialWeapon.lv,
  };
  const starterHead: EquipmentItem = {
    ...createEquipmentItem(
      'head',
      armorsData.initialHead.rarity as EquipmentRarityId,
      armorsData.initialHead.baseName,
      armorsData.initialHead.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: 0,
  };
  const starterChest: EquipmentItem = {
    ...createEquipmentItem(
      'chest',
      armorsData.initialChest.rarity as EquipmentRarityId,
      armorsData.initialChest.baseName,
      armorsData.initialChest.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: 0,
  };
  const starterLegs: EquipmentItem = {
    ...createEquipmentItem(
      'legs',
      armorsData.initialLegs.rarity as EquipmentRarityId,
      armorsData.initialLegs.baseName,
      armorsData.initialLegs.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: 0,
  };
  const starterBoots: EquipmentItem = {
    ...createEquipmentItem(
      'boots',
      armorsData.initialBoots.rarity as EquipmentRarityId,
      armorsData.initialBoots.baseName,
      armorsData.initialBoots.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: 0,
  };
  const starterAcc: EquipmentItem = {
    ...createEquipmentItem(
      'accessory',
      armorsData.initialAccessory.rarity as EquipmentRarityId,
      armorsData.initialAccessory.baseName,
      armorsData.initialAccessory.obtainedFrom,
      undefined,
      { rng, isStarterGear: true }
    ),
    enhanceLv: 0,
  };

  const baseState: PlayerState = {
    ...INITIAL_PLAYER_STATE,
    weaponName: starterWeapon.baseName,
    weaponRarity: starterWeapon.rarity,
    weaponLv: 0,
    weaponEnchants: [],
    weaponItem: starterWeapon,
    headItem: starterHead,
    chestItem: starterChest,
    legsItem: starterLegs,
    bootsItem: starterBoots,
    armorItem: starterChest,
    accessoryItem: starterAcc,
    equipmentBag: [],
    combatItems: { ...INITIAL_PLAYER_STATE.combatItems },
    equippedSkillIds: { ...DEFAULT_EQUIPPED_SKILL_IDS },
    skillLevels: {},
    unlockedSkillIds: [...STARTER_SKILL_IDS],
    skillBooks: {},
    equipmentPresets: [null, null, null],
    autoSellSettings: { ...DEFAULT_AUTO_SELL_SETTINGS },
    allyRoles: { ...INITIAL_PLAYER_STATE.allyRoles },
    constellationState: { ...DEFAULT_CONSTELLATION_STATE, nodeRanks: {} },
    treasureHuntState: {
      ...DEFAULT_TREASURE_HUNT_STATE,
      maps: { ...DEFAULT_TREASURE_HUNT_STATE.maps },
    },
  };

  const eqBonuses = computeEquipmentBonuses(baseState);
  const startMaxHp = 600 + eqBonuses.maxHpBonus;
  const startMaxMp = 240 + eqBonuses.maxMpBonus;

  return {
    ...baseState,
    hp: startMaxHp,
    maxHp: startMaxHp,
    mp: startMaxMp,
    maxMp: startMaxMp,
  };
}

export const MAX_GEAR_ENHANCE_LV = 100;
export const EVOLUTION_REQUIRED_ENHANCE_LV = 100;

export function getWeaponAuraInfo(weaponLv: number): {
  name: string;
  colorHex: number;
  opacity: number;
} {
  const matched =
    weaponsData.auraTiers.find((tier) => weaponLv >= tier.minLv) ??
    weaponsData.auraTiers[weaponsData.auraTiers.length - 1];
  return {
    name: matched.name,
    colorHex: Number(matched.colorHex),
    opacity: matched.opacity,
  };
}

export function getEnhanceCost(currentLv: number): { gold: number; stones: number; successRate: number } {
  const clamped = Math.max(0, Math.min(MAX_GEAR_ENHANCE_LV, currentLv));
  const stones = clamped < 15 ? 1 : clamped < 45 ? 2 : clamped < 75 ? 3 : 4;
  const gold =
    clamped < 20
      ? (clamped + 1) * 400
      : Math.round(8000 + (clamped - 19) * 320);
  const successRate =
    clamped < 10
      ? Math.max(55, 100 - clamped * 5)
      : clamped < 40
      ? Math.max(40, Math.round(55 - (clamped - 10) * 0.5))
      : Math.max(30, Math.round(40 - (clamped - 40) * 0.16));
  return {
    gold,
    stones,
    successRate,
  };
}

export function getGearEnhanceLv(player: PlayerState, slotInput: EquipmentSlot | 'armor'): number {
  const slot = normalizeEquipmentSlot(slotInput);
  if (slot === 'weapon') return Math.max(0, Math.min(MAX_GEAR_ENHANCE_LV, player.weaponLv || 0));
  const eq = getEquippedItemForSlot(player, slot);
  return Math.max(0, Math.min(MAX_GEAR_ENHANCE_LV, eq?.enhanceLv || 0));
}

function getSlotEnhanceStatBonus(
  slot: EquipmentSlot,
  enhLv: number
): { atk: number; crit: number; hp: number; mp: number } {
  if (slot === 'weapon') return { atk: enhLv * 25, crit: 0, hp: 0, mp: 0 };
  if (slot === 'head') return { atk: enhLv * 4, crit: Math.floor(enhLv * 0.2), hp: enhLv * 18, mp: enhLv * 6 };
  if (slot === 'chest') return { atk: enhLv * 5, crit: 0, hp: enhLv * 28, mp: enhLv * 4 };
  if (slot === 'legs') return { atk: enhLv * 4, crit: Math.floor(enhLv * 0.15), hp: enhLv * 22, mp: enhLv * 4 };
  if (slot === 'boots') return { atk: enhLv * 5, crit: Math.floor(enhLv * 0.25), hp: enhLv * 16, mp: enhLv * 4 };
  return { atk: enhLv * 10, crit: Math.floor(enhLv * 0.4), hp: 0, mp: enhLv * 10 };
}

export function getGuildRankInfo(medals = 0): {
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  title: string;
  atkBonus: number;
} {
  if (medals >= 12) return { rank: 'S', title: '神話級ギルドマスター', atkBonus: 60 };
  if (medals >= 9) return { rank: 'A', title: '特務ドラゴンスレイヤー', atkBonus: 40 };
  if (medals >= 6) return { rank: 'B', title: '王国筆頭パラディン', atkBonus: 25 };
  if (medals >= 4) return { rank: 'C', title: '熟練ベテラン冒険者', atkBonus: 15 };
  if (medals >= 2) return { rank: 'D', title: '正規ギルド冒険者', atkBonus: 5 };
  return { rank: 'E', title: '見習い冒険者', atkBonus: 0 };
}

export function getPlayerSpeedMultiplier(player: PlayerState): number {
  const mount = player.activeMount ? MOUNTS.find((m) => m.id === player.activeMount) : null;
  const mountBonus = mount ? mount.speedBonusPercent / 100 : 0;
  const astralBonus = computeConstellationBonuses(player).moveSpeedPct / 100;
  return Number((1 + mountBonus + astralBonus).toFixed(3));
}

export function computeEquipmentBonuses(player: PlayerState): {
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
} {
  const weaponRarityInfo = getEquipmentRarityInfo(player.weaponRarity);
  const wItem = player.weaponItem;
  const weaponMatchesItem = Boolean(
    wItem &&
      wItem.rarity === (player.weaponRarity || 'E') &&
      wItem.baseName === player.weaponName
  );
  let atkBonus = weaponMatchesItem
    ? wItem!.atkBonus
    : Math.round(weaponRarityInfo.atkBonus * 1.25);
  let critBonus = weaponMatchesItem
    ? wItem!.critBonus
    : weaponRarityInfo.critBonus;
  let maxHpBonus = weaponMatchesItem
    ? wItem!.maxHpBonus
    : Math.round(weaponRarityInfo.maxHpBonus * 0.5);
  let maxMpBonus = weaponMatchesItem
    ? wItem!.maxMpBonus
    : Math.round(weaponRarityInfo.maxMpBonus * 0.5);

  const allEnchants: EnchantOption[] = [...(player.weaponEnchants || [])];

  const nonWeaponSlots: EquipmentSlot[] = ['head', 'chest', 'legs', 'boots', 'accessory'];
  for (const s of nonWeaponSlots) {
    const eq = getEquippedItemForSlot(player, s);
    if (!eq) continue;
    const enh = getSlotEnhanceStatBonus(s, eq.enhanceLv || 0);
    atkBonus += (eq.atkBonus || 0) + enh.atk;
    critBonus += (eq.critBonus || 0) + enh.crit;
    maxHpBonus += (eq.maxHpBonus || 0) + enh.hp;
    maxMpBonus += (eq.maxMpBonus || 0) + enh.mp;
    if (eq.enchants?.length) {
      allEnchants.push(...eq.enchants);
    }
  }

  atkBonus += allEnchants.reduce((s, e) => s + e.atkBonus, 0);
  critBonus += allEnchants.reduce((s, e) => s + e.critBonus, 0);
  maxHpBonus += allEnchants.reduce((s, e) => s + e.maxHpBonus, 0);
  maxMpBonus += allEnchants.reduce((s, e) => s + e.maxMpBonus, 0);

  return { atkBonus, critBonus, maxHpBonus, maxMpBonus };
}

export interface EquippedSlotStatSummary {
  slot: EquipmentSlot;
  name: string;
  rarityInfo: EquipmentRarityInfo;
  enhanceLv: number;
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  extraBonus?: EquipmentExtraBonus;
  enchants: EnchantOption[];
}

export function getEquippedSlotStatSummary(
  player: PlayerState,
  slotInput: EquipmentSlot | 'armor'
): EquippedSlotStatSummary {
  const slot = normalizeEquipmentSlot(slotInput);
  if (slot === 'weapon') {
    const rarityInfo = getEquipmentRarityInfo(player.weaponRarity);
    const enchants = player.weaponEnchants || [];
    const encAtk = enchants.reduce((s, e) => s + e.atkBonus, 0);
    const encCrit = enchants.reduce((s, e) => s + e.critBonus, 0);
    const encHp = enchants.reduce((s, e) => s + e.maxHpBonus, 0);
    const encMp = enchants.reduce((s, e) => s + e.maxMpBonus, 0);
    const wItem = player.weaponItem;
    const weaponMatchesItem = Boolean(
      wItem &&
        wItem.rarity === (player.weaponRarity || 'E') &&
        wItem.baseName === player.weaponName
    );
    const baseWAtk = weaponMatchesItem ? wItem!.atkBonus : Math.round(rarityInfo.atkBonus * 1.25);
    const baseWCrit = weaponMatchesItem ? wItem!.critBonus : rarityInfo.critBonus;
    const baseWHp = weaponMatchesItem ? wItem!.maxHpBonus : Math.round(rarityInfo.maxHpBonus * 0.5);
    const baseWMp = weaponMatchesItem ? wItem!.maxMpBonus : Math.round(rarityInfo.maxMpBonus * 0.5);
    return {
      slot: 'weapon',
      name: player.weaponName,
      rarityInfo,
      enhanceLv: player.weaponLv,
      atkBonus: baseWAtk + player.weaponLv * 25 + encAtk,
      critBonus: baseWCrit + encCrit,
      maxHpBonus: baseWHp + encHp,
      maxMpBonus: baseWMp + encMp,
      extraBonus: weaponMatchesItem ? wItem!.extraBonus : undefined,
      enchants,
    };
  }

  const eq = getEquippedItemForSlot(player, slot);
  const meta = EQUIPMENT_SLOT_META[slot];
  const rarityInfo = getEquipmentRarityInfo(eq?.rarity);
  const enhLv = eq?.enhanceLv || 0;
  const enh = getSlotEnhanceStatBonus(slot, enhLv);
  const enchants = eq?.enchants || [];
  const encAtk = enchants.reduce((s, e) => s + e.atkBonus, 0);
  const encCrit = enchants.reduce((s, e) => s + e.critBonus, 0);
  const encHp = enchants.reduce((s, e) => s + e.maxHpBonus, 0);
  const encMp = enchants.reduce((s, e) => s + e.maxMpBonus, 0);

  return {
    slot,
    name: eq?.baseName || meta.defaultName,
    rarityInfo,
    enhanceLv: enhLv,
    atkBonus: (eq?.atkBonus || 0) + enh.atk + encAtk,
    critBonus: (eq?.critBonus || 0) + enh.crit + encCrit,
    maxHpBonus: (eq?.maxHpBonus || 0) + enh.hp + encHp,
    maxMpBonus: (eq?.maxMpBonus || 0) + enh.mp + encMp,
    extraBonus: eq?.extraBonus,
    enchants,
  };
}

export function getActiveJobModifier(jobName: string): {
  atkMult: number;
  critBonus: number;
  hpBonus: number;
  mpBonus: number;
} {
  const found = PLAYER_JOB_DEFINITIONS.find((j) => j.name === jobName);
  if (!found) return { atkMult: 1.0, critBonus: 0, hpBonus: 0, mpBonus: 0 };
  return {
    atkMult: found.atkMult,
    critBonus: found.critBonus,
    hpBonus: found.hpBonus,
    mpBonus: found.mpBonus,
  };
}

export function computeTotalAtk(player: PlayerState): number {
  const titleObj = TITLES.find((t) => t.name === player.activeTitle);
  const titleAtk = titleObj ? titleObj.atkBonus : 0;
  const weaponAtk = player.weaponLv * 25;
  const buffAtk = player.buff ? player.buff.atkBonus : 0;
  const mountObj = player.activeMount ? MOUNTS.find((m) => m.id === player.activeMount) : null;
  const mountAtk = mountObj ? mountObj.atkBonus : 0;
  const petObj = player.activePet ? SPIRIT_PETS.find((p) => p.id === player.activePet) : null;
  const petAtk = petObj ? petObj.atkBonus : 0;
  const eqBonuses = computeEquipmentBonuses(player);
  const jobMod = getActiveJobModifier(player.job);
  const astral = computeConstellationBonuses(player);
  const sum =
    player.baseAtk +
    titleAtk +
    weaponAtk +
    buffAtk +
    mountAtk +
    petAtk +
    eqBonuses.atkBonus;
  return Math.round(sum * jobMod.atkMult * (1 + astral.atkPct / 100));
}

export function computeTotalCrit(player: PlayerState): number {
  const titleObj = TITLES.find((t) => t.name === player.activeTitle);
  const titleCrit = titleObj ? titleObj.critBonus : 0;
  const buffCrit = player.buff ? player.buff.critBonus : 0;
  const mountObj = player.activeMount ? MOUNTS.find((m) => m.id === player.activeMount) : null;
  const mountCrit = mountObj ? mountObj.critBonus : 0;
  const petObj = player.activePet ? SPIRIT_PETS.find((p) => p.id === player.activePet) : null;
  const petCrit = petObj ? petObj.critBonus : 0;
  const eqBonuses = computeEquipmentBonuses(player);
  const jobMod = getActiveJobModifier(player.job);
  const astral = computeConstellationBonuses(player);
  return Math.min(
    100,
    Math.round(
      player.crit +
        titleCrit +
        buffCrit +
        mountCrit +
        petCrit +
        eqBonuses.critBonus +
        jobMod.critBonus +
        astral.critBonus
    )
  );
}

export function attemptGearEnhance(
  player: PlayerState,
  slotInput: EquipmentSlot | 'armor',
  randomRoll0to100: number,
  isSweetSpot: boolean = false
): {
  updatedPlayer: PlayerState;
  status: 'max_level' | 'insufficient_resources' | 'success' | 'failed';
  newLv: number;
  message: string;
} {
  const slot = normalizeEquipmentSlot(slotInput);
  const currentLv = getGearEnhanceLv(player, slot);
  const equippedItem = slot === 'weapon' ? undefined : getEquippedItemForSlot(player, slot);
  const slotMeta = EQUIPMENT_SLOT_META[slot];
  const slotName = slot === 'weapon' ? player.weaponName : (equippedItem?.baseName || slotMeta.defaultName);
  const slotLabel = slotMeta.label;

  if (currentLv >= MAX_GEAR_ENHANCE_LV) {
    return {
      updatedPlayer: player,
      status: 'max_level',
      newLv: currentLv,
      message: `${slotName}は既に最高段階 (+${MAX_GEAR_ENHANCE_LV}) に到達しています。`,
    };
  }
  const cost = getEnhanceCost(currentLv);
  if (player.gold < cost.gold || player.stones < cost.stones) {
    return {
      updatedPlayer: player,
      status: 'insufficient_resources',
      newLv: currentLv,
      message: `強化には ${cost.gold.toLocaleString()} G と 精錬魔石 ${cost.stones} 個が必要です。`,
    };
  }

  const effectiveRate = Math.min(100, cost.successRate + (isSweetSpot ? 25 : 0));
  const isSuccess = randomRoll0to100 <= effectiveRate;
  const nextLv = isSuccess ? currentLv + 1 : currentLv;
  const refundGold = isSuccess && isSweetSpot ? Math.round(cost.gold * 0.25) : 0;
  const prevBonuses = computeEquipmentBonuses(player);

  let updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - cost.gold + refundGold,
    stones: player.stones - cost.stones,
  };

  if (slot === 'weapon') {
    updatedPlayer.weaponLv = nextLv;
  } else if (slot === 'head') {
    const base = updatedPlayer.headItem || INITIAL_HEAD_ITEM;
    updatedPlayer.headItem = { ...base, slot: 'head', enhanceLv: nextLv };
  } else if (slot === 'chest') {
    const base = updatedPlayer.chestItem || updatedPlayer.armorItem || INITIAL_CHEST_ITEM;
    const nextChest = { ...base, slot: 'chest' as const, enhanceLv: nextLv };
    updatedPlayer.chestItem = nextChest;
    updatedPlayer.armorItem = nextChest;
  } else if (slot === 'legs') {
    const base = updatedPlayer.legsItem || INITIAL_LEGS_ITEM;
    updatedPlayer.legsItem = { ...base, slot: 'legs', enhanceLv: nextLv };
  } else if (slot === 'boots') {
    const base = updatedPlayer.bootsItem || INITIAL_BOOTS_ITEM;
    updatedPlayer.bootsItem = { ...base, slot: 'boots', enhanceLv: nextLv };
  } else if (slot === 'accessory') {
    const base = updatedPlayer.accessoryItem || INITIAL_ACCESSORY_ITEM;
    updatedPlayer.accessoryItem = { ...base, slot: 'accessory', enhanceLv: nextLv };
  }

  if (isSuccess && slot !== 'weapon') {
    const nextBonuses = computeEquipmentBonuses(updatedPlayer);
    const hpDiff = nextBonuses.maxHpBonus - prevBonuses.maxHpBonus;
    const mpDiff = nextBonuses.maxMpBonus - prevBonuses.maxMpBonus;
    const updatedMaxHp = Math.max(500, updatedPlayer.maxHp + hpDiff);
    const updatedMaxMp = Math.max(200, updatedPlayer.maxMp + mpDiff);
    updatedPlayer = {
      ...updatedPlayer,
      maxHp: updatedMaxHp,
      hp: Math.min(updatedMaxHp, updatedPlayer.hp + Math.max(0, hpDiff)),
      maxMp: updatedMaxMp,
      mp: Math.min(updatedMaxMp, updatedPlayer.mp + Math.max(0, mpDiff)),
    };
  }

  const sweetPrefix = isSweetSpot ? '【神匠ハンマー命中！(成功率+25%)】' : '';

  return {
    updatedPlayer,
    status: isSuccess ? 'success' : 'failed',
    newLv: nextLv,
    message: isSuccess
      ? `${sweetPrefix}${slotLabel}強化成功！『${slotName}』が +${nextLv} に到達しました！${
          refundGold > 0 ? ` (神匠ボーナス +${refundGold.toLocaleString()} G 還元)` : ''
        }`
      : `${sweetPrefix}${slotLabel}強化失敗…『${slotName}』の段階 (+${currentLv}) は維持されました。`,
  };
}

export function attemptWeaponEnhance(
  player: PlayerState,
  randomRoll0to100: number,
  isSweetSpot: boolean = false
): {
  updatedPlayer: PlayerState;
  status: 'max_level' | 'insufficient_resources' | 'success' | 'failed';
  message: string;
} {
  const res = attemptGearEnhance(player, 'weapon', randomRoll0to100, isSweetSpot);
  return {
    updatedPlayer: res.updatedPlayer,
    status: res.status,
    message: res.message,
  };
}

export function getSkillLevel(player: PlayerState, skillId: string): number {
  const raw = player.skillLevels?.[skillId] ?? 1;
  return Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.floor(raw)));
}

export function getEffectiveSkillStats(
  player: PlayerState,
  skill: SkillDefinition
): {
  level: number;
  baseDmg: number;
  staggerDmg: number;
  cooldownSec: number;
  healAmount: number;
  radius: number;
  mpCost: number;
  dmgMult: number;
} {
  const level = getSkillLevel(player, skill.id);
  const astral = computeConstellationBonuses(player);
  const dmgMult = Number((1 + (level - 1) * 0.14).toFixed(2));
  const staggerMult = (1 + (level - 1) * 0.08) * (1 + astral.staggerPct / 100);
  const healMult = (1 + (level - 1) * 0.12) * (1 + astral.healPowerPct / 100);
  const cdReduction = Math.min(0.55, (level - 1) * 0.035 + astral.cooldownReductionPct / 100);
  const radiusBonus = Math.floor((level - 1) / 3) * 0.3;

  return {
    level,
    baseDmg: Math.round(skill.baseDmg * dmgMult),
    staggerDmg: Math.round(skill.staggerDmg * staggerMult),
    cooldownSec:
      skill.id === NORMAL_ATTACK_SKILL.id
        ? skill.cooldownSec
        : skill.cooldownSec > 0
        ? Number(Math.max(0.4, skill.cooldownSec * (1 - cdReduction)).toFixed(2))
        : 0,
    healAmount: skill.healAmount ? Math.round(skill.healAmount * healMult) : 0,
    radius: Number((skill.radius + radiusBonus).toFixed(1)),
    mpCost: skill.mpCost,
    dmgMult,
  };
}

export function getEquippedSkills(player: PlayerState): SkillDefinition[] {
  const slots: Array<'1' | '2' | '3' | '4'> = ['1', '2', '3', '4'];
  const map = player.equippedSkillIds || DEFAULT_EQUIPPED_SKILL_IDS;
  return slots.map((slot, idx) => {
    const targetId = map[slot] || DEFAULT_EQUIPPED_SKILL_IDS[slot];
    const found =
      ALL_ACTIVE_SKILLS.find((s) => s.id === targetId) || SKILLS[idx];
    return {
      ...found,
      key: slot,
    };
  });
}

export function changeEquippedSkill(
  player: PlayerState,
  slot: '1' | '2' | '3' | '4',
  newSkillId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  swappedWithSlot?: '1' | '2' | '3' | '4';
  message: string;
} {
  const targetSkill = ALL_ACTIVE_SKILLS.find((s) => s.id === newSkillId);
  if (!targetSkill) {
    return {
      success: false,
      updatedPlayer: player,
      message: '指定されたスキルが見つかりません。',
    };
  }

  if (!isSkillUnlocked(player, newSkillId)) {
    return {
      success: false,
      updatedPlayer: player,
      message: `【${targetSkill.name}】は未習得です。スキルブックを入手して習得してください。`,
    };
  }

  const currentMap: Record<'1' | '2' | '3' | '4', string> = {
    ...DEFAULT_EQUIPPED_SKILL_IDS,
    ...(player.equippedSkillIds || {}),
  };

  if (currentMap[slot] === newSkillId) {
    return {
      success: true,
      updatedPlayer: player,
      message: `【${targetSkill.name}】はすでにスロット[${slot}]にセットされています。`,
    };
  }

  const prevSkillIdInSlot = currentMap[slot];
  const slots: Array<'1' | '2' | '3' | '4'> = ['1', '2', '3', '4'];
  const existingOtherSlot = slots.find((s) => s !== slot && currentMap[s] === newSkillId);

  const nextMap = { ...currentMap };
  nextMap[slot] = newSkillId;
  if (existingOtherSlot) {
    nextMap[existingOtherSlot] = prevSkillIdInSlot;
  }

  const updatedPlayer: PlayerState = {
    ...player,
    equippedSkillIds: nextMap,
  };

  return {
    success: true,
    updatedPlayer,
    swappedWithSlot: existingOtherSlot,
    message: existingOtherSlot
      ? `スロット[${slot}]とスロット[${existingOtherSlot}]を入れ替え、【${targetSkill.fullName}】をスロット[${slot}]にセットしました！`
      : `スロット[${slot}]を【${targetSkill.fullName}】に変更しました！`,
  };
}

export function getSkillEnhanceCost(currentLv: number): {
  goldCost: number;
  stoneCost: number;
  isMax: boolean;
} {
  const lv = Math.max(1, Math.floor(currentLv));
  if (lv >= SKILL_MAX_LEVEL) {
    return { goldCost: 0, stoneCost: 0, isMax: true };
  }
  return {
    goldCost: lv * 350,
    stoneCost: Math.max(1, Math.ceil(lv / 2)),
    isMax: false,
  };
}

export function enhancePlayerSkill(
  player: PlayerState,
  skillId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  newLevel: number;
  message: string;
} {
  const skillDef =
    skillId === NORMAL_ATTACK_SKILL.id
      ? NORMAL_ATTACK_SKILL
      : ALL_ACTIVE_SKILLS.find((s) => s.id === skillId);

  if (!skillDef) {
    return {
      success: false,
      updatedPlayer: player,
      newLevel: 1,
      message: '強化対象のスキルが見つかりません。',
    };
  }

  if (!isSkillUnlocked(player, skillId)) {
    return {
      success: false,
      updatedPlayer: player,
      newLevel: 1,
      message: `【${skillDef.name}】は未習得のため強化できません。スキルブックを入手して習得してください。`,
    };
  }

  const currentLv = getSkillLevel(player, skillId);
  const cost = getSkillEnhanceCost(currentLv);
  if (cost.isMax) {
    return {
      success: false,
      updatedPlayer: player,
      newLevel: currentLv,
      message: `【${skillDef.name}】はすでに最大レベル (Lv.${SKILL_MAX_LEVEL}) です！`,
    };
  }

  if (player.gold < cost.goldCost || player.stones < cost.stoneCost) {
    return {
      success: false,
      updatedPlayer: player,
      newLevel: currentLv,
      message: `スキル強化コスト不足！ (${cost.goldCost.toLocaleString()} G & 精錬魔石 ${cost.stoneCost} 個が必要です)`,
    };
  }

  const nextLv = currentLv + 1;
  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - cost.goldCost,
    stones: player.stones - cost.stoneCost,
    skillLevels: {
      ...(player.skillLevels || {}),
      [skillId]: nextLv,
    },
  };

  return {
    success: true,
    updatedPlayer,
    newLevel: nextLv,
    message: `⚡ スキル強化成功！【${skillDef.fullName}】が Lv.${nextLv} に到達！（威力/体幹/CT短縮が向上）`,
  };
}

export function addSkillBookToPlayer(
  player: PlayerState,
  skillId: string,
  count: number = 1
): PlayerState {
  const safeCount = Math.max(1, Math.floor(count));
  const current = player.skillBooks?.[skillId] || 0;
  return {
    ...player,
    skillBooks: {
      ...(player.skillBooks || {}),
      [skillId]: current + safeCount,
    },
  };
}

export function learnSkillFromBook(
  player: PlayerState,
  skillId: string
): {
  success: boolean;
  alreadyUnlocked: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  const book = SKILL_BOOK_BY_ID[skillId];
  if (!book) {
    return {
      success: false,
      alreadyUnlocked: false,
      updatedPlayer: player,
      message: '指定されたスキルブックが見つかりません。',
    };
  }

  const ownedCount = player.skillBooks?.[skillId] || 0;
  if (ownedCount < 1) {
    return {
      success: false,
      alreadyUnlocked: false,
      updatedPlayer: player,
      message: `${book.bookName} を所持していません。モンスターやボス討伐でドロップを狙いましょう！`,
    };
  }

  const nextBooks: Record<string, number> = { ...(player.skillBooks || {}) };
  if (ownedCount <= 1) {
    delete nextBooks[skillId];
  } else {
    nextBooks[skillId] = ownedCount - 1;
  }

  if (isSkillUnlocked(player, skillId)) {
    const updatedPlayer: PlayerState = {
      ...player,
      skillBooks: nextBooks,
      stones: player.stones + 2,
      gold: player.gold + 300,
    };
    return {
      success: true,
      alreadyUnlocked: true,
      updatedPlayer,
      message: `📖 習得済みの ${book.bookName} を研究分解しました！（精錬魔石 +2 / +300 G）`,
    };
  }

  const nextUnlocked = Array.from(new Set([...getUnlockedSkillIds(player), skillId]));
  const updatedPlayer: PlayerState = {
    ...player,
    unlockedSkillIds: nextUnlocked,
    skillBooks: nextBooks,
  };

  return {
    success: true,
    alreadyUnlocked: false,
    updatedPlayer,
    message: `📖 新スキル習得！【${book.skill.name}（${book.skill.fullName}）】がスキルチェンジ＆強化で使用可能になりました！`,
  };
}

export function calculateSkillDamage(
  player: PlayerState,
  skill: SkillDefinition,
  comboCount: number,
  isStaggeredTarget: boolean = false,
  weather: WeatherType = 'sunny'
): {
  damage: number;
  comboMultiplier: number;
  weatherMultiplier: number;
  weatherBonusLabel: string | null;
  skillLevel: number;
} {
  const totalAtk = computeTotalAtk(player);
  const effStats = getEffectiveSkillStats(player, skill);
  const comboMultiplier = 1 + Math.min(comboCount, 10) * 0.05;
  const staggerMultiplier = isStaggeredTarget ? 1.5 : 1.0;
  const weatherMod = getWeatherSkillBonus(weather, skill.id);
  const raw =
    (effStats.baseDmg + totalAtk + player.weaponLv * 10) *
    comboMultiplier *
    staggerMultiplier *
    weatherMod.damageMultiplier;
  return {
    damage: Math.round(raw),
    comboMultiplier: Number(comboMultiplier.toFixed(2)),
    weatherMultiplier: weatherMod.damageMultiplier,
    weatherBonusLabel: weatherMod.bonusLabel,
    skillLevel: effStats.level,
  };
}

export function calculatePartyBonus(partySize: number): { expMultiplier: number; goldMultiplier: number } {
  if (partySize >= 2) {
    return { expMultiplier: 1.25, goldMultiplier: 1.15 };
  }
  return { expMultiplier: 1.0, goldMultiplier: 1.0 };
}

export function craftRecipe(
  player: PlayerState,
  materials: Record<string, number>,
  recipe: RecipeDefinition,
  isSweetSpot: boolean = false
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  alchemyGained?: number;
  message: string;
} {
  const curAlchemyLv = player.alchemyLevel || 1;
  const reqAlchemyLv = recipe.unlockAlchemyLv || 1;
  if (curAlchemyLv < reqAlchemyLv) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `錬金術Lv.${reqAlchemyLv}以上で解放されるレシピです（現在 Lv.${curAlchemyLv}）。フィールド採取や調合で熟練度を上げましょう！`,
    };
  }

  const requiredList: Array<{ name: string; count: number }> = [
    { name: recipe.requiredMaterial, count: recipe.requiredCount },
    ...(recipe.extraMaterials || []),
  ];
  for (const req of requiredList) {
    const owned = materials[req.name] || 0;
    if (owned < req.count) {
      return {
        success: false,
        updatedPlayer: player,
        updatedMaterials: materials,
        message: `素材【${req.name}】が足りません（所持 ${owned} / 必要 ${req.count}）。フィールド採取やモンスター討伐で集めましょう！`,
      };
    }
  }

  const updatedMaterials = { ...materials };
  for (const req of requiredList) {
    updatedMaterials[req.name] = Math.max(0, (updatedMaterials[req.name] || 0) - req.count);
  }

  const enhancedBuff = recipe.buff
    ? {
        name: isSweetSpot ? `★極上·${recipe.buff.name}` : recipe.buff.name,
        atkBonus: isSweetSpot ? Math.round(recipe.buff.atkBonus * 1.5) : recipe.buff.atkBonus,
        critBonus: isSweetSpot ? recipe.buff.critBonus + 4 : recipe.buff.critBonus,
      }
    : player.buff;

  const nextMaxHp = isSweetSpot ? player.maxHp + 40 : player.maxHp;
  const expGain = (recipe.alchemyExpReward || 30) + (isSweetSpot ? 25 : 0);

  const playerWithCraft: PlayerState = {
    ...player,
    maxHp: nextMaxHp,
    hp: Math.min(nextMaxHp, player.hp + recipe.healHp),
    mp: Math.min(player.maxMp, player.mp + recipe.restoreMp),
    buff: enhancedBuff,
  };

  const alchemyRes = grantAlchemyExp(playerWithCraft, expGain);

  return {
    success: true,
    updatedPlayer: alchemyRes.updatedPlayer,
    updatedMaterials,
    alchemyGained: expGain,
    message: isSweetSpot
      ? `【極上火力大成功！】『${recipe.name}』を完璧な火加減で仕上げました！ (バフ効果1.5倍 & 最大HP+40 / 錬金熟練度 +${expGain})`
      : `【${recipe.name}】を調理・調合しました！ (${recipe.effectText} / 錬金熟練度 +${expGain})`,
  };
}

export function resolveFishingCatch(
  player: PlayerState,
  isSweetSpot: boolean,
  roll0to1: number,
  fishingStreak: number = player.fishingStreak || 0
): {
  fish: FishDefinition;
  updatedPlayer: PlayerState;
  nextStreak: number;
  streakBonusPercent: number;
  message: string;
} {
  const safeStreak = Math.max(0, Math.floor(fishingStreak || 0));
  const streakBoost = Math.min(0.35, safeStreak * 0.04); // +4% per consecutive catch, up to +35%
  const boostedRoll = Math.min(0.999, Math.max(0, roll0to1 + streakBoost));

  let index = 0;
  if (isSweetSpot) {
    if (boostedRoll > 0.65) index = 4; // ancient_coelacanth
    else if (boostedRoll > 0.3) index = 3; // starlight_oarfish
    else index = 2; // moon_jelly
  } else {
    if (boostedRoll > 0.85) index = 3;
    else if (boostedRoll > 0.55) index = 2;
    else if (boostedRoll > 0.28) index = 1;
    else index = 0;
  }

  const fish = FISH_SPECIES[index];
  const nextStreak = safeStreak + 1;
  const streakBonusPercent = Math.round(streakBoost * 100);
  const nextMaxHp = player.maxHp + fish.maxHpBonus;
  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + fish.goldValue,
    stones: player.stones + fish.stoneReward,
    baseAtk: player.baseAtk + fish.atkBonus,
    maxHp: nextMaxHp,
    hp: Math.min(nextMaxHp, player.hp + fish.maxHpBonus + 200),
    mp: player.maxMp,
    fishingStreak: nextStreak,
  };

  const bonusParts = [`+${fish.goldValue.toLocaleString()} G`, `魔石+${fish.stoneReward}`];
  if (fish.atkBonus > 0) bonusParts.push(`永久ATK+${fish.atkBonus}`);
  if (fish.maxHpBonus > 0) bonusParts.push(`永久HP+${fish.maxHpBonus}`);
  if (nextStreak >= 2) bonusParts.push(`${nextStreak}連続ヒット(希少魚+${Math.min(35, nextStreak * 4)}%)`);

  return {
    fish,
    updatedPlayer,
    nextStreak,
    streakBonusPercent,
    message: `${isSweetSpot ? '【神業フッキング！】' : ''}星見の泉で ${fish.rarity}『${fish.name}』を釣り上げました！ (${bonusParts.join(' / ')})`,
  };
}

export function spinAstralRoulette(
  player: PlayerState,
  roll0to1: number
): {
  success: boolean;
  prize: RoulettePrize | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const spinCostGold = 1000;
  if (player.gold < spinCostGold) {
    return {
      success: false,
      prize: null,
      updatedPlayer: player,
      message: '星辰ルーレットを回すためのゴールド (1,000 G) が不足しています。',
    };
  }

  const idx = Math.min(ROULETTE_PRIZES.length - 1, Math.floor(roll0to1 * ROULETTE_PRIZES.length));
  const prize = ROULETTE_PRIZES[idx];
  const nextMaxHp = player.maxHp + prize.maxHpGain;
  const nextWeaponLv = Math.min(MAX_GEAR_ENHANCE_LV, player.weaponLv + prize.weaponLvGain);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - spinCostGold + prize.goldGain,
    stones: player.stones + prize.stonesGain,
    baseAtk: player.baseAtk + prize.atkGain,
    maxHp: nextMaxHp,
    hp: nextMaxHp,
    mp: player.maxMp,
    weaponLv: nextWeaponLv,
  };

  return {
    success: true,
    prize,
    updatedPlayer,
    message: `【星辰ルーレット】${prize.tier}『${prize.name}』が当選しました！ (${prize.desc})`,
  };
}

export function equipItemToPlayer(
  player: PlayerState,
  itemInput: EquipmentItem
): {
  updatedPlayer: PlayerState;
  message: string;
} {
  const slot = normalizeEquipmentSlot(itemInput.slot);
  const item: EquipmentItem = { ...itemInput, slot };
  const prevBonuses = computeEquipmentBonuses(player);
  const bag = (player.equipmentBag || []).filter((e) => e.id !== item.id);

  let nextPlayer: PlayerState = {
    ...player,
    equipmentBag: bag,
  };

  if (slot === 'weapon') {
    const oldWeaponItem: EquipmentItem = player.weaponItem
      ? {
          ...player.weaponItem,
          slot: 'weapon',
          baseName: player.weaponName,
          rarity: player.weaponRarity || player.weaponItem.rarity,
          enhanceLv: player.weaponLv,
          enchants: player.weaponEnchants || [],
        }
      : {
          ...createEquipmentItem(
            'weapon',
            player.weaponRarity || 'E',
            player.weaponName,
            '装備変更保管'
          ),
          enhanceLv: player.weaponLv,
          enchants: player.weaponEnchants || [],
        };
    nextPlayer = {
      ...nextPlayer,
      weaponName: item.baseName,
      weaponRarity: item.rarity,
      weaponLv: item.enhanceLv ?? 0,
      weaponEnchants: item.enchants || [],
      weaponItem: { ...item, slot: 'weapon', enhanceLv: item.enhanceLv ?? 0 },
      equipmentBag: [oldWeaponItem, ...bag].slice(0, 36),
    };
  } else if (slot === 'head') {
    const oldHead = player.headItem;
    nextPlayer = {
      ...nextPlayer,
      headItem: { ...item, slot: 'head', enhanceLv: item.enhanceLv ?? 0 },
      equipmentBag: oldHead ? [oldHead, ...bag].slice(0, 36) : bag,
    };
  } else if (slot === 'chest') {
    const oldChest = player.chestItem || player.armorItem;
    const nextChest: EquipmentItem = { ...item, slot: 'chest', enhanceLv: item.enhanceLv ?? 0 };
    nextPlayer = {
      ...nextPlayer,
      chestItem: nextChest,
      armorItem: nextChest,
      equipmentBag: oldChest ? [{ ...oldChest, slot: 'chest' as const }, ...bag].slice(0, 36) : bag,
    };
  } else if (slot === 'legs') {
    const oldLegs = player.legsItem;
    nextPlayer = {
      ...nextPlayer,
      legsItem: { ...item, slot: 'legs', enhanceLv: item.enhanceLv ?? 0 },
      equipmentBag: oldLegs ? [oldLegs, ...bag].slice(0, 36) : bag,
    };
  } else if (slot === 'boots') {
    const oldBoots = player.bootsItem;
    nextPlayer = {
      ...nextPlayer,
      bootsItem: { ...item, slot: 'boots', enhanceLv: item.enhanceLv ?? 0 },
      equipmentBag: oldBoots ? [oldBoots, ...bag].slice(0, 36) : bag,
    };
  } else {
    const oldAcc = player.accessoryItem;
    nextPlayer = {
      ...nextPlayer,
      accessoryItem: { ...item, slot: 'accessory', enhanceLv: item.enhanceLv ?? 0 },
      equipmentBag: oldAcc ? [oldAcc, ...bag].slice(0, 36) : bag,
    };
  }

  const nextBonuses = computeEquipmentBonuses(nextPlayer);
  const hpDiff = nextBonuses.maxHpBonus - prevBonuses.maxHpBonus;
  const mpDiff = nextBonuses.maxMpBonus - prevBonuses.maxMpBonus;

  const updatedMaxHp = Math.max(500, player.maxHp + hpDiff);
  const updatedMaxMp = Math.max(200, player.maxMp + mpDiff);

  nextPlayer = {
    ...nextPlayer,
    maxHp: updatedMaxHp,
    hp: Math.min(updatedMaxHp, Math.max(1, player.hp + Math.max(0, hpDiff))),
    maxMp: updatedMaxMp,
    mp: Math.min(updatedMaxMp, Math.max(0, player.mp + Math.max(0, mpDiff))),
  };

  const slotLabel = getEquipmentSlotLabel(slot);

  return {
    updatedPlayer: nextPlayer,
    message: `【${slotLabel}装備】レアリティ≪${item.rarity}≫『${item.baseName}』を装着しました！ (ATK+${item.atkBonus} / 会心+${item.critBonus}% / HP+${item.maxHpBonus} / MP+${item.maxMpBonus})`,
  };
}

export function getEquipmentGachaCost(
  isHighGrade: boolean,
  difficulty: DifficultyId = 'normal'
): { goldCost: number; stoneCost: number } {
  // Higher base prices than before, scaled by difficulty
  const diffMultMap: Record<DifficultyId, number> = {
    story: 0.85,
    normal: 1.0,
    hard: 1.4,
    hell: 2.0,
  };
  const mult = diffMultMap[difficulty] || 1.0;
  const baseGold = isHighGrade ? 4800 : 1600;
  const baseStone = isHighGrade ? 3 : 1;
  return {
    goldCost: Math.round(baseGold * mult),
    stoneCost: difficulty === 'hell' ? baseStone + 1 : baseStone,
  };
}

export function getRarityProbabilities(
  luckBoost: 'normal' | 'elite' | 'boss' = 'normal'
): Array<{ id: EquipmentRarityId; label: string; percent: string; rawPercent: number; badgeClass: string }> {
  const pool = getRarityWeightPool(luckBoost);
  const total = pool.reduce((s, e) => s + e.weight, 0) || 1;
  return pool.map((e) => {
    const pct = e.weight === 0 ? 0 : (e.weight / total) * 100;
    const formatted =
      pct === 0
        ? '0.00%'
        : pct < 1
        ? `${pct.toFixed(2)}%`
        : `${pct.toFixed(2)}%`;
    return {
      id: e.info.id,
      label: e.info.label,
      percent: formatted,
      rawPercent: Number(pct.toFixed(3)),
      badgeClass: e.info.badgeClass,
    };
  });
}

export function appraiseNewEquipment(
  player: PlayerState,
  rollRarity0to1: number,
  rollSlot0to1: number,
  isHighGrade: boolean = false,
  difficulty: DifficultyId = 'normal'
): {
  success: boolean;
  item: EquipmentItem | null;
  updatedPlayer: PlayerState;
  autoEquipped: boolean;
  message: string;
} {
  const { goldCost, stoneCost } = getEquipmentGachaCost(isHighGrade, difficulty);

  if (player.gold < goldCost || player.stones < stoneCost) {
    return {
      success: false,
      item: null,
      updatedPlayer: player,
      autoEquipped: false,
      message: `装備ガチャ・鑑定には ${goldCost.toLocaleString()} G と 精錬魔石 ${stoneCost} 個が必要です。`,
    };
  }

  const item = generateRandomEquipment(
    rollRarity0to1,
    rollSlot0to1,
    isHighGrade ? 'boss' : 'elite',
    isHighGrade ? '神話装備覚醒ガチャ' : '古代鍛冶炉・装備ガチャ'
  );

  const afterCostPlayer: PlayerState = {
    ...player,
    gold: player.gold - goldCost,
    stones: player.stones - stoneCost,
  };

  // Auto-equip if strictly higher rarity rank than current slot
  const currentRarityId =
    item.slot === 'weapon'
      ? afterCostPlayer.weaponRarity || 'E'
      : getEquippedItemForSlot(afterCostPlayer, item.slot)?.rarity || 'E';

  const currentRank = getEquipmentRarityInfo(currentRarityId).rankIndex;
  const newRank = getEquipmentRarityInfo(item.rarity).rankIndex;

  if (newRank > currentRank) {
    const equipped = equipItemToPlayer(afterCostPlayer, item);
    return {
      success: true,
      item,
      updatedPlayer: equipped.updatedPlayer,
      autoEquipped: true,
      message: `★ 新レアリティ更新！ ≪${item.rarity}≫『${item.baseName}』を引き当て、自動装着しました！ (ATK+${item.atkBonus} / 会心+${item.critBonus}% / HP+${item.maxHpBonus})`,
    };
  }

  const updatedBag = [item, ...(afterCostPlayer.equipmentBag || [])].slice(0, 24);
  return {
    success: true,
    item,
    updatedPlayer: {
      ...afterCostPlayer,
      equipmentBag: updatedBag,
    },
    autoEquipped: false,
    message: `【装備ガチャ】レアリティ≪${item.rarity}≫『${item.baseName}』(ATK+${item.atkBonus} / 会心+${item.critBonus}% / HP+${item.maxHpBonus}) を入手し、バッグに保管しました！`,
  };
}

export function enchantEquipmentSlot(
  player: PlayerState,
  slotInput: EquipmentSlot | 'armor',
  roll1: number,
  roll2: number
): {
  success: boolean;
  enchants: EnchantOption[];
  updatedPlayer: PlayerState;
  message: string;
} {
  const slot = normalizeEquipmentSlot(slotInput);
  const goldCost = 1500;
  const stoneCost = 2;
  const shardCost = 2;
  const curShards = player.equipShards || 0;

  if (player.gold < goldCost || player.stones < stoneCost || curShards < shardCost) {
    return {
      success: false,
      enchants: [],
      updatedPlayer: player,
      message: `エンチャント刻印には ${goldCost.toLocaleString()} G・精錬魔石 ${stoneCost}個・星辰の装備結晶 ${shardCost}個 が必要です（装備分解で結晶を入手できます）。`,
    };
  }

  const prevBonuses = computeEquipmentBonuses(player);
  const idx1 = Math.min(ENCHANT_POOL.length - 1, Math.floor(roll1 * ENCHANT_POOL.length));
  const idx2 = Math.min(ENCHANT_POOL.length - 1, Math.floor(roll2 * ENCHANT_POOL.length));
  const enchants: EnchantOption[] = [ENCHANT_POOL[idx1], ENCHANT_POOL[idx2]];

  let nextPlayer: PlayerState = {
    ...player,
    gold: player.gold - goldCost,
    stones: player.stones - stoneCost,
    equipShards: curShards - shardCost,
  };

  if (slot === 'weapon') {
    nextPlayer.weaponEnchants = enchants;
  } else if (slot === 'head') {
    nextPlayer.headItem = { ...(nextPlayer.headItem || INITIAL_HEAD_ITEM), slot: 'head', enchants };
  } else if (slot === 'chest') {
    const nextChest = { ...(nextPlayer.chestItem || nextPlayer.armorItem || INITIAL_CHEST_ITEM), slot: 'chest' as const, enchants };
    nextPlayer.chestItem = nextChest;
    nextPlayer.armorItem = nextChest;
  } else if (slot === 'legs') {
    nextPlayer.legsItem = { ...(nextPlayer.legsItem || INITIAL_LEGS_ITEM), slot: 'legs', enchants };
  } else if (slot === 'boots') {
    nextPlayer.bootsItem = { ...(nextPlayer.bootsItem || INITIAL_BOOTS_ITEM), slot: 'boots', enchants };
  } else if (slot === 'accessory') {
    nextPlayer.accessoryItem = { ...(nextPlayer.accessoryItem || INITIAL_ACCESSORY_ITEM), slot: 'accessory', enchants };
  }

  const nextBonuses = computeEquipmentBonuses(nextPlayer);
  const hpDiff = nextBonuses.maxHpBonus - prevBonuses.maxHpBonus;
  const mpDiff = nextBonuses.maxMpBonus - prevBonuses.maxMpBonus;
  const updatedMaxHp = Math.max(500, player.maxHp + hpDiff);
  const updatedMaxMp = Math.max(200, player.maxMp + mpDiff);

  nextPlayer = {
    ...nextPlayer,
    maxHp: updatedMaxHp,
    hp: Math.min(updatedMaxHp, Math.max(1, player.hp + Math.max(0, hpDiff))),
    maxMp: updatedMaxMp,
    mp: Math.min(updatedMaxMp, Math.max(0, player.mp + Math.max(0, mpDiff))),
  };

  const slotLabel = getEquipmentSlotLabel(slot);
  return {
    success: true,
    enchants,
    updatedPlayer: nextPlayer,
    message: `【${slotLabel}エンチャント成功】『${enchants[0].name}』＆『${enchants[1].name}』が刻印されました！`,
  };
}

export function dismantleEquipment(
  player: PlayerState,
  item: EquipmentItem
): {
  updatedPlayer: PlayerState;
  shardsGained: number;
  stonesGained: number;
  goldGained: number;
  message: string;
} {
  if ((player.lockedEquipmentIds || []).includes(item.id)) {
    return {
      updatedPlayer: player,
      shardsGained: 0,
      stonesGained: 0,
      goldGained: 0,
      message: `🔒 『${item.baseName}』はお気に入りロック中のため分解できません。ロックを解除してください。`,
    };
  }
  const rInfo = getEquipmentRarityInfo(item.rarity);
  const shardsGained = Math.max(1, (rInfo.rankIndex + 1) * 2);
  const stonesGained = rInfo.rankIndex >= 5 ? Math.floor(rInfo.rankIndex / 2) : 1;
  const goldGained = Math.round(item.sellValue * 0.45);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + goldGained,
    stones: player.stones + stonesGained,
    equipShards: (player.equipShards || 0) + shardsGained,
    equipmentBag: (player.equipmentBag || []).filter((e) => e.id !== item.id),
  };

  return {
    updatedPlayer,
    shardsGained,
    stonesGained,
    goldGained,
    message: `【装備分解】≪${item.rarity}≫『${item.baseName}』を分解し、星辰の装備結晶 +${shardsGained}個 / 精錬魔石 +${stonesGained}個 / +${goldGained.toLocaleString()} G を獲得しました！`,
  };
}

export function dismantleAllLowRarityEquipment(
  player: PlayerState,
  maxRankIndexToDismantle: number = 4
): {
  updatedPlayer: PlayerState;
  dismantledCount: number;
  totalShards: number;
  totalStones: number;
  totalGold: number;
  message: string;
} {
  const bag = player.equipmentBag || [];
  const lockedSet = new Set(player.lockedEquipmentIds || []);
  const targets = bag.filter(
    (item) =>
      !lockedSet.has(item.id) &&
      getEquipmentRarityInfo(item.rarity).rankIndex <= maxRankIndexToDismantle
  );
  if (targets.length === 0) {
    return {
      updatedPlayer: player,
      dismantledCount: 0,
      totalShards: 0,
      totalStones: 0,
      totalGold: 0,
      message: '一括分解の対象となる未ロック装備（レアリティA以下）がバッグにありません。',
    };
  }

  let totalShards = 0;
  let totalStones = 0;
  let totalGold = 0;
  targets.forEach((item) => {
    const rInfo = getEquipmentRarityInfo(item.rarity);
    totalShards += Math.max(1, (rInfo.rankIndex + 1) * 2);
    totalStones += rInfo.rankIndex >= 5 ? Math.floor(rInfo.rankIndex / 2) : 1;
    totalGold += Math.round(item.sellValue * 0.45);
  });

  const targetIds = new Set(targets.map((t) => t.id));
  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + totalGold,
    stones: player.stones + totalStones,
    equipShards: (player.equipShards || 0) + totalShards,
    equipmentBag: bag.filter((e) => !targetIds.has(e.id)),
  };

  return {
    updatedPlayer,
    dismantledCount: targets.length,
    totalShards,
    totalStones,
    totalGold,
    message: `【一括分解】バッグ内の未ロック装備 ${targets.length} 個を分解し、装備結晶 +${totalShards}個 / 魔石 +${totalStones}個 / +${totalGold.toLocaleString()} G を獲得しました！`,
  };
}

export interface EquipmentOwnershipGroup {
  key: string;
  slot: EquipmentSlot;
  baseName: string;
  rarity: EquipmentRarityId;
  totalCount: number;
  equippedCount: number;
  bagCount: number;
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  sellValue: number;
  sources: string[];
  bagItems: EquipmentItem[];
}

export function summarizeOwnedEquipment(player: PlayerState): {
  totalOwned: number;
  equippedCount: number;
  bagCount: number;
  groups: EquipmentOwnershipGroup[];
  rarityCounts: Record<EquipmentRarityId, number>;
} {
  const bag = player.equipmentBag || [];
  const equippedWeapon: EquipmentItem = player.weaponItem
    ? {
        ...player.weaponItem,
        id: 'equipped_weapon_slot',
        slot: 'weapon',
        baseName: player.weaponName,
        rarity: player.weaponRarity || player.weaponItem.rarity,
      }
    : {
        ...createEquipmentItem(
          'weapon',
          player.weaponRarity || 'E',
          player.weaponName,
          '現在装備中の武器'
        ),
        id: 'equipped_weapon_slot',
      };
  const equippedEntries: EquipmentItem[] = [equippedWeapon];
  const headEq = getEquippedItemForSlot(player, 'head');
  const chestEq = getEquippedItemForSlot(player, 'chest');
  const legsEq = getEquippedItemForSlot(player, 'legs');
  const bootsEq = getEquippedItemForSlot(player, 'boots');
  const accEq = getEquippedItemForSlot(player, 'accessory');
  if (headEq) equippedEntries.push(headEq);
  if (chestEq) equippedEntries.push(chestEq);
  if (legsEq) equippedEntries.push(legsEq);
  if (bootsEq) equippedEntries.push(bootsEq);
  if (accEq) equippedEntries.push(accEq);

  const rarityCounts = {} as Record<EquipmentRarityId, number>;
  EQUIPMENT_RARITIES.forEach((r) => {
    rarityCounts[r.id] = 0;
  });

  const groupMap = new Map<string, EquipmentOwnershipGroup>();

  const registerItem = (item: EquipmentItem, isEquipped: boolean) => {
    const rInfo = getEquipmentRarityInfo(item.rarity);
    rarityCounts[rInfo.id] = (rarityCounts[rInfo.id] || 0) + 1;
    const key = `${item.slot}__${rInfo.id}__${item.baseName}`;
    const existing = groupMap.get(key);
    if (existing) {
      existing.totalCount += 1;
      if (isEquipped) existing.equippedCount += 1;
      else {
        existing.bagCount += 1;
        existing.bagItems.push(item);
      }
      if (item.obtainedFrom && !existing.sources.includes(item.obtainedFrom)) {
        existing.sources.push(item.obtainedFrom);
      }
    } else {
      groupMap.set(key, {
        key,
        slot: item.slot,
        baseName: item.baseName,
        rarity: rInfo.id,
        totalCount: 1,
        equippedCount: isEquipped ? 1 : 0,
        bagCount: isEquipped ? 0 : 1,
        atkBonus: item.atkBonus,
        critBonus: item.critBonus,
        maxHpBonus: item.maxHpBonus,
        maxMpBonus: item.maxMpBonus,
        sellValue: item.sellValue,
        sources: item.obtainedFrom ? [item.obtainedFrom] : [],
        bagItems: isEquipped ? [] : [item],
      });
    }
  };

  equippedEntries.forEach((eq) => registerItem(eq, true));
  bag.forEach((eq) => registerItem(eq, false));

  const groups = Array.from(groupMap.values()).sort((a, b) => {
    const rankDiff =
      getEquipmentRarityInfo(b.rarity).rankIndex - getEquipmentRarityInfo(a.rarity).rankIndex;
    if (rankDiff !== 0) return rankDiff;
    return b.totalCount - a.totalCount;
  });

  return {
    totalOwned: equippedEntries.length + bag.length,
    equippedCount: equippedEntries.length,
    bagCount: bag.length,
    groups,
    rarityCounts,
  };
}

export interface ShardExchangeOffer {
  id: string;
  rarity: EquipmentRarityId;
  shardCost: number;
  desc: string;
}

export const SHARD_EXCHANGE_OFFERS: ShardExchangeOffer[] = [
  {
    id: 'ex_s',
    rarity: 'S',
    shardCost: 12,
    desc: 'レアリティ【S】確定装備交換（ATK+130基準）',
  },
  {
    id: 'ex_ss',
    rarity: 'SS',
    shardCost: 24,
    desc: 'レアリティ【SS】確定装備交換（ATK+190基準）',
  },
  {
    id: 'ex_sss',
    rarity: 'SSS',
    shardCost: 42,
    desc: 'レアリティ【SSS】確定装備交換（ATK+270基準）',
  },
  {
    id: 'ex_ssss',
    rarity: 'SSSS',
    shardCost: 68,
    desc: 'レアリティ【SSSS】確定装備交換（ATK+380基準）',
  },
  {
    id: 'ex_sssss',
    rarity: 'SSSSS',
    shardCost: 105,
    desc: 'レアリティ【SSSSS】確定装備交換（ATK+520基準）',
  },
  {
    id: 'ex_legend',
    rarity: 'レジェンド',
    shardCost: 160,
    desc: '最高峰レアリティ【レジェンド】確定装備交換（ATK+750基準）',
  },
];

export function exchangeShardsForEquipment(
  player: PlayerState,
  slot: EquipmentSlot,
  rarity: EquipmentRarityId,
  shardCost: number
): {
  success: boolean;
  item: EquipmentItem | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const curShards = player.equipShards || 0;
  if (curShards < shardCost) {
    return {
      success: false,
      item: null,
      updatedPlayer: player,
      message: `星辰の装備結晶が不足しています（必要: ${shardCost}個 / 所持: ${curShards}個）。不要な装備を分解して集めましょう！`,
    };
  }

  const item = createEquipmentItem(slot, rarity, undefined, '星辰の装備結晶交換');
  const afterPay: PlayerState = {
    ...player,
    equipShards: curShards - shardCost,
  };
  const equipped = equipItemToPlayer(afterPay, item);

  return {
    success: true,
    item,
    updatedPlayer: equipped.updatedPlayer,
    message: `★ 装備交換成立！ 星辰の装備結晶 ${shardCost}個と引き換えに、レアリティ≪${rarity}≫『${item.baseName}』を入手・装着しました！`,
  };
}

export function getInfiniteBossFloorConfig(floor: number): {
  floor: number;
  bossName: string;
  hpMultiplier: number;
  atkMultiplier: number;
  attackSpeedMultiplier: number;
  centuryTier: number;
  centuryHpMultiplier: number;
  goldReward: number;
  stoneReward: number;
  shardReward: number;
} {
  const f = Math.max(1, Math.floor(floor));
  const titles = monstersData.infiniteBossTitles;
  const bossTitle = titles[(f - 1) % titles.length];
  // Every 100 floors above 100F (101F, 201F, 301F...), HP doubles (x2) and attack speed increases by x1.25
  const centuryTier = f > 100 ? Math.floor((f - 1) / 100) : 0;
  const centuryHpMultiplier = Math.pow(2, centuryTier);
  const attackSpeedMultiplier = Number(Math.pow(1.25, centuryTier).toFixed(4));
  const baseHpMult = 1 + (f - 1) * 0.35;

  return {
    floor: f,
    bossName: `【無限迷宮 第${f}階層ボス】${bossTitle}`,
    hpMultiplier: Number((baseHpMult * centuryHpMultiplier).toFixed(2)),
    atkMultiplier: Number((1 + (f - 1) * 0.22).toFixed(2)),
    attackSpeedMultiplier,
    centuryTier,
    centuryHpMultiplier,
    goldReward: Math.round(1750 * (1 + (f - 1) * 0.45)),
    stoneReward: 3 + Math.floor(f / 2),
    shardReward: 4 + f * 2,
  };
}

export function resetInfiniteBossDungeon(
  player: PlayerState,
  resetHighestRecord: boolean = false
): {
  updatedPlayer: PlayerState;
  resetToFloor: number;
  message: string;
} {
  const prevFloor = player.infiniteFloor || 1;
  const prevHighest = Math.max(prevFloor, player.highestInfiniteFloor || 1);
  const nextHighest = resetHighestRecord ? 1 : prevHighest;

  const updatedPlayer: PlayerState = {
    ...player,
    hp: player.maxHp,
    mp: player.maxMp,
    infiniteFloor: 1,
    highestInfiniteFloor: nextHighest,
  };

  const message = resetHighestRecord
    ? `🔄【無限迷宮・完全初期化】現在階層（第${prevFloor}層）と最高到達記録（第${prevHighest}層）をすべて第1層へリセットし、HP/MPを全回復しました！`
    : `🔄【無限迷宮・階層リセット】深淵の無限階層ボスラッシュ迷宮を第${prevFloor}層から【第1層】へリセットし、HP/MPを全回復して第1層守護ボスを再配置しました！（最高到達記録: 第${nextHighest}層）`;

  return {
    updatedPlayer,
    resetToFloor: 1,
    message,
  };
}

// ============================================================================
// 15-FLOOR UNDERGROUND LABYRINTH DUNGEON (深淵の地下迷宮・全15階層)
// ============================================================================
export const LABYRINTH_TOTAL_FLOORS = monstersData.labyrinthFloors.totalFloors;

export function getLabyrinthFloorConfig(floor: number): LabyrinthFloorConfig {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, floor));
  const isMilestoneBoss = f % 5 === 0;
  const floorNames = monstersData.labyrinthFloors.floorNames;
  const guardianNames = monstersData.labyrinthFloors.guardianNames;

  const requiredKills = f === LABYRINTH_TOTAL_FLOORS ? 3 : isMilestoneBoss ? 4 : 5;
  const fulfillmentGain = isMilestoneBoss ? 25 : 10;

  return {
    floor: f,
    totalFloors: LABYRINTH_TOTAL_FLOORS,
    title: floorNames[f - 1],
    floorTitle: floorNames[f - 1],
    guardianName: guardianNames[f - 1],
    bossName: guardianNames[f - 1],
    isMilestoneBoss,
    isBossFloor: isMilestoneBoss,
    requiredKills,
    guardianCount: requiredKills,
    hpMultiplier: Number((0.9 + f * 0.22 + (isMilestoneBoss ? 0.5 : 0)).toFixed(2)),
    atkMultiplier: Number((0.9 + f * 0.14).toFixed(2)),
    goldReward: Math.round(900 * f * (isMilestoneBoss ? 1.8 : 1.0)),
    stoneReward: 2 + Math.floor(f / 2) + (isMilestoneBoss ? 3 : 0),
    shardReward: 3 + f * 2 + (isMilestoneBoss ? 6 : 0),
    fulfillmentGain,
    fulfillmentReward: fulfillmentGain,
  };
}

export interface LabyrinthDepthAtmosphere {
  floor: number;
  stratumId: 'shallow' | 'twilight' | 'navy' | 'midnight' | 'abyssal';
  stratumLabel: string;
  fogDepthLabel: string;
  fogColorHex: number;
  fogDensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  dirColorHex: number;
  dirIntensity: number;
  environmentIntensity: number;
  wallTintHex: number;
  floorTintHex: number;
  trimTintHex: number;
  crystalColorHex: number;
  ringColorHex: number;
  stairLightColorHex: number;
  stairLightIntensity: number;
  bannerGradientClass: string;
  badgeClass: string;
  progressBarClass: string;
}

function lerpRgbHex(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): number {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * clamped);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * clamped);
  const b = Math.round(c1[2] + (c2[2] - c1[2]) * clamped);
  return (r << 16) | (g << 8) | b;
}

export function getLabyrinthDepthAtmosphere(floor: number): LabyrinthDepthAtmosphere {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const t = (f - 1) / (LABYRINTH_TOTAL_FLOORS - 1); // 0.0 (B1F) -> 1.0 (B15F)

  // Fog gets progressively denser and shifts from clear twilight-blue (B1F) to dark blue-black (B15F)
  const fogDensity = Number((0.0022 + t * 0.0118).toFixed(5));
  const fogColorHex = lerpRgbHex([36, 61, 99], [2, 6, 18], Math.pow(t, 0.85));

  // Environment & directional lighting fade smoothly from bright (B1F) to dim blue-black abyss (B15F)
  const hemiIntensity = Number((1.48 - t * 0.92).toFixed(3));
  const dirIntensity = Number((1.24 - t * 0.72).toFixed(3));
  const environmentIntensity = Number((1.15 - t * 0.8).toFixed(3));

  const hemiSkyHex = lerpRgbHex([152, 232, 255], [38, 66, 128], t);
  const hemiGroundHex = lerpRgbHex([70, 96, 132], [12, 20, 44], t);
  const dirColorHex = lerpRgbHex([232, 246, 255], [112, 152, 224], t);

  // Wall & floor stone tint cools and darkens smoothly while preserving texture legibility
  const wallTintHex = lerpRgbHex([235, 245, 255], [75, 99, 138], t);
  const floorTintHex = lerpRgbHex([230, 244, 255], [59, 80, 116], t);
  const trimTintHex = lerpRgbHex([123, 147, 176], [28, 41, 66], t);
  const crystalColorHex = lerpRgbHex([56, 189, 248], [59, 130, 246], t);
  const ringColorHex = lerpRgbHex([34, 211, 238], [56, 189, 248], t);

  // Staircase beacon glows brighter in deeper, darker floors so orientation remains clear
  const stairLightColorHex = 0xfde047;
  const stairLightIntensity = Number((2.2 + t * 1.6).toFixed(2));

  if (f <= 6) {
    return {
      floor: f,
      stratumId: 'shallow',
      stratumLabel: '浅層・明澄青廊',
      fogDepthLabel: '霧: 浅・視界良好',
      fogColorHex,
      fogDensity,
      hemiSkyHex,
      hemiGroundHex,
      hemiIntensity,
      dirColorHex,
      dirIntensity,
      environmentIntensity,
      wallTintHex,
      floorTintHex,
      trimTintHex,
      crystalColorHex,
      ringColorHex,
      stairLightColorHex,
      stairLightIntensity,
      bannerGradientClass: 'from-sky-900 via-slate-900 to-cyan-950 border-sky-400/80',
      badgeClass: 'bg-sky-500/20 text-sky-100 border-sky-300/65',
      progressBarClass: 'bg-gradient-to-r from-sky-300 to-cyan-400',
    };
  }
  if (f <= 12) {
    return {
      floor: f,
      stratumId: 'twilight',
      stratumLabel: '中層・蒼昏回廊',
      fogDepthLabel: '霧: 薄蒼霧',
      fogColorHex,
      fogDensity,
      hemiSkyHex,
      hemiGroundHex,
      hemiIntensity,
      dirColorHex,
      dirIntensity,
      environmentIntensity,
      wallTintHex,
      floorTintHex,
      trimTintHex,
      crystalColorHex,
      ringColorHex,
      stairLightColorHex,
      stairLightIntensity,
      bannerGradientClass: 'from-blue-950 via-slate-900 to-indigo-950 border-blue-400/75',
      badgeClass: 'bg-blue-500/20 text-blue-100 border-blue-400/60',
      progressBarClass: 'bg-gradient-to-r from-cyan-400 to-blue-500',
    };
  }
  if (f <= 18) {
    return {
      floor: f,
      stratumId: 'navy',
      stratumLabel: '深層・藍霧水脈',
      fogDepthLabel: '霧: 濃藍霧',
      fogColorHex,
      fogDensity,
      hemiSkyHex,
      hemiGroundHex,
      hemiIntensity,
      dirColorHex,
      dirIntensity,
      environmentIntensity,
      wallTintHex,
      floorTintHex,
      trimTintHex,
      crystalColorHex,
      ringColorHex,
      stairLightColorHex,
      stairLightIntensity,
      bannerGradientClass: 'from-indigo-950 via-slate-950 to-blue-950 border-indigo-400/75',
      badgeClass: 'bg-indigo-500/25 text-indigo-100 border-indigo-400/60',
      progressBarClass: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    };
  }
  if (f <= 24) {
    return {
      floor: f,
      stratumId: 'midnight',
      stratumLabel: '深淵・群青暗域',
      fogDepthLabel: '霧: 深暗蒼',
      fogColorHex,
      fogDensity,
      hemiSkyHex,
      hemiGroundHex,
      hemiIntensity,
      dirColorHex,
      dirIntensity,
      environmentIntensity,
      wallTintHex,
      floorTintHex,
      trimTintHex,
      crystalColorHex,
      ringColorHex,
      stairLightColorHex,
      stairLightIntensity,
      bannerGradientClass: 'from-slate-950 via-[#09132b] to-indigo-950 border-blue-500/70',
      badgeClass: 'bg-slate-900/80 text-blue-200 border-blue-500/60',
      progressBarClass: 'bg-gradient-to-r from-indigo-500 to-blue-700',
    };
  }
  return {
    floor: f,
    stratumId: 'abyssal',
    stratumLabel: '最奥・深淵青黒域',
    fogDepthLabel: '霧: 最深青黒',
    fogColorHex,
    fogDensity,
    hemiSkyHex,
    hemiGroundHex,
    hemiIntensity,
    dirColorHex,
    dirIntensity,
    environmentIntensity,
    wallTintHex,
    floorTintHex,
    trimTintHex,
    crystalColorHex,
    ringColorHex,
    stairLightColorHex,
    stairLightIntensity,
    bannerGradientClass: 'from-[#020612] via-[#071026] to-slate-950 border-cyan-500/60',
    badgeClass: 'bg-[#03091a] text-cyan-200 border-cyan-500/60',
    progressBarClass: 'bg-gradient-to-r from-blue-600 via-indigo-700 to-cyan-400',
  };
}

// ============================================================================
// LABYRINTH PROCEDURAL LAYOUT, STAIR CLIMBING & INFINITE ARENA FENCE LOCK
// ============================================================================
export const LABYRINTH_CENTER = { x: -195, z: -195 } as const;
export const LABYRINTH_STAIR_PORTAL_WORLD = { x: -195, z: -240.5 } as const;
export const LABYRINTH_UPPER_PLATFORM_Y = 3.6;
export const RAID_BOSS_RESPAWN_INTERVAL_SEC = 300; // 5 minutes
export const RAID_HERALD_OVERWORLD_CHANCE = 0.08;

export interface LabyrinthWallBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface LabyrinthFloorLayout {
  floor: number;
  seed: number;
  spawnLocalX: number;
  spawnLocalZ: number;
  stairLocalX: number;
  stairZShift: number;
  rampStartZ: number;
  rampEndZ: number;
  platformBackZ: number;
  portalLocalX: number;
  portalLocalZ: number;
  innerWalls: LabyrinthWallBox[];
  columns: Array<{ x: number; z: number }>;
  monsterSpawns: Array<{ x: number; z: number }>;
  miniBossSpawn: { x: number; z: number };
  chestPos: { x: number; z: number };
  villagerPos: { x: number; z: number };
}

const DEFAULT_LABYRINTH_WALLS: LabyrinthWallBox[] = [
  { minX: -32.0, maxX: -7.2, minZ: 24.4, maxZ: 27.6 },
  { minX: 7.2, maxX: 32.0, minZ: 24.4, maxZ: 27.6 },
  { minX: -25.6, maxX: -22.4, minZ: -15.5, maxZ: 15.5 },
  { minX: 22.4, maxX: 25.6, minZ: -15.5, maxZ: 15.5 },
];

function createSeededRng(seed: number): () => number {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isLabyrinthPathReachable(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number,
  walls: LabyrinthWallBox[],
  clearance: number = 1.0
): boolean {
  const step = 2.5;
  const cols = 41; // -50 .. +50
  const rows = 41; // -50 .. +50
  const toGrid = (v: number) => Math.max(0, Math.min(40, Math.round((v + 50) / step)));
  const toWorld = (idx: number) => -50 + idx * step;

  const isBlocked = (wx: number, wz: number) => {
    for (let i = 0; i < walls.length; i++) {
      const b = walls[i];
      if (
        wx > b.minX - clearance &&
        wx < b.maxX + clearance &&
        wz > b.minZ - clearance &&
        wz < b.maxZ + clearance
      ) {
        return true;
      }
    }
    return false;
  };

  const sx = toGrid(startX);
  const sz = toGrid(startZ);
  const gx = toGrid(goalX);
  const gz = toGrid(goalZ);

  const visited = new Uint8Array(cols * rows);
  const qx: number[] = [sx];
  const qz: number[] = [sz];
  visited[sz * cols + sx] = 1;

  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let head = 0;
  while (head < qx.length) {
    const cx = qx[head];
    const cz = qz[head];
    head++;
    if (Math.abs(cx - gx) <= 1 && Math.abs(cz - gz) <= 1) {
      return true;
    }
    for (let d = 0; d < 4; d++) {
      const nx = cx + dirs[d][0];
      const nz = cz + dirs[d][1];
      if (nx < 0 || nx >= cols || nz < 0 || nz >= rows) continue;
      const key = nz * cols + nx;
      if (visited[key]) continue;
      if (isBlocked(toWorld(nx), toWorld(nz))) continue;
      visited[key] = 1;
      qx.push(nx);
      qz.push(nz);
    }
  }
  return false;
}

/**
 * Generates a randomized winding maze per floor & run seed (B1F..B30F):
 * - Baffle walls run flush from x = -52 to x = +52 so outer edges NEVER form a bypass shortcut
 * - Alternated maze openings force serpentine traversal through branching rooms & dead-ends
 * - Distributes monster spawns, 1 Mini-Boss, 1 Treasure Chest, and 1 Lost Villager per floor
 */
export function generateLabyrinthFloorLayout(
  floor: number,
  seed: number = 101
): LabyrinthFloorLayout {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const rng = createSeededRng(seed * 7919 + f * 104729);

  // Southern entrance plaza (+41 local)
  const spawnLocalX = f === 1 ? 0 : Math.round((rng() - 0.5) * 18);
  const spawnLocalZ = 41.0;

  // Variable staircase position from 2F onward while staying strictly north of all maze rows
  let stairLocalX = 0;
  let stairZShift = -0.8;
  if (f >= 2) {
    const stairPresetsX = [-26, 24, -15, 29, -30, 14, -20, 27, -12, 20, -28, 16, -22, 26];
    const basePreset = stairPresetsX[(f - 2) % stairPresetsX.length];
    const jitterX = Math.round((rng() - 0.5) * 6);
    stairLocalX = Math.max(-31, Math.min(31, basePreset + jitterX));
    stairZShift = Number((-1.0 + rng() * 2.6).toFixed(2));
  }

  const rampStartZ = -27.0 + stairZShift; // <= -25.4
  const rampEndZ = -38.0 + stairZShift;
  const platformBackZ = -50.5 + stairZShift;
  const portalLocalX = stairLocalX;
  const portalLocalZ = -45.5 + stairZShift;

  // 4 sealed horizontal maze baffle rows spanning full width [-52 .. +52] so edges cannot bypass!
  const bandCenters = [28 + (rng() - 0.5) * 2.2, 12 + (rng() - 0.5) * 2.4, -4 + (rng() - 0.5) * 2.4, -19 + (rng() - 0.5) * 1.8];
  const innerWalls: LabyrinthWallBox[] = [];
  const rowGaps: number[] = [];

  for (let bi = 0; bi < bandCenters.length; bi++) {
    const bz = Number(bandCenters[bi].toFixed(1));
    // Alternate left / right / opposite-from-stairs so the player winds back & forth through the maze
    const goLeft = (bi + f) % 2 === 0;
    let gapCenter = goLeft ? -34 + rng() * 18 : 16 + rng() * 18;
    if (bi === bandCenters.length - 1) {
      // Final row doorway placed away from direct straight line to stairLocalX for true maze feel
      gapCenter = stairLocalX >= 0 ? -28 + rng() * 18 : 10 + rng() * 18;
    }
    gapCenter = Number(Math.max(-38, Math.min(38, gapCenter)).toFixed(1));
    rowGaps.push(gapCenter);

    const gapHalf = 5.2 + rng() * 1.1; // ~10.4-12.6m doorway
    const leftEnd = Number((gapCenter - gapHalf).toFixed(1));
    const rightStart = Number((gapCenter + gapHalf).toFixed(1));

    // Flush against left perimeter (-52.0) and right perimeter (+52.0) => ZERO edge bypass!
    if (leftEnd > -50.0) {
      innerWalls.push({ minX: -52.0, maxX: leftEnd, minZ: bz - 1.5, maxZ: bz + 1.5 });
    }
    if (rightStart < 50.0) {
      innerWalls.push({ minX: rightStart, maxX: 52.0, minZ: bz - 1.5, maxZ: bz + 1.5 });
    }
  }

  // Add vertical labyrinth spur / alcove walls between horizontal bands
  const spurWalls: LabyrinthWallBox[] = [];
  const spurCandidates: Array<{ bandIdx: number; sideBias: number }> = [
    { bandIdx: 0, sideBias: -1 },
    { bandIdx: 0, sideBias: 1 },
    { bandIdx: 1, sideBias: 0 },
    { bandIdx: 2, sideBias: -1 },
    { bandIdx: 2, sideBias: 1 },
  ];

  for (let si = 0; si < spurCandidates.length; si++) {
    const sc = spurCandidates[si];
    const zSouth = bandCenters[sc.bandIdx] - 2.2;
    const zNorth = bandCenters[sc.bandIdx + 1] + 2.2;
    if (zSouth - zNorth < 6.5) continue;

    const gapA = rowGaps[sc.bandIdx];
    const gapB = rowGaps[sc.bandIdx + 1];
    const baseWx =
      sc.sideBias === 0
        ? (rng() - 0.5) * 24
        : sc.sideBias * (18 + rng() * 18);
    const wx = Number(Math.max(-38, Math.min(38, baseWx)).toFixed(1));

    // Keep clear of doorways in adjacent horizontal rows
    if (Math.abs(wx - gapA) < 9.5 || Math.abs(wx - gapB) < 9.5) continue;

    const attachNorth = (si + f) % 2 === 0;
    const spanLen = Number(((zSouth - zNorth) * (0.58 + rng() * 0.16)).toFixed(1));
    const minZ = attachNorth ? Number((zNorth - 0.8).toFixed(1)) : Number((zSouth - spanLen).toFixed(1));
    const maxZ = attachNorth ? Number((zNorth + spanLen).toFixed(1)) : Number((zSouth + 0.8).toFixed(1));

    const candidate: LabyrinthWallBox = {
      minX: Number((wx - 1.4).toFixed(1)),
      maxX: Number((wx + 1.4).toFixed(1)),
      minZ,
      maxZ,
    };
    if (
      isLabyrinthPathReachable(
        spawnLocalX,
        spawnLocalZ,
        stairLocalX,
        rampStartZ + 2.2,
        [...innerWalls, ...spurWalls, candidate]
      )
    ) {
      spurWalls.push(candidate);
    }
  }

  innerWalls.push(...spurWalls);

  const isPointClear = (px: number, pz: number, margin: number = 2.4): boolean => {
    if (px < -46 || px > 46 || pz < -23.5 || pz > 44) return false;
    if (Math.abs(px - stairLocalX) < 14.5 && pz < rampStartZ + 4.0) return false;
    return !innerWalls.some(
      (b) => px >= b.minX - margin && px <= b.maxX + margin && pz >= b.minZ - margin && pz <= b.maxZ + margin
    );
  };

  // Crystal columns placed cleanly outside walls & safe zones
  const columns: Array<{ x: number; z: number }> = [];
  const candidateCols: Array<[number, number]> = [
    [-36, 34], [36, 34], [-36, 19], [36, 19],
    [-36, 3], [36, 3], [-36, -12], [36, -12],
  ];
  for (const [cx, cz] of candidateCols) {
    const jx = Number((cx + (rng() - 0.5) * 4).toFixed(1));
    const jz = Number((cz + (rng() - 0.5) * 3.5).toFixed(1));
    if (isPointClear(jx, jz, 2.5)) {
      columns.push({ x: jx, z: jz });
    }
  }

  // Safe monster spawn coordinates distributed across maze chambers
  const monsterSpawns: Array<{ x: number; z: number }> = [];
  for (let attempt = 0; attempt < 80 && monsterSpawns.length < 11; attempt++) {
    const mx = Number((-42 + rng() * 84).toFixed(1));
    const mz = Number((-23 + rng() * 54).toFixed(1));
    const nearSpawn = Math.hypot(mx - spawnLocalX, mz - spawnLocalZ) < 17;
    if (!nearSpawn && isPointClear(mx, mz, 2.3)) {
      monsterSpawns.push({ x: mx, z: mz });
    }
  }
  if (monsterSpawns.length === 0) {
    monsterSpawns.push({ x: -16, z: 20 }, { x: 16, z: 4 }, { x: -12, z: -12 });
  }

  // Mini-Boss position in the northern approach chamber before the staircase
  let miniBossSpawn = {
    x: Number((stairLocalX >= 0 ? Math.max(-36, stairLocalX - 8) : Math.min(36, stairLocalX + 8)).toFixed(1)),
    z: Number((rampStartZ + 5.0).toFixed(1)),
  };
  for (let attempt = 0; attempt < 30; attempt++) {
    const bx = Number((stairLocalX + (rng() - 0.5) * 26).toFixed(1));
    const bz = Number((rampStartZ + 4.5 + rng() * 6.5).toFixed(1));
    if (
      bx >= -42 &&
      bx <= 42 &&
      !innerWalls.some((b) => bx >= b.minX - 2.4 && bx <= b.maxX + 2.4 && bz >= b.minZ - 2.4 && bz <= b.maxZ + 2.4)
    ) {
      miniBossSpawn = { x: bx, z: bz };
      break;
    }
  }

  // 1 Treasure Chest per floor placed in a side maze pocket
  let chestPos = { x: -34, z: 4 };
  for (let attempt = 0; attempt < 60; attempt++) {
    const side = f % 2 === 0 ? 1 : -1;
    const cx = Number((side * (24 + rng() * 19)).toFixed(1));
    const cz = Number((-14 + rng() * 34).toFixed(1));
    if (
      isPointClear(cx, cz, 2.6) &&
      Math.hypot(cx - spawnLocalX, cz - spawnLocalZ) >= 18
    ) {
      chestPos = { x: cx, z: cz };
      break;
    }
  }

  // 1 Lost Villager per floor placed in an opposite side alcove
  let villagerPos = { x: 34, z: 18 };
  for (let attempt = 0; attempt < 60; attempt++) {
    const oppSide = chestPos.x >= 0 ? -1 : 1;
    const vx = Number((oppSide * (18 + rng() * 24)).toFixed(1));
    const vz = Number((-12 + rng() * 36).toFixed(1));
    if (
      isPointClear(vx, vz, 2.6) &&
      Math.hypot(vx - chestPos.x, vz - chestPos.z) >= 16 &&
      Math.hypot(vx - spawnLocalX, vz - spawnLocalZ) >= 14
    ) {
      villagerPos = { x: vx, z: vz };
      break;
    }
  }

  return {
    floor: f,
    seed,
    spawnLocalX,
    spawnLocalZ,
    stairLocalX,
    stairZShift,
    rampStartZ,
    rampEndZ,
    platformBackZ,
    portalLocalX,
    portalLocalZ,
    innerWalls,
    columns,
    monsterSpawns,
    miniBossSpawn,
    chestPos,
    villagerPos,
  };
}

export function getLabyrinthSpawnWorld(layout?: LabyrinthFloorLayout): { x: number; z: number } {
  return {
    x: LABYRINTH_CENTER.x + (layout ? layout.spawnLocalX : 0),
    z: LABYRINTH_CENTER.z + (layout ? layout.spawnLocalZ : 33),
  };
}

export function getLabyrinthStairPortalWorld(layout?: LabyrinthFloorLayout): { x: number; z: number } {
  return {
    x: LABYRINTH_CENTER.x + (layout ? layout.portalLocalX : 0),
    z: LABYRINTH_CENTER.z + (layout ? layout.portalLocalZ : -45.5),
  };
}

export const INFINITE_ARENA_CENTER = { x: 0, z: -135 } as const;
export const INFINITE_ARENA_OUTER_BLOCK_RADIUS = 24.4;
export const INFINITE_ARENA_INNER_RADIUS = 20.6;

/**
 * Returns the floor height inside the 30-floor underground labyrinth:
 * 0 on main floor, smoothly ascending 0 -> 3.6m up the staircase, and 3.6m on the upper landing.
 */
export function getLabyrinthFloorElevation(
  worldX: number,
  worldZ: number,
  layout?: LabyrinthFloorLayout
): number {
  const lx = worldX - LABYRINTH_CENTER.x;
  const lz = worldZ - LABYRINTH_CENTER.z;
  const stairX = layout ? layout.stairLocalX : 0;
  const rampStartZ = layout ? layout.rampStartZ : -27.0;
  const rampEndZ = layout ? layout.rampEndZ : -38.0;
  const platformBackZ = layout ? layout.platformBackZ : -50.5;

  // Raised Upper Sanctuary Landing at the top of the stairs
  if (Math.abs(lx - stairX) <= 13.0 && lz <= rampEndZ && lz >= platformBackZ) {
    return LABYRINTH_UPPER_PLATFORM_Y;
  }

  // Broad 10-Step Ascending Staircase
  if (Math.abs(lx - stairX) <= 5.4 && lz <= rampStartZ && lz > rampEndZ) {
    const progress = (rampStartZ - lz) / Math.max(1, rampStartZ - rampEndZ);
    return Math.max(0, Math.min(LABYRINTH_UPPER_PLATFORM_Y, progress * LABYRINTH_UPPER_PLATFORM_Y));
  }

  return 0;
}

/**
 * Resolves player/entity movement inside the structured or procedurally randomized underground labyrinth chamber.
 */
export function resolveLabyrinthCollision(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number,
  prevY: number,
  radius: number = 0.85,
  layout?: LabyrinthFloorLayout
): { x: number; z: number } {
  let lx = Math.max(-50.5, Math.min(50.5, nextX - LABYRINTH_CENTER.x));
  let lz = Math.max(-50.0, Math.min(50.5, nextZ - LABYRINTH_CENTER.z));
  const plx = prevX - LABYRINTH_CENTER.x;
  const plz = prevZ - LABYRINTH_CENTER.z;

  const aabbs = layout ? layout.innerWalls : DEFAULT_LABYRINTH_WALLS;

  for (let i = 0; i < aabbs.length; i++) {
    const b = aabbs[i];
    const minX = b.minX - radius;
    const maxX = b.maxX + radius;
    const minZ = b.minZ - radius;
    const maxZ = b.maxZ + radius;
    if (lx > minX && lx < maxX && lz > minZ && lz < maxZ) {
      const dLeft = Math.abs(lx - minX);
      const dRight = Math.abs(maxX - lx);
      const dTop = Math.abs(lz - minZ);
      const dBot = Math.abs(maxZ - lz);
      const m = Math.min(dLeft, dRight, dTop, dBot);
      if (m === dLeft) lx = minX;
      else if (m === dRight) lx = maxX;
      else if (m === dTop) lz = minZ;
      else lz = maxZ;
    }
  }

  const stairX = layout ? layout.stairLocalX : 0;
  const rampStartZ = layout ? layout.rampStartZ : -27.0;
  const rampEndZ = layout ? layout.rampEndZ : -38.0;
  const platformBackZ = layout ? layout.platformBackZ : -50.5;
  const upperCheckZ = rampEndZ + 0.8;

  // Staircase & Raised Upper Platform containment
  if (prevY >= 2.0) {
    if (lz <= upperCheckZ) {
      lx = Math.max(stairX - 11.8, Math.min(stairX + 11.8, lx));
      lz = Math.max(platformBackZ + 3.7, lz);
    } else {
      lx = Math.max(stairX - 4.6, Math.min(stairX + 4.6, lx));
    }
  } else {
    if (lz < upperCheckZ && Math.abs(lx - stairX) > 4.6 && Math.abs(lx - stairX) < 14.0) {
      if (plz >= upperCheckZ) {
        lz = upperCheckZ;
      } else {
        lx = lx < stairX ? stairX - 14.0 : stairX + 14.0;
      }
    }
    if (
      lz < rampStartZ - 0.2 &&
      lz >= rampEndZ + 0.6 &&
      Math.abs(plx - stairX) > 5.3 &&
      Math.abs(lx - stairX) <= 5.5
    ) {
      lx = plx < stairX ? stairX - 5.5 : stairX + 5.5;
    }
  }

  return {
    x: LABYRINTH_CENTER.x + lx,
    z: LABYRINTH_CENTER.z + lz,
  };
}

export function isAtLabyrinthStairPortal(
  worldX: number,
  worldZ: number,
  worldY: number,
  layout?: LabyrinthFloorLayout
): boolean {
  if (worldY < 2.6) return false;
  const portal = getLabyrinthStairPortalWorld(layout);
  return Math.hypot(worldX - portal.x, worldZ - portal.z) <= 3.6;
}

/**
 * Enforces the perimeter fence around the Infinite Floor Boss-Rush Arena:
 * - Unauthorized players outside cannot enter inside 24.4m without pressing the Infinite Floor Move button.
 * - Authorized players inside stay within the fenced 20.6m combat ring until they teleport out.
 */
export function resolveInfiniteArenaFenceCollision(
  nextX: number,
  nextZ: number,
  isAuthorizedInside: boolean
): { x: number; z: number; blockedByFence: boolean } {
  const dx = nextX - INFINITE_ARENA_CENTER.x;
  const dz = nextZ - INFINITE_ARENA_CENTER.z;
  const dist = Math.hypot(dx, dz);

  if (!isAuthorizedInside) {
    if (dist < INFINITE_ARENA_OUTER_BLOCK_RADIUS) {
      const ang = dist > 0.001 ? Math.atan2(dz, dx) : Math.PI / 2;
      return {
        x: INFINITE_ARENA_CENTER.x + Math.cos(ang) * INFINITE_ARENA_OUTER_BLOCK_RADIUS,
        z: INFINITE_ARENA_CENTER.z + Math.sin(ang) * INFINITE_ARENA_OUTER_BLOCK_RADIUS,
        blockedByFence: true,
      };
    }
    return { x: nextX, z: nextZ, blockedByFence: false };
  }

  if (dist > INFINITE_ARENA_INNER_RADIUS) {
    const ang = dist > 0.001 ? Math.atan2(dz, dx) : Math.PI / 2;
    return {
      x: INFINITE_ARENA_CENTER.x + Math.cos(ang) * INFINITE_ARENA_INNER_RADIUS,
      z: INFINITE_ARENA_CENTER.z + Math.sin(ang) * INFINITE_ARENA_INNER_RADIUS,
      blockedByFence: false,
    };
  }

  return { x: nextX, z: nextZ, blockedByFence: false };
}

export function resetLabyrinthDungeon(
  player: PlayerState,
  resetRecord: boolean = false
): {
  updatedPlayer: PlayerState;
  message: string;
} {
  const prevFloor = player.labyrinthFloor || 1;
  const prevHigh = player.highestLabyrinthFloor || 1;
  const updatedPlayer: PlayerState = {
    ...player,
    hp: player.maxHp,
    mp: player.maxMp,
    labyrinthFloor: 1,
    highestLabyrinthFloor: resetRecord ? 1 : prevHigh,
  };
  return {
    updatedPlayer,
    message: resetRecord
      ? `🔄【地下迷宮・完全初期化】全15階層の地下迷宮ダンジョンの現在階層（第${prevFloor}層）と踏破記録を第1層へ完全リセットしました！`
      : `🔄【地下迷宮・第1層リセット】全15階層の地下迷宮ダンジョンを第1層へ戻し、HP/MPを全回復しました！（最高踏破: 第${prevHigh}層 / 15層）`,
  };
}

// ============================================================================
// LAND PURCHASE & MY SHOP MANAGEMENT (土地購入＆マイショップ開店・経営)
// ============================================================================
export const LAND_PLOTS: LandPlotDefinition[] = [
  {
    id: 'plot_plaza_east',
    plotId: 'plot_plaza_east',
    name: 'サンクチュアリ中央広場・東通り一等地',
    zoneName: 'サンクチュアリ中央広場・東通り一等地',
    zoneLabel: '中央聖堂広場 (18, 6)',
    x: 18,
    z: 6,
    priceGold: 4500,
    baseIncome: 950,
    fulfillmentBonus: 45,
    desc: '冒険者が最も多く行き交う中央広場東側の一等地。安定した来店客で毎回高収益を生む。',
  },
  {
    id: 'plot_village_market',
    plotId: 'plot_village_market',
    name: 'サンクチュアリ村・聖堂商業区画',
    zoneName: 'サンクチュアリ村・聖堂商業区画',
    zoneLabel: 'サンクチュアリ村 (-38, 28)',
    x: -38,
    z: 28,
    priceGold: 8500,
    baseIncome: 1850,
    fulfillmentBonus: 70,
    desc: '村長オルドランと買取商セリアの近くに構える特等店舗区画。料理店や魔石商に最適！',
  },
  {
    id: 'plot_fountain_side',
    plotId: 'plot_fountain_side',
    name: '星見の泉・ウォーターフロント商業地',
    zoneName: '星見の泉・ウォーターフロント商業地',
    zoneLabel: '星見の泉 (-14, -2)',
    x: -14,
    z: -2,
    priceGold: 14000,
    baseIncome: 3200,
    fulfillmentBonus: 95,
    desc: '釣り人や高ランク冒険者が集う泉畔の景勝区画。武具・回復薬・魚料理が飛ぶように売れる。',
  },
  {
    id: 'plot_obsidian_front',
    plotId: 'plot_obsidian_front',
    name: '深淵黒曜門・遠征前線グランド区画',
    zoneName: '深淵黒曜門・遠征前線グランド区画',
    zoneLabel: '黒曜門前 (42, -44)',
    x: 42,
    z: -44,
    priceGold: 24000,
    baseIncome: 5800,
    fulfillmentBonus: 160,
    desc: '地下迷宮や無限階層へ挑む遠征隊向けの最高峰区画。莫大な営業利益と生活充実度をもたらす。',
  },
];

export const SHOP_SPECIALTIES: ShopSpecialtyDefinition[] = [
  {
    id: 'weapon',
    name: '神話武具・レア装備専門店',
    label: '武具・鍛冶工房',
    icon: '⚔️',
    incomeMultiplier: 1.25,
    incomeBonusPercent: 25,
    atkPerk: 25,
    desc: '売上倍率 ×1.25 · オーナー特典として自身のATK +25',
  },
  {
    id: 'alchemy',
    name: '聖堂エリクサー・特級薬局',
    label: '錬金ポーション薬局',
    icon: '🧪',
    incomeMultiplier: 1.15,
    incomeBonusPercent: 15,
    atkPerk: 15,
    desc: '売上倍率 ×1.15 · 薬草と霊水の調合販売で堅実な高収益',
  },
  {
    id: 'gourmet',
    name: '星見鮮魚＆竜肉ビストロ',
    label: '星見グルメ食堂',
    icon: '🍖',
    incomeMultiplier: 1.3,
    incomeBonusPercent: 30,
    atkPerk: 20,
    desc: '売上倍率 ×1.30 · 冒険者に大人気のグルメレストラン',
  },
  {
    id: 'jewel',
    name: '星辰結晶・エンチャント宝飾店',
    label: '魔石・結晶ブティック',
    icon: '💎',
    incomeMultiplier: 1.4,
    incomeBonusPercent: 40,
    atkPerk: 30,
    desc: '売上倍率 ×1.40 · 高ランク冒険者御用達の高級魔石ショップ',
  },
];

export function purchaseLandAndOpenShop(
  player: PlayerState,
  plotId: string,
  customShopName: string,
  specialtyId: ShopSpecialtyId
): {
  success: boolean;
  shop: PlayerOwnedShop | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const plot = LAND_PLOTS.find((p) => p.plotId === plotId || p.id === plotId);
  if (!plot) {
    return {
      success: false,
      shop: null,
      updatedPlayer: player,
      message: '指定された土地が見つかりません。',
    };
  }
  const existingShops = player.ownedShops || [];
  if (existingShops.some((s) => s.plotId === plot.plotId)) {
    return {
      success: false,
      shop: null,
      updatedPlayer: player,
      message: `『${plot.zoneName}』は既に購入・開店済みです！`,
    };
  }
  if (player.gold < plot.priceGold) {
    return {
      success: false,
      shop: null,
      updatedPlayer: player,
      message: `土地『${plot.zoneName}』の購入には ${plot.priceGold.toLocaleString()} G が必要です。`,
    };
  }

  const spec =
    SHOP_SPECIALTIES.find((s) => s.id === specialtyId || s.id === specialtyId.replace('spec_', '')) ||
    SHOP_SPECIALTIES[0];
  const cleanName = customShopName.trim() || `${player.name}の${spec.label}`;
  const dailyIncome = Math.round(plot.baseIncome * spec.incomeMultiplier);

  const newShop: PlayerOwnedShop = {
    plotId: plot.plotId,
    plotName: plot.name,
    zoneName: plot.zoneName,
    shopName: cleanName,
    specialty: spec.id,
    specialtyId: spec.id,
    specialtyName: spec.name,
    level: 1,
    shopLevel: 1,
    baseIncome: dailyIncome,
    dailyIncome,
    unclaimedGold: dailyIncome,
    totalEarned: 0,
    x: plot.x,
    z: plot.z,
  };

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - plot.priceGold,
    baseAtk: player.baseAtk + spec.atkPerk,
    fulfillmentPts: (player.fulfillmentPts || 0) + plot.fulfillmentBonus,
    ownedShops: [...existingShops, newShop],
  };

  return {
    success: true,
    shop: newShop,
    updatedPlayer,
    message: `🏪 祝・マイショップ開店！ 土地『${plot.zoneName}』を購入し、『${cleanName}』(${spec.label}) をオープンしました！ (生活充実度 +${plot.fulfillmentBonus} / 基礎ATK +${spec.atkPerk})`,
  };
}

export function upgradePlayerShop(
  player: PlayerState,
  plotId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  const shops = player.ownedShops || [];
  const target = shops.find((s) => s.plotId === plotId);
  if (!target) {
    return { success: false, updatedPlayer: player, message: '対象の店舗が見つかりません。' };
  }
  const currentLv = target.shopLevel || target.level || 1;
  if (currentLv >= 5) {
    return {
      success: false,
      updatedPlayer: player,
      message: `『${target.shopName}』は既に最高店舗ランク (Lv.5) です！`,
    };
  }
  const upgradeCost = currentLv * 2400;
  if (player.gold < upgradeCost) {
    return {
      success: false,
      updatedPlayer: player,
      message: `店舗改装（Lv.${currentLv + 1}）には ${upgradeCost.toLocaleString()} G が必要です。`,
    };
  }

  const nextLevel = currentLv + 1;
  const nextIncome = Math.round((target.baseIncome || target.dailyIncome || 950) * 1.35);
  const updatedShops = shops.map((s) =>
    s.plotId === plotId
      ? {
          ...s,
          level: nextLevel,
          shopLevel: nextLevel,
          baseIncome: nextIncome,
          dailyIncome: nextIncome,
          unclaimedGold: (s.unclaimedGold || nextIncome) + Math.round(nextIncome * 0.5),
        }
      : s
  );

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold - upgradeCost,
    fulfillmentPts: (player.fulfillmentPts || 0) + 25,
    ownedShops: updatedShops,
  };

  return {
    success: true,
    updatedPlayer,
    message: `✨ 店舗改装完了！『${target.shopName}』が Lv.${nextLevel} に拡大し、営業収益が ${nextIncome.toLocaleString()} G に上昇しました！ (生活充実度 +25)`,
  };
}

export function collectAllShopRevenue(
  player: PlayerState,
  overrideMultiplier?: number
): {
  success: boolean;
  totalCollected: number;
  collectedGold: number;
  updatedPlayer: PlayerState;
  message: string;
} {
  const shops = player.ownedShops || [];
  if (shops.length === 0) {
    return {
      success: false,
      totalCollected: 0,
      collectedGold: 0,
      updatedPlayer: player,
      message: 'まだ店舗を所有していません。土地を購入してショップを開店しましょう！',
    };
  }

  const fulfillment = computeFulfillmentInfo(player);
  const mult = overrideMultiplier ?? fulfillment.shopIncomeBonusMultiplier;
  const rawTotal = shops.reduce(
    (sum, s) => sum + (s.unclaimedGold || s.baseIncome || s.dailyIncome || 950),
    0
  );
  const collectedGold = Math.round(rawTotal * mult);

  const updatedShops = shops.map((s) => {
    const inc = s.baseIncome || s.dailyIncome || 950;
    const earnedThisShop = Math.round((s.unclaimedGold || inc) * mult);
    return {
      ...s,
      unclaimedGold: inc,
      totalEarned: (s.totalEarned || 0) + earnedThisShop,
    };
  });

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + collectedGold,
    fulfillmentPts: (player.fulfillmentPts || 0) + 12,
    ownedShops: updatedShops,
  };

  return {
    success: true,
    totalCollected: collectedGold,
    collectedGold,
    updatedPlayer,
    message: `💰 全${shops.length}店舗の売上金 ${collectedGold.toLocaleString()} G (充実度倍率 ×${mult}) を回収しました！ (生活充実度 +12)`,
  };
}

// ============================================================================
// LIFE FULFILLMENT SYSTEM (エセリア充実制・生活充実度システム)
// ============================================================================
export function computeFulfillmentInfo(
  player: PlayerState,
  extraStats?: {
    kills?: number;
    bossesSlain?: number;
    gathers?: number;
    fishCaught?: number;
    recipesCooked?: number;
    goldEarned?: number;
    maxDps?: number;
    maxCombo?: number;
    questsCompleted?: number;
  }
): FulfillmentRankInfo {
  const shopBonus = (player.ownedShops || []).reduce(
    (sum, s) => sum + (s.shopLevel || s.level || 1) * 15,
    0
  );
  const statBonus =
    (extraStats?.kills || 0) +
    (extraStats?.bossesSlain || 0) * 8 +
    (extraStats?.gathers || 0) * 2 +
    (extraStats?.fishCaught || 0) * 3 +
    (extraStats?.recipesCooked || 0) * 3;
  const pts = Math.max(0, (player.fulfillmentPts || 0) + shopBonus + statBonus);

  const tiers = [
    { min: 0, next: 80, title: '見習い定住者', atk: 10, hp: 100, yieldMult: 1.0, dailyGold: 600, dailyShard: 3 },
    { min: 80, next: 180, title: '快適生活の冒険者', atk: 35, hp: 320, yieldMult: 1.15, dailyGold: 1250, dailyShard: 6 },
    { min: 180, next: 320, title: 'サンクチュアリ名士', atk: 75, hp: 680, yieldMult: 1.3, dailyGold: 2250, dailyShard: 10 },
    { min: 320, next: 520, title: '繁栄の大商会主', atk: 130, hp: 1200, yieldMult: 1.5, dailyGold: 3750, dailyShard: 16 },
    { min: 520, next: 800, title: 'エセリア栄光の領主', atk: 210, hp: 1950, yieldMult: 1.75, dailyGold: 6000, dailyShard: 25 },
    { min: 800, next: 1200, title: 'エセリア至福の覇者', atk: 330, hp: 3000, yieldMult: 2.0, dailyGold: 10000, dailyShard: 40 },
  ];

  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (pts >= tiers[i].min) idx = i;
  }
  const cur = tiers[idx];
  const span = Math.max(1, cur.next - cur.min);
  const progressPercent = Math.min(100, Math.round(((pts - cur.min) / span) * 100));

  return {
    pts,
    totalScore: pts,
    rankIndex: idx + 1,
    rankLevel: idx + 1,
    rankTitle: cur.title,
    nextRankPts: cur.next,
    nextThreshold: cur.next,
    progressPercent,
    atkBonus: cur.atk,
    maxHpBonus: cur.hp,
    shopYieldMult: cur.yieldMult,
    shopIncomeBonusMultiplier: cur.yieldMult,
    dailyGoldBonus: cur.dailyGold,
    dailyShardBonus: cur.dailyShard,
  };
}

export function claimFulfillmentDailyBonus(
  player: PlayerState,
  overrideInfo?: FulfillmentRankInfo
): {
  updatedPlayer: PlayerState;
  message: string;
} {
  const info = overrideInfo ?? computeFulfillmentInfo(player);
  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + info.dailyGoldBonus,
    equipShards: (player.equipShards || 0) + info.dailyShardBonus,
    stones: player.stones + 3,
    fulfillmentPts: (player.fulfillmentPts || 0) + 20,
    hp: player.maxHp,
    mp: player.maxMp,
  };
  return {
    updatedPlayer,
    message: `🌟【充実制ボーナス受領】≪${info.rankTitle}≫の生活充実特典として +${info.dailyGoldBonus.toLocaleString()} G / 装備結晶 +${info.dailyShardBonus}個 / 魔石 +3個 を獲得し、HP/MPが全回復しました！`,
  };
}

// ============================================================================
// PLAYER-TO-PLAYER TRADE SYSTEM (プレイヤー間トレード取引所)
// ============================================================================
const P2P_ITEM_1: EquipmentItem = {
  ...createEquipmentItem('weapon', 'SSS', '星辰の蒼穹聖剣・改', 'プレイヤー間トレード'),
  enchants: [ENCHANT_POOL[7], ENCHANT_POOL[4]],
};
const P2P_ITEM_2: EquipmentItem = {
  ...createEquipmentItem('accessory', 'SSSS', '深淵の魔導アミュレット・極', 'プレイヤー間トレード'),
  enchants: [ENCHANT_POOL[8], ENCHANT_POOL[5]],
};
const P2P_ITEM_3: EquipmentItem = {
  ...createEquipmentItem('chest', 'SS', '神話竜の覇王プレート', 'プレイヤー間トレード'),
  enchants: [ENCHANT_POOL[6], ENCHANT_POOL[3]],
};
const P2P_ITEM_4: EquipmentItem = {
  ...createEquipmentItem('weapon', 'レジェンド', '創世神剣エセリア・ラグナロク', 'プレイヤー間トレード'),
  enchants: [ENCHANT_POOL[9], ENCHANT_POOL[8]],
};

export const INITIAL_P2P_TRADE_OFFERS: PlayerTradeOffer[] = [
  {
    id: 'tr_leon_sss',
    sellerName: '聖騎士レオン (Lv.42)',
    traderName: '聖騎士レオン (Lv.42)',
    item: P2P_ITEM_1,
    offeredItem: P2P_ITEM_1,
    priceGold: 6500,
    requestedGold: 6500,
    priceShards: 14,
    requestedShards: 14,
    desc: 'エンチャント2枠刻印済みの高火力SSS聖剣',
  },
  {
    id: 'tr_aria_ssss',
    sellerName: '星詠みアリア (Lv.51)',
    traderName: '星詠みアリア (Lv.51)',
    item: P2P_ITEM_2,
    offeredItem: P2P_ITEM_2,
    priceGold: 11000,
    requestedGold: 11000,
    priceShards: 22,
    requestedShards: 22,
    desc: '会心率と最大MPが大幅上昇するSSSS装飾品',
  },
  {
    id: 'tr_zenon_ss',
    sellerName: '迷宮踏破者ゼノン (Lv.36)',
    traderName: '迷宮踏破者ゼノン (Lv.36)',
    item: P2P_ITEM_3,
    offeredItem: P2P_ITEM_3,
    priceGold: 4200,
    requestedGold: 4200,
    priceShards: 8,
    requestedShards: 8,
    desc: '地下迷宮攻略に最適な高耐久SS重装鎧',
  },
  {
    id: 'tr_valkyrie_legend',
    sellerName: '戦乙女フレイヤ (Lv.78)',
    traderName: '戦乙女フレイヤ (Lv.78)',
    item: P2P_ITEM_4,
    offeredItem: P2P_ITEM_4,
    priceGold: 28000,
    requestedGold: 28000,
    priceShards: 65,
    requestedShards: 65,
    desc: '神話エンチャント2枠付きの最高峰レジェンド神剣',
  },
];

export function executePlayerTrade(
  player: PlayerState,
  offer: PlayerTradeOffer
): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  if (offer.isOwnListing) {
    return {
      success: false,
      updatedPlayer: player,
      message: '自分自身の出品は購入できません。取り消す場合は「出品取消」を使用してください。',
    };
  }
  const curShards = player.equipShards || 0;
  const costGold = Math.max(0, Math.floor(offer.priceGold ?? offer.requestedGold ?? 0));
  const costShards = Math.max(0, Math.floor(offer.priceShards ?? offer.requestedShards ?? 0));
  const targetItem = offer.item || offer.offeredItem;

  if (!targetItem) {
    return {
      success: false,
      updatedPlayer: player,
      message: 'トレード対象の装備データが見つかりません。',
    };
  }

  if (player.gold < costGold || curShards < costShards) {
    return {
      success: false,
      updatedPlayer: player,
      message: `トレード条件を満たしていません（必要: ${costGold.toLocaleString()} G ＆ 星辰の装備結晶 ${costShards}個）。`,
    };
  }

  const afterPay: PlayerState = {
    ...player,
    gold: player.gold - costGold,
    equipShards: curShards - costShards,
    tradeCompletedCount: (player.tradeCompletedCount || 0) + 1,
    fulfillmentPts: (player.fulfillmentPts || 0) + 25,
  };

  const equipped = equipItemToPlayer(afterPay, targetItem);
  const seller = offer.sellerName || offer.traderName || '冒険者';
  return {
    success: true,
    updatedPlayer: equipped.updatedPlayer,
    message: `🤝【トレード成立】『${seller}』とトレードを行い、≪${targetItem.rarity}≫『${targetItem.baseName}』を入手・装着しました！ (生活充実度 +25)`,
  };
}

export function createPlayerTradeListingFromBag(
  player: PlayerState,
  item: EquipmentItem,
  requestedGold: number,
  requestedShards: number
): {
  success: boolean;
  offer: PlayerTradeOffer | null;
  newOffer: PlayerTradeOffer | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const bag = player.equipmentBag || [];
  if (!bag.some((b) => b.id === item.id)) {
    return {
      success: false,
      offer: null,
      newOffer: null,
      updatedPlayer: player,
      message: '出品する装備がバッグ内に見つかりません。',
    };
  }

  const cleanGold = Math.min(9_999_999, Math.max(100, Math.floor(Number(requestedGold) || 500)));
  const cleanShards = Math.min(9999, Math.max(0, Math.floor(Number(requestedShards) || 0)));
  const normalizedItem: EquipmentItem = {
    ...item,
    enchants: item.enchants || [],
  };

  const newOffer: PlayerTradeOffer = {
    id: `tr_user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    sellerName: `${player.name} (あなた)`,
    traderName: `${player.name} (あなた)`,
    item: normalizedItem,
    offeredItem: normalizedItem,
    priceGold: cleanGold,
    requestedGold: cleanGold,
    priceShards: cleanShards,
    requestedShards: cleanShards,
    desc: `${player.name}が出品したレアリティ≪${item.rarity}≫装備`,
    isOwnListing: true,
  };

  const updatedPlayer: PlayerState = {
    ...player,
    fulfillmentPts: (player.fulfillmentPts || 0) + 12,
    equipmentBag: bag.filter((b) => b.id !== item.id),
  };

  return {
    success: true,
    offer: newOffer,
    newOffer,
    updatedPlayer,
    message: `📦【トレード出品完了】≪${item.rarity}≫『${item.baseName}』を ${cleanGold.toLocaleString()} G${cleanShards > 0 ? ` + 結晶${cleanShards}個` : ''} で取引所へ出品しました！（生活充実度 +12pt・未成立時はいつでも出品取消可能）`,
  };
}

// ============================================================================
// RAID BOSS & ASYMMETRIC HITBOX / BEHAVIOR PATTERN CONFIG (FROM JSON)
// ============================================================================
export type EnemyCombatArchetype =
  | 'goblin'
  | 'mage'
  | 'golem'
  | 'boss'
  | 'raid_boss'
  | 'frost_wolf'
  | 'magma_golem'
  | 'sakura_kitsune'
  | 'crystal_wyrm'
  | 'snow_yeti'
  | 'skeleton_swordsman'
  | 'goblin_axeman'
  | 'orc_halberdier'
  | 'dark_mage_staff'
  | 'frost_knight_lance'
  | 'santa_boss'
  | 'namahage_boss'
  | ExpandedMonsterArchetype;

export interface EnemyPhaseBehaviorConfig {
  label: string;
  triggerRange: number;
  strikeRadius: number;
  baseDamage: number;
  hornBrokenDamage?: number;
  windupSec: number;
  cooldownSec: number;
}

export interface EnemyBehaviorPattern {
  policy: 'melee_swarmer' | 'ranged_kiter' | 'heavy_charger' | 'world_boss' | 'two_phase_raid';
  baseHp: number;
  maxStagger: number;
  hitboxRadius: number;
  encounterRadius: number;
  hudSyncRadius: number;
  engageRange: number;
  stopRange: number;
  kiteMaxRange?: number;
  moveSpeed: number;
  retreatSpeed?: number;
  orbitSpeed?: number;
  orbitAngularRate?: number;
  wingsBrokenMoveSpeed?: number;
  phase2MoveSpeed?: number;
  phase2ThresholdRatio?: number;
  allyStaggerGain: number;
  allyRaidSynergyMultiplier: number;
  partBreak?: {
    hornHpRatio: number;
    hornBreakLabel: string;
    wingsHpRatio: number;
    wingsBreakLabel: string;
  };
  phases: {
    phase1: EnemyPhaseBehaviorConfig;
    phase2?: EnemyPhaseBehaviorConfig;
  };
}

export const PLAYER_HITBOX_CONFIG = bossBehaviorsData.playerHitbox;
export const RAID_BOSS_CONFIG = bossBehaviorsData.raidBossConfig;

const EXPANDED_SPAWN_NAMES: Record<string, string> = Object.fromEntries(
  EXPANDED_MONSTER_SPECS.map((spec) => [spec.archetype, spec.name])
);

export const MONSTER_SPAWN_NAMES = {
  ...monstersData.spawnNames,
  field: {
    ...monstersData.spawnNames.field,
    ...EXPANDED_SPAWN_NAMES,
  },
  dungeon: {
    ...monstersData.spawnNames.dungeon,
    ...EXPANDED_SPAWN_NAMES,
  },
  labyrinthPrefixes: {
    ...monstersData.spawnNames.labyrinthPrefixes,
    ...EXPANDED_SPAWN_NAMES,
  },
};

const EXPANDED_BEHAVIOR_PATTERNS: Record<ExpandedMonsterArchetype, EnemyBehaviorPattern> =
  Object.fromEntries(
    EXPANDED_MONSTER_SPECS.map((spec) => {
      const policy: EnemyBehaviorPattern['policy'] =
        spec.aiStyle === 'ranged_kite'
          ? 'ranged_kiter'
          : spec.aiStyle === 'heavy_slam'
          ? 'heavy_charger'
          : 'melee_swarmer';
      const pattern: EnemyBehaviorPattern = {
        policy,
        baseHp: Math.round(145 + spec.threatLevel * 75 * spec.scale),
        maxStagger: Math.round(80 + spec.threatLevel * 22),
        hitboxRadius: Number((1.15 * spec.scale).toFixed(2)),
        encounterRadius: spec.aggroRadius,
        hudSyncRadius: spec.aggroRadius + 6,
        engageRange: spec.aggroRadius + 4,
        stopRange: spec.aiStyle === 'ranged_kite' ? Math.max(5.5, spec.attackRange - 1.5) : Math.max(2.1, spec.attackRange - 0.5),
        kiteMaxRange: spec.aiStyle === 'ranged_kite' ? spec.attackRange + 3.5 : undefined,
        moveSpeed: spec.moveSpeed,
        retreatSpeed: spec.aiStyle === 'ranged_kite' ? Number((spec.moveSpeed * 0.72).toFixed(2)) : undefined,
        allyStaggerGain: 14,
        allyRaidSynergyMultiplier: 1.15,
        phases: {
          phase1: {
            label: spec.signatureSkill,
            triggerRange: spec.attackRange,
            strikeRadius: Number(Math.max(2.2, Math.min(4.8, spec.attackRange * 0.65)).toFixed(2)),
            baseDamage: Math.round(14 * spec.damageMultiplier + spec.threatLevel * 4),
            windupSec: Number((spec.telegraphMs / 1000).toFixed(2)),
            cooldownSec: Number((spec.attackCooldownMs / 1000).toFixed(2)),
          },
        },
      };
      return [spec.archetype, pattern];
    })
  ) as Record<ExpandedMonsterArchetype, EnemyBehaviorPattern>;

export const ENEMY_BEHAVIOR_PATTERNS = {
  ...(bossBehaviorsData.archetypes as Record<string, EnemyBehaviorPattern>),
  ...EXPANDED_BEHAVIOR_PATTERNS,
} as Record<EnemyCombatArchetype, EnemyBehaviorPattern>;

/** Small player collision radius against dungeon walls and obstacles */
export const PLAYER_COLLISION_RADIUS = PLAYER_HITBOX_CONFIG.collisionRadius;
/** Small player hurtbox radius so dodging enemy strikes feels crisp and forgiving */
export const PLAYER_HURTBOX_RADIUS = PLAYER_HITBOX_CONFIG.hurtboxRadius;

export function getEnemyBehaviorPattern(archetype: EnemyCombatArchetype): EnemyBehaviorPattern {
  return ENEMY_BEHAVIOR_PATTERNS[archetype] ?? ENEMY_BEHAVIOR_PATTERNS.goblin;
}

/**
 * Large enemy hitbox bonus added to player attack / skill radii so player strikes connect reliably.
 */
export function getEnemyHitboxRadius(archetype: EnemyCombatArchetype): number {
  return getEnemyBehaviorPattern(archetype).hitboxRadius;
}

/**
 * Enemy trigger & strike reach using the compact PLAYER_HURTBOX_RADIUS (0.35m).
 */
export function getEnemyAttackReach(
  archetype: EnemyCombatArchetype,
  phase2: boolean = false
): { triggerRange: number; strikeRadius: number; effectiveHitRadius: number } {
  const pattern = getEnemyBehaviorPattern(archetype);
  const phaseCfg =
    phase2 && pattern.phases.phase2 ? pattern.phases.phase2 : pattern.phases.phase1;

  return {
    triggerRange: phaseCfg.triggerRange,
    strikeRadius: phaseCfg.strikeRadius,
    effectiveHitRadius: Number((phaseCfg.strikeRadius + PLAYER_HURTBOX_RADIUS).toFixed(2)),
  };
}

export type EnemyAiState = 'normal' | 'fleeing' | 'calling_reinforcements';

/**
 * Evaluates non-boss enemy AI tactical transitions based on remaining HP ratio and distance to player:
 * - Calls nearby reinforcements once when HP drops to <= 55% within combat range
 * - Flees away from the player when critically injured (<= 28% HP, or <= 38% at close range for ranged kiter)
 */
export function evaluateEnemyAiDecision(params: {
  archetype: EnemyCombatArchetype;
  isBoss: boolean;
  isReinforcement?: boolean;
  hpRatio: number;
  distToPlayer: number;
  hasCalledReinforcements: boolean;
  fleeTimer: number;
}): {
  nextState: EnemyAiState;
  triggerCallReinforcements: boolean;
  startFlee: boolean;
} {
  if (params.isBoss || params.hpRatio <= 0) {
    return { nextState: 'normal', triggerCallReinforcements: false, startFlee: false };
  }

  if (
    !params.isReinforcement &&
    !params.hasCalledReinforcements &&
    params.hpRatio <= 0.55 &&
    params.distToPlayer <= 24
  ) {
    return {
      nextState: 'calling_reinforcements',
      triggerCallReinforcements: true,
      startFlee: false,
    };
  }

  const fleeHpThreshold = params.archetype === 'mage' && params.distToPlayer < 9.5 ? 0.38 : 0.28;
  const shouldFlee = params.hpRatio <= fleeHpThreshold && params.distToPlayer < 26;
  if (shouldFlee) {
    return {
      nextState: 'fleeing',
      triggerCallReinforcements: false,
      startFlee: params.fleeTimer <= 0,
    };
  }

  return {
    nextState: params.fleeTimer > 0 && params.distToPlayer < 24 ? 'fleeing' : 'normal',
    triggerCallReinforcements: false,
    startFlee: false,
  };
}

// ============================================================================
// DYNAMIC WORLD WEATHER SYSTEM (晴れ・雨・嵐・吹雪)
// ============================================================================
export type WeatherType = 'sunny' | 'rain' | 'storm' | 'blizzard';

export interface WeatherSkillModifier {
  damageMultiplier: number;
  staggerMultiplier: number;
  healMultiplier: number;
  label: string;
}

export interface WeatherConfig {
  id: WeatherType;
  label: string;
  icon: string;
  badgeClass: string;
  effectSummary: string;
  spawnSummary: string;
  spawnWeights: {
    goblin: number;
    mage: number;
    golem: number;
  };
  skillEffects: Record<string, WeatherSkillModifier>;
}

export const WEATHER_CONFIGS: WeatherConfig[] = [
  {
    id: 'sunny',
    label: '晴れ',
    icon: '☀️',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/60',
    effectSummary: '聖剣斬り/神聖裁き +15% · 神聖領域回復 +20%',
    spawnSummary: '平原出現率: 標準バランス (ゴブリン40% / メイジ35% / ゴーレム25%)',
    spawnWeights: { goblin: 40, mage: 35, golem: 25 },
    skillEffects: {
      holy_slash: { damageMultiplier: 1.15, staggerMultiplier: 1.0, healMultiplier: 1.0, label: '☀️晴天+15%' },
      crusader_judgment: { damageMultiplier: 1.15, staggerMultiplier: 1.1, healMultiplier: 1.0, label: '☀️晴天+15%' },
      sacred_aegis: { damageMultiplier: 1.0, staggerMultiplier: 1.0, healMultiplier: 1.2, label: '☀️聖光回復+20%' },
      crimson_tempest: { damageMultiplier: 1.2, staggerMultiplier: 1.1, healMultiplier: 1.0, label: '☀️灼熱+20%' },
      celestial_blessing: { damageMultiplier: 1.05, staggerMultiplier: 1.0, healMultiplier: 1.25, label: '☀️天光回復+25%' },
    },
  },
  {
    id: 'rain',
    label: '雨',
    icon: '🌧️',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/60',
    effectSummary: '絶対零度 +25%・体幹+20% · 神聖裁き +10%',
    spawnSummary: '魔素活性: アストラル・メイジ出現率UP (メイジ60%)',
    spawnWeights: { goblin: 20, mage: 60, golem: 20 },
    skillEffects: {
      absolute_zero: { damageMultiplier: 1.25, staggerMultiplier: 1.2, healMultiplier: 1.0, label: '🌧️水気凍結+25%' },
      crusader_judgment: { damageMultiplier: 1.1, staggerMultiplier: 1.05, healMultiplier: 1.0, label: '🌧️伝導+10%' },
      frost_lance: { damageMultiplier: 1.2, staggerMultiplier: 1.15, healMultiplier: 1.0, label: '🌧️氷槍+20%' },
      void_eclipse: { damageMultiplier: 1.15, staggerMultiplier: 1.1, healMultiplier: 1.15, label: '🌧️宵闇吸収+15%' },
    },
  },
  {
    id: 'storm',
    label: '嵐',
    icon: '⛈️',
    badgeClass: 'bg-indigo-500/25 text-indigo-200 border-indigo-400/70',
    effectSummary: '神聖裁き & 秘技 +30%・体幹+25% · 聖剣斬り +15%',
    spawnSummary: '狂暴化: 強襲ゴブリン(45%) & 重装ゴーレム(40%)増加',
    spawnWeights: { goblin: 45, mage: 15, golem: 40 },
    skillEffects: {
      holy_slash: { damageMultiplier: 1.15, staggerMultiplier: 1.15, healMultiplier: 1.0, label: '⛈️嵐電+15%' },
      crusader_judgment: { damageMultiplier: 1.3, staggerMultiplier: 1.25, healMultiplier: 1.0, label: '⛈️落雷裁き+30%' },
      lightning_flash: { damageMultiplier: 1.3, staggerMultiplier: 1.25, healMultiplier: 1.0, label: '⛈️暴雷+30%' },
      dragon_fang: { damageMultiplier: 1.2, staggerMultiplier: 1.2, healMultiplier: 1.0, label: '⛈️嵐竜牙+20%' },
      meteor_impact: { damageMultiplier: 1.2, staggerMultiplier: 1.2, healMultiplier: 1.0, label: '⛈️天嵐隕石+20%' },
      cmd_holy_cross: { damageMultiplier: 1.3, staggerMultiplier: 1.25, healMultiplier: 1.0, label: '⛈️雷鳴連携+30%' },
      cmd_abyssal_nova: { damageMultiplier: 1.3, staggerMultiplier: 1.25, healMultiplier: 1.0, label: '⛈️星嵐秘奥義+30%' },
    },
  },
  {
    id: 'blizzard',
    label: '吹雪',
    icon: '❄️',
    badgeClass: 'bg-cyan-500/20 text-cyan-100 border-cyan-300/70',
    effectSummary: '絶対零度 +45%・体幹+50% · 神聖領域回復 +15%',
    spawnSummary: '極寒進出: アイアン・ゴーレム出現率大幅UP (ゴーレム60%)',
    spawnWeights: { goblin: 15, mage: 25, golem: 60 },
    skillEffects: {
      absolute_zero: { damageMultiplier: 1.45, staggerMultiplier: 1.5, healMultiplier: 1.0, label: '❄️極寒絶対零度+45%' },
      frost_lance: { damageMultiplier: 1.35, staggerMultiplier: 1.35, healMultiplier: 1.0, label: '❄️極氷槍+35%' },
      sacred_aegis: { damageMultiplier: 1.0, staggerMultiplier: 1.0, healMultiplier: 1.15, label: '❄️凍土加護+15%' },
      earth_shatter: { damageMultiplier: 1.15, staggerMultiplier: 1.25, healMultiplier: 1.0, label: '❄️凍砕+15%' },
    },
  },
];

export function getWeatherConfig(weather: WeatherType): WeatherConfig {
  return WEATHER_CONFIGS.find((w) => w.id === weather) ?? WEATHER_CONFIGS[0];
}

export function getWeatherSkillBonus(
  weather: WeatherType,
  skillId: string
): {
  damageMultiplier: number;
  staggerMultiplier: number;
  healMultiplier: number;
  bonusLabel: string | null;
} {
  const cfg = getWeatherConfig(weather);
  const mod = cfg.skillEffects[skillId];
  if (!mod) {
    return {
      damageMultiplier: 1.0,
      staggerMultiplier: 1.0,
      healMultiplier: 1.0,
      bonusLabel: null,
    };
  }
  return {
    damageMultiplier: mod.damageMultiplier,
    staggerMultiplier: mod.staggerMultiplier,
    healMultiplier: mod.healMultiplier,
    bonusLabel: mod.label,
  };
}

export function pickMonsterArchetypeForWeather(
  weather: WeatherType,
  roll0to1: number
): 'goblin' | 'mage' | 'golem' {
  const weights = getWeatherConfig(weather).spawnWeights;
  const total = weights.goblin + weights.mage + weights.golem;
  const target = Math.max(0, Math.min(0.999999, roll0to1)) * total;
  if (target < weights.goblin) return 'goblin';
  if (target < weights.goblin + weights.mage) return 'mage';
  return 'golem';
}

export function getNextAutoWeather(current: WeatherType, roll0to1: number): WeatherType {
  const candidates = WEATHER_CONFIGS.map((w) => w.id).filter((id) => id !== current);
  const idx = Math.min(
    candidates.length - 1,
    Math.floor(Math.max(0, Math.min(0.999999, roll0to1)) * candidates.length)
  );
  return candidates[idx] ?? 'sunny';
}

// ============================================================================
// 3D OVERWORLD SCULPTED TERRAIN HEIGHTMAP
// ============================================================================
function terrainSmoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function terrainPointToSegmentDist(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq)) : 0;
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

/**
 * Deterministic 3D overworld elevation (Y) at world (x, z).
 * Keeps plazas, both villages, roads, observatory, dungeon gates, boss arenas,
 * Torii entrance, and volcanic lava basins completely flat (0m), while sculpting
 * smooth rolling hills across all biomes and framing the outer horizon beyond
 * the playable perimeter with mountain ridges.
 */
export function getOverworldTerrainHeight(x: number, z: number): number {
  // 1. Sanctuary Central Plaza, Spawn, Pond, Land Plots & North Road corridor
  const distPlaza = Math.hypot(x, z + 10);
  const fPlaza = terrainSmoothstep(26, 42, distPlaza);
  const distNorthRoad = terrainPointToSegmentDist(x, z, 0, 15, 0, -45);
  const fNorthRoad = terrainSmoothstep(8, 16, distNorthRoad);
  const distChristmas = Math.hypot(x - 14, z - 15);
  const fChristmas = terrainSmoothstep(12, 22, distChristmas);

  // 2. Sanctuary Village, connecting road & Astral Observatory
  const distVillage = Math.hypot(x + 44, z - 34);
  const fVillage = terrainSmoothstep(28, 44, distVillage);
  const distVillageRoad = terrainPointToSegmentDist(x, z, 0, 0, -44, 34);
  const fVillageRoad = terrainSmoothstep(10, 20, distVillageRoad);

  // 3. Abyssal Ruin Gate & Obsidian Land Plot
  const distGate = Math.hypot(x - 55, z + 55);
  const fGate = terrainSmoothstep(16, 28, distGate);
  const distObsidianPlot = Math.hypot(x - 42, z + 44);
  const fObsidianPlot = terrainSmoothstep(12, 22, distObsidianPlot);

  // 4. Infinite Boss-Rush Arena
  const distInfinite = Math.hypot(x, z + 135);
  const fInfinite = terrainSmoothstep(42, 58, distInfinite);

  // 5. Star-Eclipse Raid Altar
  const distRaid = Math.hypot(x - RAID_BOSS_CONFIG.arenaCenter.x, z - RAID_BOSS_CONFIG.arenaCenter.z);
  const fRaid = terrainSmoothstep(24, 38, distRaid);

  // 6. Second Village: Frosthaven Snow Village (155, 145)
  const distSnowVillage = Math.hypot(x - SNOW_VILLAGE_CENTER.x, z - SNOW_VILLAGE_CENTER.z);
  const fSnowVillage = terrainSmoothstep(33, 52, distSnowVillage);

  // 7. Volcanic Caldera molten lava basins (kept level so lava surfaces never clip)
  const fLava1 = terrainSmoothstep(15, 25, Math.hypot(x + 145, z - 135));
  const fLava2 = terrainSmoothstep(10.5, 19, Math.hypot(x + 175, z - 118));
  const fLava3 = terrainSmoothstep(11.5, 20, Math.hypot(x + 118, z - 158));

  // 8. Sakura Spirit Forest Torii Gate entrance (112, 0)
  const fTorii = terrainSmoothstep(8, 17, Math.hypot(x - 112, z));

  const flatFactor =
    fPlaza *
    fNorthRoad *
    fChristmas *
    fVillage *
    fVillageRoad *
    fGate *
    fObsidianPlot *
    fInfinite *
    fRaid *
    fSnowVillage *
    fLava1 *
    fLava2 *
    fLava3 *
    fTorii;

  // Smooth rolling field hills across Sanctuary Plains and outer biomes
  const hills =
    Math.sin(x * 0.036) * Math.cos(z * 0.034) * 2.4 +
    Math.sin((x + z) * 0.021) * 1.45 +
    Math.cos((x - z) * 0.048) * 0.7;

  // Outer Horizon Mountain Ridge Ring beyond playable perimeter (+/-275m)
  // Leaves Snow Village (155,145), Frost Tundra, Volcanic Caldera, and Sakura Forest completely unburied
  const edgeDist = Math.max(Math.hypot(x, z) * 0.86, Math.max(Math.abs(x), Math.abs(z)));
  const mountainFactor = terrainSmoothstep(262, 360, edgeDist);
  const ridgeNoise =
    Math.abs(Math.sin(x * 0.032 + Math.cos(z * 0.028) * 1.4)) * 13.0 +
    Math.sin(z * 0.045) * 3.5;
  const mountains = mountainFactor * (22.0 + ridgeNoise);

  return Math.max(-0.9, hills * flatFactor + mountains);
}

// ============================================================================
// PLAYER LEVELING SYSTEM (Lv.1 Start, >= 100 Base EXP & x1.1 Growth per Level)
// ============================================================================
export const ALLY_ATTACK_UNLOCK_LV = 10;
export const ALLY_ROLE_UNLOCK_LV = 25;
export const ADVANCED_CONTENT_UNLOCK_LV = 50;

export function getExpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level || 1));
  // Starts at 50, 100, 150, 200 (+50 per level), then gradually becomes harder to level up
  if (lv <= 4) {
    return lv * 50;
  }
  const linearStep = lv * 50;
  const progressiveMult = Math.pow(1.045, lv - 4);
  return Math.round(linearStep * progressiveMult);
}

export function awardPlayerExp(
  player: PlayerState,
  rawExp: number
): {
  updatedPlayer: PlayerState;
  levelsGained: number;
  expGained: number;
  unlockedMilestones: string[];
  message: string | null;
} {
  const expGain = Math.max(0, Math.round(rawExp));
  if (expGain === 0) {
    return {
      updatedPlayer: player,
      levelsGained: 0,
      expGained: 0,
      unlockedMilestones: [],
      message: null,
    };
  }

  let level = Math.max(1, player.level || 1);
  let exp = Math.max(0, player.exp || 0) + expGain;
  let maxHp = player.maxHp;
  let maxMp = player.maxMp;
  let baseAtk = player.baseAtk;
  let crit = player.crit;
  let levelsGained = 0;
  const unlockedMilestones: string[] = [];

  while (exp >= getExpForNextLevel(level)) {
    exp -= getExpForNextLevel(level);
    level += 1;
    levelsGained += 1;
    maxHp += 35;
    maxMp += 12;
    baseAtk += 6;
    if (level % 5 === 0) {
      crit = Math.min(80, crit + 1);
    }
    if (level === ALLY_ATTACK_UNLOCK_LV) {
      unlockedMilestones.push('味方オート攻撃解放 (Lv.10)');
    } else if (level === ALLY_ROLE_UNLOCK_LV) {
      unlockedMilestones.push('味方の役職変更解放 (Lv.25)');
    } else if (level === ADVANCED_CONTENT_UNLOCK_LV) {
      unlockedMilestones.push('上級転職・コロシアム・闘技場解放 (Lv.50)');
    }
  }

  const updatedPlayer: PlayerState = {
    ...player,
    level,
    exp,
    maxHp,
    maxMp,
    hp: levelsGained > 0 ? maxHp : player.hp,
    mp: levelsGained > 0 ? maxMp : player.mp,
    baseAtk,
    crit,
  };

  const milestoneSuffix =
    unlockedMilestones.length > 0 ? ` ★新解放: ${unlockedMilestones.join(' / ')}` : '';
  const message =
    levelsGained > 0
      ? `🎉【レベルアップ！】Lv.${level} に到達しました！ (+${levelsGained * 6} BaseATK / +${levelsGained * 35} MaxHP / HP・MP全快)${milestoneSuffix}`
      : null;

  return {
    updatedPlayer,
    levelsGained,
    expGained: expGain,
    unlockedMilestones,
    message,
  };
}

// ============================================================================
// ALCHEMY PROFICIENCY SYSTEM (錬金術熟練度 & レシピ解放)
// ============================================================================
export const MAX_ALCHEMY_LEVEL = 10;

export function getAlchemyExpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level || 1));
  return 80 + (lv - 1) * 45;
}

export function getAlchemyProgress(player: PlayerState): {
  level: number;
  exp: number;
  nextExp: number;
  progressPercent: number;
  isMax: boolean;
} {
  const level = Math.max(1, Math.min(MAX_ALCHEMY_LEVEL, player.alchemyLevel || 1));
  const exp = Math.max(0, player.alchemyExp || 0);
  const nextExp = getAlchemyExpForNextLevel(level);
  const isMax = level >= MAX_ALCHEMY_LEVEL;
  return {
    level,
    exp,
    nextExp,
    progressPercent: isMax ? 100 : Math.min(100, Math.round((exp / nextExp) * 100)),
    isMax,
  };
}

export function grantAlchemyExp(
  player: PlayerState,
  amount: number
): {
  updatedPlayer: PlayerState;
  leveledUp: boolean;
  newLevel: number;
  unlockedRecipes: RecipeDefinition[];
} {
  let level = Math.max(1, Math.min(MAX_ALCHEMY_LEVEL, player.alchemyLevel || 1));
  let exp = Math.max(0, player.alchemyExp || 0) + Math.max(0, Math.round(amount));
  let leveledUp = false;
  const startLevel = level;

  while (level < MAX_ALCHEMY_LEVEL && exp >= getAlchemyExpForNextLevel(level)) {
    exp -= getAlchemyExpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }
  if (level >= MAX_ALCHEMY_LEVEL) {
    exp = Math.min(exp, getAlchemyExpForNextLevel(MAX_ALCHEMY_LEVEL));
  }

  const unlockedRecipes = RECIPES.filter(
    (r) => (r.unlockAlchemyLv || 1) > startLevel && (r.unlockAlchemyLv || 1) <= level
  );

  return {
    updatedPlayer: {
      ...player,
      alchemyLevel: level,
      alchemyExp: exp,
    },
    leveledUp,
    newLevel: level,
    unlockedRecipes,
  };
}

// ============================================================================
// EQUIPMENT PRESETS (最大3スロット登録＆切り替えステータス差分)
// ============================================================================
export function getEquippedWeaponAsItem(player: PlayerState): EquipmentItem {
  if (player.weaponItem) {
    return {
      ...player.weaponItem,
      id: `eq_weapon_equipped_${player.weaponName}_${player.weaponRarity || 'E'}`,
      slot: 'weapon',
      baseName: player.weaponName,
      rarity: player.weaponRarity || player.weaponItem.rarity,
      enhanceLv: player.weaponLv || 0,
      enchants: player.weaponEnchants || [],
    };
  }
  return {
    ...createEquipmentItem(
      'weapon',
      player.weaponRarity || 'E',
      player.weaponName,
      '現在装備中の武器'
    ),
    id: `eq_weapon_equipped_${player.weaponName}_${player.weaponRarity || 'E'}`,
    enhanceLv: player.weaponLv || 0,
    enchants: player.weaponEnchants || [],
  };
}

export function saveEquipmentPreset(
  player: PlayerState,
  slotIndex: 1 | 2 | 3,
  customName?: string
): {
  updatedPlayer: PlayerState;
  preset: EquipmentPresetSlot;
  message: string;
} {
  const existing = [...(player.equipmentPresets || [null, null, null])];
  while (existing.length < 3) existing.push(null);

  const chestEq = { ...(player.chestItem || player.armorItem || INITIAL_CHEST_ITEM), slot: 'chest' as const };
  const preset: EquipmentPresetSlot = {
    slotIndex,
    name: customName?.trim() || `プリセット ${slotIndex}`,
    weaponItem: getEquippedWeaponAsItem(player),
    headItem: { ...(player.headItem || INITIAL_HEAD_ITEM), slot: 'head' },
    chestItem: chestEq,
    legsItem: { ...(player.legsItem || INITIAL_LEGS_ITEM), slot: 'legs' },
    bootsItem: { ...(player.bootsItem || INITIAL_BOOTS_ITEM), slot: 'boots' },
    armorItem: chestEq,
    accessoryItem: { ...(player.accessoryItem || INITIAL_ACCESSORY_ITEM), slot: 'accessory' },
    savedAt: new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }),
  };

  existing[slotIndex - 1] = preset;
  return {
    updatedPlayer: {
      ...player,
      equipmentPresets: existing,
    },
    preset,
    message: `💾 装備プリセット${slotIndex}『${preset.name}』を登録しました（全6部位：武器・頭・胸・脚・靴・装飾）。`,
  };
}

export function applyEquipmentPreset(
  player: PlayerState,
  slotIndex: 1 | 2 | 3
): {
  success: boolean;
  updatedPlayer: PlayerState;
  presetName: string;
  statDiff: { atkDiff: number; critDiff: number; hpDiff: number; mpDiff: number };
  message: string;
} {
  const presets = player.equipmentPresets || [null, null, null];
  const preset = presets[slotIndex - 1];
  if (!preset) {
    return {
      success: false,
      updatedPlayer: player,
      presetName: `プリセット ${slotIndex}`,
      statDiff: { atkDiff: 0, critDiff: 0, hpDiff: 0, mpDiff: 0 },
      message: `プリセット ${slotIndex} はまだ登録されていません。`,
    };
  }

  const prevAtk = computeTotalAtk(player);
  const prevCrit = computeTotalCrit(player);
  const prevHp = player.maxHp;
  const prevMp = player.maxMp;
  const prevBonuses = computeEquipmentBonuses(player);

  const nextChest: EquipmentItem = {
    ...(preset.chestItem || preset.armorItem || INITIAL_CHEST_ITEM),
    slot: 'chest',
  };
  const nextPlayerBase: PlayerState = {
    ...player,
    weaponName: preset.weaponItem.baseName,
    weaponRarity: preset.weaponItem.rarity,
    weaponLv: preset.weaponItem.enhanceLv ?? 0,
    weaponEnchants: preset.weaponItem.enchants || [],
    weaponItem: { ...preset.weaponItem, slot: 'weapon' },
    headItem: preset.headItem ? { ...preset.headItem, slot: 'head' } : (player.headItem || INITIAL_HEAD_ITEM),
    chestItem: nextChest,
    legsItem: preset.legsItem ? { ...preset.legsItem, slot: 'legs' } : (player.legsItem || INITIAL_LEGS_ITEM),
    bootsItem: preset.bootsItem ? { ...preset.bootsItem, slot: 'boots' } : (player.bootsItem || INITIAL_BOOTS_ITEM),
    armorItem: nextChest,
    accessoryItem: { ...preset.accessoryItem, slot: 'accessory' },
  };

  const nextBonuses = computeEquipmentBonuses(nextPlayerBase);
  const hpBonusDiff = nextBonuses.maxHpBonus - prevBonuses.maxHpBonus;
  const mpBonusDiff = nextBonuses.maxMpBonus - prevBonuses.maxMpBonus;
  const nextMaxHp = Math.max(500, player.maxHp + hpBonusDiff);
  const nextMaxMp = Math.max(200, player.maxMp + mpBonusDiff);

  const updatedPlayer: PlayerState = {
    ...nextPlayerBase,
    maxHp: nextMaxHp,
    hp: Math.min(nextMaxHp, Math.max(1, player.hp + Math.max(0, hpBonusDiff))),
    maxMp: nextMaxMp,
    mp: Math.min(nextMaxMp, Math.max(0, player.mp + Math.max(0, mpBonusDiff))),
  };

  const statDiff = {
    atkDiff: computeTotalAtk(updatedPlayer) - prevAtk,
    critDiff: computeTotalCrit(updatedPlayer) - prevCrit,
    hpDiff: updatedPlayer.maxHp - prevHp,
    mpDiff: updatedPlayer.maxMp - prevMp,
  };

  const fmt = (n: number, suffix = '') => `${n >= 0 ? '+' : ''}${n}${suffix}`;
  return {
    success: true,
    updatedPlayer,
    presetName: preset.name,
    statDiff,
    message: `⚡『${preset.name}』に装備切替 (ATK ${fmt(statDiff.atkDiff)} / 会心 ${fmt(statDiff.critDiff, '%')} / HP ${fmt(statDiff.hpDiff)} / MP ${fmt(statDiff.mpDiff)})`,
  };
}

// ============================================================================
// AUTO-SELL SYSTEM (持ち物・装備・モンスター遺品の自動売却)
// ============================================================================
export function shouldAutoSellEquipment(item: EquipmentItem, settings?: AutoSellSettings): boolean {
  if (!settings || !settings.enabled || !settings.sellEquipment) return false;
  const maxRankIdx = getEquipmentRarityInfo(settings.maxRarity).rankIndex;
  const itemRankIdx = getEquipmentRarityInfo(item.rarity).rankIndex;
  return itemRankIdx <= maxRankIdx;
}

export function shouldAutoSellMonsterDrop(dropName: string, settings?: AutoSellSettings): boolean {
  if (!settings || !settings.enabled || !settings.sellMonsterDrops) return false;
  const idx = MONSTER_DROP_ITEMS.findIndex((d) => d.name === dropName);
  if (idx < 0) return false;
  return idx <= Math.max(0, settings.maxDropTierIndex ?? 1);
}

export function executeAutoSell(
  player: PlayerState,
  materials: Record<string, number>,
  overrideSettings?: AutoSellSettings
): {
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  soldEquipCount: number;
  soldDropCount: number;
  totalGoldGained: number;
  message: string;
} {
  const settings = overrideSettings || player.autoSellSettings || DEFAULT_AUTO_SELL_SETTINGS;
  const maxRankIdx = getEquipmentRarityInfo(settings.maxRarity).rankIndex;

  let soldEquipCount = 0;
  let soldDropCount = 0;
  let totalGoldGained = 0;

  let remainingBag = [...(player.equipmentBag || [])];
  const lockedSet = new Set(player.lockedEquipmentIds || []);
  if (settings.sellEquipment) {
    const keep: EquipmentItem[] = [];
    for (const item of remainingBag) {
      if (!lockedSet.has(item.id) && getEquipmentRarityInfo(item.rarity).rankIndex <= maxRankIdx) {
        soldEquipCount += 1;
        totalGoldGained += item.sellValue;
      } else {
        keep.push(item);
      }
    }
    remainingBag = keep;
  }

  const nextMaterials = { ...materials };
  if (settings.sellMonsterDrops) {
    MONSTER_DROP_ITEMS.forEach((drop, idx) => {
      if (idx <= (settings.maxDropTierIndex ?? 1)) {
        const count = nextMaterials[drop.name] || 0;
        if (count > 0) {
          soldDropCount += count;
          totalGoldGained += count * drop.unitPrice;
          nextMaterials[drop.name] = 0;
        }
      }
    });
  }

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + totalGoldGained,
    equipmentBag: remainingBag,
  };

  return {
    updatedPlayer,
    updatedMaterials: nextMaterials,
    soldEquipCount,
    soldDropCount,
    totalGoldGained,
    message:
      totalGoldGained > 0
        ? `💰【自動売却】装備 ${soldEquipCount}点・遺品 ${soldDropCount}個を売却し、+${totalGoldGained.toLocaleString()} G を獲得しました！`
        : '自動売却の対象となる低ランク装備や遺品はありませんでした。',
  };
}

// ============================================================================
// GEAR EVOLUTION E -> LEGEND (武器・防具・装飾品の段階進化)
// ============================================================================
export interface GearEvolutionRequirement {
  currentRarity: EquipmentRarityId;
  nextRarity: EquipmentRarityId;
  requiredEnhanceLv: number;
  requiredGold: number;
  requiredRelicName: string;
  requiredRelicCount: number;
}

export function getGearEvolutionRequirement(
  currentRarity: EquipmentRarityId,
  slotInput: EquipmentSlot | 'armor'
): GearEvolutionRequirement | null {
  const slot = normalizeEquipmentSlot(slotInput);
  const curInfo = getEquipmentRarityInfo(currentRarity);
  if (curInfo.rankIndex >= EQUIPMENT_RARITIES.length - 1) return null;
  const nextInfo = EQUIPMENT_RARITIES[curInfo.rankIndex + 1];

  // Evolution requires reaching full +100 enhancement level!
  const requiredEnhanceLv = EVOLUTION_REQUIRED_ENHANCE_LV;
  const slotCostScale =
    slot === 'weapon' ? 1.0 : slot === 'chest' ? 0.9 : slot === 'accessory' ? 0.85 : 0.78;
  const requiredGold = Math.round(1200 * Math.pow(1.62, curInfo.rankIndex) * slotCostScale);

  const dropIdx = Math.min(
    MONSTER_DROP_ITEMS.length - 1,
    Math.floor((curInfo.rankIndex * MONSTER_DROP_ITEMS.length) / 10)
  );
  const requiredRelic = MONSTER_DROP_ITEMS[dropIdx];
  const requiredRelicCount = 2 + Math.floor(curInfo.rankIndex / 2);

  return {
    currentRarity: curInfo.id,
    nextRarity: nextInfo.id,
    requiredEnhanceLv,
    requiredGold,
    requiredRelicName: requiredRelic.name,
    requiredRelicCount,
  };
}

export function evolveGearSlot(
  player: PlayerState,
  slotInput: EquipmentSlot | 'armor',
  materials: Record<string, number>
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  nextRarity?: EquipmentRarityId;
  message: string;
} {
  const slot = normalizeEquipmentSlot(slotInput);
  const currentEq = slot === 'weapon' ? undefined : getEquippedItemForSlot(player, slot);
  const currentRarity: EquipmentRarityId =
    slot === 'weapon' ? player.weaponRarity || 'E' : currentEq?.rarity || 'E';

  const req = getGearEvolutionRequirement(currentRarity, slot);
  const slotLabel = getEquipmentSlotLabel(slot);

  if (!req) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `${slotLabel}はすでに最高ランク≪レジェンド≫に到達しています！`,
    };
  }

  const currentEnhLv = getGearEnhanceLv(player, slot);
  if (currentEnhLv < req.requiredEnhanceLv) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `【進化条件未達】≪${req.currentRarity}→${req.nextRarity}≫進化には${slotLabel}強化 +${req.requiredEnhanceLv}（最大段階）が必要です（現在 +${currentEnhLv}）。`,
    };
  }

  if (player.gold < req.requiredGold) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `【進化費用不足】${req.requiredGold.toLocaleString()} G が必要です。`,
    };
  }

  const heldRelic = materials[req.requiredRelicName] || 0;
  if (heldRelic < req.requiredRelicCount) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `【遺品不足】モンスターの遺品『${req.requiredRelicName}』が ${req.requiredRelicCount}個 必要です（所持: ${heldRelic}個）。`,
    };
  }

  const prevBonuses = computeEquipmentBonuses(player);
  const nextMaterials = {
    ...materials,
    [req.requiredRelicName]: heldRelic - req.requiredRelicCount,
  };

  let nextPlayer: PlayerState = {
    ...player,
    gold: player.gold - req.requiredGold,
  };

  if (slot === 'weapon') {
    const newTemplate = createEquipmentItem('weapon', req.nextRarity, undefined, '鍛冶進化', 0.5);
    const nextWeaponName =
      getEquipmentRarityInfo(req.nextRarity).rankIndex >= 5 ? newTemplate.baseName : player.weaponName;
    nextPlayer.weaponRarity = req.nextRarity;
    nextPlayer.weaponName = nextWeaponName;
    nextPlayer.weaponItem = {
      ...newTemplate,
      baseName: nextWeaponName,
      enhanceLv: player.weaponLv,
      enchants: player.weaponEnchants || [],
    };
  } else {
    const upgraded = createEquipmentItem(slot, req.nextRarity, undefined, '鍛冶進化', 0.5);
    const evolvedItem: EquipmentItem = {
      ...upgraded,
      id: currentEq?.id || upgraded.id,
      slot,
      enhanceLv: currentEq?.enhanceLv || 0,
      enchants: currentEq?.enchants || [],
    };
    if (slot === 'head') nextPlayer.headItem = evolvedItem;
    else if (slot === 'chest') {
      nextPlayer.chestItem = evolvedItem;
      nextPlayer.armorItem = evolvedItem;
    } else if (slot === 'legs') nextPlayer.legsItem = evolvedItem;
    else if (slot === 'boots') nextPlayer.bootsItem = evolvedItem;
    else if (slot === 'accessory') nextPlayer.accessoryItem = evolvedItem;
  }

  const nextBonuses = computeEquipmentBonuses(nextPlayer);
  const hpDiff = nextBonuses.maxHpBonus - prevBonuses.maxHpBonus;
  const mpDiff = nextBonuses.maxMpBonus - prevBonuses.maxMpBonus;
  const nextMaxHp = Math.max(500, nextPlayer.maxHp + hpDiff);
  const nextMaxMp = Math.max(200, nextPlayer.maxMp + mpDiff);

  nextPlayer = {
    ...nextPlayer,
    maxHp: nextMaxHp,
    hp: Math.min(nextMaxHp, nextPlayer.hp + Math.max(0, hpDiff)),
    maxMp: nextMaxMp,
    mp: Math.min(nextMaxMp, nextPlayer.mp + Math.max(0, mpDiff)),
  };

  return {
    success: true,
    updatedPlayer: nextPlayer,
    updatedMaterials: nextMaterials,
    nextRarity: req.nextRarity,
    message: `🔥【${slotLabel}進化成功！】≪${req.currentRarity}≫ → ≪${req.nextRarity}≫ に進化しました！（${req.requiredRelicName} ×${req.requiredRelicCount} & ${req.requiredGold.toLocaleString()} G 消費）`,
  };
}

// ============================================================================
// RAID BOSS RANK SYSTEM (E〜S)
// ============================================================================
export interface RaidBossRankConfig {
  rank: RaidBossRank;
  title: string;
  recommendedLv: number;
  hpMult: number;
  atkMult: number;
  rewardMult: number;
  dropQuantity: number;
  badgeClass: string;
}

export const RAID_BOSS_RANK_CONFIGS: RaidBossRankConfig[] = [
  { rank: 'E', title: 'E級・目覚めの冥龍', recommendedLv: 1, hpMult: 0.55, atkMult: 0.6, rewardMult: 0.75, dropQuantity: 2, badgeClass: 'text-slate-200 border-slate-500/60 bg-slate-900' },
  { rank: 'D', title: 'D級・黒翼の侵攻龍', recommendedLv: 12, hpMult: 0.8, atkMult: 0.85, rewardMult: 1.0, dropQuantity: 3, badgeClass: 'text-emerald-200 border-emerald-500/60 bg-emerald-950/60' },
  { rank: 'C', title: 'C級・蒼穹の星蝕龍', recommendedLv: 25, hpMult: 1.15, atkMult: 1.1, rewardMult: 1.4, dropQuantity: 3, badgeClass: 'text-sky-200 border-sky-500/60 bg-sky-950/60' },
  { rank: 'B', title: 'B級・深淵の覇王龍', recommendedLv: 40, hpMult: 1.7, atkMult: 1.45, rewardMult: 2.0, dropQuantity: 4, badgeClass: 'text-violet-200 border-violet-500/60 bg-violet-950/60' },
  { rank: 'A', title: 'A級・終焉の煉獄龍', recommendedLv: 55, hpMult: 2.5, atkMult: 1.9, rewardMult: 3.0, dropQuantity: 5, badgeClass: 'text-amber-200 border-amber-500/60 bg-amber-950/60' },
  { rank: 'S', title: 'S級・創世神蝕バハムート', recommendedLv: 75, hpMult: 3.8, atkMult: 2.5, rewardMult: 4.8, dropQuantity: 7, badgeClass: 'text-rose-200 border-rose-500/60 bg-rose-950/70' },
];

export function getRaidBossRankConfig(rank: RaidBossRank = 'E'): RaidBossRankConfig {
  return RAID_BOSS_RANK_CONFIGS.find((r) => r.rank === rank) || RAID_BOSS_RANK_CONFIGS[0];
}

// ============================================================================
// ALLY ATTACK (Lv.10+) & ALLY ROLES (Lv.25+)
// ============================================================================
export interface AllyRoleDefinition {
  id: AllyRoleId;
  name: string;
  badge: string;
  damageMult: number;
  staggerMult: number;
  partyHealPercent: number;
  desc: string;
}

export const ALLY_ROLE_DEFINITIONS: AllyRoleDefinition[] = [
  { id: 'vanguard', name: '盾騎士 (ヴァンガード)', badge: '🛡️盾騎士', damageMult: 1.0, staggerMult: 1.35, partyHealPercent: 0, desc: '堅牢な盾撃で敵の体幹ゲージを+35%多く削る前衛役職' },
  { id: 'berserker', name: '狂戦士 (バーサーカー)', badge: '⚔️狂戦士', damageMult: 1.55, staggerMult: 1.1, partyHealPercent: 0, desc: '味方の自動攻撃ダメージを1.55倍に引き上げる攻撃特化役職' },
  { id: 'cleric', name: '聖職者 (クレリック)', badge: '✨聖職者', damageMult: 0.85, staggerMult: 0.9, partyHealPercent: 5, desc: '攻撃毎に聖光を放ち、プレイヤーのHPを5%回復する支援役職' },
  { id: 'arcanist', name: '魔導士 (アルカニスト)', badge: '🔮魔導士', damageMult: 1.25, staggerMult: 1.2, partyHealPercent: 2, desc: '星辰魔弾でダメージ1.25倍・体幹1.2倍＆微回復を両立' },
];

export function canAlliesAttack(level: number): boolean {
  return (level || 1) >= ALLY_ATTACK_UNLOCK_LV;
}

export function canAssignAllyRoles(level: number): boolean {
  return (level || 1) >= ALLY_ROLE_UNLOCK_LV;
}

export function getAllyRoleDefinition(roleId?: AllyRoleId): AllyRoleDefinition {
  return ALLY_ROLE_DEFINITIONS.find((r) => r.id === roleId) || ALLY_ROLE_DEFINITIONS[0];
}

export function setAllyRole(
  player: PlayerState,
  allyId: string,
  roleId: AllyRoleId
): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  if (!canAssignAllyRoles(player.level)) {
    return {
      success: false,
      updatedPlayer: player,
      message: `味方の役職変更はプレイヤー Lv.${ALLY_ROLE_UNLOCK_LV} 以上で解放されます（現在 Lv.${player.level}）。`,
    };
  }
  const roleDef = getAllyRoleDefinition(roleId);
  return {
    success: true,
    updatedPlayer: {
      ...player,
      allyRoles: {
        ...(player.allyRoles || {}),
        [allyId]: roleId,
      },
    },
    message: `🤝 味方の役職を【${roleDef.name}】に設定しました！`,
  };
}

// ============================================================================
// JOB CHANGE (Lv.50+), COLOSSEUM (Lv.50+), BATTLE ARENA (Lv.50+)
// ============================================================================
export interface PlayerJobDefinition {
  id: PlayerJobId;
  name: string;
  requiredLevel: number;
  atkMult: number;
  critBonus: number;
  hpBonus: number;
  mpBonus: number;
  desc: string;
}

export const PLAYER_JOB_DEFINITIONS: PlayerJobDefinition[] = [
  { id: 'paladin', name: 'パラディン', requiredLevel: 1, atkMult: 1.0, critBonus: 0, hpBonus: 0, mpBonus: 0, desc: '攻守のバランスに優れた初期聖騎士クラス。' },
  { id: 'holy_knight', name: 'ホーリーナイト', requiredLevel: ADVANCED_CONTENT_UNLOCK_LV, atkMult: 1.18, critBonus: 6, hpBonus: 420, mpBonus: 120, desc: '聖堂の祝福を受けた上位騎士。HPと持続戦能力が大幅上昇。' },
  { id: 'dragon_breaker', name: 'ドラゴンブレイカー', requiredLevel: ADVANCED_CONTENT_UNLOCK_LV, atkMult: 1.35, critBonus: 10, hpBonus: 220, mpBonus: 60, desc: '竜殺しの剛剣を振るう超火力職。攻撃力倍率×1.35。' },
  { id: 'archmage', name: 'アークメイジ', requiredLevel: ADVANCED_CONTENT_UNLOCK_LV, atkMult: 1.24, critBonus: 8, hpBonus: 120, mpBonus: 380, desc: '莫大な魔力と星辰魔法を操る大魔導士。最大MP+380。' },
  { id: 'shadow_assassin', name: 'シャドウアサシン', requiredLevel: ADVANCED_CONTENT_UNLOCK_LV, atkMult: 1.26, critBonus: 22, hpBonus: 160, mpBonus: 140, desc: '神速の連撃と致命的な会心の一撃を叩き込む暗殺者。会心+22%。' },
];

export function changePlayerJob(
  player: PlayerState,
  jobId: PlayerJobId
): {
  success: boolean;
  updatedPlayer: PlayerState;
  message: string;
} {
  const target = PLAYER_JOB_DEFINITIONS.find((j) => j.id === jobId);
  if (!target) {
    return { success: false, updatedPlayer: player, message: '指定された職業が見つかりません。' };
  }
  if ((player.level || 1) < target.requiredLevel) {
    return {
      success: false,
      updatedPlayer: player,
      message: `転職【${target.name}】にはプレイヤー Lv.${target.requiredLevel} 以上が必要です（現在 Lv.${player.level}）。`,
    };
  }
  if (player.job === target.name) {
    return {
      success: true,
      updatedPlayer: player,
      message: `現在すでに【${target.name}】に就いています。`,
    };
  }

  const prevJob = getActiveJobModifier(player.job);
  const hpDiff = target.hpBonus - prevJob.hpBonus;
  const mpDiff = target.mpBonus - prevJob.mpBonus;
  const nextMaxHp = Math.max(500, player.maxHp + hpDiff);
  const nextMaxMp = Math.max(200, player.maxMp + mpDiff);

  return {
    success: true,
    updatedPlayer: {
      ...player,
      job: target.name,
      maxHp: nextMaxHp,
      hp: Math.min(nextMaxHp, Math.max(1, player.hp + Math.max(0, hpDiff))),
      maxMp: nextMaxMp,
      mp: Math.min(nextMaxMp, Math.max(0, player.mp + Math.max(0, mpDiff))),
    },
    message: `👑【転職完了】職業を『${target.name}』へクラスチェンジしました！ (${target.desc})`,
  };
}

export interface ColosseumChallenge {
  wave: number;
  title: string;
  enemyName: string;
  enemyHp: number;
  enemyAtk: number;
  rewardGold: number;
  rewardExp: number;
  rewardStones: number;
  rewardShards: number;
  rewardRelicName: string;
}

export const COLOSSEUM_CHALLENGES: ColosseumChallenge[] = [
  { wave: 1, title: '第1戦・鋼鉄の闘士群', enemyName: '闘技のアイアン・グラディエーター', enemyHp: 3200, enemyAtk: 95, rewardGold: 2250, rewardExp: 450, rewardStones: 3, rewardShards: 6, rewardRelicName: '古代ゴーレムの動力核' },
  { wave: 2, title: '第2戦・星辰魔導団', enemyName: '星詠みの大賢者オルフェウス', enemyHp: 5400, enemyAtk: 135, rewardGold: 3750, rewardExp: 720, rewardStones: 5, rewardShards: 10, rewardRelicName: '星詠みの魔導布' },
  { wave: 3, title: '第3戦・深淵魔獣連戦', enemyName: '深淵の双頭キマイラ', enemyHp: 8200, enemyAtk: 175, rewardGold: 6000, rewardExp: 1100, rewardStones: 7, rewardShards: 15, rewardRelicName: '迷宮守護者の深淵結晶' },
  { wave: 4, title: '第4戦・覇王近衛騎士団', enemyName: '蒼穹の竜騎士ヴァルキリア', enemyHp: 12500, enemyAtk: 220, rewardGold: 9250, rewardExp: 1650, rewardStones: 10, rewardShards: 22, rewardRelicName: '境界覇者の虚空印章' },
  { wave: 5, title: '決勝戦・コロシアム王者', enemyName: '【コロシアム王者】黄金龍帝レオンハルト', enemyHp: 19000, enemyAtk: 280, rewardGold: 15000, rewardExp: 2600, rewardStones: 15, rewardShards: 35, rewardRelicName: '獄炎竜の紅蓮鱗' },
];

export function resolveColosseumClear(
  player: PlayerState,
  materials: Record<string, number>,
  wave: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  message: string;
} {
  if ((player.level || 1) < ADVANCED_CONTENT_UNLOCK_LV) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `コロシアム挑戦にはプレイヤー Lv.${ADVANCED_CONTENT_UNLOCK_LV} 以上が必要です。`,
    };
  }
  const ch = COLOSSEUM_CHALLENGES.find((c) => c.wave === wave) || COLOSSEUM_CHALLENGES[0];
  const baseUpdated: PlayerState = {
    ...player,
    gold: player.gold + ch.rewardGold,
    stones: player.stones + ch.rewardStones,
    equipShards: (player.equipShards || 0) + ch.rewardShards,
    colosseumBestWave: Math.max(player.colosseumBestWave || 0, ch.wave),
    colosseumClears: (player.colosseumClears || 0) + 1,
    fulfillmentPts: (player.fulfillmentPts || 0) + 15,
  };
  const expRes = awardPlayerExp(baseUpdated, ch.rewardExp);
  const nextMaterials = {
    ...materials,
    [ch.rewardRelicName]: (materials[ch.rewardRelicName] || 0) + 2,
  };
  return {
    success: true,
    updatedPlayer: expRes.updatedPlayer,
    updatedMaterials: nextMaterials,
    message: `🏟️【コロシアム制覇】『${ch.title}』突破！ +${ch.rewardGold.toLocaleString()} G / +${ch.rewardExp} EXP / 魔石+${ch.rewardStones} / ${ch.rewardRelicName}×2`,
  };
}

export interface ArenaDuelist {
  rank: number;
  id: string;
  name: string;
  jobTitle: string;
  powerRating: number;
  hp: number;
  atk: number;
  rewardGold: number;
  rewardExp: number;
  rewardMedals: number;
  rewardRelicName: string;
}

export const ARENA_DUELISTS: ArenaDuelist[] = [
  { rank: 1, id: 'arena_1', name: '疾風の剣士ライナー', jobTitle: '銀翼のデュエリスト', powerRating: 480, hp: 3600, atk: 110, rewardGold: 2100, rewardExp: 500, rewardMedals: 1, rewardRelicName: '闇ゴブリンの魔角' },
  { rank: 2, id: 'arena_2', name: '氷華の魔導姫セレスティア', jobTitle: '氷結の決闘者', powerRating: 720, hp: 5800, atk: 150, rewardGold: 3500, rewardExp: 800, rewardMedals: 2, rewardRelicName: '星詠みの魔導布' },
  { rank: 3, id: 'arena_3', name: '剛腕の重戦車バルバロス', jobTitle: '鉄壁の闘将', powerRating: 1050, hp: 9000, atk: 195, rewardGold: 5750, rewardExp: 1200, rewardMedals: 2, rewardRelicName: '古代ゴーレムの動力核' },
  { rank: 4, id: 'arena_4', name: '影刃の執行者クロウ', jobTitle: '深淵の刺客', powerRating: 1450, hp: 13200, atk: 240, rewardGold: 9000, rewardExp: 1800, rewardMedals: 3, rewardRelicName: '境界覇者の虚空印章' },
  { rank: 5, id: 'arena_5', name: '聖剣皇帝ジークフリート', jobTitle: '闘技場絶対王者', powerRating: 2100, hp: 20500, atk: 310, rewardGold: 16000, rewardExp: 2900, rewardMedals: 5, rewardRelicName: '星蝕竜の冥星核' },
];

export function resolveArenaVictory(
  player: PlayerState,
  materials: Record<string, number>,
  duelistId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  message: string;
} {
  if ((player.level || 1) < ADVANCED_CONTENT_UNLOCK_LV) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `闘技場挑戦にはプレイヤー Lv.${ADVANCED_CONTENT_UNLOCK_LV} 以上が必要です。`,
    };
  }
  const duelist = ARENA_DUELISTS.find((d) => d.id === duelistId) || ARENA_DUELISTS[0];
  const baseUpdated: PlayerState = {
    ...player,
    gold: player.gold + duelist.rewardGold,
    guildMedals: (player.guildMedals || 0) + duelist.rewardMedals,
    arenaWins: (player.arenaWins || 0) + 1,
    arenaRank: Math.max(player.arenaRank || 1, duelist.rank + 1),
    fulfillmentPts: (player.fulfillmentPts || 0) + 15,
  };
  const expRes = awardPlayerExp(baseUpdated, duelist.rewardExp);
  const nextMaterials = {
    ...materials,
    [duelist.rewardRelicName]: (materials[duelist.rewardRelicName] || 0) + 2,
  };
  return {
    success: true,
    updatedPlayer: expRes.updatedPlayer,
    updatedMaterials: nextMaterials,
    message: `⚔️【闘技場決闘勝利】Rank.${duelist.rank}『${duelist.name}』を撃破！ +${duelist.rewardGold.toLocaleString()} G / +${duelist.rewardExp} EXP / 勲章+${duelist.rewardMedals} / ${duelist.rewardRelicName}×2`,
  };
}

// ============================================================================
// ROYAL CASINO SYSTEM (Coins, Slots, High & Low, European Roulette, Prizes)
// ============================================================================

export const CASINO_COIN_BUY_RATE = 1000;
export const CASINO_COIN_SELL_RATE = 800;

export function buyCasinoCoins(
  player: PlayerState,
  coinAmount: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  goldCost: number;
  message: string;
} {
  const amt = Math.floor(coinAmount);
  if (amt <= 0) {
    return { success: false, updatedPlayer: player, goldCost: 0, message: '購入枚数を1以上にしてください。' };
  }
  const goldCost = amt * CASINO_COIN_BUY_RATE;
  if (player.gold < goldCost) {
    return {
      success: false,
      updatedPlayer: player,
      goldCost,
      message: `ゴールドが不足しています（必要: ${goldCost.toLocaleString()} G）。`,
    };
  }
  return {
    success: true,
    updatedPlayer: {
      ...player,
      gold: player.gold - goldCost,
      casinoCoins: (player.casinoCoins || 0) + amt,
    },
    goldCost,
    message: `🪙 ${goldCost.toLocaleString()} G でカジノコイン +${amt.toLocaleString()} 枚を購入しました！`,
  };
}

export function sellCasinoCoins(
  player: PlayerState,
  coinAmount: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  goldGained: number;
  message: string;
} {
  const amt = Math.floor(coinAmount);
  const owned = player.casinoCoins || 0;
  if (amt <= 0 || owned < amt) {
    return {
      success: false,
      updatedPlayer: player,
      goldGained: 0,
      message: `換金するカジノコインが不足しています（所持: ${owned.toLocaleString()} 枚）。`,
    };
  }
  const goldGained = amt * CASINO_COIN_SELL_RATE;
  return {
    success: true,
    updatedPlayer: {
      ...player,
      gold: player.gold + goldGained,
      casinoCoins: owned - amt,
    },
    goldGained,
    message: `💰 カジノコイン ${amt.toLocaleString()} 枚を +${goldGained.toLocaleString()} G に換金しました！`,
  };
}

export type CasinoSlotSymbolId = '7' | 'crystal' | 'crown' | 'dragon' | 'sword' | 'coin';

export interface CasinoSlotSymbol {
  id: CasinoSlotSymbolId;
  icon: string;
  label: string;
  weight: number;
  tripleMult: number;
}

export const CASINO_SLOT_SYMBOLS: CasinoSlotSymbol[] = [
  { id: '7', icon: '7️⃣', label: 'セブン', weight: 115, tripleMult: 300 },
  { id: 'crystal', icon: '💠', label: '星晶', weight: 140, tripleMult: 140 },
  { id: 'crown', icon: '👑', label: '王冠', weight: 160, tripleMult: 80 },
  { id: 'dragon', icon: '🐉', label: '竜紋', weight: 175, tripleMult: 45 },
  { id: 'sword', icon: '⚔️', label: '聖剣', weight: 195, tripleMult: 28 },
  { id: 'coin', icon: '🪙', label: '金貨', weight: 215, tripleMult: 18 },
];

export function getCasinoSlotTripleOdds(): Array<{
  symbol: CasinoSlotSymbol;
  probabilityPercent: string;
}> {
  const totalWeight = CASINO_SLOT_SYMBOLS.reduce((sum, s) => sum + s.weight, 0) || 1;
  return CASINO_SLOT_SYMBOLS.map((symbol) => {
    const p = Math.pow(symbol.weight / totalWeight, 3) * 100;
    return {
      symbol,
      probabilityPercent: `${p.toFixed(2)}%`,
    };
  });
}

function pickSlotSymbol(roll0to1: number): CasinoSlotSymbol {
  const clamped = Math.max(0, Math.min(0.999999, roll0to1));
  const totalWeight = CASINO_SLOT_SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
  let cursor = clamped * totalWeight;
  for (const sym of CASINO_SLOT_SYMBOLS) {
    cursor -= sym.weight;
    if (cursor < 0) return sym;
  }
  return CASINO_SLOT_SYMBOLS[CASINO_SLOT_SYMBOLS.length - 1];
}

export function playCasinoSlot(
  player: PlayerState,
  betCoins: number,
  rolls: [number, number, number]
): {
  success: boolean;
  updatedPlayer: PlayerState;
  reels: [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol];
  payout: number;
  netProfit: number;
  outcomeLabel: string;
} {
  const bet = Math.floor(betCoins);
  const owned = player.casinoCoins || 0;
  const fallbackReels: [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol] = [
    CASINO_SLOT_SYMBOLS[5],
    CASINO_SLOT_SYMBOLS[5],
    CASINO_SLOT_SYMBOLS[5],
  ];
  if (bet <= 0 || owned < bet) {
    return {
      success: false,
      updatedPlayer: player,
      reels: fallbackReels,
      payout: 0,
      netProfit: 0,
      outcomeLabel: `コインが不足しています（必要: ${bet} 枚）。`,
    };
  }

  const r0 = pickSlotSymbol(rolls[0]);
  const r1 = pickSlotSymbol(rolls[1]);
  const r2 = pickSlotSymbol(rolls[2]);
  const reels: [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol] = [r0, r1, r2];

  let payout = 0;
  let outcomeLabel = 'ハズレ…（3つ全て揃うと高配当獲得！）';

  // Strict 3-of-a-kind payout only (modern slot odds with boosted jackpots)
  if (r0.id === r1.id && r1.id === r2.id) {
    payout = bet * r0.tripleMult;
    outcomeLabel =
      r0.id === '7'
        ? `🎉 SUPER JACKPOT!! 7️⃣7️⃣7️⃣ 3つ揃い！ (${r0.tripleMult}倍 / +${payout.toLocaleString()} 枚)`
        : `✨ ${r0.icon}${r1.icon}${r2.icon} 3つ揃い大当たり！ (${r0.tripleMult}倍 / +${payout.toLocaleString()} 枚)`;
  }

  const nextCoins = owned - bet + payout;
  const netProfit = payout - bet;
  return {
    success: true,
    updatedPlayer: {
      ...player,
      casinoCoins: nextCoins,
      casinoTotalSpentCoins: (player.casinoTotalSpentCoins || 0) + bet,
      casinoTotalWonCoins: (player.casinoTotalWonCoins || 0) + payout,
    },
    reels,
    payout,
    netProfit,
    outcomeLabel,
  };
}

export function playCasinoHighLow(
  player: PlayerState,
  betCoins: number,
  currentCard: number,
  guess: 'high' | 'low',
  nextRoll0to1: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  nextCard: number;
  result: 'win' | 'lose' | 'push';
  payout: number;
  outcomeLabel: string;
} {
  const bet = Math.floor(betCoins);
  const owned = player.casinoCoins || 0;
  const nextCard = Math.max(1, Math.min(13, Math.floor(Math.max(0, Math.min(0.999999, nextRoll0to1)) * 13) + 1));

  if (bet <= 0 || owned < bet) {
    return {
      success: false,
      updatedPlayer: player,
      nextCard: currentCard,
      result: 'lose',
      payout: 0,
      outcomeLabel: `コインが不足しています（必要: ${bet} 枚）。`,
    };
  }

  let result: 'win' | 'lose' | 'push' = 'lose';
  let payout = 0;
  let outcomeLabel = '';

  if (nextCard === currentCard) {
    result = 'push';
    payout = bet;
    outcomeLabel = `引き分け (${nextCard})！ベット ${bet.toLocaleString()} 枚を返却。`;
  } else if ((guess === 'high' && nextCard > currentCard) || (guess === 'low' && nextCard < currentCard)) {
    result = 'win';
    payout = bet * 2;
    outcomeLabel = `🎉 予想的中！ (${currentCard} → ${nextCard}) +${payout.toLocaleString()} 枚獲得！`;
  } else {
    result = 'lose';
    payout = 0;
    outcomeLabel = `💥 残念… (${currentCard} → ${nextCard})`;
  }

  return {
    success: true,
    updatedPlayer: {
      ...player,
      casinoCoins: owned - bet + payout,
      casinoTotalSpentCoins: (player.casinoTotalSpentCoins || 0) + bet,
      casinoTotalWonCoins: (player.casinoTotalWonCoins || 0) + payout,
    },
    nextCard,
    result,
    payout,
    outcomeLabel,
  };
}

export const CASINO_ROULETTE_RED_NUMBERS = new Set<number>([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export type CasinoRouletteBet = 'red' | 'black' | 'even' | 'odd' | 'zero' | number;

export function getRoulettePocketColor(pocket: number): 'green' | 'red' | 'black' {
  if (pocket === 0) return 'green';
  return CASINO_ROULETTE_RED_NUMBERS.has(pocket) ? 'red' : 'black';
}

export function playCasinoRoulette(
  player: PlayerState,
  betCoins: number,
  bet: CasinoRouletteBet,
  roll0to1: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  pocket: number;
  color: 'green' | 'red' | 'black';
  won: boolean;
  payout: number;
  outcomeLabel: string;
} {
  const stake = Math.floor(betCoins);
  const owned = player.casinoCoins || 0;
  const pocket = Math.max(0, Math.min(36, Math.floor(Math.max(0, Math.min(0.999999, roll0to1)) * 37)));
  const color = getRoulettePocketColor(pocket);

  if (stake <= 0 || owned < stake) {
    return {
      success: false,
      updatedPlayer: player,
      pocket,
      color,
      won: false,
      payout: 0,
      outcomeLabel: `コインが不足しています（必要: ${stake} 枚）。`,
    };
  }

  let won = false;
  let multiplier = 0;
  if (typeof bet === 'number') {
    if (pocket === bet) {
      won = true;
      multiplier = 35;
    }
  } else if (bet === 'zero') {
    if (pocket === 0) {
      won = true;
      multiplier = 35;
    }
  } else if (bet === 'red' && color === 'red') {
    won = true;
    multiplier = 2;
  } else if (bet === 'black' && color === 'black') {
    won = true;
    multiplier = 2;
  } else if (bet === 'even' && pocket !== 0 && pocket % 2 === 0) {
    won = true;
    multiplier = 2;
  } else if (bet === 'odd' && pocket % 2 === 1) {
    won = true;
    multiplier = 2;
  }

  const payout = won ? stake * multiplier : 0;
  const colorLabel = color === 'green' ? '緑' : color === 'red' ? '赤' : '黒';
  const outcomeLabel = won
    ? `🎡 的中！【${pocket} (${colorLabel})】 ${multiplier}倍 (+${payout.toLocaleString()} 枚)！`
    : `🎡 出目は【${pocket} (${colorLabel})】でした…`;

  return {
    success: true,
    updatedPlayer: {
      ...player,
      casinoCoins: owned - stake + payout,
      casinoTotalSpentCoins: (player.casinoTotalSpentCoins || 0) + stake,
      casinoTotalWonCoins: (player.casinoTotalWonCoins || 0) + payout,
    },
    pocket,
    color,
    won,
    payout,
    outcomeLabel,
  };
}

export interface CasinoPrizeItem {
  id: string;
  name: string;
  coinCost: number;
  desc: string;
  kind: 'stones' | 'shards' | 'combat_pack' | 'equipment';
  amount?: number;
  slot?: EquipmentSlot;
  rarity?: EquipmentRarityId;
  equipName?: string;
}

export const CASINO_PRIZES: CasinoPrizeItem[] = [
  {
    id: 'casino_stones_5',
    name: '精錬魔石 ×5',
    coinCost: 150,
    desc: '装備強化に必須の魔石を5個獲得',
    kind: 'stones',
    amount: 5,
  },
  {
    id: 'casino_shards_30',
    name: '装備結晶 ×30',
    coinCost: 280,
    desc: '高レア装備交換用の装備結晶を30個獲得',
    kind: 'shards',
    amount: 30,
  },
  {
    id: 'casino_combat_pack',
    name: '特級戦闘補給パック',
    coinCost: 220,
    desc: '特級回復・魔力霊水・戦神角笛を各3個獲得',
    kind: 'combat_pack',
    amount: 3,
  },
  {
    id: 'casino_ss_weapon',
    name: 'SS級『フォルトゥーナ聖剣』',
    coinCost: 1800,
    desc: '幸運の女神が宿るSSレア武器を装備バッグへ格納',
    kind: 'equipment',
    slot: 'weapon',
    rarity: 'SS',
    equipName: 'フォルトゥーナ聖剣',
  },
  {
    id: 'casino_sss_armor',
    name: 'SSS級『ロイヤルギャンブラー礼装』',
    coinCost: 3200,
    desc: '極限の輝きを放つSSSレア防具を装備バッグへ格納',
    kind: 'equipment',
    slot: 'chest',
    rarity: 'SSS',
    equipName: 'ロイヤルギャンブラー礼装',
  },
  {
    id: 'casino_legend_acc',
    name: 'レジェンド『運命の黄金ダイス指輪』',
    coinCost: 7500,
    desc: 'VIP最高峰レジェンド級装飾品を装備バッグへ格納',
    kind: 'equipment',
    slot: 'accessory',
    rarity: 'レジェンド',
    equipName: '運命の黄金ダイス指輪',
  },
];

export function redeemCasinoPrize(
  player: PlayerState,
  prizeId: string
): {
  success: boolean;
  updatedPlayer: PlayerState;
  grantedItem?: EquipmentItem;
  message: string;
} {
  const prize = CASINO_PRIZES.find((p) => p.id === prizeId);
  if (!prize) {
    return { success: false, updatedPlayer: player, message: '景品が見つかりません。' };
  }
  const owned = player.casinoCoins || 0;
  if (owned < prize.coinCost) {
    return {
      success: false,
      updatedPlayer: player,
      message: `カジノコインが不足しています（必要: ${prize.coinCost.toLocaleString()} 枚）。`,
    };
  }

  let nextPlayer: PlayerState = {
    ...player,
    casinoCoins: owned - prize.coinCost,
  };
  let grantedItem: EquipmentItem | undefined;

  if (prize.kind === 'stones') {
    nextPlayer.stones = (nextPlayer.stones || 0) + (prize.amount || 5);
  } else if (prize.kind === 'shards') {
    nextPlayer.equipShards = (nextPlayer.equipShards || 0) + (prize.amount || 30);
  } else if (prize.kind === 'combat_pack') {
    const qty = prize.amount || 3;
    const prevItems = nextPlayer.combatItems || {};
    nextPlayer.combatItems = {
      ...prevItems,
      item_hi_potion: (prevItems.item_hi_potion || 0) + qty,
      item_ether_tonic: (prevItems.item_ether_tonic || 0) + qty,
      item_berserk_horn: (prevItems.item_berserk_horn || 0) + qty,
    };
  } else if (prize.kind === 'equipment' && prize.slot && prize.rarity && prize.equipName) {
    grantedItem = createEquipmentItem(prize.slot, prize.rarity, prize.equipName, 'ロイヤルカジノVIP景品');
    nextPlayer.equipmentBag = [grantedItem, ...(nextPlayer.equipmentBag || [])];
  }

  return {
    success: true,
    updatedPlayer: nextPlayer,
    grantedItem,
    message: `🏆 カジノ景品【${prize.name}】を交換しました！ (-${prize.coinCost.toLocaleString()} 枚)`,
  };
}

// ============================================================================
// LABYRINTH EXPLORATION (Mini-Boss, Treasure Chest, Lost Villager)
// & INFINITE BOSS RUSH GIMMICKS (10F+ Evasion, 30F+ Minion Summoning)
// ============================================================================

export function getLabyrinthMiniBossConfig(floor: number): {
  floor: number;
  name: string;
  hp: number;
  maxStagger: number;
  baseDamage: number;
  goldReward: number;
  stoneReward: number;
  shardReward: number;
} {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const miniBossTitles = [
    '深淵の狂戦士オーガ',
    '魔晶甲冑の重騎士',
    '蒼炎のキマイラ将軍',
    '黒曜の死神将',
    '虚無竜の近衛隊長',
    '深淵創世の魔将',
  ];
  const title = miniBossTitles[Math.min(miniBossTitles.length - 1, Math.floor((f - 1) / 5))];
  const labCfg = getLabyrinthFloorConfig(f);
  return {
    floor: f,
    name: `【B${f}F 小ボス】${title}`,
    hp: Math.round(780 * labCfg.hpMultiplier),
    maxStagger: 135,
    baseDamage: Math.round(75 * labCfg.atkMultiplier),
    goldReward: Math.round(475 * (1 + f * 0.25)),
    stoneReward: 2 + Math.floor(f / 6),
    shardReward: 3 + f,
  };
}

export function openLabyrinthTreasureChest(
  player: PlayerState,
  floor: number,
  rollRarity0to1: number,
  rollEquipChance0to1: number
): {
  updatedPlayer: PlayerState;
  goldGained: number;
  stonesGained: number;
  shardsGained: number;
  potionGained: number;
  grantedItem?: EquipmentItem;
  message: string;
} {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const goldGained = Math.round(450 + f * 240);
  const stonesGained = 1 + Math.floor(f / 5);
  const shardsGained = 3 + f;
  const potionGained = f >= 10 ? 2 : 1;

  // Higher floor chest drops better rarity tiers
  const equipThreshold = f >= 15 ? 0.72 : 0.55;
  let grantedItem: EquipmentItem | undefined;
  if (rollEquipChance0to1 < equipThreshold) {
    const minIdx = Math.min(6, Math.floor(f / 5)); // B5F+: D, B10F+: C, B15F+: B, B20F+: A, B25F+: S, B30F: SS
    const span = 4;
    const idx = Math.min(
      EQUIPMENT_RARITIES.length - 1,
      minIdx + Math.floor(Math.max(0, Math.min(0.9999, rollRarity0to1)) * span)
    );
    const slots = ALL_EQUIPMENT_SLOTS;
    const slot = slots[(f + Math.floor(rollRarity0to1 * 10)) % slots.length];
    const rarity = EQUIPMENT_RARITIES[idx].id;
    grantedItem = createEquipmentItem(slot, rarity, undefined, `地下迷宮 B${f}F 宝箱`, rollRarity0to1);
  }

  const prevCombat = player.combatItems || {};
  const nextCombat = {
    ...prevCombat,
    item_hi_potion: (prevCombat.item_hi_potion || 0) + potionGained,
  };

  const nextPlayer: PlayerState = {
    ...player,
    gold: player.gold + goldGained,
    stones: (player.stones || 0) + stonesGained,
    equipShards: (player.equipShards || 0) + shardsGained,
    combatItems: nextCombat,
    equipmentBag: grantedItem ? [grantedItem, ...(player.equipmentBag || [])] : player.equipmentBag,
  };

  const equipText = grantedItem
    ? ` / ≪${grantedItem.rarity}≫『${grantedItem.baseName}』`
    : '';
  return {
    updatedPlayer: nextPlayer,
    goldGained,
    stonesGained,
    shardsGained,
    potionGained,
    grantedItem,
    message: `📦【B${f}F 宝箱発見！】+${goldGained.toLocaleString()} G / 魔石+${stonesGained} / 結晶+${shardsGained} / 特級回復薬×${potionGained}${equipText} を獲得！`,
  };
}

export function resolveLabyrinthLostVillagerAid(
  player: PlayerState,
  floor: number
): {
  updatedPlayer: PlayerState;
  goldGained: number;
  stonesGained: number;
  hpHealed: number;
  mpRestored: number;
  dialogue: string;
  message: string;
} {
  const f = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const lines = [
    '「助かった…！迷路の壁で方向が分からなくなってしまって…お礼にこの補給品を受け取ってください！」',
    '「まさかこんな深い層で冒険者に会えるとは！傷を癒やして、お礼の魔石もどうぞ！」',
    '「宝箱の気配を近くの小部屋で感じたんだ。お互い無事で帰ろう！」',
    '「この迷宮の奥には小ボスが潜んでいる。しっかり回復してから進んでくれ！」',
  ];
  const dialogue = lines[(f - 1) % lines.length];
  const goldGained = 225 + f * 90;
  const stonesGained = f >= 15 ? 2 : 1;
  const prevHp = player.hp;
  const prevMp = player.mp;
  const nextHp = player.hp > 0 ? Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.4)) : player.hp;
  const nextMp = Math.min(player.maxMp, player.mp + Math.round(player.maxMp * 0.4));
  const hpHealed = Math.max(0, nextHp - prevHp);
  const mpRestored = Math.max(0, nextMp - prevMp);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + goldGained,
    stones: (player.stones || 0) + stonesGained,
    fulfillmentPts: (player.fulfillmentPts || 0) + 4,
    hp: nextHp,
    mp: nextMp,
  };

  return {
    updatedPlayer,
    goldGained,
    stonesGained,
    hpHealed,
    mpRestored,
    dialogue,
    message: `🧑‍🌾【B${f}F 迷いの村人救出】${dialogue} (+${goldGained.toLocaleString()} G / 魔石+${stonesGained} / HP+${hpHealed} / MP+${mpRestored})`,
  };
}

export const INFINITE_BOSS_EVADE_START_FLOOR = 10;
export const INFINITE_BOSS_SUMMON_START_FLOOR = 30;
export const INFINITE_BOSS_MAX_ACTIVE_MINIONS = 3;

export function getInfiniteBossEvasionChance(floor: number): number {
  if (floor < INFINITE_BOSS_EVADE_START_FLOOR) return 0;
  return Number(Math.min(0.35, 0.18 + (floor - INFINITE_BOSS_EVADE_START_FLOOR) * 0.006).toFixed(3));
}

export function shouldInfiniteBossEvade(
  floor: number | undefined,
  isStaggered: boolean,
  roll0to1: number
): boolean {
  if (!floor || floor < INFINITE_BOSS_EVADE_START_FLOOR || isStaggered) return false;
  return roll0to1 < getInfiniteBossEvasionChance(floor);
}

export function getInfiniteBossSummonCooldownSec(floor: number): number {
  return Math.max(9, 15 - Math.floor(Math.max(0, floor - INFINITE_BOSS_SUMMON_START_FLOOR) / 10));
}

export function shouldInfiniteBossSummon(params: {
  infiniteFloor?: number;
  hpRatio: number;
  isStaggered: boolean;
  activeMinionCount: number;
  summonCooldown: number;
  roll0to1: number;
}): boolean {
  const { infiniteFloor, hpRatio, isStaggered, activeMinionCount, summonCooldown, roll0to1 } = params;
  if (!infiniteFloor || infiniteFloor < INFINITE_BOSS_SUMMON_START_FLOOR) return false;
  if (isStaggered || summonCooldown > 0) return false;
  if (activeMinionCount >= INFINITE_BOSS_MAX_ACTIVE_MINIONS) return false;
  if (hpRatio > 0.92) return false;
  return roll0to1 < 0.45;
}

// ============================================================================
// DIRECT EQUIPMENT CRAFTING (NO MINIGAME) & MULTIPLAYER PEER HELPERS
// ============================================================================

export type ForgeCraftTierId = 'standard' | 'elite' | 'mythic' | 'legendary';

export interface ForgeCraftMaterialRequirement {
  name: string;
  count: number;
}

export interface ForgeCraftTierConfig {
  id: ForgeCraftTierId;
  label: string;
  desc: string;
  goldCost: number;
  oreCost: number;
  crystalCost: number;
  requiredMaterials: ForgeCraftMaterialRequirement[];
  rarityPool: EquipmentRarityId[];
  bonusAtk: number;
  bonusHp: number;
  expGain: number;
}

export const FORGE_CRAFT_TIERS: ForgeCraftTierConfig[] = [
  {
    id: 'standard',
    label: '標準鍛造クラフト',
    desc: '鉱脈と蜂・野獣の遺品を鍛え上げる本格基礎鍛造（C〜A級）',
    goldCost: 1200,
    oreCost: 3,
    crystalCost: 0,
    requiredMaterials: [
      { name: '青銅の鉱脈', count: 3 },
      { name: '蜂王の硬質毒針', count: 2 },
      { name: '野獣の極上剛革', count: 2 },
    ],
    rarityPool: ['C', 'B', 'A'],
    bonusAtk: 18,
    bonusHp: 75,
    expGain: 38,
  },
  {
    id: 'elite',
    label: '精鋭魔晶クラフト',
    desc: '魔晶石と霊獣の魔導牙を練り込む上位鍛造（A〜SS級）',
    goldCost: 3500,
    oreCost: 5,
    crystalCost: 2,
    requiredMaterials: [
      { name: '青銅の鉱脈', count: 5 },
      { name: '星辰の魔晶石', count: 2 },
      { name: '蜂王の硬質毒針', count: 3 },
      { name: '野獣の極上剛革', count: 3 },
      { name: '霊獣の魔導牙', count: 2 },
    ],
    rarityPool: ['A', 'S', 'SS'],
    bonusAtk: 34,
    bonusHp: 150,
    expGain: 70,
  },
  {
    id: 'mythic',
    label: '神域魂込クラフト',
    desc: '黄金ローヤルゼリーと深淵の錬成核を注ぐ熟練鍛造（S〜SSS級）',
    goldCost: 8500,
    oreCost: 8,
    crystalCost: 4,
    requiredMaterials: [
      { name: '青銅の鉱脈', count: 8 },
      { name: '星辰の魔晶石', count: 4 },
      { name: '黄金ローヤルゼリー', count: 3 },
      { name: '霊獣の魔導牙', count: 3 },
      { name: '深淵の錬成核', count: 2 },
    ],
    rarityPool: ['S', 'SS', 'SSS'],
    bonusAtk: 56,
    bonusHp: 260,
    expGain: 120,
  },
  {
    id: 'legendary',
    label: '神話遺品鍛造クラフト',
    desc: 'ボス遺品「古龍の紅蓮聖核」と全希少素材を結集する究極鍛造（SS〜レジェンド級）',
    goldCost: 18000,
    oreCost: 0,
    crystalCost: 6,
    requiredMaterials: [
      { name: '星辰の魔晶石', count: 6 },
      { name: '黄金ローヤルゼリー', count: 4 },
      { name: '霊獣の魔導牙', count: 4 },
      { name: '深淵の錬成核', count: 4 },
      { name: '古龍の紅蓮聖核', count: 2 },
    ],
    rarityPool: ['SS', 'SSS', 'SSSS', 'SSSSS', 'レジェンド'],
    bonusAtk: 92,
    bonusHp: 420,
    expGain: 210,
  },
];

export function craftEquipmentByTier(
  player: PlayerState,
  materials: Record<string, number>,
  slot: EquipmentSlot,
  tierId: ForgeCraftTierId,
  roll0to1: number
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  craftedItem?: EquipmentItem;
  message: string;
} {
  const tier = FORGE_CRAFT_TIERS.find((t) => t.id === tierId) || FORGE_CRAFT_TIERS[0];

  const missingParts: string[] = [];
  if (player.gold < tier.goldCost) {
    missingParts.push(`${tier.goldCost.toLocaleString()} G (所持 ${player.gold.toLocaleString()} G)`);
  }
  for (const req of tier.requiredMaterials) {
    const owned = materials[req.name] || 0;
    if (owned < req.count) {
      missingParts.push(`${req.name}×${req.count} (所持 ${owned})`);
    }
  }

  if (missingParts.length > 0) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `【${tier.label}】の素材・資金が不足しています：${missingParts.join(' / ')}`,
    };
  }

  const idx = Math.min(
    tier.rarityPool.length - 1,
    Math.floor(Math.max(0, Math.min(0.9999, roll0to1)) * tier.rarityPool.length)
  );
  const chosenRarity = tier.rarityPool[idx];
  const baseItem = createEquipmentItem(slot, chosenRarity, undefined, `${tier.label}`);
  const craftedItem: EquipmentItem = {
    ...baseItem,
    atkBonus: baseItem.atkBonus + tier.bonusAtk,
    maxHpBonus: baseItem.maxHpBonus + tier.bonusHp,
  };

  const updatedMaterials: Record<string, number> = { ...materials };
  for (const req of tier.requiredMaterials) {
    updatedMaterials[req.name] = Math.max(0, (updatedMaterials[req.name] || 0) - req.count);
  }

  const afterSpend: PlayerState = {
    ...player,
    gold: player.gold - tier.goldCost,
    equipmentBag: [craftedItem, ...(player.equipmentBag || [])].slice(0, 24),
  };
  const withExp = awardPlayerExp(afterSpend, tier.expGain).updatedPlayer;

  return {
    success: true,
    updatedPlayer: withExp,
    updatedMaterials,
    craftedItem,
    message: `🔨【${tier.label}完了】≪${craftedItem.rarity}≫『${craftedItem.baseName}』(ATK+${craftedItem.atkBonus} / HP+${craftedItem.maxHpBonus}) をクラフトしました！ (+${tier.expGain} EXP)`,
  };
}

export interface MultiplayerRoomInfo {
  id: string;
  label: string;
  desc: string;
}

export const MULTIPLAYER_ROOMS: MultiplayerRoomInfo[] = [
  { id: 'world-1', label: 'World 1 (メイン広場)', desc: '標準の共闘・冒険サーバー' },
  { id: 'world-2', label: 'World 2 (自由探索)', desc: 'まったり探索・生活向けサーバー' },
  { id: 'raid-lobby', label: 'Raid Lobby (共闘討伐)', desc: 'レイドボス＆地下迷宮共闘向け' },
];

export function sanitizeMultiplayerRoomId(raw: string): string {
  const cleaned = String(raw || 'world-1')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 24);
  return cleaned || 'world-1';
}

export function upsertMultiplayerPeer<T extends { id: string }>(
  list: T[],
  incoming: T,
  selfId?: string | null
): T[] {
  if (!incoming || !incoming.id || (selfId && incoming.id === selfId)) {
    return list;
  }
  const idx = list.findIndex((p) => p.id === incoming.id);
  if (idx === -1) {
    return [...list, incoming];
  }
  const next = list.slice();
  next[idx] = { ...next[idx], ...incoming };
  return next;
}

export function removeMultiplayerPeer<T extends { id: string }>(list: T[], peerId: string): T[] {
  if (!peerId) return list;
  return list.filter((p) => p.id !== peerId);
}

// ============================================================================
// INFINITE BOSS-RUSH LOCAL RANKING & CLEAR TIME RECORDS
// ============================================================================

export const INFINITE_RANKING_STORAGE_KEY = 'aetheria_infinite_boss_rush_ranking_v1';

export interface InfiniteBossRushRecord {
  id: string;
  playerName: string;
  playerJob: string;
  playerLevel: number;
  weaponLabel: string;
  clearedFloor: number;
  clearTimeMs: number;
  difficulty: DifficultyId;
  recordedAt: string;
}

export interface InfiniteBossRushRankingState {
  bestRecord: InfiniteBossRushRecord | null;
  records: InfiniteBossRushRecord[];
}

export function compareInfiniteBossRushRecords(
  a: InfiniteBossRushRecord,
  b: InfiniteBossRushRecord
): number {
  if (b.clearedFloor !== a.clearedFloor) {
    return b.clearedFloor - a.clearedFloor;
  }
  if (a.clearTimeMs !== b.clearTimeMs) {
    return a.clearTimeMs - b.clearTimeMs;
  }
  return a.recordedAt.localeCompare(b.recordedAt);
}

export function formatBossRushDuration(ms: number): string {
  const safeMs = Math.max(0, Math.floor(Number.isFinite(ms) ? ms : 0));
  const tenths = Math.floor((safeMs % 1000) / 100);
  const totalSec = Math.floor(safeMs / 1000);
  const secs = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mins = totalMin % 60;
  const hours = Math.floor(totalMin / 60);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad2(mins)}:${pad2(secs)}.${tenths}`;
  }
  return `${pad2(mins)}:${pad2(secs)}.${tenths}`;
}

export function upsertInfiniteBossRushRecord(
  state: InfiniteBossRushRankingState,
  entry: InfiniteBossRushRecord,
  maxEntries: number = 20
): {
  nextState: InfiniteBossRushRankingState;
  isNewBest: boolean;
  rank: number;
} {
  const sanitizedEntry: InfiniteBossRushRecord = {
    ...entry,
    clearedFloor: Math.max(1, Math.floor(entry.clearedFloor)),
    clearTimeMs: Math.max(100, Math.round(entry.clearTimeMs)),
    playerLevel: Math.max(1, Math.floor(entry.playerLevel || 1)),
    playerName: String(entry.playerName || '冒険者').slice(0, 24),
    playerJob: String(entry.playerJob || '冒険者').slice(0, 24),
    weaponLabel: String(entry.weaponLabel || '冒険者の剣').slice(0, 48),
  };

  const prevBest = state.bestRecord;
  const existingIdx = state.records.findIndex((r) => r.id === sanitizedEntry.id);
  const nextList = state.records.slice();
  if (existingIdx >= 0) {
    const existing = nextList[existingIdx];
    // Keep the better record for the same run ID (higher floor, or same floor with faster time)
    if (
      sanitizedEntry.clearedFloor > existing.clearedFloor ||
      (sanitizedEntry.clearedFloor === existing.clearedFloor &&
        sanitizedEntry.clearTimeMs < existing.clearTimeMs)
    ) {
      nextList[existingIdx] = sanitizedEntry;
    }
  } else {
    nextList.push(sanitizedEntry);
  }

  nextList.sort(compareInfiniteBossRushRecords);
  const trimmed = nextList.slice(0, Math.max(1, maxEntries));
  const bestRecord = trimmed[0] || null;
  const rank = trimmed.findIndex((r) => r.id === sanitizedEntry.id) + 1;

  const isNewBest =
    !prevBest ||
    sanitizedEntry.clearedFloor > prevBest.clearedFloor ||
    (sanitizedEntry.clearedFloor === prevBest.clearedFloor &&
      sanitizedEntry.clearTimeMs < prevBest.clearTimeMs);

  return {
    nextState: {
      bestRecord,
      records: trimmed,
    },
    isNewBest,
    rank: rank > 0 ? rank : trimmed.length + 1,
  };
}

export function loadInfiniteBossRushRanking(): InfiniteBossRushRankingState {
  try {
    if (typeof localStorage === 'undefined') {
      return { bestRecord: null, records: [] };
    }
    const raw = localStorage.getItem(INFINITE_RANKING_STORAGE_KEY);
    if (!raw) return { bestRecord: null, records: [] };
    const parsed = JSON.parse(raw);
    const rawRecords = Array.isArray(parsed?.records) ? parsed.records : [];
    const valid: InfiniteBossRushRecord[] = rawRecords
      .filter(
        (r: any) =>
          r &&
          typeof r.id === 'string' &&
          Number.isFinite(Number(r.clearedFloor)) &&
          Number(r.clearedFloor) >= 1 &&
          Number.isFinite(Number(r.clearTimeMs)) &&
          Number(r.clearTimeMs) >= 0
      )
      .map((r: any) => ({
        id: String(r.id),
        playerName: String(r.playerName || '冒険者'),
        playerJob: String(r.playerJob || '冒険者'),
        playerLevel: Math.max(1, Number(r.playerLevel) || 1),
        weaponLabel: String(r.weaponLabel || '冒険者の剣'),
        clearedFloor: Math.max(1, Math.floor(Number(r.clearedFloor))),
        clearTimeMs: Math.max(100, Math.round(Number(r.clearTimeMs))),
        difficulty: (r.difficulty || 'normal') as DifficultyId,
        recordedAt: String(r.recordedAt || new Date().toISOString()),
      }));
    valid.sort(compareInfiniteBossRushRecords);
    const trimmed = valid.slice(0, 20);
    return {
      bestRecord: trimmed[0] || null,
      records: trimmed,
    };
  } catch {
    return { bestRecord: null, records: [] };
  }
}

export function saveInfiniteBossRushRanking(state: InfiniteBossRushRankingState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(INFINITE_RANKING_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function clearInfiniteBossRushRanking(): InfiniteBossRushRankingState {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(INFINITE_RANKING_STORAGE_KEY);
    }
  } catch {}
  return { bestRecord: null, records: [] };
}

// ============================================================================
// NEW BIOMES, SECOND VILLAGE (FROSTHAVEN), SECOND LABYRINTH (CRYSTAL ABYSS),
// CHRISTMAS EVENT & REAL-TIME DATE/CLOCK UTILITIES
// ============================================================================

export const SNOW_VILLAGE_CENTER = { x: 155, z: 145 } as const;
export const CHRISTMAS_TREE_POS = { x: 12, z: 14 } as const;
export const SNOW_VILLAGE_TREE_POS = { x: 155, z: 136 } as const;

export const SECOND_LABYRINTH_CENTER = { x: 245, z: -245 } as const;
export const SECOND_LABYRINTH_TOTAL_FLOORS = 30;

export type WorldBiomeId =
  | 'sanctuary_plains'
  | 'sanctuary_village'
  | 'snow_village'
  | 'frost_tundra'
  | 'volcanic_caldera'
  | 'sakura_forest'
  | 'abyss_north'
  | 'infinite_arena'
  | 'labyrinth_1'
  | 'labyrinth_2';

export interface WorldBiomeDefinition {
  id: WorldBiomeId;
  name: string;
  shortLabel: string;
  center: { x: number; z: number };
  radius: number;
  desc: string;
  accentHex: string;
}

export const WORLD_BIOMES: WorldBiomeDefinition[] = [
  {
    id: 'frost_tundra',
    name: '白銀の雪原バイオーム (フロストツンドラ)',
    shortLabel: '❄️ 白銀雪原',
    center: { x: 150, z: 140 },
    radius: 85,
    desc: '凍てつく雪原と白銀の針葉樹が広がる極寒地帯。第二の村『フロストヘイヴン』や氷狼・イエティ・氷騎士が出現。',
    accentHex: '#7dd3fc',
  },
  {
    id: 'volcanic_caldera',
    name: '灼熱の火山荒野バイオーム (ヴォルカニックカルデラ)',
    shortLabel: '🌋 火山荒野',
    center: { x: -145, z: 135 },
    radius: 82,
    desc: '黒曜石と溶岩流が渦巻く灼熱の荒野。マグマゴーレム・オーク槍兵・暗黒魔導士が潜む。',
    accentHex: '#fb923c',
  },
  {
    id: 'sakura_forest',
    name: '桜花と翡翠の霊林バイオーム (サクラ・スピリットフォレスト)',
    shortLabel: '🌸 桜霊林',
    center: { x: 155, z: 0 },
    radius: 75,
    desc: '満開の桜木と朱塗りの鳥居が並ぶ幻想霊林。桜霊キツネや骸骨剣士が舞う神秘の領域。',
    accentHex: '#f472b6',
  },
];

export function getBiomeAtPosition(x: number, z: number): {
  id: WorldBiomeId;
  label: string;
  isSafeZone: boolean;
} {
  if (x < -135 && z < -135) {
    return {
      id: 'labyrinth_1',
      label: '深淵の地下迷宮（第一迷宮・別画面領域）',
      isSafeZone: false,
    };
  }
  if (x > 165 && z < -165) {
    return {
      id: 'labyrinth_2',
      label: '氷晶の第二迷宮・クリスタルアビス（別画面領域）',
      isSafeZone: false,
    };
  }
  if (Math.hypot(x - 0, z - -135) <= 23) {
    return {
      id: 'infinite_arena',
      label: '無限階層ボスラッシュ（仕切り結界隔離中）',
      isSafeZone: false,
    };
  }
  if (Math.hypot(x - -44, z - 34) < 30) {
    return {
      id: 'sanctuary_village',
      label: 'サンクチュアリ村 [第一の村・安全圏]',
      isSafeZone: true,
    };
  }
  if (Math.hypot(x - SNOW_VILLAGE_CENTER.x, z - SNOW_VILLAGE_CENTER.z) < 30) {
    return {
      id: 'snow_village',
      label: '白銀の雪村・フロストヘイヴン [第二の村・安全圏]',
      isSafeZone: true,
    };
  }
  if (Math.hypot(x - 150, z - 140) <= 85) {
    return {
      id: 'frost_tundra',
      label: '白銀の雪原バイオーム (フロストツンドラ)',
      isSafeZone: false,
    };
  }
  if (Math.hypot(x - -145, z - 135) <= 82) {
    return {
      id: 'volcanic_caldera',
      label: '灼熱の火山荒野バイオーム (カルデラ)',
      isSafeZone: false,
    };
  }
  if (Math.hypot(x - 155, z - 0) <= 75) {
    return {
      id: 'sakura_forest',
      label: '桜花と翡翠の霊林バイオーム (桜霊林)',
      isSafeZone: false,
    };
  }
  if (z < -95) {
    return {
      id: 'abyss_north',
      label: '深淵領域（北方魔境）',
      isSafeZone: false,
    };
  }
  return {
    id: 'sanctuary_plains',
    label: 'サンクチュアリ広大平原 (780m×780m)',
    isSafeZone: Math.hypot(x, z - 4) < 22,
  };
}

// ============================================================================
// SECOND LABYRINTH DUNGEON ('氷晶の第二迷宮・クリスタルアビス' B1F ~ B30F)
// ============================================================================

const SECOND_LABYRINTH_FLOOR_THEMES = [
  '地下納骨堂の石廊',
  '鍾乳洞の地下監獄',
  '苔むした地下水脈の広間',
  '鉄格子封鎖の古代書庫',
  '【守護領域】地下深層・闇の祭壇',
  '地下鉱脈の蒼輝結晶坑道',
  '古代王家の地下霊廟',
  '封印された地下大礼拝堂',
  '深淵地底の鍾乳回廊',
  '【守護領域】地底皇帝の地下玉座',
];

export function getSecondLabyrinthFloorConfig(floor: number): LabyrinthFloorConfig {
  const base = getLabyrinthFloorConfig(floor);
  const clamped = Math.max(1, Math.min(SECOND_LABYRINTH_TOTAL_FLOORS, Math.floor(floor || 1)));
  const theme = SECOND_LABYRINTH_FLOOR_THEMES[(clamped - 1) % SECOND_LABYRINTH_FLOOR_THEMES.length];
  const title = `【地下ダンジョン・第二迷宮】B${clamped}F：${theme}`;
  const isMilestoneBoss = clamped % 5 === 0 || clamped === SECOND_LABYRINTH_TOTAL_FLOORS;
  const guardianName = isMilestoneBoss
    ? `【地底守護主 B${clamped}F】クリスタル・エンペラー`
    : `地下ダンジョン B${clamped}F 闇の守護者`;
  return {
    ...base,
    floor: clamped,
    totalFloors: SECOND_LABYRINTH_TOTAL_FLOORS,
    title,
    floorTitle: title,
    guardianName,
    bossName: guardianName,
    isMilestoneBoss,
    isBossFloor: isMilestoneBoss,
    hpMultiplier: Number((base.hpMultiplier * 1.32).toFixed(2)),
    atkMultiplier: Number((base.atkMultiplier * 1.25).toFixed(2)),
    goldReward: Math.round(base.goldReward * 1.4),
    stoneReward: base.stoneReward + 1,
    shardReward: base.shardReward + 2,
    fulfillmentGain: base.fulfillmentGain + 4,
    fulfillmentReward: base.fulfillmentReward + 4,
  };
}

/**
 * Generates a distinct subterranean catacomb/dungeon chamber layout for Labyrinth Dungeon 2
 * (central crypt hall + flanking stone dungeon vaults + staggered underground monolith pillars),
 * structurally distinct from Labyrinth 1's serpentine baffle rows while preserving verified reachability.
 */
export function generateSecondLabyrinthFloorLayout(
  floor: number,
  seed: number = 777
): LabyrinthFloorLayout {
  const f = Math.max(1, Math.min(SECOND_LABYRINTH_TOTAL_FLOORS, Math.round(floor || 1)));
  const rng = createSeededRng(seed * 12917 + f * 15485863);

  const spawnLocalX = f === 1 ? 0 : Math.round((rng() - 0.5) * 14);
  const spawnLocalZ = 41.0;

  // Alternate staircase left / center / right across subterranean floors
  let stairLocalX = 0;
  let stairZShift = -0.6;
  if (f >= 2) {
    const presets = [22, -24, 0, -28, 26, -16, 18, -22, 28, 12];
    stairLocalX = Math.max(-30, Math.min(30, presets[(f - 2) % presets.length] + Math.round((rng() - 0.5) * 5)));
    stairZShift = Number((-0.9 + rng() * 2.2).toFixed(2));
  }

  const rampStartZ = -27.0 + stairZShift;
  const rampEndZ = -38.0 + stairZShift;
  const platformBackZ = -50.5 + stairZShift;
  const portalLocalX = stairLocalX;
  const portalLocalZ = -45.5 + stairZShift;

  const innerWalls: LabyrinthWallBox[] = [];

  // 1. Subterranean Twin Catacomb Corridor Spine (vertical chamber walls creating left vault, central hall, right vault)
  const leftCorridorX = Number((-19 + (rng() - 0.5) * 4).toFixed(1));
  const rightCorridorX = Number((19 + (rng() - 0.5) * 4).toFixed(1));
  const vaultDoorZ1 = Number((21 + (rng() - 0.5) * 4).toFixed(1));
  const vaultDoorZ2 = Number((-5 + (rng() - 0.5) * 4).toFixed(1));

  // Left catacomb wall segments (leaving north & south vaulted doorways)
  innerWalls.push(
    { minX: leftCorridorX - 1.5, maxX: leftCorridorX + 1.5, minZ: vaultDoorZ1 + 5.8, maxZ: 34.5 },
    { minX: leftCorridorX - 1.5, maxX: leftCorridorX + 1.5, minZ: vaultDoorZ2 + 5.8, maxZ: vaultDoorZ1 - 5.8 },
    { minX: leftCorridorX - 1.5, maxX: leftCorridorX + 1.5, minZ: -20.5, maxZ: vaultDoorZ2 - 5.8 }
  );
  // Right catacomb wall segments
  innerWalls.push(
    { minX: rightCorridorX - 1.5, maxX: rightCorridorX + 1.5, minZ: vaultDoorZ1 + 5.8, maxZ: 34.5 },
    { minX: rightCorridorX - 1.5, maxX: rightCorridorX + 1.5, minZ: vaultDoorZ2 + 5.8, maxZ: vaultDoorZ1 - 5.8 },
    { minX: rightCorridorX - 1.5, maxX: rightCorridorX + 1.5, minZ: -20.5, maxZ: vaultDoorZ2 - 5.8 }
  );

  // 2. Central Crypt Gatehouse & Side Dungeon Cell Partitions
  const gateOpenLeft = f % 2 === 0;
  const southBlockX = gateOpenLeft ? rightCorridorX : leftCorridorX;
  const northBlockX = gateOpenLeft ? leftCorridorX : rightCorridorX;

  const candidatePartitions: LabyrinthWallBox[] = [
    // Central crypt sanctuary divider forcing detour through a side vault
    { minX: leftCorridorX + 1.2, maxX: rightCorridorX - 1.2, minZ: 6.5, maxZ: 9.5 },
    // Side vault cross-walls (creating subterranean dungeon cells)
    { minX: -52.0, maxX: leftCorridorX - 1.2, minZ: 7.0, maxZ: 10.0 },
    { minX: rightCorridorX + 1.2, maxX: 52.0, minZ: 7.0, maxZ: 10.0 },
    // Southern outer choke sealing one wing
    southBlockX > 0
      ? { minX: rightCorridorX + 1.2, maxX: 52.0, minZ: 28.5, maxZ: 31.5 }
      : { minX: -52.0, maxX: leftCorridorX - 1.2, minZ: 28.5, maxZ: 31.5 },
    // Northern crypt gate sealing opposite wing
    northBlockX > 0
      ? { minX: rightCorridorX + 1.2, maxX: 52.0, minZ: -17.5, maxZ: -14.5 }
      : { minX: -52.0, maxX: leftCorridorX - 1.2, minZ: -17.5, maxZ: -14.5 },
    // Central crypt altar stone block
    { minX: -4.2, maxX: 4.2, minZ: -9.5, maxZ: -5.5 },
  ];

  // Add each partition only if path from entrance to stairs remains guaranteed open
  for (const part of candidatePartitions) {
    if (
      isLabyrinthPathReachable(
        spawnLocalX,
        spawnLocalZ,
        stairLocalX,
        rampStartZ + 2.2,
        [...innerWalls, part]
      )
    ) {
      innerWalls.push(part);
    }
  }

  const isPointClear = (px: number, pz: number, margin: number = 2.5): boolean => {
    if (px < -46 || px > 46 || pz < -23.5 || pz > 44) return false;
    if (Math.abs(px - stairLocalX) < 14.5 && pz < rampStartZ + 4.0) return false;
    return !innerWalls.some(
      (b) => px >= b.minX - margin && px <= b.maxX + margin && pz >= b.minZ - margin && pz <= b.maxZ + margin
    );
  };

  // Subterranean stone monolith columns lining the central crypt hall & side vaults
  const columns: Array<{ x: number; z: number }> = [];
  const colSpots: Array<[number, number]> = [
    [-9, 26], [9, 26], [-9, -1], [9, -1], [-9, -16], [9, -16],
    [-35, 22], [35, 22], [-35, -4], [35, -4],
  ];
  for (const [cx, cz] of colSpots) {
    if (isPointClear(cx, cz, 2.4)) columns.push({ x: cx, z: cz });
  }

  // Monster spawns distributed across side cells & central crypt hall
  const monsterSpawns: Array<{ x: number; z: number }> = [];
  const spawnCandidates: Array<[number, number]> = [
    [-34, 18], [34, 18], [0, 22], [-34, -2], [34, -2],
    [0, -14], [-34, -18], [34, -18], [-8, 16], [8, 16],
  ];
  for (const [sx, sz] of spawnCandidates) {
    const jx = Number((sx + (rng() - 0.5) * 4).toFixed(1));
    const jz = Number((sz + (rng() - 0.5) * 4).toFixed(1));
    if (isPointClear(jx, jz, 2.5)) {
      monsterSpawns.push({ x: jx, z: jz });
    }
  }
  if (monsterSpawns.length < 4) {
    monsterSpawns.push({ x: 0, z: 22 }, { x: -34, z: -2 }, { x: 34, z: -2 }, { x: 0, z: -15 });
  }

  const pickReachableSpot = (candidates: Array<[number, number]>, fallback: { x: number; z: number }) => {
    for (const [cx, cz] of candidates) {
      if (isPointClear(cx, cz, 2.6) && isLabyrinthPathReachable(spawnLocalX, spawnLocalZ, cx, cz, innerWalls)) {
        return { x: cx, z: cz };
      }
    }
    return fallback;
  };

  // Hide treasure chest inside a side subterranean vault
  const chestPos = pickReachableSpot(
    f % 2 === 0 ? [[-38, 18], [-38, -6], [38, 18]] : [[38, 18], [38, -6], [-38, 18]],
    { x: -34, z: 18 }
  );

  // Place lost villager in an opposite dungeon chamber
  const villagerPos = pickReachableSpot(
    f % 2 === 0 ? [[36, -4], [36, 18], [0, 24]] : [[-36, -4], [-36, 18], [0, 24]],
    { x: 34, z: -4 }
  );

  // Mini-Boss guards the northern crypt hall approach
  const miniBossSpawn = pickReachableSpot(
    [[0, -16], [gateOpenLeft ? -34 : 34, -12], [0, -12]],
    { x: 0, z: -16 }
  );

  return {
    floor: f,
    seed,
    spawnLocalX,
    spawnLocalZ,
    stairLocalX,
    stairZShift,
    rampStartZ,
    rampEndZ,
    platformBackZ,
    portalLocalX,
    portalLocalZ,
    innerWalls,
    columns,
    monsterSpawns,
    miniBossSpawn,
    chestPos,
    villagerPos,
  };
}

export function getSecondLabyrinthSpawnWorld(
  layout?: LabyrinthFloorLayout
): { x: number; z: number } {
  return {
    x: SECOND_LABYRINTH_CENTER.x + (layout ? layout.spawnLocalX : 0),
    z: SECOND_LABYRINTH_CENTER.z + (layout ? layout.spawnLocalZ : 33),
  };
}

export function getSecondLabyrinthPortalWorld(
  layout?: LabyrinthFloorLayout
): { x: number; z: number } {
  return {
    x: SECOND_LABYRINTH_CENTER.x + (layout ? layout.portalLocalX : 0),
    z: SECOND_LABYRINTH_CENTER.z + (layout ? layout.portalLocalZ : -45.5),
  };
}

export function getSecondLabyrinthFloorElevation(
  worldX: number,
  worldZ: number,
  layout?: LabyrinthFloorLayout
): number {
  return getLabyrinthFloorElevation(
    worldX - SECOND_LABYRINTH_CENTER.x + LABYRINTH_CENTER.x,
    worldZ - SECOND_LABYRINTH_CENTER.z + LABYRINTH_CENTER.z,
    layout
  );
}

export function resolveSecondLabyrinthCollision(
  nextX: number,
  nextZ: number,
  prevX: number,
  prevZ: number,
  currentY: number,
  radius: number = PLAYER_COLLISION_RADIUS,
  layout?: LabyrinthFloorLayout
): { x: number; z: number; elevationY: number; atTopPortal: boolean } {
  const dx = SECOND_LABYRINTH_CENTER.x - LABYRINTH_CENTER.x;
  const dz = SECOND_LABYRINTH_CENTER.z - LABYRINTH_CENTER.z;
  const res = resolveLabyrinthCollision(
    nextX - dx,
    nextZ - dz,
    prevX - dx,
    prevZ - dz,
    currentY,
    radius,
    layout
  );
  const finalX = res.x + dx;
  const finalZ = res.z + dz;
  const elevationY = getSecondLabyrinthFloorElevation(finalX, finalZ, layout);
  const atTopPortal = isAtLabyrinthStairPortal(res.x, res.z, Math.max(currentY, elevationY), layout);
  return {
    x: finalX,
    z: finalZ,
    elevationY,
    atTopPortal,
  };
}

export function resetSecondLabyrinthDungeon(
  player: PlayerState,
  resetHighest: boolean = false
): { updatedPlayer: PlayerState; message: string } {
  return {
    updatedPlayer: {
      ...player,
      secondLabyrinthFloor: 1,
      highestSecondLabyrinthFloor: resetHighest ? 0 : player.highestSecondLabyrinthFloor || 0,
      hp: player.maxHp,
      mp: player.maxMp,
    },
    message: resetHighest
      ? '🔄 氷晶の第二迷宮を B1F へ初期化し、最高到達記録もリセットしました！'
      : '🔄 氷晶の第二迷宮を B1F へリセットしました（HP/MP全回復）！',
  };
}

// ============================================================================
// CHRISTMAS EVENT, SANTA CLAUS BOSS & DECEMBER 24 PRESENT SYSTEM
// ============================================================================

export const CHRISTMAS_BOSS_CONFIG = {
  name: '【クリスマスボス】聖夜の覇王サンタクロース',
  arenaCenter: { x: 12, z: 22 },
  playerTeleportPos: { x: 12, z: 32 },
  goldReward: 3000,
  stoneReward: 8,
  shardReward: 10,
  casinoCoinReward: 100,
  expReward: 1800,
} as const;

export const SANTA_BOSS_HP_GROWTH_RATE = 1.25;
export const SANTA_BOSS_MAX_DOUBLING_STACKS = 60;

export function getSantaBossHpMultiplier(defeatedCount: number): number {
  const stacks = Math.max(
    0,
    Math.min(SANTA_BOSS_MAX_DOUBLING_STACKS, Math.floor(Number(defeatedCount) || 0))
  );
  return Math.pow(SANTA_BOSS_HP_GROWTH_RATE, stacks);
}

export function getSantaBossScaledHp(
  defeatedCount: number,
  difficultyHpMult: number = 1
): number {
  const baseHp = getEnemyBehaviorPattern('santa_boss').baseHp;
  const hpMult = getSantaBossHpMultiplier(defeatedCount);
  return Math.max(1, Math.round(baseHp * Math.max(0.1, difficultyHpMult) * hpMult));
}

export const CHRISTMAS_PRESENT_STORAGE_KEY = 'aetheria_christmas_present_claimed_year_v1';

export interface ChristmasPresentStatus {
  isUnlockDay: boolean;
  isPastDay: boolean;
  alreadyClaimed: boolean;
  canClaim: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  targetDateLabel: string;
  headline: string;
  detailMessage: string;
}

export function loadChristmasPresentClaimedYear(): number | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CHRISTMAS_PRESENT_STORAGE_KEY);
    if (!raw) return null;
    const yr = Number(raw);
    return Number.isFinite(yr) ? yr : null;
  } catch {
    return null;
  }
}

export function saveChristmasPresentClaimedYear(year: number): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CHRISTMAS_PRESENT_STORAGE_KEY, String(year));
  } catch {}
}

export function getChristmasPresentStatus(
  now: Date = new Date(),
  claimedYear: number | null = loadChristmasPresentClaimedYear()
): ChristmasPresentStatus {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const isUnlockDay = month === 12 && day === 24;
  const isPastDay = month === 12 && day > 24;
  const alreadyClaimed = claimedYear === year;

  // Compute countdown to Dec 24 00:00:00 local time (this year or next year if past Dec 24)
  const targetYear = isPastDay ? year + 1 : year;
  const targetDate = new Date(targetYear, 11, 24, 0, 0, 0, 0);
  const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const daysRemaining = Math.floor(totalMinutes / (60 * 24));
  const hoursRemaining = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutesRemaining = totalMinutes % 60;
  const targetDateLabel = `${targetYear}年12月24日`;

  if (isUnlockDay) {
    if (alreadyClaimed) {
      return {
        isUnlockDay: true,
        isPastDay: false,
        alreadyClaimed: true,
        canClaim: false,
        daysRemaining: 0,
        hoursRemaining: 0,
        minutesRemaining: 0,
        targetDateLabel,
        headline: '🎄 今年のクリスマスプレゼントは受取済みです！',
        detailMessage: 'メリークリスマス！サンタからの特別な贈り物を受け取りました。素敵な聖夜をお過ごしください！',
      };
    }
    return {
      isUnlockDay: true,
      isPastDay: false,
      alreadyClaimed: false,
      canClaim: true,
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      targetDateLabel,
      headline: '🎁 メリークリスマス！12月24日の特別なプレゼントが届きました！',
      detailMessage: 'ついに12月24日になりました！今すぐプレゼントボックスを開封して聖夜の贈り物を受け取ろう！',
    };
  }

  return {
    isUnlockDay: false,
    isPastDay,
    alreadyClaimed,
    canClaim: false,
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    targetDateLabel,
    headline: '🎁 クリスマスプレゼントは12月24日に渡されます。当日になるまでお楽しみ！',
    detailMessage: `${targetDateLabel} まであと ${daysRemaining}日 ${hoursRemaining}時間 ${minutesRemaining}分 — 中身は当日になってからのお楽しみです🎄`,
  };
}

export function claimChristmasPresent(
  player: PlayerState,
  now: Date = new Date(),
  claimedYear: number | null = loadChristmasPresentClaimedYear()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  grantedItem?: EquipmentItem;
  claimedYear?: number;
  message: string;
} {
  const status = getChristmasPresentStatus(now, claimedYear);
  if (!status.canClaim) {
    return {
      success: false,
      updatedPlayer: player,
      message: status.alreadyClaimed
        ? '今年のクリスマスプレゼントはすでに受け取っています！'
        : '🎁 クリスマスプレゼントは12月24日に渡されます。当日になるまでお楽しみ！',
    };
  }

  const giftAcc = createEquipmentItem(
    'accessory',
    'レジェンド',
    '聖夜サンタの奇跡の星鈴',
    '12月24日クリスマスプレゼント'
  );
  const year = now.getFullYear();
  saveChristmasPresentClaimedYear(year);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + 12000,
    stones: player.stones + 24,
    casinoCoins: (player.casinoCoins || 0) + 1224,
    equipmentBag: [...(player.equipmentBag || []), giftAcc],
  };

  return {
    success: true,
    updatedPlayer,
    grantedItem: giftAcc,
    claimedYear: year,
    message:
      '🎁 メリークリスマス！12月24日の特別プレゼントを開封しました！（+12,000 G / 精錬魔石+24 / カジノコイン+1,224枚 / ≪レジェンド≫『聖夜サンタの奇跡の星鈴』）',
  };
}

// ============================================================================
// JANUARY LIMITED EVENT (1 MONTH ONLY: JAN 1 - JAN 31) & NAMAHAGE BOSS SYSTEM
// ============================================================================

export const NAMAHAGE_BOSS_CONFIG = {
  name: '【1月限定ボス】荒ぶる来訪神・大鬼なまはげ',
  arenaCenter: { x: -24, z: 24 },
  playerTeleportPos: { x: -24, z: 34 },
  goldReward: 8000,
  stoneReward: 10,
  shardReward: 12,
  starlightCrystalReward: 2,
  casinoCoinReward: 300,
  expReward: 2200,
} as const;

export const JANUARY_EVENT_GIFT_STORAGE_KEY = 'aetheria_january_event_gift_claimed_year_v1';

export interface JanuaryEventStatus {
  /** True strictly during January (Jan 1 00:00:00 - Jan 31 23:59:59 local time, 1 month only) */
  isActive: boolean;
  /** Playability gate — strictly mirrors isActive so the event cannot be played outside January */
  canPlay: boolean;
  activeYear: number;
  periodLabel: string;
  nextStartLabel: string;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  alreadyClaimedGift: boolean;
  canClaimGift: boolean;
  statusBadge: string;
  headline: string;
  detailMessage: string;
}

export function isJanuaryEventPlayable(now: Date = new Date()): boolean {
  return now.getMonth() === 0;
}

export function loadJanuaryEventGiftClaimedYear(): number | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(JANUARY_EVENT_GIFT_STORAGE_KEY);
    if (!raw) return null;
    const yr = Number(raw);
    return Number.isFinite(yr) ? yr : null;
  } catch {
    return null;
  }
}

export function saveJanuaryEventGiftClaimedYear(year: number): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(JANUARY_EVENT_GIFT_STORAGE_KEY, String(year));
  } catch {}
}

export function getJanuaryEventStatus(
  now: Date = new Date(),
  claimedYear: number | null = loadJanuaryEventGiftClaimedYear()
): JanuaryEventStatus {
  const year = now.getFullYear();
  const isActive = isJanuaryEventPlayable(now);
  const activeYear = isActive ? year : year + 1;
  const periodLabel = `${activeYear}年1月1日 〜 1月31日（1か月限定）`;
  const nextStartLabel = `${year + 1}年1月1日 00:00`;

  if (isActive) {
    // Event ends strictly at Feb 1 00:00:00 local time (1 month duration: Jan 1 - Jan 31)
    const endDate = new Date(year, 1, 1, 0, 0, 0, 0);
    const diffMs = Math.max(0, endDate.getTime() - now.getTime());
    const totalMinutes = Math.floor(diffMs / 60000);
    const daysRemaining = Math.floor(totalMinutes / (60 * 24));
    const hoursRemaining = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutesRemaining = totalMinutes % 60;
    const alreadyClaimedGift = claimedYear === year;
    const canClaimGift = !alreadyClaimedGift;

    return {
      isActive: true,
      canPlay: true,
      activeYear: year,
      periodLabel,
      nextStartLabel,
      daysRemaining,
      hoursRemaining,
      minutesRemaining,
      alreadyClaimedGift,
      canClaimGift,
      statusBadge: `🔥 1月限定開催中（残り ${daysRemaining}日 ${hoursRemaining}時間）`,
      headline: '👹 新春1月イベント開催中！来訪神『大鬼なまはげ』に挑戦しよう！',
      detailMessage: `${year}年1月1日〜1月31日の1か月間のみ遊べる新春イベント開催中！終了まであと ${daysRemaining}日 ${hoursRemaining}時間 ${minutesRemaining}分 です。`,
    };
  }

  // Strictly locked outside January (Feb 1 - Dec 31): count down to next Jan 1 00:00:00
  const nextJanStart = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  const diffMs = Math.max(0, nextJanStart.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const daysRemaining = Math.floor(totalMinutes / (60 * 24));
  const hoursRemaining = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutesRemaining = totalMinutes % 60;

  return {
    isActive: false,
    canPlay: false,
    activeYear: year + 1,
    periodLabel,
    nextStartLabel,
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    alreadyClaimedGift: false,
    canClaimGift: false,
    statusBadge: `🔒 1月までロック中（あと ${daysRemaining}日）`,
    headline: '🔒 1月限定イベントは1月1日〜1月31日の1か月間のみ遊べます',
    detailMessage: `現在は開催期間外のため挑戦できません。次回開催（${nextStartLabel}）まであと ${daysRemaining}日 ${hoursRemaining}時間 ${minutesRemaining}分 お待ちください。`,
  };
}

export function claimJanuaryEventGift(
  player: PlayerState,
  materials: Record<string, number>,
  now: Date = new Date(),
  claimedYear: number | null = loadJanuaryEventGiftClaimedYear()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  grantedItem?: EquipmentItem;
  claimedYear?: number;
  message: string;
} {
  const status = getJanuaryEventStatus(now, claimedYear);
  if (!status.isActive) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: `🔒 1月イベントは1月1日〜1月31日の1か月間のみ開催されます。1月になるまで受け取れません（次回: ${status.nextStartLabel}）。`,
    };
  }
  if (!status.canClaimGift) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      message: '🎍 今年の新春お年玉ギフトはすでに受取済みです！',
    };
  }

  const giftAcc = createEquipmentItem(
    'accessory',
    'レジェンド',
    '来訪神の福招き鬼面',
    '1月限定新春イベント報酬'
  );
  const year = now.getFullYear();
  saveJanuaryEventGiftClaimedYear(year);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + 7500,
    stones: player.stones + 10,
    casinoCoins: (player.casinoCoins || 0) + 500,
    equipmentBag: [...(player.equipmentBag || []), giftAcc],
  };
  const updatedMaterials: Record<string, number> = {
    ...materials,
    星辰の魔晶石: (materials['星辰の魔晶石'] || 0) + 3,
  };

  return {
    success: true,
    updatedPlayer,
    updatedMaterials,
    grantedItem: giftAcc,
    claimedYear: year,
    message:
      '🎍 謹賀新年！1月限定お年玉ギフトを受け取りました！（+7,500 G / 精錬魔石+10 / 星辰の魔晶石×3 / カジノコイン+500枚 / ≪レジェンド≫『来訪神の福招き鬼面』）',
  };
}

const WEEKDAY_JA = ['日', '月', '火', '水', '木', '金', '土'] as const;

export function formatRealTimeClock(date: Date = new Date()): {
  dateText: string;
  timeText: string;
  fullText: string;
} {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const w = WEEKDAY_JA[date.getDay()] || '';
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  const dateText = `${y}/${m}/${d} (${w})`;
  const timeText = `${hh}:${mm}:${ss}`;
  return {
    dateText,
    timeText,
    fullText: `${dateText} ${timeText}`,
  };
}

// ============================================================================
// PLAN 01: DODGE ROLL & JUST-DODGE COUNTER RULES
// ============================================================================
export const DODGE_COOLDOWN_SEC = 2.5;
export const DODGE_IFRAME_SEC = 0.4;
export const JUST_DODGE_MP_RECOVER = 20;
export const JUST_DODGE_COUNTER_DURATION_MS = 4000;
export const JUST_DODGE_SKILL_DAMAGE_MULT = 1.5;

export function evaluateJustDodgeCounter(
  activeUntilMs: number,
  nowMs: number = Date.now()
): {
  active: boolean;
  remainingSec: number;
  skillDamageMultiplier: number;
} {
  const diffMs = Math.max(0, (activeUntilMs || 0) - nowMs);
  if (diffMs <= 0) {
    return { active: false, remainingSec: 0, skillDamageMultiplier: 1.0 };
  }
  return {
    active: true,
    remainingSec: Number((diffMs / 1000).toFixed(1)),
    skillDamageMultiplier: JUST_DODGE_SKILL_DAMAGE_MULT,
  };
}

// ============================================================================
// PLAN 05: EQUIPMENT COMPARISON DIFF, LOCK PROTECTION & BEST GEAR LOADOUT
// ============================================================================
export function isEquipmentLocked(player: PlayerState, itemId: string): boolean {
  return (player.lockedEquipmentIds || []).includes(itemId);
}

export function toggleEquipmentLock(
  player: PlayerState,
  itemId: string
): { updatedPlayer: PlayerState; locked: boolean } {
  const prev = player.lockedEquipmentIds || [];
  const exists = prev.includes(itemId);
  const next = exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
  return {
    updatedPlayer: {
      ...player,
      lockedEquipmentIds: next,
    },
    locked: !exists,
  };
}

export function computeEquipmentPowerScore(item: {
  atkBonus: number;
  critBonus: number;
  maxHpBonus: number;
  maxMpBonus: number;
  rarity?: EquipmentRarityId;
  enhanceLv?: number;
}): number {
  const rarityIdx = getEquipmentRarityInfo(item.rarity).rankIndex;
  const enh = Math.max(0, item.enhanceLv || 0);
  return Math.round(
    item.atkBonus * 4.5 +
      item.critBonus * 14 +
      item.maxHpBonus * 0.45 +
      item.maxMpBonus * 0.65 +
      rarityIdx * 35 +
      enh * 12
  );
}

export function computeEquipmentDiffAgainstEquipped(
  player: PlayerState,
  candidate: EquipmentItem
): {
  atkDiff: number;
  critDiff: number;
  hpDiff: number;
  mpDiff: number;
  powerDiff: number;
} {
  let currentStats = { atkBonus: 0, critBonus: 0, maxHpBonus: 0, maxMpBonus: 0, rarity: 'E' as EquipmentRarityId, enhanceLv: 0 };
  const candidateSlot = normalizeEquipmentSlot(candidate.slot);
  if (candidateSlot === 'weapon') {
    const equippedW = getEquippedWeaponAsItem(player);
    currentStats = {
      atkBonus: equippedW.atkBonus,
      critBonus: equippedW.critBonus,
      maxHpBonus: equippedW.maxHpBonus,
      maxMpBonus: equippedW.maxMpBonus,
      rarity: equippedW.rarity,
      enhanceLv: player.weaponLv || 0,
    };
  } else {
    const curEq = getEquippedItemForSlot(player, candidateSlot);
    if (curEq) {
      currentStats = {
        atkBonus: curEq.atkBonus,
        critBonus: curEq.critBonus,
        maxHpBonus: curEq.maxHpBonus,
        maxMpBonus: curEq.maxMpBonus,
        rarity: curEq.rarity,
        enhanceLv: curEq.enhanceLv || 0,
      };
    }
  }

  return {
    atkDiff: candidate.atkBonus - currentStats.atkBonus,
    critDiff: Number((candidate.critBonus - currentStats.critBonus).toFixed(1)),
    hpDiff: candidate.maxHpBonus - currentStats.maxHpBonus,
    mpDiff: candidate.maxMpBonus - currentStats.maxMpBonus,
    powerDiff: computeEquipmentPowerScore(candidate) - computeEquipmentPowerScore(currentStats),
  };
}

export function equipBestGearToPlayer(player: PlayerState): {
  updatedPlayer: PlayerState;
  equippedCount: number;
  swappedNames: string[];
  atkDiff: number;
  critDiff: number;
  hpDiff: number;
  mpDiff: number;
  message: string;
} {
  const beforeAtk = computeTotalAtk(player);
  const beforeCrit = computeTotalCrit(player);
  const beforeBonuses = computeEquipmentBonuses(player);

  let nextPlayer = player;
  const swappedNames: string[] = [];
  const slots = ALL_EQUIPMENT_SLOTS;

  for (const slot of slots) {
    const candidates = (nextPlayer.equipmentBag || []).filter(
      (item) => normalizeEquipmentSlot(item.slot) === slot
    );
    if (candidates.length === 0) continue;
    let bestItem: EquipmentItem | null = null;
    let bestDiff = 0;
    for (const cand of candidates) {
      const diff = computeEquipmentDiffAgainstEquipped(nextPlayer, cand);
      if (diff.powerDiff > bestDiff) {
        bestDiff = diff.powerDiff;
        bestItem = cand;
      }
    }
    if (bestItem) {
      const res = equipItemToPlayer(nextPlayer, bestItem);
      nextPlayer = res.updatedPlayer;
      swappedNames.push(`${bestItem.rarity}『${bestItem.baseName}』`);
    }
  }

  if (swappedNames.length === 0) {
    return {
      updatedPlayer: player,
      equippedCount: 0,
      swappedNames: [],
      atkDiff: 0,
      critDiff: 0,
      hpDiff: 0,
      mpDiff: 0,
      message: '現在の装備がすでにバッグ内で最強構成です！',
    };
  }

  const afterAtk = computeTotalAtk(nextPlayer);
  const afterCrit = computeTotalCrit(nextPlayer);
  const afterBonuses = computeEquipmentBonuses(nextPlayer);
  const atkDiff = afterAtk - beforeAtk;
  const critDiff = Number((afterCrit - beforeCrit).toFixed(1));
  const hpDiff = afterBonuses.maxHpBonus - beforeBonuses.maxHpBonus;
  const mpDiff = afterBonuses.maxMpBonus - beforeBonuses.maxMpBonus;

  return {
    updatedPlayer: nextPlayer,
    equippedCount: swappedNames.length,
    swappedNames,
    atkDiff,
    critDiff,
    hpDiff,
    mpDiff,
    message: `⚡ 最強装備を一括装着しました！（${swappedNames.join(' / ')}）`,
  };
}

// ============================================================================
// PLAN 06: BATCH ENHANCE (+10/+25/+100) & BATCH CRAFT + MATERIAL SOURCE GUIDE
// ============================================================================
export function attemptBatchGearEnhance(
  player: PlayerState,
  slotInput: EquipmentSlot | 'armor',
  targetLvInput: number,
  rollFn: () => number = () => Math.random() * 100
): {
  updatedPlayer: PlayerState;
  startLv: number;
  endLv: number;
  attempts: number;
  successes: number;
  failures: number;
  totalGoldSpent: number;
  totalStonesSpent: number;
  stopReason: 'target_reached' | 'max_level' | 'insufficient_resources';
  message: string;
} {
  const slot = normalizeEquipmentSlot(slotInput);
  const startLv = getGearEnhanceLv(player, slot);
  const targetLv = Math.min(MAX_GEAR_ENHANCE_LV, Math.max(startLv + 1, Math.floor(targetLvInput)));
  const slotLabel = getEquipmentSlotLabel(slot);

  if (startLv >= MAX_GEAR_ENHANCE_LV) {
    return {
      updatedPlayer: player,
      startLv,
      endLv: startLv,
      attempts: 0,
      successes: 0,
      failures: 0,
      totalGoldSpent: 0,
      totalStonesSpent: 0,
      stopReason: 'max_level',
      message: `${slotLabel}はすでに最大強化値 +${MAX_GEAR_ENHANCE_LV} に到達しています。`,
    };
  }

  let cur = player;
  let attempts = 0;
  let successes = 0;
  let failures = 0;
  let totalGoldSpent = 0;
  let totalStonesSpent = 0;
  let stopReason: 'target_reached' | 'max_level' | 'insufficient_resources' = 'target_reached';
  const maxSafetyLoops = 500;

  while (getGearEnhanceLv(cur, slot) < targetLv && attempts < maxSafetyLoops) {
    const curLv = getGearEnhanceLv(cur, slot);
    if (curLv >= MAX_GEAR_ENHANCE_LV) {
      stopReason = 'max_level';
      break;
    }
    const cost = getEnhanceCost(curLv);
    if (cur.gold < cost.gold || cur.stones < cost.stones) {
      stopReason = 'insufficient_resources';
      break;
    }
    const res = attemptGearEnhance(cur, slot, rollFn());
    attempts += 1;
    totalGoldSpent += cost.gold;
    totalStonesSpent += cost.stones;
    if (res.status === 'success') {
      successes += 1;
    } else {
      failures += 1;
    }
    cur = res.updatedPlayer;
  }

  const endLv = getGearEnhanceLv(cur, slot);
  const reasonLabel =
    stopReason === 'insufficient_resources'
      ? '資源不足で停止'
      : stopReason === 'max_level'
      ? '最大強化に到達'
      : `目標 +${targetLv} に到達`;

  return {
    updatedPlayer: cur,
    startLv,
    endLv,
    attempts,
    successes,
    failures,
    totalGoldSpent,
    totalStonesSpent,
    stopReason,
    message:
      attempts === 0
        ? `連続精錬に必要なゴールドまたは精錬魔石が不足しています。`
        : `【連続精錬完了】${slotLabel} +${startLv} → +${endLv}（${reasonLabel} / 試行${attempts}回・成功${successes}・失敗${failures} / 消費 ${totalGoldSpent.toLocaleString()} G・魔石${totalStonesSpent}個）`,
  };
}

export function getMaxCraftableCount(
  player: PlayerState,
  materials: Record<string, number>,
  recipe: RecipeDefinition
): number {
  const curAlchemyLv = player.alchemyLevel || 1;
  const reqAlchemyLv = recipe.unlockAlchemyLv || 1;
  if (curAlchemyLv < reqAlchemyLv) return 0;
  const requiredList: Array<{ name: string; count: number }> = [
    { name: recipe.requiredMaterial, count: recipe.requiredCount },
    ...(recipe.extraMaterials || []),
  ];
  let maxCount = Infinity;
  for (const req of requiredList) {
    const have = materials[req.name] || 0;
    maxCount = Math.min(maxCount, Math.floor(have / Math.max(1, req.count)));
  }
  return Number.isFinite(maxCount) ? Math.max(0, maxCount) : 0;
}

export function craftRecipeBatch(
  player: PlayerState,
  materials: Record<string, number>,
  recipe: RecipeDefinition,
  requestedCount: number
): {
  success: boolean;
  craftedCount: number;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  alchemyGained: number;
  message: string;
} {
  const maxPossible = getMaxCraftableCount(player, materials, recipe);
  const count = Math.min(maxPossible, Math.max(1, Math.floor(requestedCount || 1)));
  if (maxPossible <= 0) {
    const single = craftRecipe(player, materials, recipe, false);
    return {
      success: false,
      craftedCount: 0,
      updatedPlayer: player,
      updatedMaterials: materials,
      alchemyGained: 0,
      message: single.message,
    };
  }

  let curPlayer = player;
  let curMaterials = materials;
  let totalAlchemyExp = 0;

  for (let i = 0; i < count; i++) {
    const res = craftRecipe(curPlayer, curMaterials, recipe, false);
    if (!res.success) break;
    curPlayer = res.updatedPlayer;
    curMaterials = res.updatedMaterials;
    totalAlchemyExp += res.alchemyGained || 0;
  }

  return {
    success: true,
    craftedCount: count,
    updatedPlayer: curPlayer,
    updatedMaterials: curMaterials,
    alchemyGained: totalAlchemyExp,
    message:
      count === 1
        ? `【${recipe.name}】を製作しました！（錬金熟練度 +${totalAlchemyExp}）`
        : `【まとめ製作 ×${count}】『${recipe.name}』を ${count} 回連続で製作しました！（錬金熟練度 +${totalAlchemyExp}）`,
  };
}

export interface MaterialSourceGuide {
  sourceLabel: string;
  locationName: string;
  warpPos: { x: number; z: number };
}

export const MATERIAL_SOURCE_GUIDES: Record<string, MaterialSourceGuide> = {
  '生命の薬草': {
    sourceLabel: 'フィールド薬草採取ポイント',
    locationName: 'エセリア平原（北東採取帯）',
    warpPos: { x: 26, z: -28 },
  },
  '青銅の鉱脈': {
    sourceLabel: 'フィールド鉱脈採掘ポイント',
    locationName: '火山荒野の入口付近',
    warpPos: { x: -72, z: 68 },
  },
  '星辰の魔晶石': {
    sourceLabel: '魔晶石ポイント・高難度討伐',
    locationName: '桜花と翡翠の霊林',
    warpPos: { x: 120, z: 0 },
  },
  'ドラゴンの霜降り肉': {
    sourceLabel: '竜系モンスター・ワールドボス討伐',
    locationName: '北部ドラゴンテリトリー',
    warpPos: { x: 0, z: -82 },
  },
  '蜂王の硬質毒針': {
    sourceLabel: '蜂系モンスター討伐ドロップ（ミツバチ・キラーホーネット等）',
    locationName: '始まりの平原（東部花畑・蜂群エリア）',
    warpPos: { x: 46, z: -28 },
  },
  '黄金ローヤルゼリー': {
    sourceLabel: '上位蜂系ドロップ（ゴールデンバンブルビー・近衛蜂・紅蓮蜂）',
    locationName: '桜霊林・黄金蜂の生息域',
    warpPos: { x: 64, z: 40 },
  },
  '野獣の極上剛革': {
    sourceLabel: '動物系モンスター討伐ドロップ（ボア・グリズリー・ポーラーベア等）',
    locationName: '始まりの平原（西部獣道）',
    warpPos: { x: -48, z: -28 },
  },
  '霊獣の魔導牙': {
    sourceLabel: '上位動物系ドロップ（黒豹・雷鹿・ツンドラエルク・灼熱猟犬）',
    locationName: '始まりの平原（雷鹿の丘陵）',
    warpPos: { x: 76, z: 12 },
  },
  '深淵の錬成核': {
    sourceLabel: '甲虫・サソリ・ゴーレム・武器持ち魔物・迷宮守護者ドロップ',
    locationName: '紅蓮カルデラ・迷宮深層',
    warpPos: { x: -130, z: 112 },
  },
  '古龍の紅蓮聖核': {
    sourceLabel: '各種ボス討伐ドロップ（ワールドボス・無限迷宮・レイドボス）',
    locationName: '北部ボス討伐エリア',
    warpPos: { x: 0, z: -82 },
  },
};

export function getMaterialSourceGuide(materialName: string): MaterialSourceGuide {
  if (MATERIAL_SOURCE_GUIDES[materialName]) {
    return MATERIAL_SOURCE_GUIDES[materialName];
  }
  const foundDrop = MONSTER_DROP_ITEMS.find((d) => d.name === materialName);
  if (foundDrop) {
    return {
      sourceLabel: `モンスタードロップ (${foundDrop.name})`,
      locationName: 'フィールド・迷宮討伐エリア',
      warpPos: { x: 18, z: -48 },
    };
  }
  return {
    sourceLabel: 'フィールド採取・討伐ドロップ',
    locationName: 'エセリア平原',
    warpPos: { x: 0, z: -24 },
  };
}

// ============================================================================
// PLAN 08: ONLINE CO-OP LINK BUFF & QUICK CALLOUT STAMPS
// ============================================================================
export function calculateCoopLinkBonus(
  sameRoomPeersCount: number,
  sameZonePeersCount: number = sameRoomPeersCount
): {
  active: boolean;
  linkedPeers: number;
  expBonusPercent: number;
  goldBonusPercent: number;
  atkBonusPercent: number;
  expMultiplier: number;
  goldMultiplier: number;
  atkMultiplier: number;
  summaryLabel: string;
} {
  const effectivePeers = Math.max(0, Math.min(3, Math.floor(sameZonePeersCount || sameRoomPeersCount || 0)));
  if (effectivePeers <= 0) {
    return {
      active: false,
      linkedPeers: 0,
      expBonusPercent: 0,
      goldBonusPercent: 0,
      atkBonusPercent: 0,
      expMultiplier: 1.0,
      goldMultiplier: 1.0,
      atkMultiplier: 1.0,
      summaryLabel: 'ソロ行動中',
    };
  }
  const expPct = effectivePeers * 10;
  const goldPct = effectivePeers * 10;
  const atkPct = effectivePeers * 5;
  return {
    active: true,
    linkedPeers: effectivePeers,
    expBonusPercent: expPct,
    goldBonusPercent: goldPct,
    atkBonusPercent: atkPct,
    expMultiplier: Number((1 + expPct / 100).toFixed(2)),
    goldMultiplier: Number((1 + goldPct / 100).toFixed(2)),
    atkMultiplier: Number((1 + atkPct / 100).toFixed(2)),
    summaryLabel: `共闘リンク(${effectivePeers}人): EXP+${expPct}% · G+${goldPct}% · ATK+${atkPct}%`,
  };
}

export interface CoopQuickStamp {
  id: string;
  icon: string;
  label: string;
  chatText: string;
  includeWarp: boolean;
}

export const COOP_QUICK_STAMPS: CoopQuickStamp[] = [
  {
    id: 'boss_found',
    icon: '🔥',
    label: 'ボス発見！',
    chatText: '強敵・ボスを発見しました！こちらへ集合してください！',
    includeWarp: true,
  },
  {
    id: 'help_me',
    icon: '🆘',
    label: '助けて！',
    chatText: 'ピンチです！援護をお願いします！',
    includeWarp: true,
  },
  {
    id: 'gather_here',
    icon: '🚩',
    label: 'ここへ集合',
    chatText: 'パーティ集合ポイントを設置しました！合流しましょう！',
    includeWarp: true,
  },
  {
    id: 'nice_job',
    icon: '👏',
    label: 'ナイス！',
    chatText: 'ナイス連携！素晴らしい一撃でした！',
    includeWarp: false,
  },
];

// ============================================================================
// PLAN 09: WORLD LANDMARKS, DISCOVERY JOURNAL & FAST TRAVEL
// ============================================================================
export interface WorldLandmarkDefinition {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  category: 'village' | 'biome' | 'dungeon' | 'event';
  x: number;
  z: number;
  discoverRadius: number;
  expReward: number;
  goldReward: number;
  desc: string;
}

export const WORLD_LANDMARKS: WorldLandmarkDefinition[] = [
  {
    id: 'sanctuary_village',
    name: '始まりの村・エセリア聖域',
    shortName: '始まりの村',
    icon: '🏘️',
    category: 'village',
    x: 0,
    z: 8,
    discoverRadius: 24,
    expReward: 100,
    goldReward: 250,
    desc: '冒険の出発点。鍛冶屋・ギルド・道具屋が集う安全地帯。',
  },
  {
    id: 'christmas_tree_plaza',
    name: '聖夜のクリスマスツリー広場',
    shortName: '聖夜ツリー広場',
    icon: '🎄',
    category: 'event',
    x: CHRISTMAS_TREE_POS.x,
    z: CHRISTMAS_TREE_POS.z + 6,
    discoverRadius: 16,
    expReward: 150,
    goldReward: 400,
    desc: '巨大なクリスマスツリーが輝く広場。サンタボス挑戦や聖夜プレゼント会場。',
  },
  {
    id: 'fishing_spring',
    name: '星見の泉（釣り堀）',
    shortName: '星見の泉',
    icon: '🎣',
    category: 'event',
    x: -32,
    z: 18,
    discoverRadius: 18,
    expReward: 140,
    goldReward: 350,
    desc: '希少な星辰魚が泳ぐ泉。手動タイミング釣りで永久ステータス魚を狙える。',
  },
  {
    id: 'royal_casino',
    name: 'エセリア・ロイヤルカジノ前',
    shortName: 'ロイヤルカジノ',
    icon: '🎰',
    category: 'event',
    x: -44,
    z: 34,
    discoverRadius: 20,
    expReward: 150,
    goldReward: 450,
    desc: 'スロット・ハイ＆ロー・ルーレットで豪華VIP景品を狙える社交場。',
  },
  {
    id: 'snow_village',
    name: '白銀の第二の村・フロストヘイヴン',
    shortName: '北の雪村',
    icon: '⛄',
    category: 'village',
    x: 150,
    z: 140,
    discoverRadius: 28,
    expReward: 260,
    goldReward: 750,
    desc: '極寒の雪原に築かれた新しい村。雪原の住民と第二のクリスマスツリーがある。',
  },
  {
    id: 'frost_tundra',
    name: '白銀の雪原バイオーム',
    shortName: '白銀雪原',
    icon: '❄️',
    category: 'biome',
    x: 120,
    z: 112,
    discoverRadius: 34,
    expReward: 220,
    goldReward: 600,
    desc: '氷狼やイエティ、武装した氷騎士が徘徊する極寒フィールド。',
  },
  {
    id: 'volcanic_caldera',
    name: '灼熱の火山荒野バイオーム',
    shortName: '火山荒野',
    icon: '🌋',
    category: 'biome',
    x: -145,
    z: 135,
    discoverRadius: 36,
    expReward: 260,
    goldReward: 750,
    desc: '溶岩と黒曜石が渦巻く高難度エリア。マグマゴーレムやオーク槍兵が生息。',
  },
  {
    id: 'sakura_forest',
    name: '桜花と翡翠の霊林バイオーム',
    shortName: '桜霊林',
    icon: '🌸',
    category: 'biome',
    x: 155,
    z: 0,
    discoverRadius: 36,
    expReward: 240,
    goldReward: 675,
    desc: '満開の桜と朱塗りの鳥居が連なる幻想地帯。桜霊キツネや骸骨剣士が出現。',
  },
  {
    id: 'labyrinth_1_gate',
    name: '深淵の地下迷宮ゲート（全30階層）',
    shortName: '第1迷宮入口',
    icon: '🏛️',
    category: 'dungeon',
    x: -56,
    z: -62,
    discoverRadius: 20,
    expReward: 220,
    goldReward: 600,
    desc: '全30階層の迷路ダンジョン入口。宝箱・小ボス・迷いの村人が待つ。',
  },
  {
    id: 'labyrinth_2_gate',
    name: '氷晶の第二迷宮ゲート（全30階層）',
    shortName: '第2迷宮入口',
    icon: '💎',
    category: 'dungeon',
    x: 92,
    z: -78,
    discoverRadius: 20,
    expReward: 300,
    goldReward: 900,
    desc: 'より過酷な氷晶迷宮への入口。希少装備と高倍率報酬が狙える。',
  },
  {
    id: 'infinite_arena_gate',
    name: '無限階層ボスラッシュ・闘技門',
    shortName: '無限アリーナ',
    icon: '⚔️',
    category: 'dungeon',
    x: 0,
    z: -108,
    discoverRadius: 22,
    expReward: 280,
    goldReward: 800,
    desc: '限界に挑戦するエンドコンテンツ。10層から回避・30層から召喚ギミック解放。',
  },
];

export function checkLandmarkDiscovery(
  player: PlayerState,
  x: number,
  z: number
): {
  discovered: WorldLandmarkDefinition | null;
  updatedPlayer: PlayerState;
  message: string;
} {
  const discoveredIds = player.discoveredLandmarkIds || [];
  for (const lm of WORLD_LANDMARKS) {
    if (discoveredIds.includes(lm.id)) continue;
    const dist = Math.hypot(x - lm.x, z - lm.z);
    if (dist <= lm.discoverRadius) {
      const nextIds = [...discoveredIds, lm.id];
      const leveled = awardPlayerExp(
        {
          ...player,
          gold: player.gold + lm.goldReward,
          discoveredLandmarkIds: nextIds,
        },
        lm.expReward
      );
      return {
        discovered: lm,
        updatedPlayer: leveled.updatedPlayer,
        message: `🗺️ 新ランドマーク発見！【${lm.name}】（初回ボーナス: +${lm.expReward} EXP / +${lm.goldReward.toLocaleString()} G）`,
      };
    }
  }
  return { discovered: null, updatedPlayer: player, message: '' };
}

export function getLandmarkDiscoverySummary(player: PlayerState): {
  discoveredCount: number;
  totalCount: number;
  percent: number;
} {
  const validIds = new Set(WORLD_LANDMARKS.map((l) => l.id));
  const discoveredCount = (player.discoveredLandmarkIds || []).filter((id) => validIds.has(id)).length;
  const totalCount = WORLD_LANDMARKS.length;
  return {
    discoveredCount,
    totalCount,
    percent: totalCount > 0 ? Math.round((discoveredCount / totalCount) * 100) : 0,
  };
}

export function isLandmarkDiscovered(player: PlayerState, landmarkId: string): boolean {
  return (player.discoveredLandmarkIds || []).includes(landmarkId);
}

export function canWarpToLandmark(
  player: PlayerState,
  landmark: WorldLandmarkDefinition
): { allowed: boolean; reason?: string } {
  if (!isLandmarkDiscovered(player, landmark.id)) {
    return {
      allowed: false,
      reason: `『${landmark.name}』はまだ未到達のエリアです。現地へ直接移動して発見するとワープが解放されます。`,
    };
  }
  return { allowed: true };
}

export function canPinLandmark(
  player: PlayerState,
  landmark: WorldLandmarkDefinition
): { allowed: boolean; reason?: string } {
  if (!isLandmarkDiscovered(player, landmark.id)) {
    return {
      allowed: false,
      reason: `『${landmark.name}』はまだ未到達のエリアです。現地へ直接移動して発見するとピン設定が解放されます。`,
    };
  }
  return { allowed: true };
}

// ============================================================================
// PLAN 10: REAL-TIME DATE-SEEDED DAILY ADVENTURE MISSIONS
// ============================================================================
export type DailyMissionKind = 'kill' | 'gather_or_fish' | 'boss_or_dungeon';

export interface DailyMissionDefinition {
  id: string;
  kind: DailyMissionKind;
  title: string;
  desc: string;
  target: number;
  goldReward: number;
  stoneReward: number;
  shardReward: number;
}

export interface DailyMissionState {
  dateKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
  allClearBonusClaimed: boolean;
  streakDays: number;
  lastCompletedDateKey: string | null;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getDailyMissionsForDate(dateKey: string): DailyMissionDefinition[] {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const killTargets = [8, 10, 12, 15];
  const gatherTargets = [3, 4, 5, 6];
  const bossTargets = [1, 2, 2, 3];

  const killTarget = killTargets[hash % killTargets.length];
  const gatherTarget = gatherTargets[(hash >> 2) % gatherTargets.length];
  const bossTarget = bossTargets[(hash >> 4) % bossTargets.length];

  return [
    {
      id: `daily_kill_${dateKey}`,
      kind: 'kill',
      title: `本日の討伐依頼（${killTarget}体）`,
      desc: `フィールドや迷宮でモンスターを合計 ${killTarget} 体討伐する`,
      target: killTarget,
      goldReward: 1000,
      stoneReward: 3,
      shardReward: 4,
    },
    {
      id: `daily_gather_${dateKey}`,
      kind: 'gather_or_fish',
      title: `本日の採取・釣り依頼（${gatherTarget}回）`,
      desc: `採取ポイントでの採集または釣り堀での釣り上げを合計 ${gatherTarget} 回達成する`,
      target: gatherTarget,
      goldReward: 1000,
      stoneReward: 2,
      shardReward: 3,
    },
    {
      id: `daily_boss_${dateKey}`,
      kind: 'boss_or_dungeon',
      title: `本日の強敵・迷宮挑戦（${bossTarget}回）`,
      desc: `ボス討伐（レイド・サンタ・無限・小ボス）または迷宮階層踏破を ${bossTarget} 回達成する`,
      target: bossTarget,
      goldReward: 1000,
      stoneReward: 5,
      shardReward: 6,
    },
  ];
}

export function ensureDailyMissionState(
  player: PlayerState,
  date: Date = new Date()
): DailyMissionState {
  const todayKey = getLocalDateKey(date);
  const existing = player.dailyMissionState;
  if (existing && existing.dateKey === todayKey) {
    return existing;
  }
  // Check if yesterday was completed to maintain streak
  const yesterday = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayKey = getLocalDateKey(yesterday);
  const keepStreak =
    existing &&
    (existing.lastCompletedDateKey === yesterdayKey || existing.lastCompletedDateKey === todayKey)
      ? existing.streakDays
      : 0;

  return {
    dateKey: todayKey,
    progress: {},
    claimedIds: [],
    allClearBonusClaimed: false,
    streakDays: keepStreak,
    lastCompletedDateKey: existing?.lastCompletedDateKey || null,
  };
}

export function recordDailyMissionProgress(
  player: PlayerState,
  kind: DailyMissionKind,
  amount: number = 1,
  date: Date = new Date()
): PlayerState {
  const state = ensureDailyMissionState(player, date);
  const missions = getDailyMissionsForDate(state.dateKey);
  const matching = missions.filter((m) => m.kind === kind);
  if (matching.length === 0) return player;

  const nextProgress = { ...state.progress };
  let changed = false;
  for (const m of matching) {
    const prev = nextProgress[m.id] || 0;
    const next = Math.min(m.target, prev + Math.max(1, Math.floor(amount)));
    if (next !== prev) {
      nextProgress[m.id] = next;
      changed = true;
    }
  }
  if (!changed && player.dailyMissionState?.dateKey === state.dateKey) {
    return player;
  }
  return {
    ...player,
    dailyMissionState: {
      ...state,
      progress: nextProgress,
    },
  };
}

export function claimDailyMissionReward(
  player: PlayerState,
  missionId: string,
  date: Date = new Date()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  bonusAllCleared: boolean;
  message: string;
} {
  const state = ensureDailyMissionState(player, date);
  const missions = getDailyMissionsForDate(state.dateKey);
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) {
    return {
      success: false,
      updatedPlayer: player,
      bonusAllCleared: false,
      message: '本日のデイリーミッションが見つかりません。',
    };
  }
  if (state.claimedIds.includes(mission.id)) {
    return {
      success: false,
      updatedPlayer: player,
      bonusAllCleared: false,
      message: 'このデイリーミッション報酬はすでに受取済みです。',
    };
  }
  const curVal = state.progress[mission.id] || 0;
  if (curVal < mission.target) {
    return {
      success: false,
      updatedPlayer: player,
      bonusAllCleared: false,
      message: `達成条件が未達です（現在 ${curVal} / ${mission.target}）。`,
    };
  }

  const nextClaimed = [...state.claimedIds, mission.id];
  const allClaimedNow = missions.every((m) => nextClaimed.includes(m.id));
  const grantAllClearBonus = allClaimedNow && !state.allClearBonusClaimed;
  const nextStreak = grantAllClearBonus ? state.streakDays + 1 : state.streakDays;
  const bonusGold = grantAllClearBonus ? 2500 + Math.min(7, nextStreak) * 500 : 0;
  const bonusStones = grantAllClearBonus ? 5 : 0;
  const bonusCoins = grantAllClearBonus ? 100 : 0;

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + mission.goldReward + bonusGold,
    stones: player.stones + mission.stoneReward + bonusStones,
    equipShards: (player.equipShards || 0) + mission.shardReward,
    casinoCoins: (player.casinoCoins || 0) + bonusCoins,
    dailyMissionState: {
      ...state,
      claimedIds: nextClaimed,
      allClearBonusClaimed: state.allClearBonusClaimed || grantAllClearBonus,
      streakDays: nextStreak,
      lastCompletedDateKey: grantAllClearBonus ? state.dateKey : state.lastCompletedDateKey,
    },
  };

  const baseMsg = `📅 デイリー達成【${mission.title}】報酬獲得！（+${mission.goldReward.toLocaleString()} G / 魔石+${mission.stoneReward} / 装備結晶+${mission.shardReward}）`;
  const allClearMsg = grantAllClearBonus
    ? ` 🏆 全達成ストリーク${nextStreak}日目ボーナス（+${bonusGold.toLocaleString()} G / 魔石+${bonusStones} / コイン+${bonusCoins}枚）！`
    : '';

  return {
    success: true,
    updatedPlayer,
    bonusAllCleared: grantAllClearBonus,
    message: baseMsg + allClearMsg,
  };
}

// ============================================================================
// PLAN 07: SHARED ONLINE RANKING TYPES
// ============================================================================
export interface OnlineBossRushRankingEntry {
  id: string;
  playerName: string;
  playerLevel: number;
  playerJob: string;
  clearedFloor: number;
  clearTimeMs: number;
  difficulty: string;
  weaponLabel: string;
  recordedAt: string;
}

export interface OnlineSantaBossRankingEntry {
  id: string;
  playerName: string;
  playerLevel: number;
  playerJob: string;
  defeatedCount: number;
  maxHpMultiplier: number;
  maxScaledHp: number;
  recordedAt: string;
}

// ============================================================================
// INFINITE BOSS-RUSH WEEKLY RANKING REWARDS (STARLIGHT CRYSTALS & EXCLUSIVE TITLES)
// ============================================================================

export type WeeklyBossRushTierRank = 1 | 3 | 10;

export interface InfiniteWeeklyRewardTier {
  maxRank: WeeklyBossRushTierRank;
  rankRangeLabel: string;
  badgeIcon: string;
  label: string;
  starlightCrystals: number;
  stones: number;
  gold: number;
  exclusiveTitle: string;
}

export const INFINITE_WEEKLY_REWARD_TIERS: InfiniteWeeklyRewardTier[] = [
  {
    maxRank: 1,
    rankRangeLabel: '1位',
    badgeIcon: '👑',
    label: '週間1位・絶対王者報酬',
    starlightCrystals: 15,
    stones: 15,
    gold: 15000,
    exclusiveTitle: '無限覇王・星辰の頂',
  },
  {
    maxRank: 3,
    rankRangeLabel: '2〜3位',
    badgeIcon: '🥈',
    label: '週間TOP3・英傑報酬',
    starlightCrystals: 8,
    stones: 8,
    gold: 7500,
    exclusiveTitle: '深淵踏破の英傑',
  },
  {
    maxRank: 10,
    rankRangeLabel: '4〜10位',
    badgeIcon: '🥉',
    label: '週間TOP10・先駆者報酬',
    starlightCrystals: 3,
    stones: 4,
    gold: 3000,
    exclusiveTitle: '星辰挑みし先駆者',
  },
];

export interface WeeklyBossRushClaimEntry {
  weekKey: string;
  claimedMaxRank: WeeklyBossRushTierRank;
  claimedCrystals: number;
  claimedStones: number;
  claimedGold: number;
  unlockedTitle: string;
  claimedAt: string;
}

export interface WeeklyBossRushRewardState {
  claimsByWeek: Record<string, WeeklyBossRushClaimEntry>;
  totalClaims: number;
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (utc.getUTCDay() + 6) % 7; // Monday = 0 .. Sunday = 6
  utc.setUTCDate(utc.getUTCDate() - dayNum + 3); // Thursday in current ISO week
  const isoYear = utc.getUTCFullYear();
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4DayNum = (jan4.getUTCDay() + 6) % 7;
  const firstMondayMs = Date.UTC(isoYear, 0, 4 - jan4DayNum);
  const diffDays = Math.round((utc.getTime() - firstMondayMs) / 86400000);
  const weekNum = Math.floor(diffDays / 7) + 1;
  return `${isoYear}-W${String(weekNum).padStart(2, '0')}`;
}

export function getPreviousIsoWeekKey(date: Date = new Date()): string {
  const prev = new Date(date.getTime() - 7 * 24 * 60 * 60 * 1000);
  return getIsoWeekKey(prev);
}

export function getWeeklyResetInfo(date: Date = new Date()): {
  weekKey: string;
  previousWeekKey: string;
  weekRangeLabel: string;
  remainingText: string;
  nextResetAt: Date;
} {
  const weekKey = getIsoWeekKey(date);
  const previousWeekKey = getPreviousIsoWeekKey(date);
  const dayNum = (date.getDay() + 6) % 7; // Mon=0..Sun=6
  const weekStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - dayNum,
    0,
    0,
    0,
    0
  );
  const weekEnd = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate() + 6,
    23,
    59,
    59,
    999
  );
  const nextResetAt = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate() + 7,
    0,
    0,
    0,
    0
  );
  const diffMs = Math.max(0, nextResetAt.getTime() - date.getTime());
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;

  const fmtMd = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
  const remainingText =
    days > 0
      ? `残り ${days}日 ${hours}時間 ${mins}分`
      : hours > 0
      ? `残り ${hours}時間 ${mins}分`
      : `残り ${Math.max(1, mins)}分`;

  return {
    weekKey,
    previousWeekKey,
    weekRangeLabel: `${fmtMd(weekStart)} (月) 〜 ${fmtMd(weekEnd)} (日)`,
    remainingText,
    nextResetAt,
  };
}

export function getWeeklyRewardTierForRank(
  rank: number | null | undefined
): InfiniteWeeklyRewardTier | null {
  if (!rank || !Number.isFinite(rank) || rank < 1) return null;
  for (const tier of INFINITE_WEEKLY_REWARD_TIERS) {
    if (rank <= tier.maxRank) return tier;
  }
  return null;
}

export function filterWeeklyBossRushRecords(
  records: Array<InfiniteBossRushRecord | OnlineBossRushRankingEntry>,
  weekKey: string
): InfiniteBossRushRecord[] {
  const bestByPlayer = new Map<string, InfiniteBossRushRecord>();
  for (const rec of records || []) {
    if (!rec || !rec.recordedAt) continue;
    const d = new Date(rec.recordedAt);
    if (Number.isNaN(d.getTime())) continue;
    if (getIsoWeekKey(d) !== weekKey) continue;
    const normalized: InfiniteBossRushRecord = {
      id: rec.id,
      playerName: rec.playerName,
      playerJob: rec.playerJob,
      playerLevel: rec.playerLevel,
      weaponLabel: rec.weaponLabel,
      clearedFloor: rec.clearedFloor,
      clearTimeMs: rec.clearTimeMs,
      difficulty: (rec.difficulty || 'normal') as DifficultyId,
      recordedAt: rec.recordedAt,
    };
    const key = String(rec.playerName || '冒険者').trim().toLowerCase();
    const existing = bestByPlayer.get(key);
    if (!existing || compareInfiniteBossRushRecords(normalized, existing) < 0) {
      bestByPlayer.set(key, normalized);
    }
  }
  return Array.from(bestByPlayer.values()).sort(compareInfiniteBossRushRecords);
}

export interface WeeklyBossRushPeriodStatus {
  period: 'current' | 'previous';
  weekKey: string;
  rank: number | null;
  bestRecord: InfiniteBossRushRecord | null;
  totalParticipants: number;
  source: 'online' | 'local' | null;
  tier: InfiniteWeeklyRewardTier | null;
  claimedEntry: WeeklyBossRushClaimEntry | null;
  canClaim: boolean;
  isUpgradeClaim: boolean;
  pendingCrystals: number;
  pendingStones: number;
  pendingGold: number;
  pendingTitle: string | null;
}

function evaluateSingleWeeklyPeriod(
  period: 'current' | 'previous',
  weekKey: string,
  player: PlayerState,
  onlineCandidates: Array<InfiniteBossRushRecord | OnlineBossRushRankingEntry>,
  localCandidates: InfiniteBossRushRecord[]
): WeeklyBossRushPeriodStatus {
  const normalizedPlayerName = String(player.name || '冒険者').trim().toLowerCase();
  const onlineBoard = filterWeeklyBossRushRecords(onlineCandidates, weekKey);
  const localBoard = filterWeeklyBossRushRecords(localCandidates, weekKey);

  let source: 'online' | 'local' | null = null;
  let rank: number | null = null;
  let bestRecord: InfiniteBossRushRecord | null = null;
  let totalParticipants = 0;

  const onlineIdx = onlineBoard.findIndex(
    (r) => String(r.playerName || '').trim().toLowerCase() === normalizedPlayerName
  );
  if (onlineIdx >= 0) {
    source = 'online';
    rank = onlineIdx + 1;
    bestRecord = onlineBoard[onlineIdx];
    totalParticipants = onlineBoard.length;
  } else {
    const localIdx = localBoard.findIndex(
      (r) => String(r.playerName || '').trim().toLowerCase() === normalizedPlayerName
    );
    if (localIdx >= 0) {
      source = 'local';
      rank = localIdx + 1;
      bestRecord = localBoard[localIdx];
      totalParticipants = localBoard.length;
    }
  }

  const tier = getWeeklyRewardTierForRank(rank);
  const claimedEntry = player.weeklyBossRushRewardState?.claimsByWeek?.[weekKey] || null;

  if (!tier) {
    return {
      period,
      weekKey,
      rank,
      bestRecord,
      totalParticipants,
      source,
      tier: null,
      claimedEntry,
      canClaim: false,
      isUpgradeClaim: false,
      pendingCrystals: 0,
      pendingStones: 0,
      pendingGold: 0,
      pendingTitle: null,
    };
  }

  if (!claimedEntry) {
    return {
      period,
      weekKey,
      rank,
      bestRecord,
      totalParticipants,
      source,
      tier,
      claimedEntry: null,
      canClaim: true,
      isUpgradeClaim: false,
      pendingCrystals: tier.starlightCrystals,
      pendingStones: tier.stones,
      pendingGold: tier.gold,
      pendingTitle: tier.exclusiveTitle,
    };
  }

  // Allow claiming upgrade difference if player climbed to a higher reward tier within the same week
  if (tier.maxRank < claimedEntry.claimedMaxRank) {
    const pendingCrystals = Math.max(0, tier.starlightCrystals - claimedEntry.claimedCrystals);
    const pendingStones = Math.max(0, tier.stones - claimedEntry.claimedStones);
    const pendingGold = Math.max(0, tier.gold - claimedEntry.claimedGold);
    return {
      period,
      weekKey,
      rank,
      bestRecord,
      totalParticipants,
      source,
      tier,
      claimedEntry,
      canClaim: true,
      isUpgradeClaim: true,
      pendingCrystals,
      pendingStones,
      pendingGold,
      pendingTitle: tier.exclusiveTitle,
    };
  }

  return {
    period,
    weekKey,
    rank,
    bestRecord,
    totalParticipants,
    source,
    tier,
    claimedEntry,
    canClaim: false,
    isUpgradeClaim: false,
    pendingCrystals: 0,
    pendingStones: 0,
    pendingGold: 0,
    pendingTitle: null,
  };
}

export function evaluateWeeklyBossRushRewardStatus(
  player: PlayerState,
  options: {
    onlineRecords?: Array<InfiniteBossRushRecord | OnlineBossRushRankingEntry>;
    weeklyOnlineRecords?: Array<InfiniteBossRushRecord | OnlineBossRushRankingEntry>;
    previousWeekOnlineRecords?: Array<InfiniteBossRushRecord | OnlineBossRushRankingEntry>;
    localRecords?: InfiniteBossRushRecord[];
    now?: Date;
  }
): {
  resetInfo: ReturnType<typeof getWeeklyResetInfo>;
  currentWeek: WeeklyBossRushPeriodStatus;
  previousWeek: WeeklyBossRushPeriodStatus;
  claimableCount: number;
  hasAnyClaimable: boolean;
} {
  const now = options.now || new Date();
  const resetInfo = getWeeklyResetInfo(now);
  const localRecords = options.localRecords || [];
  const currentOnlinePool =
    options.weeklyOnlineRecords && options.weeklyOnlineRecords.length > 0
      ? options.weeklyOnlineRecords
      : options.onlineRecords || [];
  const prevOnlinePool =
    options.previousWeekOnlineRecords && options.previousWeekOnlineRecords.length > 0
      ? options.previousWeekOnlineRecords
      : options.onlineRecords || [];

  const currentWeek = evaluateSingleWeeklyPeriod(
    'current',
    resetInfo.weekKey,
    player,
    currentOnlinePool,
    localRecords
  );
  const previousWeek = evaluateSingleWeeklyPeriod(
    'previous',
    resetInfo.previousWeekKey,
    player,
    prevOnlinePool,
    localRecords
  );
  const claimableCount = (currentWeek.canClaim ? 1 : 0) + (previousWeek.canClaim ? 1 : 0);

  return {
    resetInfo,
    currentWeek,
    previousWeek,
    claimableCount,
    hasAnyClaimable: claimableCount > 0,
  };
}

export function claimWeeklyBossRushReward(
  player: PlayerState,
  materials: Record<string, number>,
  status: WeeklyBossRushPeriodStatus,
  autoEquipIfStarter: boolean = true,
  now: Date = new Date()
): {
  success: boolean;
  updatedPlayer: PlayerState;
  updatedMaterials: Record<string, number>;
  crystalsGained: number;
  stonesGained: number;
  goldGained: number;
  titleUnlocked: string | null;
  isNewTitle: boolean;
  message: string;
} {
  if (!status.canClaim || !status.tier) {
    return {
      success: false,
      updatedPlayer: player,
      updatedMaterials: materials,
      crystalsGained: 0,
      stonesGained: 0,
      goldGained: 0,
      titleUnlocked: null,
      isNewTitle: false,
      message: status.claimedEntry
        ? `${status.weekKey} の週次報酬はすでに受取済みです。`
        : '週次ランキング上位（TOP10以内）に入賞すると報酬を受け取れます。',
    };
  }

  const tier = status.tier;
  const crystalsGained = status.pendingCrystals;
  const stonesGained = status.pendingStones;
  const goldGained = status.pendingGold;
  const titleName = tier.exclusiveTitle;

  const prevUnlocked = player.unlockedTitles || [];
  const isNewTitle = !prevUnlocked.includes(titleName);
  const nextUnlocked = isNewTitle ? [...prevUnlocked, titleName] : prevUnlocked;

  const prevRewardState = player.weeklyBossRushRewardState || {
    claimsByWeek: {},
    totalClaims: 0,
  };
  const nextClaimsByWeek: Record<string, WeeklyBossRushClaimEntry> = {
    ...prevRewardState.claimsByWeek,
    [status.weekKey]: {
      weekKey: status.weekKey,
      claimedMaxRank: tier.maxRank,
      claimedCrystals: tier.starlightCrystals,
      claimedStones: tier.stones,
      claimedGold: tier.gold,
      unlockedTitle: titleName,
      claimedAt: now.toISOString(),
    },
  };

  // Prune to at most 12 most recent week keys to keep save payloads compact
  const sortedWeekKeys = Object.keys(nextClaimsByWeek).sort().slice(-12);
  const prunedClaims: Record<string, WeeklyBossRushClaimEntry> = {};
  for (const k of sortedWeekKeys) {
    prunedClaims[k] = nextClaimsByWeek[k];
  }

  const shouldAutoEquip =
    autoEquipIfStarter && (player.activeTitle === '新米冒険者' || isNewTitle);

  const updatedPlayer: PlayerState = {
    ...player,
    gold: player.gold + goldGained,
    stones: player.stones + stonesGained,
    unlockedTitles: nextUnlocked,
    activeTitle: shouldAutoEquip ? titleName : player.activeTitle,
    weeklyBossRushRewardState: {
      claimsByWeek: prunedClaims,
      totalClaims: prevRewardState.totalClaims + 1,
    },
  };

  const updatedMaterials: Record<string, number> = {
    ...materials,
    '星辰の魔晶石': (materials['星辰の魔晶石'] || 0) + crystalsGained,
  };

  const prefix = status.isUpgradeClaim
    ? `🏆 【週次ランク昇格報酬 (${status.weekKey}・第${status.rank}位)】`
    : `🏆 【週次ランキング報酬 (${status.weekKey}・第${status.rank}位)】`;
  const titlePart = isNewTitle
    ? ` / 専用称号≪${titleName}≫を新規解放${shouldAutoEquip ? '＆自動装着' : ''}！`
    : ` / 専用称号≪${titleName}≫`;

  return {
    success: true,
    updatedPlayer,
    updatedMaterials,
    crystalsGained,
    stonesGained,
    goldGained,
    titleUnlocked: titleName,
    isNewTitle,
    message: `${prefix} 星辰の魔晶石 +${crystalsGained}個・精錬魔石 +${stonesGained}個・+${goldGained.toLocaleString()} G 獲得${titlePart}`,
  };
}

// ============================================================================
// WEEKLY DAY-OF-WEEK WORLD MODIFIERS (曜日限定ボーナス・敵強化スケジュール)
// ============================================================================

export interface WeeklyDayModifiers {
  dayOfWeek: number; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  dayLabelJa: string;
  isWeekendGoldBoost: boolean;
  goldMultiplier: number; // Sat/Sun: 1.5 (+50% gold)
  isInfiniteBossHpBoost: boolean;
  infiniteBossRushHpMult: number; // Mon/Wed/Fri: 1.5 (+0.5x HP)
  isLabyrinthAtkBoost: boolean;
  labyrinthMonsterAtkMult: number; // Tue/Thu: 1.25 (+0.25x ATK)
  shortLabel: string;
  detailLabel: string;
  accentClass: string;
}

export const WEEKLY_DAY_SCHEDULE = [
  {
    id: 'weekend_gold',
    daysLabel: '毎週 土・日',
    title: 'ゴールド稼ぎボーナス',
    effect: '討伐・売却・宝箱などの獲得ゴールド +50% (1.5倍)',
    accentClass: 'text-amber-300',
  },
  {
    id: 'mwf_boss_hp',
    daysLabel: '毎週 月・水・金',
    title: '無限階層ボスラッシュ強化',
    effect: '無限階層ボスラッシュの敵HP 通常より +0.5倍UP (1.5倍)',
    accentClass: 'text-rose-300',
  },
  {
    id: 'tt_labyrinth_atk',
    daysLabel: '毎週 火・木',
    title: '迷宮ダンジョン猛攻',
    effect: '迷宮ダンジョン(第一・第二)の敵攻撃力 +0.25倍UP (1.25倍)',
    accentClass: 'text-purple-300',
  },
] as const;

const DAY_LABELS_JA = ['日', '月', '火', '水', '木', '金', '土'] as const;

export function getWeeklyDayModifiers(now: Date = new Date()): WeeklyDayModifiers {
  const day = now.getDay();
  const dayLabelJa = DAY_LABELS_JA[day] || '日';
  const isWeekendGoldBoost = day === 0 || day === 6;
  const isInfiniteBossHpBoost = day === 1 || day === 3 || day === 5;
  const isLabyrinthAtkBoost = day === 2 || day === 4;

  const goldMultiplier = isWeekendGoldBoost ? 1.5 : 1.0;
  const infiniteBossRushHpMult = isInfiniteBossHpBoost ? 1.5 : 1.0;
  const labyrinthMonsterAtkMult = isLabyrinthAtkBoost ? 1.25 : 1.0;

  let shortLabel = `${dayLabelJa}曜：通常`;
  let detailLabel = '通常スケジュール';
  let accentClass = 'text-slate-300';

  if (isWeekendGoldBoost) {
    shortLabel = `${dayLabelJa}曜：獲得G 1.5倍`;
    detailLabel = '土日限定：討伐・宝箱・売却などの獲得ゴールドが1.5倍！';
    accentClass = 'text-amber-300';
  } else if (isInfiniteBossHpBoost) {
    shortLabel = `${dayLabelJa}曜：無限ボスHP +0.5倍`;
    detailLabel = '月水金限定：無限階層ボスラッシュの敵HPが通常より0.5倍UP (1.5倍)';
    accentClass = 'text-rose-300';
  } else if (isLabyrinthAtkBoost) {
    shortLabel = `${dayLabelJa}曜：迷宮敵ATK +0.25倍`;
    detailLabel = '火木限定：迷宮ダンジョン（第一・第二）の敵攻撃力が0.25倍UP (1.25倍)';
    accentClass = 'text-purple-300';
  }

  return {
    dayOfWeek: day,
    dayLabelJa,
    isWeekendGoldBoost,
    goldMultiplier,
    isInfiniteBossHpBoost,
    infiniteBossRushHpMult,
    isLabyrinthAtkBoost,
    labyrinthMonsterAtkMult,
    shortLabel,
    detailLabel,
    accentClass,
  };
}

export function applyWeeklyGoldBonus(baseGold: number, now: Date = new Date()): {
  totalGold: number;
  bonusGold: number;
  multiplier: number;
} {
  const safeBase = Math.max(0, Math.round(baseGold || 0));
  const mods = getWeeklyDayModifiers(now);
  const totalGold = Math.round(safeBase * mods.goldMultiplier);
  return {
    totalGold,
    bonusGold: Math.max(0, totalGold - safeBase),
    multiplier: mods.goldMultiplier,
  };
}
