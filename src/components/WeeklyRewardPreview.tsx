import React, { useEffect, useState } from 'react';
import {
  INFINITE_WEEKLY_REWARD_TIERS,
  InfiniteWeeklyRewardTier,
  PlayerState,
  TITLES,
  WeeklyBossRushTierRank,
  isTitleUnlocked,
} from '../game/rules';
import { soundFX } from '../game/sound';

export interface WeeklyRewardClaimRevealPayload {
  weekKey: string;
  rank: number;
  tier: InfiniteWeeklyRewardTier;
  crystalsGained: number;
  stonesGained: number;
  goldGained: number;
  titleUnlocked: string;
  isNewTitle: boolean;
  isUpgradeClaim: boolean;
}

interface TierVisualTheme {
  accentText: string;
  accentBorder: string;
  glowRgba: string;
  rayPrimary: string;
  raySecondary: string;
  bgSurface: string;
  crestBg: string;
  rankTitle: string;
}

function getTierTheme(maxRank: WeeklyBossRushTierRank): TierVisualTheme {
  if (maxRank === 1) {
    return {
      accentText: 'text-amber-300',
      accentBorder: 'border-amber-400/80',
      glowRgba: 'rgba(251, 191, 36, 0.45)',
      rayPrimary: 'rgba(251, 191, 36, 0.34)',
      raySecondary: 'rgba(56, 189, 248, 0.28)',
      bgSurface: 'from-amber-950/75 via-slate-950 to-indigo-950/80',
      crestBg: 'from-amber-400/25 via-yellow-500/10 to-indigo-500/25',
      rankTitle: 'SOVEREIGN · 第1位',
    };
  }
  if (maxRank === 3) {
    return {
      accentText: 'text-sky-300',
      accentBorder: 'border-sky-400/75',
      glowRgba: 'rgba(56, 189, 248, 0.42)',
      rayPrimary: 'rgba(56, 189, 248, 0.32)',
      raySecondary: 'rgba(167, 139, 250, 0.26)',
      bgSurface: 'from-sky-950/75 via-slate-950 to-indigo-950/80',
      crestBg: 'from-sky-400/25 via-cyan-500/10 to-violet-500/25',
      rankTitle: 'CHAMPION · 2〜3位',
    };
  }
  return {
    accentText: 'text-cyan-300',
    accentBorder: 'border-cyan-400/70',
    glowRgba: 'rgba(34, 211, 238, 0.38)',
    rayPrimary: 'rgba(34, 211, 238, 0.28)',
    raySecondary: 'rgba(245, 158, 11, 0.22)',
    bgSurface: 'from-slate-900 via-slate-950 to-cyan-950/75',
    crestBg: 'from-cyan-400/20 via-teal-500/10 to-amber-500/20',
    rankTitle: 'VANGUARD · 4〜10位',
  };
}

/**
 * Bespoke faceted SVG icon for『星辰の魔晶石』(Astral Starlight Crystal)
 */
