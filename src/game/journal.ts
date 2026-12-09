import monstersData from './data/monsters.json';
import {
  AUTHENTIC_CRAFTING_MATERIALS,
  EXPANDED_MONSTER_SPECS,
  type ExpandedMonsterArchetype,
} from './expandedMonsters';

export type MonsterArchetype =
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

export type ItemCategory = 'material' | 'craft' | 'fish' | 'treasure';

export type JournalEventCategory =
  | 'monster'
  | 'combat'
  | 'item'
  | 'forge'
  | 'achievement'
  | 'guild';

export type MonsterElementType = 'fire' | 'ice' | 'lightning' | 'holy' | 'astral' | 'wind';

export type MonsterAttackType = 'slash' | 'impact' | 'pierce' | 'magic' | 'coop';

export interface MonsterPartBreakTarget {
  partName: string;
  condition: string;
  effectiveType: MonsterAttackType;
  effect: string;
}

export interface MonsterCatalogEntry {
  archetype: MonsterArchetype;
  name: string;
  category: 'field' | 'dungeon' | 'boss';
  rank: '一般' | '精鋭' | '強敵' | '神話級ボス' | '極限レイド';
  habitat: string;
  baseHp: number;
  weakness: string;
  weaknessElements: MonsterElementType[];
  effectiveAttackTypes: MonsterAttackType[];
  partBreakTargets: MonsterPartBreakTarget[];
  summary: string;
  tactics: string;
  drops: string;
}

export interface MonsterElementMeta {
  id: MonsterElementType;
  label: string;
  icon: string;
  recommendedSkills: string;
  badgeClass: string;
}

export interface MonsterAttackTypeMeta {
  id: MonsterAttackType;
  label: string;
  icon: string;
  skillHint: string;
  badgeClass: string;
}

export const MONSTER_ELEMENT_META: Record<MonsterElementType, MonsterElementMeta> = {
  fire: {
    id: 'fire',
    label: '炎属性',
    icon: '🔥',
    recommendedSkills: '紅蓮斬・灼熱連撃',
    badgeClass: 'bg-orange-500/20 border-orange-400/75 text-orange-200',
  },
  ice: {
    id: 'ice',
    label: '氷属性',
    icon: '❄️',
    recommendedSkills: '絶対零度',
    badgeClass: 'bg-cyan-500/20 border-cyan-400/75 text-cyan-200',
  },
  lightning: {
    id: 'lightning',
    label: '雷属性',
    icon: '⚡',
    recommendedSkills: '破邪の轟雷爆弾・迅雷連撃',
    badgeClass: 'bg-yellow-500/20 border-yellow-400/75 text-yellow-200',
  },
  holy: {
    id: 'holy',
    label: '聖光属性',
    icon: '✨',
    recommendedSkills: '聖剣斬り・神聖裁き・聖光十字断',
    badgeClass: 'bg-amber-400/20 border-amber-300/80 text-amber-100',
  },
  astral: {
    id: 'astral',
    label: '星辰属性',
    icon: '🌌',
    recommendedSkills: '星辰絶界ノヴァ',
    badgeClass: 'bg-indigo-500/25 border-indigo-400/80 text-indigo-200',
  },
  wind: {
    id: 'wind',
    label: '疾風属性',
    icon: '🌪️',
    recommendedSkills: '神速百裂斬・疾風ダッシュ斬り',
    badgeClass: 'bg-emerald-500/20 border-emerald-400/75 text-emerald-200',
  },
};

export const MONSTER_ATTACK_TYPE_META: Record<MonsterAttackType, MonsterAttackTypeMeta> = {
  slash: {
    id: 'slash',
    label: '斬撃攻撃',
    icon: '⚔️',
    skillHint: '聖剣斬り / 神速百裂斬 / 通常コンボ',
    badgeClass: 'bg-rose-500/20 border-rose-400/75 text-rose-200',
  },
  impact: {
    id: 'impact',
    label: '打撃・体幹衝撃',
    icon: '💥',
    skillHint: '破邪の轟雷爆弾 / 聖光十字断 / 重撃スキル',
    badgeClass: 'bg-amber-500/20 border-amber-400/75 text-amber-200',
  },
  pierce: {
    id: 'pierce',
    label: '刺突・急所連撃',
    icon: '🗡️',
    skillHint: 'ダッシュ急襲 / ジャスト回避カウンター',
    badgeClass: 'bg-sky-500/20 border-sky-400/75 text-sky-200',
  },
  magic: {
    id: 'magic',
    label: '魔導・星辰奥義',
    icon: '🔮',
    skillHint: '絶対零度 / 星辰絶界ノヴァ / 神聖裁き',
    badgeClass: 'bg-violet-500/20 border-violet-400/75 text-violet-200',
  },
  coop: {
    id: 'coop',
    label: 'パーティ連携攻撃',
    icon: '🤝',
    skillHint: '仲間NPC共闘 / マルチ同時攻撃',
    badgeClass: 'bg-fuchsia-500/20 border-fuchsia-400/75 text-fuchsia-200',
  },
};

