import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  AuctionListing,
  buyoutAuctionListing,
  cancelAuctionListing,
  cancelPlayerTradeListing,
  createEquipmentAuctionListing,
  createInitialAuctionListings,
  createMaterialAuctionListing,
  placeAuctionBid,
  settleAuctionListing,
} from './game/tradeAndAuction';
import {
  INITIAL_PLAYER_STATE,
  createInitialPlayerState,
  PlayerState,
  PartyMember,
  NORMAL_ATTACK_SKILL,
  COMMAND_COMBOS,
  COMBAT_ITEMS,
  CombatItemDefinition,
  getEquippedSkills,
  getEffectiveSkillStats,
  changeEquippedSkill,
  enhancePlayerSkill,
  addSkillBookToPlayer,
  learnSkillFromBook,
  rollSkillBookDrop,
  MOUNTS,
  SPIRIT_PETS,
  SkillDefinition,
  RecipeDefinition,
  MarketListing,
  FishDefinition,
  GuildQuestDefinition,
  RoulettePrize,
  DifficultyId,
  DIFFICULTY_TIERS,
  VILLAGE_NPCS,
  VillageNpcDefinition,
  BuybackItemConfig,
  EquipmentItem,
  EquipmentSlot,
  ALL_EQUIPMENT_SLOTS,
  ShardExchangeOffer,
  getEquipmentRarityInfo,
  getEquipmentSlotLabel,
  getEquipmentSlotIcon,
  getEquippedItemForSlot,
  normalizePlayerEquipmentState,
  getEquipmentRarityFrameClass,
  getEquipmentRarityBorderClass,
  getEquippedSlotStatSummary,
  generateRandomEquipment,
  equipItemToPlayer,
  appraiseNewEquipment,
  enchantEquipmentSlot,
  dismantleEquipment,
  dismantleAllLowRarityEquipment,
  exchangeShardsForEquipment,
  getInfiniteBossFloorConfig,
  resetInfiniteBossDungeon,
  LABYRINTH_TOTAL_FLOORS,
  INFINITE_ARENA_CENTER,
  RAID_BOSS_CONFIG,
  RAID_BOSS_RESPAWN_INTERVAL_SEC,
  generateLabyrinthFloorLayout,
  getLabyrinthSpawnWorld,
  getLabyrinthStairPortalWorld,
  getLabyrinthFloorConfig,
  getLabyrinthDepthAtmosphere,
  getLabyrinthMiniBossConfig,
  openLabyrinthTreasureChest,
  resolveLabyrinthLostVillagerAid,
  INFINITE_BOSS_EVADE_START_FLOOR,
  INFINITE_BOSS_SUMMON_START_FLOOR,
  resetLabyrinthDungeon,
  PlayerOwnedShop,
  purchaseLandAndOpenShop,
  upgradePlayerShop,
  collectAllShopRevenue,
  computeFulfillmentInfo,
  claimFulfillmentDailyBonus,
  PlayerTradeOffer,
  INITIAL_P2P_TRADE_OFFERS,
  executePlayerTrade,
  createPlayerTradeListingFromBag,
  computeTotalAtk,
  computeTotalCrit,
  attemptWeaponEnhance,
  calculateSkillDamage,
  calculatePartyBonus,
  craftRecipe,
  resolveFishingCatch,
  spinAstralRoulette,
  getGuildRankInfo,
  WeatherType,
  WEATHER_CONFIGS,
  getWeatherConfig,
  getWeatherSkillBonus,
  getNextAutoWeather,
  getMonsterDropForKill,
  RaidBossRank,
  AllyRoleId,
  PlayerJobId,
  AutoSellSettings,
  EquipmentRarityId,
  createEquipmentItem,
  getExpForNextLevel,
  awardPlayerExp,
  grantAlchemyExp,
  saveEquipmentPreset,
  applyEquipmentPreset,
  shouldAutoSellEquipment,
  shouldAutoSellMonsterDrop,
  executeAutoSell,
  attemptGearEnhance,
  evolveGearSlot,
  getRaidBossRankConfig,
  setAllyRole,
  changePlayerJob,
  resolveColosseumClear,
  resolveArenaVictory,
  ADVANCED_CONTENT_UNLOCK_LV,
  CasinoRouletteBet,
  buyCasinoCoins,
  sellCasinoCoins,
  playCasinoSlot,
  playCasinoHighLow,
  playCasinoRoulette,
  redeemCasinoPrize,
  ForgeCraftTierId,
  craftEquipmentByTier,
  sanitizeMultiplayerRoomId,
  upsertMultiplayerPeer,
  removeMultiplayerPeer,
  InfiniteBossRushRankingState,
  InfiniteBossRushRecord,
  formatBossRushDuration,
  upsertInfiniteBossRushRecord,
  loadInfiniteBossRushRanking,
  saveInfiniteBossRushRanking,
  clearInfiniteBossRushRanking,
  EnemyCombatArchetype,
  getEquipmentDropChance,
  SNOW_VILLAGE_CENTER,
  CHRISTMAS_TREE_POS,
  WORLD_BIOMES,
  getBiomeAtPosition,
  SECOND_LABYRINTH_TOTAL_FLOORS,
  getSecondLabyrinthFloorConfig,
  generateSecondLabyrinthFloorLayout,
  getSecondLabyrinthSpawnWorld,
  getSecondLabyrinthPortalWorld,
  resetSecondLabyrinthDungeon,
  CHRISTMAS_BOSS_CONFIG,
  getSantaBossHpMultiplier,
  getSantaBossScaledHp,
  getChristmasPresentStatus,
  loadChristmasPresentClaimedYear,
  claimChristmasPresent,
  NAMAHAGE_BOSS_CONFIG,
  isJanuaryEventPlayable,
  getJanuaryEventStatus,
  loadJanuaryEventGiftClaimedYear,
  claimJanuaryEventGift,
  formatRealTimeClock,
  JUST_DODGE_MP_RECOVER,
  JUST_DODGE_COUNTER_DURATION_MS,
  evaluateJustDodgeCounter,
  isEquipmentLocked,
  toggleEquipmentLock,
  equipBestGearToPlayer,
  attemptBatchGearEnhance,
  craftRecipeBatch,
  calculateCoopLinkBonus,
  COOP_QUICK_STAMPS,
  CoopQuickStamp,
  WorldLandmarkDefinition,
  checkLandmarkDiscovery,
  canWarpToLandmark,
  canPinLandmark,
  DailyMissionKind,
  getLocalDateKey,
  getDailyMissionsForDate,
  ensureDailyMissionState,
  recordDailyMissionProgress,
  claimDailyMissionReward,
  OnlineBossRushRankingEntry,
  OnlineSantaBossRankingEntry,
  isTitleUnlocked,
  InfiniteWeeklyRewardTier,
  evaluateWeeklyBossRushRewardStatus,
  claimWeeklyBossRushReward,
  computeConstellationBonuses,
  getAvailableConstellationPoints,
  getTreasureHuntState,
  upgradeConstellationNode,
  respecConstellation,
  startTreasureHunt,
  abandonTreasureHunt,
  buyCommonTreasureMap,
  synthesizeTreasureMap,
  excavateActiveTreasure,
  rollTreasureMapDrop,
  addTreasureMap,
  TREASURE_MAP_META,
  TreasureCompassInfo,
  TreasureMapRarity,
  getWeeklyDayModifiers,
  applyWeeklyGoldBonus,
} from './game/rules';
import {
  WorldCanvas,
  WorldApi,
  BossHudState,
  LockedTargetHudState,
  RemotePeerState,
  RadarPinState,
  GraphicsQuality,
  AutoQualityAdjustment,
  VisualStyle,
  CameraResponseSpeed,
} from './game/WorldCanvas';
import {
  QUALITY_LABELS,
  detectSmartphoneDevice,
  getRecommendedGraphicsQuality,
} from './game/quality';
import { TitleScreen } from './components/TitleScreen';
import { ControlSettingsModal } from './components/ControlSettingsModal';
import {
  BillingNotice,
  BillingServerConfig,
  BillingShopModal,
} from './components/BillingShopModal';
import { RoyalPassModal } from './components/RoyalPassModal';
import { WeeklyMissionsModal } from './components/WeeklyMissionsModal';
import { CalamityBossModal } from './components/CalamityBossModal';
import { HiddenAdminConsoleModal } from './components/HiddenAdminConsoleModal';
import { LoginBonusModal } from './components/LoginBonusModal';
import { PresentBoxModal } from './components/PresentBoxModal';
import {
  NoticesModal,
  loadReadNoticeIds,
  saveReadNoticeIds,
} from './components/NoticesModal';
import {
  DailyRouletteSlot,
  ServerCompensationRecord,
  canSpinDailyLoginRoulette,
  claimAllPresentBoxItems,
  claimPresentBoxItem,
  deliverBeginnerLoginDayToPresentBox,
  formatPresentRewardSummary,
  getNextDeliverableBeginnerDay,
  getTodayDateKey,
  getUnclaimedPresentCount,
  mergeServerCompensationsIntoPresentBox,
  spinDailyLoginRouletteToPresentBox,
} from './game/loginBonusAndPresents';
import {
  ServerGoogleProfileRecord,
  buildLinkedGoogleAccountRecord,
  validatePlayerName,
} from './game/playerProfile';
import {
  AntiCheatClientReportPayload,
  REPORT_DEBOUNCE_MS,
  RapidInputGuard,
} from './game/antiCheatGuard';
import {
  BILLING_CATALOG,
  BillingOrderRecord,
  OperatorNotice,
  applyBillingRewardsToPlayer,
  applyVipRewardBonus,
  getBillingProductById,
} from './game/billing';
import {
  BOSS_GIMMICK_META,
  BossGimmickType,
  CalamityBossDefinition,
  getCalamityBossById,
} from './game/bossCatalog';
import {
  claimAllRoyalPassRewards,
  claimRoyalPassTierReward,
  getRoyalPassClaimableCount,
  grantRoyalPassXp,
} from './game/royalPass';
import {
  WeeklyMissionGoalType,
  claimWeeklyMissionReward,
  getClaimableWeeklyMissionCount,
  incrementWeeklyMissionProgress,
} from './game/weeklyMissions';
import {
  ControlPreferences,
  formatKeyCodeLabel,
  loadControlPreferences,
  normalizeControlPreferences,
  saveControlPreferences,
} from './game/controlSettings';
import {
  DEFAULT_INITIAL_MATERIALS,
  clearAutosaveSnapshot,
  clearLocalSaveSlots,
  loadAutosaveSnapshot,
  loadLocalSaveSlots,
  mergeSaveSlots,
  sanitizeDifficulty,
  sanitizeMaterials,
  sanitizePlayerState,
  saveAutosaveSnapshot,
  saveLocalSaveSlots,
} from './game/saveStorage';
import {
  CompactPeerBatchPacket,
  PeerSyncSnapshot,
  WS_OPTIMIZATION_CONSTANTS,
  applyCompactPeerBatch,
  buildClientSyncDelta,
  quantizeCoord,
  quantizeRotation,
  quantizeSnapshot,
} from './game/wsProtocol';
import { GameModals, ActiveModalType, CloudSaveSlotSummary } from './components/GameModals';
import { AstralConstellationModal } from './components/AstralConstellationModal';
import { PresetSwitchToast } from './components/InventoryPanel';
import { AchievementPopup } from './components/AchievementPopup';
import {
  WeeklyRewardCelebrationOverlay,
  WeeklyRewardClaimRevealPayload,
} from './components/WeeklyRewardPreview';
import { IOSHomeScreenGuideBanner, OfflineIndicator } from './components/PWAControls';
import {
  MobileTouchControls,
  MobileContextAction,
  MobileQuickSkill,
} from './components/MobileTouchControls';
import {
  auth,
  googleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from './lib/firebase';
import {
  Achievement,
  GameStats,
  checkNewAchievements,
} from './game/achievements';
import {
  AdventureJournalState,
  MonsterArchetype,
  loadJournalFromStorage,
  saveJournalToStorage,
  createInitialJournalState,
  recordMonsterEncounter,
  recordMonsterKill,
  recordBossPartBreak,
  recordItemCollection,
  recordPastRun,
  appendTimelineEvent,
  resolveMonsterArchetypeFromName,
} from './game/journal';
import { soundFX } from './game/sound';

interface ChatMessage {
  channel: 'system' | 'combat' | 'party' | 'world';
  sender: string;
  text: string;
  warpTarget?: { x: number; z: number; label: string; zone?: string };
}

interface RunSnapshot {
  outcome: 'victory' | 'defeat';
  kills: number;
  bossesSlain: number;
  maxDps: number;
  goldEarned: number;
}

interface DamagePopupEntry {
  id: number;
  kind: 'dealt' | 'crit' | 'ally' | 'taken' | 'combo';
  amount: number;
  label: string;
  offsetX: number;
  offsetY: number;
}

function formatInGameClock(tod: number): { clock: string; period: string } {
  const normalized = ((tod % 24) + 24) % 24;
  const hours = Math.floor(normalized);
  const minutes = Math.floor((normalized - hours) * 60);
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const period =
    hours >= 6 && hours < 16 ? '昼' : hours >= 16 && hours < 20 ? '夕' : '夜';
  return { clock: `${hh}:${mm}`, period };
}

const COMPASS_CARDINAL_LABELS: Record<number, string> = {
  0: 'N',
  45: 'NE',
  90: 'E',
  135: 'SE',
  180: 'S',
  225: 'SW',
  270: 'W',
  315: 'NW',
};

const COMPASS_TICKS: Array<{ deg: number; label: string | null; isMajor: boolean }> = (() => {
  const ticks: Array<{ deg: number; label: string | null; isMajor: boolean }> = [];
  for (let deg = -180; deg <= 540; deg += 15) {
    const norm = ((deg % 360) + 360) % 360;
    const label = COMPASS_CARDINAL_LABELS[norm] ?? null;
    ticks.push({
      deg,
      label,
      isMajor: norm % 45 === 0,
    });
  }
  return ticks;
})();

export default function App() {
  const isAutoStart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const initialAutosaveRef = useRef<ReturnType<typeof loadAutosaveSnapshot> | undefined>(undefined);
  if (initialAutosaveRef.current === undefined) {
    const forceReset =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('reset') === '1';
    initialAutosaveRef.current = forceReset ? null : loadAutosaveSnapshot();
  }

  const [gameState, setGameState] = useState<'title' | 'playing' | 'paused' | 'gameover'>(
    isAutoStart ? 'playing' : 'title'
  );
  const [player, setPlayer] = useState<PlayerState>(
    () => initialAutosaveRef.current?.player ?? createInitialPlayerState()
  );
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [astralInitialTab, setAstralInitialTab] = useState<'constellation' | 'treasure'>('constellation');
  const [treasureCompass, setTreasureCompass] = useState<TreasureCompassInfo | null>(null);
  const treasureCompassRef = useRef<TreasureCompassInfo | null>(null);
  const handleExcavateTreasureRef = useRef<() => void>(() => {});
  const starlightWardCooldownRef = useRef<number>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCategory, setMenuCategory] = useState<
    'all' | 'adventure' | 'world' | 'life' | 'settings'
  >('all');
  const [controlPrefs, setControlPrefs] = useState<ControlPreferences>(() =>
    loadControlPreferences()
  );
  const [controlSettingsOpen, setControlSettingsOpen] = useState(false);
  const [controlSettingsTab, setControlSettingsTab] = useState<'mobile' | 'pc'>(() =>
    detectSmartphoneDevice() ? 'mobile' : 'pc'
  );
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [billingConfig, setBillingConfig] = useState<BillingServerConfig>({
    configured: false,
    authMode: 'none',
    catalog: BILLING_CATALOG,
    manageUrl: 'https://karopay.karon.jp/subscriptions',
  });
  const [billingOrders, setBillingOrders] = useState<BillingOrderRecord[]>([]);
  const [activeBillingOrder, setActiveBillingOrder] = useState<BillingOrderRecord | null>(null);
  const [billingBusyKey, setBillingBusyKey] = useState<string | null>(null);
  const [billingNotice, setBillingNotice] = useState<BillingNotice | null>(null);
  const [royalPassModalOpen, setRoyalPassModalOpen] = useState(false);
  const [weeklyMissionsModalOpen, setWeeklyMissionsModalOpen] = useState(false);
  const [calamityBossModalOpen, setCalamityBossModalOpen] = useState(false);
  const [loginBonusModalOpen, setLoginBonusModalOpen] = useState(false);
  const [presentBoxModalOpen, setPresentBoxModalOpen] = useState(false);
  const [noticesModalOpen, setNoticesModalOpen] = useState(false);
  const [opsNotices, setOpsNotices] = useState<OperatorNotice[]>([]);
  const [readNoticeIds, setReadNoticeIds] = useState<string[]>(() => loadReadNoticeIds());
  const [isSyncingCompensations, setIsSyncingCompensations] = useState(false);
  const [returnToMenuOnBack, setReturnToMenuOnBack] = useState(false);
  // Strictly hidden admin operations console (NEVER exposed in player UI)
  const [hiddenAdminConsoleOpen, setHiddenAdminConsoleOpen] = useState(false);
  const [opsStatus, setOpsStatus] = useState<{
    announcement: string;
    cashoutEnabled: boolean;
  }>({ announcement: '', cashoutEnabled: true });
  const [blindSmokeActive, setBlindSmokeActive] = useState(false);
  const [activeGimmickAlert, setActiveGimmickAlert] = useState<{
    text: string;
    bossName: string;
    gimmick: BossGimmickType;
  } | null>(null);
  const blindSmokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gimmickAlertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(
    () => loadControlPreferences().pc.defaultHudCollapsed
  );
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [isSmartphoneViewport, setIsSmartphoneViewport] = useState<boolean>(() =>
    detectSmartphoneDevice()
  );
  const [mobileHudPreference, setMobileHudPreference] = useState<'auto' | 'mobile' | 'desktop'>(
    () => loadControlPreferences().defaultHudMode
  );
  const isMobileHud =
    mobileHudPreference === 'mobile' ||
    (mobileHudPreference === 'auto' && isSmartphoneViewport);
  const [topHudCollapsed, setTopHudCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [touchControlsEnabled, setTouchControlsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const savedPrefs = loadControlPreferences();
    if (!savedPrefs.mobile.autoEnableTouchPad) return false;
    return (
      savedPrefs.defaultHudMode === 'mobile' ||
      detectSmartphoneDevice() ||
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      (navigator.maxTouchPoints || 0) > 0 ||
      window.innerWidth < 1024
    );
  });
  const [mobileDashActive, setMobileDashActive] = useState<boolean>(
    () => loadControlPreferences().mobile.defaultDashOn
  );
  const [showPartyAllies, setShowPartyAllies] = useState(true);
  const [muted, setMuted] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyId>(
    () => initialAutosaveRef.current?.difficulty ?? 'normal'
  );
  const [preferredGraphicsQuality, setPreferredGraphicsQuality] = useState<GraphicsQuality>(() => {
    const savedPrefs = loadControlPreferences();
    if (savedPrefs.defaultGraphicsQuality !== 'auto') {
      return savedPrefs.defaultGraphicsQuality;
    }
    try {
      const saved = localStorage.getItem('aetheria_graphics_quality_v1');
      if (saved === 'lite' || saved === 'balanced' || saved === 'high') {
        return saved;
      }
    } catch {}
    return getRecommendedGraphicsQuality(detectSmartphoneDevice());
  });
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(preferredGraphicsQuality);
  const [autoQualityEnabled, setAutoQualityEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('aetheria_auto_quality_v1');
      if (saved === 'false') return false;
    } catch {}
    return true;
  });
  const [visualStyle] = useState<VisualStyle>('3d');
  const [cameraResponseSpeed, setCameraResponseSpeed] = useState<CameraResponseSpeed>(
    () => loadControlPreferences().pc.cameraResponseSpeed
  );
  const [autoCameraFollow, setAutoCameraFollow] = useState<boolean>(
    () => loadControlPreferences().pc.autoCameraFollow
  );

  const handleUpdateControlPrefs = useCallback(
    (nextRaw: ControlPreferences) => {
      const next = normalizeControlPreferences(nextRaw);
      setControlPrefs((prev) => {
        if (prev.defaultHudMode !== next.defaultHudMode) {
          setMobileHudPreference(next.defaultHudMode);
          if (next.defaultHudMode === 'mobile') {
            setTouchControlsEnabled(true);
          }
        }
        if (prev.defaultGraphicsQuality !== next.defaultGraphicsQuality) {
          const targetQ =
            next.defaultGraphicsQuality === 'auto'
              ? getRecommendedGraphicsQuality(detectSmartphoneDevice())
              : next.defaultGraphicsQuality;
          setPreferredGraphicsQuality(targetQ);
          setGraphicsQuality(targetQ);
        }
        if (prev.pc.cameraResponseSpeed !== next.pc.cameraResponseSpeed) {
          setCameraResponseSpeed(next.pc.cameraResponseSpeed);
        }
        if (prev.pc.autoCameraFollow !== next.pc.autoCameraFollow) {
          setAutoCameraFollow(next.pc.autoCameraFollow);
        }
        if (prev.pc.defaultCameraDistance !== next.pc.defaultCameraDistance) {
          worldApiRef.current?.setCameraPreset?.('reset');
        }
        if (prev.pc.defaultHudCollapsed !== next.pc.defaultHudCollapsed) {
          setHudCollapsed(next.pc.defaultHudCollapsed);
        }
        if (prev.mobile.defaultDashOn !== next.mobile.defaultDashOn) {
          setMobileDashActive(next.mobile.defaultDashOn);
          worldApiRef.current?.setDashInput?.(next.mobile.defaultDashOn);
        }
        return next;
      });
      saveControlPreferences(next);
    },
    []
  );

  const closeAllGameModals = useCallback((reopenMenu: boolean = false) => {
    setActiveModal(null);
    setRoyalPassModalOpen(false);
    setWeeklyMissionsModalOpen(false);
    setCalamityBossModalOpen(false);
    setBillingModalOpen(false);
    setControlSettingsOpen(false);
    setLoginBonusModalOpen(false);
    setPresentBoxModalOpen(false);
    setNoticesModalOpen(false);
    setReturnToMenuOnBack(false);
    setMenuOpen(reopenMenu);
  }, []);

  const handleBackToMenu = useCallback(() => {
    closeAllGameModals(true);
  }, [closeAllGameModals]);

  const handleOpenControlSettings = useCallback(
    (preferredTab?: 'mobile' | 'pc', fromMenu: boolean = false) => {
      setControlSettingsTab(preferredTab ?? (isMobileHud || isSmartphoneViewport ? 'mobile' : 'pc'));
      setReturnToMenuOnBack(fromMenu);
      setMenuOpen(false);
      setControlSettingsOpen(true);
    },
    [isMobileHud, isSmartphoneViewport]
  );

  useEffect(() => {
    if (gameState === 'playing' && mobileDashActive) {
      worldApiRef.current?.setDashInput?.(true);
    }
  }, [gameState, mobileDashActive]);
  const [labyrinthSeed, setLabyrinthSeed] = useState<number>(() =>
    Math.floor(1000 + Math.random() * 900000)
  );
  const labyrinthLayout = useMemo(
    () => generateLabyrinthFloorLayout(player.labyrinthFloor || 1, labyrinthSeed),
    [player.labyrinthFloor, labyrinthSeed]
  );
  const secondLabyrinthLayout = useMemo(
    () => generateSecondLabyrinthFloorLayout(player.secondLabyrinthFloor || 1, labyrinthSeed),
    [player.secondLabyrinthFloor, labyrinthSeed]
  );
  const [realClock, setRealClock] = useState(() => formatRealTimeClock(new Date()));
  const [christmasPresentClaimedYear, setChristmasPresentClaimedYear] = useState<number | null>(
    () => loadChristmasPresentClaimedYear()
  );
  const [christmasSnowEnabled, setChristmasSnowEnabled] = useState<boolean>(
    () => new Date().getMonth() === 11
  );
  const christmasPresentStatus = useMemo(
    () => getChristmasPresentStatus(new Date(), christmasPresentClaimedYear),
    [realClock.dateText, realClock.timeText, christmasPresentClaimedYear]
  );
  const [januaryGiftClaimedYear, setJanuaryGiftClaimedYear] = useState<number | null>(
    () => loadJanuaryEventGiftClaimedYear()
  );
  const januaryEventStatus = useMemo(
    () => getJanuaryEventStatus(new Date(), januaryGiftClaimedYear),
    [realClock.dateText, realClock.timeText, januaryGiftClaimedYear]
  );
  const [activeRadarPin, setActiveRadarPin] = useState<RadarPinState | null>(null);
  const [weather, setWeather] = useState<WeatherType>('sunny');
  const [autoWeatherEnabled, setAutoWeatherEnabled] = useState(true);
  const [qualityToast, setQualityToast] = useState<{
    id: number;
    direction: 'down' | 'up';
    prevQuality: GraphicsQuality;
    nextQuality: GraphicsQuality;
    fps: number;
  } | null>(null);
  const [radarExpanded, setRadarExpanded] = useState(false);
  const [radarMode, setRadarMode] = useState<'local' | 'world'>('local');
  const [hoveredEquipSlot, setHoveredEquipSlot] = useState<EquipmentSlot | null>(null);

  const [pos, setPos] = useState({ x: 0, y: 0, z: 4, rotation: 3.14 });
  const [damagePopups, setDamagePopups] = useState<DamagePopupEntry[]>([]);
  const [skillCooldowns, setSkillCooldowns] = useState<Record<string, number>>({});
  const [commandSequence, setCommandSequence] = useState<string[]>([]);
  const [activeComboBanner, setActiveComboBanner] = useState<string | null>(null);


  const [multiplayerRoomId, setMultiplayerRoomId] = useState<string>(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('room');
      return sanitizeMultiplayerRoomId(q || 'world-1');
    } catch {
      return 'world-1';
    }
  });
  const [multiplayerStatus, setMultiplayerStatus] = useState<
    'connecting' | 'connected' | 'reconnecting'
  >('connecting');
  const [multiplayerLatencyMs, setMultiplayerLatencyMs] = useState<number | null>(null);
  const [selfPeerId, setSelfPeerId] = useState<string | null>(null);
  const [serverRooms, setServerRooms] = useState<Array<{ roomId: string; playerCount: number }>>([]);
  const [lukeSummoned, setLukeSummoned] = useState(false);
  const [emoteBubble, setEmoteBubble] = useState<string | null>(null);
  const [dps, setDps] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  // 1 day (24 in-game hours) = 10 real minutes (600 seconds) -> 0.04 in-game hours per second
  const [timeOfDay, setTimeOfDay] = useState(12);
  const [remotePeers, setRemotePeers] = useState<RemotePeerState[]>([]);
  const [nearbyNpc, setNearbyNpc] = useState<VillageNpcDefinition | null>(null);
  const [selectedNpc, setSelectedNpc] = useState<VillageNpcDefinition | null>(VILLAGE_NPCS[0]);

  const [bossHud, setBossHud] = useState<BossHudState>({
    active: false,
    name: '',
    hp: 0,
    maxHp: 1500,
    stagger: 0,
    maxStagger: 200,
    isStaggered: false,
    hornBroken: false,
    wingsBroken: false,
    telegraphActive: false,
  });

  const [runStats, setRunStats] = useState({
    kills: 0,
    bossesSlain: 0,
    maxDps: 0,
    goldEarned: 0,
  });
  const [gatherCount, setGatherCount] = useState(0);
  const [highestCombo, setHighestCombo] = useState(0);
  const [fishCounts, setFishCounts] = useState<Record<string, number>>({});
  const [totalFishCaught, setTotalFishCaught] = useState(0);
  const [lastCaughtFish, setLastCaughtFish] = useState<FishDefinition | null>(null);
  const [claimedQuestIds, setClaimedQuestIds] = useState<Set<string>>(() => new Set());
  const [lastRoulettePrize, setLastRoulettePrize] = useState<RoulettePrize | null>(null);
  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<Set<string>>(
    () => new Set()
  );
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);
  const [runSnapshot, setRunSnapshot] = useState<RunSnapshot | null>(null);
  const [journal, setJournal] = useState<AdventureJournalState>(() => loadJournalFromStorage());
  const [bossRushRanking, setBossRushRanking] = useState<InfiniteBossRushRankingState>(() =>
    loadInfiniteBossRushRanking()
  );
  const [currentBossRushRunId, setCurrentBossRushRunId] = useState<string | null>(null);
  const [currentBossRushElapsedMs, setCurrentBossRushElapsedMs] = useState<number>(0);

  const [party, setParty] = useState<PartyMember[]>(() => [
    {
      id: 'p1',
      name: `${initialAutosaveRef.current?.player.name || 'アーク'} (あなた)`,
      role: 'Tank',
      hpPercent: 100,
    },
    { id: 'p2', name: 'エレナ', role: 'Healer', hpPercent: 94 },
    { id: 'p3', name: 'カイル', role: 'DPS', hpPercent: 88 },
  ]);

  useEffect(() => {
    setParty((prev) =>
      prev.map((member) =>
        member.id === 'p1' ? { ...member, name: `${player.name} (あなた)` } : member
      )
    );
  }, [player.name]);

  const [materials, setMaterials] = useState<Record<string, number>>(
    () => initialAutosaveRef.current?.materials ?? { ...DEFAULT_INITIAL_MATERIALS }
  );

  const [marketListings, setMarketListings] = useState<MarketListing[]>([
    {
      id: 'm1',
      seller: '鍛冶屋ガッツ',
      itemName: '精錬魔石パック',
      category: 'stone',
      price: 1200,
      quantity: 3,
      desc: '古代鍛冶炉での武具強化用魔石3個セット',
    },
    {
      id: 'm2',
      seller: '狩人シルフィード',
      itemName: 'ドラゴンの霜降り肉',
      category: 'material',
      price: 900,
      quantity: 2,
      desc: '強壮ステーキ調理用の極上竜肉2個',
    },
    {
      id: 'm3',
      seller: '錬金術師ミリィ',
      itemName: '星辰の魔晶石',
      category: 'material',
      price: 1100,
      quantity: 2,
      desc: '星辰の覚醒秘薬に用いる高純度結晶2個',
    },
  ]);

  const [p2pTrades, setP2pTrades] = useState<PlayerTradeOffer[]>(INITIAL_P2P_TRADE_OFFERS);
  const [auctions, setAuctions] = useState<AuctionListing[]>(() => createInitialAuctionListings());
  const [exchangeSyncing, setExchangeSyncing] = useState<boolean>(false);
  const [labyrinthFloorKills, setLabyrinthFloorKills] = useState<number>(0);
  const [labyrinthChestOpened, setLabyrinthChestOpened] = useState<boolean>(false);
  const [labyrinthVillagerAided, setLabyrinthVillagerAided] = useState<boolean>(false);
  const [secondLabyrinthFloorKills, setSecondLabyrinthFloorKills] = useState<number>(0);
  const [secondLabyrinthChestOpened, setSecondLabyrinthChestOpened] = useState<boolean>(false);
  const [secondLabyrinthVillagerAided, setSecondLabyrinthVillagerAided] = useState<boolean>(false);
  const [nearbyLabyrinthObject, setNearbyLabyrinthObject] = useState<'chest' | 'villager' | null>(
    null
  );

  // Google Auth & Cloud SQL Save Slots State
  const [googleUser, setGoogleUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [isGoogleAuthBusy, setIsGoogleAuthBusy] = useState<boolean>(false);
  const [googleAuthNotice, setGoogleAuthNotice] = useState<string | null>(null);
  const [cloudSlots, setCloudSlots] = useState<CloudSaveSlotSummary[]>(() => loadLocalSaveSlots());
  const cloudSlotsRef = useRef<CloudSaveSlotSummary[]>(cloudSlots);
  cloudSlotsRef.current = cloudSlots;
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);

  const [chats, setChats] = useState<ChatMessage[]>([
    {
      channel: 'system',
      sender: 'System',
      text: 'エセリア・オンラインへようこそ！ (地下迷宮30階層・無限迷宮仕切り結界・P2Pトレード・土地購入マイショップ・充実制・Google連携SQLセーブ解放済)',
    },
    {
      channel: 'party',
      sender: 'エレナ',
      text: '通常攻撃(CT0秒)や1〜4スキルの連打で強力な『コマンド技』が自動発動しますよ！',
    },
    {
      channel: 'world',
      sender: 'ヴァルド',
      text: '別画面の広大マップ『深淵の地下迷宮（全30階層・宝箱/小ボス/迷いの村人）』や『無限階層ボスラッシュ(10層+回避/30層+召喚)』に挑戦しよう！',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatFilter, setChatFilter] = useState<'all' | 'chat' | 'combat' | 'system'>('all');
  const [unreadChatCounts, setUnreadChatCounts] = useState({ chat: 0, combat: 0, system: 0 });
  const [cinemaMode, setCinemaMode] = useState(false);
  const [dodgeState, setDodgeState] = useState<{ cooldownRemaining: number; isDodging: boolean }>({
    cooldownRemaining: 0,
    isDodging: false,
  });
  const [justDodgeUntilMs, setJustDodgeUntilMs] = useState(0);
  const [nowTickMs, setNowTickMs] = useState(() => Date.now());
  const [lockedTarget, setLockedTarget] = useState<LockedTargetHudState | null>(null);
  const [onlineBossRushRecords, setOnlineBossRushRecords] = useState<OnlineBossRushRankingEntry[]>(
    []
  );
  const [onlineWeeklyBossRushRecords, setOnlineWeeklyBossRushRecords] = useState<
    OnlineBossRushRankingEntry[]
  >([]);
  const [onlinePreviousWeekBossRushRecords, setOnlinePreviousWeekBossRushRecords] = useState<
    OnlineBossRushRankingEntry[]
  >([]);
  const [onlineSantaRecords, setOnlineSantaRecords] = useState<OnlineSantaBossRankingEntry[]>([]);
  const [onlineRankingLoading, setOnlineRankingLoading] = useState(false);
  const [onlineRankingError, setOnlineRankingError] = useState<string | null>(null);
  const [weeklyRewardReveal, setWeeklyRewardReveal] = useState<{
    payload: WeeklyRewardClaimRevealPayload;
    isPreviewMode: boolean;
  } | null>(null);
  const handleUseCombatItemRef = useRef<(item: CombatItemDefinition) => void>(() => {});

  const chatFilterRef = useRef(chatFilter);
  chatFilterRef.current = chatFilter;
  const justDodgeUntilMsRef = useRef(justDodgeUntilMs);
  justDodgeUntilMsRef.current = justDodgeUntilMs;
  const lockedTargetRef = useRef(lockedTarget);
  lockedTargetRef.current = lockedTarget;
  const coopLinkBonus = useMemo(
    () => calculateCoopLinkBonus(remotePeers.length),
    [remotePeers.length]
  );
  const coopLinkBonusRef = useRef(coopLinkBonus);
  coopLinkBonusRef.current = coopLinkBonus;
  const lastLandmarkCheckRef = useRef<number>(0);

  const worldApiRef = useRef<WorldApi | null>(null);
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordsTextRef = useRef<HTMLSpanElement | null>(null);
  const fpsTextRef = useRef<HTMLSpanElement | null>(null);
  const compassTrackRef = useRef<HTMLDivElement | null>(null);
  const compassHeadingRef = useRef<HTMLSpanElement | null>(null);
  const raidTimerTextRef = useRef<HTMLSpanElement | null>(null);
  const qualityToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pinExpiryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiEventCooldownRef = useRef<number>(0);
  const wsRef = useRef<WebSocket | null>(null);
  const lastSentSyncSnapshotRef = useRef<PeerSyncSnapshot | null>(null);
  const remotePeersCountRef = useRef<number>(0);
  const lastPingSentAtRef = useRef<number>(0);
  const playerRef = useRef(player);
  const materialsRef = useRef(materials);
  const partyRef = useRef(party);
  const bossHudRef = useRef(bossHud);
  const runStatsRef = useRef(runStats);
  const gatherCountRef = useRef(gatherCount);
  const highestComboRef = useRef(highestCombo);
  const difficultyRef = useRef(difficulty);
  const skillCooldownsRef = useRef(skillCooldowns);
  const posRef = useRef(pos);
  const comboCountRef = useRef(comboCount);
  const journalRef = useRef(journal);
  const weatherRef = useRef<WeatherType>(weather);
  const commandSeqRef = useRef<string[]>([]);
  const commandResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popupIdCounterRef = useRef(1);
  const labyrinthFloorKillsRef = useRef(0);
  const labyrinthChestOpenedRef = useRef(false);
  const labyrinthVillagerAidedRef = useRef(false);
  const secondLabyrinthFloorKillsRef = useRef(0);
  const secondLabyrinthChestOpenedRef = useRef(false);
  const secondLabyrinthVillagerAidedRef = useRef(false);
  const nearbyLabyrinthObjectRef = useRef<'chest' | 'villager' | null>(null);
  const gimmickNoticeCooldownRef = useRef(0);
  const barrierPromptCooldownRef = useRef(0);
  const b15ClearPromptCooldownRef = useRef(0);
  const selfPeerIdRef = useRef<string | null>(null);
  const multiplayerRoomIdRef = useRef<string>(multiplayerRoomId);
  const lastSyncSentAtRef = useRef<number>(0);
  const bossRushRankingRef = useRef<InfiniteBossRushRankingState>(bossRushRanking);
  const infiniteRunIdRef = useRef<string | null>(null);
  const infiniteRunStartedAtRef = useRef<number | null>(null);

  const startFreshInfiniteBossRun = useCallback(() => {
    const id = `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    infiniteRunIdRef.current = id;
    infiniteRunStartedAtRef.current = Date.now();
    setCurrentBossRushRunId(id);
    setCurrentBossRushElapsedMs(0);
  }, []);

  const stopInfiniteBossRunTimer = useCallback(() => {
    infiniteRunStartedAtRef.current = null;
    infiniteRunIdRef.current = null;
    setCurrentBossRushRunId(null);
    setCurrentBossRushElapsedMs(0);
  }, []);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);
  useEffect(() => {
    selfPeerIdRef.current = selfPeerId;
  }, [selfPeerId]);
  useEffect(() => {
    multiplayerRoomIdRef.current = multiplayerRoomId;
  }, [multiplayerRoomId]);
  useEffect(() => {
    materialsRef.current = materials;
  }, [materials]);
  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);
  useEffect(() => {
    labyrinthFloorKillsRef.current = labyrinthFloorKills;
  }, [labyrinthFloorKills]);
  useEffect(() => {
    labyrinthChestOpenedRef.current = labyrinthChestOpened;
  }, [labyrinthChestOpened]);
  useEffect(() => {
    labyrinthVillagerAidedRef.current = labyrinthVillagerAided;
  }, [labyrinthVillagerAided]);
  useEffect(() => {
    secondLabyrinthFloorKillsRef.current = secondLabyrinthFloorKills;
  }, [secondLabyrinthFloorKills]);
  useEffect(() => {
    secondLabyrinthChestOpenedRef.current = secondLabyrinthChestOpened;
  }, [secondLabyrinthChestOpened]);
  useEffect(() => {
    secondLabyrinthVillagerAidedRef.current = secondLabyrinthVillagerAided;
  }, [secondLabyrinthVillagerAided]);
  useEffect(() => {
    const id = window.setInterval(() => {
      setRealClock(formatRealTimeClock(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    nearbyLabyrinthObjectRef.current = nearbyLabyrinthObject;
  }, [nearbyLabyrinthObject]);
  useEffect(() => {
    partyRef.current = party;
  }, [party]);
  useEffect(() => {
    bossHudRef.current = bossHud;
  }, [bossHud]);
  useEffect(() => {
    runStatsRef.current = runStats;
  }, [runStats]);
  useEffect(() => {
    gatherCountRef.current = gatherCount;
  }, [gatherCount]);
  useEffect(() => {
    highestComboRef.current = highestCombo;
  }, [highestCombo]);
  useEffect(() => {
    difficultyRef.current = difficulty;
  }, [difficulty]);
  useEffect(() => {
    skillCooldownsRef.current = skillCooldowns;
  }, [skillCooldowns]);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);
  useEffect(() => {
    comboCountRef.current = comboCount;
  }, [comboCount]);
  useEffect(() => {
    journalRef.current = journal;
  }, [journal]);

  // Debounced Adventure Journal persistence (avoids synchronous JSON.stringify on every attack)
  useEffect(() => {
    const timer = setTimeout(() => {
      saveJournalToStorage(journal);
    }, 1200);
    return () => clearTimeout(timer);
  }, [journal]);

  // Reload-safe persistence (Mobile Safari/Chrome pagehide + visibilitychange + PC beforeunload)
  const flushAllPersistentState = useCallback(() => {
    saveAutosaveSnapshot({
      player: playerRef.current,
      materials: materialsRef.current,
      difficulty: difficultyRef.current,
    });
    saveLocalSaveSlots(cloudSlotsRef.current);
    saveJournalToStorage(journalRef.current);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveAutosaveSnapshot({
        player: playerRef.current,
        materials: materialsRef.current,
        difficulty: difficultyRef.current,
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [player, materials, difficulty]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushAllPersistentState();
      }
    };
    window.addEventListener('pagehide', flushAllPersistentState);
    window.addEventListener('beforeunload', flushAllPersistentState);
    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('freeze', flushAllPersistentState);
    return () => {
      window.removeEventListener('pagehide', flushAllPersistentState);
      window.removeEventListener('beforeunload', flushAllPersistentState);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('freeze', flushAllPersistentState);
    };
  }, [flushAllPersistentState]);

  // Persist local save slots with checksum + backup mirror
  useEffect(() => {
    saveLocalSaveSlots(cloudSlots);
  }, [cloudSlots]);

  useEffect(() => {
    try {
      localStorage.setItem('aetheria_graphics_quality_v1', preferredGraphicsQuality);
    } catch {}
  }, [preferredGraphicsQuality]);

  useEffect(() => {
    try {
      localStorage.setItem('aetheria_auto_quality_v1', String(autoQualityEnabled));
    } catch {}
  }, [autoQualityEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('aetheria_mobile_hud_v1', mobileHudPreference);
    } catch {}
  }, [mobileHudPreference]);

  useEffect(() => {
    const syncViewport = () => {
      const nextIsMobile = detectSmartphoneDevice();
      setIsSmartphoneViewport(nextIsMobile);
    };
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (qualityToastTimerRef.current) {
        clearTimeout(qualityToastTimerRef.current);
      }
      if (pinExpiryTimerRef.current) {
        clearTimeout(pinExpiryTimerRef.current);
      }
    };
  }, []);

  const recordedLoginSessionUidRef = useRef<string | null>(null);

  // Sync lightweight Google account metadata & registered player name to server + local autosave
  const syncGoogleProfileToServer = useCallback(
    async (
      user: { uid: string; email: string | null; displayName: string | null },
      token: string,
      options?: { registeredPlayerName?: string; recordLogin?: boolean }
    ) => {
      let serverProfile: ServerGoogleProfileRecord | null = null;
      try {
        const res = await fetch('/api/profile/google-sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            registeredPlayerName: options?.registeredPlayerName,
            recordLogin: Boolean(options?.recordLogin),
          }),
        });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.ok && data.profile) {
            serverProfile = data.profile as ServerGoogleProfileRecord;
          }
        }
      } catch {
        // Non-fatal: still persist lightweight Google metadata locally
      }

      const cur = playerRef.current;
      const linkedRecord = buildLinkedGoogleAccountRecord(
        cur.linkedGoogleAccount,
        user,
        serverProfile
      );
      const restoredName =
        !cur.nameRegistered && serverProfile?.registeredPlayerName
          ? serverProfile.registeredPlayerName
          : cur.name;
      const nextNameRegistered =
        Boolean(cur.nameRegistered) || Boolean(serverProfile?.registeredPlayerName);
      const nextPlayer: PlayerState = {
        ...cur,
        name: restoredName,
        nameRegistered: nextNameRegistered,
        linkedGoogleAccount: linkedRecord,
      };
      playerRef.current = nextPlayer;
      setPlayer(nextPlayer);
      saveAutosaveSnapshot({
        player: nextPlayer,
        materials: materialsRef.current,
        difficulty: difficultyRef.current,
      });
    },
    []
  );

  // Listen to Firebase Google-Only Auth state and load Cloud SQL save slots & trades
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const nextGoogleUser = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        };
        setGoogleUser(nextGoogleUser);
        try {
          const token = await user.getIdToken();
          setIdToken(token);
          setIsCloudSyncing(true);
          const shouldRecordLogin = recordedLoginSessionUidRef.current !== user.uid;
          recordedLoginSessionUidRef.current = user.uid;
          void syncGoogleProfileToServer(nextGoogleUser, token, {
            registeredPlayerName: playerRef.current.nameRegistered
              ? playerRef.current.name
              : undefined,
            recordLogin: shouldRecordLogin,
          });
          const res = await fetch('/api/saves', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.slots) && data.slots.length > 0) {
              const incomingCloudSlots: CloudSaveSlotSummary[] = data.slots.map(
                (s: Record<string, unknown>) => ({
                  slotIndex: Number(s.slotIndex || 1),
                  slotName: String(s.slotName || `スロット ${s.slotIndex}`),
                  gold: Number(s.gold || 0),
                  stones: Number(s.stones || 0),
                  weaponLv: Number(s.weaponLv || 1),
                  weaponRarity: String(s.weaponRarity || 'E'),
                  infiniteFloor: Number(s.infiniteFloor || 1),
                  labyrinthFloor: Number(s.labyrinthFloor || 1),
                  fulfillmentPts: Number(s.fulfillmentPts || 0),
                  updatedAt: s.updatedAt
                    ? new Date(String(s.updatedAt)).toLocaleString('ja-JP')
                    : new Date().toLocaleString('ja-JP'),
                  stateJson: (s.stateJson as Record<string, unknown>) || undefined,
                })
              );
              setCloudSlots((prev) => {
                const merged = mergeSaveSlots(prev, incomingCloudSlots);
                saveLocalSaveSlots(merged);
                return merged;
              });
            }
          }
        } catch {
          // Graceful fallback to local slots
        } finally {
          setIsCloudSyncing(false);
        }
      } else {
        recordedLoginSessionUidRef.current = null;
        setGoogleUser(null);
        setIdToken(null);
      }
    });
    return () => unsub();
  }, [syncGoogleProfileToServer]);

  // Sync game state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  const hasActiveCooldowns = Object.keys(skillCooldowns).length > 0;

  // Skill & Command Combo Cooldown Ticker (only runs while skills are actually on cooldown)
  useEffect(() => {
    if (gameState !== 'playing' || !hasActiveCooldowns) return;
    const timer = setInterval(() => {
      setSkillCooldowns((prev) => {
        const keys = Object.keys(prev);
        if (keys.length === 0) return prev;
        const next: Record<string, number> = {};
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          const rem = Number((prev[k] - 0.15).toFixed(2));
          if (rem > 0) {
            next[k] = rem;
          }
        }
        return next;
      });
    }, 150);
    return () => clearInterval(timer);
  }, [gameState, hasActiveCooldowns]);

  // 10-Minute Day Cycle: 24 in-game hours per 600 real seconds (tick every 2.5s to reduce re-renders)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTimeOfDay((prev) => (prev + (24 / 600) * 2.5) % 24);
    }, 2500);
    return () => clearInterval(timer);
  }, [gameState]);

  // Natural MP & HP Regeneration (Every 1.5s while playing and alive)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const regenTimer = setInterval(() => {
      setPlayer((prev) => {
        if (prev.hp <= 0) return prev;
        const curPos = posRef.current;
        const inVillage = Math.hypot(curPos.x - -44, curPos.z - 34) < 30;
        const hasPet = Boolean(prev.activePet);
        const mpGain = inVillage ? 35 : hasPet ? 18 : 12;
        const hpGain = inVillage ? 55 : hasPet ? 15 : 0;
        const nextMp = Math.min(prev.maxMp, prev.mp + mpGain);
        const nextHp = Math.min(prev.maxHp, prev.hp + hpGain);
        if (nextMp === prev.mp && nextHp === prev.hp) return prev;
        return {
          ...prev,
          hp: nextHp,
          mp: nextMp,
        };
      });
    }, 1500);
    return () => clearInterval(regenTimer);
  }, [gameState]);

  // Guaranteed Defeat Trigger whenever HP reaches 0 during active gameplay
  useEffect(() => {
    if (gameState === 'playing' && player.hp <= 0) {
      const curRun = runStatsRef.current;
      setRunSnapshot({
        outcome: 'defeat',
        kills: curRun.kills,
        bossesSlain: curRun.bossesSlain,
        maxDps: curRun.maxDps,
        goldEarned: curRun.goldEarned,
      });
      setGameState('gameover');
    }
  }, [gameState, player.hp]);

  const addChat = useCallback(
    (
      channel: ChatMessage['channel'],
      sender: string,
      text: string,
      warpTarget?: ChatMessage['warpTarget']
    ) => {
      setChats((prev) => [...prev.slice(-45), { channel, sender, text, warpTarget }]);
      const activeF = chatFilterRef.current;
      const bucket =
        channel === 'combat' ? 'combat' : channel === 'system' ? 'system' : 'chat';
      if (activeF !== 'all' && activeF !== bucket) {
        setUnreadChatCounts((prev) => ({ ...prev, [bucket]: Math.min(99, prev[bucket] + 1) }));
      }
    },
    []
  );

  // --- KaroPay Server-Verified In-Game Billing Flow ---
  const BILLING_ORDER_IDS_STORAGE_KEY = 'aetheria_karopay_order_ids_v1';

  const loadStoredBillingOrderIds = useCallback((): string[] => {
    try {
      const raw = localStorage.getItem(BILLING_ORDER_IDS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((id): id is string => typeof id === 'string' && /^aeth_[a-zA-Z0-9_-]{8,32}$/.test(id))
        .slice(0, 25);
    } catch {
      return [];
    }
  }, []);

  const rememberBillingOrderId = useCallback(
    (orderId: string) => {
      try {
        const existing = loadStoredBillingOrderIds();
        const next = [orderId, ...existing.filter((id) => id !== orderId)].slice(0, 25);
        localStorage.setItem(BILLING_ORDER_IDS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
    },
    [loadStoredBillingOrderIds]
  );

  const fetchBillingConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/billing/config', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setBillingConfig({
        configured: Boolean(data?.configured),
        authMode:
          data?.authMode === 'api_key' || data?.authMode === 'receive_code'
            ? data.authMode
            : 'none',
        catalog: Array.isArray(data?.catalog) && data.catalog.length > 0 ? data.catalog : BILLING_CATALOG,
        manageUrl:
          typeof data?.manageUrl === 'string' && data.manageUrl.startsWith('https://karopay.karon.jp')
            ? data.manageUrl
            : 'https://karopay.karon.jp/subscriptions',
      });
    } catch {}
  }, []);

  const fetchBillingOrders = useCallback(
    async (extraOrderId?: string) => {
      try {
        const stored = loadStoredBillingOrderIds();
        const ids = extraOrderId
          ? [extraOrderId, ...stored.filter((id) => id !== extraOrderId)].slice(0, 25)
          : stored;
        if (ids.length === 0) {
          setBillingOrders([]);
          return;
        }
        const res = await fetch(
          `/api/billing/orders?orderIds=${encodeURIComponent(ids.join(','))}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        const list: BillingOrderRecord[] = Array.isArray(data?.orders) ? data.orders : [];
        setBillingOrders(list);
        setActiveBillingOrder((prev) => {
          if (prev) {
            const refreshed = list.find((o) => o.orderId === prev.orderId);
            if (refreshed && (refreshed.status === 'open' || refreshed.status === 'paying')) {
              return refreshed;
            }
          }
          const latestOpen = list.find((o) => o.status === 'open' || o.status === 'paying');
          return latestOpen || null;
        });
      } catch {}
    },
    [loadStoredBillingOrderIds]
  );

  const handleOpenBillingShop = useCallback(
    (fromMenu: boolean = false) => {
      setReturnToMenuOnBack(fromMenu);
      setMenuOpen(false);
      setActiveModal(null);
      setBillingModalOpen(true);
      fetchBillingConfig();
      fetchBillingOrders();
    },
    [fetchBillingConfig, fetchBillingOrders]
  );

  const handleCreateBillingOrder = useCallback(
    async (productId: string) => {
      setBillingBusyKey(`create:${productId}`);
      setBillingNotice(null);
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (auth.currentUser) {
          try {
            const idToken = await auth.currentUser.getIdToken();
            if (idToken) headers.Authorization = `Bearer ${idToken}`;
          } catch {}
        }
        const res = await fetch('/api/billing/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            productId,
            playerName: playerRef.current.name || '冒険者',
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok || !data?.order) {
          setBillingNotice({
            type: 'error',
            text: data?.error || '決済セッションの作成に失敗しました。',
          });
          return;
        }
        const order = data.order as BillingOrderRecord;
        rememberBillingOrderId(order.orderId);
        setActiveBillingOrder(order);
        setBillingOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
        setBillingNotice({
          type: 'info',
          text: `「${order.productName}」のKaroPay決済セッションを作成しました。「💳 KaroPay決済ページを開く」から支払いを完了し、戻って確認ボタンを押してください。`,
        });
      } catch {
        setBillingNotice({
          type: 'error',
          text: 'サーバーへの接続に失敗しました。通信状況を確認してください。',
        });
      } finally {
        setBillingBusyKey(null);
      }
    },
    [rememberBillingOrderId]
  );

  const handleVerifyBillingOrder = useCallback(
    async (orderId: string) => {
      setBillingBusyKey(`verify:${orderId}`);
      setBillingNotice(null);
      try {
        const res = await fetch(`/api/billing/orders/${encodeURIComponent(orderId)}/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok || !data?.order) {
          setBillingNotice({
            type: 'error',
            text: data?.error || 'KaroPayの決済確認に失敗しました。',
          });
          return;
        }
        const order = data.order as BillingOrderRecord;
        rememberBillingOrderId(order.orderId);
        setBillingOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
        if (order.status === 'open' || order.status === 'paying') {
          setActiveBillingOrder(order);
        } else {
          setActiveBillingOrder((prev) => (prev?.orderId === order.orderId ? null : prev));
        }

        if (data.verified) {
          const product = data.product || getBillingProductById(order.productId);
          if (product) {
            const grant = applyBillingRewardsToPlayer(
              playerRef.current,
              product,
              order.orderId,
              order.subscriptionId
            );
            if (grant.applied) {
              playerRef.current = grant.updatedPlayer;
              setPlayer(grant.updatedPlayer);
              soundFX.playVictory();
              setActiveComboBanner(`💎 KaroPay特典受取！ ${grant.summaryText}`);
              setTimeout(() => setActiveComboBanner(null), 4200);
              addChat('system', 'KaroPay課金', grant.summaryText);
              setBillingNotice({
                type: 'success',
                text: `✅ 決済を確認しました！ ${grant.summaryText}`,
              });
            } else {
              setBillingNotice({
                type: 'info',
                text: grant.summaryText,
              });
            }
          }
        } else if (order.status === 'open' || order.status === 'paying') {
          setBillingNotice({
            type: 'warning',
            text: 'まだKaroPay側で支払いが完了していません。決済ページでお支払い後、もう一度「支払い完了を確認して受け取る」を押してください。',
          });
        } else if (order.status === 'expired') {
          setBillingNotice({
            type: 'error',
            text: 'この決済セッションは有効期限切れです。商品一覧から新しく注文を作成してください。',
          });
        } else if (order.status === 'canceled') {
          setBillingNotice({
            type: 'warning',
            text: 'この注文はキャンセルされています。',
          });
        } else {
          setBillingNotice({
            type: 'error',
            text: `決済の照合に失敗しました（${String(data.reason || 'VERIFY_FAILED')}）。`,
          });
        }
      } catch {
        setBillingNotice({
          type: 'error',
          text: '決済照会中に通信エラーが発生しました。少し待ってから再試行してください。',
        });
      } finally {
        setBillingBusyKey(null);
      }
    },
    [addChat, rememberBillingOrderId]
  );

  const handleCancelBillingOrder = useCallback(async (orderId: string) => {
    setBillingBusyKey(`cancel:${orderId}`);
    setBillingNotice(null);
    try {
      const res = await fetch(`/api/billing/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.order) {
        setBillingNotice({
          type: 'error',
          text: data?.error || '注文の取り消しに失敗しました。',
        });
        return;
      }
      const order = data.order as BillingOrderRecord;
      setBillingOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
      setActiveBillingOrder((prev) => (prev?.orderId === order.orderId ? null : prev));
      setBillingNotice({
        type: 'info',
        text: `注文（${order.productName}）を取り消しました。`,
      });
    } catch {
      setBillingNotice({
        type: 'error',
        text: '注文取り消し中に通信エラーが発生しました。',
      });
    } finally {
      setBillingBusyKey(null);
    }
  }, []);

  // Load KaroPay config on boot & auto-verify if returned from KaroPay Checkout URL
  useEffect(() => {
    fetchBillingConfig();
    fetchBillingOrders();
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const returnedOrderId = (
        params.get('karopay_order') ||
        params.get('client_reference_id') ||
        ''
      ).trim();
      const returnedResult = (params.get('karopay_result') || '').trim();
      if (returnedOrderId && /^aeth_[a-zA-Z0-9_-]{8,32}$/.test(returnedOrderId)) {
        rememberBillingOrderId(returnedOrderId);
        // Clean return query params without reloading the app
        params.delete('karopay_order');
        params.delete('karopay_result');
        params.delete('checkout_session_id');
        params.delete('status');
        params.delete('client_reference_id');
        params.delete('subscription_id');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);

        setBillingModalOpen(true);
        if (returnedResult === 'cancel') {
          setBillingNotice({
            type: 'warning',
            text: 'KaroPayの決済がキャンセルされました。必要に応じて再度お試しください。',
          });
          fetchBillingOrders(returnedOrderId);
        } else {
          // NEVER trust ?status=paid directly; always verify with our backend -> KaroPay GET API
          void handleVerifyBillingOrder(returnedOrderId);
        }
      }
    } catch {}
  }, [fetchBillingConfig, fetchBillingOrders, handleVerifyBillingOrder, rememberBillingOrderId]);

  // Tick timer every 250ms while Just-Dodge counter buff is active
  useEffect(() => {
    if (justDodgeUntilMs <= Date.now()) return;
    const t = window.setInterval(() => {
      const now = Date.now();
      setNowTickMs(now);
      if (now >= justDodgeUntilMs) {
        setJustDodgeUntilMs(0);
      }
    }, 200);
    return () => window.clearInterval(t);
  }, [justDodgeUntilMs]);

  const fetchOnlineRankings = useCallback(async () => {
    setOnlineRankingLoading(true);
    setOnlineRankingError(null);
    try {
      const [brRes, santaRes] = await Promise.all([
        fetch('/api/rankings/boss-rush'),
        fetch('/api/rankings/santa-boss'),
      ]);
      if (brRes.ok) {
        const brJson = await brRes.json();
        if (Array.isArray(brJson.records)) setOnlineBossRushRecords(brJson.records);
        if (Array.isArray(brJson.weeklyRecords)) {
          setOnlineWeeklyBossRushRecords(brJson.weeklyRecords);
        }
        if (Array.isArray(brJson.previousWeekRecords)) {
          setOnlinePreviousWeekBossRushRecords(brJson.previousWeekRecords);
        }
      }
      if (santaRes.ok) {
        const sJson = await santaRes.json();
        if (Array.isArray(sJson.records)) setOnlineSantaRecords(sJson.records);
      }
    } catch {
      setOnlineRankingError('オンラインランキングの取得に失敗しました（再試行してください）。');
    } finally {
      setOnlineRankingLoading(false);
    }
  }, []);

  // Fetch online weekly rankings once when entering gameplay so weekly reward badges stay current
  useEffect(() => {
    if (gameState === 'playing') {
      fetchOnlineRankings();
    }
  }, [gameState, fetchOnlineRankings]);

  const weeklyBossRushStatus = useMemo(
    () =>
      evaluateWeeklyBossRushRewardStatus(player, {
        onlineRecords: onlineBossRushRecords,
        weeklyOnlineRecords: onlineWeeklyBossRushRecords,
        previousWeekOnlineRecords: onlinePreviousWeekBossRushRecords,
        localRecords: bossRushRanking.records,
      }),
    [
      player,
      onlineBossRushRecords,
      onlineWeeklyBossRushRecords,
      onlinePreviousWeekBossRushRecords,
      bossRushRanking.records,
    ]
  );

  const handleClaimWeeklyBossRushReward = useCallback(
    (period: 'current' | 'previous') => {
      const targetStatus =
        period === 'previous'
          ? weeklyBossRushStatus.previousWeek
          : weeklyBossRushStatus.currentWeek;
      const res = claimWeeklyBossRushReward(
        playerRef.current,
        materialsRef.current,
        targetStatus,
        true,
        new Date()
      );
      if (!res.success) {
        addChat('system', 'Ranking', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      materialsRef.current = res.updatedMaterials;
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playVictory();
      addChat('system', 'Ranking', res.message);
      setActiveComboBanner(
        `🏆 週次ランキング報酬獲得！星辰の魔晶石 +${res.crystalsGained}${
          res.titleUnlocked ? ` · 称号≪${res.titleUnlocked}≫` : ''
        }`
      );
      setTimeout(() => setActiveComboBanner(null), 4200);
      setJournal((prev) => {
        let updated = prev;
        if (res.crystalsGained > 0) {
          updated = recordItemCollection(updated, '星辰の魔晶石', res.crystalsGained).state;
        }
        return appendTimelineEvent(updated, 'achievement', res.message);
      });
      if (targetStatus.tier) {
        setWeeklyRewardReveal({
          payload: {
            weekKey: targetStatus.weekKey,
            rank: targetStatus.rank || targetStatus.tier.maxRank,
            tier: targetStatus.tier,
            crystalsGained: res.crystalsGained,
            stonesGained: res.stonesGained,
            goldGained: res.goldGained,
            titleUnlocked: res.titleUnlocked || targetStatus.tier.exclusiveTitle,
            isNewTitle: res.isNewTitle,
            isUpgradeClaim: targetStatus.isUpgradeClaim,
          },
          isPreviewMode: false,
        });
      }
    },
    [weeklyBossRushStatus, addChat]
  );

  const handlePreviewWeeklyReward = useCallback(
    (tier: InfiniteWeeklyRewardTier) => {
      setWeeklyRewardReveal({
        payload: {
          weekKey: weeklyBossRushStatus.resetInfo.weekKey,
          rank: tier.maxRank,
          tier,
          crystalsGained: tier.starlightCrystals,
          stonesGained: tier.stones,
          goldGained: tier.gold,
          titleUnlocked: tier.exclusiveTitle,
          isNewTitle: !isTitleUnlocked(playerRef.current, tier.exclusiveTitle),
          isUpgradeClaim: false,
        },
        isPreviewMode: true,
      });
    },
    [weeklyBossRushStatus.resetInfo.weekKey]
  );

  const advanceDailyMission = useCallback(
    (kind: DailyMissionKind, amount: number = 1) => {
      const nowDate = new Date();
      const prevPlayer = playerRef.current;
      const prevState = ensureDailyMissionState(prevPlayer, nowDate);
      const nextPlayer = recordDailyMissionProgress(prevPlayer, kind, amount, nowDate);
      const nextState = ensureDailyMissionState(nextPlayer, nowDate);
      const missions = getDailyMissionsForDate(nextState.dateKey);
      const newlyCompleted = missions.filter(
        (m) =>
          (prevState.progress[m.id] || 0) < m.target &&
          (nextState.progress[m.id] || 0) >= m.target
      );
      setPlayer((p) => recordDailyMissionProgress(p, kind, amount, nowDate));
      if (newlyCompleted.length > 0) {
        newlyCompleted.forEach((m) => {
          addChat(
            'system',
            'Daily',
            `📅 デイリーミッション【${m.title}】を達成！下部「📅 デイリー」から報酬を受け取れます！`
          );
        });
      }
    },
    [addChat]
  );

  // Live Ops Status (public announcement + operator notices + cashout availability)
  const fetchOpsStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/ops/status', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setOpsStatus({
        announcement: typeof data?.announcement === 'string' ? data.announcement : '',
        cashoutEnabled: data?.cashoutEnabled !== false,
      });
      if (Array.isArray(data?.notices)) {
        setOpsNotices(data.notices as OperatorNotice[]);
      }
    } catch {}
  }, []);

  const handleMarkNoticesRead = useCallback((ids: string[]) => {
    if (!ids.length) return;
    setReadNoticeIds((prev) => {
      const next = Array.from(new Set([...ids, ...prev])).slice(0, 120);
      saveReadNoticeIds(next);
      return next;
    });
  }, []);

  const unreadNoticesCount = useMemo(() => {
    if (opsNotices.length === 0) return 0;
    const readSet = new Set(readNoticeIds);
    return opsNotices.filter((n) => !readSet.has(n.id)).length;
  }, [opsNotices, readNoticeIds]);

  useEffect(() => {
    fetchOpsStatus();
    const checkHiddenAdminEntry = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      if (window.location.hash === '#ops-console' || params.get('ops_console') === '1') {
        setHiddenAdminConsoleOpen(true);
        if (params.get('ops_console') === '1') {
          params.delete('ops_console');
          const nextSearch = params.toString();
          const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
          window.history.replaceState(null, '', cleanUrl);
        }
      }
    };
    checkHiddenAdminEntry();
    window.addEventListener('hashchange', checkHiddenAdminEntry);
    return () => {
      window.removeEventListener('hashchange', checkHiddenAdminEntry);
      if (blindSmokeTimerRef.current) clearTimeout(blindSmokeTimerRef.current);
      if (gimmickAlertTimerRef.current) clearTimeout(gimmickAlertTimerRef.current);
    };
  }, [fetchOpsStatus]);

  // Weekly Missions progress tracker
  const advanceWeeklyMission = useCallback(
    (goalType: WeeklyMissionGoalType, amount: number = 1) => {
      const nowDate = new Date();
      let completedTitles: string[] = [];
      setPlayer((prev) => {
        const res = incrementWeeklyMissionProgress(prev, goalType, amount, nowDate);
        completedTitles = res.newlyCompletedTitles;
        return res.updatedPlayer;
      });
      if (completedTitles.length > 0) {
        completedTitles.forEach((title) => {
          addChat(
            'system',
            'Weekly',
            `📆 ウィークリーミッション【${title}】を達成！「📆 ウィークリー」から報酬とロイヤルパスXPを受け取れます！`
          );
        });
      }
    },
    [addChat]
  );

  const handleClaimWeeklyMission = useCallback(
    (missionId: string) => {
      const res = claimWeeklyMissionReward(playerRef.current, missionId, new Date());
      if (!res.ok) {
        addChat('system', 'Weekly', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      setActiveComboBanner(`📆 ${res.message}`);
      setTimeout(() => setActiveComboBanner(null), 3600);
      addChat('system', 'Weekly', res.message);
    },
    [addChat]
  );

  const handleClaimRoyalPassReward = useCallback(
    (tier: number, track: 'free' | 'royal') => {
      const res = claimRoyalPassTierReward(playerRef.current, tier, track);
      if (!res.ok) {
        addChat('system', 'RoyalPass', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      setActiveComboBanner(`🎖️ ${res.message}`);
      setTimeout(() => setActiveComboBanner(null), 3400);
      addChat('system', 'RoyalPass', res.message);
    },
    [addChat]
  );

  const handleClaimAllRoyalPassRewards = useCallback(() => {
    const res = claimAllRoyalPassRewards(playerRef.current);
    if (res.claimedCount <= 0) {
      addChat('system', 'RoyalPass', '現在受け取れるロイヤルパス報酬はありません。');
      return;
    }
    playerRef.current = res.updatedPlayer;
    setPlayer(res.updatedPlayer);
    soundFX.playVictory();
    setActiveComboBanner(`🎖️ ロイヤルパス報酬を ${res.claimedCount}件 一括受取しました！`);
    setTimeout(() => setActiveComboBanner(null), 3600);
    addChat('system', 'RoyalPass', `🎖️ ロイヤルパス報酬 ${res.claimedCount}件 を一括受取しました！`);
  }, [addChat]);

  const handleOpenRoyalPassPurchase = useCallback(() => {
    setRoyalPassModalOpen(false);
    handleOpenBillingShop(false);
  }, [handleOpenBillingShop]);

  // === Login Bonus, Beginner 7-Day Bonus, Present Box & Operator Compensation Sync ===
  const fetchServerCompensations = useCallback(
    async (silent: boolean = false) => {
      setIsSyncingCompensations(true);
      try {
        const headers: Record<string, string> = {};
        const currentUser = auth?.currentUser;
        if (currentUser) {
          try {
            const idToken = await currentUser.getIdToken();
            if (idToken) headers.Authorization = `Bearer ${idToken}`;
          } catch {}
        }
        const nameParam = encodeURIComponent(playerRef.current.name || '冒険者');
        const res = await fetch(`/api/presents/compensations?playerName=${nameParam}`, {
          headers,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok || !Array.isArray(data.compensations)) {
          return;
        }
        const records = data.compensations as ServerCompensationRecord[];
        const merged = mergeServerCompensationsIntoPresentBox(playerRef.current, records);
        if (merged.newlyAddedCount > 0) {
          playerRef.current = merged.updatedPlayer;
          setPlayer(merged.updatedPlayer);
          if (!silent) {
            soundFX.playVictory();
          }
          addChat(
            'system',
            'PresentBox',
            `運営補填 ${merged.newlyAddedCount}件 がプレゼントボックスに届きました！`
          );
          setActiveComboBanner(
            `運営補填 ${merged.newlyAddedCount}件 がプレゼントボックスに届きました！`
          );
          setTimeout(() => setActiveComboBanner(null), 4000);
        }
      } catch {
      } finally {
        setIsSyncingCompensations(false);
      }
    },
    [addChat]
  );

  const fetchServerCompensationsRef = useRef(fetchServerCompensations);
  fetchServerCompensationsRef.current = fetchServerCompensations;

  useEffect(() => {
    if (gameState !== 'playing') return;
    fetchServerCompensationsRef.current(true);
    const todayKey = getTodayDateKey();
    const nextBeginnerDay = getNextDeliverableBeginnerDay(playerRef.current, todayKey);
    if (nextBeginnerDay !== null) {
      const res = deliverBeginnerLoginDayToPresentBox(playerRef.current, todayKey);
      if (res.ok && res.present && res.dayDef) {
        playerRef.current = res.updatedPlayer;
        setPlayer(res.updatedPlayer);
        addChat(
          'system',
          'LoginBonus',
          `初心者ログインボーナス ${res.dayDef.day}日目（${formatPresentRewardSummary(
            res.present.rewards
          )}）をプレゼントボックスへ送付しました！`
        );
      }
    }
  }, [gameState, player.name, googleUser?.uid, addChat]);

  const handleCompleteDailyRouletteSpin = useCallback(
    (slot: DailyRouletteSlot, dateKey: string) => {
      const res = spinDailyLoginRouletteToPresentBox(
        playerRef.current,
        dateKey,
        Math.random,
        slot
      );
      if (!res.ok || !res.present) return;
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat(
        'system',
        'LoginBonus',
        `毎日ログインルーレット当選【${slot.label}】！ 100G＋報酬をプレゼントボックスへ送付しました。`
      );
      setActiveComboBanner(
        `毎日ログイン当選【${slot.label}】！プレゼントBOXから受け取れます`
      );
      setTimeout(() => setActiveComboBanner(null), 3800);
    },
    [addChat]
  );

  const handleDeliverBeginnerDay = useCallback(
    (dateKey: string) => {
      const res = deliverBeginnerLoginDayToPresentBox(playerRef.current, dateKey);
      if (!res.ok || !res.present || !res.dayDef) return;
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat(
        'system',
        'LoginBonus',
        `初心者ログインボーナス ${res.dayDef.day}日目（${formatPresentRewardSummary(
          res.present.rewards
        )}）をプレゼントボックスへ送付しました！`
      );
    },
    [addChat]
  );

  const handleClaimPresent = useCallback(
    (presentId: string) => {
      const res = claimPresentBoxItem(playerRef.current, presentId);
      if (!res.ok || !res.present) return;
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat(
        'system',
        'PresentBox',
        `「${res.present.title}」を受け取りました！（${res.rewardSummary}）`
      );
    },
    [addChat]
  );

  const handleClaimAllPresents = useCallback(() => {
    const res = claimAllPresentBoxItems(playerRef.current);
    if (res.claimedCount <= 0) {
      addChat('system', 'PresentBox', '現在受け取れるプレゼントはありません。');
      return;
    }
    playerRef.current = res.updatedPlayer;
    setPlayer(res.updatedPlayer);
    soundFX.playVictory();
    setActiveComboBanner(`プレゼント ${res.claimedCount}件 を一括受取しました！`);
    setTimeout(() => setActiveComboBanner(null), 3600);
    addChat(
      'system',
      'PresentBox',
      `プレゼント ${res.claimedCount}件 を一括受取しました！（${formatPresentRewardSummary(
        res.totalRewards
      )}）`
    );
  }, [addChat]);

  const handleSummonCalamityBoss = useCallback(
    (boss: CalamityBossDefinition) => {
      setCalamityBossModalOpen(false);
      setMenuOpen(false);
      setActiveModal(null);
      if (gameState !== 'playing') {
        setGameState('playing');
      }
      const spawned = worldApiRef.current?.spawnCalamityBoss?.(boss.id);
      if (spawned) {
        soundFX.playVictory();
        setActiveComboBanner(`💀 災厄ボスNo.${boss.index}【${boss.name}】降臨！「${boss.tauntLine}」`);
        setTimeout(() => setActiveComboBanner(null), 4200);
        addChat(
          'combat',
          boss.name,
          `💀 災厄ボス（Tier ${boss.tier}）『${boss.name}』を召喚！ギミック：${boss.gimmicks
            .map((g) => BOSS_GIMMICK_META[g].label)
            .join(' / ')}`
        );
      } else {
        addChat('system', 'CalamityBoss', '災厄ボスの召喚に失敗しました。フィールド上で再度お試しください。');
      }
    },
    [addChat, gameState]
  );

  const handleCalamityBossGimmick = useCallback(
    (event: {
      gimmick: BossGimmickType;
      bossId: string;
      bossName: string;
      durationSec: number;
      count?: number;
    }) => {
      const meta = BOSS_GIMMICK_META[event.gimmick];
      if (!meta) return;

      if (event.gimmick === 'mp_drain') {
        setPlayer((p) => {
          const drain = Math.max(12, Math.round(p.maxMp * 0.3));
          return { ...p, mp: Math.max(0, p.mp - drain) };
        });
      }

      if (event.gimmick === 'blind_smoke') {
        setBlindSmokeActive(true);
        if (blindSmokeTimerRef.current) clearTimeout(blindSmokeTimerRef.current);
        blindSmokeTimerRef.current = setTimeout(
          () => setBlindSmokeActive(false),
          Math.max(3000, Math.round(event.durationSec * 1000))
        );
      }

      const detailText =
        event.gimmick === 'random_minion_summon' && event.count
          ? `${meta.alertText}（${event.count}体召喚！）`
          : meta.alertText;

      setActiveGimmickAlert({
        text: detailText,
        bossName: event.bossName,
        gimmick: event.gimmick,
      });
      if (gimmickAlertTimerRef.current) clearTimeout(gimmickAlertTimerRef.current);
      gimmickAlertTimerRef.current = setTimeout(
        () => setActiveGimmickAlert(null),
        Math.max(2600, Math.round(event.durationSec * 1000))
      );

      addChat('combat', event.bossName, `${meta.icon} 【ギミック発動】${detailText}`);
    },
    [addChat]
  );

  const handleDeductCoinsForKaroPay = useCallback(
    (coinAmount: number, cashoutId: string, karopayDollars: number) => {
      setPlayer((p) => ({
        ...p,
        casinoCoins: Math.max(0, (p.casinoCoins || 0) - coinAmount),
      }));
      soundFX.playCatch();
      addChat(
        'system',
        'KaroPay換金',
        `💳 カジノコイン ${coinAmount.toLocaleString()}枚 を KaroPay残高 $${karopayDollars} へ換金申請しました（受付ID: ${cashoutId}）。運営確認後にKaroPayへ送金されます。`
      );
    },
    [addChat]
  );

  const handleClaimCashoutRefund = useCallback(
    (cashoutId: string, coinAmount: number) => {
      const refunded = playerRef.current.refundedCashoutIds || [];
      if (refunded.includes(cashoutId)) {
        addChat('system', 'KaroPay換金', 'この換金申請のコイン返還はすでに完了しています。');
        return;
      }
      setPlayer((p) => {
        const curRefunded = p.refundedCashoutIds || [];
        if (curRefunded.includes(cashoutId)) return p;
        return {
          ...p,
          casinoCoins: (p.casinoCoins || 0) + coinAmount,
          refundedCashoutIds: [...curRefunded, cashoutId],
        };
      });
      soundFX.playGather();
      addChat(
        'system',
        'KaroPay換金',
        `🔄 却下された申請(${cashoutId})のカジノコイン ${coinAmount.toLocaleString()}枚 を返還しました。`
      );
    },
    [addChat]
  );

  const handleTriggerDodge = useCallback(() => {
    if (gameState !== 'playing') return;
    const ok = worldApiRef.current?.triggerDodge?.();
    if (ok) {
      soundFX.playSkill(2);
    }
  }, [gameState]);

  const handleJustDodge = useCallback(
    (attackerName: string) => {
      const now = Date.now();
      const until = now + JUST_DODGE_COUNTER_DURATION_MS;
      justDodgeUntilMsRef.current = until;
      setJustDodgeUntilMs(until);
      setNowTickMs(now);
      setPlayer((prev) => ({
        ...prev,
        mp: Math.min(prev.maxMp, prev.mp + JUST_DODGE_MP_RECOVER),
      }));
      soundFX.playVictory();
      setActiveComboBanner(
        `⚡ JUST DODGE!! ${attackerName}の攻撃を極限回避！ MP+${JUST_DODGE_MP_RECOVER} & 4秒間スキル威力1.5倍！`
      );
      setTimeout(() => setActiveComboBanner(null), 2600);
      addChat(
        'combat',
        'JustDodge',
        `⚡ ジャスト回避成功！（${attackerName}） MP +${JUST_DODGE_MP_RECOVER} 回復 ＆ 次スキル威力 1.5倍（4秒間）！`
      );
    },
    [addChat]
  );

  const handleCycleTargetLock = useCallback(() => {
    if (gameState !== 'playing') return;
    worldApiRef.current?.cycleTargetLock?.();
  }, [gameState]);

  // Automatic World Weather Cycle (rotates every ~75s while playing)
  useEffect(() => {
    if (gameState !== 'playing' || !autoWeatherEnabled) return;
    const weatherTimer = window.setInterval(() => {
      setWeather((prev) => {
        const next = getNextAutoWeather(prev, Math.random());
        const cfg = getWeatherConfig(next);
        addChat(
          'system',
          'Weather',
          `${cfg.icon} ワールドの天候が【${cfg.label}】へ変化しました！（${cfg.effectSummary} / ${cfg.spawnSummary}）`
        );
        return next;
      });
    }, 75000);
    return () => window.clearInterval(weatherTimer);
  }, [gameState, autoWeatherEnabled, addChat]);

  const handleAutoQualityAdjust = useCallback(
    (adj: AutoQualityAdjustment) => {
      setGraphicsQuality(adj.nextQuality);
      const fromLabel = QUALITY_LABELS[adj.prevQuality];
      const toLabel = QUALITY_LABELS[adj.nextQuality];
      const toastId = Date.now();
      setQualityToast({
        id: toastId,
        direction: adj.direction,
        prevQuality: adj.prevQuality,
        nextQuality: adj.nextQuality,
        fps: adj.fps,
      });
      if (qualityToastTimerRef.current) {
        clearTimeout(qualityToastTimerRef.current);
      }
      qualityToastTimerRef.current = setTimeout(() => {
        setQualityToast((cur) => (cur && cur.id === toastId ? null : cur));
      }, 3800);

      if (adj.direction === 'down') {
        addChat(
          'system',
          'Performance',
          `FPS低下 (${adj.fps} FPS) が約3秒続いたため、画質を【${fromLabel} → ${toLabel}】へ1段階自動調整しました。`
        );
      } else {
        addChat(
          'system',
          'Performance',
          `FPS回復 (${adj.fps} FPS) を確認したため、画質を【${fromLabel} → ${toLabel}】へ自動復帰しました。`
        );
      }
    },
    [addChat]
  );

  // Side Combat Log feed helper (both outgoing dealt damage and incoming taken damage — stacked on the side like chat log)
  const pushDamagePopup = useCallback(
    (
      kind: DamagePopupEntry['kind'],
      amount: number,
      label: string
    ) => {
      const id = popupIdCounterRef.current++;
      setDamagePopups((prev) => [
        ...prev.slice(-5),
        { id, kind, amount, label, offsetX: 0, offsetY: 0 },
      ]);
      setTimeout(() => {
        setDamagePopups((prev) => prev.filter((p) => p.id !== id));
      }, 2100);
    },
    []
  );

  const handleDamageDealt = useCallback(
    (damage: number, targetName: string, isCrit: boolean, isPartyAlly?: boolean) => {
      if (isPartyAlly) {
        pushDamagePopup('ally', damage, `仲間連携 → ${targetName}`);
      } else if (isCrit) {
        pushDamagePopup('crit', damage, `CRITICAL! → ${targetName}`);
      } else {
        pushDamagePopup('dealt', damage, targetName);
      }
    },
    [pushDamagePopup]
  );

  const getLocalZoneSnapshot = useCallback(() => {
    const curPos = posRef.current;
    const curP = playerRef.current;
    const inLab = curPos.x < -135 && curPos.z < -135;
    const inInf = !inLab && Math.hypot(curPos.x - 0, curPos.z - -135) <= 22.5;
    const zone: 'overworld' | 'labyrinth' | 'infinite' = inLab
      ? 'labyrinth'
      : inInf
      ? 'infinite'
      : 'overworld';
    return {
      zone,
      labyrinthFloor: curP.labyrinthFloor || 1,
      infiniteFloor: curP.infiniteFloor || 1,
    };
  }, []);

  const handleFetchServerRooms = useCallback(async () => {
    try {
      const resp = await fetch('/api/multiplayer/rooms');
      if (!resp.ok) return;
      const data = await resp.json();
      if (Array.isArray(data?.rooms)) {
        setServerRooms(data.rooms);
      }
    } catch {}
  }, []);

  useEffect(() => {
    remotePeersCountRef.current = remotePeers.length;
  }, [remotePeers.length]);

  // Connect to Real-Time WebSocket Server (/ws) with Room Isolation, Compact Delta Sync & Exponential-Backoff Reconnect
  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pingInterval: ReturnType<typeof setInterval> | null = null;
    let retryDelayMs = 1000;

    const connect = () => {
      if (disposed) return;
      setMultiplayerStatus((prev) => (prev === 'reconnecting' ? 'reconnecting' : 'connecting'));
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(multiplayerRoomId)}`;
      try {
        socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onopen = () => {
          if (disposed) return;
          retryDelayMs = 1000;
          setMultiplayerStatus('connected');
          const curP = playerRef.current;
          const curPos = posRef.current;
          const zoneInfo = getLocalZoneSnapshot();
          const initialSnap = quantizeSnapshot({
            name: curP.name,
            level: curP.level,
            title: curP.activeTitle,
            job: curP.job,
            x: curPos.x,
            y: curPos.y,
            z: curPos.z,
            rotation: curPos.rotation,
            zone: zoneInfo.zone,
            labyrinthFloor: zoneInfo.labyrinthFloor,
            infiniteFloor: zoneInfo.infiniteFloor,
            hp: curP.hp,
            maxHp: curP.maxHp,
          });
          lastSentSyncSnapshotRef.current = initialSnap;
          lastPingSentAtRef.current = Date.now();
          try {
            socket?.send(
              JSON.stringify({
                type: 'join',
                roomId: multiplayerRoomId,
                ...initialSnap,
              })
            );
            socket?.send(JSON.stringify({ t: 'p', ts: lastPingSentAtRef.current }));
          } catch {}
          handleFetchServerRooms();
        };

        socket.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.t === 'b') {
              setRemotePeers((prev) =>
                applyCompactPeerBatch(prev, msg as CompactPeerBatchPacket, selfPeerIdRef.current)
              );
              return;
            }
            if (msg.type === 'init') {
              if (typeof msg.selfId === 'string') {
                setSelfPeerId(msg.selfId);
                selfPeerIdRef.current = msg.selfId;
              }
              if (Array.isArray(msg.peers)) {
                const sid = msg.selfId || selfPeerIdRef.current;
                const filtered = msg.peers.filter((p: RemotePeerState) => p.id !== sid);
                remotePeersCountRef.current = filtered.length;
                setRemotePeers(filtered);
              }
              if (msg.bossState && typeof msg.bossState.bossName === 'string') {
                worldApiRef.current?.syncRemoteBossHp?.(
                  msg.bossState.bossName,
                  Number(msg.bossState.hp),
                  Boolean(msg.bossState.isRaidBoss)
                );
              }
            } else if (msg.type === 'peers' && Array.isArray(msg.peers)) {
              remotePeersCountRef.current = msg.peers.length;
              setRemotePeers(msg.peers);
            } else if ((msg.type === 'peer:joined' || msg.type === 'peer:update') && msg.peer) {
              setRemotePeers((prev) => {
                const next = upsertMultiplayerPeer(
                  prev,
                  msg.peer as RemotePeerState,
                  selfPeerIdRef.current
                );
                remotePeersCountRef.current = next.length;
                return next;
              });
            } else if (msg.type === 'peer:left' && typeof msg.peerId === 'string') {
              setRemotePeers((prev) => {
                const next = removeMultiplayerPeer(prev, msg.peerId);
                remotePeersCountRef.current = next.length;
                return next;
              });
            } else if (msg.type === 'peer:action') {
              worldApiRef.current?.triggerRemoteAction?.(
                Number(msg.x) || 0,
                Number(msg.y) || 0,
                Number(msg.z) || 0,
                Number(msg.colorHex) || 0xf59e0b,
                Number(msg.radius) || 5
              );
            } else if (msg.type === 'peer:emote' && msg.peerId) {
              const nowTs = Date.now();
              setRemotePeers((prev) =>
                prev.map((p) =>
                  p.id === msg.peerId
                    ? { ...p, lastEmote: String(msg.label || ''), lastEmoteAt: nowTs }
                    : p
                )
              );
            } else if (msg.type === 'boss_sync' && typeof msg.bossName === 'string') {
              worldApiRef.current?.syncRemoteBossHp?.(
                msg.bossName,
                Number(msg.hp),
                Boolean(msg.isRaidBoss)
              );
            } else if (msg.type === 'party_invite' && msg.fromName) {
              addChat(
                'party',
                String(msg.fromName),
                `📩 パーティ合流の招待が届きました！ (Lv.${msg.fromLevel || 1} / ルーム:${msg.roomId || multiplayerRoomId})`
              );
              setActiveComboBanner(
                `📩 ${msg.fromName} からパーティ招待が届きました！（メニューのマルチプレイから合流可能）`
              );
              setTimeout(() => setActiveComboBanner(null), 3500);
            } else if (msg.type === 'pong') {
              if (typeof msg.sentAt === 'number') {
                setMultiplayerLatencyMs(Math.max(1, Date.now() - msg.sentAt));
              }
            } else if (msg.type === 'chat' && msg.sender && msg.text) {
              addChat(msg.channel || 'world', msg.sender, msg.text);
            } else if (msg.type === 'compensation:new') {
              fetchServerCompensationsRef.current(false);
            } else if (msg.type === 'peer:callout' && msg.sender) {
              const warpTarget =
                msg.includeWarp && typeof msg.x === 'number' && typeof msg.z === 'number'
                  ? {
                      x: Number(msg.x),
                      z: Number(msg.z),
                      label: `${msg.sender}の現場`,
                      zone: typeof msg.zone === 'string' ? msg.zone : 'overworld',
                    }
                  : undefined;
              addChat(
                'party',
                String(msg.sender),
                `${msg.label ? `【${msg.label}】` : ''}${String(msg.text || '')}`,
                warpTarget
              );
            } else if (
              msg.type === 'pin' &&
              typeof msg.x === 'number' &&
              typeof msg.z === 'number'
            ) {
              const expiresAt =
                typeof msg.expiresAt === 'number' ? msg.expiresAt : Date.now() + 12000;
              const senderName =
                typeof msg.sender === 'string' && msg.sender ? msg.sender : '仲間';
              const incomingPin: RadarPinState = {
                id: String(msg.id || `pin_${Date.now()}`),
                x: msg.x,
                z: msg.z,
                senderName,
                inLabyrinth: Boolean(msg.inLabyrinth),
                expiresAt,
              };
              setActiveRadarPin(incomingPin);
              if (pinExpiryTimerRef.current) clearTimeout(pinExpiryTimerRef.current);
              const remainMs = Math.max(1000, expiresAt - Date.now());
              pinExpiryTimerRef.current = setTimeout(() => {
                setActiveRadarPin((cur) => (cur?.id === incomingPin.id ? null : cur));
              }, remainMs);
              addChat(
                'party',
                senderName,
                `📍 パーティーピンを受信 (${incomingPin.inLabyrinth ? '地下迷宮 ' : ''}X:${Math.round(incomingPin.x)}, Z:${Math.round(incomingPin.z)})`
              );
            }
          } catch {}
        };

        socket.onerror = () => {
          try {
            socket?.close();
          } catch {}
        };
        socket.onclose = () => {
          if (wsRef.current === socket) wsRef.current = null;
          lastSentSyncSnapshotRef.current = null;
          if (disposed) return;
          setMultiplayerStatus('reconnecting');
          const wait = retryDelayMs;
          retryDelayMs = Math.min(8000, retryDelayMs * 2);
          reconnectTimer = setTimeout(connect, wait);
        };
      } catch {
        if (!disposed) {
          setMultiplayerStatus('reconnecting');
          const wait = retryDelayMs;
          retryDelayMs = Math.min(8000, retryDelayMs * 2);
          reconnectTimer = setTimeout(connect, wait);
        }
      }
    };

    connect();

    // Adaptive compact keepalive ping (12s active / 25s background tab)
    pingInterval = setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
      const now = Date.now();
      const targetInterval =
        typeof document !== 'undefined' && document.hidden
          ? WS_OPTIMIZATION_CONSTANTS.CLIENT_HIDDEN_PING_INTERVAL_MS
          : WS_OPTIMIZATION_CONSTANTS.CLIENT_PING_INTERVAL_MS;
      if (now - lastPingSentAtRef.current < targetInterval) return;
      lastPingSentAtRef.current = now;
      try {
        wsRef.current.send(JSON.stringify({ t: 'p', ts: now }));
      } catch {}
    }, 4000);

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingInterval) clearInterval(pingInterval);
      if (socket) {
        try {
          socket.close();
        } catch {}
      }
      if (wsRef.current === socket) wsRef.current = null;
    };
  }, [multiplayerRoomId, addChat, getLocalZoneSnapshot, handleFetchServerRooms]);

  const handleStartGame = useCallback(
    (registeredPlayerName?: string) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const cur = playerRef.current;
      const check = validatePlayerName(registeredPlayerName ?? cur.name);
      const finalName = check.valid ? check.sanitized : cur.name || '冒険者';
      const nextPlayer: PlayerState = {
        ...cur,
        name: finalName,
        nameRegistered: true,
      };
      playerRef.current = nextPlayer;
      setPlayer(nextPlayer);
      saveAutosaveSnapshot({
        player: nextPlayer,
        materials: materialsRef.current,
        difficulty: difficultyRef.current,
      });

      const currentUser = auth?.currentUser;
      if (currentUser) {
        void currentUser
          .getIdToken()
          .then((token) =>
            syncGoogleProfileToServer(
              {
                uid: currentUser.uid,
                email: currentUser.email,
                displayName: currentUser.displayName,
              },
              token,
              { registeredPlayerName: finalName, recordLogin: false }
            )
          )
          .catch(() => {});
      }

      addChat('system', 'System', `冒険者「${finalName}」としてサンクチュアリ平原へ接続しました！`);
      setGameState('playing');
      setRunSnapshot(null);
    },
    [addChat, syncGoogleProfileToServer]
  );

  const handleRestartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const curRun = runStatsRef.current;
    const curPlayer = playerRef.current;
    if (curRun.kills > 0 || curRun.goldEarned > 0 || gatherCountRef.current > 0) {
      setJournal((j) =>
        recordPastRun(j, {
          outcome: 'session',
          kills: curRun.kills,
          bossesSlain: curRun.bossesSlain,
          maxDps: curRun.maxDps,
          maxCombo: highestComboRef.current,
          goldEarned: curRun.goldEarned,
          gathers: gatherCountRef.current,
          weaponLv: curPlayer.weaponLv,
          activeTitle: curPlayer.activeTitle,
        })
      );
    }
    setPlayer({
      ...createInitialPlayerState(),
      name: curPlayer.name,
      nameRegistered: curPlayer.nameRegistered,
      linkedGoogleAccount: curPlayer.linkedGoogleAccount ?? null,
    });
    setRunStats({ kills: 0, bossesSlain: 0, maxDps: 0, goldEarned: 0 });
    setActiveModal(null);
    setMenuOpen(false);
    setRunSnapshot(null);
    comboCountRef.current = 0;
    setComboCount(0);
    setHighestCombo(0);
    setGatherCount(0);
    setDps(0);
    setSkillCooldowns({});
    setCommandSequence([]);
    worldApiRef.current?.resetWorld();
    setGameState('playing');
  }, []);

  // Silent internal rapid-input guard (no user-facing output)
  const combatRapidGuardRef = useRef<RapidInputGuard>(new RapidInputGuard());
  const domRapidGuardRef = useRef<RapidInputGuard>(new RapidInputGuard());
  const lastDomInputTrustedRef = useRef<{ trusted: boolean; ts: number }>({
    trusted: true,
    ts: 0,
  });
  const lastSilentReportSentRef = useRef<Record<'auto_clicker_tool' | 'rate_limit_exceeded', number>>({
    auto_clicker_tool: 0,
    rate_limit_exceeded: 0,
  });

  const sendSilentInputReport = useCallback(
    (report: Omit<AntiCheatClientReportPayload, 'playerName'>) => {
      const now = Date.now();
      const lastAt = lastSilentReportSentRef.current[report.violationType] || 0;
      if (now - lastAt < REPORT_DEBOUNCE_MS) return;
      lastSilentReportSentRef.current[report.violationType] = now;

      const payload: AntiCheatClientReportPayload = {
        ...report,
        playerName: playerRef.current.name || '冒険者',
      };

      void (async () => {
        try {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (auth?.currentUser) {
            const idToken = await auth.currentUser.getIdToken().catch(() => null);
            if (idToken) {
              headers.Authorization = `Bearer ${idToken}`;
            }
          }
          await fetch('/api/telemetry/input-check', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            keepalive: true,
          });
        } catch {
          // Silently ignore network errors
        }
      })();
    },
    []
  );

  useEffect(() => {
    if (gameState !== 'playing' || hiddenAdminConsoleOpen) return;

    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const handleDomInput = (actionType: string, e: Event) => {
      const trusted = Boolean(e.isTrusted);
      lastDomInputTrustedRef.current = { trusted, ts: Date.now() };
      const res = domRapidGuardRef.current.recordInput(actionType, trusted);
      if (res.report) {
        sendSilentInputReport(res.report);
      }
      if (!res.allowed) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onPointerDownCapture = (e: PointerEvent) => {
      if (isEditableTarget(e.target)) return;
      handleDomInput('pointer_tap', e);
    };

    const onKeyDownCapture = (e: KeyboardEvent) => {
      if (e.repeat || isEditableTarget(e.target)) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      handleDomInput('key_press', e);
    };

    const onClickCapture = (e: MouseEvent) => {
      // Only capture synthetic script clicks here to avoid double-counting genuine pointerdown+click
      if (e.isTrusted || isEditableTarget(e.target)) return;
      handleDomInput('synthetic_click', e);
    };

    window.addEventListener('pointerdown', onPointerDownCapture, true);
    window.addEventListener('keydown', onKeyDownCapture, true);
    window.addEventListener('click', onClickCapture, true);

    // Prevent accidental iOS Safari pinch-zoom gestures during multi-touch 3D gameplay
    const onIOSGesture = (e: Event) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };
    document.addEventListener('gesturestart', onIOSGesture, { passive: false });
    document.addEventListener('gesturechange', onIOSGesture, { passive: false });

    return () => {
      window.removeEventListener('pointerdown', onPointerDownCapture, true);
      window.removeEventListener('keydown', onKeyDownCapture, true);
      window.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('gesturestart', onIOSGesture);
      document.removeEventListener('gesturechange', onIOSGesture);
    };
  }, [gameState, hiddenAdminConsoleOpen, sendSilentInputReport]);

  // Unified Skill & 0-Cooldown Normal Attack + Command Combo Detection
  const useSkill = useCallback(
    (skill: SkillDefinition) => {
      if (gameState !== 'playing') return;
      const p = playerRef.current;
      if (p.hp <= 0) return;

      const recentDom = lastDomInputTrustedRef.current;
      const isTrustedInput = Date.now() - recentDom.ts <= 80 ? recentDom.trusted : true;
      const guardRes = combatRapidGuardRef.current.recordInput(
        skill.id === NORMAL_ATTACK_SKILL.id ? 'normal_attack' : `skill_${skill.key}`,
        isTrustedInput
      );
      if (guardRes.report) {
        sendSilentInputReport(guardRes.report);
      }
      if (!guardRes.allowed) {
        return;
      }

      const effStats = getEffectiveSkillStats(p, skill);
      const isNormalAttack = skill.id === NORMAL_ATTACK_SKILL.id;
      const cooldownKey = isNormalAttack ? 'normal' : skill.key;

      // Enforce skill cooldown (Normal attack 'E' has dedicated 0.5s cooldown key 'normal')
      if (effStats.cooldownSec > 0) {
        const rem = skillCooldownsRef.current[cooldownKey] || 0;
        if (rem > 0) {
          if (!isNormalAttack) {
            addChat(
              'system',
              'Cooldown',
              `【${skill.fullName}】はクールタイム中です (残り ${rem.toFixed(1)} 秒)`
            );
          }
          return;
        }
      }

      // Check MP sufficiency and consume MP
      if (p.mp < effStats.mpCost) {
        addChat(
          'system',
          'MP不足',
          `【${skill.fullName}】の発動には MP ${effStats.mpCost} が必要です！(現在 MP: ${p.mp} / 通常攻撃または霊水・村長の祝福で回復)`
        );
        return;
      }

      if (effStats.cooldownSec > 0) {
        setSkillCooldowns((prev) => ({ ...prev, [cooldownKey]: effStats.cooldownSec }));
      }

      const nextCombo = comboCountRef.current + 1;
      comboCountRef.current = nextCombo;
      setComboCount(nextCombo);
      if (nextCombo > highestComboRef.current) {
        setHighestCombo(nextCombo);
      }

      const activeWeather = weatherRef.current;
      const { damage: rawSkillDmg, weatherBonusLabel } = calculateSkillDamage(
        p,
        skill,
        nextCombo,
        bossHudRef.current.isStaggered,
        activeWeather
      );
      const justDodgeEval = evaluateJustDodgeCounter(
        justDodgeUntilMsRef.current,
        Date.now()
      );
      const coopAtkMult = coopLinkBonusRef.current.atkMultiplier;
      const astralCombat = computeConstellationBonuses(p);
      const bossBonusMult =
        bossHudRef.current.active && astralCombat.bossDamagePct > 0
          ? 1 + astralCombat.bossDamagePct / 100
          : 1;
      const critChance = computeTotalCrit(p);
      const isAstralCrit = Math.random() * 100 < critChance;
      const critBonusMult = isAstralCrit
        ? 1 + astralCombat.critDamagePct / 100
        : 1;
      const damage = Math.round(
        rawSkillDmg *
          justDodgeEval.skillDamageMultiplier *
          coopAtkMult *
          bossBonusMult *
          critBonusMult
      );
      if (isAstralCrit && astralCombat.hasAstralEchoKeystone) {
        pushDamagePopup('crit', Math.round(damage * 0.22), '星辰追撃!');
      }
      if (justDodgeEval.active) {
        justDodgeUntilMsRef.current = 0;
        setJustDodgeUntilMs(0);
        pushDamagePopup('combo', damage, '⚡ ジャスト回避カウンター 1.5×!');
      }
      const weatherSkillBonus = getWeatherSkillBonus(activeWeather, skill.id);
      const adjustedHeal = effStats.healAmount
        ? Math.round(effStats.healAmount * weatherSkillBonus.healMultiplier)
        : 0;
      const adjustedStagger = Math.round(
        effStats.staggerDmg * weatherSkillBonus.staggerMultiplier
      );

      // Deduct MP & apply optional weather-boosted skill heal
      setPlayer((prev) => ({
        ...prev,
        mp: Math.max(0, prev.mp - effStats.mpCost),
        hp: adjustedHeal
          ? Math.min(prev.maxHp, prev.hp + adjustedHeal)
          : prev.hp,
      }));

      const res = worldApiRef.current?.triggerSkill(
        skill.colorHex,
        effStats.radius,
        damage,
        adjustedStagger
      );
      soundFX.playSkill(Number(skill.key) || 1);

      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        remotePeersCountRef.current > 0
      ) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'action',
              x: quantizeCoord(posRef.current.x),
              y: quantizeCoord(posRef.current.y),
              z: quantizeCoord(posRef.current.z),
              colorHex: skill.colorHex,
              radius: Math.round(effStats.radius * 10) / 10,
            })
          );
          if (res && res.totalDamageDealt > 0 && bossHudRef.current.active) {
            wsRef.current.send(
              JSON.stringify({
                type: 'coop_boss_hit',
                bossName: bossHudRef.current.name,
                damage: Math.round(res.totalDamageDealt),
                bossHp: Math.max(0, Math.round(bossHudRef.current.hp - res.totalDamageDealt)),
                maxHp: Math.round(bossHudRef.current.maxHp),
                isRaidBoss: Boolean(bossHudRef.current.isRaidBoss),
              })
            );
          }
        } catch {}
      }

      setDps(damage);
      if (damage > runStatsRef.current.maxDps) {
        setRunStats((s) => ({ ...s, maxDps: Math.max(s.maxDps, damage) }));
      }
      setJournal((j) => {
        if (damage <= j.lifetime.bestDps && nextCombo <= j.lifetime.bestCombo) {
          return j;
        }
        return {
          ...j,
          lifetime: {
            ...j.lifetime,
            bestDps: Math.max(j.lifetime.bestDps, damage),
            bestCombo: Math.max(j.lifetime.bestCombo, nextCombo),
          },
        };
      });

      const hitNote =
        res && res.hitCount > 0 ? `${res.hitCount}体にヒット！` : '周囲を薙ぎ払った！';
      const weatherTag = weatherBonusLabel ? ` [${weatherBonusLabel}]` : '';
      const healTag = adjustedHeal > 0 ? ` / HP+${adjustedHeal}回復` : '';
      const lvTag = effStats.level > 1 ? ` Lv.${effStats.level}` : '';
      addChat(
        'combat',
        'Skill',
        `【${skill.fullName}${lvTag}】${effStats.mpCost > 0 ? `(MP-${effStats.mpCost}) ` : '(CT0秒) '}発動！ ${damage} ダメージ${healTag}${weatherTag} (${hitNote} / ${nextCombo} Combo)`
      );

      // Sliding Command Input Buffer for Rapid-Mash & Command Techniques
      const inputToken = skill.id === 'normal_strike' ? 'ATK' : skill.key;
      const nextSeq = [...commandSeqRef.current.slice(-3), inputToken];
      commandSeqRef.current = nextSeq;
      setCommandSequence(nextSeq);
      if (commandResetTimerRef.current) {
        clearTimeout(commandResetTimerRef.current);
      }
      commandResetTimerRef.current = setTimeout(() => {
        commandSeqRef.current = [];
        setCommandSequence([]);
      }, 2400);

      // Check if last 3 inputs match a Command Combo Technique
      const tail3 = nextSeq.slice(-3);
      if (tail3.length === 3) {
        const matchedCombo = COMMAND_COMBOS.find(
          (c) =>
            c.sequence[0] === tail3[0] &&
            c.sequence[1] === tail3[1] &&
            c.sequence[2] === tail3[2]
        );
        if (matchedCombo) {
          const comboRem = skillCooldownsRef.current[matchedCombo.id] || 0;
          if (comboRem <= 0) {
            setSkillCooldowns((prev) => ({
              ...prev,
              [matchedCombo.id]: matchedCombo.cooldownSec,
            }));
            commandSeqRef.current = [];
            setCommandSequence([]);
            const comboWeather = getWeatherSkillBonus(activeWeather, matchedCombo.id);
            const comboDmg = Math.round(
              (matchedCombo.baseDmg + Math.round(damage * 1.45)) * comboWeather.damageMultiplier
            );
            const comboStagger = Math.round(
              matchedCombo.staggerDmg * comboWeather.staggerMultiplier
            );
            worldApiRef.current?.triggerSkill(
              matchedCombo.colorHex,
              matchedCombo.radius,
              comboDmg,
              comboStagger
            );
            pushDamagePopup('combo', comboDmg, `秘技【${matchedCombo.name}】`);
            setActiveComboBanner(
              `⚡ コマンド秘技発動：【${matchedCombo.name}】(${comboDmg} DMG${comboWeather.bonusLabel ? ` · ${comboWeather.bonusLabel}` : ''}!)`
            );
            setTimeout(() => setActiveComboBanner(null), 2200);
            addChat(
              'combat',
              'CommandArts',
              `★ コマンド秘技【${matchedCombo.name}】(${matchedCombo.sequence.join('→')}) 炸裂！ 追加 ${comboDmg} ダメージ！${comboWeather.bonusLabel ? ` [${comboWeather.bonusLabel}]` : ''}`
            );
          }
        }
      }
    },
    [gameState, addChat, pushDamagePopup, sendSilentInputReport]
  );

  const handleNormalAttack = useCallback(() => {
    useSkill(NORMAL_ATTACK_SKILL);
  }, [useSkill]);

  // Monster Encounter Callback
  const handleMonsterEncounter = useCallback(
    (archetype: EnemyCombatArchetype, name: string) => {
      const resolved = resolveMonsterArchetypeFromName(name) || (archetype as MonsterArchetype);
      setJournal((prev) => {
        const res = recordMonsterEncounter(prev, resolved);
        if (res.isFirstDiscovery) {
          addChat(
            'system',
            'Journal',
            `【モンスター図鑑】新モンスター『${res.monsterName}』を図鑑に登録しました！`
          );
        }
        return res.state;
      });
    },
    [addChat]
  );

  // Monster Kill Callback (Supports Raid Boss, Santa Event Boss, Infinite Boss-Rush Dungeon, 1st & 2nd 30-Floor Labyrinths, Mini-Boss, and Rebalanced Equipment Drops)
  const handleMonsterKill = useCallback(
    (
      mName: string,
      isBoss: boolean,
      archetype?: EnemyCombatArchetype,
      infiniteFloor?: number,
      labyrinthFloor?: number,
      isMiniBoss?: boolean,
      isSecondLabyrinth?: boolean,
      calamityBossId?: string
    ) => {
      const calamityBossDef = calamityBossId ? getCalamityBossById(calamityBossId) : undefined;
      const resolvedArchetype = (resolveMonsterArchetypeFromName(mName) ||
        archetype ||
        'goblin') as MonsterArchetype;
      const bonus = calculatePartyBonus(partyRef.current.length);
      const diffMult =
        (DIFFICULTY_TIERS.find((d) => d.id === difficultyRef.current) || DIFFICULTY_TIERS[1])
          .rewardMult;
      const isRaidBoss = resolvedArchetype === 'raid_boss';
      const isSantaBoss = resolvedArchetype === 'santa_boss';
      const isNamahageBoss = resolvedArchetype === 'namahage_boss';
      const isInfiniteBoss = Boolean(isBoss && infiniteFloor && infiniteFloor >= 1);
      const isLabyrinthMonster = Boolean(labyrinthFloor && labyrinthFloor >= 1);
      const raidCfg = isRaidBoss
        ? getRaidBossRankConfig(playerRef.current.raidBossRank || 'E')
        : null;
      const floorCfg = isInfiniteBoss
        ? getInfiniteBossFloorConfig(infiniteFloor!)
        : null;
      const labCfg = isLabyrinthMonster
        ? isSecondLabyrinth
          ? getSecondLabyrinthFloorConfig(labyrinthFloor!)
          : getLabyrinthFloorConfig(labyrinthFloor!)
        : null;
      const miniBossCfg =
        isLabyrinthMonster && isMiniBoss ? getLabyrinthMiniBossConfig(labyrinthFloor!) : null;
      const isDungeonElite =
        mName.includes('深淵') || mName.includes('氷晶') || isLabyrinthMonster;
      const baseGold = calamityBossDef
        ? calamityBossDef.goldReward
        : isNamahageBoss
        ? NAMAHAGE_BOSS_CONFIG.goldReward
        : isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.goldReward
        : isRaidBoss
        ? Math.round(RAID_BOSS_CONFIG.goldReward * (raidCfg?.rewardMult || 1))
        : floorCfg
        ? floorCfg.goldReward
        : miniBossCfg
        ? Math.round(miniBossCfg.goldReward * (isSecondLabyrinth ? 1.35 : 1))
        : labCfg && isBoss
        ? labCfg.goldReward
        : isBoss
        ? 2500
        : isDungeonElite
        ? 280
        : 175;
      const coopLink = coopLinkBonusRef.current;
      const astralKillBonuses = computeConstellationBonuses(playerRef.current);
      const weeklyKillMods = getWeeklyDayModifiers();
      const vipGoldBonusPct = playerRef.current.vipPass?.active
        ? playerRef.current.vipPass.goldBonusPct
        : 0;
      const rawGainGold = isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.goldReward
        : Math.round(
            baseGold *
              bonus.goldMultiplier *
              coopLink.goldMultiplier *
              diffMult *
              weeklyKillMods.goldMultiplier *
              (1 + astralKillBonuses.goldGainPct / 100)
          );
      const gainGold = applyVipRewardBonus(rawGainGold, vipGoldBonusPct);
      const gainStones = calamityBossDef
        ? calamityBossDef.stoneReward
        : isNamahageBoss
        ? NAMAHAGE_BOSS_CONFIG.stoneReward
        : isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.stoneReward
        : isRaidBoss
        ? Math.max(1, Math.round(RAID_BOSS_CONFIG.stoneReward * (raidCfg?.rewardMult || 1)))
        : floorCfg
        ? floorCfg.stoneReward
        : miniBossCfg
        ? miniBossCfg.stoneReward + (isSecondLabyrinth ? 1 : 0)
        : labCfg && isBoss
        ? labCfg.stoneReward
        : isBoss
        ? 5
        : isDungeonElite
        ? 2
        : 1;
      const gainShards = calamityBossDef
        ? calamityBossDef.shardReward
        : isNamahageBoss
        ? NAMAHAGE_BOSS_CONFIG.shardReward
        : isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.shardReward
        : isRaidBoss
        ? Math.max(1, Math.round(RAID_BOSS_CONFIG.shardReward * (raidCfg?.rewardMult || 1)))
        : floorCfg
        ? floorCfg.shardReward
        : miniBossCfg
        ? miniBossCfg.shardReward + (isSecondLabyrinth ? 1 : 0)
        : labCfg && isBoss
        ? labCfg.shardReward
        : isBoss
        ? 3
        : 0;
      const gainMedals = isRaidBoss
        ? Math.max(1, Math.round(RAID_BOSS_CONFIG.medalReward * (raidCfg?.rewardMult || 1)))
        : calamityBossDef
        ? calamityBossDef.tier * 2
        : isNamahageBoss
        ? 5
        : isSantaBoss
        ? 4
        : 0;
      const gainCasinoCoins = calamityBossDef
        ? calamityBossDef.casinoCoinReward
        : isNamahageBoss
        ? NAMAHAGE_BOSS_CONFIG.casinoCoinReward
        : isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.casinoCoinReward
        : 0;
      const gainRoyalPassXp = calamityBossDef
        ? calamityBossDef.royalPassXp
        : isRaidBoss || isInfiniteBoss || isNamahageBoss || isSantaBoss
        ? 45
        : isBoss
        ? 35
        : isMiniBoss
        ? 18
        : 8;
      const gainFulfillment = calamityBossDef
        ? 14 + calamityBossDef.tier * 4
        : isNamahageBoss
        ? 18
        : isSantaBoss
        ? 15
        : isRaidBoss
        ? Math.round(RAID_BOSS_CONFIG.fulfillmentReward * (raidCfg?.rewardMult || 1))
        : miniBossCfg
        ? 5
        : isBoss
        ? 10
        : 2;

      const baseExp = calamityBossDef
        ? calamityBossDef.expReward
        : isNamahageBoss
        ? NAMAHAGE_BOSS_CONFIG.expReward
        : isSantaBoss
        ? CHRISTMAS_BOSS_CONFIG.expReward
        : isRaidBoss
        ? Math.round(650 * (raidCfg?.rewardMult || 1))
        : isInfiniteBoss
        ? 140 + (infiniteFloor || 1) * 35
        : miniBossCfg
        ? 95 + (labyrinthFloor || 1) * (isSecondLabyrinth ? 24 : 18)
        : isLabyrinthMonster && isBoss
        ? 160 + (labyrinthFloor || 1) * (isSecondLabyrinth ? 38 : 30)
        : isBoss
        ? 450
        : isDungeonElite
        ? 65
        : resolvedArchetype === 'golem' ||
          resolvedArchetype === 'magma_golem' ||
          resolvedArchetype === 'crystal_wyrm' ||
          resolvedArchetype === 'snow_yeti'
        ? 60
        : resolvedArchetype === 'mage' ||
          resolvedArchetype === 'dark_mage_staff' ||
          resolvedArchetype === 'frost_knight_lance' ||
          resolvedArchetype === 'orc_halberdier'
        ? 48
        : 35;
      const vipExpBonusPct = playerRef.current.vipPass?.active
        ? playerRef.current.vipPass.expBonusPct
        : 0;
      const gainExp = applyVipRewardBonus(
        Math.round(
          baseExp *
            bonus.expMultiplier *
            coopLink.expMultiplier *
            (1 + astralKillBonuses.expGainPct / 100)
        ),
        vipExpBonusPct
      );

      if (miniBossCfg) {
        soundFX.playVictory();
        setActiveComboBanner(
          `⚔️ 【${isSecondLabyrinth ? '第二迷宮' : '地下迷宮'} B${labyrinthFloor}F 小ボス討伐】${mName} 撃破！ (+${gainGold.toLocaleString()} G / 魔石+${gainStones} / 結晶+${gainShards})`
        );
        setTimeout(() => setActiveComboBanner(null), 3000);
      }

      // Handle 1st & 2nd 30-Floor Labyrinth wave kill progression
      if (isLabyrinthMonster && labCfg) {
        const curLabF = labyrinthFloor!;
        if (isSecondLabyrinth) {
          const prevKills = secondLabyrinthFloorKillsRef.current;
          const nextWaveKills = prevKills + 1;
          secondLabyrinthFloorKillsRef.current = nextWaveKills;
          setSecondLabyrinthFloorKills(nextWaveKills);
          if (prevKills < labCfg.guardianCount && nextWaveKills >= labCfg.guardianCount) {
            const isFinalFloor = curLabF >= SECOND_LABYRINTH_TOTAL_FLOORS;
            const clearGold = applyWeeklyGoldBonus(labCfg.goldReward).totalGold;
            setPlayer((p) => ({
              ...p,
              gold: p.gold + clearGold,
              stones: p.stones + labCfg.stoneReward,
              equipShards: (p.equipShards || 0) + labCfg.shardReward,
              fulfillmentPts: (p.fulfillmentPts || 0) + labCfg.fulfillmentReward,
              hp: p.hp > 0 ? Math.min(p.maxHp, p.hp + 280) : 0,
              mp: Math.min(p.maxMp, p.mp + 95),
            }));
            soundFX.playVictory();
            setActiveComboBanner(
              isFinalFloor
                ? `👑 【地下ダンジョン・第二迷宮】B${SECOND_LABYRINTH_TOTAL_FLOORS}F 最深部ボス撃破！北奥ポータルから完全制覇しよう！`
                : `🕯️ 【地下ダンジョン・第二迷宮】B${curLabF}F 守護者制圧！(+${clearGold.toLocaleString()}G) 北奥の階段から B${curLabF + 1}F へ進もう！`
            );
            setTimeout(() => setActiveComboBanner(null), 3400);
            addChat(
              'system',
              'SecondLabyrinth',
              isFinalFloor
                ? `👑 地下ダンジョン・第二迷宮 B${SECOND_LABYRINTH_TOTAL_FLOORS}F 最深部を制圧しました！北奥のポータルに入ると全${SECOND_LABYRINTH_TOTAL_FLOORS}階層制覇です！`
                : `🕯️ 地下ダンジョン・第二迷宮 B${curLabF}F 守護者(${labCfg.guardianCount}体)を制圧！北奥の階段ポータルから B${curLabF + 1}F へ進めます！`
            );
          }
        } else {
          const prevKills = labyrinthFloorKillsRef.current;
          const nextWaveKills = prevKills + 1;
          labyrinthFloorKillsRef.current = nextWaveKills;
          setLabyrinthFloorKills(nextWaveKills);
          if (prevKills < labCfg.guardianCount && nextWaveKills >= labCfg.guardianCount) {
            const isFinalFloor = curLabF >= LABYRINTH_TOTAL_FLOORS;
            const clearGold = applyWeeklyGoldBonus(labCfg.goldReward).totalGold;
            setPlayer((p) => ({
              ...p,
              gold: p.gold + clearGold,
              stones: p.stones + labCfg.stoneReward,
              equipShards: (p.equipShards || 0) + labCfg.shardReward,
              fulfillmentPts: (p.fulfillmentPts || 0) + labCfg.fulfillmentReward,
              hp: p.hp > 0 ? Math.min(p.maxHp, p.hp + 250) : 0,
              mp: Math.min(p.maxMp, p.mp + 85),
            }));
            soundFX.playVictory();
            setActiveComboBanner(
              isFinalFloor
                ? `👑 B${LABYRINTH_TOTAL_FLOORS}F 最深部ボス撃破！ 北奥の階段を登って頂上ポータルから完全制覇しよう！ (+${clearGold.toLocaleString()}G)`
                : `✨ B${curLabF}F 守護者制圧！(+${clearGold.toLocaleString()}G) 北奥の階段を登って B${curLabF + 1}F へ進もう！`
            );
            setTimeout(() => setActiveComboBanner(null), 3400);
            addChat(
              'system',
              'Labyrinth',
              isFinalFloor
                ? `👑 B${LABYRINTH_TOTAL_FLOORS}F 最深部の守護者を撃破しました！北奥の階段を登って頂上ポータルに入ると全${LABYRINTH_TOTAL_FLOORS}階層制覇となります！`
                : `✨ B${curLabF}F 守護者(${labCfg.guardianCount}体)を制圧しました！北奥の階段を登って頂上ポータルに入ると B${curLabF + 1}F へ進みます！`
            );
          }
        }
      }

      const expPreview = awardPlayerExp(playerRef.current, gainExp);
      if (expPreview.levelsGained > 0 && expPreview.message) {
        soundFX.playVictory();
        addChat('system', 'LevelUp', expPreview.message);
        if (expPreview.unlockedMilestones.length > 0) {
          setActiveComboBanner(`🎉 Lv.${expPreview.updatedPlayer.level} 到達！ ${expPreview.unlockedMilestones.join(' / ')}`);
          setTimeout(() => setActiveComboBanner(null), 3600);
        }
      }

      const rolledMapDrop = rollTreasureMapDrop(
        playerRef.current,
        isBoss || isRaidBoss || isInfiniteBoss || isSantaBoss || isNamahageBoss
          ? 'boss'
          : isMiniBoss || isDungeonElite
          ? 'elite'
          : 'normal'
      );
      if (rolledMapDrop) {
        addChat(
          'system',
          '秘宝古地図',
          `古地図ドロップ！『${TREASURE_MAP_META[rolledMapDrop].name}』を1枚入手しました！（[T] 星見の天文台から探索可能）`
        );
      }

      // Skill Book Drop Roll: Normal 1%, Boss 5%, Raid Boss 7%, Infinite Boss Rush 0% (never drops)
      const isInInfiniteBossRush = Boolean(infiniteFloor && infiniteFloor >= 1);
      const isBossForSkillBook = Boolean(
        isBoss || isRaidBoss || isSantaBoss || isNamahageBoss || calamityBossDef || isMiniBoss
      );
      const droppedSkillBook = rollSkillBookDrop({
        isInfiniteBoss: isInInfiniteBossRush,
        isRaidBoss,
        isBoss: isBossForSkillBook,
      });
      if (droppedSkillBook) {
        soundFX.playVictory();
        addChat(
          'system',
          'SkillBook',
          `📖 スキルブック獲得！『${droppedSkillBook.bookName}』(${droppedSkillBook.rarity}) をドロップしました！MENUのスキル画面から習得できます！`
        );
        setActiveComboBanner(`📖 スキルブック入手！ ${droppedSkillBook.bookName}`);
        setTimeout(() => setActiveComboBanner(null), 3500);
      }

      setPlayer((p) => {
        const nextFloor = isInfiniteBoss ? infiniteFloor! + 1 : p.infiniteFloor || 1;
        const nextHighest = isInfiniteBoss
          ? Math.max(p.highestInfiniteFloor || 1, nextFloor)
          : p.highestInfiniteFloor || 1;
        const killHealExtra =
          astralKillBonuses.killHealPct > 0
            ? Math.round((p.maxHp * astralKillBonuses.killHealPct) / 100)
            : 0;
        let withRewards: PlayerState = {
          ...p,
          gold: p.gold + gainGold,
          stones: p.stones + gainStones,
          equipShards: (p.equipShards || 0) + gainShards,
          guildMedals: (p.guildMedals || 0) + gainMedals,
          casinoCoins: (p.casinoCoins || 0) + gainCasinoCoins,
          santaBossDefeatedCount:
            (p.santaBossDefeatedCount || 0) + (isSantaBoss ? 1 : 0),
          namahageBossDefeatedCount:
            (p.namahageBossDefeatedCount || 0) + (isNamahageBoss ? 1 : 0),
          infiniteFloor: nextFloor,
          highestInfiniteFloor: nextHighest,
          fulfillmentPts: (p.fulfillmentPts || 0) + gainFulfillment,
          defeatedCalamityBossIds: calamityBossDef
            ? {
                ...(p.defeatedCalamityBossIds || {}),
                [calamityBossDef.id]:
                  ((p.defeatedCalamityBossIds || {})[calamityBossDef.id] || 0) + 1,
              }
            : p.defeatedCalamityBossIds,
          hp:
            p.hp > 0
              ? Math.min(
                  p.maxHp,
                  p.hp +
                    killHealExtra +
                    (calamityBossDef
                      ? 420
                      : isNamahageBoss
                      ? 520
                      : isSantaBoss
                      ? 450
                      : isRaidBoss
                      ? 400
                      : isInfiniteBoss
                      ? 220
                      : 80)
                )
              : 0,
          mp: Math.min(
            p.maxMp,
            p.mp +
              (calamityBossDef
                ? 130
                : isNamahageBoss
                ? 160
                : isSantaBoss
                ? 140
                : isRaidBoss
                ? 120
                : isInfiniteBoss
                ? 70
                : 20)
          ),
        };
        if (rolledMapDrop) {
          withRewards = addTreasureMap(withRewards, rolledMapDrop, 1);
        }
        if (droppedSkillBook) {
          withRewards = addSkillBookToPlayer(withRewards, droppedSkillBook.skillId, 1);
        }
        const withExp = awardPlayerExp(withRewards, gainExp).updatedPlayer;
        return grantRoyalPassXp(withExp, gainRoyalPassXp).updatedPlayer;
      });

      const nextKills = runStatsRef.current.kills + 1;
      const nextBosses = runStatsRef.current.bossesSlain + (isBoss ? 1 : 0);
      const nextGold = runStatsRef.current.goldEarned + gainGold;
      const nextMaxDps = isBoss
        ? Math.max(runStatsRef.current.maxDps, 450)
        : runStatsRef.current.maxDps;

      setRunStats({
        kills: nextKills,
        bossesSlain: nextBosses,
        maxDps: nextMaxDps,
        goldEarned: nextGold,
      });

      const monsterDropResult = getMonsterDropForKill(
        resolvedArchetype,
        isInfiniteBoss,
        isLabyrinthMonster,
        isBoss
      );
      const dropQty = isRaidBoss && raidCfg ? raidCfg.dropQuantity : monsterDropResult.quantity;
      const autoSellCfg = playerRef.current.autoSellSettings;
      const autoSoldRelic = shouldAutoSellMonsterDrop(monsterDropResult.item.name, autoSellCfg);
      const autoRelicGold = autoSoldRelic ? dropQty * monsterDropResult.item.unitPrice : 0;

      if (autoSoldRelic && autoRelicGold > 0) {
        setPlayer((p) => ({ ...p, gold: p.gold + autoRelicGold }));
      } else {
        setMaterials((prev) => ({
          ...prev,
          [monsterDropResult.item.name]:
            (prev[monsterDropResult.item.name] || 0) + dropQty,
        }));
      }
      const bonusCraftMat = monsterDropResult.bonusMaterial;
      if (bonusCraftMat && bonusCraftMat.quantity > 0) {
        setMaterials((prev) => ({
          ...prev,
          [bonusCraftMat.name]: (prev[bonusCraftMat.name] || 0) + bonusCraftMat.quantity,
        }));
        setJournal((prev) => recordItemCollection(prev, bonusCraftMat.name, bonusCraftMat.quantity).state);
        addChat(
          'system',
          'Drop',
          `🧰【本格クラフト遺品ドロップ】『${mName}』から【${bonusCraftMat.name} ×${bonusCraftMat.quantity}】を獲得しました！`
        );
      }
      if (isNamahageBoss) {
        setMaterials((prev) => ({
          ...prev,
          星辰の魔晶石:
            (prev['星辰の魔晶石'] || 0) + NAMAHAGE_BOSS_CONFIG.starlightCrystalReward,
        }));
      }

      let infiniteClearTimeMs: number | null = null;
      let infiniteNewBest = false;
      let infiniteRank: number | null = null;

      if (isInfiniteBoss) {
        if (!infiniteRunIdRef.current || infiniteRunStartedAtRef.current === null) {
          const fallbackId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          infiniteRunIdRef.current = fallbackId;
          infiniteRunStartedAtRef.current = Date.now() - 1000;
          setCurrentBossRushRunId(fallbackId);
        }
        const clearTimeMs = Math.max(100, Date.now() - infiniteRunStartedAtRef.current);
        infiniteClearTimeMs = clearTimeMs;
        const curP = playerRef.current;
        const record: InfiniteBossRushRecord = {
          id: infiniteRunIdRef.current,
          playerName: curP.name,
          playerJob: curP.job,
          playerLevel: curP.level,
          weaponLabel: `${curP.weaponName} +${curP.weaponLv} [${curP.weaponRarity}]`,
          clearedFloor: infiniteFloor!,
          clearTimeMs,
          difficulty: difficultyRef.current,
          recordedAt: new Date().toISOString(),
        };
        const rankingRes = upsertInfiniteBossRushRecord(bossRushRankingRef.current, record);
        bossRushRankingRef.current = rankingRes.nextState;
        saveInfiniteBossRushRanking(rankingRes.nextState);
        setBossRushRanking(rankingRes.nextState);
        infiniteNewBest = rankingRes.isNewBest;
        infiniteRank = rankingRes.rank;
        // Plan 07: Submit Infinite Boss Rush record to shared online leaderboard
        fetch('/api/rankings/boss-rush', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              if (Array.isArray(data.records)) {
                setOnlineBossRushRecords(data.records);
              }
              if (Array.isArray(data.weeklyRecords)) {
                setOnlineWeeklyBossRushRecords(data.weeklyRecords);
              }
              if (Array.isArray(data.previousWeekRecords)) {
                setOnlinePreviousWeekBossRushRecords(data.previousWeekRecords);
              }
              const nextEval = evaluateWeeklyBossRushRewardStatus(playerRef.current, {
                onlineRecords: Array.isArray(data.records) ? data.records : undefined,
                weeklyOnlineRecords: Array.isArray(data.weeklyRecords)
                  ? data.weeklyRecords
                  : undefined,
                previousWeekOnlineRecords: Array.isArray(data.previousWeekRecords)
                  ? data.previousWeekRecords
                  : undefined,
                localRecords: rankingRes.nextState.records,
              });
              if (nextEval.currentWeek.canClaim && nextEval.currentWeek.tier) {
                addChat(
                  'system',
                  'Ranking',
                  `🎁 週間ランキング第${nextEval.currentWeek.rank}位入賞！『🏆 ランキング』から週次報酬（星辰の魔晶石 +${nextEval.currentWeek.pendingCrystals}・専用称号≪${nextEval.currentWeek.tier.exclusiveTitle}≫）を受け取れます！`
                );
              }
            }
          })
          .catch(() => {});
      }

      // Plan 10: Daily & Weekly Mission progress on monster & boss kills
      advanceDailyMission('kill', 1);
      advanceWeeklyMission('slay_monsters', 1);
      if (isBoss || isMiniBoss) {
        advanceDailyMission('boss_or_dungeon', 1);
      }
      if (isBoss || isRaidBoss || isInfiniteBoss || isSantaBoss || isNamahageBoss || calamityBossDef) {
        advanceWeeklyMission('slay_bosses', 1);
      }
      if (calamityBossDef) {
        advanceWeeklyMission('slay_calamity_bosses', 1);
      }
      if (isInfiniteBoss || (isLabyrinthMonster && isBoss)) {
        advanceWeeklyMission('clear_dungeon_floor', 1);
      }

      setJournal((prev) => {
        let updated = recordMonsterKill(prev, resolvedArchetype, gainGold + autoRelicGold, gainStones);
        updated = recordItemCollection(
          updated,
          monsterDropResult.item.name,
          dropQty
        ).state;
        if (isNamahageBoss) {
          updated = recordItemCollection(
            updated,
            '星辰の魔晶石',
            NAMAHAGE_BOSS_CONFIG.starlightCrystalReward
          ).state;
          updated = appendTimelineEvent(
            updated,
            'combat',
            `👹 1月限定ボス『${mName}』を討伐！ (+${gainGold.toLocaleString()} G / 星辰の魔晶石+${NAMAHAGE_BOSS_CONFIG.starlightCrystalReward} / カジノコイン+${gainCasinoCoins}枚)`
          );
        } else if (isSantaBoss) {
          updated = appendTimelineEvent(
            updated,
            'combat',
            `🎅 クリスマスイベントボス『${mName}』を討伐！ (+${gainGold.toLocaleString()} G / カジノコイン+${gainCasinoCoins}枚)`
          );
        } else if (isRaidBoss) {
          updated = appendTimelineEvent(
            updated,
            'combat',
            `極限レイド[Rank ${raidCfg?.rank || 'E'}]『${mName}』を討伐！ (+${gainGold.toLocaleString()} G / 勲章+${gainMedals})`
          );
        } else if (isInfiniteBoss) {
          const timeStr = infiniteClearTimeMs !== null ? ` [⏱️ ${formatBossRushDuration(infiniteClearTimeMs)}]` : '';
          updated = appendTimelineEvent(
            updated,
            'combat',
            `無限階層迷宮 第${infiniteFloor}層ボス『${mName}』を撃破！${timeStr}${infiniteNewBest ? ' 👑自己ベスト更新！' : ''} → 第${infiniteFloor! + 1}層へ進出`
          );
        } else if (isLabyrinthMonster && isMiniBoss) {
          updated = appendTimelineEvent(
            updated,
            'combat',
            `${isSecondLabyrinth ? '氷晶の第二迷宮' : '深淵の地下迷宮'} B${labyrinthFloor}F 小ボス『${mName}』を撃破！`
          );
        } else if (isLabyrinthMonster && isBoss) {
          updated = appendTimelineEvent(
            updated,
            'combat',
            `${isSecondLabyrinth ? '氷晶の第二迷宮' : '深淵の地下迷宮'} B${labyrinthFloor}F 守護ボス『${mName}』を撃破！`
          );
        } else if (isBoss) {
          updated = recordPastRun(updated, {
            outcome: 'victory',
            kills: nextKills,
            bossesSlain: nextBosses,
            maxDps: nextMaxDps,
            maxCombo: highestComboRef.current,
            goldEarned: nextGold,
            gathers: gatherCountRef.current,
            weaponLv: playerRef.current.weaponLv,
            activeTitle: playerRef.current.activeTitle,
          });
        }
        return updated;
      });

      // If Infinite Boss-Rush Dungeon Boss was defeated, automatically spawn the NEXT floor boss!
      if (isNamahageBoss) {
        const nextNamahageDefeated = (playerRef.current.namahageBossDefeatedCount || 0) + 1;
        soundFX.playVictory();
        setActiveComboBanner(
          `👹🎍 1月限定ボス『${mName}』討伐達成！(計${nextNamahageDefeated}体) (+${gainGold.toLocaleString()} G / 星辰の魔晶石+${NAMAHAGE_BOSS_CONFIG.starlightCrystalReward})`
        );
        setTimeout(() => setActiveComboBanner(null), 4400);
      } else if (isSantaBoss) {
        const nextSantaDefeated = (playerRef.current.santaBossDefeatedCount || 0) + 1;
        const nextSantaMult = getSantaBossHpMultiplier(nextSantaDefeated);
        const nextSantaMultLabel = nextSantaMult.toLocaleString(undefined, {
          maximumFractionDigits: 2,
        });
        soundFX.playVictory();
        setActiveComboBanner(
          `🎅🎄 聖夜ボス『${mName}』討伐達成！(計${nextSantaDefeated}体 / 次回HP×${nextSantaMultLabel}) (+${gainGold.toLocaleString()} G / コイン+${gainCasinoCoins}枚)`
        );
        setTimeout(() => setActiveComboBanner(null), 4200);
        // Plan 07: Submit Santa Boss count to shared online leaderboard
        const curP = playerRef.current;
        fetch('/api/rankings/santa-boss', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: `santa_${curP.name}_${Date.now()}`,
            playerName: curP.name,
            playerJob: curP.job,
            playerLevel: curP.level,
            defeatedCount: nextSantaDefeated,
            maxHpMultiplier: Number(nextSantaMult.toFixed(2)),
            recordedAt: new Date().toISOString(),
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data && Array.isArray(data.records)) {
              setOnlineSantaRecords(data.records);
            }
          })
          .catch(() => {});
      } else if (isRaidBoss) {
        soundFX.playVictory();
        setActiveComboBanner(
          `🐉 レイド[Rank ${raidCfg?.rank || 'E'}]『アビス・バハムート』討伐達成！ (+${gainGold.toLocaleString()} G / +${gainExp} EXP / 魔石+${gainStones} / 勲章+${gainMedals})`
        );
        setTimeout(() => setActiveComboBanner(null), 4000);
      } else if (isInfiniteBoss) {
        const nextFl = infiniteFloor! + 1;
        const timeStr = infiniteClearTimeMs !== null ? formatBossRushDuration(infiniteClearTimeMs) : '';
        soundFX.playVictory();
        setActiveComboBanner(
          infiniteNewBest
            ? `👑 自己ベスト更新！無限迷宮 第${infiniteFloor}層突破 (⏱️ ${timeStr}) → 第${nextFl}層ボス襲来！`
            : `🏆 無限迷宮 第${infiniteFloor}層突破 (⏱️ ${timeStr}) → 第${nextFl}層ボスが連続襲来！`
        );
        setTimeout(() => setActiveComboBanner(null), 3500);
        setTimeout(() => {
          worldApiRef.current?.startInfiniteBossFloor(nextFl);
        }, 1350);
      } else if (calamityBossDef) {
        soundFX.playVictory();
        setActiveComboBanner(
          `💀 災厄ボスNo.${calamityBossDef.index}【${calamityBossDef.name}】撃破！ (+${gainGold.toLocaleString()} G / コイン+${gainCasinoCoins} / パスXP+${gainRoyalPassXp})`
        );
        setTimeout(() => setActiveComboBanner(null), 4400);
      } else if (isBoss && !isLabyrinthMonster) {
        soundFX.playVictory();
        setRunSnapshot({
          outcome: 'victory',
          kills: nextKills,
          bossesSlain: nextBosses,
          maxDps: nextMaxDps,
          goldEarned: nextGold,
        });
        setGameState('gameover');
      }

      // Rebalanced Equipment Drop Rate (tuned down from excessive 45%/65%/100%)
      const dropChance = getEquipmentDropChance({
        isBoss,
        isMiniBoss,
        isDungeonElite,
        isRaidBoss,
        isInfiniteBoss,
        isChristmasBoss: isSantaBoss || isNamahageBoss,
      });
      let dropNotice = '';
      if (Math.random() <= dropChance) {
        const luckMode = isBoss ? 'boss' : isDungeonElite ? 'elite' : 'normal';
        const droppedItem = generateRandomEquipment(
          Math.random(),
          Math.random(),
          luckMode,
          `${mName}討伐ドロップ`
        );

        const curRarityId =
          droppedItem.slot === 'weapon'
            ? playerRef.current.weaponRarity || 'E'
            : getEquippedItemForSlot(playerRef.current, droppedItem.slot)?.rarity || 'E';
        const curRank = getEquipmentRarityInfo(curRarityId).rankIndex;
        const newRank = getEquipmentRarityInfo(droppedItem.rarity).rankIndex;

        if (newRank <= curRank && shouldAutoSellEquipment(droppedItem, autoSellCfg)) {
          const autoSellGold = applyWeeklyGoldBonus(droppedItem.sellValue).totalGold;
          setPlayer((p) => ({
            ...p,
            gold: p.gold + autoSellGold,
          }));
          dropNotice = ` 💰[自動売却]≪${droppedItem.rarity}≫『${droppedItem.baseName}』(+${autoSellGold.toLocaleString()} G)`;
        } else {
          setPlayer((p) => {
            const pCurRarityId =
              droppedItem.slot === 'weapon'
                ? p.weaponRarity || 'E'
                : getEquippedItemForSlot(p, droppedItem.slot)?.rarity || 'E';
            const pCurRank = getEquipmentRarityInfo(pCurRarityId).rankIndex;
            if (newRank > pCurRank) {
              return equipItemToPlayer(p, droppedItem).updatedPlayer;
            }
            return {
              ...p,
              equipmentBag: [droppedItem, ...(p.equipmentBag || [])].slice(0, 24),
            };
          });
          dropNotice = ` ★装備ドロップ：レアリティ≪${droppedItem.rarity}≫『${droppedItem.baseName}』(ATK+${droppedItem.atkBonus}/会心+${droppedItem.critBonus}%/HP+${droppedItem.maxHpBonus})`;
        }
      }

      const lootNotice = autoSoldRelic
        ? ` · 💰戦利品【${monsterDropResult.item.name} ×${dropQty}】自動売却(+${autoRelicGold.toLocaleString()} G)`
        : ` · 戦利品【${monsterDropResult.item.name} ×${dropQty}】`;

      const rankingNotice =
        isInfiniteBoss && infiniteClearTimeMs !== null
          ? ` · ⏱️クリア時間 ${formatBossRushDuration(infiniteClearTimeMs)}${
              infiniteNewBest
                ? ' 【👑 自己ベスト新記録！】'
                : infiniteRank !== null
                ? ` (ローカル ${infiniteRank}位)`
                : ''
            }`
          : '';

      addChat(
        'combat',
        calamityBossDef
          ? 'CalamityBoss'
          : isInfiniteBoss
          ? 'BossRush'
          : isLabyrinthMonster
          ? 'Labyrinth'
          : 'Combat',
        calamityBossDef
          ? `💀 【災厄ボスNo.${calamityBossDef.index}】『${calamityBossDef.name}』を撃破！ (+${gainGold.toLocaleString()} G / +${gainExp} EXP / 強化石+${gainStones} / コイン+${gainCasinoCoins} / パスXP+${gainRoyalPassXp})${lootNotice}${dropNotice}`
          : isInfiniteBoss
          ? `【無限階層ボスラッシュ】第${infiniteFloor}層『${mName}』撃破！ (+${gainGold.toLocaleString()} G / +${gainExp} EXP / 魔石+${gainStones} / 結晶+${gainShards})${rankingNotice}${lootNotice} → 第${infiniteFloor! + 1}層ボス出現！${dropNotice}`
          : `${mName} を討伐！ (+${gainGold.toLocaleString()} G / +${gainExp} EXP / 精錬魔石+${gainStones})${lootNotice}${dropNotice}`
      );
    },
    [addChat, advanceDailyMission, advanceWeeklyMission]
  );

  // Labyrinth Treasure Chest, Lost Villager & Infinite Boss Rush Gimmick Handlers (supports both 1st & 2nd Labyrinth)
  const handleOpenLabyrinthChest = useCallback(() => {
    const inSecond = posRef.current.x > 165 && posRef.current.z < -165;
    if (inSecond) {
      if (secondLabyrinthChestOpenedRef.current) return;
      const floor = playerRef.current.secondLabyrinthFloor || 1;
      const res = openLabyrinthTreasureChest(
        playerRef.current,
        floor + 5,
        Math.random(),
        Math.random()
      );
      const chestBonus = applyWeeklyGoldBonus(res.goldGained);
      const chestPlayer =
        chestBonus.bonusGold > 0
          ? { ...res.updatedPlayer, gold: res.updatedPlayer.gold + chestBonus.bonusGold }
          : res.updatedPlayer;
      secondLabyrinthChestOpenedRef.current = true;
      setSecondLabyrinthChestOpened(true);
      setNearbyLabyrinthObject(null);
      setPlayer(chestPlayer);
      soundFX.playVictory();
      const msg = `🕯️【地下ダンジョン・第二迷宮 B${floor}F】${res.message}${
        chestBonus.bonusGold > 0 ? ` (土日ボーナス +${chestBonus.bonusGold.toLocaleString()}G)` : ''
      }`;
      setActiveComboBanner(msg);
      setTimeout(() => setActiveComboBanner(null), 3500);
      setJournal((prev) => appendTimelineEvent(prev, 'item', msg));
      addChat('system', 'SecondLabyrinth', msg);
      return;
    }
    if (labyrinthChestOpenedRef.current) return;
    const floor = playerRef.current.labyrinthFloor || 1;
    const res = openLabyrinthTreasureChest(
      playerRef.current,
      floor,
      Math.random(),
      Math.random()
    );
    const chestBonus = applyWeeklyGoldBonus(res.goldGained);
    const chestPlayer =
      chestBonus.bonusGold > 0
        ? { ...res.updatedPlayer, gold: res.updatedPlayer.gold + chestBonus.bonusGold }
        : res.updatedPlayer;
    labyrinthChestOpenedRef.current = true;
    setLabyrinthChestOpened(true);
    setNearbyLabyrinthObject(null);
    setPlayer(chestPlayer);
    soundFX.playVictory();
    const chestMsg = `${res.message}${
      chestBonus.bonusGold > 0 ? ` (土日ボーナス +${chestBonus.bonusGold.toLocaleString()}G)` : ''
    }`;
    setActiveComboBanner(chestMsg);
    setTimeout(() => setActiveComboBanner(null), 3500);
    setJournal((prev) => appendTimelineEvent(prev, 'item', chestMsg));
    addChat('system', 'LabyrinthChest', chestMsg);
  }, [addChat]);

  const handleAidLabyrinthVillager = useCallback(() => {
    const inSecond = posRef.current.x > 165 && posRef.current.z < -165;
    if (inSecond) {
      const floor = playerRef.current.secondLabyrinthFloor || 1;
      if (secondLabyrinthVillagerAidedRef.current) {
        addChat(
          'system',
          '迷いの雪村人',
          `🧑‍🌾 第二迷宮 B${floor}F 迷いの村人: 「助けてくれてありがとう！北奥の氷晶階段ポータルを目指して進んでくれ！」`
        );
        return;
      }
      const res = resolveLabyrinthLostVillagerAid(playerRef.current, floor + 4);
      secondLabyrinthVillagerAidedRef.current = true;
      setSecondLabyrinthVillagerAided(true);
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      setActiveComboBanner(res.message);
      setTimeout(() => setActiveComboBanner(null), 3600);
      setJournal((prev) =>
        appendTimelineEvent(prev, 'guild', `氷晶の第二迷宮 B${floor}F の迷いの村人を救出！`)
      );
      addChat('system', '迷いの雪村人', res.message);
      return;
    }
    const floor = playerRef.current.labyrinthFloor || 1;
    if (labyrinthVillagerAidedRef.current) {
      addChat(
        'system',
        '迷いの村人',
        `🧑‍🌾 B${floor}F 迷いの村人: 「助けてくれてありがとう！階段は北の奥にあるから気をつけて進んでくれ！」`
      );
      return;
    }
    const res = resolveLabyrinthLostVillagerAid(playerRef.current, floor);
    labyrinthVillagerAidedRef.current = true;
    setLabyrinthVillagerAided(true);
    setPlayer(res.updatedPlayer);
    soundFX.playGather();
    setActiveComboBanner(res.message);
    setTimeout(() => setActiveComboBanner(null), 3600);
    setJournal((prev) =>
      appendTimelineEvent(prev, 'guild', `地下迷宮 B${floor}F の迷いの村人を救出！`)
    );
    addChat('system', '迷いの村人', res.message);
  }, [addChat]);

  const handleInfiniteBossGimmick = useCallback(
    (type: 'evade' | 'summon', bossName: string, floor: number, count?: number) => {
      const now = Date.now();
      if (type === 'evade') {
        if (now - gimmickNoticeCooldownRef.current < 1600) return;
        gimmickNoticeCooldownRef.current = now;
        const msg = `💨 【第${floor}層ギミック】${bossName} が攻撃を見切って高速回避した！`;
        setActiveComboBanner(msg);
        setTimeout(() => setActiveComboBanner(null), 1800);
        addChat('combat', 'BossGimmick', msg);
      } else {
        const msg = `👾 【第${floor}層ギミック】${bossName} が配下モンスター ${count || 1}体を召喚した！`;
        setActiveComboBanner(msg);
        setTimeout(() => setActiveComboBanner(null), 2600);
        addChat('combat', 'BossGimmick', msg);
      }
    },
    [addChat]
  );

  const handlePartBreak = useCallback(
    (partName: string) => {
      setPlayer((p) => ({ ...p, stones: p.stones + 2, gold: p.gold + 500 }));
      setJournal((prev) => recordBossPartBreak(prev, partName, 500, 2));
      addChat('combat', 'PartBreak', `部位破壊成功：【${partName}】(+500 G / 精錬魔石+2)`);
    },
    [addChat]
  );

  const handleNodeGather = useCallback(
    (nodeName: string) => {
      setMaterials((prev) => ({
        ...prev,
        [nodeName]: (prev[nodeName] || 0) + 1,
      }));
      setGatherCount((c) => c + 1);
      const alchemyPreview = grantAlchemyExp(playerRef.current, 25);
      const expPreview = awardPlayerExp(alchemyPreview.updatedPlayer, 18);
      setPlayer((p) => {
        const aRes = grantAlchemyExp(p, 25);
        return awardPlayerExp(aRes.updatedPlayer, 18).updatedPlayer;
      });
      setJournal((prev) => {
        const res = recordItemCollection(prev, nodeName, 1);
        return {
          ...res.state,
          lifetime: {
            ...res.state.lifetime,
            totalGathers: res.state.lifetime.totalGathers + 1,
          },
        };
      });
      addChat(
        'system',
        'Gathering',
        `フィールドから【${nodeName}】を採取！ (+18 EXP / 錬金術熟練度 +25)`
      );
      if (alchemyPreview.leveledUp) {
        const unlockedStr =
          alchemyPreview.unlockedRecipes.length > 0
            ? ` 新レシピ解放: ${alchemyPreview.unlockedRecipes.map((r) => `『${r.name}』`).join('・')}`
            : '';
        addChat(
          'system',
          'Alchemy',
          `🧪 錬金術熟練度が Lv.${alchemyPreview.newLevel} に上昇しました！${unlockedStr}`
        );
      }
      if (expPreview.levelsGained > 0 && expPreview.message) {
        soundFX.playVictory();
        addChat('system', 'LevelUp', expPreview.message);
      }
      advanceDailyMission('gather_or_fish', 1);
      advanceWeeklyMission('gather_or_fish', 1);
    },
    [addChat, advanceDailyMission, advanceWeeklyMission]
  );

  // Guaranteed synchronous & state-verified Player Damage and Death handler + Floating Incoming Damage Popup
  const handlePlayerDamage = useCallback(
    (damage: number, sourceName: string) => {
      const currentHp = playerRef.current.hp;
      if (currentHp <= 0) return;

      const astralDef = computeConstellationBonuses(playerRef.current);
      const effectiveDamage = Math.max(
        1,
        Math.round(damage * (1 - astralDef.damageTakenReductionPct / 100))
      );

      let nextHp = Math.max(0, currentHp - effectiveDamage);
      const isDefeated = nextHp <= 0;

      // Azure Keystone: Starlight Ward emergency recover when dropping <= 35% HP
      let wardTriggered = false;
      let wardHeal = 0;
      if (
        !isDefeated &&
        astralDef.hasStarlightWardKeystone &&
        nextHp / Math.max(1, playerRef.current.maxHp) <= 0.35 &&
        Date.now() - starlightWardCooldownRef.current > 12000
      ) {
        starlightWardCooldownRef.current = Date.now();
        wardTriggered = true;
        wardHeal = Math.round(playerRef.current.maxHp * 0.12);
        nextHp = Math.min(playerRef.current.maxHp, nextHp + wardHeal);
      }

      playerRef.current = {
        ...playerRef.current,
        hp: nextHp,
        mp: wardTriggered
          ? Math.min(playerRef.current.maxMp, playerRef.current.mp + 25)
          : playerRef.current.mp,
      };
      setPlayer((prev) => ({
        ...prev,
        hp: wardTriggered
          ? Math.min(prev.maxHp, Math.max(0, prev.hp - effectiveDamage) + wardHeal)
          : Math.max(0, prev.hp - effectiveDamage),
        mp: wardTriggered ? Math.min(prev.maxMp, prev.mp + 25) : prev.mp,
      }));
      pushDamagePopup('taken', effectiveDamage, `${sourceName}から被弾`);
      if (wardTriggered) {
        pushDamagePopup('ally', wardHeal, '不屈の星盾 発動!');
        addChat('combat', '星盤', `キーストーン『不屈の星盾』発動！ HP+${wardHeal} / MP+25 回復！`);
      }

      setJournal((prev) => {
        let updated: AdventureJournalState = {
          ...prev,
          lifetime: {
            ...prev.lifetime,
            totalDamageTaken: prev.lifetime.totalDamageTaken + effectiveDamage,
          },
        };
        if (isDefeated) {
          const curRun = runStatsRef.current;
          updated = recordPastRun(updated, {
            outcome: 'defeat',
            kills: curRun.kills,
            bossesSlain: curRun.bossesSlain,
            maxDps: curRun.maxDps,
            maxCombo: highestComboRef.current,
            goldEarned: curRun.goldEarned,
            gathers: gatherCountRef.current,
            weaponLv: playerRef.current.weaponLv,
            activeTitle: playerRef.current.activeTitle,
          });
        }
        return updated;
      });

      if (isDefeated) {
        const curRun = runStatsRef.current;
        setRunSnapshot({
          outcome: 'defeat',
          kills: curRun.kills,
          bossesSlain: curRun.bossesSlain,
          maxDps: curRun.maxDps,
          goldEarned: curRun.goldEarned,
        });
        setGameState('gameover');
      } else {
        // Plan 04: Auto-HP Potion when HP drops to <= 35%
        const curP = playerRef.current;
        const potionStock = curP.combatItems?.['item_hi_potion'] || 0;
        if (
          curP.autoPotionEnabled &&
          potionStock > 0 &&
          nextHp / Math.max(1, curP.maxHp) <= 0.35
        ) {
          const potDef = COMBAT_ITEMS.find((it) => it.id === 'item_hi_potion');
          const healGain = Math.round(
            (curP.maxHp * (potDef?.healHpPercent || 65)) / 100
          );
          const restoredHp = Math.min(curP.maxHp, nextHp + healGain);
          playerRef.current = {
            ...curP,
            hp: restoredHp,
            combatItems: {
              ...(curP.combatItems || {}),
              item_hi_potion: Math.max(0, potionStock - 1),
            },
          };
          setPlayer((prev) => ({
            ...prev,
            hp: Math.min(prev.maxHp, prev.hp + healGain),
            combatItems: {
              ...(prev.combatItems || {}),
              item_hi_potion: Math.max(0, (prev.combatItems?.['item_hi_potion'] || 0) - 1),
            },
          }));
          soundFX.playEnhance(true);
          addChat(
            'combat',
            'AutoPotion',
            `🧪 自動回復発動！特級回復ポーションを自動消費し HP +${healGain} 回復しました（残 ${potionStock - 1}個）`
          );
        }
      }

      addChat('combat', 'Enemy', `${sourceName} の攻撃！ -${damage} HP ダメージを受けた。`);
    },
    [addChat, pushDamagePopup]
  );

  const handlePlayerMove = useCallback(
    (nextPos: { x: number; y: number; z: number; rotation: number }) => {
      posRef.current = nextPos;
      setPos(nextPos);
      const now = Date.now();
      const syncMinInterval =
        remotePeersCountRef.current > 0
          ? WS_OPTIMIZATION_CONSTANTS.CLIENT_SYNC_INTERVAL_MS
          : WS_OPTIMIZATION_CONSTANTS.CLIENT_SOLO_SYNC_INTERVAL_MS;
      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        now - lastSyncSentAtRef.current >= syncMinInterval
      ) {
        const curP = playerRef.current;
        const inLab = nextPos.x < -135 && nextPos.z < -135;
        const inInf = !inLab && Math.hypot(nextPos.x - 0, nextPos.z - -135) <= 22.5;
        const zone = inLab ? 'labyrinth' : inInf ? 'infinite' : 'overworld';
        const delta = buildClientSyncDelta(lastSentSyncSnapshotRef.current, {
          name: curP.name,
          level: curP.level,
          title: curP.activeTitle,
          job: curP.job,
          x: nextPos.x,
          y: nextPos.y,
          z: nextPos.z,
          rotation: quantizeRotation(nextPos.rotation),
          zone,
          labyrinthFloor: curP.labyrinthFloor || 1,
          infiniteFloor: curP.infiniteFloor || 1,
          hp: curP.hp,
          maxHp: curP.maxHp,
        });
        if (delta) {
          lastSyncSentAtRef.current = now;
          lastSentSyncSnapshotRef.current = delta.snapshot;
          try {
            wsRef.current.send(JSON.stringify(delta.packet));
          } catch {}
        }
      }

      // Plan 09: Automatic World Landmark first-visit discovery check (throttled every 600ms)
      if (now - lastLandmarkCheckRef.current >= 600) {
        lastLandmarkCheckRef.current = now;
        const inLab1 = nextPos.x < -135 && nextPos.z < -135;
        const inLab2 = nextPos.x > 165 && nextPos.z < -165;
        if (!inLab1 && !inLab2) {
          const disc = checkLandmarkDiscovery(playerRef.current, nextPos.x, nextPos.z);
          if (disc.discovered) {
            const lm = disc.discovered;
            playerRef.current = disc.updatedPlayer;
            setPlayer(disc.updatedPlayer);
            soundFX.playVictory();
            setActiveComboBanner(
              `🧭 新規ランドマーク発見！ ${lm.icon}【${lm.name}】 (+${lm.expReward} EXP / +${lm.goldReward} G)`
            );
            setTimeout(() => setActiveComboBanner(null), 3600);
            addChat('system', 'Discovery', disc.message);
          }
        }
      }
    },
    [addChat]
  );

  // Keyboard shortcuts (Escape, customizable PC keybinds, Tab lock-on, Z-B combat items, H cinema, ? guide)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Strictly hidden Admin Operations Console toggle: Ctrl + Shift + Alt + A
      if (e.ctrlKey && e.shiftKey && e.altKey && e.code === 'KeyA') {
        e.preventDefault();
        setHiddenAdminConsoleOpen((prev) => !prev);
        return;
      }
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (hiddenAdminConsoleOpen) {
        if (e.code === 'Escape') {
          setHiddenAdminConsoleOpen(false);
        }
        return;
      }
      if (loginBonusModalOpen) {
        if (e.code === 'Escape') {
          setLoginBonusModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (presentBoxModalOpen) {
        if (e.code === 'Escape') {
          setPresentBoxModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (noticesModalOpen) {
        if (e.code === 'Escape') {
          setNoticesModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (royalPassModalOpen) {
        if (e.code === 'Escape') {
          setRoyalPassModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (weeklyMissionsModalOpen) {
        if (e.code === 'Escape') {
          setWeeklyMissionsModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (calamityBossModalOpen) {
        if (e.code === 'Escape') {
          setCalamityBossModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (billingModalOpen) {
        if (e.code === 'Escape') {
          setBillingModalOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (controlSettingsOpen) {
        if (e.code === 'Escape') {
          setControlSettingsOpen(false);
          setReturnToMenuOnBack(false);
        }
        return;
      }
      if (gameState === 'title') return;

      if (e.code === 'Escape') {
        if (menuOpen) {
          setMenuOpen(false);
        } else if (activeModal) {
          setActiveModal(null);
          setReturnToMenuOnBack(false);
        } else if (lockedTargetRef.current) {
          worldApiRef.current?.clearTargetLock?.();
        } else if (gameState === 'playing') {
          setGameState('paused');
        } else if (gameState === 'paused') {
          setGameState('playing');
        }
        return;
      }

      if (gameState !== 'playing') return;

      if (e.code === 'Tab') {
        e.preventDefault();
        handleCycleTargetLock();
        return;
      }

      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setActiveModal((m) => (m === 'controls' ? null : 'controls'));
        return;
      }

      const kb = controlPrefs.pc.keyBindings;
      const code = e.code;
      const curEquippedSkills = getEquippedSkills(playerRef.current);

      if (code === kb.skill1) {
        useSkill(curEquippedSkills[0]);
        return;
      }
      if (code === kb.skill2) {
        useSkill(curEquippedSkills[1]);
        return;
      }
      if (code === kb.skill3) {
        useSkill(curEquippedSkills[2]);
        return;
      }
      if (code === kb.skill4) {
        useSkill(curEquippedSkills[3]);
        return;
      }
      if (code === kb.dodge) {
        handleTriggerDodge();
        return;
      }
      if (code === kb.lockOn) {
        if (treasureCompassRef.current?.canDig) {
          handleExcavateTreasureRef.current();
        } else {
          handleCycleTargetLock();
        }
        return;
      }
      if (code === kb.attack) {
        const inSec = posRef.current.x > 165 && posRef.current.z < -165;
        const chestOpened = inSec
          ? secondLabyrinthChestOpenedRef.current
          : labyrinthChestOpenedRef.current;
        if (treasureCompassRef.current?.canDig) {
          handleExcavateTreasureRef.current();
        } else if (nearbyLabyrinthObjectRef.current === 'chest' && !chestOpened) {
          handleOpenLabyrinthChest();
        } else if (nearbyLabyrinthObjectRef.current === 'villager') {
          handleAidLabyrinthVillager();
        } else {
          useSkill(NORMAL_ATTACK_SKILL);
        }
        return;
      }
      if (code === kb.worldMap) {
        setActiveModal((m) => (m === 'worldmap' ? null : 'worldmap'));
        return;
      }
      if (code === kb.inventory) {
        setActiveModal((m) => (m === 'inventory' ? null : 'inventory'));
        return;
      }

      // Skip secondary default keys if they were rebound to movement/jump/dash
      if (
        code === kb.moveUp ||
        code === kb.moveDown ||
        code === kb.moveLeft ||
        code === kb.moveRight ||
        code === kb.jump ||
        code === kb.dash
      ) {
        return;
      }

      const k = e.key.toUpperCase();
      if (k === 'Z' || k === 'X' || k === 'C' || k === 'V' || k === 'B') {
        const hotkeyIdx = ['Z', 'X', 'C', 'V', 'B'].indexOf(k);
        const cItem = COMBAT_ITEMS[hotkeyIdx];
        if (cItem) {
          handleUseCombatItemRef.current(cItem);
        }
      } else if (k === 'H') {
        setCinemaMode((c) => !c);
      } else if (k === 'T') {
        setAstralInitialTab('constellation');
        setActiveModal((m) => (m === 'astral' ? null : 'astral'));
      } else if (k === 'P') setActiveModal((m) => (m === 'party' ? null : 'party'));
      else if (k === 'K') setActiveModal((m) => (m === 'blacksmith' ? null : 'blacksmith'));
      else if (k === 'U') setActiveModal((m) => (m === 'skills' ? null : 'skills'));
      else if (k === 'J') setActiveModal((m) => (m === 'life' ? null : 'life'));
      else if (k === 'Y') setActiveModal((m) => (m === 'titles' ? null : 'titles'));
      else if (k === 'O') setActiveModal((m) => (m === 'emote' ? null : 'emote'));
      else if (k === 'G') setActiveModal((m) => (m === 'guild' ? null : 'guild'));
      else if (k === 'L') setActiveModal((m) => (m === 'journal' ? null : 'journal'));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gameState,
    activeModal,
    menuOpen,
    controlSettingsOpen,
    billingModalOpen,
    royalPassModalOpen,
    weeklyMissionsModalOpen,
    calamityBossModalOpen,
    loginBonusModalOpen,
    presentBoxModalOpen,
    noticesModalOpen,
    hiddenAdminConsoleOpen,
    controlPrefs.pc.keyBindings,
    useSkill,
    addChat,
    handleOpenLabyrinthChest,
    handleAidLabyrinthVillager,
    handleTriggerDodge,
    handleCycleTargetLock,
  ]);

  // Blacksmith enhance handler (with timing minigame sweetSpot & multi-slot +30 support)
  const handleEnhanceGearSlot = useCallback(
    (slot: EquipmentSlot, isSweetSpot: boolean = false) => {
      const roll = Math.random() * 100;
      const result = attemptGearEnhance(playerRef.current, slot, roll, isSweetSpot);
      setPlayer(result.updatedPlayer);
      soundFX.playEnhance(result.status === 'success');
      if (slot === 'weapon' && (result.status === 'success' || result.status === 'failed')) {
        setJournal((prev) => {
          const updated: AdventureJournalState = {
            ...prev,
            lifetime: {
              ...prev.lifetime,
              totalEnhances: prev.lifetime.totalEnhances + 1,
              enhanceSuccesses:
                prev.lifetime.enhanceSuccesses + (result.status === 'success' ? 1 : 0),
              maxWeaponLv: Math.max(prev.lifetime.maxWeaponLv, result.updatedPlayer.weaponLv),
            },
          };
          return result.status === 'success'
            ? appendTimelineEvent(
                updated,
                'forge',
                `武具精錬成功：${result.updatedPlayer.weaponName} +${result.updatedPlayer.weaponLv} 到達`
              )
            : updated;
        });
      }
      if (result.status === 'success' || result.status === 'failed') {
        advanceWeeklyMission('enhance_gear', 1);
      }
      addChat('system', 'Blacksmith', result.message);
    },
    [addChat, advanceWeeklyMission]
  );

  const handleEnhanceWeapon = useCallback(
    (isSweetSpot: boolean = false) => handleEnhanceGearSlot('weapon', isSweetSpot),
    [handleEnhanceGearSlot]
  );

  const handleEvolveGearSlot = useCallback(
    (slot: EquipmentSlot) => {
      const res = evolveGearSlot(playerRef.current, slot, materialsRef.current);
      if (!res.success) {
        addChat('system', 'Evolution', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playVictory();
      setJournal((prev) =>
        appendTimelineEvent(prev, 'forge', res.message)
      );
      addChat('system', 'Evolution', res.message);
    },
    [addChat]
  );

  const handleCraftGearByTier = useCallback(
    (slot: EquipmentSlot, tierId: ForgeCraftTierId) => {
      const res = craftEquipmentByTier(
        playerRef.current,
        materialsRef.current,
        slot,
        tierId,
        Math.random()
      );
      if (!res.success) {
        addChat('system', 'ForgeCraft', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playEnhance(true);
      if (res.craftedItem) {
        setJournal((prev) =>
          appendTimelineEvent(
            prev,
            'forge',
            `素材クラフト：≪${res.craftedItem!.rarity}≫『${res.craftedItem!.baseName}』を作成`
          )
        );
      }
      addChat('system', 'ForgeCraft', res.message);
    },
    [addChat]
  );

  // Appraise / Forge random rarity equipment (E ~ Legend) scaled by current Difficulty
  const handleAppraiseEquipment = useCallback(
    (isHighGrade: boolean) => {
      const res = appraiseNewEquipment(
        playerRef.current,
        Math.random(),
        Math.random(),
        isHighGrade,
        difficultyRef.current
      );
      if (!res.success) {
        addChat('system', 'Blacksmith', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      if (res.item) {
        const item = res.item;
        setJournal((prev) =>
          appendTimelineEvent(
            prev,
            'forge',
            `装備ガチャ：レアリティ≪${item.rarity}≫『${item.baseName}』(ATK+${item.atkBonus}/会心+${item.critBonus}%) を入手`
          )
        );
      }
      addChat('system', 'RarityForge', res.message);
    },
    [addChat]
  );

  // Equip an item from the equipment bag
  const handleEquipBagItem = useCallback(
    (item: EquipmentItem) => {
      const res = equipItemToPlayer(playerRef.current, item);
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'Equipment', res.message);
    },
    [addChat]
  );

  // Sell an item from the equipment bag (guards locked items!)
  const handleSellBagItem = useCallback(
    (item: EquipmentItem) => {
      if (isEquipmentLocked(playerRef.current, item.id)) {
        addChat(
          'system',
          'Equipment',
          `🔒『${item.baseName}』はお気に入りロック保護中のため売却できません。`
        );
        return;
      }
      const sellBonus = applyWeeklyGoldBonus(item.sellValue);
      setPlayer((prev) => ({
        ...prev,
        gold: prev.gold + sellBonus.totalGold,
        equipmentBag: (prev.equipmentBag || []).filter((e) => e.id !== item.id),
      }));
      setRunStats((s) => ({ ...s, goldEarned: s.goldEarned + sellBonus.totalGold }));
      soundFX.playGather();
      addChat(
        'system',
        'Equipment',
        `レアリティ≪${item.rarity}≫『${item.baseName}』を売却しました！ (+${sellBonus.totalGold.toLocaleString()} G${
          sellBonus.bonusGold > 0 ? ' · 土日1.5倍' : ''
        })`
      );
    },
    [addChat]
  );

  // Plan 05: Toggle Favorite Lock & Auto Equip Best Gear
  const handleToggleLockEquipment = useCallback(
    (itemId: string) => {
      const res = toggleEquipmentLock(playerRef.current, itemId);
      setPlayer(res.updatedPlayer);
      addChat(
        'system',
        'Equipment',
        res.locked
          ? '🔒 装備をお気に入りロックしました（誤売却・一括分解から保護されます）。'
          : '🔓 装備のロックを解除しました。'
      );
    },
    [addChat]
  );

  const handleEquipBestGear = useCallback((): PresetSwitchToast | null => {
    const res = equipBestGearToPlayer(playerRef.current);
    if (res.equippedCount === 0) {
      addChat('system', 'Equipment', res.message);
      return null;
    }
    setPlayer(res.updatedPlayer);
    soundFX.playEnhance(true);
    addChat('system', 'Equipment', res.message);
    return {
      presetName: `最強装備 (${res.equippedCount}部位更新)`,
      atkDiff: res.atkDiff,
      critDiff: res.critDiff,
      hpDiff: res.hpDiff,
      mpDiff: res.mpDiff,
    };
  }, [addChat]);

  // Plan 06: Batch Gear Enhancement
  const handleBatchEnhanceGear = useCallback(
    (slot: EquipmentSlot, targetLv: number) => {
      const res = attemptBatchGearEnhance(playerRef.current, slot, targetLv, () => Math.random() * 100);
      setPlayer(res.updatedPlayer);
      if (res.attempts > 0) {
        advanceWeeklyMission('enhance_gear', res.attempts);
      }
      soundFX.playEnhance(res.successes > 0);
      addChat('system', 'Blacksmith', res.message);
    },
    [addChat, advanceWeeklyMission]
  );

  // Enchant an equipped slot (weapon / armor / accessory)
  const handleEnchantSlot = useCallback(
    (slot: EquipmentSlot) => {
      const res = enchantEquipmentSlot(
        playerRef.current,
        slot,
        Math.random(),
        Math.random()
      );
      if (!res.success) {
        addChat('system', 'Enchant', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'Enchant', res.message);
    },
    [addChat]
  );

  // Dismantle single equipment item into shards + stones + gold
  const handleDismantleItem = useCallback(
    (item: EquipmentItem) => {
      const res = dismantleEquipment(playerRef.current, item);
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('system', 'Dismantle', res.message);
    },
    [addChat]
  );

  // Bulk dismantle A-rank and below equipment items
  const handleDismantleAllLow = useCallback(() => {
    const res = dismantleAllLowRarityEquipment(playerRef.current, 4);
    if (res.dismantledCount === 0) {
      addChat('system', 'Dismantle', res.message);
      return;
    }
    setPlayer(res.updatedPlayer);
    soundFX.playGather();
    addChat('system', 'Dismantle', res.message);
  }, [addChat]);

  // Exchange shards for guaranteed S ~ Legend equipment
  const handleExchangeShard = useCallback(
    (offer: ShardExchangeOffer, slot: EquipmentSlot) => {
      const res = exchangeShardsForEquipment(
        playerRef.current,
        slot,
        offer.rarity,
        offer.shardCost
      );
      if (!res.success) {
        addChat('system', 'Exchange', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'Exchange', res.message);
    },
    [addChat]
  );

  // Use a Combat / Recovery Item
  const handleUseCombatItem = useCallback(
    (item: CombatItemDefinition) => {
      const curP = playerRef.current;
      const owned = curP.combatItems?.[item.id] || 0;
      if (owned <= 0) {
        addChat('system', 'Item', `【${item.name}】を所持していません。購入して補給してください！`);
        return;
      }
      setPlayer((prev) => {
        const hpGain = item.healHpPercent ? Math.round((prev.maxHp * item.healHpPercent) / 100) : 0;
        const mpGain = item.restoreMpPercent ? Math.round((prev.maxMp * item.restoreMpPercent) / 100) : 0;
        const atkBonus = item.atkMultiplierBonus ? Math.round(prev.baseAtk * item.atkMultiplierBonus) : 0;
        return {
          ...prev,
          hp: hpGain > 0 ? Math.min(prev.maxHp, prev.hp + hpGain) : prev.hp,
          mp: mpGain > 0 ? Math.min(prev.maxMp, prev.mp + mpGain) : prev.mp,
          buff:
            atkBonus > 0 || item.critBonus
              ? {
                  name: `${item.name} (ATK+${atkBonus})`,
                  atkBonus,
                  critBonus: item.critBonus || 0,
                }
              : prev.buff,
          combatItems: {
            ...(prev.combatItems || {}),
            [item.id]: Math.max(0, (prev.combatItems?.[item.id] || 0) - 1),
          },
        };
      });

      if (item.resetCooldowns) {
        setSkillCooldowns({});
      }

      if (item.bossStaggerBurst && item.bossStaggerBurst > 0) {
        const burstDmg = 850 + playerRef.current.weaponLv * 120;
        worldApiRef.current?.triggerSkill(0xfacc15, 11.5, burstDmg, item.bossStaggerBurst);
        pushDamagePopup('combo', burstDmg, item.name);
      }

      soundFX.playEnhance(true);
      addChat('combat', 'Item', `🧪【${item.name}】を使用しました！ (${item.desc})`);
    },
    [addChat, pushDamagePopup]
  );
  handleUseCombatItemRef.current = handleUseCombatItem;

  // Buy a Combat / Recovery Item
  const handleBuyCombatItem = useCallback(
    (item: CombatItemDefinition) => {
      if (playerRef.current.gold < item.priceGold) {
        addChat('system', 'ItemShop', `【${item.name}】の購入には ${item.priceGold} G が必要です。`);
        return;
      }
      setPlayer((prev) => ({
        ...prev,
        gold: prev.gold - item.priceGold,
        combatItems: {
          ...(prev.combatItems || {}),
          [item.id]: (prev.combatItems?.[item.id] || 0) + 1,
        },
      }));
      soundFX.playGather();
      addChat('system', 'ItemShop', `【${item.name}】を ${item.priceGold} G で購入しました！`);
    },
    [addChat]
  );

  // Recruit custom party member for Party Subjugation
  const handleRecruitPartyMember = useCallback(
    (name: string, role: string) => {
      worldApiRef.current?.summonLuke();
      setLukeSummoned(true);
      const validRole: 'Tank' | 'Healer' | 'DPS' =
        role === 'Tank' || role === 'Healer' ? role : 'DPS';
      setParty((prev) => {
        if (prev.length >= 4 || prev.some((m) => m.name === name)) return prev;
        return [...prev, { id: `p_${Date.now()}`, name, role: validRole, hpPercent: 100 }];
      });
      addChat('party', 'Party', `新メンバー『${name} (${validRole})』がパーティ討伐に加わりました！`);
    },
    [addChat]
  );

  // Toggle 3D companion visibility on the field
  const handleToggleShowPartyAllies = useCallback(() => {
    setShowPartyAllies((prev) => {
      const next = !prev;
      addChat(
        'system',
        'Party',
        next
          ? '👁️ 3Dフィールド上の仲間キャラクターを表示しました。'
          : '🙈 3Dフィールド上の仲間キャラクターを非表示にしました（パーティボーナスは維持）。'
      );
      return next;
    });
  }, [addChat]);

  // Skill Change (swap active skills into slots 1..4)
  const handleChangeSkillSlot = useCallback(
    (slot: '1' | '2' | '3' | '4', skillId: string) => {
      const res = changeEquippedSkill(playerRef.current, slot, skillId);
      if (!res.success) {
        addChat('system', 'SkillChange', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setSkillCooldowns((prev) => {
        const next = { ...prev };
        delete next[slot];
        if (res.swappedWithSlot) delete next[res.swappedWithSlot];
        return next;
      });
      soundFX.playGather();
      addChat('system', 'SkillChange', res.message);
    },
    [addChat]
  );

  // Skill Enhancement (upgrade skill level with Gold + Refine Stones)
  const handleEnhanceSkill = useCallback(
    (skillId: string) => {
      const res = enhancePlayerSkill(playerRef.current, skillId);
      if (!res.success) {
        addChat('system', 'SkillEnhance', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'SkillEnhance', res.message);
    },
    [addChat]
  );

  // Learn new skill from an owned Skill Book (or research-salvage duplicate)
  const handleLearnSkillBook = useCallback(
    (skillId: string) => {
      const res = learnSkillFromBook(playerRef.current, skillId);
      if (!res.success) {
        addChat('system', 'SkillBook', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', 'SkillBook', res.message);
    },
    [addChat]
  );

  // Start / Jump to specific Infinite Boss-Rush Floor
  const handleStartInfiniteFloor = useCallback(
    (floor: number) => {
      const targetFloor = Math.max(1, floor);
      if (targetFloor === 1 || infiniteRunStartedAtRef.current === null) {
        startFreshInfiniteBossRun();
      }
      setPlayer((prev) => ({
        ...prev,
        infiniteFloor: targetFloor,
      }));
      worldApiRef.current?.startInfiniteBossFloor(targetFloor);
      const cfg = getInfiniteBossFloorConfig(targetFloor);
      addChat(
        'combat',
        'BossRush',
        `🔥 無限階層ボスラッシュ迷宮【第${targetFloor}層】開始！ 守護ボス『${cfg.bossName}』が出現しました！`
      );
    },
    [addChat, startFreshInfiniteBossRun]
  );

  // Reset Infinite Floor Boss-Rush Dungeon back to Floor 1 (with optional highest record wipe)
  const handleResetInfiniteDungeon = useCallback(
    (resetHighestRecord: boolean = false) => {
      const res = resetInfiniteBossDungeon(playerRef.current, resetHighestRecord);
      setPlayer(res.updatedPlayer);
      setSkillCooldowns({});
      setComboCount(0);
      startFreshInfiniteBossRun();
      worldApiRef.current?.startInfiniteBossFloor(1);
      soundFX.playEnhance(true);
      setActiveComboBanner('🔄 無限階層ボスラッシュ迷宮を【第1層】にリセットしました！（タイマー再計測開始）');
      setTimeout(() => setActiveComboBanner(null), 2600);
      addChat('system', 'BossRush', res.message);
    },
    [addChat, startFreshInfiniteBossRun]
  );

  // Clear Local Infinite Boss-Rush Ranking
  const handleClearBossRushRanking = useCallback(() => {
    const cleared = clearInfiniteBossRushRanking();
    bossRushRankingRef.current = cleared;
    setBossRushRanking(cleared);
    addChat('system', 'BossRush', '🗑️ 無限階層ボスラッシュのローカルランキング記録を初期化しました。');
  }, [addChat]);

  // Direct Recipe Craft handler
  const handleCraftRecipe = (recipe: RecipeDefinition, _isSweetSpot: boolean = false) => {
    const res = craftRecipe(player, materials, recipe, false);
    if (res.success) {
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playEnhance(true);
      setJournal((prev) => {
        const rec = recordItemCollection(prev, recipe.name, 1);
        const withStats: AdventureJournalState = {
          ...rec.state,
          lifetime: {
            ...rec.state.lifetime,
            totalCrafts: rec.state.lifetime.totalCrafts + 1,
          },
        };
        return appendTimelineEvent(withStats, 'item', `工房で【${recipe.name}】をクラフト`);
      });
    }
    addChat('system', recipe.category, res.message);
  };

  // Plan 06: Batch Recipe Craft handler
  const handleCraftRecipeBatch = useCallback(
    (recipe: RecipeDefinition, count: number) => {
      const res = craftRecipeBatch(playerRef.current, materialsRef.current, recipe, count);
      if (res.craftedCount > 0) {
        setPlayer(res.updatedPlayer);
        setMaterials(res.updatedMaterials);
        soundFX.playEnhance(true);
        setJournal((prev) => {
          const rec = recordItemCollection(prev, recipe.name, res.craftedCount);
          return {
            ...rec.state,
            lifetime: {
              ...rec.state.lifetime,
              totalCrafts: rec.state.lifetime.totalCrafts + res.craftedCount,
            },
          };
        });
      }
      addChat('system', recipe.category, res.message);
    },
    [addChat]
  );

  // Plan 06 & 09: Direct coordinate warp & radar pin handlers
  const handleWarpToWorldPos = useCallback(
    (x: number, z: number, label: string) => {
      worldApiRef.current?.teleportTo(x, z);
      setActiveModal(null);
      setMenuOpen(false);
      soundFX.playGather();
      addChat('system', 'Teleport', `🚀 【${label}】 (X:${Math.round(x)}, Z:${Math.round(z)}) へワープしました！`);
    },
    [addChat]
  );

  const handleSetRadarPinPos = useCallback(
    (x: number, z: number, label: string) => {
      const expiresAt = Date.now() + 20000;
      const pin: RadarPinState = {
        id: `pin_lm_${Date.now()}`,
        x,
        z,
        senderName: label,
        inLabyrinth: false,
        expiresAt,
      };
      setActiveRadarPin(pin);
      if (pinExpiryTimerRef.current) clearTimeout(pinExpiryTimerRef.current);
      pinExpiryTimerRef.current = setTimeout(() => {
        setActiveRadarPin((cur) => (cur?.id === pin.id ? null : cur));
      }, 20000);
      setActiveModal(null);
      addChat('system', 'Map', `📌 レーダーに【${label}】の目標ピンを設定しました (20秒間表示)。`);
    },
    [addChat]
  );

  // Plan 08: Send Online Quick Stamp / Boss Callout
  const handleSendCoopStamp = useCallback(
    (stamp: CoopQuickStamp) => {
      const curP = playerRef.current;
      const curPos = posRef.current;
      const inLab = curPos.x < -135 && curPos.z < -135;
      const inInf = !inLab && Math.hypot(curPos.x, curPos.z + 135) <= 22.5;
      const zone = inLab ? 'labyrinth' : inInf ? 'infinite' : 'overworld';
      const warpTarget = stamp.includeWarp
        ? { x: curPos.x, z: curPos.z, label: `${curP.name}の現在地`, zone }
        : undefined;
      addChat('party', curP.name, `${stamp.icon}【${stamp.label}】${stamp.chatText}`, warpTarget);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'coop_callout',
              sender: curP.name,
              stampId: stamp.id,
              label: `${stamp.icon} ${stamp.label}`,
              text: stamp.chatText,
              includeWarp: stamp.includeWarp,
              x: curPos.x,
              z: curPos.z,
              zone,
              labyrinthFloor: curP.labyrinthFloor || 1,
              infiniteFloor: curP.infiniteFloor || 1,
            })
          );
        } catch {}
      }
      soundFX.playGather();
    },
    [addChat]
  );

  // Plan 10: Claim Daily Adventure Mission reward
  const handleClaimDailyMission = useCallback(
    (missionId: string) => {
      const res = claimDailyMissionReward(playerRef.current, missionId, new Date());
      if (!res.success) {
        addChat('system', 'Daily', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', 'Daily', res.message);
      if (res.bonusAllCleared) {
        setActiveComboBanner('🎉 本日のデイリーミッション全3件達成！連続達成ボーナス獲得！');
        setTimeout(() => setActiveComboBanner(null), 3500);
      }
    },
    [addChat]
  );

  // Equipment Presets, Auto-Sell, Raid Rank, Ally Roles, Job Change, Colosseum, Arena
  const handleSaveEquipmentPreset = useCallback(
    (slotIndex: 1 | 2 | 3) => {
      const res = saveEquipmentPreset(playerRef.current, slotIndex);
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('system', 'Presets', res.message);
    },
    [addChat]
  );

  const handleApplyEquipmentPreset = useCallback(
    (slotIndex: 1 | 2 | 3): PresetSwitchToast | null => {
      const res = applyEquipmentPreset(playerRef.current, slotIndex);
      if (!res.success) {
        addChat('system', 'Presets', res.message);
        return null;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'Presets', res.message);
      return {
        presetName: res.presetName,
        atkDiff: res.statDiff.atkDiff,
        critDiff: res.statDiff.critDiff,
        hpDiff: res.statDiff.hpDiff,
        mpDiff: res.statDiff.mpDiff,
      };
    },
    [addChat]
  );

  const handleUpdateAutoSellSettings = useCallback((settings: AutoSellSettings) => {
    setPlayer((p) => ({ ...p, autoSellSettings: settings }));
  }, []);

  const handleExecuteAutoSell = useCallback(() => {
    const res = executeAutoSell(playerRef.current, materialsRef.current);
    setPlayer(res.updatedPlayer);
    setMaterials(res.updatedMaterials);
    if (res.totalGoldGained > 0) {
      soundFX.playGather();
    }
    addChat('system', 'AutoSell', res.message);
  }, [addChat]);

  const handleSetRaidBossRank = useCallback(
    (rank: RaidBossRank) => {
      const cfg = getRaidBossRankConfig(rank);
      setPlayer((p) => ({ ...p, raidBossRank: rank }));
      addChat(
        'system',
        'RaidRank',
        `🐉 レイドボス難易度を【Rank ${cfg.rank}：${cfg.title}】(推奨Lv.${cfg.recommendedLv} / 報酬×${cfg.rewardMult}) に設定しました！`
      );
    },
    [addChat]
  );

  const handleSetAllyRole = useCallback(
    (allyId: string, roleId: AllyRoleId) => {
      const res = setAllyRole(playerRef.current, allyId, roleId);
      if (!res.success) {
        addChat('system', 'Party', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('party', 'PartyRole', res.message);
    },
    [addChat]
  );

  const handleAllyHealPlayer = useCallback((healPercent: number, sourceName: string) => {
    setPlayer((prev) => {
      if (prev.hp <= 0 || prev.hp >= prev.maxHp) return prev;
      const gain = Math.max(10, Math.round((prev.maxHp * healPercent) / 100));
      return { ...prev, hp: Math.min(prev.maxHp, prev.hp + gain) };
    });
    void sourceName;
  }, []);

  const handleChangePlayerJob = useCallback(
    (jobId: PlayerJobId) => {
      const res = changePlayerJob(playerRef.current, jobId);
      if (!res.success) {
        addChat('system', 'JobChange', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', 'JobChange', res.message);
    },
    [addChat]
  );

  const handleCompleteColosseumWave = useCallback(
    (wave: number) => {
      const res = resolveColosseumClear(playerRef.current, materialsRef.current, wave);
      if (!res.success) {
        addChat('system', 'Colosseum', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playVictory();
      addChat('combat', 'Colosseum', res.message);
    },
    [addChat]
  );

  const handleWinArenaDuel = useCallback(
    (duelistId: string) => {
      const res = resolveArenaVictory(playerRef.current, materialsRef.current, duelistId);
      if (!res.success) {
        addChat('system', 'Arena', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      soundFX.playVictory();
      addChat('combat', 'Arena', res.message);
    },
    [addChat]
  );

  // Village Elder Full HP/MP Blessing
  const handleHealAtElder = useCallback(() => {
    setPlayer((p) => ({
      ...p,
      hp: p.maxHp,
      mp: p.maxMp,
    }));
    soundFX.playVictory();
    addChat(
      'system',
      '村長オルドラン',
      '「大樹エセリアの加護があらんことを！」HPとMPが完全に回復しました！'
    );
  }, [addChat]);

  // Royal Buyback Merchant NPC Handler
  const handleBuybackItem = useCallback(
    (item: BuybackItemConfig, sellAll: boolean) => {
      const owned =
        item.category === 'stone' ? playerRef.current.stones : materials[item.name] || 0;
      if (owned <= 0) {
        addChat('system', '買取商セリア', `【${item.name}】の在庫がありません。`);
        return;
      }
      const qty = sellAll ? owned : 1;
      const buybackBonus = applyWeeklyGoldBonus(qty * item.unitPrice);
      const totalGold = buybackBonus.totalGold;

      if (item.category === 'stone') {
        setPlayer((p) => ({
          ...p,
          stones: Math.max(0, p.stones - qty),
          gold: p.gold + totalGold,
        }));
      } else {
        setMaterials((m) => ({
          ...m,
          [item.name]: Math.max(0, (m[item.name] || 0) - qty),
        }));
        setPlayer((p) => ({
          ...p,
          gold: p.gold + totalGold,
        }));
      }

      setRunStats((s) => ({ ...s, goldEarned: s.goldEarned + totalGold }));
      setJournal((prev) => ({
        ...prev,
        lifetime: {
          ...prev.lifetime,
          totalGoldEarned: prev.lifetime.totalGoldEarned + totalGold,
        },
      }));
      soundFX.playGather();
      addChat(
        'system',
        '買取商セリア',
        `【${item.name} ×${qty}】を高価買取いたしました！ (+${totalGold.toLocaleString()} G${
          buybackBonus.bonusGold > 0 ? ' · 土日1.5倍' : ''
        })`
      );
    },
    [materials, addChat]
  );

  // Start / Jump to specific 30-Floor Underground Labyrinth Floor
  const handleStartLabyrinthFloor = useCallback(
    (floor: number) => {
      const targetFloor = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, floor));
      const targetLayout = generateLabyrinthFloorLayout(targetFloor, labyrinthSeed);
      const spawnPt = getLabyrinthSpawnWorld(targetLayout);
      labyrinthFloorKillsRef.current = 0;
      labyrinthChestOpenedRef.current = false;
      labyrinthVillagerAidedRef.current = false;
      setLabyrinthFloorKills(0);
      setLabyrinthChestOpened(false);
      setLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setPlayer((prev) => ({
        ...prev,
        labyrinthFloor: targetFloor,
        highestLabyrinthFloor: Math.max(prev.highestLabyrinthFloor || 1, targetFloor),
      }));
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startLabyrinthFloor(targetFloor);
      const cfg = getLabyrinthFloorConfig(targetFloor);
      addChat(
        'combat',
        'Labyrinth',
        `🕳️ 深淵の地下迷宮（全${LABYRINTH_TOTAL_FLOORS}階層）【${cfg.floorTitle}】へ突入！ 守護モンスター ${cfg.guardianCount}体・小ボス・宝箱・迷いの村人が配置されています！`
      );
    },
    [addChat, labyrinthSeed]
  );

  // Reset 30-Floor Underground Labyrinth back to B1F (with freshly randomized floor seed)
  const handleResetLabyrinthDungeon = useCallback(
    (resetHighestRecord: boolean = false) => {
      const res = resetLabyrinthDungeon(playerRef.current, resetHighestRecord);
      const newSeed = Math.floor(1000 + Math.random() * 900000);
      setLabyrinthSeed(newSeed);
      const b1Layout = generateLabyrinthFloorLayout(1, newSeed);
      const spawnPt = getLabyrinthSpawnWorld(b1Layout);
      setPlayer(res.updatedPlayer);
      labyrinthFloorKillsRef.current = 0;
      labyrinthChestOpenedRef.current = false;
      labyrinthVillagerAidedRef.current = false;
      setLabyrinthFloorKills(0);
      setLabyrinthChestOpened(false);
      setLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setSkillCooldowns({});
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startLabyrinthFloor(1);
      soundFX.playEnhance(true);
      setActiveComboBanner(
        `🔄 深淵の地下迷宮（全${LABYRINTH_TOTAL_FLOORS}階層）を新迷路構造で【地下第1層 (B1F)】にリセットしました！`
      );
      setTimeout(() => setActiveComboBanner(null), 2600);
      addChat('system', 'Labyrinth', res.message);
    },
    [addChat]
  );

  // Climb Labyrinth North Staircase -> Upper Sanctuary Portal advances to next floor
  const handleClimbLabyrinthStairs = useCallback(() => {
    const curLabF = playerRef.current.labyrinthFloor || 1;
    if (curLabF < LABYRINTH_TOTAL_FLOORS) {
      const nextLabF = curLabF + 1;
      const nextLayout = generateLabyrinthFloorLayout(nextLabF, labyrinthSeed);
      const spawnPt = getLabyrinthSpawnWorld(nextLayout);
      labyrinthFloorKillsRef.current = 0;
      labyrinthChestOpenedRef.current = false;
      labyrinthVillagerAidedRef.current = false;
      setLabyrinthFloorKills(0);
      setLabyrinthChestOpened(false);
      setLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setPlayer((p) => ({
        ...p,
        labyrinthFloor: nextLabF,
        highestLabyrinthFloor: Math.max(p.highestLabyrinthFloor || 1, nextLabF),
        hp: p.hp > 0 ? Math.min(p.maxHp, p.hp + 120) : 0,
        mp: Math.min(p.maxMp, p.mp + 40),
      }));
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startLabyrinthFloor(nextLabF);
      soundFX.playVictory();
      const nextCfg = getLabyrinthFloorConfig(nextLabF);
      setActiveComboBanner(
        `🪜 階段を登り、地下迷宮【B${nextLabF}F / ${LABYRINTH_TOTAL_FLOORS}F】へ進入！（${nextCfg.floorTitle}）`
      );
      setTimeout(() => setActiveComboBanner(null), 3200);
      addChat(
        'system',
        'Labyrinth',
        `🪜 階段を登り、地下迷宮【B${nextLabF}F】『${nextCfg.floorTitle}』へ到達しました！迷路構造が変化し守護者 ${nextCfg.guardianCount}体・小ボス・宝箱が出現！`
      );
      return;
    }

    // Final Floor Portal requires defeating B30F guardians first
    const finalFloorCfg = getLabyrinthFloorConfig(LABYRINTH_TOTAL_FLOORS);
    if (labyrinthFloorKillsRef.current < finalFloorCfg.guardianCount) {
      const now = Date.now();
      if (now - b15ClearPromptCooldownRef.current > 2800) {
        b15ClearPromptCooldownRef.current = now;
        setActiveComboBanner(
          `⚠️ B${LABYRINTH_TOTAL_FLOORS}F 最深部ボスを撃破すると聖域ポータルから全${LABYRINTH_TOTAL_FLOORS}階層制覇できます！`
        );
        setTimeout(() => setActiveComboBanner(null), 2600);
        addChat(
          'system',
          'Labyrinth',
          `⚠️ 最深部 B${LABYRINTH_TOTAL_FLOORS}F の聖域ポータルは守護ボスの撃破後に完全覚醒します！`
        );
      }
      return;
    }

    labyrinthFloorKillsRef.current = 0;
    labyrinthChestOpenedRef.current = false;
    labyrinthVillagerAidedRef.current = false;
    setLabyrinthFloorKills(0);
    setLabyrinthChestOpened(false);
    setLabyrinthVillagerAided(false);
    setNearbyLabyrinthObject(null);
    const newSeed = Math.floor(1000 + Math.random() * 900000);
    setLabyrinthSeed(newSeed);
    const b1Layout = generateLabyrinthFloorLayout(1, newSeed);
    const spawnPt = getLabyrinthSpawnWorld(b1Layout);
    setPlayer((p) => ({
      ...p,
      labyrinthFloor: 1,
      highestLabyrinthFloor: LABYRINTH_TOTAL_FLOORS,
      labyrinthClearedCount: (p.labyrinthClearedCount || 0) + 1,
      hp: p.hp > 0 ? p.maxHp : 0,
      mp: p.maxMp,
    }));
    worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
    worldApiRef.current?.startLabyrinthFloor(1);
    soundFX.playVictory();
    setActiveComboBanner(
      `👑 深淵の地下迷宮【全${LABYRINTH_TOTAL_FLOORS}階層】完全制覇達成！ 新構造の B1F入口へ凱旋帰還しました！`
    );
    setTimeout(() => setActiveComboBanner(null), 3600);
    addChat(
      'system',
      'Labyrinth',
      `👑 最深部 B${LABYRINTH_TOTAL_FLOORS}F の頂上ポータルから深淵の地下迷宮【全${LABYRINTH_TOTAL_FLOORS}階層】完全制覇を達成しました！`
    );
  }, [addChat, labyrinthSeed]);

  // Start / Jump to specific 30-Floor Second Labyrinth Floor ('氷晶の第二迷宮・クリスタルアビス')
  const handleStartSecondLabyrinthFloor = useCallback(
    (floor: number) => {
      const targetFloor = Math.max(1, Math.min(SECOND_LABYRINTH_TOTAL_FLOORS, floor));
      const targetLayout = generateSecondLabyrinthFloorLayout(targetFloor, labyrinthSeed);
      const spawnPt = getSecondLabyrinthSpawnWorld(targetLayout);
      secondLabyrinthFloorKillsRef.current = 0;
      secondLabyrinthChestOpenedRef.current = false;
      secondLabyrinthVillagerAidedRef.current = false;
      setSecondLabyrinthFloorKills(0);
      setSecondLabyrinthChestOpened(false);
      setSecondLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setPlayer((prev) => ({
        ...prev,
        secondLabyrinthFloor: targetFloor,
        highestSecondLabyrinthFloor: Math.max(prev.highestSecondLabyrinthFloor || 1, targetFloor),
      }));
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startSecondLabyrinthFloor(targetFloor);
      const cfg = getSecondLabyrinthFloorConfig(targetFloor);
      addChat(
        'combat',
        'SecondLabyrinth',
        `💎 氷晶の第二迷宮【${cfg.floorTitle}】へ突入！ 氷結守護者 ${cfg.guardianCount}体・小ボス・宝箱・迷いの村人が出現！`
      );
    },
    [addChat, labyrinthSeed]
  );

  // Reset 30-Floor Second Labyrinth back to B1F
  const handleResetSecondLabyrinthDungeon = useCallback(
    (resetHighestRecord: boolean = false) => {
      const res = resetSecondLabyrinthDungeon(playerRef.current, resetHighestRecord);
      const newSeed = Math.floor(1000 + Math.random() * 900000);
      setLabyrinthSeed(newSeed);
      const b1Layout = generateSecondLabyrinthFloorLayout(1, newSeed);
      const spawnPt = getSecondLabyrinthSpawnWorld(b1Layout);
      setPlayer(res.updatedPlayer);
      secondLabyrinthFloorKillsRef.current = 0;
      secondLabyrinthChestOpenedRef.current = false;
      secondLabyrinthVillagerAidedRef.current = false;
      setSecondLabyrinthFloorKills(0);
      setSecondLabyrinthChestOpened(false);
      setSecondLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setSkillCooldowns({});
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startSecondLabyrinthFloor(1);
      soundFX.playEnhance(true);
      setActiveComboBanner(
        `🔄 氷晶の第二迷宮（全${SECOND_LABYRINTH_TOTAL_FLOORS}階層）を【B1F】にリセットしました！`
      );
      setTimeout(() => setActiveComboBanner(null), 2600);
      addChat('system', 'SecondLabyrinth', res.message);
    },
    [addChat]
  );

  // Climb Second Labyrinth Staircase -> Advance to next floor
  const handleClimbSecondLabyrinthStairs = useCallback(() => {
    const curLabF = playerRef.current.secondLabyrinthFloor || 1;
    if (curLabF < SECOND_LABYRINTH_TOTAL_FLOORS) {
      const nextLabF = curLabF + 1;
      const nextLayout = generateSecondLabyrinthFloorLayout(nextLabF, labyrinthSeed);
      const spawnPt = getSecondLabyrinthSpawnWorld(nextLayout);
      secondLabyrinthFloorKillsRef.current = 0;
      secondLabyrinthChestOpenedRef.current = false;
      secondLabyrinthVillagerAidedRef.current = false;
      setSecondLabyrinthFloorKills(0);
      setSecondLabyrinthChestOpened(false);
      setSecondLabyrinthVillagerAided(false);
      setNearbyLabyrinthObject(null);
      setPlayer((p) => ({
        ...p,
        secondLabyrinthFloor: nextLabF,
        highestSecondLabyrinthFloor: Math.max(p.highestSecondLabyrinthFloor || 1, nextLabF),
        hp: p.hp > 0 ? Math.min(p.maxHp, p.hp + 140) : 0,
        mp: Math.min(p.maxMp, p.mp + 45),
      }));
      worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
      worldApiRef.current?.startSecondLabyrinthFloor(nextLabF);
      soundFX.playVictory();
      const nextCfg = getSecondLabyrinthFloorConfig(nextLabF);
      setActiveComboBanner(
        `💎 氷晶階段を登り、第二迷宮【B${nextLabF}F / ${SECOND_LABYRINTH_TOTAL_FLOORS}F】へ進入！`
      );
      setTimeout(() => setActiveComboBanner(null), 3200);
      addChat(
        'system',
        'SecondLabyrinth',
        `💎 氷晶階段を登り、氷晶の第二迷宮【B${nextLabF}F】『${nextCfg.floorTitle}』へ到達！`
      );
      return;
    }

    const finalFloorCfg = getSecondLabyrinthFloorConfig(SECOND_LABYRINTH_TOTAL_FLOORS);
    if (secondLabyrinthFloorKillsRef.current < finalFloorCfg.guardianCount) {
      const now = Date.now();
      if (now - b15ClearPromptCooldownRef.current > 2800) {
        b15ClearPromptCooldownRef.current = now;
        setActiveComboBanner(
          `⚠️ 第二迷宮 B${SECOND_LABYRINTH_TOTAL_FLOORS}F 守護ボスを撃破すると完全制覇できます！`
        );
        setTimeout(() => setActiveComboBanner(null), 2600);
      }
      return;
    }

    secondLabyrinthFloorKillsRef.current = 0;
    secondLabyrinthChestOpenedRef.current = false;
    secondLabyrinthVillagerAidedRef.current = false;
    setSecondLabyrinthFloorKills(0);
    setSecondLabyrinthChestOpened(false);
    setSecondLabyrinthVillagerAided(false);
    setNearbyLabyrinthObject(null);
    const newSeed = Math.floor(1000 + Math.random() * 900000);
    setLabyrinthSeed(newSeed);
    const b1Layout = generateSecondLabyrinthFloorLayout(1, newSeed);
    const spawnPt = getSecondLabyrinthSpawnWorld(b1Layout);
    setPlayer((p) => ({
      ...p,
      secondLabyrinthFloor: 1,
      highestSecondLabyrinthFloor: SECOND_LABYRINTH_TOTAL_FLOORS,
      secondLabyrinthClearedCount: (p.secondLabyrinthClearedCount || 0) + 1,
      hp: p.hp > 0 ? p.maxHp : 0,
      mp: p.maxMp,
    }));
    worldApiRef.current?.teleportTo(spawnPt.x, spawnPt.z);
    worldApiRef.current?.startSecondLabyrinthFloor(1);
    soundFX.playVictory();
    setActiveComboBanner(
      `👑 氷晶の第二迷宮【全${SECOND_LABYRINTH_TOTAL_FLOORS}階層】完全制覇達成！`
    );
    setTimeout(() => setActiveComboBanner(null), 3600);
    addChat(
      'system',
      'SecondLabyrinth',
      `👑 氷晶の第二迷宮・クリスタルアビス【全${SECOND_LABYRINTH_TOTAL_FLOORS}階層】を完全制覇しました！`
    );
  }, [addChat, labyrinthSeed]);

  // Challenge Christmas Event Boss (Santa Claus — HP scales by 1.25x per defeat)
  const handleChallengeSantaBoss = useCallback(() => {
    const defeatedCount = playerRef.current.santaBossDefeatedCount || 0;
    const diffInfo =
      DIFFICULTY_TIERS.find((d) => d.id === difficultyRef.current) || DIFFICULTY_TIERS[1];
    const hpMult = getSantaBossHpMultiplier(defeatedCount);
    const hpMultLabel = hpMult.toLocaleString(undefined, { maximumFractionDigits: 2 });
    const scaledHp = getSantaBossScaledHp(defeatedCount, diffInfo.enemyHpMult);
    worldApiRef.current?.teleportTo(
      CHRISTMAS_BOSS_CONFIG.playerTeleportPos.x,
      CHRISTMAS_BOSS_CONFIG.playerTeleportPos.z
    );
    worldApiRef.current?.spawnSantaBoss(defeatedCount);
    setActiveModal(null);
    setMenuOpen(false);
    soundFX.playVictory();
    setActiveComboBanner(
      `🎅🎄 聖夜ボス『${CHRISTMAS_BOSS_CONFIG.name}』降臨！（HP ${scaledHp.toLocaleString()} / 体力×${hpMultLabel}）`
    );
    setTimeout(() => setActiveComboBanner(null), 3800);
    addChat(
      'combat',
      'ChristmasEvent',
      `🎅 聖夜の覇王サンタクロース（討伐${defeatedCount}回・HP倍率×${hpMultLabel}・HP ${scaledHp.toLocaleString()}）がツリー広場に出現しました！`
    );
  }, [addChat]);

  // Claim Dec 24 Christmas Present (locked until Dec 24; contents kept secret until unlock day)
  const handleClaimChristmasPresent = useCallback(() => {
    const res = claimChristmasPresent(
      playerRef.current,
      new Date(),
      christmasPresentClaimedYear
    );
    if (!res.success) {
      addChat('system', 'ChristmasEvent', res.message);
      setActiveComboBanner(res.message);
      setTimeout(() => setActiveComboBanner(null), 3200);
      return;
    }
    setPlayer(res.updatedPlayer);
    if (res.claimedYear) {
      setChristmasPresentClaimedYear(res.claimedYear);
    }
    soundFX.playVictory();
    setActiveComboBanner(res.message);
    setTimeout(() => setActiveComboBanner(null), 4500);
    setJournal((prev) => appendTimelineEvent(prev, 'item', res.message));
    addChat('system', 'ChristmasEvent', res.message);
  }, [addChat, christmasPresentClaimedYear]);

  // Challenge January Limited Event Boss (Namahage — strictly playable only during Jan 1 - Jan 31)
  const handleChallengeNamahageBoss = useCallback(() => {
    const now = new Date();
    const status = getJanuaryEventStatus(now, januaryGiftClaimedYear);
    if (!status.isActive || !isJanuaryEventPlayable(now)) {
      const lockMsg = `🔒 1月限定イベント『なまはげ討伐』は1月1日〜1月31日の1か月間のみ遊べます（次回開催: ${status.nextStartLabel}）。`;
      addChat('system', 'JanuaryEvent', lockMsg);
      setActiveComboBanner(lockMsg);
      setTimeout(() => setActiveComboBanner(null), 3600);
      return;
    }
    const spawned = worldApiRef.current?.spawnNamahageBoss();
    if (!spawned) {
      addChat('system', 'JanuaryEvent', status.detailMessage);
      return;
    }
    worldApiRef.current?.teleportTo(
      NAMAHAGE_BOSS_CONFIG.playerTeleportPos.x,
      NAMAHAGE_BOSS_CONFIG.playerTeleportPos.z
    );
    setActiveModal(null);
    setMenuOpen(false);
    soundFX.playVictory();
    setActiveComboBanner(
      `👹🎍「泣く子はいねがー！」1月限定ボス『${NAMAHAGE_BOSS_CONFIG.name}』降臨！`
    );
    setTimeout(() => setActiveComboBanner(null), 4000);
    addChat(
      'combat',
      'JanuaryEvent',
      `👹 1月限定ボス『${NAMAHAGE_BOSS_CONFIG.name}』が新春祭壇に出現しました！`
    );
  }, [addChat, januaryGiftClaimedYear]);

  // Claim January Limited New Year Gift (strictly playable only during Jan 1 - Jan 31)
  const handleClaimJanuaryGift = useCallback(() => {
    const res = claimJanuaryEventGift(
      playerRef.current,
      materialsRef.current,
      new Date(),
      januaryGiftClaimedYear
    );
    if (!res.success) {
      addChat('system', 'JanuaryEvent', res.message);
      setActiveComboBanner(res.message);
      setTimeout(() => setActiveComboBanner(null), 3400);
      return;
    }
    setPlayer(res.updatedPlayer);
    materialsRef.current = res.updatedMaterials;
    setMaterials(res.updatedMaterials);
    if (res.claimedYear) {
      setJanuaryGiftClaimedYear(res.claimedYear);
    }
    soundFX.playVictory();
    setActiveComboBanner(res.message);
    setTimeout(() => setActiveComboBanner(null), 4500);
    setJournal((prev) => {
      let next = recordItemCollection(prev, '星辰の魔晶石', 3).state;
      next = appendTimelineEvent(next, 'item', res.message);
      return next;
    });
    addChat('system', 'JanuaryEvent', res.message);
  }, [addChat, januaryGiftClaimedYear]);

  // Notify player when trying to walk/jump through the Infinite Arena perimeter fence without pressing the button
  const handleInfiniteBarrierBlocked = useCallback(() => {
    const now = Date.now();
    if (now - barrierPromptCooldownRef.current < 2600) return;
    barrierPromptCooldownRef.current = now;
    setActiveComboBanner(
      '🚧 無限階層ボスラッシュは柵と結界で封鎖中！『🔥 無限迷宮』ボタンを押して移動してください。'
    );
    setTimeout(() => setActiveComboBanner(null), 2800);
    addChat(
      'system',
      'Barrier',
      '🚧 無限階層ボスラッシュ迷宮は鉄柵と封印結界で封鎖されています。画面右上の『🔥 無限迷宮』ボタンを押して突入してください。'
    );
  }, [addChat]);

  const exchangeActorKey = useMemo(() => {
    const raw = googleUser?.uid || player.name || 'adventurer_local';
    const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
    return clean.length >= 3 ? clean : 'adv_local';
  }, [googleUser?.uid, player.name]);

  const handleRefreshExchange = useCallback(async () => {
    setExchangeSyncing(true);
    try {
      const res = await fetch('/api/exchange/state');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.trades)) {
        const serverOffers: PlayerTradeOffer[] = data.trades.map((t: any) => ({
          id: String(t.id),
          sellerName: String(t.sellerName || '冒険者'),
          traderName: String(t.sellerName || '冒険者'),
          item: t.item,
          offeredItem: t.item,
          priceGold: Number(t.priceGold) || 0,
          requestedGold: Number(t.priceGold) || 0,
          priceShards: Number(t.priceShards) || 0,
          requestedShards: Number(t.priceShards) || 0,
          desc: String(t.desc || ''),
          isOwnListing: t.sellerKey === exchangeActorKey,
        }));
        setP2pTrades((prev) => {
          const npcBase = prev.filter((o) => !o.id.startsWith('tr_srv_') && !o.id.startsWith('tr_user_'));
          const localOnly = prev.filter(
            (o) => o.id.startsWith('tr_user_') && !serverOffers.some((s) => s.id === o.id)
          );
          return [...serverOffers, ...localOnly, ...npcBase];
        });
      }
      if (Array.isArray(data.auctions)) {
        const serverAuctions: AuctionListing[] = data.auctions;
        setAuctions((prev) => {
          const npcAndLocal = prev.filter(
            (a) => !serverAuctions.some((sa) => sa.id === a.id)
          );
          return [...serverAuctions, ...npcAndLocal];
        });
      }
    } catch {
      // Offline / local mode fallback remains seamless
    } finally {
      setExchangeSyncing(false);
    }
  }, [exchangeActorKey]);

  useEffect(() => {
    if (activeModal === 'market') {
      void handleRefreshExchange();
    }
  }, [activeModal, handleRefreshExchange]);

  // Execute Player-to-Player (P2P) Trade Offer
  const handleExecutePlayerTrade = useCallback(
    (offer: PlayerTradeOffer) => {
      const res = executePlayerTrade(playerRef.current, offer);
      if (!res.success) {
        addChat('system', 'Trade', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setP2pTrades((prev) => prev.filter((o) => o.id !== offer.id));
      soundFX.playEnhance(true);
      addChat('system', 'Trade', res.message);
      fetch(`/api/exchange/trades/${encodeURIComponent(offer.id)}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerKey: exchangeActorKey }),
      }).catch(() => {});
      if (idToken && /^\d+$/.test(offer.id)) {
        fetch(`/api/trades/${offer.id}/complete`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${idToken}` },
        }).catch(() => {});
      }
    },
    [addChat, exchangeActorKey, idToken]
  );

  // Cancel Player's Own P2P Trade Listing
  const handleCancelPlayerTrade = useCallback(
    (offer: PlayerTradeOffer) => {
      const res = cancelPlayerTradeListing(playerRef.current, offer);
      if (!res.success) {
        addChat('system', 'Trade', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setP2pTrades((prev) => prev.filter((o) => o.id !== offer.id));
      soundFX.playGather();
      addChat('system', 'Trade', res.message);
      fetch(`/api/exchange/trades/${encodeURIComponent(offer.id)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerKey: exchangeActorKey }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // List an item from Player's Bag to Player-to-Player Trade
  const handleListBagItemForTrade = useCallback(
    (item: EquipmentItem, priceGold: number, priceShards: number) => {
      const res = createPlayerTradeListingFromBag(
        playerRef.current,
        item,
        priceGold,
        priceShards
      );
      if (!res.success || !res.offer) {
        addChat('system', 'Trade', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setP2pTrades((prev) => [res.offer!, ...prev]);
      soundFX.playGather();
      addChat('system', 'Trade', res.message);
      fetch('/api/exchange/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: res.offer.id,
          sellerKey: exchangeActorKey,
          sellerName: playerRef.current.name,
          item,
          priceGold: res.offer.priceGold,
          priceShards: res.offer.priceShards,
          desc: res.offer.desc,
        }),
      }).catch(() => {});
      if (idToken) {
        fetch('/api/trades', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            traderName: playerRef.current.name,
            offeredItemJson: item,
            requestedGold: res.offer.priceGold,
            requestedShards: res.offer.priceShards,
          }),
        }).catch(() => {});
      }
    },
    [addChat, exchangeActorKey, idToken]
  );

  // Auction House: List Equipment from Bag
  const handleCreateEquipmentAuction = useCallback(
    (item: EquipmentItem, startPriceGold: number, buyoutPriceGold: number, durationMinutes: number) => {
      const res = createEquipmentAuctionListing(
        playerRef.current,
        exchangeActorKey,
        item,
        startPriceGold,
        buyoutPriceGold,
        durationMinutes
      );
      if (!res.success || !res.listing) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setAuctions((prev) => [res.listing!, ...prev]);
      soundFX.playGather();
      addChat('system', 'Auction', res.message);
      fetch('/api/exchange/auctions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: res.listing.id,
          kind: 'equipment',
          sellerKey: exchangeActorKey,
          sellerName: res.listing.sellerName,
          item,
          startPriceGold: res.listing.startPriceGold,
          buyoutPriceGold: res.listing.buyoutPriceGold,
          durationMinutes,
          desc: res.listing.desc,
        }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Auction House: List Crafting Material / Monster Relic
  const handleCreateMaterialAuction = useCallback(
    (
      materialName: string,
      quantity: number,
      startPriceGold: number,
      buyoutPriceGold: number,
      durationMinutes: number
    ) => {
      const res = createMaterialAuctionListing(
        playerRef.current,
        materialsRef.current,
        exchangeActorKey,
        materialName,
        quantity,
        startPriceGold,
        buyoutPriceGold,
        durationMinutes
      );
      if (!res.success || !res.listing) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      setAuctions((prev) => [res.listing!, ...prev]);
      soundFX.playGather();
      addChat('system', 'Auction', res.message);
      fetch('/api/exchange/auctions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: res.listing.id,
          kind: 'material',
          sellerKey: exchangeActorKey,
          sellerName: res.listing.sellerName,
          materialName,
          materialQuantity: quantity,
          startPriceGold: res.listing.startPriceGold,
          buyoutPriceGold: res.listing.buyoutPriceGold,
          durationMinutes,
          desc: res.listing.desc,
        }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Auction House: Place Bid
  const handlePlaceAuctionBid = useCallback(
    (listing: AuctionListing, bidAmount: number) => {
      const res = placeAuctionBid(
        playerRef.current,
        materialsRef.current,
        exchangeActorKey,
        listing,
        bidAmount
      );
      if (!res.success) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      setAuctions((prev) =>
        prev.map((a) => (a.id === listing.id ? res.updatedListing : a))
      );
      soundFX.playEnhance(res.wasBuyout);
      addChat('system', 'Auction', res.message);
      fetch(`/api/exchange/auctions/${encodeURIComponent(listing.id)}/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bidderKey: exchangeActorKey,
          bidderName: playerRef.current.name,
          bidAmount,
        }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Auction House: Instant Buyout
  const handleBuyoutAuction = useCallback(
    (listing: AuctionListing) => {
      const res = buyoutAuctionListing(
        playerRef.current,
        materialsRef.current,
        exchangeActorKey,
        listing
      );
      if (!res.success) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      setAuctions((prev) =>
        prev.map((a) => (a.id === listing.id ? res.updatedListing : a))
      );
      soundFX.playEnhance(true);
      addChat('system', 'Auction', res.message);
      fetch(`/api/exchange/auctions/${encodeURIComponent(listing.id)}/buyout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerKey: exchangeActorKey,
          buyerName: playerRef.current.name,
        }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Auction House: Cancel Own Listing (0 bids)
  const handleCancelAuction = useCallback(
    (listing: AuctionListing) => {
      const res = cancelAuctionListing(
        playerRef.current,
        materialsRef.current,
        exchangeActorKey,
        listing
      );
      if (!res.success) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      setAuctions((prev) => prev.filter((a) => a.id !== listing.id));
      soundFX.playGather();
      addChat('system', 'Auction', res.message);
      fetch(`/api/exchange/auctions/${encodeURIComponent(listing.id)}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerKey: exchangeActorKey }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Auction House: Settle Ended / Sold Auction (Claim Item or Gold Payout)
  const handleSettleAuction = useCallback(
    (listing: AuctionListing) => {
      const res = settleAuctionListing(
        playerRef.current,
        materialsRef.current,
        exchangeActorKey,
        listing
      );
      if (!res.success) {
        addChat('system', 'Auction', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      setMaterials(res.updatedMaterials);
      setAuctions((prev) =>
        prev
          .map((a) => (a.id === listing.id ? res.updatedListing : a))
          .filter((a) => !(a.settledByWinner && a.settledBySeller))
      );
      soundFX.playEnhance(true);
      addChat('system', 'Auction', res.message);
      fetch(`/api/exchange/auctions/${encodeURIComponent(listing.id)}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorKey: exchangeActorKey }),
      }).catch(() => {});
    },
    [addChat, exchangeActorKey]
  );

  // Buy Land Plot & Open Player's Own 3D Shop
  const handlePurchaseLandShop = useCallback(
    (plotId: string, shopName: string, specialty: PlayerOwnedShop['specialty']) => {
      const res = purchaseLandAndOpenShop(playerRef.current, plotId, shopName, specialty);
      if (!res.success) {
        addChat('system', 'MyShop', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', 'MyShop', res.message);
      if (idToken && res.shop) {
        fetch('/api/shops', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify(res.shop),
        }).catch(() => {});
      }
    },
    [addChat, idToken]
  );

  // Upgrade Owned Shop Level
  const handleUpgradeShop = useCallback(
    (plotId: string) => {
      const res = upgradePlayerShop(playerRef.current, plotId);
      if (!res.success) {
        addChat('system', 'MyShop', res.message);
        return;
      }
      setPlayer(res.updatedPlayer);
      soundFX.playEnhance(true);
      addChat('system', 'MyShop', res.message);
    },
    [addChat]
  );

  // Collect Revenue from All Owned Player Shops
  const handleCollectShopRevenue = useCallback(() => {
    const fInfo = computeFulfillmentInfo(playerRef.current, {
      kills: runStatsRef.current.kills,
      bossesSlain: runStatsRef.current.bossesSlain,
      gathers: gatherCountRef.current,
      maxDps: runStatsRef.current.maxDps,
      maxCombo: highestComboRef.current,
      goldEarned: runStatsRef.current.goldEarned,
      fishCaught: totalFishCaught,
      questsCompleted: claimedQuestIds.size,
    });
    const res = collectAllShopRevenue(
      playerRef.current,
      fInfo.shopIncomeBonusMultiplier * getWeeklyDayModifiers().goldMultiplier
    );
    if (!res.success) {
      addChat('system', 'MyShop', res.message);
      return;
    }
    setPlayer(res.updatedPlayer);
    setRunStats((s) => ({ ...s, goldEarned: s.goldEarned + res.totalCollected }));
    soundFX.playGather();
    addChat('system', 'MyShop', res.message);
  }, [addChat, totalFishCaught, claimedQuestIds.size]);

  // Claim Daily Life Fulfillment Blessing Bonus
  const handleClaimFulfillmentBonus = useCallback(() => {
    const fInfo = computeFulfillmentInfo(playerRef.current, {
      kills: runStatsRef.current.kills,
      bossesSlain: runStatsRef.current.bossesSlain,
      gathers: gatherCountRef.current,
      maxDps: runStatsRef.current.maxDps,
      maxCombo: highestComboRef.current,
      goldEarned: runStatsRef.current.goldEarned,
      fishCaught: totalFishCaught,
      questsCompleted: claimedQuestIds.size,
    });
    const res = claimFulfillmentDailyBonus(playerRef.current, fInfo);
    setPlayer(res.updatedPlayer);
    soundFX.playVictory();
    addChat('system', 'Fulfillment', res.message);
  }, [addChat, totalFishCaught, claimedQuestIds.size]);

  // Google-Only Sign-In Handler
  const handleGoogleLogin = useCallback(async () => {
    setIsGoogleAuthBusy(true);
    setGoogleAuthNotice(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const token = await result.user.getIdToken();
      setIdToken(token);
      const shouldRecordLogin = recordedLoginSessionUidRef.current !== result.user.uid;
      recordedLoginSessionUidRef.current = result.user.uid;
      await syncGoogleProfileToServer(
        {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
        },
        token,
        {
          registeredPlayerName: playerRef.current.nameRegistered
            ? playerRef.current.name
            : undefined,
          recordLogin: shouldRecordLogin,
        }
      );
      setGoogleAuthNotice('Googleアカウントを連携し、初回プロフィールデータを記録しました。');
      addChat(
        'system',
        'GoogleAuth',
        `Googleアカウント（${result.user.displayName || result.user.email}）で連携ログインしました！`
      );
    } catch {
      setGoogleAuthNotice(
        'Googleログインがキャンセルされたか完了しませんでした（そのまま名前登録してプレイ開始できます）。'
      );
      addChat(
        'system',
        'GoogleAuth',
        'Googleログインポップアップがキャンセルされたか完了しませんでした（ブラウザ自動保存スロットは引き続き利用可能です）。'
      );
    } finally {
      setIsGoogleAuthBusy(false);
    }
  }, [addChat, syncGoogleProfileToServer]);

  const handleGoogleLogout = useCallback(async () => {
    try {
      await signOut(auth);
      setIdToken(null);
      setGoogleUser(null);
      setGoogleAuthNotice('Googleアカウントからログアウトしました。');
      addChat('system', 'GoogleAuth', 'Google連携からログアウトしました。');
    } catch {}
  }, [addChat]);

  // Save to Slot Handler (Supports Save-Time Reset/Reroll option: "セーブする際にリセットしますかと聞く")
  const handleSaveToSlot = useCallback(
    async (slotIndex: number, resetBeforeSave: boolean) => {
      const targetPlayer = resetBeforeSave ? createInitialPlayerState() : playerRef.current;
      const targetMaterials = resetBeforeSave
        ? {
            '生命の薬草': 5,
            '青銅の鉱脈': 4,
            '星辰の魔晶石': 2,
            'ドラゴンの霜降り肉': 3,
          }
        : materials;

      if (resetBeforeSave) {
        setPlayer(targetPlayer);
        setMaterials(targetMaterials);
        setRunStats({ kills: 0, bossesSlain: 0, maxDps: 0, goldEarned: 0 });
        setLabyrinthFloorKills(0);
        setSkillCooldowns({});
        worldApiRef.current?.resetWorld();
      }

      const slotName = resetBeforeSave
        ? `スロット${slotIndex} (リセマラ初期データ)`
        : `スロット${slotIndex} (${targetPlayer.activeTitle} / +${targetPlayer.weaponLv})`;

      const nowMs = Date.now();
      const payloadState = {
        player: sanitizePlayerState(targetPlayer),
        materials: sanitizeMaterials(targetMaterials),
        difficulty: sanitizeDifficulty(difficultyRef.current),
        savedAtMs: nowMs,
      };

      const summary: CloudSaveSlotSummary = {
        slotIndex,
        slotName,
        gold: payloadState.player.gold,
        stones: payloadState.player.stones,
        weaponLv: payloadState.player.weaponLv,
        weaponRarity: payloadState.player.weaponRarity || 'E',
        infiniteFloor: payloadState.player.infiniteFloor || 1,
        labyrinthFloor: payloadState.player.labyrinthFloor || 1,
        fulfillmentPts: payloadState.player.fulfillmentPts || 0,
        updatedAt: new Date(nowMs).toLocaleString('ja-JP'),
        stateJson: payloadState,
      };

      // Write synchronously to localStorage + autosave immediately (prevents mobile reload loss)
      const nextSlots = [...cloudSlotsRef.current.filter((s) => s.slotIndex !== slotIndex), summary].sort(
        (a, b) => a.slotIndex - b.slotIndex
      );
      cloudSlotsRef.current = nextSlots;
      saveLocalSaveSlots(nextSlots);
      saveAutosaveSnapshot({
        player: payloadState.player,
        materials: payloadState.materials,
        difficulty: payloadState.difficulty,
        savedAtMs: nowMs,
      });
      setCloudSlots(nextSlots);

      if (idToken) {
        setIsCloudSyncing(true);
        try {
          await fetch('/api/saves', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              slotIndex,
              slotName,
              gold: summary.gold,
              stones: summary.stones,
              weaponLv: summary.weaponLv,
              weaponRarity: summary.weaponRarity,
              infiniteFloor: summary.infiniteFloor,
              labyrinthFloor: summary.labyrinthFloor,
              fulfillmentPts: summary.fulfillmentPts,
              stateJson: payloadState,
            }),
          });
        } catch {
          // Local slot already updated
        } finally {
          setIsCloudSyncing(false);
        }
      }

      soundFX.playEnhance(true);
      addChat(
        'system',
        'SaveManager',
        resetBeforeSave
          ? `🎲 冒険データを初期状態にリセット（リセマラ初期化）し、スロット ${slotIndex} に新規セーブしました！`
          : `💾 現在の冒険データをスロット ${slotIndex} にセーブしました！`
      );
    },
    [idToken, materials, addChat]
  );

  // Load from Save Slot Handler
  const handleLoadFromSlot = useCallback(
    (slotIndex: number) => {
      const target = cloudSlots.find((s) => s.slotIndex === slotIndex);
      if (!target) {
        addChat('system', 'SaveManager', `スロット ${slotIndex} にはセーブデータがありません。`);
        return;
      }
      const savedState = target.stateJson as
        | {
            player?: PlayerState;
            materials?: Record<string, number>;
            difficulty?: DifficultyId;
          }
        | undefined;
      if (savedState?.player) {
        const cleanPlayer = sanitizePlayerState(savedState.player);
        const cleanMaterials = savedState.materials
          ? sanitizeMaterials(savedState.materials)
          : materialsRef.current;
        const cleanDifficulty = savedState.difficulty
          ? sanitizeDifficulty(savedState.difficulty)
          : difficultyRef.current;
        setPlayer(cleanPlayer);
        setMaterials(cleanMaterials);
        setDifficulty(cleanDifficulty);
        saveAutosaveSnapshot({
          player: cleanPlayer,
          materials: cleanMaterials,
          difficulty: cleanDifficulty,
        });
      }
      soundFX.playVictory();
      addChat('system', 'SaveManager', `スロット ${slotIndex} (${target.slotName}) をロードしました。`);
    },
    [cloudSlots, addChat]
  );

  // Delete Single Save Slot
  const handleDeleteSlot = useCallback(
    async (slotIndex: number) => {
      const nextSlots = cloudSlotsRef.current.filter((s) => s.slotIndex !== slotIndex);
      cloudSlotsRef.current = nextSlots;
      saveLocalSaveSlots(nextSlots);
      setCloudSlots(nextSlots);
      if (idToken) {
        setIsCloudSyncing(true);
        try {
          await fetch(`/api/saves/${slotIndex}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${idToken}` },
          });
        } catch {} finally {
          setIsCloudSyncing(false);
        }
      }
      addChat('system', 'SaveManager', `スロット ${slotIndex} のセーブデータを削除しました。`);
    },
    [idToken, addChat]
  );

  // Wipe Entire SQL Database & Start Completely From Scratch
  const handleWipeDatabaseAndReset = useCallback(async () => {
    cloudSlotsRef.current = [];
    setCloudSlots([]);
    clearLocalSaveSlots();
    clearAutosaveSnapshot();
    if (idToken) {
      setIsCloudSyncing(true);
      try {
        await fetch('/api/saves', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        });
      } catch {} finally {
        setIsCloudSyncing(false);
      }
    }
    setPlayer(createInitialPlayerState());
    setMaterials({
      '生命の薬草': 5,
      '青銅の鉱脈': 4,
      '星辰の魔晶石': 2,
      'ドラゴンの霜降り肉': 3,
    });
    setRunStats({ kills: 0, bossesSlain: 0, maxDps: 0, goldEarned: 0 });
    setLabyrinthFloorKills(0);
    labyrinthChestOpenedRef.current = false;
    labyrinthVillagerAidedRef.current = false;
    setLabyrinthChestOpened(false);
    setLabyrinthVillagerAided(false);
    setNearbyLabyrinthObject(null);
    setSkillCooldowns({});
    setJournal(createInitialJournalState());
    worldApiRef.current?.resetWorld();
    soundFX.playEnhance(true);
    setActiveComboBanner('🗑️ データベースの全セーブデータを削除し、完全に一から新生活をスタートしました！');
    setTimeout(() => setActiveComboBanner(null), 3200);
    addChat(
      'system',
      'DatabaseWipe',
      '🗑️ データベース内の全セーブデータおよび店舗記録を削除し、完全に一から冒険を再開しました！'
    );
  }, [idToken, addChat]);

  // Immediate Reroll / Reset Character Button Handler
  const handleImmediateRerollReset = useCallback(() => {
    setPlayer(createInitialPlayerState());
    setMaterials({
      '生命の薬草': 5,
      '青銅の鉱脈': 4,
      '星辰の魔晶石': 2,
      'ドラゴンの霜降り肉': 3,
    });
    setRunStats({ kills: 0, bossesSlain: 0, maxDps: 0, goldEarned: 0 });
    setLabyrinthFloorKills(0);
    labyrinthChestOpenedRef.current = false;
    labyrinthVillagerAidedRef.current = false;
    setLabyrinthChestOpened(false);
    setLabyrinthVillagerAided(false);
    setNearbyLabyrinthObject(null);
    setSkillCooldowns({});
    worldApiRef.current?.resetWorld();
    soundFX.playEnhance(true);
    setActiveComboBanner('🎲 リセマラ・最初からリセット完了！初期資金1,000G＆精錬魔石20個で再スタート！');
    setTimeout(() => setActiveComboBanner(null), 2800);
    addChat(
      'system',
      'RerollReset',
      '🎲 キャラクターを初期状態（1,000G / 精錬魔石20個 / ランダム初期装備）にリセットしました！'
    );
  }, [addChat]);

  // Fast Travel / Zone Teleport Handler (Villages, Christmas Plaza, Biomes, 1st & 2nd Labyrinths, Infinite Arena)
  const handleTeleportZone = useCallback(
    (
      zone:
        | 'village'
        | 'snow_village'
        | 'christmas_plaza'
        | 'plaza'
        | 'dungeon_gate'
        | 'dungeon_arena'
        | 'labyrinth_realm'
        | 'second_labyrinth'
        | 'biome_frost'
        | 'biome_volcano'
        | 'biome_sakura'
    ) => {
      const labSpawn = getLabyrinthSpawnWorld(labyrinthLayout);
      const secLabSpawn = getSecondLabyrinthSpawnWorld(secondLabyrinthLayout);
      const frostBiome = WORLD_BIOMES.find((b) => b.id === 'frost_tundra')!;
      const volcanoBiome = WORLD_BIOMES.find((b) => b.id === 'volcanic_caldera')!;
      const sakuraBiome = WORLD_BIOMES.find((b) => b.id === 'sakura_forest')!;
      const coords: Record<typeof zone, { x: number; z: number; label: string }> = {
        village: { x: -44, z: 34, label: 'サンクチュアリ村（第一の村・安全圏・NPC広場）' },
        snow_village: {
          x: SNOW_VILLAGE_CENTER.x,
          z: SNOW_VILLAGE_CENTER.z + 6,
          label: '白銀の雪村・フロストヘイヴン（第二の村・安全圏）',
        },
        christmas_plaza: {
          x: CHRISTMAS_TREE_POS.x,
          z: CHRISTMAS_TREE_POS.z + 10,
          label: '🎄 クリスマスイベント広場（巨大ツリー前）',
        },
        plaza: { x: 0, z: 4, label: 'サンクチュアリ中央広場（初期安全圏）' },
        dungeon_gate: { x: 48, z: -48, label: '深淵の迷宮ゲート前' },
        dungeon_arena: { x: 0, z: -135, label: '深淵の無限階層ボスラッシュ迷宮（専用仕切り結界内）' },
        labyrinth_realm: {
          x: labSpawn.x,
          z: labSpawn.z,
          label: `深淵の地下迷宮（第一迷宮・全${LABYRINTH_TOTAL_FLOORS}階層）`,
        },
        second_labyrinth: {
          x: secLabSpawn.x,
          z: secLabSpawn.z,
          label: `💎 氷晶の第二迷宮・クリスタルアビス（全${SECOND_LABYRINTH_TOTAL_FLOORS}階層）`,
        },
        biome_frost: {
          x: frostBiome.center.x - 16,
          z: frostBiome.center.z - 22,
          label: frostBiome.name,
        },
        biome_volcano: {
          x: volcanoBiome.center.x,
          z: volcanoBiome.center.z,
          label: volcanoBiome.name,
        },
        biome_sakura: {
          x: sakuraBiome.center.x,
          z: sakuraBiome.center.z,
          label: sakuraBiome.name,
        },
      };
      const dest = coords[zone];
      worldApiRef.current?.teleportTo(dest.x, dest.z);
      if (zone === 'dungeon_arena') {
        if (infiniteRunStartedAtRef.current === null) {
          startFreshInfiniteBossRun();
        }
        worldApiRef.current?.startInfiniteBossFloor(playerRef.current.infiniteFloor || 1);
      } else {
        stopInfiniteBossRunTimer();
        if (zone === 'labyrinth_realm') {
          labyrinthFloorKillsRef.current = 0;
          labyrinthChestOpenedRef.current = false;
          labyrinthVillagerAidedRef.current = false;
          setLabyrinthFloorKills(0);
          setLabyrinthChestOpened(false);
          setLabyrinthVillagerAided(false);
          setNearbyLabyrinthObject(null);
          worldApiRef.current?.startLabyrinthFloor(playerRef.current.labyrinthFloor || 1);
        } else if (zone === 'second_labyrinth') {
          secondLabyrinthFloorKillsRef.current = 0;
          secondLabyrinthChestOpenedRef.current = false;
          secondLabyrinthVillagerAidedRef.current = false;
          setSecondLabyrinthFloorKills(0);
          setSecondLabyrinthChestOpened(false);
          setSecondLabyrinthVillagerAided(false);
          setNearbyLabyrinthObject(null);
          worldApiRef.current?.startSecondLabyrinthFloor(
            playerRef.current.secondLabyrinthFloor || 1
          );
        }
      }
      setActiveModal(null);
      setMenuOpen(false);
      soundFX.playMountSummon();
      addChat('system', 'FastTravel', `『${dest.label}』へ転移しました！`);
    },
    [addChat, labyrinthLayout, secondLabyrinthLayout, startFreshInfiniteBossRun, stopInfiniteBossRunTimer]
  );

  // Plan 09 + Discovery Gate: Warp to a World Landmark ONLY after visiting/discovering it
  const handleWarpToLandmark = useCallback(
    (landmark: WorldLandmarkDefinition) => {
      const check = canWarpToLandmark(playerRef.current, landmark);
      if (!check.allowed) {
        addChat('system', 'Map', check.reason || `🔒 【${landmark.name}】へ実際に足を運ぶとワープが解放されます。`);
        return;
      }
      handleWarpToWorldPos(landmark.x, landmark.z, landmark.name);
    },
    [addChat, handleWarpToWorldPos]
  );

  // Discovery Gate: Pin a World Landmark ONLY after visiting/discovering it
  const handlePinLandmark = useCallback(
    (landmark: WorldLandmarkDefinition) => {
      const check = canPinLandmark(playerRef.current, landmark);
      if (!check.allowed) {
        addChat('system', 'Map', check.reason || `🔒 【${landmark.name}】へ実際に足を運ぶとピン設定が解放されます。`);
        return;
      }
      handleSetRadarPinPos(landmark.x, landmark.z, landmark.name);
    },
    [addChat, handleSetRadarPinPos]
  );

  // Teleport to the Star-Eclipse Raid Altar & summon/focus Abyss Bahamut
  const handleChallengeRaidBoss = useCallback(() => {
    worldApiRef.current?.teleportTo(
      RAID_BOSS_CONFIG.summonSpawn.x,
      RAID_BOSS_CONFIG.summonSpawn.z
    );
    worldApiRef.current?.spawnRaidBoss();
    setActiveModal(null);
    setMenuOpen(false);
    setActiveComboBanner(
      `🐉 極限レイド『${RAID_BOSS_CONFIG.name}』降臨！仲間と連携して討伐せよ！`
    );
    setTimeout(() => setActiveComboBanner(null), 3600);
    addChat(
      'combat',
      'RaidBoss',
      `🐉 星蝕のレイド祭壇 (X:${RAID_BOSS_CONFIG.arenaCenter.x}, Z:${RAID_BOSS_CONFIG.arenaCenter.z}) へ転移し、${RAID_BOSS_CONFIG.name} に挑戦します！`
    );
  }, [addChat]);

  const handleRaidBossAutoSpawn = useCallback(
    (bossName: string) => {
      setActiveComboBanner(
        `🐉 ワールド緊急警報：${bossName} が星蝕のレイド祭壇に自動出現しました！(${Math.round(RAID_BOSS_RESPAWN_INTERVAL_SEC / 60)}分周期)`
      );
      setTimeout(() => setActiveComboBanner(null), 4200);
      addChat(
        'world',
        'RaidAlert',
        `🐉 【定時レイド出現】『${bossName}』が星蝕の祭壇 (X:${RAID_BOSS_CONFIG.arenaCenter.x}, Z:${RAID_BOSS_CONFIG.arenaCenter.z}) に降臨！右上の『🐉 レイド』ボタンで即時突入できます！`
      );
    },
    [addChat]
  );

  const handleMonsterAiEvent = useCallback(
    (monsterName: string, event: 'flee' | 'reinforce', count?: number) => {
      const now = Date.now();
      if (now - aiEventCooldownRef.current < 2800) return;
      aiEventCooldownRef.current = now;
      if (event === 'flee') {
        addChat('combat', 'EnemyAI', `🏃 ${monsterName} は瀕死を悟り、プレイヤーから距離を取って逃走体勢に入った！`);
      } else {
        addChat(
          'combat',
          'EnemyAI',
          `📣 ${monsterName} が咆哮を上げ、周囲の援軍（計${count || 1}体）を呼び寄せた！`
        );
      }
    },
    [addChat]
  );

  const handleRadarCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const resolved = worldApiRef.current?.resolveRadarClick?.(normX, normY);
      if (!resolved) return;

      const pin: RadarPinState = {
        id: `pin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        x: resolved.x,
        z: resolved.z,
        senderName: playerRef.current.name,
        inLabyrinth: resolved.inLabyrinth,
        expiresAt: Date.now() + 12000,
      };
      setActiveRadarPin(pin);
      if (pinExpiryTimerRef.current) clearTimeout(pinExpiryTimerRef.current);
      pinExpiryTimerRef.current = setTimeout(() => {
        setActiveRadarPin((cur) => (cur?.id === pin.id ? null : cur));
      }, 12000);
      soundFX.playGather();
      addChat(
        'party',
        playerRef.current.name,
        `📍 パーティーピンを設置しました (${pin.inLabyrinth ? '地下迷宮 ' : ''}X:${Math.round(pin.x)}, Z:${Math.round(pin.z)})`
      );
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'pin',
              id: pin.id,
              sender: playerRef.current.name,
              x: pin.x,
              z: pin.z,
              inLabyrinth: pin.inLabyrinth,
              expiresAt: pin.expiresAt,
            })
          );
        } catch {}
      }
    },
    [addChat]
  );

  // Equip title handler (enforces unlock check for exclusive ranking titles)
  const handleEquipTitle = (titleName: string) => {
    if (!isTitleUnlocked(playerRef.current, titleName)) {
      addChat(
        'system',
        'Title',
        `🔒 称号≪${titleName}≫は未解放です。無限階層ボスラッシュの週間ランキング上位報酬で解放できます！`
      );
      return;
    }
    setPlayer((p) => ({ ...p, activeTitle: titleName }));
    addChat('system', 'Title', `称号≪${titleName}≫を装着しました！`);
  };

  // Emote handler (triggers 3D character animation + overhead speech bubble + online broadcast)
  const handleTriggerEmote = (cmd: string, label: string) => {
    setEmoteBubble(label);
    worldApiRef.current?.triggerEmoteAnim(cmd);
    const fullText = `${label} (${cmd})`;
    addChat('world', player.name, fullText);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        wsRef.current.send(JSON.stringify({ type: 'emote', cmd, label }));
        wsRef.current.send(
          JSON.stringify({ type: 'chat', channel: 'world', sender: player.name, text: fullText })
        );
      } catch {}
    }
    setTimeout(() => setEmoteBubble(null), 3200);
  };

  // Online Multiplayer Room Switch, Peer Warp & Invite Handlers
  const handleSwitchMultiplayerRoom = useCallback(
    (nextRaw: string) => {
      const nextRoom = sanitizeMultiplayerRoomId(nextRaw);
      if (nextRoom === multiplayerRoomIdRef.current) return;
      setRemotePeers([]);
      setMultiplayerRoomId(nextRoom);
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('room', nextRoom);
        window.history.replaceState({}, '', url.toString());
      } catch {}
      addChat('system', 'Online', `🌐 マルチプレイルーム【${nextRoom}】へ移動しました！`);
    },
    [addChat]
  );

  const handleWarpToPeer = useCallback(
    (peer: RemotePeerState) => {
      if (peer.zone === 'labyrinth') {
        const targetFloor = peer.labyrinthFloor || 1;
        setPlayer((p) => ({ ...p, labyrinthFloor: targetFloor }));
        worldApiRef.current?.startLabyrinthFloor(targetFloor);
      } else if (peer.zone === 'infinite') {
        const targetFloor = peer.infiniteFloor || 1;
        setPlayer((p) => ({ ...p, infiniteFloor: targetFloor }));
        worldApiRef.current?.startInfiniteBossFloor(targetFloor);
      }
      worldApiRef.current?.teleportTo(peer.x, peer.z);
      setActiveModal(null);
      addChat('party', 'Online', `🚀 ${peer.name} の現在地へ合流ワープしました！`);
    },
    [addChat]
  );

  const handleInvitePeer = useCallback(
    (targetPeerId: string) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(
            JSON.stringify({
              type: 'party_invite',
              targetPeerId,
            })
          );
          addChat('party', 'Online', '📩 対象プレイヤーへパーティ合流の招待通知を送信しました！');
        } catch {}
      }
    },
    [addChat]
  );

  // Invite Luke to Party
  const handleInviteLuke = () => {
    worldApiRef.current?.summonLuke();
    setLukeSummoned(true);
    if (party.length < 4 && !party.some((m) => m.name.includes('ルーク'))) {
      setParty((prev) => [
        ...prev,
        { id: 'p_luke', name: 'ルーク (AI冒険者)', role: 'DPS', hpPercent: 100 },
      ]);
      addChat('party', 'System', 'テスト冒険者「ルーク」がパーティ討伐に参加しました！');
    }
  };

  // Market Buy/Sell handlers
  const handleBuyMarketItem = (listing: MarketListing) => {
    if (player.gold < listing.price) {
      addChat('system', 'Market', 'ゴールドが不足しています。');
      return;
    }
    setPlayer((p) => ({
      ...p,
      gold: p.gold - listing.price,
      stones: listing.category === 'stone' ? p.stones + listing.quantity : p.stones,
    }));
    if (listing.category === 'material') {
      setMaterials((m) => ({
        ...m,
        [listing.itemName]: (m[listing.itemName] || 0) + listing.quantity,
      }));
    }
    setMarketListings((prev) => prev.filter((item) => item.id !== listing.id));
    setJournal((prev) => recordItemCollection(prev, listing.itemName, listing.quantity).state);
    soundFX.playGather();
    addChat(
      'system',
      'Market',
      `露店で【${listing.itemName} ×${listing.quantity}】を ${listing.price.toLocaleString()} G で購入しました！`
    );
  };

  const handleSellMaterialToMarket = (matName: string, unitPrice: number) => {
    const owned = materials[matName] || 0;
    if (owned < 1) {
      addChat('system', 'Market', `売却する【${matName}】を保有していません。`);
      return;
    }
    const marketBonus = applyWeeklyGoldBonus(unitPrice);
    setMaterials((m) => ({ ...m, [matName]: m[matName] - 1 }));
    setPlayer((p) => ({ ...p, gold: p.gold + marketBonus.totalGold }));
    soundFX.playGather();
    addChat(
      'system',
      'Market',
      `【${matName}】を露店で売却し、+${marketBonus.totalGold.toLocaleString()} G${
        marketBonus.bonusGold > 0 ? ' (土日1.5倍)' : ''
      } を獲得しました！`
    );
  };

  // Mount & Spirit Pet handlers
  const handleToggleMount = (mountId: string) => {
    const mountObj = MOUNTS.find((m) => m.id === mountId);
    const isSame = player.activeMount === mountId;
    setPlayer((p) => ({ ...p, activeMount: isSame ? null : mountId }));
    soundFX.playMountSummon();
    addChat(
      'system',
      'Mount',
      isSame
        ? `騎乗マウント【${mountObj?.name}】から降りました。`
        : `3D騎乗マウント【${mountObj?.name}】に騎乗しました！(移動速度+${mountObj?.speedBonusPercent}% / ATK+${mountObj?.atkBonus})`
    );
  };

  const handleTogglePet = (petId: string) => {
    const petObj = SPIRIT_PETS.find((p) => p.id === petId);
    const isSame = player.activePet === petId;
    setPlayer((p) => ({ ...p, activePet: isSame ? null : petId }));
    soundFX.playMountSummon();
    addChat(
      'system',
      'Pet',
      isSame
        ? `聖霊ペット【${petObj?.name}】を帰還させました。`
        : `3D聖霊ペット【${petObj?.name}】を召喚しました！(${petObj?.regenText})`
    );
  };

  const handleTouchMoveInput = useCallback((mx: number, my: number) => {
    worldApiRef.current?.setMoveInput?.(mx, my);
  }, []);

  const handleToggleMobileDash = useCallback(() => {
    setMobileDashActive((prev) => {
      const next = !prev;
      worldApiRef.current?.setDashInput?.(next);
      return next;
    });
  }, []);

  const handleTouchJump = useCallback(() => {
    worldApiRef.current?.triggerJump?.();
  }, []);

  const handleTouchResetCamera = useCallback(() => {
    worldApiRef.current?.setCameraPreset?.('reset');
  }, []);

  // Starlight Pond Fishing handler (Plan 10: Consecutive Fishing Streak rare-fish bonus + Daily Mission progress)
  const handleCatchFish = (isSweetSpot: boolean) => {
    worldApiRef.current?.castFishingBobber();
    const res = resolveFishingCatch(
      playerRef.current,
      isSweetSpot,
      Math.random(),
      playerRef.current.fishingStreak || 0
    );
    const fishingMap = rollTreasureMapDrop(res.updatedPlayer, 'fishing');
    const finalPlayer = fishingMap
      ? addTreasureMap(res.updatedPlayer, fishingMap, 1)
      : res.updatedPlayer;
    setPlayer(finalPlayer);
    setLastCaughtFish(res.fish);
    setTotalFishCaught((c) => c + 1);
    setFishCounts((prev) => ({
      ...prev,
      [res.fish.id]: (prev[res.fish.id] || 0) + 1,
    }));
    setJournal((prev) => {
      let updated = recordItemCollection(prev, res.fish.name, 1).state;
      if (res.fish.stoneReward > 0) {
        updated = recordItemCollection(updated, 'refine_stone', res.fish.stoneReward, undefined, false)
          .state;
      }
      updated = {
        ...updated,
        lifetime: {
          ...updated.lifetime,
          totalFishCaught: updated.lifetime.totalFishCaught + 1,
          totalGoldEarned: updated.lifetime.totalGoldEarned + res.fish.goldValue,
        },
      };
      return appendTimelineEvent(
        updated,
        'item',
        `星見の泉で ${res.fish.rarity}【${res.fish.name}】を釣り上げた`
      );
    });
    soundFX.playCatch();
    addChat('system', 'Fishing', res.message);
    if (fishingMap) {
      addChat(
        'system',
        '秘宝古地図',
        `釣り上げたボトルの中から『${TREASURE_MAP_META[fishingMap].name}』を発見しました！`
      );
    }
    advanceDailyMission('gather_or_fish', 1);
    advanceWeeklyMission('gather_or_fish', 1);
  };

  // Astral Constellation Skill Tree & Ancient Map Treasure Hunt handlers
  const handleTreasureCompassUpdate = useCallback((info: TreasureCompassInfo | null) => {
    treasureCompassRef.current = info;
    setTreasureCompass(info);
  }, []);

  const handleUpgradeConstellationNode = useCallback(
    (nodeId: string) => {
      const res = upgradeConstellationNode(playerRef.current, nodeId);
      if (!res.success) {
        addChat('system', '星見の天文台', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', '星見の天文台', res.message);
      if (res.titleUnlocked) {
        setActiveComboBanner(`星盤キーストーン覚醒！称号≪${res.titleUnlocked}≫解放！`);
        setTimeout(() => setActiveComboBanner(null), 3500);
      }
    },
    [addChat]
  );

  const handleRespecConstellation = useCallback(() => {
    const res = respecConstellation(playerRef.current);
    if (!res.success) {
      addChat('system', '星見の天文台', res.message);
      return;
    }
    playerRef.current = res.updatedPlayer;
    setPlayer(res.updatedPlayer);
    soundFX.playGather();
    addChat('system', '星見の天文台', res.message);
  }, [addChat]);

  const handleStartTreasureHunt = useCallback(
    (rarity: TreasureMapRarity) => {
      const res = startTreasureHunt(playerRef.current, rarity);
      if (!res.success || !res.hunt) {
        addChat('system', '秘宝古地図', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('system', '秘宝古地図', res.message);
      setActiveModal(null);
      setActiveComboBanner(`古地図解読！目的地: ${res.hunt.biomeName} — コンパスを追って発掘しよう！`);
      setTimeout(() => setActiveComboBanner(null), 3600);
    },
    [addChat]
  );

  const handleAbandonTreasureHunt = useCallback(() => {
    const updated = abandonTreasureHunt(playerRef.current);
    playerRef.current = updated;
    setPlayer(updated);
    treasureCompassRef.current = null;
    setTreasureCompass(null);
    addChat('system', '秘宝古地図', '進行中の秘宝探索を破棄しました。');
  }, [addChat]);

  const handleBuyCommonTreasureMap = useCallback(() => {
    const res = buyCommonTreasureMap(playerRef.current);
    if (!res.success) {
      addChat('system', '秘宝古地図', res.message);
      return;
    }
    playerRef.current = res.updatedPlayer;
    setPlayer(res.updatedPlayer);
    soundFX.playGather();
    addChat('system', '秘宝古地図', res.message);
  }, [addChat]);

  const handleSynthesizeTreasureMap = useCallback(
    (fromRarity: 'common' | 'rare') => {
      const res = synthesizeTreasureMap(playerRef.current, fromRarity);
      if (!res.success) {
        addChat('system', '秘宝古地図', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playVictory();
      addChat('system', '秘宝古地図', res.message);
    },
    [addChat]
  );

  const handleExcavateTreasure = useCallback(() => {
    const res = excavateActiveTreasure(playerRef.current, materials);
    if (!res.success) {
      addChat('system', '秘宝古地図', res.message);
      return;
    }
    playerRef.current = res.updatedPlayer;
    setPlayer(res.updatedPlayer);
    setMaterials(res.updatedMaterials);
    treasureCompassRef.current = null;
    setTreasureCompass(null);
    worldApiRef.current?.triggerTreasureExcavateFx?.();
    soundFX.playVictory();
    setJournal((prev) =>
      appendTimelineEvent(prev, 'item', res.message)
    );
    addChat('system', '秘宝発掘', res.message);
    setActiveComboBanner(res.message);
    setTimeout(() => setActiveComboBanner(null), 4200);
  }, [addChat, materials]);

  handleExcavateTreasureRef.current = handleExcavateTreasure;

  // Adventurer Guild Bounty & Astral Roulette handlers
  const handleClaimGuildQuest = (quest: GuildQuestDefinition) => {
    if (claimedQuestIds.has(quest.id)) return;
    setClaimedQuestIds((prev) => {
      const next = new Set(prev);
      next.add(quest.id);
      return next;
    });
    const questExp = Math.max(80, Math.round(quest.rewardGold * 0.12));
    const expPreview = awardPlayerExp(playerRef.current, questExp);
    setPlayer((p) => {
      const withQuest: PlayerState = {
        ...p,
        gold: p.gold + quest.rewardGold,
        stones: p.stones + quest.rewardStones,
        guildMedals: (p.guildMedals || 0) + quest.rewardMedals,
      };
      return awardPlayerExp(withQuest, questExp).updatedPlayer;
    });
    setJournal((prev) => {
      let updated = recordItemCollection(prev, 'refine_stone', quest.rewardStones, undefined, false)
        .state;
      updated = {
        ...updated,
        lifetime: {
          ...updated.lifetime,
          totalGoldEarned: updated.lifetime.totalGoldEarned + quest.rewardGold,
        },
      };
      return appendTimelineEvent(
        updated,
        'guild',
        `ギルド依頼【${quest.title}】を達成 (+${quest.rewardGold.toLocaleString()} G / +${questExp} EXP)`
      );
    });
    soundFX.playVictory();
    addChat(
      'system',
      'Guild',
      `ギルド依頼【${quest.title}】を達成！ (+${quest.rewardGold.toLocaleString()} G / +${questExp} EXP / 魔石+${quest.rewardStones} / ギルド勲章+${quest.rewardMedals})`
    );
    if (expPreview.levelsGained > 0 && expPreview.message) {
      addChat('system', 'LevelUp', expPreview.message);
    }
  };

  const handleSpinRoulette = () => {
    const res = spinAstralRoulette(player, Math.random());
    if (!res.success) {
      addChat('system', 'Roulette', res.message);
      return;
    }
    setPlayer(res.updatedPlayer);
    setLastRoulettePrize(res.prize);
    if (res.prize) {
      const prize = res.prize;
      setJournal((prev) => {
        let updated = recordItemCollection(prev, prize.id, 1).state;
        if (prize.stonesGain > 0) {
          updated = recordItemCollection(updated, 'refine_stone', prize.stonesGain, undefined, false)
            .state;
        }
        updated = {
          ...updated,
          lifetime: {
            ...updated.lifetime,
            maxWeaponLv: Math.max(updated.lifetime.maxWeaponLv, res.updatedPlayer.weaponLv),
            totalGoldEarned: updated.lifetime.totalGoldEarned + prize.goldGain,
          },
        };
        return appendTimelineEvent(
          updated,
          'guild',
          `星辰ルーレット当選：${prize.tier}【${prize.name}】`
        );
      });
    }
    soundFX.playRouletteSpin();
    addChat('system', 'Roulette', res.message);
  };

  const handleBuyCasinoCoins = useCallback(
    (coinAmount: number) => {
      const res = buyCasinoCoins(playerRef.current, coinAmount);
      if (!res.success) {
        addChat('system', 'Casino', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('system', 'Casino', res.message);
    },
    [addChat]
  );

  const handleSellCasinoCoins = useCallback(
    (coinAmount: number) => {
      const res = sellCasinoCoins(playerRef.current, coinAmount);
      if (!res.success) {
        addChat('system', 'Casino', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      soundFX.playGather();
      addChat('system', 'Casino', res.message);
    },
    [addChat]
  );

  const handlePlayCasinoSlot = useCallback(
    (betCoins: number) => {
      const res = playCasinoSlot(playerRef.current, betCoins, [
        Math.random(),
        Math.random(),
        Math.random(),
      ]);
      if (res.success) {
        playerRef.current = res.updatedPlayer;
        setPlayer(res.updatedPlayer);
        advanceWeeklyMission('play_casino', 1);
        soundFX.playRouletteSpin();
        if (res.payout > 0) {
          if (res.payout >= betCoins * 8) {
            soundFX.playAchievement();
          } else {
            soundFX.playCatch();
          }
          addChat('system', 'Casino', `🎰 スロット：${res.outcomeLabel}`);
        }
      } else {
        addChat('system', 'Casino', res.outcomeLabel);
      }
      return {
        success: res.success,
        reels: res.reels,
        payout: res.payout,
        netProfit: res.netProfit,
        outcomeLabel: res.outcomeLabel,
      };
    },
    [addChat, advanceWeeklyMission]
  );

  const handlePlayCasinoHighLow = useCallback(
    (betCoins: number, currentCard: number, guess: 'high' | 'low') => {
      const res = playCasinoHighLow(playerRef.current, betCoins, currentCard, guess, Math.random());
      if (res.success) {
        playerRef.current = res.updatedPlayer;
        setPlayer(res.updatedPlayer);
        advanceWeeklyMission('play_casino', 1);
        if (res.result === 'win') {
          soundFX.playCatch();
          addChat('system', 'Casino', `🃏 ハイ&ロー：${res.outcomeLabel}`);
        } else if (res.result === 'push') {
          soundFX.playGather();
        } else {
          soundFX.playHit(false);
        }
      } else {
        addChat('system', 'Casino', res.outcomeLabel);
      }
      return {
        success: res.success,
        nextCard: res.nextCard,
        result: res.result,
        payout: res.payout,
        outcomeLabel: res.outcomeLabel,
      };
    },
    [addChat, advanceWeeklyMission]
  );

  const handlePlayCasinoRoulette = useCallback(
    (betCoins: number, bet: CasinoRouletteBet) => {
      const res = playCasinoRoulette(playerRef.current, betCoins, bet, Math.random());
      if (res.success) {
        playerRef.current = res.updatedPlayer;
        setPlayer(res.updatedPlayer);
        advanceWeeklyMission('play_casino', 1);
        soundFX.playRouletteSpin();
        if (res.won) {
          if (res.payout >= betCoins * 10) {
            soundFX.playAchievement();
          } else {
            soundFX.playCatch();
          }
          addChat('system', 'Casino', res.outcomeLabel);
        }
      } else {
        addChat('system', 'Casino', res.outcomeLabel);
      }
      return {
        success: res.success,
        pocket: res.pocket,
        color: res.color,
        won: res.won,
        payout: res.payout,
        outcomeLabel: res.outcomeLabel,
      };
    },
    [addChat, advanceWeeklyMission]
  );

  const handleRedeemCasinoPrize = useCallback(
    (prizeId: string) => {
      const res = redeemCasinoPrize(playerRef.current, prizeId);
      if (!res.success) {
        addChat('system', 'Casino', res.message);
        return;
      }
      playerRef.current = res.updatedPlayer;
      setPlayer(res.updatedPlayer);
      if (res.grantedItem) {
        const granted = res.grantedItem;
        setJournal((prev) =>
          appendTimelineEvent(
            recordItemCollection(prev, granted.baseName, 1, granted.rarity).state,
            'guild',
            `ロイヤルカジノVIP景品交換：${granted.rarity}【${granted.baseName}】`
          )
        );
      }
      soundFX.playAchievement();
      addChat('system', 'Casino', res.message);
    },
    [addChat]
  );

  const handleSaveSessionRecord = useCallback(() => {
    const curRun = runStatsRef.current;
    const curPlayer = playerRef.current;
    setJournal((prev) =>
      recordPastRun(prev, {
        outcome: 'session',
        kills: curRun.kills,
        bossesSlain: curRun.bossesSlain,
        maxDps: curRun.maxDps,
        maxCombo: highestComboRef.current,
        goldEarned: curRun.goldEarned,
        gathers: gatherCountRef.current,
        weaponLv: curPlayer.weaponLv,
        activeTitle: curPlayer.activeTitle,
      })
    );
    addChat('system', 'Journal', '現在の遠征戦績を冒険日誌アーカイブに保存しました！');
  }, [addChat]);

  const handleResetJournal = useCallback(() => {
    const fresh = createInitialJournalState();
    setJournal(fresh);
    addChat('system', 'Journal', '冒険日誌の記録を初期化しました。');
  }, [addChat]);

  const totalAtk = computeTotalAtk(player);
  const totalCrit = computeTotalCrit(player);
  const equippedSkills = useMemo(() => getEquippedSkills(player), [player]);
  const normalAttackEff = useMemo(
    () => getEffectiveSkillStats(player, NORMAL_ATTACK_SKILL),
    [player]
  );
  const guildRankInfo = getGuildRankInfo(player.guildMedals || 0);
  const hpPercent = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
  const mpPercent = Math.max(0, Math.min(100, Math.round((player.mp / player.maxMp) * 100)));
  const { clock: inGameClock, period: inGamePeriod } = formatInGameClock(timeOfDay);
  const currentDiffInfo =
    DIFFICULTY_TIERS.find((d) => d.id === difficulty) || DIFFICULTY_TIERS[1];

  const isInsideVillage = Math.hypot(pos.x - -44, pos.z - 34) < 30;
  const isInsideSnowVillage =
    Math.hypot(pos.x - SNOW_VILLAGE_CENTER.x, pos.z - SNOW_VILLAGE_CENTER.z) < 30;
  const isAnySafeVillage = isInsideVillage || isInsideSnowVillage;
  const isInsideLabyrinthRealm = pos.x < -135 && pos.z < -135;
  const isInsideSecondLabyrinth = pos.x > 165 && pos.z < -165;
  const isAnyLabyrinthRealm = isInsideLabyrinthRealm || isInsideSecondLabyrinth;
  const isInsideInfinitePartition = Math.hypot(pos.x - 0, pos.z - -135) <= 23;
  const isInsideDungeon = pos.z < -95 && !isAnyLabyrinthRealm;

  // Live Infinite Boss Rush Run Timer
  useEffect(() => {
    const isBossRushActive =
      gameState === 'playing' &&
      (isInsideInfinitePartition || Boolean(bossHud.active && bossHud.infiniteFloor));

    if (gameState === 'gameover') {
      infiniteRunStartedAtRef.current = null;
      infiniteRunIdRef.current = null;
      return;
    }

    if (!isBossRushActive) {
      return;
    }

    if (infiniteRunStartedAtRef.current === null) {
      startFreshInfiniteBossRun();
    }

    const intervalId = window.setInterval(() => {
      if (infiniteRunStartedAtRef.current !== null) {
        setCurrentBossRushElapsedMs(Math.max(0, Date.now() - infiniteRunStartedAtRef.current));
      }
    }, 150);

    return () => window.clearInterval(intervalId);
  }, [gameState, isInsideInfinitePartition, bossHud.active, bossHud.infiniteFloor, startFreshInfiniteBossRun]);

  const weeklyDayMods = useMemo(() => getWeeklyDayModifiers(), [realClock.dateText]);
  const currentBiomeInfo = getBiomeAtPosition(pos.x, pos.z);
  const currentZoneLabel = isInsideLabyrinthRealm
    ? `深淵の地下迷宮 [B${player.labyrinthFloor || 1}F / ${LABYRINTH_TOTAL_FLOORS}F]`
    : isInsideSecondLabyrinth
    ? `🕯️ 地下ダンジョン・第二迷宮 [B${player.secondLabyrinthFloor || 1}F / ${SECOND_LABYRINTH_TOTAL_FLOORS}F]`
    : isInsideInfinitePartition
    ? `無限階層ボスラッシュ [第${player.infiniteFloor || 1}層・仕切り結界隔離中]`
    : currentBiomeInfo.label;

  const stats: GameStats = {
    kills: runStats.kills,
    bossesSlain: runStats.bossesSlain,
    gathers: gatherCount,
    maxDps: runStats.maxDps,
    maxCombo: highestCombo,
    goldEarned: runStats.goldEarned,
    fishCaught: totalFishCaught,
    questsCompleted: claimedQuestIds.size,
  };
  const fulfillmentInfo = computeFulfillmentInfo(player, stats);

  const handleDismissAchievement = useCallback((id: string) => {
    setAchievementQueue((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleTestTriggerAchievement = useCallback((achievement: Achievement) => {
    setAchievementQueue((prev) => [...prev, achievement]);
    soundFX.playAchievement();
  }, []);

  const handleTest100Kills = useCallback(() => {
    setRunStats((prev) => ({
      ...prev,
      kills: Math.max(prev.kills, 100),
    }));
    addChat('system', 'Debug', '【偉業テスト】討伐数を100体に設定しました！アチーブメント判定が発動します。');
  }, [addChat]);

  const handleTestWeapon10 = useCallback(() => {
    setPlayer((prev) => ({
      ...prev,
      weaponLv: 10,
    }));
    soundFX.playEnhance(true);
    addChat('system', 'Debug', '【偉業テスト】武具精錬値を最高段階+10に設定しました！');
  }, [addChat]);

  // Check and trigger achievements whenever relevant stats or player state change
  useEffect(() => {
    const currentStats: GameStats = {
      kills: runStats.kills,
      bossesSlain: runStats.bossesSlain,
      gathers: gatherCount,
      maxDps: runStats.maxDps,
      maxCombo: highestCombo,
      goldEarned: runStats.goldEarned,
      fishCaught: totalFishCaught,
      questsCompleted: claimedQuestIds.size,
    };
    const newly = checkNewAchievements(
      currentStats,
      playerRef.current,
      unlockedAchievementIds
    );
    if (newly.length > 0) {
      setUnlockedAchievementIds((prev) => {
        const next = new Set(prev);
        newly.forEach((a) => next.add(a.id));
        return next;
      });
      setAchievementQueue((prev) => [...prev, ...newly]);
      setJournal((prev) => {
        let next = prev;
        newly.forEach((a) => {
          next = appendTimelineEvent(next, 'achievement', `偉業達成：【${a.title}】(${a.desc})`);
        });
        return next;
      });
      newly.forEach((a) => {
        addChat(
          'system',
          'Achievement',
          `★ 偉業達成！【${a.title}】(${a.desc}) - ${a.rewardText}`
        );
      });
    }
  }, [
    runStats.kills,
    runStats.bossesSlain,
    runStats.maxDps,
    runStats.goldEarned,
    gatherCount,
    highestCombo,
    totalFishCaught,
    claimedQuestIds.size,
    player.weaponLv,
    player.gold,
    player.activeMount,
    player.activePet,
    unlockedAchievementIds,
    addChat,
  ]);

  const dailyMissionBadgeCount = (() => {
    const dState = ensureDailyMissionState(player, new Date());
    const dMissions = getDailyMissionsForDate(dState.dateKey);
    return dMissions.filter(
      (m) => !dState.claimedIds.includes(m.id) && (dState.progress[m.id] || 0) >= m.target
    ).length;
  })();

  const ALL_MENU_ITEMS: Array<{
    id: Exclude<ActiveModalType, null>;
    category: 'adventure' | 'world' | 'life';
    title: string;
    subtitle: string;
    badge: string;
    accent: string;
  }> = [
    {
      id: 'worldmap',
      category: 'world',
      title: 'ワールド探索マップ・高速転移',
      subtitle: '各地ランドマーク発見状況の確認とワンタップ転移・ピン設置',
      badge: '探索＆ワープ',
      accent: 'border-cyan-400/75 bg-cyan-950/60 text-cyan-200',
    },
    {
      id: 'daily',
      category: 'world',
      title: 'デイリーミッション',
      subtitle: '日替わり目標を達成してゴールド・魔石・結晶を獲得',
      badge: dailyMissionBadgeCount > 0 ? `受取可 ${dailyMissionBadgeCount}件` : '日替わり報酬',
      accent: 'border-amber-400/80 bg-amber-950/60 text-amber-200',
    },
    {
      id: 'inventory',
      category: 'adventure',
      title: 'インベントリ・装備袋＆全素材一覧',
      subtitle: '装備中6部位・装備袋・分類別の全素材カウント・所持スキルブックを一括確認',
      badge: '整理＆所持数',
      accent: 'border-emerald-400/70 bg-emerald-950/60 text-emerald-200',
    },
    {
      id: 'blacksmith',
      category: 'adventure',
      title: '古代の鍛冶炉 (装備クラフト＆精錬)',
      subtitle: '装備クラフト・エンチャント刻印・分解交換・+100精錬＆進化',
      badge: '鍛造＆精錬',
      accent: 'border-amber-500/60 bg-amber-950/50 text-amber-200',
    },
    {
      id: 'gacha',
      category: 'adventure',
      title: '装備・剣ガチャ (11段階レアリティ鑑定)',
      subtitle: '通常装備・剣ガチャ / 神話覚醒ガチャ（A以上確定）＆排出確率表',
      badge: '装備・剣ガチャ',
      accent: 'border-fuchsia-400/75 bg-fuchsia-950/55 text-fuchsia-200',
    },
    {
      id: 'skills',
      category: 'adventure',
      title: 'スキルチェンジ・強化・スキルブック',
      subtitle: '初期4種＋スキルブック50種追加！スキル習得・4枠入替・強化',
      badge: 'スキルブック',
      accent: 'border-cyan-400/70 bg-cyan-950/60 text-cyan-200',
    },
    {
      id: 'astral',
      category: 'adventure',
      title: '星盤スキルツリー＆古地図秘宝',
      subtitle: '3系統パッシブ星座盤の強化・3Dオープンワールド秘宝発掘',
      badge:
        getAvailableConstellationPoints(player) > 0
          ? `未振分 ${getAvailableConstellationPoints(player)}pt`
          : '星盤＆秘宝',
      accent: 'border-amber-400/75 bg-amber-950/60 text-amber-200',
    },
    {
      id: 'cloudsave',
      category: 'world',
      title: 'Google連携・セーブ管理',
      subtitle: '3スロットSQL保存・セーブ時リセット確認・DB完全削除',
      badge: 'SQL連携',
      accent: 'border-sky-400/70 bg-sky-950/60 text-sky-200',
    },
    {
      id: 'village',
      category: 'world',
      title: `村2拠点・第一/第二迷宮(${LABYRINTH_TOTAL_FLOORS}F)・転移`,
      subtitle: 'サンクチュアリ村・白銀の雪村・地下第一/第二迷宮・3大バイオーム・無限迷宮',
      badge: '拠点＆迷宮',
      accent: 'border-emerald-500/60 bg-emerald-950/50 text-emerald-200',
    },
    {
      id: 'boss_ranking',
      category: 'world',
      title: '無限ボスラッシュ・ランキング',
      subtitle: bossRushRanking.bestRecord
        ? `自己ベスト: 第${bossRushRanking.bestRecord.clearedFloor}層 (${formatBossRushDuration(
            bossRushRanking.bestRecord.clearTimeMs
          )}) · 週間報酬＆TOP20記録`
        : '達成階層とクリア時間を保存し自己ベスト＆週間ランキング表示',
      badge:
        weeklyBossRushStatus.claimableCount > 0
          ? `報酬 ${weeklyBossRushStatus.claimableCount}件`
          : bossRushRanking.bestRecord
          ? `最高 第${bossRushRanking.bestRecord.clearedFloor}層`
          : '記録なし',
      accent: 'border-amber-400/75 bg-amber-950/60 text-amber-200',
    },
    {
      id: 'christmas',
      category: 'world',
      title: 'クリスマスイベント・サンタボス',
      subtitle: '聖夜ボス『サンタクロース』(倒すごとHP1.25倍)・12/24プレゼント・降雪切替',
      badge: christmasPresentStatus.canClaim ? '12/24開封可' : '聖夜祭',
      accent: 'border-red-400/80 bg-red-950/60 text-red-200',
    },
    {
      id: 'january',
      category: 'world',
      title: '1月限定イベント・なまはげボス',
      subtitle: januaryEventStatus.isActive
        ? `1月1日〜1月31日限定開催中！来訪神『大鬼なまはげ』討伐＆新春ギフト（残り${januaryEventStatus.daysRemaining}日）`
        : `1月1日〜1月31日の1か月限定（現在はロック中・次回開催まであと${januaryEventStatus.daysRemaining}日）`,
      badge: januaryEventStatus.isActive ? '1月開催中' : '1月限定',
      accent: januaryEventStatus.isActive
        ? 'border-amber-400/85 bg-red-950/70 text-amber-200'
        : 'border-slate-500/70 bg-slate-900/70 text-slate-300',
    },
    {
      id: 'multiplayer',
      category: 'world',
      title: 'オンラインマルチプレイ',
      subtitle: `ルーム【${multiplayerRoomId}】・他プレイヤーとの共闘＆合流ワープ`,
      badge: `${remotePeers.length + 1}人接続中`,
      accent: 'border-sky-400/75 bg-sky-950/60 text-sky-200',
    },
    {
      id: 'party',
      category: 'adventure',
      title: '遠征パーティ・役職・レイドランク',
      subtitle: 'Lv.10共闘・Lv.25役職設定・レイド難易度 E〜S・回復アイテム補給',
      badge: '共闘＆補給',
      accent: 'border-blue-500/60 bg-blue-950/50 text-blue-200',
    },
    {
      id: 'job',
      category: 'adventure',
      title: '転職・上位クラス (Lv.50)',
      subtitle: 'ホーリーナイト・ドラゴンブレイカー等へクラスチェンジ',
      badge: player.level >= ADVANCED_CONTENT_UNLOCK_LV ? '解放済' : 'Lv.50条件',
      accent: 'border-amber-400/70 bg-amber-950/60 text-amber-200',
    },
    {
      id: 'colosseum',
      category: 'adventure',
      title: 'コロシアム連戦 (Lv.50)',
      subtitle: '5段階ウェーブ制の闘技大会で遺品・魔石を大量獲得',
      badge: player.level >= ADVANCED_CONTENT_UNLOCK_LV ? '挑戦可' : 'Lv.50条件',
      accent: 'border-rose-400/70 bg-rose-950/60 text-rose-200',
    },
    {
      id: 'arena',
      category: 'adventure',
      title: '闘技場ランク戦 (Lv.50)',
      subtitle: '強豪デュエリスト5名との1vs1決闘で王者を目指す',
      badge: player.level >= ADVANCED_CONTENT_UNLOCK_LV ? '挑戦可' : 'Lv.50条件',
      accent: 'border-fuchsia-400/70 bg-fuchsia-950/60 text-fuchsia-200',
    },
    {
      id: 'bestiary',
      category: 'life',
      title: 'モンスター図鑑 (Bestiary)',
      subtitle: '全モンスターの遭遇/討伐数・弱点属性・部位破壊有効攻撃・ドロップ',
      badge: '弱点詳細付',
      accent: 'border-amber-400/70 bg-amber-950/50 text-amber-200',
    },
    {
      id: 'journal',
      category: 'life',
      title: 'エセリア冒険日誌・戦績グラフ',
      subtitle: 'リアルタイム戦績グラフ・アイテム収集カタログ・履歴',
      badge: '戦績グラフ',
      accent: 'border-indigo-500/60 bg-indigo-950/50 text-indigo-200',
    },
    {
      id: 'market',
      category: 'life',
      title: 'プレイヤー間トレード・土地マイショップ',
      subtitle: 'P2P装備取引・土地購入＆自分のショップ開店・生活充実度',
      badge: 'トレード＆店舗',
      accent: 'border-teal-500/60 bg-teal-950/50 text-teal-200',
    },
    {
      id: 'life',
      category: 'life',
      title: '錬金調理工房 (レシピクラフト)',
      subtitle: '採取素材から料理・霊薬を直接クラフト＆錬金熟練度UP',
      badge: '直接クラフト',
      accent: 'border-orange-500/60 bg-orange-950/50 text-orange-200',
    },
    {
      id: 'fishing',
      category: 'life',
      title: '星見の釣り堀 (手動タイミング釣り)',
      subtitle: 'ヒットゾーンに合わせて引き上げ伝説の星霊魚を釣る',
      badge: 'フィッシング',
      accent: 'border-cyan-500/60 bg-cyan-950/50 text-cyan-200',
    },
    {
      id: 'mount',
      category: 'life',
      title: '騎乗マウント＆聖霊ペット',
      subtitle: '移動速度+45%マウント騎乗・自動回復ペット召喚',
      badge: '3D召喚',
      accent: 'border-sky-500/60 bg-sky-950/50 text-sky-200',
    },
    {
      id: 'guild',
      category: 'life',
      title: '冒険者ギルド＆ルーレット',
      subtitle: '討伐依頼の報酬受取・星辰ルーレット抽選',
      badge: '依頼・抽選',
      accent: 'border-purple-500/60 bg-purple-950/50 text-purple-200',
    },
    {
      id: 'casino',
      category: 'life',
      title: 'ロイヤルカジノ',
      subtitle: 'スロット・ハイ&ロー・ルーレット＆VIP限定装備交換',
      badge: `${(player.casinoCoins || 0).toLocaleString()}枚`,
      accent: 'border-yellow-400/70 bg-amber-950/60 text-yellow-200',
    },
    {
      id: 'titles',
      category: 'life',
      title: '称号・偉業アチーブメント',
      subtitle: 'ステータス補正付き称号の装着・偉業ポップアップ',
      badge: '称号装着',
      accent: 'border-yellow-500/60 bg-yellow-950/50 text-yellow-200',
    },
    {
      id: 'emote',
      category: 'life',
      title: 'エモート・チャット発信',
      subtitle: '3Dキャラ頭上の吹き出し挨拶・応援メッセージ',
      badge: '交流',
      accent: 'border-pink-500/60 bg-pink-950/50 text-pink-200',
    },
    {
      id: 'controls',
      category: 'life',
      title: '操作ガイド・ショートカット一覧',
      subtitle: 'スマホのタッチ操作方法とPCショートカットキー一覧を確認',
      badge: 'ヘルプ',
      accent: 'border-sky-400/65 bg-sky-950/50 text-sky-200',
    },
  ];

  const handleOpenMenuModal = (modalId: Exclude<ActiveModalType, null>) => {
    setReturnToMenuOnBack(true);
    setMenuOpen(false);
    setMobileMapOpen(false);
    setMobileChatOpen(false);
    if (modalId === 'boss_ranking') {
      fetchOnlineRankings();
    } else if (modalId === 'multiplayer') {
      handleFetchServerRooms();
    }
    setActiveModal(modalId);
  };

  return (
    <div className="relative w-screen h-screen h-[100dvh] overflow-hidden select-none bg-[#0a1024]">
      {/* 0. Achievement Unlocked Popup Banner (Fixed Top Center) */}
      <AchievementPopup
        queue={achievementQueue}
        onDismiss={handleDismissAchievement}
      />
      <OfflineIndicator />
      <IOSHomeScreenGuideBanner />

      {/* 1. Isolated 3D WebGL Canvas */}
      <WorldCanvas
        gameState={gameState}
        playerLevel={player.level}
        weaponLv={player.weaponLv}
        showPartyAllies={showPartyAllies}
        allyRoles={player.allyRoles}
        raidBossRank={player.raidBossRank || 'E'}
        ownedShops={player.ownedShops}
        activeMount={player.activeMount}
        activePet={player.activePet}
        timeOfDay={timeOfDay}
        difficulty={difficulty}
        graphicsQuality={graphicsQuality}
        preferredGraphicsQuality={preferredGraphicsQuality}
        autoQualityEnabled={autoQualityEnabled}
        isMobileMode={isMobileHud}
        radarVisible={isMobileHud ? mobileMapOpen : !cinemaMode}
        visualStyle={visualStyle}
        cameraResponseSpeed={cameraResponseSpeed}
        autoCameraFollow={autoCameraFollow}
        weather={weather}
        radarMode={isAnyLabyrinthRealm ? 'auto' : radarMode}
        labyrinthFloor={player.labyrinthFloor || 1}
        labyrinthLayout={labyrinthLayout}
        labyrinthChestOpened={labyrinthChestOpened}
        secondLabyrinthFloor={player.secondLabyrinthFloor || 1}
        secondLabyrinthLayout={secondLabyrinthLayout}
        secondLabyrinthChestOpened={secondLabyrinthChestOpened}
        christmasSnowEnabled={christmasSnowEnabled}
        santaBossDefeatedCount={player.santaBossDefeatedCount || 0}
        activeTreasureHunt={getTreasureHuntState(player).activeHunt}
        constellationMoveSpeedPct={computeConstellationBonuses(player).moveSpeedPct}
        activeRadarPin={activeRadarPin}
        controlPrefs={controlPrefs}
        remotePeers={remotePeers}
        worldApiRef={worldApiRef}
        radarCanvasRef={radarCanvasRef}
        coordsTextRef={coordsTextRef}
        fpsTextRef={fpsTextRef}
        compassTrackRef={compassTrackRef}
        compassHeadingRef={compassHeadingRef}
        raidTimerTextRef={raidTimerTextRef}
        onPlayerMove={handlePlayerMove}
        onNearbyNpcChange={setNearbyNpc}
        onNearbyLabyrinthObjectChange={setNearbyLabyrinthObject}
        onMonsterEncounter={handleMonsterEncounter}
        onMonsterKill={handleMonsterKill}
        onPartBreak={handlePartBreak}
        onNodeGather={handleNodeGather}
        onPlayerDamage={handlePlayerDamage}
        onDamageDealt={handleDamageDealt}
        onAllyHealPlayer={handleAllyHealPlayer}
        onBossHudUpdate={setBossHud}
        onNormalAttackClick={handleNormalAttack}
        onAutoQualityAdjust={handleAutoQualityAdjust}
        onClimbLabyrinthStairs={handleClimbLabyrinthStairs}
        onClimbSecondLabyrinthStairs={handleClimbSecondLabyrinthStairs}
        onInfiniteBarrierBlocked={handleInfiniteBarrierBlocked}
        onInfiniteBossGimmick={handleInfiniteBossGimmick}
        onCalamityBossGimmick={handleCalamityBossGimmick}
        onRaidBossAutoSpawn={handleRaidBossAutoSpawn}
        onMonsterAiEvent={handleMonsterAiEvent}
        onDodgeStateChange={setDodgeState}
        onJustDodge={handleJustDodge}
        onLockedTargetUpdate={setLockedTarget}
        onTreasureCompassUpdate={handleTreasureCompassUpdate}
      />

      {/* Chaotic Boss Blind-Smoke Vignette Overlay (NO backdrop-blur) */}
      {gameState === 'playing' && blindSmokeActive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(15,23,42,0.18) 18%, rgba(24,10,48,0.88) 58%, rgba(5,5,14,0.97) 100%)',
          }}
        />
      )}

      {/* Active Chaotic Boss Gimmick Alert Banner */}
      {gameState === 'playing' && activeGimmickAlert && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none max-w-[92vw]"
        >
          <div className="px-4 py-2 rounded-xl border-2 border-fuchsia-400/85 bg-slate-950/92 text-fuchsia-100 shadow-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2">
            <span>{BOSS_GIMMICK_META[activeGimmickAlert.gimmick].icon}</span>
            <span className="truncate">
              [{activeGimmickAlert.bossName}] {activeGimmickAlert.text}
            </span>
          </div>
        </div>
      )}

      {/* Live Ops Announcement Banner (only shown if set by admin; clickable to open full notices) */}
      {opsStatus.announcement && (
        <div className="fixed top-1.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none max-w-[92vw]">
          <button
            type="button"
            data-testid="hud-announcement-banner"
            onClick={() => {
              setReturnToMenuOnBack(false);
              setNoticesModalOpen(true);
              fetchOpsStatus();
            }}
            className="pointer-events-auto cursor-pointer px-3.5 py-1 rounded-lg border border-amber-400/60 bg-slate-950/92 hover:bg-slate-900 text-amber-200 text-[11px] font-bold shadow-lg truncate max-w-[92vw] block"
          >
            📢 お知らせ: {opsStatus.announcement}
          </button>
        </div>
      )}

      {/* 1.2. Adaptive Graphics Quality Toast Banner (Top Center, non-blocking) */}
      {gameState === 'playing' && qualityToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="quality-auto-toast"
          className="fixed top-3.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none max-w-[92vw]"
        >
          <div
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-slate-950/92 shadow-2xl border transition-all duration-200 text-xs ${
              qualityToast.direction === 'down'
                ? 'border-amber-400/80 text-amber-100'
                : 'border-emerald-400/80 text-emerald-100'
            }`}
          >
            <span className="font-bold shrink-0">
              {qualityToast.direction === 'down' ? '⚠ 画質自動調整' : '✨ 画質自動復帰'}
            </span>
            <span className="text-slate-200 truncate">
              {QUALITY_LABELS[qualityToast.prevQuality]} →{' '}
              <strong
                className={
                  qualityToast.direction === 'down' ? 'text-amber-300' : 'text-emerald-300'
                }
              >
                {QUALITY_LABELS[qualityToast.nextQuality]}
              </strong>
            </span>
            <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
              ({qualityToast.fps} FPS)
            </span>
            <button
              type="button"
              tabIndex={-1}
              aria-label="通知を閉じる"
              onClick={() => setQualityToast(null)}
              className="ml-1 px-1.5 py-0.5 rounded text-[11px] text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 1.5. Side-Aligned Chat-Log Style Combat & Attack Feed (Both Smartphone & PC — Keeps Center 3D Screen Clear!) */}
      {gameState === 'playing' &&
        !activeModal &&
        !menuOpen &&
        (!isMobileHud || (!mobileMapOpen && !mobileChatOpen)) &&
        (damagePopups.length > 0 || Boolean(activeComboBanner)) && (
          <div
            data-testid="floating-damage-layer"
            className={`fixed z-15 pointer-events-none flex flex-col gap-1 overflow-hidden ${
              isMobileHud
                ? `left-1.5 w-[min(230px,54vw)] ${bossHud.active ? 'top-14' : 'top-2'}`
                : 'left-3 bottom-[184px] w-[330px] max-w-[38vw] justify-end'
            }`}
          >
            {activeComboBanner && (
              <div
                data-testid="side-combo-banner"
                className="bg-slate-950/90 border border-amber-400/85 border-l-4 border-l-amber-300 px-2.5 py-1 rounded-r-lg shadow-xl text-amber-200 font-extrabold text-[10px] sm:text-xs leading-snug break-words"
              >
                {activeComboBanner}
              </div>
            )}

            {damagePopups.length > 0 && (
              <div className="bg-slate-950/76 border border-slate-700/75 rounded-lg px-2 py-1 shadow-xl space-y-0.5">
                {damagePopups.map((dp) => {
                  const isTaken = dp.kind === 'taken';
                  const isCombo = dp.kind === 'combo';
                  const isCrit = dp.kind === 'crit';
                  const isAlly = dp.kind === 'ally';
                  const tagText = isTaken
                    ? '[被弾]'
                    : isCombo
                    ? '[秘技]'
                    : isCrit
                    ? '[CRIT]'
                    : isAlly
                    ? '[連携]'
                    : '[攻撃]';
                  const tagColor = isTaken
                    ? 'text-red-400'
                    : isCombo
                    ? 'text-fuchsia-300'
                    : isCrit
                    ? 'text-amber-300'
                    : isAlly
                    ? 'text-sky-300'
                    : 'text-emerald-300';
                  const textColor = isTaken
                    ? 'text-red-200'
                    : isCombo
                    ? 'text-amber-200 font-extrabold'
                    : isCrit
                    ? 'text-amber-100 font-bold'
                    : 'text-slate-200';
                  return (
                    <div
                      key={dp.id}
                      className="leading-snug flex items-baseline gap-1 text-[10px] sm:text-[11px] font-mono-num truncate"
                    >
                      <span className={`font-extrabold shrink-0 ${tagColor}`}>
                        {tagText}
                      </span>
                      <span className={`shrink-0 ${textColor}`}>
                        {isTaken
                          ? `-${dp.amount.toLocaleString()} HP`
                          : `${dp.amount.toLocaleString()} DMG`}
                      </span>
                      <span className="text-slate-400 text-[9px] sm:text-[10px] truncate">
                        {dp.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      {/* 2. Title Screen Overlay */}
      {gameState === 'title' && (
        <TitleScreen
          initialPlayerName={player.name}
          nameRegistered={Boolean(player.nameRegistered)}
          googleUser={googleUser}
          linkedGoogleAccount={player.linkedGoogleAccount ?? null}
          isGoogleAuthBusy={isGoogleAuthBusy}
          googleAuthNotice={googleAuthNotice}
          onGoogleLogin={handleGoogleLogin}
          onGoogleLogout={handleGoogleLogout}
          onStartGame={handleStartGame}
          onOpenControlSettings={() => handleOpenControlSettings()}
          onOpenNotices={() => {
            setReturnToMenuOnBack(false);
            setNoticesModalOpen(true);
            fetchOpsStatus();
          }}
          unreadNoticesCount={unreadNoticesCount}
          settingsOpen={controlSettingsOpen}
          controlHintText={`スマホ: ${
            controlPrefs.mobile.handedness === 'left' ? '右手移動・左手攻撃' : '左手移動・右手攻撃'
          } (サイズ ${Math.round(controlPrefs.mobile.actionButtonScale * 100)}%) / PC: ${formatKeyCodeLabel(
            controlPrefs.pc.keyBindings.moveUp
          )}${formatKeyCodeLabel(controlPrefs.pc.keyBindings.moveLeft)}${formatKeyCodeLabel(
            controlPrefs.pc.keyBindings.moveDown
          )}${formatKeyCodeLabel(controlPrefs.pc.keyBindings.moveRight)} · ${formatKeyCodeLabel(
            controlPrefs.pc.keyBindings.dash
          )} · ${formatKeyCodeLabel(controlPrefs.pc.keyBindings.jump)} · ${formatKeyCodeLabel(
            controlPrefs.pc.keyBindings.attack
          )}攻撃`}
        />
      )}

      {/* 3. Playing HUD Layer (Clean, High-Contrast, Non-Obstructive Layout) */}
      {gameState !== 'title' && (
        <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-1.5 sm:p-3 pt-[max(0.35rem,env(safe-area-inset-top))] pb-[max(0.35rem,env(safe-area-inset-bottom))] pl-[max(0.375rem,env(safe-area-inset-left))] pr-[max(0.375rem,env(safe-area-inset-right))] overflow-hidden">
          {/* ================= TOP BAR: CLEAR ON SMARTPHONES, FULL 3-COLUMN HUD ON DESKTOP ================= */}
          {isMobileHud ? (
            <div
              data-testid="mobile-top-minimal-layer"
              className="flex flex-col items-center gap-1 w-full pointer-events-none"
            >
              {cinemaMode && (
                <div className="pointer-events-auto self-end">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setCinemaMode(false)}
                    className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-cyan-400/70 text-cyan-200 text-[10px] font-extrabold shadow-lg cursor-pointer whitespace-nowrap"
                  >
                    表示を戻す
                  </button>
                </div>
              )}

              {/* Ultra-compact Boss HP Strip (only shown when actively fighting a Boss) */}
              {bossHud.active && (
                <div
                  data-testid="world-boss-banner"
                  className={`pointer-events-auto bg-slate-950/92 border px-2.5 py-1 rounded-xl w-full max-w-[340px] shadow-xl ${
                    bossHud.isRaidBoss
                      ? 'border-fuchsia-400/90'
                      : bossHud.isNamahageBoss
                      ? 'border-amber-400/90'
                      : 'border-red-500/85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] leading-tight mb-0.5">
                    <span className="font-extrabold text-amber-200 truncate">
                      {bossHud.infiniteFloor ? `【${bossHud.infiniteFloor}層】` : ''}
                      {bossHud.name}
                    </span>
                    <span className="font-mono-num font-bold text-red-200 whitespace-nowrap shrink-0">
                      {bossHud.hp.toLocaleString()}/{bossHud.maxHp.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-transform duration-150 origin-left ${
                        bossHud.isRaidBoss ? 'bg-fuchsia-500' : 'bg-red-500'
                      }`}
                      style={{
                        transform: `scaleX(${Math.max(0, bossHud.hp / Math.max(1, bossHud.maxHp))})`,
                      }}
                    />
                  </div>
                  {bossHud.telegraphActive && (
                    <div className="text-[9px] text-amber-300 font-extrabold mt-0.5 text-center truncate">
                      ⚠ 強攻撃予兆！回避でジャスト反撃
                    </div>
                  )}
                </div>
              )}

              {/* Ultra-compact Locked Target Strip (when no boss bar is showing) */}
              {!bossHud.active && !cinemaMode && lockedTarget && (
                <div
                  data-testid="locked-target-hud"
                  className="pointer-events-auto bg-slate-950/90 border border-cyan-400/75 rounded-lg px-2.5 py-1 w-full max-w-[260px] shadow-lg"
                >
                  <div className="flex items-center justify-between gap-1.5 text-[10px] mb-0.5">
                    <span className="font-bold text-cyan-200 truncate">
                      ロック: {lockedTarget.name}
                    </span>
                    <span className="font-mono-num text-slate-300 shrink-0">
                      {lockedTarget.distance.toFixed(0)}m
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-400 h-full transition-transform duration-150 origin-left"
                      style={{
                        transform: `scaleX(${Math.max(
                          0,
                          Math.min(1, lockedTarget.hp / Math.max(1, lockedTarget.maxHp))
                        )})`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
          <div className="flex flex-col gap-1.5 w-full">
            <div className="flex flex-col md:flex-row justify-between items-stretch md:items-start gap-1.5 md:gap-2 w-full">
              {/* Top-Left: Player Status & Collapsible Equipment Card (HP/MP always visible!) */}
              <div className="flex flex-col gap-1.5 pointer-events-auto w-full md:w-[344px]">
                <div className="bg-slate-950/92 border border-slate-700/90 px-3.5 py-2.5 rounded-xl shadow-2xl">
                  <div className="flex justify-between items-center text-xs text-slate-300 mb-1 gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        data-testid="hud-player-level"
                        className="shrink-0 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-num font-extrabold text-[11px] leading-none"
                      >
                        Lv.{player.level}
                      </span>
                      <span
                        className="text-amber-300 font-bold truncate"
                        title={`≪${player.activeTitle}≫ ${player.name} · ${player.job} Lv.${player.level}`}
                      >
                        {player.name} · {player.job}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="hud-multiplayer-btn"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleFetchServerRooms();
                          setActiveModal('multiplayer');
                        }}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer transition ${
                          multiplayerStatus === 'connected'
                            ? 'bg-sky-950/90 hover:bg-sky-800 border-sky-400/70 text-sky-200'
                            : 'bg-amber-950/90 hover:bg-amber-800 border-amber-400/70 text-amber-200'
                        }`}
                        title="オンラインマルチプレイのルーム切り替え・招待URLを開く"
                      >
                        {multiplayerStatus === 'connected' ? `ONLINE ${remotePeers.length + 1}人` : '再接続中'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setActiveModal((m) => (m === 'controls' ? null : 'controls'));
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-sky-300 font-bold cursor-pointer"
                        title="操作ガイド & ショートカット一覧 ([?]キー)"
                      >
                        ?
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="hud-cinema-toggle"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setCinemaMode((c) => !c);
                        }}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                          cinemaMode
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                        title="シネマモード（HUD最小化・[H]キー）"
                      >
                        HUD
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setTopHudCollapsed((c) => !c);
                        }}
                        className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-amber-300 font-bold cursor-pointer"
                      >
                        {topHudCollapsed ? '▾ 展開' : '▴ 畳む'}
                      </button>
                    </div>
                  </div>
                  {!topHudCollapsed && (
                    <div className="text-[10px] text-slate-400 truncate mb-1">
                      称号: <span className="text-amber-200/90 font-semibold">≪{player.activeTitle}≫</span>
                    </div>
                  )}

                  {/* Always-Visible HP / MP / EXP Vitality Bars */}
                  <div className="space-y-1.5 font-mono-num">
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span className="text-emerald-300 font-bold">HP (生命力)</span>
                        <span className="text-white font-bold">
                          {player.hp} / {player.maxHp}
                        </span>
                      </div>
                      <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-emerald-500 h-full transition-transform duration-150 origin-left"
                          style={{ transform: `scaleX(${hpPercent / 100})` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-0.5">
                        <span className="text-sky-300 font-bold">MP (魔力 · 自然回復)</span>
                        <span className="text-white font-bold">
                          {player.mp} / {player.maxMp}
                        </span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-sky-500 h-full transition-transform duration-150 origin-left"
                          style={{ transform: `scaleX(${mpPercent / 100})` }}
                        />
                      </div>
                    </div>
                    {(() => {
                      const nextExp = getExpForNextLevel(player.level);
                      const curExp = player.exp || 0;
                      const expPct = Math.max(0, Math.min(100, Math.round((curExp / nextExp) * 100)));
                      return (
                        <div data-testid="hud-player-exp">
                          <div className="flex justify-between text-[10px] mb-0.5">
                            <span className="text-amber-300 font-bold">
                              Lv.{player.level} EXP (次Lvまで)
                            </span>
                            <span className="text-amber-200 font-bold">
                              {curExp.toLocaleString()} / {nextExp.toLocaleString()} ({expPct}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                            <div
                              className="bg-amber-400 h-full transition-transform duration-150 origin-left"
                              style={{ transform: `scaleX(${expPct / 100})` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Compact summary line when top HUD is collapsed */}
                  {topHudCollapsed ? (
                    <div className="mt-1.5 pt-1 border-t border-slate-800/80 flex justify-between items-center text-[11px] font-mono-num text-slate-300">
                      <span className="text-amber-400 font-bold">
                        {player.gold.toLocaleString()} G · 魔石{player.stones} · 結晶{player.equipShards || 0}
                      </span>
                      <span className="text-sky-300 font-bold">
                        ATK {totalAtk} · 無限迷宮 第{player.infiniteFloor || 1}層
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center text-xs mt-2 pt-1.5 border-t border-slate-800 font-mono-num">
                        <span className="text-amber-400 font-bold">
                          {player.gold.toLocaleString()} G · 魔石 {player.stones} · 結晶 {player.equipShards || 0}
                        </span>
                        <span className="text-sky-300 font-semibold">
                          ATK {totalAtk} · 会心 {totalCrit}%
                        </span>
                      </div>

                      {(() => {
                        const slots = ALL_EQUIPMENT_SLOTS.map((slotKey) => {
                          const eqItem = getEquippedItemForSlot(player, slotKey);
                          const rarityId =
                            slotKey === 'weapon' ? player.weaponRarity : eqItem?.rarity;
                          return {
                            key: slotKey,
                            slotLabel: getEquipmentSlotLabel(slotKey),
                            icon: getEquipmentSlotIcon(slotKey),
                            summary: getEquippedSlotStatSummary(player, slotKey),
                            frameClass: getEquipmentRarityFrameClass(rarityId),
                            borderClass: getEquipmentRarityBorderClass(rarityId),
                          };
                        });

                        return (
                          <div
                            data-testid="hud-equipment-details"
                            className="mt-2 pt-2 border-t border-slate-800/90 flex flex-col gap-1.5"
                          >
                            <div className="flex justify-between items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-300 tracking-wide">
                                装備詳細 (希少度別)
                              </span>
                              <button
                                type="button"
                                tabIndex={-1}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setActiveModal('blacksmith');
                                }}
                                className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-[10px] font-bold cursor-pointer shrink-0 transition whitespace-nowrap"
                              >
                                装備・刻印 ({(player.equipmentBag || []).length})
                              </button>
                            </div>
                            <div className="flex flex-col gap-1">
                              {slots.map((slot) => {
                                const { summary } = slot;
                                const isHovered = hoveredEquipSlot === slot.key;
                                return (
                                  <div
                                    key={slot.key}
                                    className="relative"
                                    onMouseEnter={() => setHoveredEquipSlot(slot.key)}
                                    onMouseLeave={() =>
                                      setHoveredEquipSlot((cur) => (cur === slot.key ? null : cur))
                                    }
                                  >
                                    <button
                                      type="button"
                                      tabIndex={-1}
                                      data-testid={`hud-equip-slot-${slot.key}`}
                                      data-rarity={summary.rarityInfo.id}
                                      aria-describedby={
                                        isHovered ? `hud-equip-tooltip-${slot.key}` : undefined
                                      }
                                      onClick={(e) => {
                                        e.currentTarget.blur();
                                        setHoveredEquipSlot(null);
                                        setActiveModal('blacksmith');
                                      }}
                                      className={`w-full flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg border text-left transition cursor-pointer ${slot.frameClass}`}
                                    >
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="text-[11px] shrink-0" aria-hidden="true">
                                          {slot.icon}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-semibold shrink-0">
                                          {slot.slotLabel}
                                        </span>
                                        <span
                                          className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold leading-none shrink-0 ${summary.rarityInfo.badgeClass}`}
                                        >
                                          {summary.rarityInfo.label}
                                        </span>
                                        <span
                                          className={`text-[11px] font-bold truncate ${summary.rarityInfo.textClass}`}
                                        >
                                          {summary.name}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0 font-mono-num tabular-nums">
                                        {summary.enchants.length > 0 && (
                                          <span className="text-[9px] text-cyan-300 font-semibold">
                                            刻印{summary.enchants.length}
                                          </span>
                                        )}
                                        <span className="text-[11px] font-extrabold text-amber-200">
                                          +{summary.enhanceLv}
                                        </span>
                                      </div>
                                    </button>

                                    {isHovered && (
                                      <div
                                        role="tooltip"
                                        id={`hud-equip-tooltip-${slot.key}`}
                                        data-testid={`hud-equip-tooltip-${slot.key}`}
                                        className={`pointer-events-none absolute z-30 left-0 top-full mt-1.5 md:left-full md:top-1/2 md:-translate-y-1/2 md:mt-0 md:ml-2.5 w-64 rounded-xl border bg-slate-950/96 backdrop-blur-md p-2.5 shadow-2xl ${slot.borderClass}`}
                                      >
                                        <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-800/90">
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-xs shrink-0" aria-hidden="true">
                                              {slot.icon}
                                            </span>
                                            <span
                                              className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold leading-none shrink-0 ${summary.rarityInfo.badgeClass}`}
                                            >
                                              {summary.rarityInfo.label}
                                            </span>
                                            <span
                                              className={`text-xs font-bold truncate ${summary.rarityInfo.textClass}`}
                                            >
                                              {summary.name}
                                            </span>
                                          </div>
                                          <span className="text-xs font-mono-num tabular-nums font-extrabold text-amber-300 shrink-0">
                                            +{summary.enhanceLv}
                                          </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono-num tabular-nums">
                                          <div className="flex justify-between items-center">
                                            <span className="text-slate-400">ATK</span>
                                            <span className="text-sky-300 font-bold">
                                              +{summary.atkBonus.toLocaleString()}
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-slate-400">会心率</span>
                                            <span className="text-amber-300 font-bold">
                                              +{summary.critBonus}%
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-slate-400">HPボーナス</span>
                                            <span className="text-emerald-300 font-bold">
                                              +{summary.maxHpBonus.toLocaleString()}
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-slate-400">MPボーナス</span>
                                            <span className="text-indigo-300 font-bold">
                                              +{summary.maxMpBonus.toLocaleString()}
                                            </span>
                                          </div>
                                        </div>

                                        {summary.enchants.length > 0 ? (
                                          <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 flex flex-col gap-0.5 text-[10px]">
                                            {summary.enchants.map((enc, idx) => (
                                              <div
                                                key={`${enc.id}_${idx}`}
                                                className="flex justify-between items-center gap-1.5 text-cyan-200"
                                              >
                                                <span className="truncate">✦ {enc.name}</span>
                                                <span className="text-[9px] text-slate-400 font-mono-num shrink-0">
                                                  {enc.tier}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        ) : (
                                          <div className="mt-1.5 pt-1 border-t border-slate-800/80 text-[10px] text-slate-400">
                                            刻印なし · クリックで鍛冶屋を開く
                                          </div>
                                        )}

                                        {summary.enchants.length > 0 && (
                                          <div className="mt-1 pt-1 border-t border-slate-800/60 text-[9px] text-slate-400">
                                            クリックで装備変更・強化・刻印を開く
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </div>

                {/* Nearby 3D NPC Contextual Talk Prompt */}
                {nearbyNpc && (
                  <div className="bg-emerald-950/95 border-2 border-emerald-400 px-3.5 py-2 rounded-xl shadow-2xl flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-emerald-300">
                        近くにNPCがいます ({nearbyNpc.roleTitle})
                      </div>
                      <div className="text-xs font-bold text-white truncate">
                        {nearbyNpc.name}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedNpc(nearbyNpc);
                        if (nearbyNpc.type === 'christmas') {
                          setActiveModal('christmas');
                        } else if (nearbyNpc.type === 'astral') {
                          setAstralInitialTab('constellation');
                          setActiveModal('astral');
                        } else {
                          setActiveModal('village');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                    >
                      {nearbyNpc.type === 'christmas'
                        ? '🎄 イベントを開く'
                        : nearbyNpc.type === 'astral'
                        ? '星見の天文台を開く'
                        : '話しかける / 買取'}
                    </button>
                  </div>
                )}

                {/* Active 3D Ancient Treasure Hunt Compass Strip */}
                {(() => {
                  const activeHunt = getTreasureHuntState(player).activeHunt;
                  if (!activeHunt) return null;
                  const meta = TREASURE_MAP_META[activeHunt.rarity];
                  const compass = treasureCompass;
                  return (
                    <div
                      data-testid="treasure-hunt-compass"
                      className="rounded-xl border border-amber-400/55 bg-[#0a1024]/92 px-3.5 py-2 shadow-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-[#121a33]"
                          aria-hidden="true"
                        >
                          <span
                            className="inline-block text-sm font-bold text-amber-300 transition-transform duration-150"
                            style={{
                              transform: `rotate(${compass ? compass.relativeArrowDeg : 0}deg)`,
                            }}
                          >
                            ▲
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-300 truncate">
                            <span className={`font-semibold ${meta.textClass}`}>
                              秘宝探索 · {activeHunt.biomeName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-semibold text-white">
                              {compass ? `${compass.cardinalDir} ${compass.distanceMeters}m` : '計測中'}
                            </span>
                          </div>
                          <div className="text-[11px] text-amber-200 truncate">
                            {compass ? compass.heatLabel : activeHunt.hintText}
                          </div>
                        </div>
                      </div>

                      {compass?.canDig ? (
                        <button
                          type="button"
                          onClick={handleExcavateTreasure}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          [F] 発掘する
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAstralInitialTab('treasure');
                            setActiveModal('astral');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-[#121a33] hover:border-amber-400/50 text-slate-200 text-xs font-medium cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          古地図詳細
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* Nearby Labyrinth Treasure Chest or Lost Villager Prompt (1st & 2nd Labyrinth) */}
                {isAnyLabyrinthRealm &&
                  nearbyLabyrinthObject === 'chest' &&
                  !(isInsideSecondLabyrinth ? secondLabyrinthChestOpened : labyrinthChestOpened) && (
                    <div
                      data-testid="labyrinth-chest-prompt"
                      className="bg-amber-950/95 border-2 border-amber-400 px-3.5 py-2 rounded-xl shadow-2xl flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-amber-300">
                          📦 {isInsideSecondLabyrinth ? '第二迷宮 ' : ''}B
                          {isInsideSecondLabyrinth
                            ? player.secondLabyrinthFloor || 1
                            : player.labyrinthFloor || 1}
                          F 秘宝の宝箱を発見！
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          ゴールド・魔石・結晶・装備のチャンス
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenLabyrinthChest}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs cursor-pointer shrink-0"
                      >
                        [E] 宝箱を開ける
                      </button>
                    </div>
                  )}

                {isAnyLabyrinthRealm && nearbyLabyrinthObject === 'villager' && (
                  <div
                    data-testid="labyrinth-villager-prompt"
                    className="bg-emerald-950/95 border-2 border-emerald-400 px-3.5 py-2 rounded-xl shadow-2xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-emerald-300">
                        🧑‍🌾 {isInsideSecondLabyrinth ? '第二迷宮 ' : ''}B
                        {isInsideSecondLabyrinth
                          ? player.secondLabyrinthFloor || 1
                          : player.labyrinthFloor || 1}
                        F 迷いの村人が助けを求めています
                      </div>
                      <div className="text-xs font-bold text-white truncate">
                        {(isInsideSecondLabyrinth
                          ? secondLabyrinthVillagerAided
                          : labyrinthVillagerAided)
                          ? '救出済み（会話可能）'
                          : '救出すると回復＆お礼の報酬！'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAidLabyrinthVillager}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs cursor-pointer shrink-0"
                    >
                      {(isInsideSecondLabyrinth
                        ? secondLabyrinthVillagerAided
                        : labyrinthVillagerAided)
                        ? '[E] 話す'
                        : '[E] 助ける'}
                    </button>
                  </div>
                )}

                {/* Contextual Infinite Arena Fence Prompt when standing outside locked perimeter */}
                {!isInsideInfinitePartition &&
                  !isAnyLabyrinthRealm &&
                  Math.hypot(
                    pos.x - INFINITE_ARENA_CENTER.x,
                    pos.z - INFINITE_ARENA_CENTER.z
                  ) <= 32 && (
                    <div
                      data-testid="infinite-fence-prompt"
                      className="bg-rose-950/95 border-2 border-rose-400/85 px-3.5 py-2 rounded-xl shadow-2xl flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-rose-300">
                          鉄柵と封印結界で封鎖中
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          無限階層ボスラッシュはボタン転移限定
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTeleportZone('dungeon_arena')}
                        className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs cursor-pointer shrink-0"
                      >
                        無限階層へ移動
                      </button>
                    </div>
                  )}
              </div>

              {/* Top-Center: 3D Horizontal Compass Bar + Raid 5-Min Timer + World/Raid Boss Banner */}
              <div className="flex flex-col items-center gap-1.5 flex-1 min-w-0 pointer-events-none">
                <div
                  data-testid="hud-compass-bar"
                  className={`${
                    topHudCollapsed ? 'hidden md:flex' : 'flex'
                  } pointer-events-auto bg-slate-950/92 border border-slate-700/90 rounded-xl px-3 py-1.5 shadow-2xl flex-col items-center gap-0.5 w-full max-w-[360px]`}
                >
                  <div className="flex justify-between items-center w-full text-[10px] font-mono-num px-1 gap-1.5">
                    <span className="text-slate-400 font-semibold whitespace-nowrap shrink-0">方位</span>
                    <span
                      ref={compassHeadingRef}
                      data-testid="hud-compass-heading"
                      className="text-amber-300 font-extrabold whitespace-nowrap shrink-0"
                    >
                      N (北) 0°
                    </span>
                    <span
                      ref={raidTimerTextRef}
                      data-testid="hud-raid-timer"
                      className="text-fuchsia-300 font-bold whitespace-nowrap shrink-0"
                      title="5分ごとに極限レイドボス『アビス・バハムート』が自動出現します"
                    >
                      次レイド 5:00
                    </span>
                  </div>
                  <div className="relative w-full h-6 overflow-hidden rounded bg-slate-900/95 border border-slate-800">
                    <div className="absolute left-1/2 top-0 -translate-x-1/2 z-10 text-amber-400 text-[9px] leading-none font-black">
                      ▼
                    </div>
                    <div
                      ref={compassTrackRef}
                      className="absolute top-0 bottom-0 left-1/2 will-change-transform"
                    >
                      {COMPASS_TICKS.map((tick) => (
                        <div
                          key={tick.deg}
                          style={{ left: `${tick.deg * 2}px` }}
                          className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-end pb-0.5"
                        >
                          {tick.label && (
                            <span
                              className={`text-[10px] font-extrabold leading-none ${
                                tick.label === 'N'
                                  ? 'text-rose-400'
                                  : tick.label.length === 1
                                  ? 'text-sky-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {tick.label}
                            </span>
                          )}
                          <div
                            className={`w-px mt-0.5 ${
                              tick.label
                                ? 'h-2 bg-amber-400/90'
                                : tick.isMajor
                                ? 'h-1.5 bg-slate-400/70'
                                : 'h-1 bg-slate-600/60'
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Real-Time Date & Clock Pill + Christmas Event Quick Trigger */}
                <div
                  data-testid="hud-realtime-clock"
                  className="pointer-events-auto flex items-center justify-between gap-2 bg-slate-950/92 border border-amber-400/50 rounded-xl px-3 py-1 shadow-xl w-full max-w-[360px]"
                >
                  <div className="min-w-0 flex flex-col">
                    <span className="text-[11px] font-mono-num font-extrabold text-amber-200 truncate">
                      {realClock.dateText} {realClock.timeText}
                    </span>
                    <span
                      data-testid="hud-weekly-modifier"
                      title={weeklyDayMods.detailLabel}
                      className={`text-[10px] font-bold truncate ${weeklyDayMods.accentClass}`}
                    >
                      {weeklyDayMods.shortLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="hud-christmas-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setActiveModal('christmas');
                    }}
                    className={`px-2 py-0.5 rounded border text-[10px] font-extrabold cursor-pointer shrink-0 transition ${
                      christmasPresentStatus.canClaim
                        ? 'bg-amber-400 border-yellow-200 text-slate-950 animate-pulse'
                        : 'bg-red-900/90 hover:bg-red-700 border-red-400/70 text-amber-200'
                    }`}
                  >
                    {christmasPresentStatus.canClaim ? '12/24受取' : '聖夜祭'}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="hud-january-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setActiveModal('january');
                    }}
                    className={`px-2 py-0.5 rounded border text-[10px] font-extrabold cursor-pointer shrink-0 transition ${
                      januaryEventStatus.isActive
                        ? 'bg-gradient-to-r from-red-600 to-amber-500 border-amber-200 text-white animate-pulse'
                        : 'bg-slate-900/90 hover:bg-slate-800 border-amber-500/50 text-amber-200/85'
                    }`}
                  >
                    {januaryEventStatus.isActive ? '1月祭 開催中' : '1月祭'}
                  </button>
                </div>

                {bossHud.active && (
                  <div
                    data-testid="world-boss-banner"
                    className={`pointer-events-auto bg-slate-950/95 border-2 px-4 py-2.5 rounded-xl w-full md:w-[450px] max-w-full shadow-2xl ${
                      bossHud.isNamahageBoss
                        ? 'border-amber-400/95'
                        : bossHud.isSantaBoss
                        ? 'border-red-400/95'
                        : bossHud.isRaidBoss
                        ? 'border-fuchsia-400/90'
                        : 'border-red-500/80'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs mb-1 gap-2">
                      <span
                        className={`font-bold tracking-wide truncate ${
                          bossHud.isNamahageBoss
                            ? 'text-amber-300'
                            : bossHud.isSantaBoss
                            ? 'text-amber-300'
                            : bossHud.isRaidBoss
                            ? 'text-fuchsia-300'
                            : 'text-red-300'
                        }`}
                      >
                        {bossHud.isNamahageBoss
                          ? '[1月限定ボス] '
                          : bossHud.isSantaBoss
                          ? '[クリスマスイベントボス] '
                          : bossHud.isRaidBoss
                          ? `[極限レイド · Phase ${bossHud.raidPhase || 1}${bossHud.raidPhase === 2 ? ' 星蝕覚醒' : ''}] `
                          : bossHud.infiniteFloor
                          ? `【無限迷宮 第${bossHud.infiniteFloor}層】`
                          : ''}
                        {bossHud.name}
                      </span>
                      <span
                        className={`font-mono-num font-bold whitespace-nowrap ${
                          bossHud.isRaidBoss ? 'text-fuchsia-200' : 'text-red-200'
                        }`}
                      >
                        HP {bossHud.hp.toLocaleString()} / {bossHud.maxHp.toLocaleString()}
                      </span>
                    </div>
                    <div
                      className={`w-full bg-slate-900 h-2.5 rounded-full overflow-hidden mb-1.5 border ${
                        bossHud.isRaidBoss ? 'border-fuchsia-800/70' : 'border-red-900/60'
                      }`}
                    >
                      <div
                        className={`h-full transition-transform duration-150 origin-left ${
                          bossHud.isRaidBoss ? 'bg-fuchsia-500' : 'bg-red-500'
                        }`}
                        style={{
                          transform: `scaleX(${Math.max(0, bossHud.hp / bossHud.maxHp)})`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-slate-300 tabular-nums">
                      <span>
                        体幹: {bossHud.stagger}/{bossHud.maxStagger}{' '}
                        {bossHud.isStaggered ? '(ブレイク中)' : ''}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>
                          部位: 双角{bossHud.hornBroken ? '[破]' : '[健]'} · 翼
                          {bossHud.wingsBroken ? '[破]' : '[健]'}
                        </span>
                        {bossHud.infiniteFloor && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              data-testid="boss-banner-open-ranking"
                              onClick={() => setActiveModal('boss_ranking')}
                              className="px-2 py-0.5 rounded bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-[10px] cursor-pointer whitespace-nowrap"
                              title="無限階層ボスラッシュの自己ベスト＆ローカルランキングを表示"
                            >
                              ランキング
                            </button>
                            <button
                              type="button"
                              data-testid="boss-banner-reset-floor"
                              onClick={() => handleResetInfiniteDungeon(false)}
                              className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[10px] cursor-pointer whitespace-nowrap"
                              title="無限階層ボスラッシュを第1層へリセット（HP/MP全回復・タイマー再計測）"
                            >
                              第1層リセット
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {bossHud.infiniteFloor && (
                      <div
                        data-testid="boss-banner-timer-row"
                        className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-red-900/50 text-[11px]"
                      >
                        <span className="font-mono-num font-bold text-amber-300">
                          経過: {formatBossRushDuration(currentBossRushElapsedMs)}
                        </span>
                        <span className="font-mono-num text-yellow-200/95">
                          {bossRushRanking.bestRecord
                            ? `自己ベスト: 第${bossRushRanking.bestRecord.clearedFloor}層 (${formatBossRushDuration(
                                bossRushRanking.bestRecord.clearTimeMs
                              )})`
                            : '自己ベスト: 未達成'}
                        </span>
                      </div>
                    )}
                    {bossHud.infiniteFloor && (bossHud.evadeActive || bossHud.summonActive) && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {bossHud.evadeActive && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-900/90 border border-sky-400/70 text-sky-200 text-[10px] font-bold">
                            回避機構({INFINITE_BOSS_EVADE_START_FLOOR}層+)
                          </span>
                        )}
                        {bossHud.summonActive && (
                          <span className="px-1.5 py-0.5 rounded bg-purple-900/90 border border-purple-400/70 text-purple-200 text-[10px] font-bold">
                            眷属召喚({INFINITE_BOSS_SUMMON_START_FLOOR}層+)
                          </span>
                        )}
                      </div>
                    )}
                    {bossHud.telegraphActive && (
                      <div className="text-[11px] text-amber-300 font-extrabold mt-1 bg-rose-950/85 border border-rose-400/70 rounded px-2 py-1">
                        ⚠ 強攻撃予兆警報: {bossHud.isRaidBoss ? '紫黒の星蝕サークルから退避！' : '赤い警告サークルから退避！'} — [Q]回避でジャスト回避チャンス！
                      </div>
                    )}
                  </div>
                )}

                {/* Plan 02: Locked-On Target Mini-HUD */}
                {!cinemaMode && lockedTarget && (
                  <div
                    data-testid="locked-target-hud"
                    className="pointer-events-auto bg-slate-950/92 border border-cyan-400/75 rounded-xl px-3.5 py-2 w-full max-w-[340px] shadow-xl"
                  >
                    <div className="flex justify-between items-center text-xs gap-2 mb-1">
                      <span className="font-extrabold text-cyan-200 truncate">
                        ロック: {lockedTarget.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono-num">
                        <span className="text-[10px] text-slate-300">
                          {lockedTarget.distance.toFixed(1)}m
                        </span>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            worldApiRef.current?.clearTargetLock?.();
                          }}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer"
                        >
                          ✕ 解除
                        </button>
                      </div>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="bg-cyan-400 h-full transition-transform duration-150 origin-left"
                        style={{
                          transform: `scaleX(${Math.max(
                            0,
                            Math.min(1, lockedTarget.hp / Math.max(1, lockedTarget.maxHp))
                          )})`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono-num text-slate-300 mt-0.5">
                      <span>
                        HP {Math.max(0, Math.round(lockedTarget.hp)).toLocaleString()} /{' '}
                        {Math.round(lockedTarget.maxHp).toLocaleString()}
                      </span>
                      <span className="text-cyan-300">[Tab/F] ターゲット切替</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Top-Right: Cinema Mode Restore Pill OR Real-time 2D Radar Minimap + Zone Controls */}
              {cinemaMode ? (
                <div className="pointer-events-auto flex justify-end">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setCinemaMode(false)}
                    className="px-3 py-1.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-400/70 text-cyan-200 text-xs font-extrabold shadow-xl cursor-pointer"
                  >
                    シネマモード解除 [H]
                  </button>
                </div>
              ) : (
              <div
                className={`${
                  topHudCollapsed ? 'hidden md:flex' : 'flex'
                } flex-col items-end gap-2 pointer-events-auto w-full max-h-[42dvh] overflow-y-auto md:max-h-none md:overflow-visible ${
                  radarExpanded ? 'md:w-[490px]' : 'md:w-[408px]'
                }`}
              >
                <div className="bg-slate-950/92 border border-slate-700/90 p-2.5 rounded-xl w-full shadow-2xl">
                  <div className="flex items-start gap-2.5">
                    {/* REAL-TIME 2D MINIMAP RADAR (Canvas-drawn directly from WorldCanvas loop) */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <div
                        data-testid="realtime-radar-map"
                        className={`relative rounded-lg bg-slate-900 border border-slate-600/90 overflow-hidden shadow-inner transition-all duration-150 ${
                          radarExpanded
                            ? 'w-48 h-48 sm:w-56 sm:h-56'
                            : 'w-32 h-32 sm:w-36 sm:h-36'
                        }`}
                        title="リアルタイムマップ (▲自分+視界 / 🪜黄色破線→階段 / 緑:村安全結界 / 紫:無限迷宮 / 赤:モンスター / ◆金:ボス / 水:仲間)"
                      >
                        <canvas
                          ref={radarCanvasRef}
                          width={240}
                          height={240}
                          onClick={handleRadarCanvasClick}
                          data-testid="realtime-radar-canvas"
                          className="w-full h-full block cursor-crosshair"
                          title="クリックでパーティー共有ピンを設置 (12秒間表示)"
                        />
                        <div className="absolute top-1 left-1 flex items-center gap-1 pointer-events-auto">
                          {isAnyLabyrinthRealm ? (
                            <span
                              className={`px-1.5 py-0.5 rounded bg-slate-950/85 border text-[9px] font-extrabold font-mono-num ${
                                isInsideSecondLabyrinth
                                  ? 'border-sky-400/80 text-sky-200'
                                  : 'border-cyan-400/70 text-cyan-200'
                              }`}
                            >
                              {isInsideSecondLabyrinth
                                ? `第二B${player.secondLabyrinthFloor || 1}F`
                                : `B${player.labyrinthFloor || 1}F 地下図`}
                            </span>
                          ) : (
                            <button
                              type="button"
                              tabIndex={-1}
                              data-testid="radar-mode-toggle"
                              onClick={(e) => {
                                e.currentTarget.blur();
                                setRadarMode((m) => (m === 'local' ? 'world' : 'local'));
                              }}
                              className="px-1.5 py-0.5 rounded bg-slate-950/85 hover:bg-sky-600 border border-slate-600 text-sky-200 hover:text-white text-[9px] font-bold cursor-pointer transition"
                              title="周辺拡大表示とワールド全体表示を切り替えます"
                            >
                              {radarMode === 'local' ? '周辺' : '全体'}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="radar-size-toggle"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setRadarExpanded((v) => !v);
                          }}
                          className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/85 hover:bg-amber-500 border border-slate-600 text-slate-200 hover:text-slate-950 text-[9px] font-bold cursor-pointer transition"
                          title="マップサイズを拡大/縮小します"
                        >
                          {radarExpanded ? '縮小' : '拡大'}
                        </button>
                      </div>
                      <div
                        className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[9px] font-semibold text-slate-300 leading-tight ${
                          radarExpanded ? 'max-w-[224px]' : 'max-w-[144px]'
                        }`}
                      >
                        <span className="text-emerald-300">▲自分</span>
                        <span className="text-rose-400">●敵</span>
                        <span className="text-amber-300">◆ボス</span>
                        <span className="text-sky-300">仲間</span>
                        <span className="text-cyan-300">クリックでピン</span>
                        {isAnyLabyrinthRealm && (() => {
                          const stairWorld = isInsideSecondLabyrinth
                            ? getSecondLabyrinthPortalWorld(secondLabyrinthLayout)
                            : getLabyrinthStairPortalWorld(labyrinthLayout);
                          return (
                            <span className="text-yellow-300 font-bold font-mono-num">
                              階段 {Math.round(Math.hypot(pos.x - stairWorld.x, pos.z - stairWorld.z))}m
                            </span>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Zone Info, Infinite Floor Badge & 10-Min Clock */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <div
                          className={`font-bold text-xs truncate ${
                            isAnySafeVillage
                              ? 'text-emerald-400'
                              : isInsideSecondLabyrinth
                              ? 'text-sky-300'
                              : isInsideDungeon
                              ? 'text-rose-300'
                              : 'text-amber-400'
                          }`}
                        >
                          {currentZoneLabel}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {(() => {
                            const wCfg = getWeatherConfig(weather);
                            return (
                              <span
                                data-testid="hud-weather-badge"
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${wCfg.badgeClass}`}
                                title={`${wCfg.effectSummary} / ${wCfg.spawnSummary}`}
                              >
                                {wCfg.icon} {wCfg.label}
                              </span>
                            );
                          })()}
                          <span className="text-[11px] font-bold text-sky-300 font-mono-num shrink-0">
                            {inGameClock} ({inGamePeriod})
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono-num mt-0.5 gap-1">
                        <div className="flex items-center gap-1.5 min-w-0 truncate">
                          <span ref={coordsTextRef} className="truncate">
                            X:{pos.x} Z:{pos.z}
                          </span>
                          <span className="shrink-0">· 迷宮第{player.infiniteFloor || 1}層</span>
                          <span
                            ref={fpsTextRef}
                            className="text-emerald-300 font-semibold shrink-0"
                          >
                            -- FPS
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="hud-toggle-party-allies"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleToggleShowPartyAllies();
                            }}
                            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold cursor-pointer transition ${
                              showPartyAllies
                                ? 'bg-slate-800 hover:bg-rose-600 hover:text-white border-sky-500/50 text-sky-200'
                                : 'bg-rose-950/90 hover:bg-emerald-600 hover:text-white border-rose-500/60 text-rose-200'
                            }`}
                            title="3Dフィールド上の仲間キャラクターの表示/非表示を切り替えます ([C]キー)"
                          >
                            {showPartyAllies ? '仲間非表示' : '仲間表示'}
                          </button>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="hud-reset-infinite-dungeon"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleResetInfiniteDungeon(false);
                            }}
                            className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 border border-rose-500/50 text-rose-200 text-[9px] font-bold cursor-pointer transition"
                            title="無限階層ボスラッシュ迷宮を第1層にリセットします"
                          >
                            迷宮リセット
                          </button>
                        </div>
                      </div>

                      {/* Quick Fast Travel Buttons (Always accessible next to minimap) */}
                      <div className="grid grid-cols-5 gap-1 mt-2">
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            handleTeleportZone('village');
                          }}
                          className="bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] py-1 px-1 rounded font-bold cursor-pointer truncate"
                        >
                          村
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            handleTeleportZone('labyrinth_realm');
                          }}
                          className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-[10px] py-1 px-1 rounded font-extrabold cursor-pointer truncate"
                          title={`別画面の広大地下マップ『深淵の地下迷宮（全${LABYRINTH_TOTAL_FLOORS}階層）』へ移動`}
                        >
                          地下{LABYRINTH_TOTAL_FLOORS}
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            handleTeleportZone('dungeon_arena');
                          }}
                          className="bg-rose-700 hover:bg-rose-600 text-white text-[10px] py-1 px-1 rounded font-bold cursor-pointer truncate"
                          title="仕切り結界付きの『無限階層ボスラッシュ迷宮』へ移動"
                        >
                          無限
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-testid="hud-raid-boss-btn"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            handleChallengeRaidBoss();
                          }}
                          className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[10px] py-1 px-1 rounded font-extrabold cursor-pointer truncate"
                          title="極限レイドボス『アビス・バハムート』の祭壇へ挑む"
                        >
                          レイド
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setActiveModal('cloudsave');
                          }}
                          className="bg-sky-500 hover:bg-sky-400 text-slate-950 text-[10px] py-1 px-1 rounded font-extrabold cursor-pointer truncate"
                          title="Google連携・SQLセーブ＆リセマラ初期化メニューを開く"
                        >
                          保存
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Second Labyrinth Realm Banner (Crystal Abyss B1F~B30F) */}
                  {isInsideSecondLabyrinth && (() => {
                    const curSecF = player.secondLabyrinthFloor || 1;
                    const secCfg = getSecondLabyrinthFloorConfig(curSecF);
                    const depthPct = Math.round((curSecF / SECOND_LABYRINTH_TOTAL_FLOORS) * 100);
                    return (
                      <div
                        data-testid="second-labyrinth-realm-banner"
                        className="mt-2 bg-gradient-to-r from-indigo-950/95 via-sky-950/90 to-slate-900 border border-sky-400/75 rounded-lg p-2 text-[11px]"
                      >
                        <div className="flex justify-between items-center gap-1.5">
                          <span className="font-extrabold text-sky-200 truncate">
                            氷晶の第二迷宮 B{curSecF}F / {SECOND_LABYRINTH_TOTAL_FLOORS}F
                          </span>
                          <span className="font-mono-num text-amber-300 font-bold shrink-0">
                            {secondLabyrinthFloorKills}/{secCfg.guardianCount}体
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <div className="relative flex-1 h-1.5 rounded-full bg-slate-950/90 border border-sky-700/70 overflow-hidden">
                            <div
                              className="h-full bg-sky-400 transition-all duration-300"
                              style={{ width: `${depthPct}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-mono-num text-sky-300 shrink-0">
                            {depthPct}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-1.5 gap-1">
                          <span className="text-[10px] text-slate-200 truncate">
                            {secCfg.floorTitle} · {secondLabyrinthChestOpened ? '📦済' : '📦宝箱あり'} · 北奥階段へ
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleResetSecondLabyrinthDungeon(false)}
                              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-sky-400 hover:text-slate-950 text-sky-200 text-[9px] font-bold cursor-pointer"
                            >
                              B1Fリセット
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTeleportZone('snow_village')}
                              className="px-1.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[9px] font-bold cursor-pointer"
                            >
                              雪村へ帰還
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Separate Screen Banner when inside the 30-Floor Underground Labyrinth Realm */}
                  {isInsideLabyrinthRealm && (() => {
                    const curLabF = player.labyrinthFloor || 1;
                    const labCfg = getLabyrinthFloorConfig(curLabF);
                    const depthAtmos = getLabyrinthDepthAtmosphere(curLabF);
                    const depthPct = Math.round((curLabF / LABYRINTH_TOTAL_FLOORS) * 100);
                    const envLightPct = Math.round((depthAtmos.hemiIntensity / 1.48) * 100);
                    return (
                      <div
                        data-testid="labyrinth-realm-banner"
                        className={`labyrinth-realm-banner mt-2 bg-gradient-to-r ${depthAtmos.bannerGradientClass} border rounded-lg p-2 text-[11px] transition-colors duration-300`}
                      >
                        <div className="flex justify-between items-center gap-1.5">
                          <span className="font-extrabold text-white truncate">
                            🕳️ 深淵の地下迷宮 B{curLabF}F / {LABYRINTH_TOTAL_FLOORS}F
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${depthAtmos.badgeClass}`}
                              title={`霧濃度: ${depthAtmos.fogDensity.toFixed(4)} / 環境光強度: ${envLightPct}%`}
                            >
                              {depthAtmos.fogDepthLabel} · 光{envLightPct}%
                            </span>
                            <span className="font-mono-num text-amber-300 font-bold">
                              {labyrinthFloorKills}/{labCfg.guardianCount}体
                            </span>
                          </div>
                        </div>

                        {/* 30-Floor Visual Depth Progress Gauge */}
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="text-[9px] font-mono-num text-sky-300 shrink-0">B1F明</span>
                          <div className="relative flex-1 h-1.5 rounded-full bg-slate-950/90 border border-slate-700/80 overflow-hidden">
                            <div
                              className={`h-full ${depthAtmos.progressBarClass} transition-all duration-300`}
                              style={{ width: `${depthPct}%` }}
                            />
                            <div
                              className="absolute top-0 bottom-0 w-px bg-slate-300/50"
                              style={{ left: '16.7%' }}
                              title="B5F 守護領域"
                            />
                            <div
                              className="absolute top-0 bottom-0 w-px bg-slate-300/50"
                              style={{ left: '33.3%' }}
                              title="B10F 守護領域"
                            />
                            <div
                              className="absolute top-0 bottom-0 w-px bg-slate-300/50"
                              style={{ left: '50%' }}
                              title="B15F 中間守護領域"
                            />
                            <div
                              className="absolute top-0 bottom-0 w-px bg-slate-300/50"
                              style={{ left: '66.7%' }}
                              title="B20F 深層守護領域"
                            />
                            <div
                              className="absolute top-0 bottom-0 w-px bg-slate-300/50"
                              style={{ left: '83.3%' }}
                              title="B25F 虚無守護領域"
                            />
                          </div>
                          <span className="text-[9px] font-mono-num text-cyan-300 shrink-0">
                            B{LABYRINTH_TOTAL_FLOORS}F青黒
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[9px] text-slate-300">
                          <span>
                            {labyrinthChestOpened ? '宝箱開封済' : '未開封の宝箱あり'} ·{' '}
                            {labyrinthVillagerAided ? '村人救出済' : '迷いの村人探索可'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center mt-1.5 gap-1">
                          <span className="text-[10px] text-slate-200 truncate">
                            {depthAtmos.stratumLabel}｜{labCfg.floorTitle} · 北奥階段から次層へ
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleResetLabyrinthDungeon(false)}
                              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-cyan-200 text-[9px] font-bold cursor-pointer"
                            >
                              B1Fリセット
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTeleportZone('village')}
                              className="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold cursor-pointer"
                            >
                              地上へ帰還
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Collapsible Secondary Controls in Top-Right Panel */}
                  {!topHudCollapsed && (
                    <div className="mt-2 pt-2 border-t border-slate-800">
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="text-slate-300 font-semibold">
                          難易度 (ガチャ価格・敵強さ・報酬倍率連動):
                        </span>
                        <span className="text-amber-300 font-mono-num">
                          充実Lv.{fulfillmentInfo.rankLevel} ({fulfillmentInfo.rankTitle})
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 mb-2">
                        {DIFFICULTY_TIERS.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            tabIndex={-1}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setDifficulty(d.id);
                              addChat(
                                'system',
                                'Difficulty',
                                `難易度を【${d.name}】(${d.desc}) に変更しました。`
                              );
                            }}
                            className={`py-1 rounded text-[10px] font-bold cursor-pointer transition ${
                              difficulty === d.id
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                            }`}
                          >
                            {d.name.split(' ')[0]}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-col gap-1.5 pt-1.5 mt-1.5 border-t border-slate-800/80">
                        <div className="flex justify-between items-center gap-1">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-semibold">画質:</span>
                            {(
                              [
                                { id: 'lite', label: '軽量' },
                                { id: 'balanced', label: '標準' },
                                { id: 'high', label: '高画質' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                tabIndex={-1}
                                data-testid={`graphics-quality-${opt.id}`}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setPreferredGraphicsQuality(opt.id);
                                  setGraphicsQuality(opt.id);
                                  setQualityToast(null);
                                  addChat(
                                    'system',
                                    'Graphics',
                                    `グラフィック設定を【${opt.label}】に変更しました (マウスホイールでカメラ拡大縮小可)。`
                                  );
                                }}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition ${
                                  graphicsQuality === opt.id
                                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="graphics-auto-toggle"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setAutoQualityEnabled((prev) => {
                                const next = !prev;
                                addChat(
                                  'system',
                                  'Performance',
                                  next
                                    ? 'FPSに応じた自動画質調整を【ON】にしました（30FPS未満が約3秒続くと自動調整）。'
                                    : 'FPSに応じた自動画質調整を【OFF】にしました（現在の画質を維持します）。'
                                );
                                return next;
                              });
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition whitespace-nowrap shrink-0 ${
                              autoQualityEnabled
                                ? 'bg-sky-500/20 text-sky-300 border-sky-400/60 hover:bg-sky-500/30'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                            }`}
                            title="30FPS未満で約3秒続くと1段階下げ、回復時は基準画質へ自動復帰します"
                          >
                            自動調整: {autoQualityEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono-num gap-1.5">
                          <span className="truncate">
                            {graphicsQuality !== preferredGraphicsQuality
                              ? `自動調整中 (上限: ${QUALITY_LABELS[preferredGraphicsQuality]})`
                              : `基準画質: ${QUALITY_LABELS[preferredGraphicsQuality]}`}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/25 text-indigo-200 border border-indigo-400/60">
                              完全3D・360°自由視点
                            </span>
                            <span>ドラッグ回転・ホイール拡縮</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center gap-1 pt-1 mt-1 border-t border-slate-800/60 flex-wrap">
                          <div className="flex items-center gap-1">
                            <span
                              className="text-[10px] text-slate-400 font-semibold shrink-0"
                              title="移動・方向転換時のカメラ追従速度（Lerp）を調整し、戦闘中の視点揺れを抑えます"
                            >
                              カメラ追従:
                            </span>
                            {(
                              [
                                { id: 'smooth', label: '滑らか', desc: '揺れ軽減・シネマティック追従' },
                                { id: 'balanced', label: '標準', desc: 'バランスの取れた3D追従' },
                                { id: 'snappy', label: 'クイック', desc: '高レスポンス即時追従' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                tabIndex={-1}
                                data-testid={`camera-response-${opt.id}`}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setCameraResponseSpeed(opt.id);
                                  try {
                                    localStorage.setItem('aetheria_camera_response_v1', opt.id);
                                  } catch {}
                                  addChat(
                                    'system',
                                    'Camera',
                                    `カメラ追従速度を【${opt.label}（${opt.desc}）】に変更しました。`
                                  );
                                }}
                                title={opt.desc}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition ${
                                  cameraResponseSpeed === opt.id
                                    ? 'bg-indigo-500 text-white border-indigo-300'
                                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="auto-camera-toggle"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setAutoCameraFollow((prev) => {
                                const next = !prev;
                                try {
                                  localStorage.setItem('aetheria_auto_camera_follow_v1', String(next));
                                } catch {}
                                addChat(
                                  'system',
                                  'Camera',
                                  next
                                    ? '自動視点切り替えを【ON】にしました（移動・戦闘時の背後アングル追従）。'
                                    : '自動視点切り替えを【OFF】にしました（手動ドラッグ視点のみを保持します）。'
                                );
                                return next;
                              });
                            }}
                            title="移動や戦闘時の自動背後カメラ調整をON/OFFします"
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition whitespace-nowrap shrink-0 ${
                              autoCameraFollow
                                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60 hover:bg-cyan-500/30'
                                : 'bg-slate-900 text-slate-400 border-slate-700 hover:bg-slate-800'
                            }`}
                          >
                            自動視点: {autoCameraFollow ? 'ON' : 'OFF'}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 pt-1.5 mt-1.5 border-t border-slate-800/80">
                        <div className="flex justify-between items-center gap-1">
                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="text-[10px] text-slate-400 font-semibold">天候:</span>
                            {WEATHER_CONFIGS.map((w) => (
                              <button
                                key={w.id}
                                type="button"
                                tabIndex={-1}
                                data-testid={`weather-select-${w.id}`}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setWeather(w.id);
                                  addChat(
                                    'system',
                                    'Weather',
                                    `${w.icon} 天候を【${w.label}】に変更しました！（${w.effectSummary} / ${w.spawnSummary}）`
                                  );
                                }}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition ${
                                  weather === w.id
                                    ? 'bg-sky-500 text-slate-950 border-sky-300'
                                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800'
                                }`}
                                title={`${w.effectSummary} / ${w.spawnSummary}`}
                              >
                                {w.icon} {w.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="weather-auto-toggle"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setAutoWeatherEnabled((prev) => {
                                const next = !prev;
                                addChat(
                                  'system',
                                  'Weather',
                                  next
                                    ? '自動天候変化を【ON】にしました（約75秒ごとに天候が変化します）。'
                                    : '自動天候変化を【OFF】にしました（現在の天候を固定します）。'
                                );
                                return next;
                              });
                            }}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer border transition shrink-0 ${
                              autoWeatherEnabled
                                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60 hover:bg-cyan-500/30'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                            }`}
                          >
                            自動: {autoWeatherEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>
                        <div className="text-[9px] text-slate-400 leading-tight truncate">
                          {getWeatherConfig(weather).effectSummary} · {getWeatherConfig(weather).spawnSummary}
                        </div>
                      </div>

                      <div className="flex justify-between items-center gap-1 pt-1.5 mt-1.5 border-t border-slate-800/80">
                        <div className="flex items-center gap-1">
                          {[
                            { t: 12, label: '昼12時' },
                            { t: 18, label: '夕18時' },
                            { t: 0, label: '夜00時' },
                          ].map((opt) => (
                            <button
                              key={opt.t}
                              type="button"
                              tabIndex={-1}
                              onClick={(e) => {
                                e.currentTarget.blur();
                                setTimeOfDay(opt.t);
                              }}
                              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300 border border-slate-800 cursor-pointer"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              soundFX.muted = !muted;
                              setMuted(!muted);
                            }}
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300 border border-slate-800 cursor-pointer"
                          >
                            {muted ? '消音中' : '音声ON'}
                          </button>
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setGameState((s) => (s === 'paused' ? 'playing' : 'paused'));
                            }}
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300 border border-slate-800 cursor-pointer"
                          >
                            一時停止
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}
            </div>
          </div>
          )}

          {/* 3D Overhead Emote Speech Bubble */}
          {emoteBubble && (
            <div
              data-testid="emote-bubble"
              className="self-center bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl shadow-xl text-sm"
            >
              {player.name}: 「{emoteBubble}」
            </div>
          )}

          {/* ================= VISUAL FULL JAPANESE MENU DRAWER (MOBILE & DESKTOP COMPLETE) ================= */}
          {menuOpen && (
            <div
              role="dialog"
              aria-label="総合メニュー"
              data-testid="full-menu-drawer"
              className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 pointer-events-auto p-1.5 sm:p-4 overscroll-contain touch-pan-y modal-dialog-shell"
              onClick={() => setMenuOpen(false)}
            >
              <div
                className="bg-slate-900 border-2 border-amber-500/70 rounded-2xl w-[780px] max-w-full max-h-[94dvh] sm:max-h-[86dvh] flex flex-col overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Sticky Top Header & Category Tabs (always tappable on mobile portrait & landscape!) */}
                <div className="shrink-0 bg-slate-900 border-b border-slate-800 px-3 pt-2.5 pb-2 sm:px-5 sm:pt-4 sm:pb-3">
                  <div className="flex justify-between items-center gap-2 mb-2">
                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-lg font-extrabold text-amber-400 truncate">
                        ☰ エセリア・オンライン 総合メニュー
                      </h2>
                      <p className="text-[10px] sm:text-xs text-slate-400 truncate">
                        Lv.{player.level} · {player.gold.toLocaleString()} G · 魔石{player.stones} · 結晶{player.equipShards || 0} · {weeklyDayMods.shortLabel}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-testid="menu-open-loginbonus-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setLoginBonusModalOpen(true);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-400/80 text-amber-200 text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <span>ログインボーナス</span>
                        {(canSpinDailyLoginRoulette(player) ||
                          getNextDeliverableBeginnerDay(player) !== null) && (
                          <span className="px-1.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                            !
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-presentbox-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setPresentBoxModalOpen(true);
                          fetchServerCompensations(true);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/80 text-emerald-200 text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <span>プレゼントBOX</span>
                        {getUnclaimedPresentCount(player) > 0 && (
                          <span className="px-1.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-black tabular-nums">
                            {getUnclaimedPresentCount(player)}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-notices-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setNoticesModalOpen(true);
                          fetchOpsStatus();
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-400/75 text-amber-200 text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <span>お知らせ</span>
                        {unreadNoticesCount > 0 && (
                          <span className="px-1.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                            {unreadNoticesCount}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-royalpass-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setRoyalPassModalOpen(true);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-400/80 text-amber-200 text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <span>ロイヤルパス</span>
                        {getRoyalPassClaimableCount(player) > 0 && (
                          <span className="px-1.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                            {getRoyalPassClaimableCount(player)}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-weekly-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setWeeklyMissionsModalOpen(true);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-sky-950/90 hover:bg-sky-900 border border-sky-400/80 text-sky-200 text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <span>ウィークリー</span>
                        {getClaimableWeeklyMissionCount(player) > 0 && (
                          <span className="px-1.5 rounded bg-sky-400 text-slate-950 text-[10px] font-black tabular-nums">
                            {getClaimableWeeklyMissionCount(player)}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-calamity-btn"
                        onClick={() => {
                          setReturnToMenuOnBack(true);
                          setMenuOpen(false);
                          setCalamityBossModalOpen(true);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-rose-950/90 hover:bg-rose-900 border border-rose-400/80 text-rose-200 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        災厄ボス25
                      </button>
                      <button
                        type="button"
                        data-testid="menu-open-billing-btn"
                        onClick={() => handleOpenBillingShop(true)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap shadow"
                      >
                        課金ショップ
                      </button>
                      <button
                        type="button"
                        data-testid="menu-close-btn"
                        onClick={() => setMenuOpen(false)}
                        className="min-h-[38px] min-w-[68px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        閉じる ✕
                      </button>
                    </div>
                  </div>

                  {/* Category Filter Tabs (Touch-friendly horizontal scroll) */}
                  <div
                    data-testid="menu-category-tabs"
                    className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                  >
                    {(
                      [
                        { id: 'all', label: `すべて (${ALL_MENU_ITEMS.length})` },
                        { id: 'adventure', label: '冒険・育成' },
                        { id: 'world', label: '移動・イベント' },
                        { id: 'life', label: '生活・図鑑' },
                        { id: 'settings', label: '設定・アイテム' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        data-testid={`menu-tab-${tab.id}`}
                        onClick={() => setMenuCategory(tab.id)}
                        className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition ${
                          menuCategory === tab.id
                            ? 'bg-amber-400 border-amber-200 text-slate-950 shadow'
                            : 'bg-slate-950/90 border-slate-700 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable Body Content */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 space-y-3">
                  {/* Compact Quick UI / Quality / Pause Strip (visible on 'all' & 'settings') */}
                  {(menuCategory === 'all' || menuCategory === 'settings') && (
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/90 border border-slate-700/80 rounded-xl p-2.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold text-slate-300 whitespace-nowrap">
                          画面UI:
                        </span>
                        <button
                          type="button"
                          data-testid="menu-hud-mode-mobile"
                          onClick={() => {
                            setMobileHudPreference('mobile');
                            setTouchControlsEnabled(true);
                          }}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer whitespace-nowrap ${
                            isMobileHud
                              ? 'bg-amber-400 border-amber-200 text-slate-950'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          スマホ下統一
                        </button>
                        <button
                          type="button"
                          data-testid="menu-hud-mode-desktop"
                          onClick={() => setMobileHudPreference('desktop')}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer whitespace-nowrap ${
                            !isMobileHud
                              ? 'bg-sky-400 border-sky-200 text-slate-950'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          PC通常表示
                        </button>
                      </div>

                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[11px] font-bold text-slate-300 whitespace-nowrap">
                          画質:
                        </span>
                        {(
                          [
                            { id: 'lite', label: '軽量' },
                            { id: 'balanced', label: '標準' },
                            { id: 'high', label: '高画質' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPreferredGraphicsQuality(opt.id);
                              setGraphicsQuality(opt.id);
                              setQualityToast(null);
                            }}
                            className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                              graphicsQuality === opt.id
                                ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleToggleShowPartyAllies}
                          className="min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-900 border border-slate-700 text-sky-200 cursor-pointer whitespace-nowrap"
                        >
                          {showPartyAllies ? '仲間ON' : '仲間OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !muted;
                            soundFX.muted = next;
                            setMuted(next);
                          }}
                          className="min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer whitespace-nowrap"
                        >
                          {muted ? '消音中' : '音声ON'}
                        </button>
                        <button
                          type="button"
                          data-testid="menu-pause-btn"
                          onClick={() => {
                            setMenuOpen(false);
                            setGameState('paused');
                          }}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-rose-900/80 hover:bg-rose-800 border border-rose-500/70 text-rose-100 cursor-pointer whitespace-nowrap"
                        >
                          一時停止
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Full Smartphone Settings & Combat Item Controls (Settings Tab) */}
                  {menuCategory === 'settings' && (
                    <div
                      data-testid="menu-settings-panel"
                      className="space-y-2.5"
                    >
                      {/* Combat Items + Auto-Potion */}
                      <div className="bg-slate-950/90 border border-emerald-500/40 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-emerald-300">
                            戦闘アイテム即時使用・自動回復
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPlayer((p) => ({
                                ...p,
                                autoPotionEnabled: !p.autoPotionEnabled,
                              }))
                            }
                            className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                              player.autoPotionEnabled
                                ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                                : 'bg-slate-900 border-slate-700 text-slate-300'
                            }`}
                          >
                            自動回復: {player.autoPotionEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {COMBAT_ITEMS.map((cItem) => {
                            const count = player.combatItems?.[cItem.id] || 0;
                            return (
                              <button
                                key={cItem.id}
                                type="button"
                                onClick={() => {
                                  if (count > 0) {
                                    handleUseCombatItem(cItem);
                                  } else {
                                    handleOpenMenuModal('party');
                                  }
                                }}
                                className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-left text-[11px] font-bold cursor-pointer flex items-center justify-between gap-1 ${
                                  count > 0
                                    ? 'bg-emerald-950/85 border-emerald-500/60 text-emerald-100'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                <span className="truncate">
                                  {cItem.icon || '🧪'} {cItem.name}
                                </span>
                                <span className="font-mono-num text-emerald-300 shrink-0">
                                  ×{count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Difficulty + Auto Quality + Touch Pad + Cinema + Labyrinth Reset */}
                      <div className="bg-slate-950/90 border border-slate-700/80 rounded-xl p-3 space-y-2.5">
                        <div>
                          <div className="text-[11px] font-bold text-amber-300 mb-1.5">
                            ワールド難易度
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {DIFFICULTY_TIERS.map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => {
                                  setDifficulty(d.id);
                                  addChat(
                                    'system',
                                    'Difficulty',
                                    `難易度を【${d.name}】(${d.desc}) に変更しました。`
                                  );
                                }}
                                className={`min-h-[38px] px-2 py-1 rounded-lg border text-xs font-extrabold cursor-pointer ${
                                  difficulty === d.id
                                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                                    : 'bg-slate-900 border-slate-700 text-slate-200'
                                }`}
                              >
                                {d.name.split(' ')[0]}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
                          <div>
                            <div className="text-[11px] font-bold text-indigo-300 mb-1.5">
                              カメラ追従設定
                            </div>
                            <div className="flex items-center gap-1 flex-wrap">
                              {(
                                [
                                  { id: 'smooth', label: '滑らか' },
                                  { id: 'balanced', label: '標準' },
                                  { id: 'snappy', label: 'クイック' },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    setCameraResponseSpeed(opt.id);
                                    try {
                                      localStorage.setItem('aetheria_camera_response_v1', opt.id);
                                    } catch {}
                                  }}
                                  className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                    cameraResponseSpeed === opt.id
                                      ? 'bg-indigo-500 border-indigo-300 text-white'
                                      : 'bg-slate-900 border-slate-700 text-slate-300'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setAutoCameraFollow((prev) => {
                                    const next = !prev;
                                    try {
                                      localStorage.setItem('aetheria_auto_camera_follow_v1', String(next));
                                    } catch {}
                                    return next;
                                  });
                                }}
                                className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                  autoCameraFollow
                                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                                    : 'bg-slate-900 border-slate-700 text-slate-400'
                                }`}
                              >
                                自動追従: {autoCameraFollow ? 'ON' : 'OFF'}
                              </button>
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-bold text-sky-300 mb-1.5">
                              天候＆時間帯
                            </div>
                            <div className="flex items-center gap-1 flex-wrap">
                              {WEATHER_CONFIGS.map((wc) => (
                                <button
                                  key={wc.id}
                                  type="button"
                                  onClick={() => setWeather(wc.id)}
                                  className={`min-h-[34px] px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                    weather === wc.id
                                      ? 'bg-sky-500 border-sky-300 text-slate-950'
                                      : 'bg-slate-900 border-slate-700 text-slate-300'
                                  }`}
                                >
                                  {wc.label}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => setAutoWeatherEnabled((v) => !v)}
                                className={`min-h-[34px] px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                  autoWeatherEnabled
                                    ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200'
                                    : 'bg-slate-900 border-slate-700 text-slate-400'
                                }`}
                              >
                                自動天候:{autoWeatherEnabled ? 'ON' : 'OFF'}
                              </button>
                            </div>
                            <div className="flex items-center gap-1 mt-1.5">
                              {[
                                { t: 12, label: '昼12時' },
                                { t: 18, label: '夕18時' },
                                { t: 0, label: '夜00時' },
                              ].map((opt) => (
                                <button
                                  key={opt.t}
                                  type="button"
                                  onClick={() => setTimeOfDay(opt.t)}
                                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
                          <button
                            type="button"
                            onClick={() => setAutoQualityEnabled((v) => !v)}
                            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                              autoQualityEnabled
                                ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                                : 'bg-slate-900 border-slate-700 text-slate-400'
                            }`}
                          >
                            FPS自動画質調整: {autoQualityEnabled ? 'ON' : 'OFF'}
                          </button>
                          <button
                            type="button"
                            data-testid="menu-open-control-settings-btn"
                            onClick={() => handleOpenControlSettings(undefined, true)}
                            className="min-h-[36px] px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-200 text-[11px] font-extrabold cursor-pointer shadow"
                          >
                            スマホ・PC操作＆サイズ詳細カスタマイズ
                          </button>
                          <button
                            type="button"
                            onClick={() => setTouchControlsEnabled((v) => !v)}
                            className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                              touchControlsEnabled
                                ? 'bg-sky-600/80 border-sky-300 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-300'
                            }`}
                          >
                            タッチ操作パッド: {touchControlsEnabled ? 'ON' : 'OFF'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              setCinemaMode((c) => !c);
                            }}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/60 text-cyan-200 text-[11px] font-bold cursor-pointer"
                          >
                            シネマモード(HUD最小化)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              handleResetInfiniteDungeon(false);
                            }}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 border border-rose-500/60 text-rose-200 text-[11px] font-bold cursor-pointer"
                          >
                            無限迷宮 第1層リセット
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenMenuModal('controls')}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 border border-sky-500/60 text-sky-200 text-[11px] font-bold cursor-pointer"
                          >
                            操作ガイドを見る
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenMenuModal('cloudsave')}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-500 text-slate-950 text-[11px] font-extrabold cursor-pointer"
                          >
                            SQLセーブ＆連携
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Quick Fast-Travel Bar (visible on 'all' & 'world') */}
                  {(menuCategory === 'all' || menuCategory === 'world') && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleTeleportZone('village');
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs cursor-pointer"
                      >
                        サンクチュアリ村
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleTeleportZone('snow_village');
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs cursor-pointer"
                      >
                        白銀の雪村
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleTeleportZone('labyrinth_realm');
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                      >
                        第一迷宮({LABYRINTH_TOTAL_FLOORS}F)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleTeleportZone('second_labyrinth');
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs cursor-pointer"
                      >
                        第二迷宮({SECOND_LABYRINTH_TOTAL_FLOORS}F)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleTeleportZone('dungeon_arena');
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs cursor-pointer"
                      >
                        無限ボスラッシュ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleChallengeRaidBoss();
                        }}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold text-xs cursor-pointer"
                      >
                        レイドボス挑戦
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenMenuModal('christmas')}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs cursor-pointer"
                      >
                        聖夜祭イベント
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenMenuModal('worldmap')}
                        className="min-h-[40px] py-2 px-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs cursor-pointer"
                      >
                        探索マップ転移
                      </button>
                    </div>
                  )}

                  {/* Filtered Feature Cards (Covers ALL 27 Modals!) */}
                  {menuCategory !== 'settings' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ALL_MENU_ITEMS.filter(
                        (item) => menuCategory === 'all' || item.category === menuCategory
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`menu-item-${item.id}`}
                          onClick={() => handleOpenMenuModal(item.id)}
                          className={`min-h-[60px] p-2.5 sm:p-3 rounded-xl border text-left transition hover:brightness-110 active:scale-[0.99] cursor-pointer flex flex-col justify-between ${item.accent}`}
                        >
                          <div className="flex justify-between items-center gap-2 mb-0.5">
                            <span className="font-bold text-xs sm:text-sm text-white leading-snug">
                              {item.title}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-950/75 font-bold shrink-0 whitespace-nowrap">
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">{item.subtitle}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= CENTER MODAL WINDOWS ================= */}
          <GameModals
            activeModal={activeModal}
            onCloseModal={() => closeAllGameModals(false)}
            onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
            player={player}
            party={party}
            difficulty={difficulty}
            materials={materials}
            marketListings={marketListings}
            p2pTrades={p2pTrades}
            labyrinthFloorKills={labyrinthFloorKills}
            googleUser={googleUser}
            cloudSlots={cloudSlots}
            isCloudSyncing={isCloudSyncing}
            stats={stats}
            unlockedAchievementIds={unlockedAchievementIds}
            fishCounts={fishCounts}
            claimedQuestIds={claimedQuestIds}
            lastCaughtFish={lastCaughtFish}
            lastRoulettePrize={lastRoulettePrize}
            journal={journal}
            selectedNpc={selectedNpc}
            onSelectNpc={setSelectedNpc}
            onHealAtElder={handleHealAtElder}
            onBuybackItem={handleBuybackItem}
            onTeleportZone={handleTeleportZone}
            onSummonRaidBoss={handleChallengeRaidBoss}
            onOpenBestiary={() => setActiveModal('bestiary')}
            onInviteLuke={handleInviteLuke}
            onRecruitPartyMember={handleRecruitPartyMember}
            showPartyAllies={showPartyAllies}
            onToggleShowPartyAllies={handleToggleShowPartyAllies}
            onEnhanceWeapon={handleEnhanceWeapon}
            onEnhanceGearSlot={handleEnhanceGearSlot}
            onEvolveGearSlot={handleEvolveGearSlot}
            onCraftGearByTier={handleCraftGearByTier}
            onAppraiseEquipment={handleAppraiseEquipment}
            onEquipBagItem={handleEquipBagItem}
            onSellBagItem={handleSellBagItem}
            onEnchantSlot={handleEnchantSlot}
            onDismantleItem={handleDismantleItem}
            onDismantleAllLow={handleDismantleAllLow}
            onExchangeShard={handleExchangeShard}
            onChangeSkillSlot={handleChangeSkillSlot}
            onEnhanceSkill={handleEnhanceSkill}
            onLearnSkillBook={handleLearnSkillBook}
            onSaveEquipmentPreset={handleSaveEquipmentPreset}
            onApplyEquipmentPreset={handleApplyEquipmentPreset}
            onUpdateAutoSellSettings={handleUpdateAutoSellSettings}
            onExecuteAutoSell={handleExecuteAutoSell}
            onSetRaidBossRank={handleSetRaidBossRank}
            onSetAllyRole={handleSetAllyRole}
            onChangePlayerJob={handleChangePlayerJob}
            onCompleteColosseumWave={handleCompleteColosseumWave}
            onWinArenaDuel={handleWinArenaDuel}
            onUseCombatItem={handleUseCombatItem}
            onBuyCombatItem={handleBuyCombatItem}
            onStartInfiniteFloor={handleStartInfiniteFloor}
            onResetInfiniteDungeon={handleResetInfiniteDungeon}
            onStartLabyrinthFloor={handleStartLabyrinthFloor}
            onResetLabyrinthDungeon={handleResetLabyrinthDungeon}
            onExecutePlayerTrade={handleExecutePlayerTrade}
            onCancelPlayerTrade={handleCancelPlayerTrade}
            onListBagItemForTrade={handleListBagItemForTrade}
            auctions={auctions}
            exchangeActorKey={exchangeActorKey}
            exchangeSyncing={exchangeSyncing}
            onRefreshExchange={handleRefreshExchange}
            onCreateEquipmentAuction={handleCreateEquipmentAuction}
            onCreateMaterialAuction={handleCreateMaterialAuction}
            onPlaceAuctionBid={handlePlaceAuctionBid}
            onBuyoutAuction={handleBuyoutAuction}
            onCancelAuction={handleCancelAuction}
            onSettleAuction={handleSettleAuction}
            onPurchaseLandShop={handlePurchaseLandShop}
            onUpgradeShop={handleUpgradeShop}
            onCollectShopRevenue={handleCollectShopRevenue}
            onClaimFulfillmentBonus={handleClaimFulfillmentBonus}
            onGoogleLogin={handleGoogleLogin}
            onGoogleLogout={handleGoogleLogout}
            onSaveToSlot={handleSaveToSlot}
            onLoadFromSlot={handleLoadFromSlot}
            onDeleteSlot={handleDeleteSlot}
            onWipeDatabaseAndReset={handleWipeDatabaseAndReset}
            onImmediateRerollReset={handleImmediateRerollReset}
            onCraftRecipe={handleCraftRecipe}
            onEquipTitle={handleEquipTitle}
            onTriggerEmote={handleTriggerEmote}
            onBuyMarketItem={handleBuyMarketItem}
            onSellMaterialToMarket={handleSellMaterialToMarket}
            onTestTriggerAchievement={handleTestTriggerAchievement}
            onToggleMount={handleToggleMount}
            onTogglePet={handleTogglePet}
            onCatchFish={handleCatchFish}
            onClaimGuildQuest={handleClaimGuildQuest}
            onSpinRoulette={handleSpinRoulette}
            onSaveSessionRecord={handleSaveSessionRecord}
            onResetJournal={handleResetJournal}
            onBuyCasinoCoins={handleBuyCasinoCoins}
            onSellCasinoCoins={handleSellCasinoCoins}
            onPlayCasinoSlot={handlePlayCasinoSlot}
            onPlayCasinoHighLow={handlePlayCasinoHighLow}
            onPlayCasinoRoulette={handlePlayCasinoRoulette}
            onRedeemCasinoPrize={handleRedeemCasinoPrize}
            onDeductCoinsForKaroPay={handleDeductCoinsForKaroPay}
            onClaimCashoutRefund={handleClaimCashoutRefund}
            cashoutEnabled={opsStatus.cashoutEnabled}
            multiplayerRoomId={multiplayerRoomId}
            multiplayerStatus={multiplayerStatus}
            multiplayerLatencyMs={multiplayerLatencyMs}
            selfPeerId={selfPeerId}
            remotePeers={remotePeers}
            serverRooms={serverRooms}
            onSwitchMultiplayerRoom={handleSwitchMultiplayerRoom}
            onWarpToPeer={handleWarpToPeer}
            onInvitePeer={handleInvitePeer}
            onRefreshServerRooms={handleFetchServerRooms}
            bossRushRanking={bossRushRanking}
            currentBossRushRunId={currentBossRushRunId}
            currentBossRushElapsedMs={currentBossRushElapsedMs}
            onOpenBossRanking={() => {
              fetchOnlineRankings();
              setActiveModal('boss_ranking');
            }}
            onClearBossRushRanking={handleClearBossRushRanking}
            secondLabyrinthFloorKills={secondLabyrinthFloorKills}
            christmasPresentStatus={christmasPresentStatus}
            christmasSnowEnabled={christmasSnowEnabled}
            realTimeClock={realClock}
            onToggleChristmasSnow={() => setChristmasSnowEnabled((v) => !v)}
            onClaimChristmasPresent={handleClaimChristmasPresent}
            onChallengeSantaBoss={handleChallengeSantaBoss}
            onOpenChristmasModal={() => setActiveModal('christmas')}
            januaryEventStatus={januaryEventStatus}
            onChallengeNamahageBoss={handleChallengeNamahageBoss}
            onClaimJanuaryGift={handleClaimJanuaryGift}
            onStartSecondLabyrinthFloor={handleStartSecondLabyrinthFloor}
            onResetSecondLabyrinthDungeon={handleResetSecondLabyrinthDungeon}
            onToggleLockEquipment={handleToggleLockEquipment}
            onEquipBestGear={handleEquipBestGear}
            onBatchEnhanceGear={handleBatchEnhanceGear}
            onCraftRecipeBatch={handleCraftRecipeBatch}
            onWarpToWorldPos={handleWarpToWorldPos}
            onSetRadarPinPos={handleSetRadarPinPos}
            onlineBossRushRecords={onlineBossRushRecords}
            onlineWeeklyBossRushRecords={onlineWeeklyBossRushRecords}
            onlinePreviousWeekBossRushRecords={onlinePreviousWeekBossRushRecords}
            weeklyBossRushStatus={weeklyBossRushStatus}
            onClaimWeeklyBossRushReward={handleClaimWeeklyBossRushReward}
            onPreviewWeeklyReward={handlePreviewWeeklyReward}
            onlineSantaRecords={onlineSantaRecords}
            onlineRankingLoading={onlineRankingLoading}
            onlineRankingError={onlineRankingError}
            onRefreshOnlineRankings={fetchOnlineRankings}
            coopLinkBonus={coopLinkBonus}
            onSendCoopStamp={handleSendCoopStamp}
            playerPos={{ x: pos.x, z: pos.z }}
            onWarpToLandmark={handleWarpToLandmark}
            onPinLandmark={handlePinLandmark}
            onClaimDailyMission={handleClaimDailyMission}
          />

          {activeModal === 'astral' && (
            <AstralConstellationModal
              player={player}
              initialTab={astralInitialTab}
              compassInfo={treasureCompass}
              onClose={() => closeAllGameModals(false)}
              onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
              onUpgradeNode={handleUpgradeConstellationNode}
              onRespec={handleRespecConstellation}
              onStartHunt={handleStartTreasureHunt}
              onAbandonHunt={handleAbandonTreasureHunt}
              onBuyCommonMap={handleBuyCommonTreasureMap}
              onSynthesizeMap={handleSynthesizeTreasureMap}
            />
          )}

          <WeeklyRewardCelebrationOverlay
            reveal={weeklyRewardReveal?.payload || null}
            isPreviewMode={Boolean(weeklyRewardReveal?.isPreviewMode)}
            activeTitle={player.activeTitle}
            isTitleCurrentlyUnlocked={
              weeklyRewardReveal
                ? isTitleUnlocked(player, weeklyRewardReveal.payload.titleUnlocked)
                : false
            }
            onEquipTitle={handleEquipTitle}
            onClose={() => setWeeklyRewardReveal(null)}
          />

          {/* ================= BOTTOM HUD DOCK (SMARTPHONE UNIFIED BOTTOM HUD OR DESKTOP DOCK) ================= */}
          {!cinemaMode && isMobileHud && (() => {
            const nextExp = getExpForNextLevel(player.level);
            const curExp = player.exp || 0;
            const expPct = Math.max(0, Math.min(100, Math.round((curExp / nextExp) * 100)));
            const hiPotionItem = COMBAT_ITEMS[0];
            const hiPotionCount = hiPotionItem ? player.combatItems?.[hiPotionItem.id] || 0 : 0;
            const totalUnreadChats =
              unreadChatCounts.chat + unreadChatCounts.combat + unreadChatCounts.system;
            const activeHunt = getTreasureHuntState(player).activeHunt;

            // Context-sensitive thumb action near NPC / Chest / Villager / Treasure / Infinite Fence
            let contextAction: MobileContextAction | null = null;
            if (nearbyNpc) {
              contextAction = {
                label:
                  nearbyNpc.type === 'christmas'
                    ? nearbyNpc.name
                    : nearbyNpc.type === 'astral'
                    ? '天文台を開く'
                    : `${nearbyNpc.name}と話す`,
                accent: 'emerald',
                onAction: () => {
                  setSelectedNpc(nearbyNpc);
                  if (nearbyNpc.type === 'christmas') {
                    setActiveModal('christmas');
                  } else if (nearbyNpc.type === 'astral') {
                    setAstralInitialTab('constellation');
                    setActiveModal('astral');
                  } else {
                    setActiveModal('village');
                  }
                },
              };
            } else if (
              isAnyLabyrinthRealm &&
              nearbyLabyrinthObject === 'chest' &&
              !(isInsideSecondLabyrinth ? secondLabyrinthChestOpened : labyrinthChestOpened)
            ) {
              contextAction = {
                label: '宝箱を開ける',
                accent: 'amber',
                onAction: handleOpenLabyrinthChest,
              };
            } else if (isAnyLabyrinthRealm && nearbyLabyrinthObject === 'villager') {
              contextAction = {
                label: '村人を助ける',
                accent: 'emerald',
                onAction: handleAidLabyrinthVillager,
              };
            } else if (activeHunt && treasureCompass?.canDig) {
              contextAction = {
                label: '秘宝を発掘する',
                accent: 'amber',
                onAction: handleExcavateTreasure,
              };
            } else if (
              !isInsideInfinitePartition &&
              !isAnyLabyrinthRealm &&
              Math.hypot(pos.x - INFINITE_ARENA_CENTER.x, pos.z - INFINITE_ARENA_CENTER.z) <= 32
            ) {
              contextAction = {
                label: '無限階層へ入場',
                accent: 'rose',
                onAction: () => handleTeleportZone('dungeon_arena'),
              };
            }

            const mobileQuickSkills: MobileQuickSkill[] = equippedSkills.map((s) => {
              const eff = getEffectiveSkillStats(player, s);
              const wBonus = getWeatherSkillBonus(weather, s.id);
              return {
                key: s.key,
                name: s.name,
                mpCost: eff.mpCost,
                enoughMp: player.mp >= eff.mpCost,
                cooldownRemaining: skillCooldowns[s.key] || 0,
                level: eff.level,
                bonusActive: Boolean(wBonus.bonusLabel),
                onTrigger: () => useSkill(s),
              };
            });

            return (
              <div
                data-testid="mobile-unified-bottom-hud"
                className="flex flex-col items-center w-full gap-1 pointer-events-none mt-auto"
              >
                {/* Slide-up Compact Map & Quick Warp Bottom Sheet (Radar only draws when open!) */}
                {mobileMapOpen && (
                  <div
                    data-testid="mobile-map-drawer"
                    className="pointer-events-auto w-full max-w-[540px] bg-slate-950/96 border border-slate-600/90 rounded-2xl p-2.5 shadow-2xl mb-0.5 max-h-[54vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-slate-800">
                      <div className="min-w-0 flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-amber-300 truncate">
                          {currentZoneLabel}
                        </span>
                        <span className="text-[10px] font-mono-num text-sky-300 shrink-0">
                          {inGameClock}({inGamePeriod})
                        </span>
                        <span
                          ref={fpsTextRef}
                          className="text-[10px] font-mono-num text-emerald-300 font-bold shrink-0"
                        >
                          -- FPS
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileMapOpen(false)}
                        className="min-w-[36px] min-h-[32px] px-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer shrink-0"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="relative w-28 h-28 shrink-0 rounded-xl bg-slate-900 border border-slate-600 overflow-hidden">
                        <canvas
                          ref={radarCanvasRef}
                          width={200}
                          height={200}
                          onClick={handleRadarCanvasClick}
                          data-testid="realtime-radar-canvas"
                          className="w-full h-full block"
                        />
                        {!isAnyLabyrinthRealm && (
                          <button
                            type="button"
                            onClick={() => setRadarMode((m) => (m === 'local' ? 'world' : 'local'))}
                            className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-600 text-[9px] text-sky-200 font-bold cursor-pointer"
                          >
                            {radarMode === 'local' ? '周辺' : '全体'}
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num text-slate-300">
                          <span ref={coordsTextRef}>
                            X:{pos.x} Z:{pos.z}
                          </span>
                          <span className={`font-bold truncate ${weeklyDayMods.accentClass}`}>
                            {weeklyDayMods.shortLabel}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              handleTeleportZone('village');
                            }}
                            className="min-h-[34px] rounded-lg bg-emerald-700 text-white text-[10px] font-bold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            村
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              handleTeleportZone('labyrinth_realm');
                            }}
                            className="min-h-[34px] rounded-lg bg-cyan-600 text-slate-950 text-[10px] font-extrabold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            地下1
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              handleTeleportZone('second_labyrinth');
                            }}
                            className="min-h-[34px] rounded-lg bg-sky-400 text-slate-950 text-[10px] font-extrabold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            地下2
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              handleTeleportZone('dungeon_arena');
                            }}
                            className="min-h-[34px] rounded-lg bg-rose-700 text-white text-[10px] font-bold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            無限
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              handleChallengeRaidBoss();
                            }}
                            className="min-h-[34px] rounded-lg bg-fuchsia-600 text-white text-[10px] font-bold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            レイド
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              setActiveModal('cloudsave');
                            }}
                            className="min-h-[34px] rounded-lg bg-sky-500 text-slate-950 text-[10px] font-extrabold px-1.5 cursor-pointer whitespace-nowrap"
                          >
                            保存
                          </button>
                        </div>

                        <div className="flex items-center gap-1 flex-wrap pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              setActiveModal('christmas');
                            }}
                            className="px-2 py-1 rounded-lg bg-red-900/90 border border-red-400/70 text-amber-200 text-[10px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            聖夜祭
                          </button>
                          <button
                            type="button"
                            onClick={handleToggleShowPartyAllies}
                            className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 text-sky-200 text-[10px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            {showPartyAllies ? '仲間ON' : '仲間OFF'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMobileMapOpen(false);
                              setMobileHudPreference('desktop');
                            }}
                            className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 text-[10px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            PC表示
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide-up Compact Chat & Log Bottom Sheet */}
                {mobileChatOpen && (
                  <div
                    data-testid="mobile-chat-drawer"
                    className="pointer-events-auto w-full max-w-[460px] bg-slate-950/96 border border-slate-600/90 rounded-2xl p-2 shadow-2xl mb-0.5"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1">
                        {([
                          { id: 'all', label: '全' },
                          { id: 'chat', label: '会話' },
                          { id: 'combat', label: '戦闘' },
                          { id: 'system', label: '通知' },
                        ] as const).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setChatFilter(tab.id);
                              setUnreadChatCounts({ chat: 0, combat: 0, system: 0 });
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                              chatFilter === tab.id
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileChatOpen(false)}
                        className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="h-20 overflow-y-auto space-y-0.5 mb-1.5 pr-1 text-[11px]">
                      {chats
                        .filter((c) => {
                          if (chatFilter === 'all') return true;
                          if (chatFilter === 'combat') return c.channel === 'combat';
                          if (chatFilter === 'system') return c.channel === 'system';
                          return c.channel === 'world' || c.channel === 'party';
                        })
                        .slice(-12)
                        .map((c, i) => (
                          <div key={i} className="leading-snug">
                            <span className="font-bold text-amber-300 mr-1">[{c.sender}]</span>
                            <span className="text-slate-200">{c.text}</span>
                          </div>
                        ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatInput.trim()) return;
                        const text = chatInput.trim();
                        addChat('world', player.name, text);
                        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                          try {
                            wsRef.current.send(
                              JSON.stringify({
                                type: 'chat',
                                channel: 'world',
                                sender: player.name,
                                text,
                              })
                            );
                          } catch {}
                        }
                        setChatInput('');
                      }}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="メッセージ..."
                        className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        className="bg-sky-500 text-slate-950 font-extrabold px-3 py-1 rounded-lg text-xs cursor-pointer shrink-0"
                      >
                        送信
                      </button>
                    </form>
                  </div>
                )}

                {/* Ergonomic Thumb Controls directly above unified bottom bar */}
                <MobileTouchControls
                  visible={
                    touchControlsEnabled &&
                    gameState === 'playing' &&
                    !activeModal &&
                    !menuOpen &&
                    !controlSettingsOpen &&
                    !billingModalOpen &&
                    !royalPassModalOpen &&
                    !weeklyMissionsModalOpen &&
                    !calamityBossModalOpen &&
                    !loginBonusModalOpen &&
                    !presentBoxModalOpen &&
                    !noticesModalOpen &&
                    !hiddenAdminConsoleOpen &&
                    !mobileMapOpen
                  }
                  unifiedMode={true}
                  settings={controlPrefs.mobile}
                  dashActive={mobileDashActive}
                  dodgeCooldown={dodgeState.cooldownRemaining}
                  targetLocked={Boolean(lockedTarget)}
                  skills={mobileQuickSkills}
                  contextAction={contextAction}
                  onNormalAttack={handleNormalAttack}
                  onMoveInput={handleTouchMoveInput}
                  onToggleDash={handleToggleMobileDash}
                  onJump={handleTouchJump}
                  onDodge={handleTriggerDodge}
                  onCycleTargetLock={handleCycleTargetLock}
                  onResetCamera={handleTouchResetCamera}
                />

                {/* Unified Bottom Status + Quick-Action Bar (Everything Consolidated at Bottom!) */}
                <div
                  data-testid="mobile-bottom-status-bar"
                  className="pointer-events-auto w-full bg-slate-950/94 border border-slate-700/90 rounded-xl px-2 py-1.5 shadow-2xl flex items-center justify-between gap-2"
                >
                  {/* Compact Lv / HP / MP / EXP / Gold */}
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="flex flex-col items-center justify-center shrink-0">
                      <span
                        data-testid="hud-player-level"
                        className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-num font-black text-[10px] leading-none whitespace-nowrap"
                      >
                        Lv.{player.level}
                      </span>
                      <span className="text-[9px] font-mono-num text-amber-300 font-bold leading-tight mt-0.5 whitespace-nowrap">
                        {player.gold >= 10000
                          ? `${(player.gold / 1000).toFixed(1)}kG`
                          : `${player.gold.toLocaleString()}G`}
                      </span>
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0 flex-1 max-w-[230px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-extrabold text-emerald-300 w-5 shrink-0">
                          HP
                        </span>
                        <div className="relative flex-1 bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="bg-emerald-500 h-full transition-transform duration-150 origin-left"
                            style={{ transform: `scaleX(${hpPercent / 100})` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono-num font-extrabold text-white drop-shadow">
                            {player.hp}/{player.maxHp}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-extrabold text-sky-300 w-5 shrink-0">
                          MP
                        </span>
                        <div className="relative flex-1 bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="bg-sky-500 h-full transition-transform duration-150 origin-left"
                            style={{ transform: `scaleX(${mpPercent / 100})` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono-num font-bold text-white drop-shadow">
                            {player.mp}/{player.maxMp}
                          </span>
                        </div>
                      </div>
                      <div
                        data-testid="hud-player-exp"
                        className="flex items-center gap-1.5"
                      >
                        <span className="text-[8px] font-bold text-amber-300 w-5 shrink-0">
                          EXP
                        </span>
                        <div className="flex-1 bg-slate-900 h-1 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-400 h-full transition-transform duration-150 origin-left"
                            style={{ transform: `scaleX(${expPct / 100})` }}
                          />
                        </div>
                        <span className="hidden sm:inline text-[9px] text-slate-300 truncate max-w-[92px]">
                          {currentZoneLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Single-Row Thumb-Friendly Utility Actions (scrollable on narrow screens) */}
                  <div className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar">
                    {hiPotionItem && (
                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="mobile-quick-potion-btn"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          if (hiPotionCount > 0) {
                            handleUseCombatItem(hiPotionItem);
                          } else {
                            setActiveModal('party');
                          }
                        }}
                        className={`min-h-[38px] px-2 rounded-lg border text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 font-mono-num ${
                          hiPotionCount > 0
                            ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                        title="特級回復ポーションを使用"
                      >
                        回復×{hiPotionCount}
                      </button>
                    )}

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="mobile-map-toggle-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMobileChatOpen(false);
                        setMobileMapOpen((v) => !v);
                      }}
                      className={`min-h-[38px] px-2 rounded-lg border text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                        mobileMapOpen
                          ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                          : 'bg-slate-900 border-slate-700 text-cyan-200'
                      }`}
                    >
                      マップ
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="mobile-quality-cycle-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        const nextQ: GraphicsQuality =
                          graphicsQuality === 'lite' ? 'balanced' : 'lite';
                        setPreferredGraphicsQuality(nextQ);
                        setGraphicsQuality(nextQ);
                        setQualityToast(null);
                      }}
                      className={`min-h-[38px] px-2 rounded-lg border text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                        graphicsQuality === 'lite'
                          ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                      }`}
                      title="スマホ動作軽量化（軽量/標準）を切り替え"
                    >
                      {QUALITY_LABELS[graphicsQuality]}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="mobile-chat-toggle-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMobileMapOpen(false);
                        setMobileChatOpen((v) => !v);
                        setUnreadChatCounts({ chat: 0, combat: 0, system: 0 });
                      }}
                      className={`relative min-h-[38px] px-2 rounded-lg border text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                        mobileChatOpen
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-slate-900 border-slate-700 text-sky-200'
                      }`}
                    >
                      会話
                      {totalUnreadChats > 0 && (
                        <span className="ml-0.5 px-1 rounded bg-rose-500 text-white text-[9px] font-mono-num">
                          {totalUnreadChats}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="toggle-touch-controls"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setTouchControlsEnabled((v) => !v);
                      }}
                      className={`min-h-[38px] px-2 rounded-lg border text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                        touchControlsEnabled
                          ? 'bg-sky-600/90 border-sky-300 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                      title="タッチ操作パッドの表示/非表示"
                    >
                      パッド{touchControlsEnabled ? 'ON' : 'OFF'}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="mobile-open-billing-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleOpenBillingShop();
                      }}
                      className="min-h-[38px] px-2 rounded-lg border border-amber-400/80 bg-amber-500/20 text-amber-200 text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                      title="KaroPay課金ショップを開く"
                    >
                      ショップ
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="mobile-open-control-settings-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleOpenControlSettings('mobile');
                      }}
                      className="min-h-[38px] px-2 rounded-lg border border-amber-400/70 bg-slate-900 text-amber-200 text-[10px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                      title="ボタンサイズ・配置・感度を調整"
                    >
                      調整
                    </button>
                  </div>

                  {/* Always-Pinned MENU Button (never scrolls off-screen on narrow phones) */}
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="mobile-menu-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setMobileMapOpen(false);
                      setMobileChatOpen(false);
                      setMenuOpen((o) => !o);
                    }}
                    className={`relative min-h-[38px] px-2.5 rounded-lg font-black text-[11px] cursor-pointer whitespace-nowrap shrink-0 shadow transition-colors ${
                      menuOpen
                        ? 'bg-white text-slate-950 ring-2 ring-amber-400'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {menuOpen ? '✕ 閉じる' : '☰ MENU'}
                    {!menuOpen &&
                      (getUnclaimedPresentCount(player) > 0 ||
                        canSpinDailyLoginRoulette(player)) && (
                        <span className="ml-1 inline-flex items-center justify-center px-1 min-w-[16px] h-4 rounded-full bg-rose-600 text-white text-[9px] font-black tabular-nums">
                          {getUnclaimedPresentCount(player) > 0
                            ? getUnclaimedPresentCount(player)
                            : '!'}
                        </span>
                      )}
                  </button>
                </div>
              </div>
            );
          })()}

          {!cinemaMode && !isMobileHud && (
          <div className="flex flex-col items-center w-full gap-1 pointer-events-none">
            <MobileTouchControls
              visible={
                touchControlsEnabled &&
                gameState === 'playing' &&
                !activeModal &&
                !menuOpen &&
                !controlSettingsOpen &&
                !billingModalOpen &&
                !royalPassModalOpen &&
                !weeklyMissionsModalOpen &&
                !calamityBossModalOpen &&
                !loginBonusModalOpen &&
                !presentBoxModalOpen &&
                !noticesModalOpen &&
                !hiddenAdminConsoleOpen
              }
              settings={controlPrefs.mobile}
              dashActive={mobileDashActive}
              dodgeCooldown={dodgeState.cooldownRemaining}
              targetLocked={Boolean(lockedTarget)}
              onMoveInput={handleTouchMoveInput}
              onToggleDash={handleToggleMobileDash}
              onJump={handleTouchJump}
              onDodge={handleTriggerDodge}
              onCycleTargetLock={handleCycleTargetLock}
              onResetCamera={handleTouchResetCamera}
            />

            <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                tabIndex={-1}
                data-testid="bottom-hud-collapse-toggle"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setHudCollapsed((c) => !c);
                }}
                className="bg-slate-950/95 hover:bg-slate-800 border border-slate-600/90 text-slate-200 hover:text-amber-300 text-[11px] font-bold px-3 py-1 rounded-t-lg shadow-lg cursor-pointer whitespace-nowrap transition"
              >
                {hudCollapsed ? '▴ 下部パネルを表示' : '▾ 下部パネルを折りたたむ'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-testid="toggle-touch-controls"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setTouchControlsEnabled((v) => !v);
                }}
                className={`border text-[11px] font-bold px-2.5 py-1 rounded-t-lg shadow-lg cursor-pointer whitespace-nowrap transition ${
                  touchControlsEnabled
                    ? 'bg-sky-600/90 hover:bg-sky-500 border-sky-300 text-white'
                    : 'bg-slate-950/95 hover:bg-slate-800 border-slate-600/90 text-slate-300'
                }`}
                title="スマホ/タッチ操作用の移動スティック・ジャンプボタンを表示/非表示にします"
              >
                操作パッド: {touchControlsEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-testid="switch-to-mobile-hud-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMobileHudPreference('mobile');
                  setTouchControlsEnabled(true);
                }}
                className="bg-slate-950/95 hover:bg-slate-800 border border-amber-400/60 text-amber-200 text-[11px] font-bold px-2.5 py-1 rounded-t-lg shadow-lg cursor-pointer whitespace-nowrap transition"
                title="上画面をスッキリ開け、全UIを下画面にまとめたスマホ専用レイアウトへ切り替えます"
              >
                スマホ下画面UI
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-testid="pc-open-control-settings-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleOpenControlSettings('pc');
                }}
                className="bg-slate-950/95 hover:bg-slate-800 border border-sky-400/70 text-sky-200 text-[11px] font-bold px-2.5 py-1 rounded-t-lg shadow-lg cursor-pointer whitespace-nowrap transition"
                title="PCキー配置・カメラ感度・スマホパッドの大きさをカスタマイズします"
              >
                操作カスタマイズ
              </button>
              {hudCollapsed && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMenuOpen((o) => !o);
                  }}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] px-3 py-1 rounded-t-lg shadow-lg cursor-pointer whitespace-nowrap transition"
                >
                  ☰ MENU
                </button>
              )}
            </div>

            {!hudCollapsed && (
              <>
                {/* Tier 1: Chat Log (Bottom-Left) + Centered Combat Action Dock */}
                <div className="w-full flex flex-col lg:flex-row items-center lg:items-end justify-between gap-2.5 pointer-events-none">
                  {/* Bottom-Left: Multi-Channel Log & Chat Box (always visible on lg+, toggleable on smaller viewports) */}
                  <div
                    className={`${
                      mobileChatOpen ? 'flex' : 'hidden lg:flex'
                    } flex-col bg-slate-950/92 border border-slate-700/90 rounded-xl w-full max-w-md lg:w-68 xl:w-76 shrink-0 p-2.5 pointer-events-auto shadow-2xl`}
                  >
                    {/* Plan 03: Chat Channel Filter Tabs + Unread Counts */}
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-1">
                        {([
                          { id: 'all', label: 'すべて', unread: 0 },
                          { id: 'chat', label: 'チャット', unread: unreadChatCounts.chat },
                          { id: 'combat', label: '戦闘', unread: unreadChatCounts.combat },
                          { id: 'system', label: 'システム', unread: unreadChatCounts.system },
                        ] as const).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setChatFilter(tab.id);
                              if (tab.id === 'all') {
                                setUnreadChatCounts({ chat: 0, combat: 0, system: 0 });
                              } else {
                                setUnreadChatCounts((prev) => ({ ...prev, [tab.id]: 0 }));
                              }
                            }}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition ${
                              chatFilter === tab.id
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {tab.label}
                            {tab.unread > 0 && (
                              <span className="ml-0.5 px-1 rounded bg-rose-600 text-white text-[9px] font-mono-num">
                                {tab.unread}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileChatOpen(false)}
                        className="lg:hidden text-[11px] text-slate-400 hover:text-white px-1 py-0.5 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="h-18 overflow-y-auto space-y-1 mb-1.5 pr-1 text-xs">
                      {chats
                        .filter((c) => {
                          if (chatFilter === 'all') return true;
                          if (chatFilter === 'combat') return c.channel === 'combat';
                          if (chatFilter === 'system') return c.channel === 'system';
                          return c.channel === 'world' || c.channel === 'party';
                        })
                        .map((c, i) => (
                          <div key={i} className="leading-snug flex flex-wrap items-center gap-1">
                            <span
                              className={`font-bold ${
                                c.channel === 'system'
                                  ? 'text-amber-400'
                                  : c.channel === 'combat'
                                  ? 'text-red-400'
                                  : c.channel === 'party'
                                  ? 'text-emerald-400'
                                  : 'text-sky-400'
                              }`}
                            >
                              [{c.sender}]
                            </span>
                            <span className="text-slate-200">{c.text}</span>
                            {c.warpTarget && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleWarpToWorldPos(
                                    c.warpTarget!.x,
                                    c.warpTarget!.z,
                                    c.warpTarget!.label
                                  )
                                }
                                className="px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-extrabold cursor-pointer"
                              >
                                🚀 現場へワープ
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                    {/* Plan 08: One-tap Quick Stamps Row inside Chat */}
                    <div className="flex gap-1 mb-1.5 overflow-x-auto no-scrollbar">
                      {COOP_QUICK_STAMPS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            handleSendCoopStamp(st);
                          }}
                          className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-emerald-950 border border-slate-700 hover:border-emerald-400/60 text-[10px] font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                          title={st.chatText}
                        >
                          {st.icon} {st.label}
                        </button>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatInput.trim()) return;
                        const text = chatInput.trim();
                        addChat('world', player.name, text);
                        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                          try {
                            wsRef.current.send(
                              JSON.stringify({
                                type: 'chat',
                                channel: 'world',
                                sender: player.name,
                                text,
                              })
                            );
                          } catch {}
                        }
                        setChatInput('');
                      }}
                      className="flex gap-1.5"
                    >
                      <label htmlFor="chat-input" className="sr-only">
                        チャットメッセージ
                      </label>
                      <input
                        id="chat-input"
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="チャットを入力..."
                        className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        className="bg-sky-600 hover:bg-sky-500 px-3 py-1 rounded-lg text-xs font-bold text-white cursor-pointer whitespace-nowrap shrink-0"
                      >
                        送信
                      </button>
                    </form>
                  </div>

                  {/* Center: Active Buff Bar + Quick Item Belt + 5-Slot Combat Hotbar + Dodge */}
                  <div className="flex flex-col items-center gap-1.5 pointer-events-auto shrink-0 max-w-full w-full lg:w-auto">
                    {/* Plan 04: Active Buff / Status Timer Bar */}
                    {(() => {
                      const justRemainSec = Math.max(0, (justDodgeUntilMs - nowTickMs) / 1000);
                      const hasAnyBuff =
                        justRemainSec > 0 ||
                        Boolean(player.buff) ||
                        coopLinkBonus.linkedPeers > 0;
                      if (!hasAnyBuff) return null;
                      return (
                        <div
                          data-testid="active-buff-bar"
                          className="flex flex-wrap items-center justify-center gap-1.5 bg-slate-950/92 border border-amber-400/50 px-2.5 py-1 rounded-lg shadow-lg text-[10px] font-bold font-mono-num"
                        >
                          {justRemainSec > 0 && (
                            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold">
                              ジャスト回避カウンター ×1.5 ({justRemainSec.toFixed(1)}s)
                            </span>
                          )}
                          {player.buff && (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-400/60 text-emerald-200">
                              {player.buff.name}
                              {player.buff.critBonus > 0 ? ` 会心+${player.buff.critBonus}%` : ''}
                            </span>
                          )}
                          {coopLinkBonus.linkedPeers > 0 && (
                            <span className="px-2 py-0.5 rounded bg-sky-950 border border-sky-400/60 text-sky-200">
                              共闘リンク({coopLinkBonus.linkedPeers}人) EXP+{coopLinkBonus.expBonusPercent}% ATK+{coopLinkBonus.atkBonusPercent}%
                            </span>
                          )}
                        </div>
                      );
                    })()}

                    {/* Quick Recovery Belt (Z/X/C/V/B Hotkeys) + Auto-Potion Toggle + Skill Config Row */}
                    <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible items-center justify-start sm:justify-center gap-1.5 bg-slate-950/92 border border-slate-700/90 px-2.5 py-1.5 rounded-xl shadow-xl max-w-full">
                      {COMBAT_ITEMS.map((cItem, idx) => {
                        const hotkeyLabel = ['Z', 'X', 'C', 'V', 'B'][idx] || '';
                        const count = player.combatItems?.[cItem.id] || 0;
                        const shortLabel =
                          cItem.id === 'item_hi_potion'
                            ? '特級回復'
                            : cItem.id === 'item_ether_tonic'
                            ? '魔力霊水'
                            : cItem.id === 'item_berserk_horn'
                            ? '戦神角笛'
                            : cItem.id === 'item_chrono_hourglass'
                            ? '覚醒砂時計'
                            : cItem.id === 'item_dragon_bomb'
                            ? '轟雷爆弾'
                            : cItem.name.slice(0, 5);
                        return (
                          <button
                            key={cItem.id}
                            type="button"
                            tabIndex={-1}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              if (count > 0) {
                                handleUseCombatItem(cItem);
                              } else {
                                setActiveModal('party');
                              }
                            }}
                            title={`[${hotkeyLabel}] ${cItem.name}: ${cItem.desc} (クリック/キーで使用)`}
                            className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition whitespace-nowrap shrink-0 ${
                              count > 0
                                ? 'bg-emerald-950/85 hover:bg-emerald-900 border-emerald-500/60 text-emerald-100'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {hotkeyLabel && (
                              <span className="mr-1 px-1 rounded bg-slate-950 text-amber-300 font-mono-num text-[9px]">
                                {hotkeyLabel}
                              </span>
                            )}
                            {cItem.icon || '🧪'} {shortLabel}{' '}
                            <span className="font-mono-num text-emerald-300">×{count}</span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="auto-potion-toggle-btn"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setPlayer((p) => ({
                            ...p,
                            autoPotionEnabled: !p.autoPotionEnabled,
                          }));
                        }}
                        className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold cursor-pointer transition whitespace-nowrap shrink-0 ${
                          player.autoPotionEnabled
                            ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                        title="HPが35%以下になったとき自動で特級回復ポーションを使用します"
                      >
                        自動回復: {player.autoPotionEnabled ? 'ON' : 'OFF'}
                      </button>

                      <span className="hidden sm:inline-block h-4 w-px bg-slate-700/80 mx-0.5" />

                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="hud-open-skills-btn"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setMenuOpen(false);
                          setActiveModal(activeModal === 'skills' ? null : 'skills');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/75 text-cyan-100 text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap shrink-0"
                        title="スキルの入れ替え(スキルチェンジ)とレベル強化を開きます ([U]キー)"
                      >
                        スキル変更/強化
                      </button>

                      {commandSequence.length > 0 && (
                        <span className="text-[11px] text-amber-200 font-mono-num font-bold px-2 py-0.5 rounded-lg bg-purple-950/80 border border-purple-400/60 whitespace-nowrap shrink-0">
                          連携: {commandSequence.join(' → ')}
                        </span>
                      )}
                    </div>

                    {/* 0-Cooldown Normal Attack + 4 Customizable Cooldown Skills + Dodge Roll */}
                    <div
                      data-testid="combat-hotbar"
                      style={{
                        transform:
                          controlPrefs.pc.hudScale !== 1
                            ? `scale(${controlPrefs.pc.hudScale})`
                            : undefined,
                        transformOrigin: 'bottom center',
                      }}
                      className="flex flex-nowrap items-stretch justify-start sm:justify-center gap-1.5 bg-slate-950/95 border border-slate-700/90 p-1.5 rounded-xl shadow-2xl overflow-x-auto no-scrollbar max-w-full"
                    >
                      {/* 0.5s Cooldown Normal Attack Button */}
                      {(() => {
                        const normalCd = skillCooldowns.normal || 0;
                        const normalOnCd = normalCd > 0;
                        return (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-testid="normal-attack-button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleNormalAttack();
                            }}
                            className={`relative w-[72px] sm:w-[96px] h-[56px] sm:h-[64px] shrink-0 rounded-lg border-2 flex flex-col justify-between p-1.5 transition cursor-pointer text-left overflow-hidden ${
                              normalOnCd
                                ? 'border-slate-700 bg-slate-950 opacity-80'
                                : 'border-emerald-400/80 bg-emerald-950/70 hover:bg-emerald-900/75 active:scale-95'
                            }`}
                          >
                            {normalOnCd && (
                              <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center z-10">
                                <span className="font-mono-num text-xs font-extrabold text-emerald-300">
                                  {normalCd.toFixed(1)}s
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between items-center w-full gap-1">
                              <span className="text-[9px] bg-emerald-400 text-slate-950 px-1 rounded font-extrabold whitespace-nowrap">
                                {controlPrefs.pc.leftClickAttack ? 'Click/' : ''}
                                {formatKeyCodeLabel(controlPrefs.pc.keyBindings.attack)}
                              </span>
                              <span className="text-[9px] font-mono-num font-extrabold text-emerald-300 whitespace-nowrap">
                                {normalAttackEff.level > 1 ? `Lv.${normalAttackEff.level}` : 'CT 0.5s'}
                              </span>
                            </div>
                            <div className="text-[11px] sm:text-xs font-extrabold text-white whitespace-nowrap truncate">
                              通常攻撃
                            </div>
                            <div className="text-[9px] text-emerald-200 whitespace-nowrap truncate">
                              MP0 · CT 0.5秒
                            </div>
                          </button>
                        );
                      })()}

                      {/* 4 Equipped Skills with Level & Cooldown Timer Overlays */}
                      {equippedSkills.map((s, skillIdx) => {
                        const eff = getEffectiveSkillStats(player, s);
                        const enoughMp = player.mp >= eff.mpCost;
                        const cdRemaining = skillCooldowns[s.key] || 0;
                        const onCooldown = cdRemaining > 0;
                        const wBonus = getWeatherSkillBonus(weather, s.id);
                        const boundSkillCode =
                          skillIdx === 0
                            ? controlPrefs.pc.keyBindings.skill1
                            : skillIdx === 1
                            ? controlPrefs.pc.keyBindings.skill2
                            : skillIdx === 2
                            ? controlPrefs.pc.keyBindings.skill3
                            : controlPrefs.pc.keyBindings.skill4;
                        return (
                          <button
                            key={s.key}
                            type="button"
                            tabIndex={-1}
                            data-testid={`skill-btn-${s.key}`}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              useSkill(s);
                            }}
                            title={
                              wBonus.bonusLabel
                                ? `${s.fullName} Lv.${eff.level} (${wBonus.bonusLabel})`
                                : `${s.fullName} Lv.${eff.level}`
                            }
                            className={`relative w-[68px] sm:w-[94px] h-[56px] sm:h-[64px] shrink-0 rounded-lg border flex flex-col justify-between p-1.5 transition cursor-pointer text-left overflow-hidden ${
                              onCooldown
                                ? 'bg-slate-950 border-slate-800 opacity-75'
                                : enoughMp
                                ? wBonus.bonusLabel
                                  ? 'bg-slate-900 hover:bg-slate-800 active:scale-95 border-cyan-400/75 hover:border-amber-400'
                                  : 'bg-slate-900 hover:bg-slate-800 active:scale-95 border-slate-700 hover:border-amber-400'
                                : 'bg-slate-950/85 border-red-900/70 opacity-65'
                            }`}
                          >
                            {onCooldown && (
                              <div className="absolute inset-0 bg-slate-950/85 flex flex-col items-center justify-center z-10">
                                <span className="text-xs font-mono-num font-extrabold text-amber-300">
                                  {cdRemaining.toFixed(1)}s
                                </span>
                                <span className="text-[9px] text-slate-400">CT中</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center w-full gap-0.5">
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1 rounded font-mono-num font-bold whitespace-nowrap">
                                {formatKeyCodeLabel(boundSkillCode)}
                                {eff.level > 1 && (
                                  <span className="text-cyan-300 ml-0.5">+{eff.level - 1}</span>
                                )}
                              </span>
                              <span
                                className={`text-[9px] font-mono-num font-bold truncate ${
                                  enoughMp ? 'text-sky-300' : 'text-red-400'
                                }`}
                              >
                                MP{eff.mpCost}/{eff.cooldownSec}s
                              </span>
                            </div>
                            <div className="text-[11px] sm:text-xs font-bold text-white whitespace-nowrap truncate">
                              {s.name}
                            </div>
                            <div className="text-[9px] sm:text-[10px] text-slate-400 whitespace-nowrap truncate">
                              {wBonus.bonusLabel ? (
                                <span className="text-cyan-300 font-bold">{wBonus.bonusLabel}</span>
                              ) : (
                                s.roleClue
                              )}
                            </div>
                          </button>
                        );
                      })}

                      {/* Plan 01: Dodge Roll Button with Live Cooldown & Dynamic Keybind */}
                      <button
                        type="button"
                        tabIndex={-1}
                        data-testid="dodge-roll-button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleTriggerDodge();
                        }}
                        title={`回避ステップ ([${formatKeyCodeLabel(controlPrefs.pc.keyBindings.dodge)}]キー) — 0.4秒無敵・ジャスト回避でMP+20 & スキル1.5倍`}
                        className={`relative w-[68px] sm:w-[88px] h-[56px] sm:h-[64px] shrink-0 rounded-lg border-2 flex flex-col justify-between p-1.5 transition cursor-pointer text-left overflow-hidden ${
                          dodgeState.cooldownRemaining > 0.05
                            ? 'bg-slate-950 border-slate-700 opacity-75'
                            : 'bg-cyan-950/75 hover:bg-cyan-900/80 border-cyan-400/80 active:scale-95'
                        }`}
                      >
                        {dodgeState.cooldownRemaining > 0.05 && (
                          <div className="absolute inset-0 bg-slate-950/85 flex flex-col items-center justify-center z-10">
                            <span className="text-xs font-mono-num font-extrabold text-cyan-300">
                              {dodgeState.cooldownRemaining.toFixed(1)}s
                            </span>
                            <span className="text-[9px] text-slate-400">CT中</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center w-full gap-1">
                          <span className="text-[9px] bg-cyan-400 text-slate-950 px-1 rounded font-extrabold">
                            {formatKeyCodeLabel(controlPrefs.pc.keyBindings.dodge)}
                          </span>
                          <span className="text-[9px] font-mono-num text-cyan-200 font-bold">
                            2.5s
                          </span>
                        </div>
                        <div className="text-[11px] sm:text-xs font-extrabold text-white whitespace-nowrap truncate">
                          回避
                        </div>
                        <div className="text-[9px] text-cyan-200 whitespace-nowrap truncate">
                          無敵 · 反撃
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Right Balance Spacer on wide viewports so Combat Hotbar centers cleanly beneath character */}
                  <div className="hidden xl:block xl:w-76 shrink-0" aria-hidden="true" />
                </div>

                {/* Tier 2: Dedicated Full-Width Bottom Navigation Menu Bar ("下の一覧") */}
                <nav
                  aria-label="ゲーム機能メニュー一覧"
                  data-testid="bottom-menu-dock"
                  className="pointer-events-auto w-full flex justify-center"
                >
                  <div className="flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible items-center justify-start md:justify-center gap-1.5 bg-slate-950/95 border border-slate-700/90 px-2.5 py-1.5 rounded-xl shadow-2xl max-w-full">
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMenuOpen((o) => !o);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer shadow whitespace-nowrap shrink-0 transition inline-flex items-center gap-1.5"
                    >
                      <span>☰ 総合メニュー (MENU)</span>
                      {(getUnclaimedPresentCount(player) > 0 ||
                        canSpinDailyLoginRoulette(player)) && (
                        <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black tabular-nums">
                          {getUnclaimedPresentCount(player) > 0
                            ? getUnclaimedPresentCount(player)
                            : '!'}
                        </span>
                      )}
                    </button>

                    <span className="hidden md:inline-block h-5 w-px bg-slate-700/80 mx-0.5" />

                    {(() => {
                      const nowDate = new Date();
                      const dState = ensureDailyMissionState(player, nowDate);
                      const dMissions = getDailyMissionsForDate(dState.dateKey);
                      const claimableDailyCount = dMissions.filter(
                        (m) =>
                          !dState.claimedIds.includes(m.id) &&
                          (dState.progress[m.id] || 0) >= m.target
                      ).length;

                      const dockBtns: Array<{
                        id: Exclude<ActiveModalType, null>;
                        label: string;
                        badge?: number;
                      }> = [
                        { id: 'worldmap', label: '探索マップ' },
                        { id: 'daily', label: 'デイリー', badge: claimableDailyCount },
                        { id: 'skills', label: 'スキル' },
                        { id: 'inventory', label: '持ち物' },
                        { id: 'blacksmith', label: '鍛冶・進化' },
                        { id: 'party', label: '仲間・レイド' },
                        {
                          id: 'boss_ranking',
                          label: 'ランキング',
                          badge: weeklyBossRushStatus.claimableCount,
                        },
                        { id: 'casino', label: 'カジノ' },
                        { id: 'christmas', label: 'クリスマス' },
                        { id: 'village', label: '村・迷宮' },
                        { id: 'journal', label: '戦績' },
                        { id: 'controls', label: '操作' },
                      ];

                      return dockBtns.map((btn) => (
                        <button
                          key={btn.id}
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            setReturnToMenuOnBack(false);
                            setMenuOpen(false);
                            if (btn.id === 'boss_ranking') fetchOnlineRankings();
                            setActiveModal(activeModal === btn.id ? null : btn.id);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                            activeModal === btn.id
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 hover:border-slate-500 text-slate-100'
                          }`}
                        >
                          <span>{btn.label}</span>
                          {btn.badge && btn.badge > 0 ? (
                            <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                              {btn.badge}
                            </span>
                          ) : null}
                        </button>
                      ));
                    })()}

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-loginbonus-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setLoginBonusModalOpen((v) => !v);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        loginBonusModalOpen
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-amber-950/80 hover:bg-amber-900 border-amber-400/70 text-amber-200'
                      }`}
                    >
                      <span>ログイン</span>
                      {(canSpinDailyLoginRoulette(player) ||
                        getNextDeliverableBeginnerDay(player) !== null) && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                          !
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-presentbox-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setPresentBoxModalOpen((v) => {
                          const next = !v;
                          if (next) fetchServerCompensations(true);
                          return next;
                        });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        presentBoxModalOpen
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-emerald-950/80 hover:bg-emerald-900 border-emerald-400/70 text-emerald-200'
                      }`}
                    >
                      <span>プレゼント</span>
                      {getUnclaimedPresentCount(player) > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                          {getUnclaimedPresentCount(player)}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-notices-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setNoticesModalOpen((v) => {
                          const next = !v;
                          if (next) fetchOpsStatus();
                          return next;
                        });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        noticesModalOpen
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-amber-950/80 hover:bg-amber-900 border-amber-400/70 text-amber-200'
                      }`}
                    >
                      <span>お知らせ</span>
                      {unreadNoticesCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                          {unreadNoticesCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-royalpass-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setRoyalPassModalOpen((v) => !v);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        royalPassModalOpen
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-amber-950/80 hover:bg-amber-900 border-amber-400/70 text-amber-200'
                      }`}
                    >
                      <span>ロイヤルパス</span>
                      {getRoyalPassClaimableCount(player) > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                          {getRoyalPassClaimableCount(player)}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-weekly-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setWeeklyMissionsModalOpen((v) => !v);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        weeklyMissionsModalOpen
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-sky-950/80 hover:bg-sky-900 border-sky-400/70 text-sky-200'
                      }`}
                    >
                      <span>ウィークリー</span>
                      {getClaimableWeeklyMissionCount(player) > 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-sky-400 text-slate-950 text-[10px] font-extrabold font-mono-num">
                          {getClaimableWeeklyMissionCount(player)}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-calamity-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setReturnToMenuOnBack(false);
                        setMenuOpen(false);
                        setActiveModal(null);
                        setCalamityBossModalOpen((v) => !v);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        calamityBossModalOpen
                          ? 'bg-rose-400 border-rose-200 text-slate-950'
                          : 'bg-rose-950/80 hover:bg-rose-900 border-rose-400/70 text-rose-200'
                      }`}
                    >
                      <span>災厄ボス25</span>
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-testid="dock-open-billing-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleOpenBillingShop(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        billingModalOpen
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/70 text-amber-200'
                      }`}
                    >
                      <span>課金ショップ</span>
                      {player.vipPass?.active && (
                        <span className="px-1 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                          VIP
                        </span>
                      )}
                    </button>

                    <span className="lg:hidden h-5 w-px bg-slate-700/80 mx-0.5" />

                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setMobileChatOpen((v) => !v);
                      }}
                      className="lg:hidden px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition"
                    >
                      チャット
                    </button>
                  </div>
                </nav>
              </>
            )}
          </div>
          )}
        </div>
      )}

      {/* 4. Pause Modal (`document.body.dataset.state = 'paused'`) */}
      {gameState === 'paused' && (
        <div
          role="dialog"
          aria-label="一時停止メニュー"
          className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 pointer-events-auto overscroll-contain touch-pan-y"
        >
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 sm:p-6 w-96 max-w-[94vw] max-h-[92dvh] overflow-y-auto overscroll-contain touch-pan-y text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-400 mb-2">
              PAUSED
            </h2>
            <p className="text-xs text-slate-400 mb-5">
              エセリア・オンライン 一時停止中
            </p>
            <div className="grid grid-cols-3 gap-2 mb-6 text-xs tabular-nums">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="text-slate-400">討伐数</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {runStats.kills}
                </div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="text-slate-400">最大DPS</div>
                <div className="text-base font-bold text-sky-400 mt-0.5">
                  {runStats.maxDps}
                </div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="text-slate-400">所持金</div>
                <div className="text-base font-bold text-amber-400 mt-0.5">
                  {player.gold.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                冒険を再開する (Resume)
              </button>
              <button
                type="button"
                onClick={() => {
                  setGameState('playing');
                  setActiveModal('journal');
                }}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs cursor-pointer"
              >
                冒険日誌・過去の戦績を確認する
              </button>
              <button
                type="button"
                onClick={handleRestartGame}
                className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer"
              >
                最初からやり直す (Restart)
              </button>
              <button
                type="button"
                onClick={() => setGameState('title')}
                className="w-full py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 text-xs cursor-pointer"
              >
                タイトル画面へ戻る
              </button>
            </div>

            {/* Quick Achievement Demonstration in Pause Menu */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="text-[11px] text-amber-300 font-semibold mb-2">
                ★ 豪華アチーブメント演出テスト
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleTest100Kills();
                    setGameState('playing');
                  }}
                  className="py-1.5 px-2 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 font-bold text-[11px] cursor-pointer"
                >
                  ⚡ 100体討伐達成
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleTestWeapon10();
                    setGameState('playing');
                  }}
                  className="py-1.5 px-2 rounded bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-purple-300 font-bold text-[11px] cursor-pointer"
                >
                  ⚡ +10精錬成功
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Victory / Defeat Status Modal (`document.body.dataset.state = 'gameover'`) */}
      {gameState === 'gameover' && runSnapshot && (
        <div
          role="dialog"
          aria-label={
            runSnapshot.outcome === 'victory' ? 'ワールドボス討伐達成' : '戦闘不能'
          }
          className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 pointer-events-auto overscroll-contain touch-pan-y"
        >
          <div className="bg-slate-900 border-2 border-amber-500/80 rounded-xl p-4 sm:p-6 w-[420px] max-w-[94vw] max-h-[92dvh] overflow-y-auto overscroll-contain touch-pan-y text-center shadow-2xl">
            <p className="text-xs font-bold tracking-widest text-amber-300">
              {runSnapshot.outcome === 'victory'
                ? 'WORLD BOSS SUBJUGATED'
                : 'FALLEN IN BATTLE (HP 0)'}
            </p>
            <h2 className="font-display text-2xl font-bold text-white mt-1 mb-2">
              {runSnapshot.outcome === 'victory'
                ? '獄炎竜イグニス 討伐達成！'
                : '力尽きました — サンクチュアリ村へ帰還'}
            </h2>
            <p className="text-xs text-slate-300 mb-5">
              {runSnapshot.outcome === 'victory'
                ? '見事ワールドボスを撃破し、エセリアの平和を守り抜きました！'
                : 'HPが0になり戦闘不能となりました。サンクチュアリ村の聖堂で蘇生・全回復して再挑戦できます。'}
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-6 text-xs tabular-nums">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400">総討伐数</div>
                <div className="text-lg font-bold text-white mt-0.5">
                  {runSnapshot.kills}
                </div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400">最大一撃DPS</div>
                <div className="text-lg font-bold text-sky-400 mt-0.5">
                  {runSnapshot.maxDps}
                </div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400">獲得Gold</div>
                <div className="text-lg font-bold text-amber-400 mt-0.5">
                  +{runSnapshot.goldEarned.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => {
                    setPlayer((p) => ({ ...p, hp: p.maxHp, mp: p.maxMp }));
                    worldApiRef.current?.teleportTo(-44, 34);
                    setRunSnapshot(null);
                    setGameState('playing');
                    addChat(
                      'system',
                      '村長オルドラン',
                      'サンクチュアリ村で蘇生し、HPとMPが全回復しました！'
                    );
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  サンクチュアリ村で蘇生して続ける
                </button>
                <button
                  type="button"
                  onClick={handleRestartGame}
                  className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs cursor-pointer whitespace-nowrap"
                >
                  最初から遊ぶ
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPlayer((p) => ({ ...p, hp: p.maxHp, mp: p.maxMp }));
                  worldApiRef.current?.teleportTo(-44, 34);
                  setRunSnapshot(null);
                  setGameState('playing');
                  setActiveModal('journal');
                }}
                className="w-full py-2 px-4 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 text-white font-semibold text-xs cursor-pointer whitespace-nowrap"
              >
                冒険日誌で過去の戦績を振り返る
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customizable Smartphone & PC Controls / Initial Defaults Modal */}
      <ControlSettingsModal
        open={controlSettingsOpen}
        initialTab={controlSettingsTab}
        preferences={controlPrefs}
        onChange={handleUpdateControlPrefs}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
      />

      {/* KaroPay Server-Verified In-Game Billing Shop Modal */}
      <BillingShopModal
        open={billingModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        config={billingConfig}
        orders={billingOrders}
        activeOrder={activeBillingOrder}
        busyKey={billingBusyKey}
        notice={billingNotice}
        onCreateOrder={handleCreateBillingOrder}
        onVerifyOrder={handleVerifyBillingOrder}
        onCancelOrder={handleCancelBillingOrder}
        onRefreshOrders={() => fetchBillingOrders()}
      />

      {/* Royal Pass (20-Tier Seasonal Progression) */}
      <RoyalPassModal
        open={royalPassModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        onClaimReward={handleClaimRoyalPassReward}
        onClaimAll={handleClaimAllRoyalPassRewards}
        onOpenRoyalPassPurchase={handleOpenRoyalPassPurchase}
      />

      {/* Weekly Missions */}
      <WeeklyMissionsModal
        open={weeklyMissionsModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        onClaimMission={handleClaimWeeklyMission}
        onOpenRoyalPass={() => {
          setWeeklyMissionsModalOpen(false);
          setRoyalPassModalOpen(true);
        }}
      />

      {/* 25 Calamity Bosses Compendium & Summoner */}
      <CalamityBossModal
        open={calamityBossModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        onSummonBoss={handleSummonCalamityBoss}
      />

      {/* Daily Login Bonus (100G + Roulette) & 7-Day Beginner Login Bonus */}
      <LoginBonusModal
        open={loginBonusModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        onCompleteDailyRouletteSpin={handleCompleteDailyRouletteSpin}
        onDeliverBeginnerDay={handleDeliverBeginnerDay}
        onOpenPresentBox={() => {
          setLoginBonusModalOpen(false);
          setPresentBoxModalOpen(true);
          fetchServerCompensations(true);
        }}
      />

      {/* Present Box (Login Bonuses + Server Operator Compensations) */}
      <PresentBoxModal
        open={presentBoxModalOpen}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
        player={player}
        isSyncingServer={isSyncingCompensations}
        onRefreshCompensations={() => fetchServerCompensations(false)}
        onClaimPresent={handleClaimPresent}
        onClaimAllPresents={handleClaimAllPresents}
        onOpenLoginBonus={() => {
          setPresentBoxModalOpen(false);
          setLoginBonusModalOpen(true);
        }}
      />

      {/* Operator Announcements (Player-Facing Notices) */}
      <NoticesModal
        open={noticesModalOpen}
        notices={opsNotices}
        bannerAnnouncement={opsStatus.announcement}
        readIds={readNoticeIds}
        onMarkRead={handleMarkNoticesRead}
        onRefresh={fetchOpsStatus}
        onClose={() => closeAllGameModals(false)}
        onBackToMenu={returnToMenuOnBack ? handleBackToMenu : undefined}
      />

      {/* Strictly Hidden Admin Operations Console (Zero visible triggers in player UI) */}
      <HiddenAdminConsoleModal
        open={hiddenAdminConsoleOpen}
        onClose={() => setHiddenAdminConsoleOpen(false)}
        onOpsConfigUpdated={fetchOpsStatus}
      />
    </div>
  );
}