export const StarlightCrystalIcon: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  tierRank?: WeeklyBossRushTierRank;
}> = ({ size = 'md', tierRank = 1 }) => {
  const dim =
    size === 'lg' ? 'w-24 h-24 sm:w-28 sm:h-28' : size === 'sm' ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20';
  const uid = `starlight_${size}_${tierRank}`;
  const coreStop = tierRank === 1 ? '#fef08a' : tierRank === 3 ? '#e0f2fe' : '#cffafe';
  const midStop = tierRank === 1 ? '#38bdf8' : tierRank === 3 ? '#60a5fa' : '#22d3ee';
  const deepStop = tierRank === 1 ? '#6366f1' : tierRank === 3 ? '#4f46e5' : '#0e7490';

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${dim} drop-shadow-[0_0_16px_rgba(56,189,248,0.8)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}_body`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor={coreStop} />
          <stop offset="45%" stopColor={midStop} />
          <stop offset="100%" stopColor={deepStop} />
        </linearGradient>
        <linearGradient id={`${uid}_facetL`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="100%" stopColor={midStop} stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={`${uid}_facetR`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={deepStop} stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`${uid}_halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="45%" stopColor={midStop} stopOpacity="0.35" />
          <stop offset="100%" stopColor={deepStop} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer astral halo & orbital ring */}
      <circle cx="48" cy="48" r="42" fill={`url(#${uid}_halo)`} />
      <ellipse
        cx="48"
        cy="50"
        rx="36"
        ry="12"
        fill="none"
        stroke={coreStop}
        strokeWidth="1.5"
        strokeOpacity="0.65"
        transform="rotate(-18 48 50)"
      />
      <ellipse
        cx="48"
        cy="50"
        rx="32"
        ry="10"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="1"
        strokeDasharray="4 4"
        strokeOpacity="0.55"
        transform="rotate(22 48 50)"
      />

      {/* Side auxiliary shards */}
      <polygon
        points="22,60 30,36 36,64 27,72"
        fill={`url(#${uid}_body)`}
        stroke="#bae6fd"
        strokeWidth="1"
        opacity="0.85"
      />
      <polygon
        points="74,58 66,34 60,64 69,71"
        fill={`url(#${uid}_body)`}
        stroke="#bae6fd"
        strokeWidth="1"
        opacity="0.85"
      />

      {/* Main hexagonal astral crystal */}
      <polygon
        points="48,10 68,36 62,74 48,86 34,74 28,36"
        fill={`url(#${uid}_body)`}
        stroke="#f0f9ff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Left luminous facet */}
      <polygon points="48,10 48,48 28,36" fill={`url(#${uid}_facetL)`} />
      <polygon points="28,36 48,48 34,74" fill="#e0f2fe" fillOpacity="0.28" />
      {/* Right deep facet */}
      <polygon points="48,10 68,36 48,48" fill="#38bdf8" fillOpacity="0.22" />
      <polygon points="68,36 62,74 48,48" fill={`url(#${uid}_facetR)`} />
      <polygon points="48,48 62,74 48,86 34,74" fill="#312e81" fillOpacity="0.45" />

      {/* Inner star core */}
      <path
        d="M48 30 L51.5 43.5 L64 47 L51.5 50.5 L48 64 L44.5 50.5 L32 47 L44.5 43.5 Z"
        fill="#ffffff"
        fillOpacity="0.95"
      />

      {/* Floating four-point stars */}
      <path d="M18 24 L19.5 28.5 L24 30 L19.5 31.5 L18 36 L16.5 31.5 L12 30 L16.5 28.5 Z" fill={coreStop} />
      <path d="M78 20 L79.2 23.8 L83 25 L79.2 26.2 L78 30 L76.8 26.2 L73 25 L76.8 23.8 Z" fill="#ffffff" />
      <circle cx="76" cy="72" r="2.2" fill={coreStop} />
      <circle cx="19" cy="72" r="1.8" fill="#7dd3fc" />
    </svg>
  );
};

/**
 * Bespoke Exclusive Title Emblem Crest SVG per Weekly Tier
 */