export interface MonsterCombatIntelView {
  entry: MonsterCatalogEntry;
  isDiscovered: boolean;
  /** Strictly true ONLY after defeating this monster at least once (defeatedCount >= 1) */
  isIntelUnlocked: boolean;
  encounterCount: number;
  defeatedCount: number;
  partsBrokenCount: number;
  firstSeenAt: string | null;
  hasDedicatedBreakableParts: boolean;
  weaknessElements: MonsterElementMeta[];
  effectiveAttackTypes: MonsterAttackTypeMeta[];
  partBreakTargets: Array<MonsterPartBreakTarget & { effectiveTypeMeta: MonsterAttackTypeMeta }>;
}

export function getMonsterCombatIntel(
  archetype: MonsterArchetype,
  record?: MonsterJournalRecord
): MonsterCombatIntelView {
  const entry =
    MONSTER_CATALOG.find((m) => m.archetype === archetype) || MONSTER_CATALOG[0];
  const isDiscovered = Boolean(record?.encountered);
  const defeatedCount = Math.max(0, record?.defeatedCount || 0);
  const isIntelUnlocked = defeatedCount >= 1;
  const hasDedicatedBreakableParts =
    entry.category === 'boss' ||
    entry.archetype === 'infinite_boss' ||
    entry.archetype === 'labyrinth_guardian';

  const weaknessElements = (entry.weaknessElements || []).map(
    (el) => MONSTER_ELEMENT_META[el]
  );
  const effectiveAttackTypes = (entry.effectiveAttackTypes || []).map(
    (at) => MONSTER_ATTACK_TYPE_META[at]
  );
  const partBreakTargets = (entry.partBreakTargets || []).map((target) => ({
    ...target,
    effectiveTypeMeta: MONSTER_ATTACK_TYPE_META[target.effectiveType],
  }));

  return {
    entry,
    isDiscovered,
    isIntelUnlocked,
    encounterCount: Math.max(0, record?.encounterCount || 0),
    defeatedCount,
    partsBrokenCount: Math.max(0, record?.partsBrokenCount || 0),
    firstSeenAt: record?.firstSeenAt ?? null,
    hasDedicatedBreakableParts,
    weaknessElements,
    effectiveAttackTypes,
    partBreakTargets,
  };
}

export interface ItemCatalogEntry {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: string;
  source: string;
  description: string;
}

export interface MonsterJournalRecord {
  encountered: boolean;
  firstSeenAt: string | null;
  encounterCount: number;
  defeatedCount: number;
  partsBrokenCount: number;
}

export interface ItemJournalRecord {
  discovered: boolean;
  firstObtainedAt: string | null;
  totalCollected: number;
}

export interface BattleRecordEntry {
  id: string;
  timestamp: string;
  outcome: 'victory' | 'defeat' | 'session';
  kills: number;
  bossesSlain: number;
  maxDps: number;
  maxCombo: number;
  goldEarned: number;
  gathers: number;
  weaponLv: number;
  activeTitle: string;
}

export interface JournalTimelineEntry {
  id: string;
  timestamp: string;
  category: JournalEventCategory;
  summary: string;
}

export interface JournalLifetimeStats {
  totalKills: number;
  totalBossesSlain: number;
  totalPartBreaks: number;
  totalGathers: number;
  totalCrafts: number;
  totalFishCaught: number;
  totalEnhances: number;
  enhanceSuccesses: number;
  maxWeaponLv: number;
  bestDps: number;
  bestCombo: number;
  totalGoldEarned: number;
  totalDamageTaken: number;
}

export interface AdventureJournalState {
  version: 1;
  startedAt: string;
  monsters: Record<MonsterArchetype, MonsterJournalRecord>;
  items: Record<string, ItemJournalRecord>;
  pastRuns: BattleRecordEntry[];
  timeline: JournalTimelineEntry[];
  lifetime: JournalLifetimeStats;
}

export const JOURNAL_STORAGE_KEY = 'aetheria_adventure_journal_v1';
const MAX_PAST_RUNS = 20;
const MAX_TIMELINE_ENTRIES = 60;

