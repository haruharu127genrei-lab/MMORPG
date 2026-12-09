/**
 * Skill Book System — 50 Brand-New Skill Book Skills + Starter Skill Gating & Drop Rules
 *
 * Initial unlocked skills are strictly limited to the 4 starter skills:
 *   1. holy_slash (聖剣斬り)
 *   2. crusader_judgment (神聖裁き)
 *   3. absolute_zero (絶対零度)
 *   4. sacred_aegis (神聖領域)
 *
 * All other skills (the 8 existing extra skills + 50 new Skill Book skills)
 * MUST be obtained as Skill Books and learned before equipping or enhancing.
 *
 * Drop Rates:
 *   - Infinite Boss Rush: 0% (does NOT drop)
 *   - Raid Boss:          7% (0.07)
 *   - Other Bosses:       5% (0.05)
 *   - Normal Monsters:    1% (0.01)
 */

import skillsData from './data/skills.json';

export const STARTER_SKILL_IDS = [
  'holy_slash',
  'crusader_judgment',
  'absolute_zero',
  'sacred_aegis',
] as const;

export type StarterSkillId = (typeof STARTER_SKILL_IDS)[number];

export type SkillBookElement =
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'holy'
  | 'shadow'
  | 'wind'
  | 'earth'
  | 'arcane'
  | 'blade'
  | 'support';

export type SkillBookRarity = '★2 希少' | '★3 秘伝' | '★4 古代' | '★5 神話';

