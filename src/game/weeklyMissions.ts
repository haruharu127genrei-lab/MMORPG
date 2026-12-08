import type { PlayerState } from './rules';
import { grantRoyalPassXp } from './royalPass';

export type WeeklyMissionGoalType =
  | 'slay_monsters'
  | 'slay_bosses'
  | 'slay_calamity_bosses'
  | 'enhance_gear'
  | 'play_casino'
  | 'gather_or_fish'
  | 'clear_dungeon_floor';

export interface WeeklyMissionDefinition {
  id: string;
  title: string;
  desc: string;
  icon: string;
  goalType: WeeklyMissionGoalType;
  target: number;
  rewardGold: number;
  rewardStones: number;
  rewardShards: number;
  rewardCasinoCoins: number;
  rewardRoyalPassXp: number;
}

export interface WeeklyMissionState {
  weekKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
}

export const WEEKLY_MISSIONS: WeeklyMissionDefinition[] = [
  {
    id: 'wm_slay_80',
    title: '週間の討伐ハンター',
    desc: 'モンスターを合計80体討伐する',
    icon: '⚔️',
    goalType: 'slay_monsters',
    target: 80,
    rewardGold: 12000,
    rewardStones: 35,
    rewardShards: 15,
    rewardCasinoCoins: 150,
    rewardRoyalPassXp: 250,
  },
  {
    id: 'wm_boss_10',
    title: '覇王討伐の誓い',
    desc: 'ボスモンスターを合計10体撃破する',
    icon: '🐉',
    goalType: 'slay_bosses',
    target: 10,
    rewardGold: 18000,
    rewardStones: 45,
    rewardShards: 30,
    rewardCasinoCoins: 250,
    rewardRoyalPassXp: 350,
  },
  {
    id: 'wm_calamity_3',
    title: '災厄ボス25種チャレンジャー',
    desc: '新規「災厄ボス」を3体撃破する',
    icon: '💀',
    goalType: 'slay_calamity_bosses',
    target: 3,
    rewardGold: 25000,
    rewardStones: 60,
    rewardShards: 40,
    rewardCasinoCoins: 400,
    rewardRoyalPassXp: 450,
  },
  {
    id: 'wm_enhance_15',
    title: '名匠の鍛錬週間',
    desc: '鍛冶屋で装備強化を15回実行する',
    icon: '⚒️',
    goalType: 'enhance_gear',
    target: 15,
    rewardGold: 10000,
    rewardStones: 40,
    rewardShards: 20,
    rewardCasinoCoins: 120,
    rewardRoyalPassXp: 200,
  },
  {
    id: 'wm_casino_5',
    title: '王宮カジノの常連客',
    desc: '王宮カジノのゲームを5回プレイする',
    icon: '🎰',
    goalType: 'play_casino',
    target: 5,
    rewardGold: 8000,
    rewardStones: 20,
    rewardShards: 12,
    rewardCasinoCoins: 300,
    rewardRoyalPassXp: 200,
  },
  {
    id: 'wm_life_12',
    title: 'エセリア自然採集家',
    desc: '採集または釣りを合計12回行う',
    icon: '🎣',
    goalType: 'gather_or_fish',
    target: 12,
    rewardGold: 10000,
    rewardStones: 25,
    rewardShards: 15,
    rewardCasinoCoins: 150,
    rewardRoyalPassXp: 200,
  },
  {
    id: 'wm_dungeon_5',
    title: '迷宮・無限塔の制覇者',
    desc: '迷宮または無限ボスラッシュを5階層クリアする',
    icon: '🏰',
    goalType: 'clear_dungeon_floor',
    target: 5,
    rewardGold: 20000,
    rewardStones: 55,
    rewardShards: 35,
    rewardCasinoCoins: 280,
    rewardRoyalPassXp: 400,
  },
];

export function getWeeklyMissionIsoWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (utc.getUTCDay() + 6) % 7;
  utc.setUTCDate(utc.getUTCDate() - dayNum + 3);
  const isoYear = utc.getUTCFullYear();
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4DayNum = (jan4.getUTCDay() + 6) % 7;
  const firstMondayMs = Date.UTC(isoYear, 0, 4 - jan4DayNum);
  const diffDays = Math.round((utc.getTime() - firstMondayMs) / 86400000);
  const weekNum = Math.floor(diffDays / 7) + 1;
  return `${isoYear}-W${String(weekNum).padStart(2, '0')}`;
}

export function ensureWeeklyMissionState(
  player: PlayerState,
  now: Date = new Date()
): WeeklyMissionState {
  const weekKey = getWeeklyMissionIsoWeekKey(now);
  const cur = player.weeklyMissions;
  if (!cur || cur.weekKey !== weekKey) {
    return {
      weekKey,
      progress: {},
      claimedIds: [],
    };
  }
  return {
    weekKey,
    progress: cur.progress || {},
    claimedIds: Array.isArray(cur.claimedIds) ? cur.claimedIds : [],
  };
}

export function incrementWeeklyMissionProgress(
  player: PlayerState,
  goalType: WeeklyMissionGoalType,
  amount: number = 1,
  now: Date = new Date()
): { updatedPlayer: PlayerState; newlyCompletedTitles: string[] } {
  const safeAmount = Math.max(1, Math.floor(amount));
  const state = ensureWeeklyMissionState(player, now);
  const nextProgress = { ...state.progress };
  const newlyCompletedTitles: string[] = [];

  for (const m of WEEKLY_MISSIONS) {
    if (m.goalType !== goalType) continue;
    const prevVal = nextProgress[m.id] || 0;
    const nextVal = Math.min(m.target, prevVal + safeAmount);
    nextProgress[m.id] = nextVal;
    if (prevVal < m.target && nextVal >= m.target) {
      newlyCompletedTitles.push(m.title);
    }
  }

  return {
    updatedPlayer: {
      ...player,
      weeklyMissions: {
        ...state,
        progress: nextProgress,
      },
    },
    newlyCompletedTitles,
  };
}

export function claimWeeklyMissionReward(
  player: PlayerState,
  missionId: string,
  now: Date = new Date()
): { ok: boolean; updatedPlayer: PlayerState; message: string } {
  const def = WEEKLY_MISSIONS.find((m) => m.id === missionId);
  if (!def) {
    return { ok: false, updatedPlayer: player, message: 'ミッションが見つかりません。' };
  }
  const state = ensureWeeklyMissionState(player, now);
  if (state.claimedIds.includes(missionId)) {
    return { ok: false, updatedPlayer: player, message: 'すでに報酬を受け取り済みです。' };
  }
  const curProg = state.progress[missionId] || 0;
  if (curProg < def.target) {
    return { ok: false, updatedPlayer: player, message: '達成条件を満たしていません。' };
  }

  const baseUpdated: PlayerState = {
    ...player,
    gold: player.gold + def.rewardGold,
    stones: player.stones + def.rewardStones,
    equipShards: (player.equipShards || 0) + def.rewardShards,
    casinoCoins: (player.casinoCoins || 0) + def.rewardCasinoCoins,
    weeklyMissions: {
      ...state,
      claimedIds: [...state.claimedIds, missionId],
    },
  };

  const rpRes = grantRoyalPassXp(baseUpdated, def.rewardRoyalPassXp);

  return {
    ok: true,
    updatedPlayer: rpRes.updatedPlayer,
    message: `ウィークリー報酬「${def.title}」受取！(+${def.rewardGold.toLocaleString()}G / 強化石+${def.rewardStones} / コイン+${def.rewardCasinoCoins} / ロイヤルパスXP+${def.rewardRoyalPassXp})`,
  };
}

export function getClaimableWeeklyMissionCount(
  player: PlayerState,
  now: Date = new Date()
): number {
  const state = ensureWeeklyMissionState(player, now);
  return WEEKLY_MISSIONS.filter(
    (m) => !state.claimedIds.includes(m.id) && (state.progress[m.id] || 0) >= m.target
  ).length;
}