const EXPANDED_MONSTER_CATALOG_ENTRIES: MonsterCatalogEntry[] = EXPANDED_MONSTER_SPECS.map((spec) => {
  const mappedElements: MonsterElementType[] = spec.weaknessElements.map((el) =>
    el === 'light' ? 'holy' : el === 'dark' ? 'astral' : el
  );
  const mappedAttackTypes: MonsterAttackType[] = spec.effectiveAttackTypes.map((at) =>
    at === 'strike' ? 'impact' : at
  );
  const weakLabel = mappedElements
    .map((el) => MONSTER_ELEMENT_META[el]?.label || el)
    .join('・');
  const primaryType: MonsterAttackType = mappedAttackTypes[0] || 'slash';
  const secondaryType: MonsterAttackType = mappedAttackTypes[1] || 'impact';

  const partBreakTargets: MonsterPartBreakTarget[] =
    spec.bodyKind === 'bee'
      ? [
          {
            partName: '毒針・腹部針',
            condition: '連続攻撃で体幹を崩す',
            effectiveType: primaryType,
            effect: `毒針攻撃の威力を低下させ、${spec.craftingMaterialName}の獲得効率を上げる`,
          },
          {
            partName: '高速透羽',
            condition: '弱点属性または打撃で撃墜',
            effectiveType: secondaryType,
            effect: '飛行回避を一時停止させて追撃チャンスを作る',
          },
        ]
      : spec.bodyKind === 'bird'
      ? [
          {
            partName: '大翼・風切羽',
            condition: '急降下の隙に連撃を叩き込む',
            effectiveType: primaryType,
            effect: '滑空速度を落とし、地上戦へ引きずり下ろす',
          },
        ]
      : spec.bodyKind === 'tortoise' || spec.bodyKind === 'beetle' || spec.bodyKind === 'scorpion'
      ? [
          {
            partName: spec.bodyKind === 'scorpion' ? '毒尾・黒曜鋏' : '硬質甲殻',
            condition: '打撃・属性奥義で装甲を粉砕',
            effectiveType: primaryType,
            effect: '防御耐性を下げ、希少クラフト素材の入手チャンスを高める',
          },
        ]
      : [
          {
            partName: spec.bodyKind === 'serpent' ? '毒牙・魔導鱗' : spec.bodyKind === 'mantis' ? '双鎌腕' : '剛爪・角牙',
            condition: '突進後の硬直へ集中攻撃',
            effectiveType: primaryType,
            effect: `【${spec.signatureSkill}】の威力を弱体化させ、素材ドロップを促す`,
          },
        ];

  return {
    archetype: spec.archetype,
    name: spec.name,
    category: spec.category === 'labyrinth' ? 'dungeon' : 'field',
    rank: spec.threatLevel >= 4 ? '精鋭' : spec.threatLevel === 3 ? '強敵' : '一般',
    habitat: spec.habitat,
    baseHp: Math.round(140 + spec.threatLevel * 75 * spec.scale),
    weakness: weakLabel || '斬撃・魔法',
    weaknessElements: mappedElements,
    effectiveAttackTypes: mappedAttackTypes,
    partBreakTargets,
    summary: spec.description,
    tactics: `得意技【${spec.signatureSkill}】の予兆を見極めて回避し、弱点属性（${weakLabel}）で押し切ろう。`,
    drops: `${spec.dropName} / ${spec.craftingMaterialName}`,
  };
});

export const MONSTER_CATALOG: MonsterCatalogEntry[] = [
  ...(monstersData.catalog as MonsterCatalogEntry[]),
  ...EXPANDED_MONSTER_CATALOG_ENTRIES,
];

