import type { PlayerState } from './rules.ts';

export interface GameStats {
  kills: number;
  bossesSlain: number;
  gathers: number;
  maxDps: number;
  maxCombo: number;
  goldEarned: number;
  fishCaught?: number;
  questsCompleted?: number;
}

export interface Achievement {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  category: 'combat' | 'blacksmith' | 'gather' | 'economy';
  rewardText: string;
  iconType: 'sword' | 'hammer' | 'crown' | 'dragon' | 'leaf' | 'coin' | 'combo';
  check: (stats: GameStats, player: PlayerState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_blood',
    title: '初陣の栄光',
    subtitle: 'FIRST VICTORY',
    desc: 'モンスターを初めて討伐した',
    category: 'combat',
    rewardText: '称号解放 · 報酬 +500 G',
    iconType: 'sword',
    check: (stats) => stats.kills >= 1,
  },
  {
    id: 'slayer_10',
    title: '新進気鋭の狩人',
    subtitle: 'ADEPT HUNTER',
    desc: 'モンスターを累計10体討伐した',
    category: 'combat',
    rewardText: '報酬 +1,500 G · 精錬魔石 +2',
    iconType: 'sword',
    check: (stats) => stats.kills >= 10,
  },
  {
    id: 'slayer_100',
    title: '百戦錬磨の討伐者',
    subtitle: 'VETERAN SLAYER',
    desc: 'モンスターを累計100体討伐した',
    category: 'combat',
    rewardText: '限定称号≪百戦錬磨≫ · 報酬 +10,000 G · 精錬魔石 +10',
    iconType: 'crown',
    check: (stats) => stats.kills >= 100,
  },
  {
    id: 'enhance_5',
    title: '名工の輝き',
    subtitle: 'MASTER FORGE',
    desc: '武具を+5以上（蒼光オーラ）まで精錬した',
    category: 'blacksmith',
    rewardText: '称号≪伝説の鍛冶師≫ · 報酬 +3,000 G',
    iconType: 'hammer',
    check: (_, player) => player.weaponLv >= 5,
  },
  {
    id: 'enhance_10',
    title: '神話の鍛冶王',
    subtitle: 'MYTHIC BLACKSMITH',
    desc: '武具を最高段階+10（黄金神話オーラ）まで精錬成功した',
    category: 'blacksmith',
    rewardText: '神話称号≪神話の鍛冶王≫ · 報酬 +20,000 G · 攻撃力 +50',
    iconType: 'hammer',
    check: (_, player) => player.weaponLv >= 10,
  },
  {
    id: 'boss_slayer',
    title: '竜殺しの英雄',
    subtitle: 'DRAGON SLAYER',
    desc: 'ワールドボス『獄炎竜イグニス』を討伐した',
    category: 'combat',
    rewardText: '栄誉称号≪竜殺しの英雄≫ · 報酬 +15,000 G · 精錬魔石 +5',
    iconType: 'dragon',
    check: (stats) => stats.bossesSlain >= 1,
  },
  {
    id: 'gather_master',
    title: '大自然の探求者',
    subtitle: 'MASTER HARVESTER',
    desc: '薬草や鉱脈などの素材採取を累計10回達成した',
    category: 'gather',
    rewardText: '生活称号≪大自然の友≫ · 報酬 +2,000 G',
    iconType: 'leaf',
    check: (stats) => stats.gathers >= 10,
  },
  {
    id: 'tycoon',
    title: '巨万の富',
    subtitle: 'WEALTH TYCOON',
    desc: '所持金が30,000 Gを突破した',
    category: 'economy',
    rewardText: '称号≪大富豪≫ · 取引ボーナス解放',
    iconType: 'coin',
    check: (_, player) => player.gold >= 30000,
  },
  {
    id: 'combo_master',
    title: '連撃の覇王',
    subtitle: 'COMBO MASTER',
    desc: 'スキル連続コンボ数10連撃を達成した',
    category: 'combat',
    rewardText: '報酬 +2,500 G · 会心率 +3%',
    iconType: 'combo',
    check: (stats) => stats.maxCombo >= 10,
  },
  {
    id: 'sky_cavalier',
    title: '蒼穹の竜騎士',
    subtitle: 'SKY CAVALIER',
    desc: '騎乗マウントまたは聖霊ペットを召喚してフィールドへ出撃した',
    category: 'combat',
    rewardText: '称号≪蒼穹の竜騎士≫ · 移動速度 & 攻撃力強化',
    iconType: 'dragon',
    check: (_, player) => Boolean(player.activeMount || player.activePet),
  },
  {
    id: 'master_angler',
    title: '伝説の太公望',
    subtitle: 'MASTER ANGLER',
    desc: '星見の泉で幻の霊魚を釣り上げた',
    category: 'gather',
    rewardText: '称号≪伝説の太公望≫ · 報酬 +3,000 G',
    iconType: 'leaf',
    check: (stats) => (stats.fishCaught || 0) >= 1,
  },
  {
    id: 'guild_champion',
    title: 'ギルドの英雄',
    subtitle: 'GUILD CHAMPION',
    desc: '冒険者ギルドの討伐・調達依頼を達成して報酬を受領した',
    category: 'economy',
    rewardText: 'ギルド勲章授与 · ギルドランク昇格',
    iconType: 'crown',
    check: (stats) => (stats.questsCompleted || 0) >= 1,
  },
];

/**
 * Checks all achievements against current stats and player state.
 * Returns only achievements that are newly unlocked (not in unlockedIds).
 */
export function checkNewAchievements(
  stats: GameStats,
  player: PlayerState,
  unlockedIds: ReadonlySet<string>
): Achievement[] {
  const newlyUnlocked: Achievement[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlockedIds.has(ach.id) && ach.check(stats, player)) {
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}