export const ExclusiveTitleEmblemIcon: React.FC<{
  tierRank: WeeklyBossRushTierRank;
  size?: 'sm' | 'md' | 'lg';
}> = ({ tierRank, size = 'md' }) => {
  const dim =
    size === 'lg' ? 'w-24 h-24 sm:w-28 sm:h-28' : size === 'sm' ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20';
  const uid = `crest_${tierRank}_${size}`;

  if (tierRank === 1) {
    // Rank 1: Sovereign Astral Crown & Crossed Blades
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${dim} drop-shadow-[0_0_18px_rgba(251,191,36,0.85)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="45%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={`${uid}_shield`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        {/* Starburst backplate */}
        <circle cx="48" cy="48" r="41" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeOpacity="0.65" />
        <circle
          cx="48"
          cy="48"
          r="35"
          fill="none"
          stroke="#fde68a"
          strokeWidth="1"
          strokeDasharray="3 3"
          strokeOpacity="0.55"
        />
        {/* Crossed Astral Blades */}
        <path d="M18 76 L72 22 L78 16 L74 28 L24 78 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
        <path d="M78 76 L24 22 L18 16 L22 28 L72 78 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
        {/* Royal Crest Shield */}
        <path
          d="M48 16 L72 26 L68 58 L48 80 L28 58 L24 26 Z"
          fill={`url(#${uid}_shield)`}
          stroke={`url(#${uid}_gold)`}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Golden Sovereign Crown */}
        <path
          d="M30 52 L34 33 L42 42 L48 26 L54 42 L62 33 L66 52 Z"
          fill={`url(#${uid}_gold)`}
          stroke="#fefce8"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <rect x="31" y="53" width="34" height="5" rx="2" fill={`url(#${uid}_gold)`} />
        {/* Starlight Jewel inside crown */}
        <polygon points="48,37 52,44 48,50 44,44" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
        {/* Bottom crest star */}
        <path d="M48 61 L50 66 L55 68 L50 70 L48 75 L46 70 L41 68 L46 66 Z" fill="#fef08a" />
      </svg>
    );
  }

  if (tierRank === 3) {
    // Rank 2-3: Winged Abyssal Valor Crest
    return (
      <svg
        viewBox="0 0 96 96"
        className={`${dim} drop-shadow-[0_0_16px_rgba(56,189,248,0.8)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}_silver`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="50%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="40" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.6" />
        {/* Twin Crystal Wings */}
        <path
          d="M12 32 C18 46 22 56 32 62 L32 42 C24 38 18 35 12 32 Z"
          fill={`url(#${uid}_silver)`}
          opacity="0.9"
        />
        <path
          d="M84 32 C78 46 74 56 64 62 L64 42 C72 38 78 35 84 32 Z"
          fill={`url(#${uid}_silver)`}
          opacity="0.9"
        />
        {/* Valor Shield */}
        <path
          d="M48 16 L69 27 L65 59 L48 79 L31 59 L27 27 Z"
          fill="#0f172a"
          stroke={`url(#${uid}_silver)`}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Central Spear & Diamond */}
        <polygon points="48,25 58,47 48,69 38,47" fill="#38bdf8" fillOpacity="0.3" stroke="#bae6fd" strokeWidth="1.4" />
        <path d="M48 31 L51.5 43.5 L62 47 L51.5 50.5 L48 63 L44.5 50.5 L34 47 L44.5 43.5 Z" fill="#ffffff" />
      </svg>
    );
  }

  // Rank 4-10: Vanguard Compass Star Medallion
  return (
    <svg
      viewBox="0 0 96 96"
      className={`${dim} drop-shadow-[0_0_14px_rgba(34,211,238,0.75)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}_vanguard`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="38" fill="#0f172a" stroke={`url(#${uid}_vanguard)`} strokeWidth="3" />
      <circle cx="48" cy="48" r="30" fill="none" stroke="#67e8f9" strokeWidth="1.2" strokeDasharray="5 3" />
      {/* 8-Point Compass Star */}
      <polygon
        points="48,14 55,41 82,48 55,55 48,82 41,55 14,48 41,41"
        fill={`url(#${uid}_vanguard)`}
        stroke="#f0f9ff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="48" r="8" fill="#0f172a" stroke="#fef08a" strokeWidth="2" />
      <circle cx="48" cy="48" r="3.5" fill="#fef08a" />
    </svg>
  );
};

interface WeeklyRewardPreviewStageProps {
  player: PlayerState;
  currentTierRank: WeeklyBossRushTierRank | null;
  onTriggerPreviewCelebration?: (tier: InfiniteWeeklyRewardTier) => void;
}

/**
 * Interactive flashy preview showcase inside the Boss Rush Ranking Reward screen.
 * Displays animated Starlight Crystal & Exclusive Title icons for the selected/earned tier.
 */