export const ITEM_CATALOG: ItemCatalogEntry[] = [
  // Materials (4)
  {
    id: 'herb_life',
    name: '生命の薬草',
    category: 'material',
    rarity: '★2 採取',
    source: 'フィールド採取',
    description: 'サンクチュアリ平原に自生する翠光の薬草。高純度エリクサーの主原料。',
  },
  {
    id: 'bronze_ore',
    name: '青銅の鉱脈',
    category: 'material',
    rarity: '★2 採取',
    source: 'フィールド採取',
    description: '良質な魔導青銅を含む鉱石。自由露店にて高値で売却できる。',
  },
  {
    id: 'starlight_crystal',
    name: '星辰の魔晶石',
    category: 'material',
    rarity: '★3 希少採取',
    source: 'フィールド採取 / 自由露店',
    description: '夜空の星光を封じ込めた結晶。星辰の覚醒秘薬の調合に用いる。',
  },
  {
    id: 'dragon_meat',
    name: 'ドラゴンの霜降り肉',
    category: 'material',
    rarity: '★3 希少素材',
    source: '自由露店 / 初期携行',
    description: '極上の旨味と魔力を宿す竜肉。力強壮ステーキの必須食材。',
  },

  // Monster Drops (7)
  {
    id: 'drop_goblin_horn',
    name: '闇ゴブリンの魔角',
    category: 'material',
    rarity: '★1 討伐素材',
    source: 'シャドウゴブリン (強襲型)',
    description: '闇の魔素を帯びたゴブリンの角。換金素材として取引される。',
  },
  {
    id: 'drop_astral_cloth',
    name: '星詠みの魔導布',
    category: 'material',
    rarity: '★2 討伐素材',
    source: 'アストラル・メイジ (遠隔型)',
    description: '星辰の魔術師が纏う光の織布。希少な魔導具の材料。',
  },
  {
    id: 'drop_golem_core',
    name: '古代ゴーレムの動力核',
    category: 'material',
    rarity: '★3 希少素材',
    source: 'アイアン・ゴーレム (重装突撃)',
    description: '古代機兵の胸部に内蔵された高出力魔導コア。',
  },
  {
    id: 'drop_labyrinth_crystal',
    name: '迷宮守護者の深淵結晶',
    category: 'material',
    rarity: '★3 希少戦利品',
    source: '地下迷宮の深淵守護者',
    description: '地下迷宮の守護者が宿す蒼黒い深淵の結晶片。',
  },
  {
    id: 'drop_infinite_sigil',
    name: '境界覇者の虚空印章',
    category: 'material',
    rarity: '★4 激レア戦利品',
    source: '無限迷宮の境界覇者',
    description: '無限階層ボス撃破の証として刻まれる虚空の印章。',
  },
  {
    id: 'drop_ignis_scale',
    name: '獄炎竜の紅蓮鱗',
    category: 'material',
    rarity: '★5 神話戦利品',
    source: '【ワールドボス】獄炎竜イグニス',
    description: '紅蓮の業火を弾く古龍イグニスの硬鱗。王立商会で超高価買取。',
  },
  {
    id: 'drop_bahamut_core',
    name: '星蝕竜の冥星核',
    category: 'material',
    rarity: '★5 極限戦利品',
    source: '【レイドボス】アビス・バハムート',
    description: '星蝕の魔神龍が遺す至高の冥星核。極限レイド討伐の最高峰ドロップ。',
  },

  // Crafted Dishes & Alchemy (3)
  {
    id: 'craft_dragon_steak',
    name: '竜肉の力強壮ステーキ',
    category: 'craft',
    rarity: '★3 料理',
    source: '料理工房 [J]',
    description: '香ばしく焼き上げた竜肉ステーキ。ATK+18・会心+6%＆HP全回復。',
  },
  {
    id: 'craft_high_elixir',
    name: '高純度エリクサー',
    category: 'craft',
    rarity: '★3 錬金',
    source: '錬金工房 [J]',
    description: '生命の薬草を極限まで濃縮した霊薬。HP/MP全回復＆聖再生バフ。',
  },
  {
    id: 'craft_starlight_draught',
    name: '星辰の覚醒秘薬',
    category: 'craft',
    rarity: '★4 秘薬',
    source: '錬金工房 [J]',
    description: '星辰の魔力を解放する最上位錬金薬。ATK+32・会心+12%の覚醒効果。',
  },

  // Caught Fish (5)
  {
    id: 'fish_golden_koi',
    name: 'サンクチュアリ黄金鯉',
    category: 'fish',
    rarity: '★3 レア',
    source: '星見の泉 [F]',
    description: '黄金色の鱗を持つ縁起の良い霊魚。1,200 G相当の価値と魔石を授ける。',
  },
  {
    id: 'fish_crystal_arowana',
    name: '深淵のクリスタルアロワナ',
    category: 'fish',
    rarity: '★4 エピック',
    source: '星見の泉 [F]',
    description: '体内に魔晶石を宿す神秘の古代魚。精錬魔石と永久ATK上昇をもたらす。',
  },
  {
    id: 'fish_moon_jelly',
    name: '幻影の月光クラゲ',
    category: 'fish',
    rarity: '★4 エピック',
    source: '星見の泉 [F]',
    description: '淡い蒼光を放つ幻想的な水棲生物。永久ATKと最大HPを強化する。',
  },
  {
    id: 'fish_starlight_oarfish',
    name: '星辰のリュウグウノツカイ',
    category: 'fish',
    rarity: '★5 レジェンド',
    source: '星見の泉 [F]',
    description: '泉の深層に棲む白銀の竜魚。莫大な報酬と永久ステータス上昇を授ける。',
  },
  {
    id: 'fish_ancient_coelacanth',
    name: '古代の覇王シーラカンス',
    category: 'fish',
    rarity: '★5 神話',
    source: '星見の泉 [F]',
    description: '神話時代から生き続ける星見の泉の主。釣り師最高の栄誉となる幻の魚。',
  },

  // Treasures & Stones (5)
  {
    id: 'refine_stone',
    name: '精錬魔石',
    category: 'treasure',
    rarity: '★3 強化素材',
    source: '討伐 / 釣り / ギルド / 露店',
    description: '古代の鍛冶炉で武具を精錬するために不可欠な魔力結晶。',
  },
  {
    id: 'r_mythic_scroll',
    name: '古代の確定精錬巻物',
    category: 'treasure',
    rarity: '★5 神話秘宝',
    source: '星辰の祈願ルーレット [G]',
    description: '武具の精錬段階を確実に+1引き上げる古代王朝の禁術巻物。',
  },
  {
    id: 'r_gold_jackpot',
    name: '王家の黄金財宝箱',
    category: 'treasure',
    rarity: '★4 黄金特賞',
    source: '星辰の祈願ルーレット [G]',
    description: '5,000 Gの金貨がぎっしりと詰まった王国秘蔵の宝箱。',
  },
  {
    id: 'r_stone_bundle',
    name: '星辰の精錬魔石束',
    category: 'treasure',
    rarity: '★4 一等賞',
    source: '星辰の祈願ルーレット [G]',
    description: '高純度の精錬魔石6個を束ねた鍛冶師垂涎の希少包。',
  },
  {
    id: 'r_dragon_elixir',
    name: '竜騎士の覚醒秘薬',
    category: 'treasure',
    rarity: '★5 英雄賞',
    source: '星辰の祈願ルーレット [G]',
    description: '基礎ATK+20と最大HP+100を永久に刻む伝説の竜血秘薬。',
  },
  {
    id: 'drop_frost_fang',
    name: '氷狼の蒼牙',
    category: 'material',
    rarity: '★2 討伐素材',
    source: 'フロストウルフ (白銀雪原)',
    description: '白銀の雪原に棲む氷狼の透き通った蒼い牙。',
  },
  {
    id: 'drop_magma_core',
    name: '溶岩のマグマ核',
    category: 'material',
    rarity: '★3 希少素材',
    source: 'マグマゴーレム (火山荒野)',
    description: '火山巨兵の体内で燃え続ける高熱の溶岩核。',
  },
  {
    id: 'drop_sakura_tail',
    name: '桜狐の霊尾',
    category: 'material',
    rarity: '★3 希少素材',
    source: '桜霊キツネ (桜霊林)',
    description: '桜吹雪の魔力を帯びた幻想的な霊狐の尾羽。',
  },
  {
    id: 'drop_crystal_scale',
    name: '氷晶竜の鱗片',
    category: 'material',
    rarity: '★3 希少戦利品',
    source: 'クリスタルワーム (第二迷宮/雪原)',
    description: '氷晶の第二迷宮に眠る幼竜の輝く結晶鱗。',
  },
  {
    id: 'drop_yeti_fur',
    name: '雪巨獣の剛毛',
    category: 'material',
    rarity: '★3 希少素材',
    source: 'アバランチ・イエティ (白銀雪原)',
    description: '極寒の吹雪をも弾く雪巨獣の純白の剛毛。',
  },
  {
    id: 'drop_armed_fragment',
    name: '魔物の鍛造武具片',
    category: 'material',
    rarity: '★3 討伐戦利品',
    source: '武器持ち魔物各種 (剣士/斧戦士/槍兵/魔導士/氷騎士)',
    description: '武器を携えた魔物たちから回収した重厚な武具の欠片。',
  },
  {
    id: 'drop_santa_bag',
    name: '聖夜のプレゼント袋',
    category: 'treasure',
    rarity: '★5 聖夜限定戦利品',
    source: '【クリスマスボス】聖夜の覇王サンタクロース',
    description: 'サンタクロースが落とした真っ赤な聖夜袋。王立商会で超高値で取引される。',
  },
  {
    id: 'drop_namahage_mask',
    name: 'なまはげの鬼面',
    category: 'treasure',
    rarity: '★5 新春限定戦利品',
    source: '【1月限定ボス】荒ぶる来訪神・大鬼なまはげ',
    description: '1月限定の来訪神なまはげが遺した迫力満点の赤鬼面。厄除けの縁起物として超高値で取引される。',
  },
  ...AUTHENTIC_CRAFTING_MATERIALS.map((mat) => ({
    id: mat.id,
    name: mat.name,
    category: 'material' as const,
    rarity: mat.rarity,
    source: mat.sourceHint,
    description: mat.description,
  })),
  ...EXPANDED_MONSTER_SPECS.map((spec) => ({
    id: spec.dropItemId,
    name: spec.dropName,
    category: 'material' as const,
    rarity: spec.dropRarity,
    source: `${spec.name} (${spec.habitat})`,
    description: spec.dropDescription,
  })),
];