export interface SkillBookSkillDefinition {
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

export interface SkillBookDefinition {
  skillId: string;
  bookName: string;
  element: SkillBookElement;
  rarity: SkillBookRarity;
  isNewBook: boolean;
  skill: SkillBookSkillDefinition;
}

export const SKILL_BOOK_ELEMENT_META: Record<
  SkillBookElement,
  { label: string; icon: string; badgeClass: string }
> = {
  fire: { label: '炎熱', icon: '🔥', badgeClass: 'text-orange-300 border-orange-500/40 bg-orange-950/35' },
  ice: { label: '氷結', icon: '❄️', badgeClass: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/35' },
  lightning: { label: '雷電', icon: '⚡', badgeClass: 'text-yellow-300 border-yellow-500/40 bg-yellow-950/35' },
  holy: { label: '聖光', icon: '✨', badgeClass: 'text-amber-200 border-amber-400/40 bg-amber-950/35' },
  shadow: { label: '闇影', icon: '🌑', badgeClass: 'text-purple-300 border-purple-500/40 bg-purple-950/35' },
  wind: { label: '疾風', icon: '🌪️', badgeClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/35' },
  earth: { label: '大地', icon: '🪨', badgeClass: 'text-stone-300 border-stone-500/40 bg-stone-900/60' },
  arcane: { label: '星辰', icon: '🌌', badgeClass: 'text-indigo-300 border-indigo-500/40 bg-indigo-950/35' },
  blade: { label: '剣技', icon: '⚔️', badgeClass: 'text-rose-300 border-rose-500/40 bg-rose-950/35' },
  support: { label: '支援', icon: '🛡️', badgeClass: 'text-teal-300 border-teal-500/40 bg-teal-950/35' },
};

interface RawNewSkillBookSpec {
  id: string;
  name: string;
  fullName: string;
  roleClue: string;
  element: SkillBookElement;
  rarity: SkillBookRarity;
  defaultSlot: '1' | '2' | '3' | '4';
  mpCost: number;
  cooldownSec: number;
  baseDmg: number;
  staggerDmg: number;
  radius: number;
  colorHex: number;
  healAmount?: number;
}

/** 50 Brand-New Skill Book Varieties (5 across each of 10 disciplines) */
const NEW_SKILL_BOOK_SPECS: RawNewSkillBookSpec[] = [
  // === 1. 炎熱 (Fire) [5] ===
  {
    id: 'sb_01_crimson_arc',
    name: '紅蓮弧斬',
    fullName: 'クリムゾン・アーク',
    roleClue: '炎熱近接 · 高速燃焼斬撃',
    element: 'fire',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 18,
    cooldownSec: 1.0,
    baseDmg: 225,
    staggerDmg: 24,
    radius: 6.8,
    colorHex: 0xf97316,
  },
  {
    id: 'sb_02_flame_spiral',
    name: '業火螺旋',
    fullName: 'フレイム・スパイラル',
    roleClue: '炎熱渦巻 · 周囲掃討',
    element: 'fire',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 34,
    cooldownSec: 2.3,
    baseDmg: 365,
    staggerDmg: 42,
    radius: 9.2,
    colorHex: 0xea580c,
  },
  {
    id: 'sb_03_magma_eruption',
    name: '溶岩噴壊',
    fullName: 'マグマ・イラプション',
    roleClue: '炎熱地裂 · 体幹大破壊',
    element: 'fire',
    rarity: '★3 秘伝',
    defaultSlot: '3',
    mpCost: 48,
    cooldownSec: 3.4,
    baseDmg: 455,
    staggerDmg: 68,
    radius: 10.2,
    colorHex: 0xdc2626,
  },
  {
    id: 'sb_04_solar_flare',
    name: '紅陽閃爆',
    fullName: 'ソーラー・フレアバースト',
    roleClue: '極大灼熱 · 広域一掃',
    element: 'fire',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 58,
    cooldownSec: 4.1,
    baseDmg: 540,
    staggerDmg: 64,
    radius: 12.2,
    colorHex: 0xfb923c,
  },
  {
    id: 'sb_05_inferno_sovereign',
    name: '煉獄覇炎',
    fullName: 'インフェルノ・ソブリン',
    roleClue: '神話奥義 · 終末業火',
    element: 'fire',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 72,
    cooldownSec: 5.0,
    baseDmg: 650,
    staggerDmg: 82,
    radius: 13.0,
    colorHex: 0xef4444,
  },

  // === 2. 氷結 (Ice) [5] ===
  {
    id: 'sb_06_frost_needle',
    name: '氷針連撃',
    fullName: 'フロスト・ニードル',
    roleClue: '氷結速射 · 低燃費連打',
    element: 'ice',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 16,
    cooldownSec: 0.9,
    baseDmg: 210,
    staggerDmg: 22,
    radius: 7.4,
    colorHex: 0x38bdf8,
  },
  {
    id: 'sb_07_glacier_cleave',
    name: '氷河断層',
    fullName: 'グレイシャー・クリーヴ',
    roleClue: '氷結重斬 · 前方氷柱',
    element: 'ice',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 36,
    cooldownSec: 2.5,
    baseDmg: 385,
    staggerDmg: 52,
    radius: 8.8,
    colorHex: 0x0ea5e9,
  },
  {
    id: 'sb_08_diamond_dust',
    name: '白銀細氷',
    fullName: 'ダイヤモンド・ダスト',
    roleClue: '極広範囲氷結 · 多重斬撃',
    element: 'ice',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 54,
    cooldownSec: 3.8,
    baseDmg: 490,
    staggerDmg: 58,
    radius: 12.6,
    colorHex: 0x67e8f9,
  },
  {
    id: 'sb_09_permafrost_prison',
    name: '永久凍獄',
    fullName: 'パーマフロスト・プリズン',
    roleClue: '超体幹削り · 氷牢封殺',
    element: 'ice',
    rarity: '★4 古代',
    defaultSlot: '2',
    mpCost: 46,
    cooldownSec: 3.2,
    baseDmg: 420,
    staggerDmg: 78,
    radius: 9.8,
    colorHex: 0x06b6d4,
  },
  {
    id: 'sb_10_cocytus_requiem',
    name: '氷獄鎮魂',
    fullName: 'コキュートス・レクイエム',
    roleClue: '神話奥義 · 絶対凍結波',
    element: 'ice',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 70,
    cooldownSec: 4.9,
    baseDmg: 625,
    staggerDmg: 86,
    radius: 13.4,
    colorHex: 0x22d3ee,
  },

  // === 3. 雷電 (Lightning) [5] ===
  {
    id: 'sb_11_spark_dash',
    name: '迅雷閃衝',
    fullName: 'スパーク・ダッシュ',
    roleClue: '雷電突撃 · 超高速回転',
    element: 'lightning',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 17,
    cooldownSec: 0.85,
    baseDmg: 215,
    staggerDmg: 25,
    radius: 7.2,
    colorHex: 0xfde047,
  },
  {
    id: 'sb_12_volt_chain',
    name: '連鎖電撃',
    fullName: 'チェイン・ボルテージ',
    roleClue: '広域感電 · 集団殲滅',
    element: 'lightning',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 35,
    cooldownSec: 2.2,
    baseDmg: 355,
    staggerDmg: 44,
    radius: 10.6,
    colorHex: 0xfacc15,
  },
  {
    id: 'sb_13_plasma_spear',
    name: '蒼雷神槍',
    fullName: 'プラズマ・スピア',
    roleClue: '雷電貫通 · 部位破壊特化',
    element: 'lightning',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 42,
    cooldownSec: 2.8,
    baseDmg: 430,
    staggerDmg: 62,
    radius: 8.6,
    colorHex: 0x60a5fa,
  },
  {
    id: 'sb_14_tempest_raijin',
    name: '雷神降臨',
    fullName: 'テンペスト・ライジン',
    roleClue: '連続落雷 · 高火力範囲',
    element: 'lightning',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 56,
    cooldownSec: 3.9,
    baseDmg: 525,
    staggerDmg: 70,
    radius: 11.8,
    colorHex: 0xeab308,
  },
  {
    id: 'sb_15_indra_judgement',
    name: '天帝雷罰',
    fullName: 'インドラ・ジャッジメント',
    roleClue: '神話奥義 · 轟雷滅界',
    element: 'lightning',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 72,
    cooldownSec: 4.8,
    baseDmg: 645,
    staggerDmg: 85,
    radius: 12.8,
    colorHex: 0xfef08a,
  },

  // === 4. 聖光 (Holy) [5] ===
  {
    id: 'sb_16_radiant_thrust',
    name: '聖輝突刺',
    fullName: 'ラディアント・スラスト',
    roleClue: '聖光連撃 · 安定高回転',
    element: 'holy',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 18,
    cooldownSec: 0.95,
    baseDmg: 220,
    staggerDmg: 28,
    radius: 6.9,
    colorHex: 0xfde68a,
  },
  {
    id: 'sb_17_seraph_wing',
    name: '熾天使翼',
    fullName: 'セラフ・ウイングブレード',
    roleClue: '聖光範囲 · HP小回復付',
    element: 'holy',
    rarity: '★3 秘伝',
    defaultSlot: '4',
    mpCost: 38,
    cooldownSec: 3.0,
    baseDmg: 320,
    staggerDmg: 38,
    radius: 9.6,
    colorHex: 0xfbbf24,
    healAmount: 190,
  },
  {
    id: 'sb_18_sanctuary_pillar',
    name: '聖柱天罰',
    fullName: 'サンクチュアリ・ピラー',
    roleClue: '聖光柱 · 闇系特効火力',
    element: 'holy',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 44,
    cooldownSec: 2.9,
    baseDmg: 435,
    staggerDmg: 58,
    radius: 9.4,
    colorHex: 0xf59e0b,
  },
  {
    id: 'sb_19_valkyrie_halo',
    name: '戦乙女光輪',
    fullName: 'ヴァルキリー・ヘイロー',
    roleClue: '攻防一体 · 広域聖輪+回復',
    element: 'holy',
    rarity: '★4 古代',
    defaultSlot: '4',
    mpCost: 52,
    cooldownSec: 4.0,
    baseDmg: 440,
    staggerDmg: 56,
    radius: 11.2,
    colorHex: 0xfcd34d,
    healAmount: 290,
  },
  {
    id: 'sb_20_excalibur_ray',
    name: '誓約聖剣光',
    fullName: 'エクスカリバー・レイ',
    roleClue: '神話奥義 · 黄金聖光砲',
    element: 'holy',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 70,
    cooldownSec: 4.9,
    baseDmg: 635,
    staggerDmg: 84,
    radius: 12.6,
    colorHex: 0xfef3c7,
  },

  // === 5. 闇影 (Shadow) [5] ===
  {
    id: 'sb_21_shadow_step',
    name: '影縫連斬',
    fullName: 'シャドウ・ステッチ',
    roleClue: '闇影奇襲 · 超短CT連撃',
    element: 'shadow',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 16,
    cooldownSec: 0.8,
    baseDmg: 215,
    staggerDmg: 22,
    radius: 6.6,
    colorHex: 0x9333ea,
  },
  {
    id: 'sb_22_phantom_reap',
    name: '冥府鎌閃',
    fullName: 'ファントム・リーパー',
    roleClue: '闇影吸収 · 斬撃+生命吸収',
    element: 'shadow',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 36,
    cooldownSec: 2.6,
    baseDmg: 370,
    staggerDmg: 42,
    radius: 8.8,
    colorHex: 0x7e22ce,
    healAmount: 140,
  },
  {
    id: 'sb_23_nightmare_wave',
    name: '悪夢波動',
    fullName: 'ナイトメア・ウェーブ',
    roleClue: '広域侵蝕 · 体幹大削り',
    element: 'shadow',
    rarity: '★3 秘伝',
    defaultSlot: '3',
    mpCost: 48,
    cooldownSec: 3.3,
    baseDmg: 445,
    staggerDmg: 66,
    radius: 11.0,
    colorHex: 0x6b21a8,
  },
  {
    id: 'sb_24_eclipse_vortex',
    name: '月蝕黒渦',
    fullName: 'エクリプス・ヴォルテックス',
    roleClue: '重力闇渦 · 高威力殲滅',
    element: 'shadow',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 58,
    cooldownSec: 4.0,
    baseDmg: 545,
    staggerDmg: 74,
    radius: 11.6,
    colorHex: 0xa855f7,
  },
  {
    id: 'sb_25_abyss_oblivion',
    name: '深淵終焉',
    fullName: 'アビス・オブリビオン',
    roleClue: '神話奥義 · 虚無崩壊',
    element: 'shadow',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 74,
    cooldownSec: 5.1,
    baseDmg: 665,
    staggerDmg: 88,
    radius: 12.8,
    colorHex: 0x581c87,
  },

  // === 6. 疾風 (Wind) [5] ===
  {
    id: 'sb_26_gale_cutter',
    name: '蒼風双刃',
    fullName: 'ゲイル・カッター',
    roleClue: '疾風連射 · 広めリーチ',
    element: 'wind',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 15,
    cooldownSec: 0.85,
    baseDmg: 205,
    staggerDmg: 24,
    radius: 7.8,
    colorHex: 0x34d399,
  },
  {
    id: 'sb_27_cyclone_dance',
    name: '旋風乱舞',
    fullName: 'サイクロン・ダンス',
    roleClue: '全方位竜巻 · 雑魚一掃',
    element: 'wind',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 34,
    cooldownSec: 2.3,
    baseDmg: 350,
    staggerDmg: 45,
    radius: 10.4,
    colorHex: 0x10b981,
  },
  {
    id: 'sb_28_zephyr_lance',
    name: '翠風穿槍',
    fullName: 'ゼファー・ランス',
    roleClue: '高速貫通 · 高体幹削り',
    element: 'wind',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 40,
    cooldownSec: 2.6,
    baseDmg: 415,
    staggerDmg: 58,
    radius: 9.0,
    colorHex: 0x059669,
  },
  {
    id: 'sb_29_typhoon_eye',
    name: '暴風蒼眼',
    fullName: 'タイフーン・アイ',
    roleClue: '極大嵐域 · 制圧奥義',
    element: 'wind',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 54,
    cooldownSec: 3.7,
    baseDmg: 505,
    staggerDmg: 66,
    radius: 13.0,
    colorHex: 0x6ee7b7,
  },
  {
    id: 'sb_30_sylph_maelstrom',
    name: '風精大嵐',
    fullName: 'シルフ・メイルストロム',
    roleClue: '神話奥義 · 翠嵐+回復風',
    element: 'wind',
    rarity: '★5 神話',
    defaultSlot: '4',
    mpCost: 66,
    cooldownSec: 4.6,
    baseDmg: 560,
    staggerDmg: 72,
    radius: 13.2,
    colorHex: 0x2dd4bf,
    healAmount: 240,
  },

  // === 7. 大地 (Earth) [5] ===
  {
    id: 'sb_31_stone_smash',
    name: '岩砕重打',
    fullName: 'ストーン・スマッシュ',
    roleClue: '大地打撃 · 体幹特化低CT',
    element: 'earth',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 19,
    cooldownSec: 1.15,
    baseDmg: 235,
    staggerDmg: 36,
    radius: 6.8,
    colorHex: 0xa8a29e,
  },
  {
    id: 'sb_32_quake_stomp',
    name: '震脚地鳴',
    fullName: 'クエイク・ストンプ',
    roleClue: '衝撃地裂 · ボス体幹削り',
    element: 'earth',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 38,
    cooldownSec: 2.7,
    baseDmg: 390,
    staggerDmg: 68,
    radius: 9.6,
    colorHex: 0x78716c,
  },
  {
    id: 'sb_33_obsidian_spike',
    name: '黒曜岩槍',
    fullName: 'オブシディアン・スパイク',
    roleClue: '地中貫通 · 大ダメージ',
    element: 'earth',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 44,
    cooldownSec: 3.1,
    baseDmg: 450,
    staggerDmg: 64,
    radius: 9.2,
    colorHex: 0x57534e,
  },
  {
    id: 'sb_34_titan_crush',
    name: '巨人轟砕',
    fullName: 'タイタン・クラッシュ',
    roleClue: '超重衝撃 · 破壊力最上位',
    element: 'earth',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 58,
    cooldownSec: 4.2,
    baseDmg: 555,
    staggerDmg: 92,
    radius: 10.6,
    colorHex: 0xd6d3d1,
  },
  {
    id: 'sb_35_gaia_cataclysm',
    name: '星母地変',
    fullName: 'ガイア・カタクリズム',
    roleClue: '神話奥義 · 大陸崩壊震',
    element: 'earth',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 72,
    cooldownSec: 5.2,
    baseDmg: 640,
    staggerDmg: 105,
    radius: 12.8,
    colorHex: 0xca8a04,
  },

  // === 8. 星辰 (Arcane) [5] ===
  {
    id: 'sb_36_star_bolt',
    name: '星屑魔弾',
    fullName: 'スターダスト・ボルト',
    roleClue: '星辰連射 · 長射程安定',
    element: 'arcane',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 17,
    cooldownSec: 0.9,
    baseDmg: 215,
    staggerDmg: 24,
    radius: 8.2,
    colorHex: 0x818cf8,
  },
  {
    id: 'sb_37_gravity_well',
    name: '重力星井',
    fullName: 'グラビティ・ウェル',
    roleClue: '重力圧潰 · 高体幹削り',
    element: 'arcane',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 40,
    cooldownSec: 2.8,
    baseDmg: 405,
    staggerDmg: 65,
    radius: 10.5,
    colorHex: 0x6366f1,
  },
  {
    id: 'sb_38_chrono_rift',
    name: '時空裂断',
    fullName: 'クロノ・リフト',
    roleClue: '次元斬撃 · 高回転広域',
    element: 'arcane',
    rarity: '★4 古代',
    defaultSlot: '2',
    mpCost: 48,
    cooldownSec: 3.1,
    baseDmg: 475,
    staggerDmg: 60,
    radius: 11.2,
    colorHex: 0x4f46e5,
  },
  {
    id: 'sb_39_nebula_cascade',
    name: '星雲瀑布',
    fullName: 'ネビュラ・カスケード',
    roleClue: '星光絨毯 · 超広域掃討',
    element: 'arcane',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 60,
    cooldownSec: 4.1,
    baseDmg: 550,
    staggerDmg: 70,
    radius: 13.4,
    colorHex: 0xc084fc,
  },
  {
    id: 'sb_40_supernova_genesis',
    name: '超新星創世',
    fullName: 'スーパーノヴァ・ジェネシス',
    roleClue: '神話奥義 · 銀河極大爆発',
    element: 'arcane',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 76,
    cooldownSec: 5.3,
    baseDmg: 680,
    staggerDmg: 90,
    radius: 14.0,
    colorHex: 0xe879f9,
  },

  // === 9. 剣技 (Blade) [5] ===
  {
    id: 'sb_41_flash_iaido',
    name: '閃光居合',
    fullName: 'フラッシュ・イアイド',
    roleClue: '抜刀速斬 · 極短CT主力',
    element: 'blade',
    rarity: '★2 希少',
    defaultSlot: '1',
    mpCost: 16,
    cooldownSec: 0.75,
    baseDmg: 220,
    staggerDmg: 26,
    radius: 6.8,
    colorHex: 0xf43f5e,
  },
  {
    id: 'sb_42_crescent_fang',
    name: '三日月牙斬',
    fullName: 'クレセント・ファング',
    roleClue: '月弧剣圧 · 中距離斬撃',
    element: 'blade',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 32,
    cooldownSec: 2.0,
    baseDmg: 375,
    staggerDmg: 46,
    radius: 8.8,
    colorHex: 0xe11d48,
  },
  {
    id: 'sb_43_cross_execution',
    name: '十字断罪',
    fullName: 'クロス・エグゼキューション',
    roleClue: '二連重斬 · ボス特化火力',
    element: 'blade',
    rarity: '★3 秘伝',
    defaultSlot: '2',
    mpCost: 42,
    cooldownSec: 2.7,
    baseDmg: 455,
    staggerDmg: 62,
    radius: 8.4,
    colorHex: 0xfb7185,
  },
  {
    id: 'sb_44_blade_tempest',
    name: '千刃剣嵐',
    fullName: 'サウザンド・ブレード嵐',
    roleClue: '無数剣閃 · 全方位連撃',
    element: 'blade',
    rarity: '★4 古代',
    defaultSlot: '3',
    mpCost: 56,
    cooldownSec: 3.8,
    baseDmg: 540,
    staggerDmg: 72,
    radius: 11.4,
    colorHex: 0xbe123c,
  },
  {
    id: 'sb_45_heavenly_omnislash',
    name: '天翔極連斬',
    fullName: 'ヘブンリー・オムニスラッシュ',
    roleClue: '神話剣技 · 究極必殺連撃',
    element: 'blade',
    rarity: '★5 神話',
    defaultSlot: '3',
    mpCost: 72,
    cooldownSec: 4.8,
    baseDmg: 670,
    staggerDmg: 88,
    radius: 11.8,
    colorHex: 0xfda4af,
  },

  // === 10. 支援・聖護 (Support) [5] ===
  {
    id: 'sb_46_healing_breeze',
    name: '癒しの薫風',
    fullName: 'ヒーリング・ブリーズ',
    roleClue: '低CT回復 · HP回復+微衝撃',
    element: 'support',
    rarity: '★2 希少',
    defaultSlot: '4',
    mpCost: 28,
    cooldownSec: 3.2,
    baseDmg: 150,
    staggerDmg: 18,
    radius: 7.5,
    colorHex: 0x2dd4bf,
    healAmount: 240,
  },
  {
    id: 'sb_47_knight_vow',
    name: '騎士の誓護',
    fullName: 'ナイト・ヴァウ',
    roleClue: '反撃聖壁 · HP回復 & 体幹打',
    element: 'support',
    rarity: '★3 秘伝',
    defaultSlot: '4',
    mpCost: 38,
    cooldownSec: 3.8,
    baseDmg: 270,
    staggerDmg: 48,
    radius: 8.6,
    colorHex: 0x14b8a6,
    healAmount: 310,
  },
  {
    id: 'sb_48_elven_blessing',
    name: '精霊樹祝福',
    fullName: 'エルヴン・ブレッシング',
    roleClue: '大回復陣 · 広域浄化波',
    element: 'support',
    rarity: '★4 古代',
    defaultSlot: '4',
    mpCost: 48,
    cooldownSec: 4.5,
    baseDmg: 310,
    staggerDmg: 42,
    radius: 10.4,
    colorHex: 0x34d399,
    healAmount: 430,
  },
  {
    id: 'sb_49_celestial_ward',
    name: '天界結界陣',
    fullName: 'セレスティアル・ワード',
    roleClue: '強回復 & 広域聖衝撃波',
    element: 'support',
    rarity: '★4 古代',
    defaultSlot: '4',
    mpCost: 55,
    cooldownSec: 4.8,
    baseDmg: 400,
    staggerDmg: 60,
    radius: 11.4,
    colorHex: 0x38bdf8,
    healAmount: 480,
  },
  {
    id: 'sb_50_miracle_resurrection',
    name: '奇跡の聖環',
    fullName: 'ミラクル・サンクチュアリ',
    roleClue: '神話支援 · 超回復 & 聖爆発',
    element: 'support',
    rarity: '★5 神話',
    defaultSlot: '4',
    mpCost: 68,
    cooldownSec: 5.5,
    baseDmg: 490,
    staggerDmg: 75,
    radius: 12.2,
    colorHex: 0x5eead4,
    healAmount: 650,
  },
];

export const NEW_SKILL_BOOK_SKILLS: SkillBookSkillDefinition[] = NEW_SKILL_BOOK_SPECS.map((s) => ({
  key: s.defaultSlot,
  id: s.id,
  name: s.name,
  fullName: s.fullName,
  roleClue: s.roleClue,
  mpCost: s.mpCost,
  cooldownSec: s.cooldownSec,
  baseDmg: s.baseDmg,
  staggerDmg: s.staggerDmg,
  radius: s.radius,
  colorHex: s.colorHex,
  ...(s.healAmount ? { healAmount: s.healAmount } : {}),
}));

const EXTRA_SKILL_ELEMENT_MAP: Record<string, { element: SkillBookElement; rarity: SkillBookRarity }> = {
  meteor_impact: { element: 'fire', rarity: '★4 古代' },
  thunder_lance: { element: 'lightning', rarity: '★3 秘伝' },
  phoenix_heal: { element: 'support', rarity: '★4 古代' },
  void_breaker: { element: 'shadow', rarity: '★4 古代' },
  emerald_tempest: { element: 'wind', rarity: '★3 秘伝' },
  dragon_fang_burst: { element: 'blade', rarity: '★4 古代' },
  astral_nova: { element: 'arcane', rarity: '★5 神話' },
  aegis_bastion: { element: 'holy', rarity: '★3 秘伝' },
};

const EXTRA_SKILL_BOOKS: SkillBookDefinition[] = (skillsData.extraSkills || []).map((s) => {
  const meta = EXTRA_SKILL_ELEMENT_MAP[s.id] || { element: 'arcane' as const, rarity: '★3 秘伝' as const };
  const skill: SkillBookSkillDefinition = {
    key: s.key as '1' | '2' | '3' | '4',
    id: s.id,
    name: s.name,
    fullName: s.fullName,
    roleClue: s.roleClue,
    mpCost: s.mpCost,
    cooldownSec: s.cooldownSec,
    baseDmg: s.baseDmg,
    staggerDmg: s.staggerDmg,
    radius: s.radius,
    colorHex: Number(s.colorHex),
    ...(typeof (s as { healAmount?: number }).healAmount === 'number'
      ? { healAmount: (s as { healAmount?: number }).healAmount }
      : {}),
  };
  return {
    skillId: s.id,
    bookName: `スキルブック【${s.name}】`,
    element: meta.element,
    rarity: meta.rarity,
    isNewBook: false,
    skill,
  };
});

export const NEW_SKILL_BOOKS: SkillBookDefinition[] = NEW_SKILL_BOOK_SPECS.map((spec, idx) => ({
  skillId: spec.id,
  bookName: `スキルブック【${spec.name}】`,
  element: spec.element,
  rarity: spec.rarity,
  isNewBook: true,
  skill: NEW_SKILL_BOOK_SKILLS[idx],
}));

/** Complete catalog of all learnable Skill Books (8 classic extra skills + 50 new Skill Books = 58) */
export const SKILL_BOOK_CATALOG: SkillBookDefinition[] = [...EXTRA_SKILL_BOOKS, ...NEW_SKILL_BOOKS];

export const SKILL_BOOK_BY_ID: Record<string, SkillBookDefinition> = Object.fromEntries(
  SKILL_BOOK_CATALOG.map((b) => [b.skillId, b])
);

export const SKILL_BOOK_DROP_RATES = {
  normal: 0.01,       // 1%
  boss: 0.05,         // 5%
  raidBoss: 0.07,     // 7%
  infiniteBoss: 0.0,  // 0% (never drops in Infinite Boss Rush)
} as const;

export function getSkillBookDropChance(params: {
  isBoss?: boolean;
  isRaidBoss?: boolean;
  isInfiniteBoss?: boolean;
}): number {
  if (params.isInfiniteBoss) return SKILL_BOOK_DROP_RATES.infiniteBoss;
  if (params.isRaidBoss) return SKILL_BOOK_DROP_RATES.raidBoss;
  if (params.isBoss) return SKILL_BOOK_DROP_RATES.boss;
  return SKILL_BOOK_DROP_RATES.normal;
}

export function rollSkillBookDrop(
  params: {
    isBoss?: boolean;
    isRaidBoss?: boolean;
    isInfiniteBoss?: boolean;
  },
  dropRoll0to1: number = Math.random(),
  pickRoll0to1: number = Math.random()
): SkillBookDefinition | null {
  const chance = getSkillBookDropChance(params);
  if (chance <= 0) return null;
  const safeDrop = Number.isFinite(dropRoll0to1) ? Math.max(0, Math.min(0.999999, dropRoll0to1)) : 0.99;
  if (safeDrop >= chance) return null;

  const safePick = Number.isFinite(pickRoll0to1) ? Math.max(0, Math.min(0.999999, pickRoll0to1)) : 0;
  const idx = Math.floor(safePick * SKILL_BOOK_CATALOG.length);
  return SKILL_BOOK_CATALOG[idx] || SKILL_BOOK_CATALOG[0];
}

export function getUnlockedSkillIds(player: { unlockedSkillIds?: string[] }): string[] {
  const set = new Set<string>(STARTER_SKILL_IDS);
  if (Array.isArray(player.unlockedSkillIds)) {
    for (const id of player.unlockedSkillIds) {
      if (typeof id === 'string' && id.trim().length > 0) {
        set.add(id.trim());
      }
    }
  }
  return Array.from(set);
}

export function isSkillUnlocked(
  player: { unlockedSkillIds?: string[] },
  skillId: string
): boolean {
  if (skillId === 'normal_strike') return true;
  if ((STARTER_SKILL_IDS as readonly string[]).includes(skillId)) return true;
  return Array.isArray(player.unlockedSkillIds) && player.unlockedSkillIds.includes(skillId);
}