export const WeeklyRewardPreviewStage: React.FC<WeeklyRewardPreviewStageProps> = ({
  player,
  currentTierRank,
  onTriggerPreviewCelebration,
}) => {
  const [selectedMaxRank, setSelectedMaxRank] = useState<WeeklyBossRushTierRank>(
    currentTierRank || 1
  );
  const [burstSeed, setBurstSeed] = useState(0);

  // Sync default preview to the player's earned rank when it updates
  useEffect(() => {
    if (currentTierRank) {
      setSelectedMaxRank(currentTierRank);
      setBurstSeed((s) => s + 1);
    }
  }, [currentTierRank]);

  const activeTier =
    INFINITE_WEEKLY_REWARD_TIERS.find((t) => t.maxRank === selectedMaxRank) ||
    INFINITE_WEEKLY_REWARD_TIERS[0];
  const theme = getTierTheme(activeTier.maxRank);
  const titleMeta = TITLES.find((t) => t.name === activeTier.exclusiveTitle);
  const titleUnlocked = isTitleUnlocked(player, activeTier.exclusiveTitle);
  const isCurrentTier = currentTierRank === activeTier.maxRank;

  const handleSelectTier = (rank: WeeklyBossRushTierRank) => {
    setSelectedMaxRank(rank);
    setBurstSeed((s) => s + 1);
    soundFX.playGather();
  };

  return (
    <div
      data-testid="weekly-reward-preview-stage"
      className={`relative overflow-hidden rounded-xl border ${theme.accentBorder} bg-gradient-to-br ${theme.bgSurface} p-3 sm:p-3.5 shadow-lg`}
    >
      {/* Flash burst & rotating light rays backdrop */}
      <div
        key={`flash_${burstSeed}`}
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-cyan-300/25 via-white/30 to-amber-300/25 animate-reward-flash"
      />
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-50 animate-reward-ray-spin"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${theme.rayPrimary} 22deg, transparent 48deg, ${theme.raySecondary} 86deg, transparent 120deg, ${theme.rayPrimary} 175deg, transparent 215deg, ${theme.raySecondary} 275deg, transparent 320deg)`,
        }}
      />

      {/* Tier selector bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950/90 border border-slate-800">
          {INFINITE_WEEKLY_REWARD_TIERS.map((tier) => {
            const active = tier.maxRank === activeTier.maxRank;
            const earned = currentTierRank === tier.maxRank;
            return (
              <button
                key={tier.maxRank}
                type="button"
                data-testid={`weekly-preview-tier-${tier.maxRank}`}
                onClick={() => handleSelectTier(tier.maxRank)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  active
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span>{tier.badgeIcon}</span>
                <span>{tier.rankRangeLabel}</span>
                {earned && (
                  <span
                    className={`text-[9px] font-extrabold ${
                      active ? 'text-slate-900' : 'text-emerald-300'
                    }`}
                  >
                    ●
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-300 font-semibold whitespace-nowrap">
            {isCurrentTier ? '現在達成中ランク' : theme.rankTitle}
          </span>
          {onTriggerPreviewCelebration && (
            <button
              type="button"
              data-testid="weekly-preview-full-fx-btn"
              onClick={() => {
                setBurstSeed((s) => s + 1);
                onTriggerPreviewCelebration(activeTier);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-indigo-900/80 border border-indigo-400/50 text-indigo-200 hover:text-white text-[10px] font-bold cursor-pointer transition whitespace-nowrap shrink-0"
            >
              ✨ 獲得演出プレビュー
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Flashy Showcase: Starlight Crystal + Exclusive Title Emblem */}
      <div
        key={`stage_${activeTier.maxRank}_${burstSeed}`}
        className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-reward-pop-in"
      >
        {/* Left Showcase: Starlight Crystal */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-400/45 bg-slate-950/80 p-3 flex items-center gap-3">
          {/* Metallic sheen sweep */}
          <div className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-cyan-200/20 to-transparent animate-reward-sheen" />

          {/* Floating crystal pedestal with burst ring & sparks */}
          <div className="relative shrink-0 w-20 h-20 flex items-center justify-center">
            <div
              className="pointer-events-none absolute inset-1 rounded-full animate-reward-burst-ring border-2 border-cyan-300/70"
            />
            <div
              className="pointer-events-none absolute inset-0 rounded-full opacity-75 animate-reward-ray-spin-reverse"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(56,189,248,0.4) 30deg, transparent 70deg, rgba(250,204,21,0.3) 140deg, transparent 190deg, rgba(56,189,248,0.4) 260deg, transparent 320deg)',
              }}
            />
            {/* Rising spark specks */}
            <span
              className="pointer-events-none absolute bottom-2 left-3 w-1.5 h-1.5 rounded-full bg-cyan-200 animate-reward-spark"
              style={{ animationDelay: '0s' }}
            />
            <span
              className="pointer-events-none absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-amber-200 animate-reward-spark"
              style={{ animationDelay: '0.8s' }}
            />
            <span
              className="pointer-events-none absolute bottom-1 left-1/2 w-1 h-1 rounded-full bg-white animate-reward-spark"
              style={{ animationDelay: '1.5s' }}
            />
            <div className="relative z-10 animate-reward-float">
              <StarlightCrystalIcon size="md" tierRank={activeTier.maxRank} />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="text-[10px] text-cyan-300 font-bold">週次上位レア素材</div>
            <div className="font-display font-extrabold text-sm text-white truncate">
              星辰の魔晶石
            </div>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-extrabold font-mono-num text-cyan-300">
                ×{activeTier.starlightCrystals}
              </span>
              <span className="text-[10px] text-slate-400">
                ＋ 魔石×{activeTier.stones} · {activeTier.gold.toLocaleString()} G
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-snug">
              上位鍛造（A〜SS級）や高難度レシピの錬成に用いる星辰結晶
            </p>
          </div>
        </div>

        {/* Right Showcase: Exclusive Title Crest */}
        <div
          className={`relative overflow-hidden rounded-xl border ${theme.accentBorder} bg-slate-950/80 p-3 flex items-center gap-3`}
        >
          {/* Metallic gold/astral sheen sweep */}
          <div
            className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent animate-reward-sheen"
            style={{ animationDelay: '0.6s' }}
          />

          {/* Crest pedestal */}
          <div className="relative shrink-0 w-20 h-20 flex items-center justify-center">
            <div
              className="pointer-events-none absolute inset-1 rounded-full animate-reward-burst-ring border-2 border-amber-300/75"
              style={{ animationDelay: '0.12s' }}
            />
            <div
              className="pointer-events-none absolute inset-0 rounded-full opacity-80 animate-reward-ray-spin"
              style={{
                background: `conic-gradient(from 0deg, transparent 0deg, ${theme.rayPrimary} 26deg, transparent 60deg, ${theme.raySecondary} 135deg, transparent 180deg, ${theme.rayPrimary} 245deg, transparent 310deg)`,
              }}
            />
            <span
              className="pointer-events-none absolute bottom-2 left-4 w-1.5 h-1.5 rounded-full bg-amber-200 animate-reward-spark"
              style={{ animationDelay: '0.3s' }}
            />
            <span
              className="pointer-events-none absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-indigo-200 animate-reward-spark"
              style={{ animationDelay: '1.1s' }}
            />
            <div className="relative z-10 animate-reward-float" style={{ animationDelay: '0.35s' }}>
              <ExclusiveTitleEmblemIcon tierRank={activeTier.maxRank} size="md" />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <span className={`font-bold ${theme.accentText}`}>週間ランキング専用称号</span>
              <span
                className={`font-bold ${
                  titleUnlocked ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {titleUnlocked ? '✓ 解放済' : '🔒 未解放'}
              </span>
            </div>
            <div
              className={`font-display font-extrabold text-sm ${theme.accentText} truncate`}
              title={activeTier.exclusiveTitle}
            >
              ≪{activeTier.exclusiveTitle}≫
            </div>
            <div className="text-xs font-bold text-emerald-300 tabular-nums">
              {titleMeta?.bonusText || '攻撃力＆会心率 大幅強化'}
            </div>
            <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">
              {titleMeta?.desc || activeTier.label}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface WeeklyRewardCelebrationOverlayProps {
  reveal: WeeklyRewardClaimRevealPayload | null;
  isPreviewMode?: boolean;
  activeTitle: string;
  isTitleCurrentlyUnlocked: boolean;
  onEquipTitle: (titleName: string) => void;
  onClose: () => void;
}

/**
 * Full-screen dramatic reward claim / preview celebration overlay.
 * Triggered automatically when claiming a weekly ranking reward or when clicking "獲得演出プレビュー".
 */
export const WeeklyRewardCelebrationOverlay: React.FC<WeeklyRewardCelebrationOverlayProps> = ({
  reveal,
  isPreviewMode = false,
  activeTitle,
  isTitleCurrentlyUnlocked,
  onEquipTitle,
  onClose,
}) => {
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    if (!reveal) return;
    soundFX.playVictory();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [reveal, replayCount, onClose]);

  if (!reveal) return null;

  const theme = getTierTheme(reveal.tier.maxRank);
  const titleMeta = TITLES.find((t) => t.name === reveal.titleUnlocked);
  const isEquipped = activeTitle === reveal.titleUnlocked;

  const sparkPositions = [
    { left: '12%', bottom: '14%', delay: '0s', color: 'bg-amber-300' },
    { left: '24%', bottom: '20%', delay: '0.45s', color: 'bg-cyan-300' },
    { left: '38%', bottom: '10%', delay: '0.9s', color: 'bg-white' },
    { left: '52%', bottom: '16%', delay: '0.25s', color: 'bg-amber-200' },
    { left: '66%', bottom: '12%', delay: '0.7s', color: 'bg-sky-300' },
    { left: '78%', bottom: '22%', delay: '1.1s', color: 'bg-indigo-300' },
    { left: '88%', bottom: '14%', delay: '0.55s', color: 'bg-amber-300' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="週次ランキング報酬獲得演出"
      data-testid="weekly-reward-celebration-overlay"
      className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 bg-slate-950/88 pointer-events-auto overscroll-contain touch-pan-y"
      onClick={onClose}
    >
      <div
        key={`celebrate_${reveal.weekKey}_${reveal.tier.maxRank}_${replayCount}`}
        onClick={(e) => e.stopPropagation()}
        className={`relative overflow-y-auto overflow-x-hidden max-h-[92dvh] overscroll-contain touch-pan-y w-[580px] max-w-[96vw] rounded-2xl border-2 ${theme.accentBorder} bg-gradient-to-b ${theme.bgSurface} p-4 sm:p-7 shadow-[0_0_60px_rgba(56,189,248,0.35),0_20px_50px_rgba(0,0,0,0.9)] animate-reward-pop-in`}
      >
        {/* Opening starburst flash */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-cyan-200/45 via-white/60 to-amber-200/45 animate-reward-flash" />

        {/* Dual counter-rotating celestial god-rays */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] opacity-55 animate-reward-ray-spin"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${theme.rayPrimary} 14deg, transparent 36deg, ${theme.raySecondary} 62deg, transparent 90deg, ${theme.rayPrimary} 126deg, transparent 152deg, ${theme.raySecondary} 195deg, transparent 225deg, ${theme.rayPrimary} 265deg, transparent 300deg, ${theme.raySecondary} 332deg, transparent 360deg)`,
          }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-40 animate-reward-ray-spin-reverse"
          style={{
            background:
              'conic-gradient(from 20deg, transparent 0deg, rgba(255,255,255,0.22) 10deg, transparent 42deg, rgba(56,189,248,0.24) 110deg, transparent 150deg, rgba(251,191,36,0.24) 230deg, transparent 280deg)',
          }}
        />

        {/* Rising celebration sparks */}
        {sparkPositions.map((sp, i) => (
          <span
            key={i}
            className={`pointer-events-none absolute w-2 h-2 rounded-full ${sp.color} shadow-[0_0_8px_currentColor] animate-reward-spark`}
            style={{ left: sp.left, bottom: sp.bottom, animationDelay: sp.delay }}
          />
        ))}

        {/* Ornate corner brackets */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-amber-300/80" />
        <div className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-amber-300/80" />
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-amber-300/80" />
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-amber-300/80" />

        {/* Header */}
        <div className="relative z-10 text-center space-y-1 mb-5">
          <div className="text-xs font-semibold text-cyan-300 tracking-wide">
            {isPreviewMode
              ? `演出プレビュー · ${reveal.tier.rankRangeLabel} 上位入賞報酬`
              : `${reveal.weekKey} · 無限階層ボスラッシュ 週間第${reveal.rank}位`}
          </div>
          <h3 className={`font-display text-xl sm:text-2xl font-extrabold ${theme.accentText} drop-shadow`}>
            {isPreviewMode
              ? `${reveal.tier.badgeIcon} ${reveal.tier.label}`
              : reveal.isUpgradeClaim
              ? `⬆️ 上位ランク昇格報酬 獲得！`
              : `🏆 週次ランキング上位報酬 獲得！`}
          </h3>
        </div>

        {/* Hero Dual Pedestal Showcase */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {/* Starlight Crystal Pedestal */}
          <div className="relative overflow-hidden rounded-xl border border-cyan-400/60 bg-slate-950/85 p-4 flex flex-col items-center text-center">
            <div className="pointer-events-none absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-cyan-200/25 to-transparent animate-reward-sheen" />
            <div className="relative w-28 h-28 flex items-center justify-center mb-2">
              <div className="pointer-events-none absolute inset-2 rounded-full border-2 border-cyan-300/80 animate-reward-burst-ring" />
              <div className="relative z-10 animate-reward-float">
                <StarlightCrystalIcon size="lg" tierRank={reveal.tier.maxRank} />
              </div>
            </div>
            <div className="text-[11px] text-cyan-300 font-bold">星辰レア素材</div>
            <div className="font-display font-extrabold text-base text-white mt-0.5">
              星辰の魔晶石
            </div>
            <div className="text-2xl font-extrabold font-mono-num text-cyan-300 mt-1">
              +{reveal.crystalsGained} 個
            </div>
            <div className="text-[11px] text-slate-300 font-mono-num mt-1">
              精錬魔石 +{reveal.stonesGained} · +{reveal.goldGained.toLocaleString()} G
            </div>
          </div>

          {/* Exclusive Title Crest Pedestal */}
          <div
            className={`relative overflow-hidden rounded-xl border ${theme.accentBorder} bg-slate-950/85 p-4 flex flex-col items-center text-center`}
          >
            <div
              className="pointer-events-none absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent animate-reward-sheen"
              style={{ animationDelay: '0.4s' }}
            />
            <div className="relative w-28 h-28 flex items-center justify-center mb-2">
              <div
                className="pointer-events-none absolute inset-2 rounded-full border-2 border-amber-300/85 animate-reward-burst-ring"
                style={{ animationDelay: '0.15s' }}
              />
              <div className="relative z-10 animate-reward-float" style={{ animationDelay: '0.25s' }}>
                <ExclusiveTitleEmblemIcon tierRank={reveal.tier.maxRank} size="lg" />
              </div>
            </div>
            <div className={`text-[11px] font-bold ${theme.accentText}`}>
              {reveal.isNewTitle && !isPreviewMode ? '✨ 新規解放・専用称号' : '週間ランキング専用称号'}
            </div>
            <div className={`font-display font-extrabold text-base ${theme.accentText} mt-0.5`}>
              ≪{reveal.titleUnlocked}≫
            </div>
            <div className="text-xs font-extrabold text-emerald-300 tabular-nums mt-1.5">
              {titleMeta?.bonusText || ''}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 leading-snug">
              {titleMeta?.desc || reveal.tier.label}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
          {!isPreviewMode && isTitleCurrentlyUnlocked && !isEquipped && (
            <button
              type="button"
              onClick={() => onEquipTitle(reveal.titleUnlocked)}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer transition whitespace-nowrap"
            >
              👑 この称号を装着する
            </button>
          )}
          {!isPreviewMode && isEquipped && (
            <span className="text-xs font-bold text-emerald-300 px-2">
              ✓ 専用称号≪{reveal.titleUnlocked}≫を装着中
            </span>
          )}
          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-200 text-xs font-bold cursor-pointer transition whitespace-nowrap"
          >
            ✨ 演出を再生
          </button>
          <button
            type="button"
            data-testid="weekly-reward-celebration-close-btn"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer transition whitespace-nowrap"
          >
            閉じる [Esc]
          </button>
        </div>
      </div>
    </div>
  );
};