const ITEM_NAME_TO_ID: Record<string, string> = {};
for (const item of ITEM_CATALOG) {
  ITEM_NAME_TO_ID[item.name] = item.id;
}
ITEM_NAME_TO_ID['精錬魔石パック'] = 'refine_stone';

export function formatJournalTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function resolveMonsterArchetypeFromName(name: string): MonsterArchetype {
  if (name.includes('なまはげ') || name.includes('来訪神')) return 'namahage_boss';
  if (name.includes('サンタクロース') || name.includes('クリスマスボス')) return 'santa_boss';
  if (name.includes('アビス・バハムート') || name.includes('レイドボス') || name.includes('星蝕の魔神龍')) {
    return 'raid_boss';
  }
  if (name.includes('無限迷宮') || name.includes('境界覇者') || /第\d+層/.test(name)) {
    return 'infinite_boss';
  }
  if (name.includes('地下迷宮') || name.includes('第二迷宮') || name.includes('迷宮守護') || /B\d+F/.test(name)) {
    return 'labyrinth_guardian';
  }
  if (name.includes('イグニス') || name.includes('ワールドボス')) return 'boss';
  if (name.includes('フロストウルフ')) return 'frost_wolf';
  if (name.includes('マグマゴーレム')) return 'magma_golem';
  if (name.includes('桜霊キツネ')) return 'sakura_kitsune';
  if (name.includes('クリスタルワーム')) return 'crystal_wyrm';
  if (name.includes('イエティ')) return 'snow_yeti';
  if (name.includes('骸骨剣士')) return 'skeleton_swordsman';
  if (name.includes('ゴブリン斧戦士')) return 'goblin_axeman';
  if (name.includes('オーク槍兵')) return 'orc_halberdier';
  if (name.includes('暗黒魔導士')) return 'dark_mage_staff';
  if (name.includes('氷騎士ランサー')) return 'frost_knight_lance';
  for (const spec of EXPANDED_MONSTER_SPECS) {
    if (spec.nameKeywords.some((kw) => name.includes(kw)) || name.includes(spec.name)) {
      return spec.archetype;
    }
  }
  if (name.includes('ゴーレム')) return 'golem';
  if (name.includes('メイジ')) return 'mage';
  return 'goblin';
}

export function resolveItemIdByName(name: string): string | null {
  return ITEM_NAME_TO_ID[name] ?? null;
}

function emptyMonsterRecord(): MonsterJournalRecord {
  return {
    encountered: false,
    firstSeenAt: null,
    encounterCount: 0,
    defeatedCount: 0,
    partsBrokenCount: 0,
  };
}

export function createInitialJournalState(nowIso?: string): AdventureJournalState {
  const timestamp = nowIso ?? formatJournalTimestamp();

  const monsters = {} as Record<MonsterArchetype, MonsterJournalRecord>;
  for (const entry of MONSTER_CATALOG) {
    monsters[entry.archetype] = emptyMonsterRecord();
  }

  const items: Record<string, ItemJournalRecord> = {};
  for (const item of ITEM_CATALOG) {
    items[item.id] = {
      discovered: false,
      firstObtainedAt: null,
      totalCollected: 0,
    };
  }

  // Seed starting adventurer satchel items so collection matches initial inventory
  const startingItems: Array<[string, number]> = [
    ['herb_life', 5],
    ['bronze_ore', 4],
    ['starlight_crystal', 2],
    ['dragon_meat', 3],
    ['refine_stone', 25],
  ];
  for (const [id, qty] of startingItems) {
    items[id] = {
      discovered: true,
      firstObtainedAt: timestamp,
      totalCollected: qty,
    };
  }

  return {
    version: 1,
    startedAt: timestamp,
    monsters,
    items,
    pastRuns: [],
    timeline: [
      {
        id: `evt_start_${Date.now()}`,
        timestamp,
        category: 'guild',
        summary: '冒険日誌を開設。サンクチュアリ平原での探索を開始した。',
      },
    ],
    lifetime: {
      totalKills: 0,
      totalBossesSlain: 0,
      totalPartBreaks: 0,
      totalGathers: 0,
      totalCrafts: 0,
      totalFishCaught: 0,
      totalEnhances: 0,
      enhanceSuccesses: 0,
      maxWeaponLv: 0,
      bestDps: 0,
      bestCombo: 0,
      totalGoldEarned: 0,
      totalDamageTaken: 0,
    },
  };
}

export function appendTimelineEvent(
  state: AdventureJournalState,
  category: JournalEventCategory,
  summary: string,
  timestamp: string = formatJournalTimestamp()
): AdventureJournalState {
  const entry: JournalTimelineEntry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    category,
    summary,
  };
  return {
    ...state,
    timeline: [entry, ...state.timeline].slice(0, MAX_TIMELINE_ENTRIES),
  };
}

export function recordMonsterEncounter(
  state: AdventureJournalState,
  archetype: MonsterArchetype,
  timestamp: string = formatJournalTimestamp()
): { state: AdventureJournalState; isFirstDiscovery: boolean; monsterName: string } {
  const current = state.monsters[archetype];
  const entry = MONSTER_CATALOG.find((m) => m.archetype === archetype)!;
  const isFirstDiscovery = !current.encountered;

  let next: AdventureJournalState = {
    ...state,
    monsters: {
      ...state.monsters,
      [archetype]: {
        ...current,
        encountered: true,
        firstSeenAt: current.firstSeenAt ?? timestamp,
        encounterCount: current.encounterCount + 1,
      },
    },
  };

  if (isFirstDiscovery) {
    next = appendTimelineEvent(
      next,
      'monster',
      `新モンスター【${entry.name}】と初遭遇！図鑑に登録された。`,
      timestamp
    );
  }

  return { state: next, isFirstDiscovery, monsterName: entry.name };
}

export function recordMonsterKill(
  state: AdventureJournalState,
  archetype: MonsterArchetype,
  goldEarned: number,
  stonesEarned: number,
  timestamp: string = formatJournalTimestamp()
): AdventureJournalState {
  const current = state.monsters[archetype] ?? emptyMonsterRecord();
  const entry = MONSTER_CATALOG.find((m) => m.archetype === archetype) || MONSTER_CATALOG[0];
  const isBoss =
    archetype === 'boss' ||
    archetype === 'raid_boss' ||
    archetype === 'infinite_boss' ||
    archetype === 'santa_boss' ||
    archetype === 'namahage_boss';

  let next: AdventureJournalState = {
    ...state,
    monsters: {
      ...state.monsters,
      [archetype]: {
        ...current,
        encountered: true,
        firstSeenAt: current.firstSeenAt ?? timestamp,
        encounterCount: Math.max(1, current.encounterCount),
        defeatedCount: current.defeatedCount + 1,
      },
    },
    lifetime: {
      ...state.lifetime,
      totalKills: state.lifetime.totalKills + 1,
      totalBossesSlain: state.lifetime.totalBossesSlain + (isBoss ? 1 : 0),
      totalGoldEarned: state.lifetime.totalGoldEarned + goldEarned,
    },
  };

  if (stonesEarned > 0) {
    next = recordItemCollection(next, 'refine_stone', stonesEarned, timestamp, false).state;
  }

  next = appendTimelineEvent(
    next,
    'combat',
    isBoss
      ? `ワールドボス【${entry.name}】を討伐！ (+${goldEarned.toLocaleString()} G / 魔石+${stonesEarned})`
      : `${entry.name} を討伐 (+${goldEarned.toLocaleString()} G)`,
    timestamp
  );

  return next;
}

export function recordBossPartBreak(
  state: AdventureJournalState,
  partName: string,
  goldEarned: number,
  stonesEarned: number,
  timestamp: string = formatJournalTimestamp()
): AdventureJournalState {
  const bossRec = state.monsters.boss;
  let next: AdventureJournalState = {
    ...state,
    monsters: {
      ...state.monsters,
      boss: {
        ...bossRec,
        encountered: true,
        firstSeenAt: bossRec.firstSeenAt ?? timestamp,
        encounterCount: Math.max(1, bossRec.encounterCount),
        partsBrokenCount: bossRec.partsBrokenCount + 1,
      },
    },
    lifetime: {
      ...state.lifetime,
      totalPartBreaks: state.lifetime.totalPartBreaks + 1,
      totalGoldEarned: state.lifetime.totalGoldEarned + goldEarned,
    },
  };

  if (stonesEarned > 0) {
    next = recordItemCollection(next, 'refine_stone', stonesEarned, timestamp, false).state;
  }

  return appendTimelineEvent(
    next,
    'combat',
    `部位破壊成功：【${partName}】`,
    timestamp
  );
}

export function recordItemCollection(
  state: AdventureJournalState,
  itemIdOrName: string,
  quantity: number = 1,
  timestamp: string = formatJournalTimestamp(),
  logIfNew: boolean = true
): { state: AdventureJournalState; isFirstDiscovery: boolean; itemName: string | null } {
  const id = state.items[itemIdOrName] ? itemIdOrName : resolveItemIdByName(itemIdOrName);
  if (!id || !state.items[id]) {
    return { state, isFirstDiscovery: false, itemName: null };
  }

  const current = state.items[id];
  const catalogEntry = ITEM_CATALOG.find((i) => i.id === id);
  const isFirstDiscovery = !current.discovered;
  const safeQty = Math.max(1, quantity);

  let next: AdventureJournalState = {
    ...state,
    items: {
      ...state.items,
      [id]: {
        discovered: true,
        firstObtainedAt: current.firstObtainedAt ?? timestamp,
        totalCollected: current.totalCollected + safeQty,
      },
    },
  };

  if (isFirstDiscovery && logIfNew && catalogEntry) {
    next = appendTimelineEvent(
      next,
      'item',
      `新アイテム【${catalogEntry.name}】を収集図鑑に登録！`,
      timestamp
    );
  }

  return { state: next, isFirstDiscovery, itemName: catalogEntry?.name ?? null };
}

export function recordPastRun(
  state: AdventureJournalState,
  record: Omit<BattleRecordEntry, 'id' | 'timestamp'>,
  timestamp: string = formatJournalTimestamp()
): AdventureJournalState {
  const entry: BattleRecordEntry = {
    ...record,
    id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
  };

  const outcomeLabel =
    record.outcome === 'victory'
      ? 'ワールドボス討伐勝利'
      : record.outcome === 'defeat'
      ? '戦闘不能（帰還）'
      : '遠征記録を保存';

  const next: AdventureJournalState = {
    ...state,
    pastRuns: [entry, ...state.pastRuns].slice(0, MAX_PAST_RUNS),
    lifetime: {
      ...state.lifetime,
      bestDps: Math.max(state.lifetime.bestDps, record.maxDps),
      bestCombo: Math.max(state.lifetime.bestCombo, record.maxCombo),
      maxWeaponLv: Math.max(state.lifetime.maxWeaponLv, record.weaponLv),
    },
  };

  return appendTimelineEvent(
    next,
    'combat',
    `戦績記録 [${outcomeLabel}] 討伐:${record.kills}体 / 最大DPS:${record.maxDps} / 獲得:${record.goldEarned.toLocaleString()} G`,
    timestamp
  );
}

export interface JournalCompletionSummary {
  monstersDiscovered: number;
  monstersTotal: number;
  itemsDiscovered: number;
  itemsTotal: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  overallPercent: number;
}

export function computeJournalCompletion(
  state: AdventureJournalState,
  achievementsUnlocked: number,
  achievementsTotal: number
): JournalCompletionSummary {
  const monstersTotal = MONSTER_CATALOG.length;
  const monstersDiscovered = MONSTER_CATALOG.filter(
    (m) => state.monsters[m.archetype]?.encountered
  ).length;

  const itemsTotal = ITEM_CATALOG.length;
  const itemsDiscovered = ITEM_CATALOG.filter((item) => state.items[item.id]?.discovered).length;

  const totalSlots = monstersTotal + itemsTotal + achievementsTotal;
  const filledSlots = monstersDiscovered + itemsDiscovered + achievementsUnlocked;
  const overallPercent =
    totalSlots > 0 ? Math.min(100, Math.round((filledSlots / totalSlots) * 100)) : 0;

  return {
    monstersDiscovered,
    monstersTotal,
    itemsDiscovered,
    itemsTotal,
    achievementsUnlocked,
    achievementsTotal,
    overallPercent,
  };
}

export function loadJournalFromStorage(): AdventureJournalState {
  const fallback = createInitialJournalState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AdventureJournalState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const mergedMonsters: Record<MonsterArchetype, MonsterJournalRecord> = {
      ...fallback.monsters,
    };
    for (const m of MONSTER_CATALOG) {
      const saved = parsed.monsters?.[m.archetype];
      if (saved) {
        mergedMonsters[m.archetype] = {
          ...fallback.monsters[m.archetype],
          ...saved,
        };
      }
    }

    const mergedItems: Record<string, ItemJournalRecord> = { ...fallback.items };
    for (const item of ITEM_CATALOG) {
      const saved = parsed.items?.[item.id];
      if (saved) {
        mergedItems[item.id] = {
          ...fallback.items[item.id],
          ...saved,
        };
      }
    }

    return {
      version: 1,
      startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : fallback.startedAt,
      monsters: mergedMonsters,
      items: mergedItems,
      pastRuns: Array.isArray(parsed.pastRuns)
        ? parsed.pastRuns.slice(0, MAX_PAST_RUNS)
        : fallback.pastRuns,
      timeline: Array.isArray(parsed.timeline)
        ? parsed.timeline.slice(0, MAX_TIMELINE_ENTRIES)
        : fallback.timeline,
      lifetime: {
        ...fallback.lifetime,
        ...(parsed.lifetime || {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveJournalToStorage(state: AdventureJournalState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}
