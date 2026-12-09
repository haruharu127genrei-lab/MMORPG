import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  AuctionListing,
  AUCTION_DURATION_OPTIONS_MIN,
  formatAuctionRemaining,
  getMinimumNextBid,
} from '../game/tradeAndAuction';
import {
  AUTHENTIC_MATERIAL_BY_NAME,
  PlayerState,
  PartyMember,
  DifficultyId,
  EquipmentSlot,
  EquipmentRarityId,
  RaidBossRank,
  AllyRoleId,
  PlayerJobId,
  AutoSellSettings,
  TITLES,
  RECIPES,
  MOUNTS,
  SPIRIT_PETS,
  FISH_SPECIES,
  GUILD_QUESTS,
  ROULETTE_PRIZES,
  VILLAGE_NPCS,
  BUYBACK_CATALOG,
  EQUIPMENT_RARITIES,
  ENCHANT_POOL,
  COMBAT_ITEMS,
  CombatItemDefinition,
  SHARD_EXCHANGE_OFFERS,
  ShardExchangeOffer,
  EquipmentItem,
  MarketListing,
  MAX_GEAR_ENHANCE_LV,
  EVOLUTION_REQUIRED_ENHANCE_LV,
  ALL_EQUIPMENT_SLOTS,
  ALLY_ATTACK_UNLOCK_LV,
  ALLY_ROLE_UNLOCK_LV,
  ADVANCED_CONTENT_UNLOCK_LV,
  RAID_BOSS_RANK_CONFIGS,
  ALLY_ROLE_DEFINITIONS,
  PLAYER_JOB_DEFINITIONS,
  COLOSSEUM_CHALLENGES,
  ARENA_DUELISTS,
  getWeaponAuraInfo,
  getEnhanceCost,
  getGearEnhanceLv,
  getGearEvolutionRequirement,
  getAlchemyProgress,
  getRaidBossRankConfig,
  getGuildRankInfo,
  getEquipmentRarityInfo,
  getEquipmentSlotLabel,
  getEquipmentSlotIcon,
  getEquippedItemForSlot,
  getEquipmentGachaCost,
  getRarityProbabilities,
  WEEKLY_DAY_SCHEDULE,
  getWeeklyDayModifiers,
  getInfiniteBossFloorConfig,
  getLabyrinthFloorConfig,
  LABYRINTH_TOTAL_FLOORS,
  RAID_BOSS_CONFIG,
  LAND_PLOTS,
  SHOP_SPECIALTIES,
  PlayerOwnedShop,
  PlayerTradeOffer,
  computeFulfillmentInfo,
  computeEquipmentBonuses,
  computeTotalAtk,
  computeTotalCrit,
  RecipeDefinition,
  FishDefinition,
  GuildQuestDefinition,
  RoulettePrize,
  VillageNpcDefinition,
  BuybackItemConfig,
  CasinoSlotSymbol,
  CasinoRouletteBet,
  ForgeCraftTierId,
  FORGE_CRAFT_TIERS,
  MULTIPLAYER_ROOMS,
  DIFFICULTY_TIERS,
  InfiniteBossRushRankingState,
  formatBossRushDuration,
  SECOND_LABYRINTH_TOTAL_FLOORS,
  getSecondLabyrinthFloorConfig,
  WORLD_BIOMES,
  CHRISTMAS_BOSS_CONFIG,
  getSantaBossHpMultiplier,
  getSantaBossScaledHp,
  ChristmasPresentStatus,
  NAMAHAGE_BOSS_CONFIG,
  JanuaryEventStatus,
  getEnemyBehaviorPattern,
  getMaxCraftableCount,
  getMaterialSourceGuide,
  COOP_QUICK_STAMPS,
  CoopQuickStamp,
  WORLD_LANDMARKS,
  WorldLandmarkDefinition,
  getLandmarkDiscoverySummary,
  getLocalDateKey,
  getDailyMissionsForDate,
  ensureDailyMissionState,
  OnlineBossRushRankingEntry,
  OnlineSantaBossRankingEntry,
  isTitleUnlocked,
  INFINITE_WEEKLY_REWARD_TIERS,
  InfiniteWeeklyRewardTier,
  evaluateWeeklyBossRushRewardStatus,
} from '../game/rules';
import { RemotePeerState } from '../game/WorldCanvas';
import { ACHIEVEMENTS, Achievement, GameStats } from '../game/achievements';
import {
  AdventureJournalState,
  MONSTER_CATALOG,
  MonsterArchetype,
  ITEM_CATALOG,
  ItemCategory,
  JournalEventCategory,
  computeJournalCompletion,
} from '../game/journal';
import { InventoryPanel, PresetSwitchToast } from './InventoryPanel';
import { SkillPanel } from './SkillPanel';
import { CasinoModal } from './CasinoModal';
import {
  WeeklyRewardPreviewStage,
  ExclusiveTitleEmblemIcon,
} from './WeeklyRewardPreview';
import { MonsterDetailPopup } from './MonsterDetailPopup';

export type ActiveModalType =
  | 'party'
  | 'blacksmith'
  | 'gacha'
  | 'skills'
  | 'life'
  | 'titles'
  | 'emote'
  | 'market'
  | 'mount'
  | 'fishing'
  | 'guild'
  | 'journal'
  | 'bestiary'
  | 'village'
  | 'cloudsave'
  | 'inventory'
  | 'job'
  | 'colosseum'
  | 'arena'
  | 'casino'
  | 'multiplayer'
  | 'boss_ranking'
  | 'christmas'
  | 'january'
  | 'worldmap'
  | 'daily'
  | 'controls'
  | 'astral'
  | null;

export interface CloudSaveSlotSummary {
  slotIndex: number;
  slotName: string;
  gold: number;
  stones: number;
  weaponLv: number;
  weaponRarity: string;
  infiniteFloor: number;
  labyrinthFloor: number;
  fulfillmentPts: number;
  updatedAt: string;
  stateJson?: Record<string, unknown>;
}

interface GameModalsProps {
  activeModal: ActiveModalType;
  onCloseModal: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  party: PartyMember[];
  difficulty: DifficultyId;
  materials: Record<string, number>;
  marketListings: MarketListing[];
  p2pTrades: PlayerTradeOffer[];
  labyrinthFloorKills: number;
  googleUser: { uid: string; email: string | null; displayName: string | null } | null;
  cloudSlots: CloudSaveSlotSummary[];
  isCloudSyncing: boolean;
  stats: GameStats;
  unlockedAchievementIds: Set<string>;
  fishCounts: Record<string, number>;
  claimedQuestIds: Set<string>;
  lastCaughtFish: FishDefinition | null;
  lastRoulettePrize: RoulettePrize | null;
  journal: AdventureJournalState;
  selectedNpc: VillageNpcDefinition | null;
  onSelectNpc: (npc: VillageNpcDefinition) => void;
  onHealAtElder: () => void;
  onBuybackItem: (item: BuybackItemConfig, sellAll: boolean) => void;
  onTeleportZone: (
    zone:
      | 'plaza'
      | 'village'
      | 'snow_village'
      | 'christmas_plaza'
      | 'dungeon_gate'
      | 'dungeon_arena'
      | 'labyrinth_realm'
      | 'second_labyrinth'
      | 'biome_frost'
      | 'biome_volcano'
      | 'biome_sakura'
  ) => void;
  onSummonRaidBoss: () => void;
  onOpenBestiary?: () => void;
  onInviteLuke: () => void;
  onRecruitPartyMember: (name: string, role: string) => void;
  showPartyAllies: boolean;
  onToggleShowPartyAllies: () => void;
  onEnhanceWeapon: (isSweetSpot: boolean) => void;
  onEnhanceGearSlot: (slot: EquipmentSlot, isSweetSpot: boolean) => void;
  onEvolveGearSlot: (slot: EquipmentSlot) => void;
  onCraftGearByTier: (slot: EquipmentSlot, tierId: ForgeCraftTierId) => void;
  onAppraiseEquipment: (isHighGrade: boolean) => void;
  onEquipBagItem: (item: EquipmentItem) => void;
  onSellBagItem: (item: EquipmentItem) => void;
  onEnchantSlot: (slot: EquipmentSlot) => void;
  onDismantleItem: (item: EquipmentItem) => void;
  onDismantleAllLow: () => void;
  onExchangeShard: (offer: ShardExchangeOffer, slot: EquipmentSlot) => void;
  onChangeSkillSlot: (slot: '1' | '2' | '3' | '4', skillId: string) => void;
  onEnhanceSkill: (skillId: string) => void;
  onLearnSkillBook: (skillId: string) => void;
  onSaveEquipmentPreset: (slotIndex: 1 | 2 | 3) => void;
  onApplyEquipmentPreset: (slotIndex: 1 | 2 | 3) => PresetSwitchToast | null;
  onUpdateAutoSellSettings: (settings: AutoSellSettings) => void;
  onExecuteAutoSell: () => void;
  onSetRaidBossRank: (rank: RaidBossRank) => void;
  onSetAllyRole: (allyId: string, roleId: AllyRoleId) => void;
  onChangePlayerJob: (jobId: PlayerJobId) => void;
  onCompleteColosseumWave: (wave: number) => void;
  onWinArenaDuel: (duelistId: string) => void;
  onUseCombatItem: (item: CombatItemDefinition) => void;
  onBuyCombatItem: (item: CombatItemDefinition) => void;
  onStartInfiniteFloor: (floor: number) => void;
  onResetInfiniteDungeon: (resetHighestRecord?: boolean) => void;
  onStartLabyrinthFloor: (floor: number) => void;
  onResetLabyrinthDungeon: (resetHighestRecord?: boolean) => void;
  onExecutePlayerTrade: (offer: PlayerTradeOffer) => void;
  onCancelPlayerTrade?: (offer: PlayerTradeOffer) => void;
  onListBagItemForTrade: (item: EquipmentItem, priceGold: number, priceShards: number) => void;
  auctions?: AuctionListing[];
  exchangeActorKey?: string;
  exchangeSyncing?: boolean;
  onRefreshExchange?: () => void;
  onCreateEquipmentAuction?: (
    item: EquipmentItem,
    startPriceGold: number,
    buyoutPriceGold: number,
    durationMinutes: number
  ) => void;
  onCreateMaterialAuction?: (
    materialName: string,
    quantity: number,
    startPriceGold: number,
    buyoutPriceGold: number,
    durationMinutes: number
  ) => void;
  onPlaceAuctionBid?: (listing: AuctionListing, bidAmount: number) => void;
  onBuyoutAuction?: (listing: AuctionListing) => void;
  onCancelAuction?: (listing: AuctionListing) => void;
  onSettleAuction?: (listing: AuctionListing) => void;
  onPurchaseLandShop: (
    plotId: string,
    shopName: string,
    specialty: PlayerOwnedShop['specialty']
  ) => void;
  onUpgradeShop: (plotId: string) => void;
  onCollectShopRevenue: () => void;
  onClaimFulfillmentBonus: () => void;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onSaveToSlot: (slotIndex: number, resetBeforeSave: boolean) => void;
  onLoadFromSlot: (slotIndex: number) => void;
  onDeleteSlot: (slotIndex: number) => void;
  onWipeDatabaseAndReset: () => void;
  onImmediateRerollReset: () => void;
  onCraftRecipe: (recipe: RecipeDefinition, isSweetSpot: boolean) => void;
  onEquipTitle: (titleName: string) => void;
  onTriggerEmote: (cmd: string, label: string) => void;
  onBuyMarketItem: (listing: MarketListing) => void;
  onSellMaterialToMarket: (matName: string, unitPrice: number) => void;
  onTestTriggerAchievement: (achievement: Achievement) => void;
  onToggleMount: (mountId: string) => void;
  onTogglePet: (petId: string) => void;
  onCatchFish: (isSweetSpot: boolean) => void;
  onClaimGuildQuest: (quest: GuildQuestDefinition) => void;
  onSpinRoulette: () => void;
  onSaveSessionRecord: () => void;
  onResetJournal: () => void;
  onBuyCasinoCoins: (coinAmount: number) => void;
  onSellCasinoCoins: (coinAmount: number) => void;
  onDeductCoinsForKaroPay?: (coinAmount: number, cashoutId: string, karopayDollars: number) => void;
  onClaimCashoutRefund?: (cashoutId: string, coinAmount: number) => void;
  cashoutEnabled?: boolean;
  onPlayCasinoSlot: (betCoins: number) => {
    success: boolean;
    reels: [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol];
    payout: number;
    netProfit: number;
    outcomeLabel: string;
  };
  onPlayCasinoHighLow: (
    betCoins: number,
    currentCard: number,
    guess: 'high' | 'low'
  ) => {
    success: boolean;
    nextCard: number;
    result: 'win' | 'lose' | 'push';
    payout: number;
    outcomeLabel: string;
  };
  onPlayCasinoRoulette: (
    betCoins: number,
    bet: CasinoRouletteBet
  ) => {
    success: boolean;
    pocket: number;
    color: 'green' | 'red' | 'black';
    won: boolean;
    payout: number;
    outcomeLabel: string;
  };
  onRedeemCasinoPrize: (prizeId: string) => void;
  multiplayerRoomId: string;
  multiplayerStatus: 'connecting' | 'connected' | 'reconnecting';
  multiplayerLatencyMs: number | null;
  selfPeerId: string | null;
  remotePeers: RemotePeerState[];
  serverRooms: Array<{ roomId: string; playerCount: number }>;
  onSwitchMultiplayerRoom: (nextRoomId: string) => void;
  onWarpToPeer: (peer: RemotePeerState) => void;
  onInvitePeer: (peerId: string) => void;
  onRefreshServerRooms: () => void;
  bossRushRanking: InfiniteBossRushRankingState;
  currentBossRushRunId: string | null;
  currentBossRushElapsedMs: number;
  onOpenBossRanking: () => void;
  onClearBossRushRanking: () => void;
  secondLabyrinthFloorKills?: number;
  christmasPresentStatus?: ChristmasPresentStatus;
  christmasSnowEnabled?: boolean;
  realTimeClock?: { dateText: string; timeText: string; fullText: string };
  onToggleChristmasSnow?: () => void;
  onClaimChristmasPresent?: () => void;
  onChallengeSantaBoss?: () => void;
  onOpenChristmasModal?: () => void;
  januaryEventStatus?: JanuaryEventStatus;
  onChallengeNamahageBoss?: () => void;
  onClaimJanuaryGift?: () => void;
  onStartSecondLabyrinthFloor?: (floor: number) => void;
  onResetSecondLabyrinthDungeon?: (resetHighestRecord?: boolean) => void;
  onToggleLockEquipment: (itemId: string) => void;
  onEquipBestGear: () => PresetSwitchToast | null;
  onBatchEnhanceGear: (slot: EquipmentSlot, targetLv: number) => void;
  onCraftRecipeBatch: (recipe: RecipeDefinition, count: number) => void;
  onWarpToWorldPos: (x: number, z: number, label: string) => void;
  onSetRadarPinPos: (x: number, z: number, label: string) => void;
  onlineBossRushRecords: OnlineBossRushRankingEntry[];
  onlineWeeklyBossRushRecords: OnlineBossRushRankingEntry[];
  onlinePreviousWeekBossRushRecords: OnlineBossRushRankingEntry[];
  weeklyBossRushStatus: ReturnType<typeof evaluateWeeklyBossRushRewardStatus>;
  onClaimWeeklyBossRushReward: (period: 'current' | 'previous') => void;
  onPreviewWeeklyReward: (tier: InfiniteWeeklyRewardTier) => void;
  onlineSantaRecords: OnlineSantaBossRankingEntry[];
  onlineRankingLoading: boolean;
  onlineRankingError: string | null;
  onRefreshOnlineRankings: () => void;
  coopLinkBonus: {
    linkedPeers: number;
    expBonusPercent: number;
    goldBonusPercent: number;
    atkBonusPercent: number;
  };
  onSendCoopStamp: (stamp: CoopQuickStamp) => void;
  playerPos: { x: number; z: number };
  onWarpToLandmark: (landmark: WorldLandmarkDefinition) => void;
  onPinLandmark: (landmark: WorldLandmarkDefinition) => void;
  onClaimDailyMission: (missionId: string) => void;
}

const GameModalsInner: React.FC<GameModalsProps> = ({
  activeModal,
  onCloseModal,
  onBackToMenu,
  player,
  party,
  difficulty,
  materials,
  marketListings,
  p2pTrades,
  labyrinthFloorKills,
  googleUser,
  cloudSlots,
  isCloudSyncing,
  stats,
  unlockedAchievementIds,
  fishCounts,
  claimedQuestIds,
  lastCaughtFish,
  lastRoulettePrize,
  journal,
  selectedNpc,
  onSelectNpc,
  onHealAtElder,
  onBuybackItem,
  onTeleportZone,
  onSummonRaidBoss,
  onOpenBestiary,
  onInviteLuke,
  onRecruitPartyMember,
  showPartyAllies,
  onToggleShowPartyAllies,
  onEnhanceWeapon,
  onEnhanceGearSlot,
  onEvolveGearSlot,
  onCraftGearByTier,
  onAppraiseEquipment,
  onEquipBagItem,
  onSellBagItem,
  onEnchantSlot,
  onDismantleItem,
  onDismantleAllLow,
  onExchangeShard,
  onChangeSkillSlot,
  onEnhanceSkill,
  onLearnSkillBook,
  onSaveEquipmentPreset,
  onApplyEquipmentPreset,
  onUpdateAutoSellSettings,
  onExecuteAutoSell,
  onSetRaidBossRank,
  onSetAllyRole,
  onChangePlayerJob,
  onCompleteColosseumWave,
  onWinArenaDuel,
  onUseCombatItem,
  onBuyCombatItem,
  onStartInfiniteFloor,
  onResetInfiniteDungeon,
  onStartLabyrinthFloor,
  onResetLabyrinthDungeon,
  onExecutePlayerTrade,
  onCancelPlayerTrade,
  onListBagItemForTrade,
  auctions = [],
  exchangeActorKey = 'adv_local',
  exchangeSyncing = false,
  onRefreshExchange,
  onCreateEquipmentAuction,
  onCreateMaterialAuction,
  onPlaceAuctionBid,
  onBuyoutAuction,
  onCancelAuction,
  onSettleAuction,
  onPurchaseLandShop,
  onUpgradeShop,
  onCollectShopRevenue,
  onClaimFulfillmentBonus,
  onGoogleLogin,
  onGoogleLogout,
  onSaveToSlot,
  onLoadFromSlot,
  onDeleteSlot,
  onWipeDatabaseAndReset,
  onImmediateRerollReset,
  onCraftRecipe,
  onEquipTitle,
  onTriggerEmote,
  onBuyMarketItem,
  onSellMaterialToMarket,
  onTestTriggerAchievement,
  onToggleMount,
  onTogglePet,
  onCatchFish,
  onClaimGuildQuest,
  onSpinRoulette,
  onSaveSessionRecord,
  onResetJournal,
  onBuyCasinoCoins,
  onSellCasinoCoins,
  onDeductCoinsForKaroPay,
  onClaimCashoutRefund,
  cashoutEnabled,
  onPlayCasinoSlot,
  onPlayCasinoHighLow,
  onPlayCasinoRoulette,
  onRedeemCasinoPrize,
  multiplayerRoomId,
  multiplayerStatus,
  multiplayerLatencyMs,
  selfPeerId,
  remotePeers,
  serverRooms,
  onSwitchMultiplayerRoom,
  onWarpToPeer,
  onInvitePeer,
  onRefreshServerRooms,
  bossRushRanking,
  currentBossRushRunId,
  currentBossRushElapsedMs,
  onOpenBossRanking,
  onClearBossRushRanking,
  secondLabyrinthFloorKills = 0,
  christmasPresentStatus,
  christmasSnowEnabled = true,
  realTimeClock,
  onToggleChristmasSnow,
  onClaimChristmasPresent,
  onChallengeSantaBoss,
  onOpenChristmasModal,
  januaryEventStatus,
  onChallengeNamahageBoss,
  onClaimJanuaryGift,
  onStartSecondLabyrinthFloor,
  onResetSecondLabyrinthDungeon,
  onToggleLockEquipment,
  onEquipBestGear,
  onBatchEnhanceGear,
  onCraftRecipeBatch,
  onWarpToWorldPos,
  onSetRadarPinPos,
  onlineBossRushRecords,
  onlineWeeklyBossRushRecords,
  onlinePreviousWeekBossRushRecords,
  weeklyBossRushStatus,
  onClaimWeeklyBossRushReward,
  onPreviewWeeklyReward,
  onlineSantaRecords,
  onlineRankingLoading,
  onlineRankingError,
  onRefreshOnlineRankings,
  coopLinkBonus,
  onSendCoopStamp,
  playerPos,
  onWarpToLandmark,
  onPinLandmark,
  onClaimDailyMission,
}) => {
  const [blacksmithTab, setBlacksmithTab] = useState<
    'craft_gear' | 'enchant' | 'exchange' | 'refine'
  >('craft_gear');
  const [refineSlot, setRefineSlot] = useState<EquipmentSlot>('weapon');
  const [craftSlot, setCraftSlot] = useState<EquipmentSlot>('weapon');
  const [selectedForgeTier, setSelectedForgeTier] = useState<ForgeCraftTierId>('standard');
  const [exchangeSlot, setExchangeSlot] = useState<EquipmentSlot>('weapon');
  const [showProbTable, setShowProbTable] = useState<boolean>(true);
  const [titlesTab, setTitlesTab] = useState<'titles' | 'achievements'>('titles');
  const [guildTab, setGuildTab] = useState<'quests' | 'roulette'>('quests');
  const [journalTab, setJournalTab] = useState<
    'records' | 'graphs' | 'monsters' | 'items' | 'timeline'
  >('records');
  const [journalItemFilter, setJournalItemFilter] = useState<'all' | ItemCategory>('all');
  const [bestiaryFilter, setBestiaryFilter] = useState<'all' | 'field' | 'dungeon' | 'boss'>('all');
  const [selectedBestiaryMonster, setSelectedBestiaryMonster] = useState<MonsterArchetype | null>(
    null
  );
  const [confirmJournalReset, setConfirmJournalReset] = useState(false);
  const [confirmRankingReset, setConfirmRankingReset] = useState(false);
  const [rankingScope, setRankingScope] = useState<'local' | 'online'>('local');
  const [rankingCategory, setRankingCategory] = useState<'boss_rush' | 'santa'>('boss_rush');
  const [onlineBossRushPeriod, setOnlineBossRushPeriod] = useState<'weekly' | 'all_time'>('weekly');
  const [worldMapFilter, setWorldMapFilter] = useState<
    'all' | 'village' | 'biome' | 'dungeon' | 'event'
  >('all');

  // Market / Auction House / P2P Trade / Land & Shop / Life Fulfillment sub-tabs
  const [marketTab, setMarketTab] = useState<
    'stall' | 'auction' | 'trade' | 'landshop' | 'fulfillment'
  >('stall');
  const [auctionNowMs, setAuctionNowMs] = useState<number>(() => Date.now());
  const [auctionFilter, setAuctionFilter] = useState<'all' | 'equipment' | 'material' | 'mine'>('all');
  const [auctionSort, setAuctionSort] = useState<'ending' | 'price_asc' | 'price_desc'>('ending');
  const [auctionSearch, setAuctionSearch] = useState<string>('');
  const [auctionBidInputs, setAuctionBidInputs] = useState<Record<string, string>>({});
  const [auctionCreateMode, setAuctionCreateMode] = useState<'equipment' | 'material'>('equipment');
  const [auctionSelectedItemId, setAuctionSelectedItemId] = useState<string>('');
  const [auctionSelectedMat, setAuctionSelectedMat] = useState<string>('');
  const [auctionMatQty, setAuctionMatQty] = useState<number>(1);
  const [auctionStartPrice, setAuctionStartPrice] = useState<string>('1200');
  const [auctionBuyoutPrice, setAuctionBuyoutPrice] = useState<string>('2800');
  const [auctionDurationMin, setAuctionDurationMin] = useState<number>(30);

  // Improved P2P Trade filters & custom price state
  const [tradeSearch, setTradeSearch] = useState<string>('');
  const [tradeSlotFilter, setTradeSlotFilter] = useState<'all' | EquipmentSlot>('all');
  const [tradeSort, setTradeSort] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [tradeCustomGold, setTradeCustomGold] = useState<Record<string, string>>({});
  const [tradeCustomShards, setTradeCustomShards] = useState<Record<string, string>>({});

  useEffect(() => {
    if (activeModal !== 'market') return;
    setAuctionNowMs(Date.now());
    const id = window.setInterval(() => setAuctionNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeModal]);

  const [newShopName, setNewShopName] = useState('星辰のアトリエ');
  const [newShopSpecialty, setNewShopSpecialty] =
    useState<PlayerOwnedShop['specialty']>('weapon');

  // Save-Time Reset Confirmation Dialog state ("セーブする際にリセットしますかと聞く")
  const [pendingSaveSlot, setPendingSaveSlot] = useState<number | null>(null);
  const [confirmFullDbWipe, setConfirmFullDbWipe] = useState(false);

  // Fishing tension bar state (manual only)
  const [isCasting, setIsCasting] = useState(false);
  const [tensionPos, setTensionPos] = useState(50);

  // Direct Recipe Craft selection
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(RECIPES[0].id);

  // Online Multiplayer Lobby UI state
  const [customRoomInput, setCustomRoomInput] = useState('');
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);

  // Colosseum interactive battle state
  const [coloWave, setColoWave] = useState<number>(1);
  const [coloInBattle, setColoInBattle] = useState(false);
  const [coloEnemyHp, setColoEnemyHp] = useState(3200);
  const [coloEnemyMaxHp, setColoEnemyMaxHp] = useState(3200);
  const [coloPlayerHp, setColoPlayerHp] = useState(600);
  const [coloLog, setColoLog] = useState<string>('波状戦の挑戦段階を選択して開始してください。');

  // Arena 1v1 Duel interactive state
  const [arenaTargetId, setArenaTargetId] = useState<string>(ARENA_DUELISTS[0].id);
  const [arenaInDuel, setArenaInDuel] = useState(false);
  const [arenaEnemyHp, setArenaEnemyHp] = useState(3600);
  const [arenaEnemyMaxHp, setArenaEnemyMaxHp] = useState(3600);
  const [arenaPlayerHp, setArenaPlayerHp] = useState(600);
  const [arenaGuard, setArenaGuard] = useState(false);
  const [arenaLog, setArenaLog] = useState<string>('対戦相手を選択して1対1決闘を開始してください。');

  // Village / NPC / Buyback / Dungeon sub-tab
  const [villageTab, setVillageTab] = useState<'talk' | 'buyback' | 'teleport'>('talk');

  useEffect(() => {
    if (activeModal === 'village' && selectedNpc) {
      if (selectedNpc.type === 'buyback') setVillageTab('buyback');
      else if (selectedNpc.type === 'dungeon') setVillageTab('teleport');
      else setVillageTab('talk');
    }
    if (activeModal !== 'journal' && activeModal !== 'bestiary') {
      setSelectedBestiaryMonster(null);
    }
  }, [activeModal, selectedNpc]);

  useEffect(() => {
    if (!isCasting || activeModal !== 'fishing') return;
    let dir = 1;
    let pos = 15;
    const timer = setInterval(() => {
      pos += dir * 6.5;
      if (pos >= 95) {
        pos = 95;
        dir = -1;
      } else if (pos <= 5) {
        pos = 5;
        dir = 1;
      }
      setTensionPos(Math.round(pos));
    }, 35);
    return () => clearInterval(timer);
  }, [isCasting, activeModal]);

  if (!activeModal) return null;

  const auraInfo = getWeaponAuraInfo(player.weaponLv);
  const enhanceCost = getEnhanceCost(player.weaponLv);
  const guildRankInfo = getGuildRankInfo(player.guildMedals || 0);
  const journalCompletion = computeJournalCompletion(
    journal,
    unlockedAchievementIds.size,
    ACHIEVEMENTS.length
  );

  const eventCategoryLabel: Record<JournalEventCategory, { label: string; colorClass: string }> = {
    monster: { label: '遭遇', colorClass: 'text-amber-300' },
    combat: { label: '戦績', colorClass: 'text-red-300' },
    item: { label: '収集', colorClass: 'text-emerald-300' },
    forge: { label: '精錬', colorClass: 'text-purple-300' },
    achievement: { label: '偉業', colorClass: 'text-yellow-300' },
    guild: { label: '記録', colorClass: 'text-sky-300' },
  };

  const itemCategoryLabel: Record<ItemCategory, string> = {
    material: '採取素材',
    craft: '料理・錬金',
    fish: '星見の釣果',
    treasure: '魔石・秘宝',
  };

  const filteredJournalItems =
    journalItemFilter === 'all'
      ? ITEM_CATALOG
      : ITEM_CATALOG.filter((item) => item.category === journalItemFilter);

  const getQuestProgress = (q: GuildQuestDefinition): number => {
    if (q.category === '討伐') return stats.kills;
    if (q.category === '採取') return stats.gathers;
    if (q.category === '精錬') return player.weaponLv;
    if (q.category === '釣り') return stats.fishCaught || 0;
    if (q.category === '特務') return stats.bossesSlain;
    return 0;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-1.5 sm:p-4 bg-slate-950/75 pointer-events-auto overscroll-contain touch-pan-y modal-dialog-shell"
      onClick={onCloseModal}
    >
      <div
        className="flex flex-col items-center justify-center max-w-full max-h-full gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        {onBackToMenu && (
          <div className="w-full flex items-center justify-between gap-2 px-0.5 shrink-0">
            <button
              type="button"
              onClick={onBackToMenu}
              data-testid="modal-back-to-menu-btn"
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-amber-400/55 bg-slate-900/95 hover:bg-slate-800 text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>1つ前に戻る（MENU）</span>
            </button>
            <button
              type="button"
              onClick={onCloseModal}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900/95 hover:bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer transition"
            >
              すべて閉じる
            </button>
          </div>
        )}
      {/* 【鍛冶炉専用】装備クラフト・エンチャント・分解交換・精錬（ガチャは別画面に分離） */}
      {activeModal === 'blacksmith' && (() => {
        const eqBonuses = computeEquipmentBonuses(player);
        const bagItems = player.equipmentBag || [];
        const shards = player.equipShards || 0;

        return (
          <div
            role="dialog"
            aria-label="古代の鍛冶炉・装備クラフト＆エンチャント・分解交換・精錬"
            data-testid="blacksmith-modal"
            className="bg-slate-950/95 border border-amber-500/60 rounded-xl p-4 sm:p-5 w-[660px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-2.5 shrink-0">
              <div>
                <h3 className="font-bold text-base text-amber-400">
                  古代の鍛冶炉・装備クラフト ＆ エンチャント・分解交換・精錬 (+{MAX_GEAR_ENHANCE_LV})
                </h3>
                <p className="text-[11px] text-slate-400 font-mono-num">
                  所持金: <span className="text-amber-300 font-bold">{player.gold.toLocaleString()} G</span> · 精錬魔石: <span className="text-purple-300 font-bold">{player.stones}</span> · 星辰の装備結晶: <span className="text-cyan-300 font-bold">{shards} 個</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="鍛冶炉ウィンドウを閉じる"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            {/* Always-Visible Compact Equipped 6-Slot Banner */}
            <div className="bg-slate-900/95 border border-slate-800 p-2.5 rounded-xl mb-2.5 shrink-0">
              <div className="flex flex-wrap justify-between items-center text-[11px] border-b border-slate-800 pb-1.5 mb-2 gap-1">
                <span className="font-bold text-amber-300">
                  ◆ 現在装着中の6部位（武器・頭・胸・レギンス・靴・装飾品）
                </span>
                <span className="font-mono-num text-emerald-300 font-bold">
                  総合補正: ATK+{eqBonuses.atkBonus} / 会心+{eqBonuses.critBonus}% / HP+{eqBonuses.maxHpBonus} / MP+{eqBonuses.maxMpBonus}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                {ALL_EQUIPMENT_SLOTS.map((slot) => {
                  const eqItem = getEquippedItemForSlot(player, slot);
                  const rInfo = getEquipmentRarityInfo(eqItem?.rarity);
                  const enhLv = getGearEnhanceLv(player, slot);
                  const itemName = slot === 'weapon' ? player.weaponName : eqItem?.baseName || 'なし';
                  const enchants = slot === 'weapon' ? player.weaponEnchants || [] : eqItem?.enchants || [];
                  return (
                    <div key={slot} className="bg-slate-950/90 border border-slate-800 p-1.5 rounded-lg">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {getEquipmentSlotIcon(slot)} {getEquipmentSlotLabel(slot)}
                        </span>
                        <span className={`px-1 py-0.2 rounded border text-[9px] font-extrabold ${rInfo.badgeClass}`}>
                          {rInfo.id}
                        </span>
                      </div>
                      <div className="font-bold text-white text-[10px] truncate">
                        {itemName} <span className="text-amber-400">+{enhLv}</span>
                      </div>
                      <div className="text-[9px] text-sky-300 font-mono-num mt-0.5 truncate">
                        {slot === 'weapon'
                          ? `ATK+${Math.round(rInfo.atkBonus * 1.25) + enhLv * 25} · 会心+${rInfo.critBonus}%`
                          : slot === 'accessory'
                          ? `会心+${(eqItem?.critBonus || 0) + Math.floor(enhLv * 0.5)}% · MP+${(eqItem?.maxMpBonus || 0) + enhLv * 12}`
                          : `HP+${(eqItem?.maxHpBonus || 0) + enhLv * 22} · ATK+${(eqItem?.atkBonus || 0) + enhLv * 4}`}
                      </div>
                      {enchants.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap gap-0.5">
                          {enchants.map((enc, idx) => (
                            <span key={idx} className="text-[8px] px-1 rounded bg-purple-950/80 border border-purple-500/40 text-purple-200 font-semibold">
                              ✦{enc.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 Sub-Tabs ONLY: Gear Craft | Enchant | Dismantle & Exchange | Refine */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5 shrink-0">
              <button
                type="button"
                data-testid="blacksmith-tab-craft"
                onClick={() => setBlacksmithTab('craft_gear')}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  blacksmithTab === 'craft_gear'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                ⚒️ 装備クラフト
              </button>
              <button
                type="button"
                data-testid="blacksmith-tab-enchant"
                onClick={() => setBlacksmithTab('enchant')}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  blacksmithTab === 'enchant'
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                ✦ エンチャント
              </button>
              <button
                type="button"
                data-testid="blacksmith-tab-exchange"
                onClick={() => setBlacksmithTab('exchange')}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  blacksmithTab === 'exchange'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                💎 分解・交換 ({shards})
              </button>
              <button
                type="button"
                data-testid="blacksmith-tab-refine"
                onClick={() => setBlacksmithTab('refine')}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  blacksmithTab === 'refine'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                🔨 精錬 (+{player.weaponLv})
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">

              {/* Sub-Tab 2: Equipment Enchantment System */}
              {blacksmithTab === 'enchant' && (
                <div className="space-y-2.5">
                  <div className="bg-slate-900 border border-purple-500/40 p-3 rounded-xl">
                    <div className="text-xs font-bold text-purple-300 mb-1">
                      ✦ 古代ルーン・エンチャント刻印（各部位に2つのランダム特性を付与）
                    </div>
                    <p className="text-[11px] text-slate-300">
                      1回につき <strong className="text-amber-300">1,200 G + 魔石2個 + 星辰の装備結晶2個</strong> を消費し、選択した部位に2種類のエンチャント特性を刻印します。高レアリティ装備ほど強化効果が際立ちます！
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {ALL_EQUIPMENT_SLOTS.map((slot) => {
                      const eq = getEquippedItemForSlot(player, slot);
                      const lv = getGearEnhanceLv(player, slot);
                      return {
                        slot,
                        title: `${getEquipmentSlotIcon(slot)} ${getEquipmentSlotLabel(slot)}エンチャント`,
                        itemName: `${slot === 'weapon' ? player.weaponName : eq?.baseName || 'なし'} +${lv}`,
                        enchants: slot === 'weapon' ? player.weaponEnchants || [] : eq?.enchants || [],
                      };
                    }).map((target) => (
                      <div
                        key={target.slot}
                        className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-amber-300">{target.title}</div>
                          <div className="text-[11px] text-white font-semibold mt-0.5 truncate">
                            {target.itemName}
                          </div>
                          <div className="mt-2 space-y-1">
                            {target.enchants.length === 0 ? (
                              <div className="text-[10px] text-slate-500 py-2">
                                現在エンチャントなし
                              </div>
                            ) : (
                              target.enchants.map((enc, idx) => (
                                <div
                                  key={idx}
                                  className="bg-purple-950/70 border border-purple-500/40 px-2 py-1 rounded text-[10px] text-purple-200"
                                >
                                  <div className="font-bold">✦ {enc.name}</div>
                                  <div className="text-[9px] text-emerald-300 font-mono-num">
                                    {enc.atkBonus > 0 ? `ATK+${enc.atkBonus} ` : ''}
                                    {enc.critBonus > 0 ? `会心+${enc.critBonus}% ` : ''}
                                    {enc.maxHpBonus > 0 ? `HP+${enc.maxHpBonus} ` : ''}
                                    {enc.maxMpBonus > 0 ? `MP+${enc.maxMpBonus}` : ''}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onEnchantSlot(target.slot)}
                          className="w-full py-2 px-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer"
                        >
                          ✦ エンチャント抽選
                          <div className="text-[9px] font-normal text-purple-200">
                            1,200G / 魔石2
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Available Enchant Pool Catalog */}
                  <div className="bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl">
                    <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                      出現エンチャント一覧（全{ENCHANT_POOL.length}種）
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
                      {ENCHANT_POOL.map((enc) => (
                        <div
                          key={enc.id}
                          className="bg-slate-950 px-2 py-1 rounded border border-slate-800 text-slate-300"
                        >
                          <div className="font-bold text-purple-300">{enc.name}</div>
                          <div className="text-[9px] text-emerald-400 font-mono-num">
                            {enc.atkBonus ? `ATK+${enc.atkBonus} ` : ''}
                            {enc.critBonus ? `会心+${enc.critBonus}% ` : ''}
                            {enc.maxHpBonus ? `HP+${enc.maxHpBonus} ` : ''}
                            {enc.maxMpBonus ? `MP+${enc.maxMpBonus}` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Tab 3: Equipment Dismantle & Shard Exchange Shop */}
              {blacksmithTab === 'exchange' && (
                <div className="space-y-3">
                  <div className="bg-slate-900 border border-cyan-500/40 p-3 rounded-xl">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                      <div>
                        <div className="text-xs font-bold text-cyan-300">
                          💎 星辰の装備交換所（分解で得た結晶を高レアリティ確定装備と交換）
                        </div>
                        <div className="text-[11px] text-slate-400">
                          不要な装備を分解して集めた「星辰の装備結晶」で、S〜レジェンド確定の希望部位と交換できます。
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-400/50 text-cyan-200 font-bold text-xs font-mono-num">
                        保有結晶: {shards} 個
                      </span>
                    </div>

                    {/* Choose target slot for exchange */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      <span className="text-[11px] text-slate-300 font-semibold mr-1">
                        交換する部位:
                      </span>
                      {ALL_EQUIPMENT_SLOTS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setExchangeSlot(s)}
                          className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                            exchangeSlot === s
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {getEquipmentSlotIcon(s)} {getEquipmentSlotLabel(s)}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SHARD_EXCHANGE_OFFERS.map((offer) => {
                        const rInfo = getEquipmentRarityInfo(offer.rarity);
                        const canAfford = shards >= offer.shardCost;
                        return (
                          <div
                            key={offer.id}
                            className="bg-slate-950/90 border border-slate-800 p-2.5 rounded-lg flex justify-between items-center gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}
                                >
                                  {rInfo.label}
                                </span>
                                <span className="text-xs font-bold text-white truncate">
                                  {offer.desc}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono-num mt-0.5">
                                必要: 星辰の装備結晶 {offer.shardCost}個
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onExchangeShard(offer, exchangeSlot)}
                              className="px-2.5 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-[11px] cursor-pointer shrink-0"
                            >
                              交換する
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {blacksmithTab === 'refine' && (() => {
                const slotEnhanceLv = getGearEnhanceLv(player, refineSlot);
                const slotCost = getEnhanceCost(slotEnhanceLv);
                const eqItem = getEquippedItemForSlot(player, refineSlot);
                const slotRarity: EquipmentRarityId =
                  refineSlot === 'weapon'
                    ? (player.weaponRarity || 'E')
                    : (eqItem?.rarity || 'E');
                const slotRarityInfo = getEquipmentRarityInfo(slotRarity);
                const slotTitle =
                  refineSlot === 'weapon'
                    ? player.weaponName
                    : (eqItem?.baseName || `${getEquipmentSlotLabel(refineSlot)}装備`);
                const evoReq = getGearEvolutionRequirement(slotRarity, refineSlot);
                const heldRelic = evoReq ? (materials[evoReq.requiredRelicName] || 0) : 0;
                const meetsEnh = evoReq ? slotEnhanceLv >= evoReq.requiredEnhanceLv : false;
                const meetsGold = evoReq ? player.gold >= evoReq.requiredGold : false;
                const meetsRelic = evoReq ? heldRelic >= evoReq.requiredRelicCount : false;
                const canEvolve = Boolean(evoReq && meetsEnh && meetsGold && meetsRelic);

                const slotBonusText =
                  refineSlot === 'weapon'
                    ? `武器強化補正: +${slotEnhanceLv * 25} ATK · オーラ: ${auraInfo.name}`
                    : refineSlot === 'head'
                    ? `頭防具強化補正: +${slotEnhanceLv * 20} MaxHP / +${slotEnhanceLv * 8} MaxMP / +${slotEnhanceLv * 4} ATK`
                    : refineSlot === 'chest'
                    ? `胸防具強化補正: +${slotEnhanceLv * 32} MaxHP / +${slotEnhanceLv * 6} ATK`
                    : refineSlot === 'legs'
                    ? `レギンス強化補正: +${slotEnhanceLv * 24} MaxHP / +${slotEnhanceLv * 5} ATK`
                    : refineSlot === 'boots'
                    ? `靴強化補正: +${slotEnhanceLv * 18} MaxHP / +${slotEnhanceLv * 4} ATK / +${Math.floor(slotEnhanceLv * 0.25)}% 会心`
                    : `装飾強化補正: +${slotEnhanceLv * 12} ATK / +${slotEnhanceLv * 12} MaxMP / +${Math.floor(slotEnhanceLv * 0.5)}% 会心`;

                return (
                  <div className="space-y-3">
                    {/* Slot Selector: 6 Equipment Slots */}
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                      {ALL_EQUIPMENT_SLOTS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          data-testid={`refine-slot-${s}`}
                          onClick={() => setRefineSlot(s)}
                          className={`py-1.5 px-1.5 rounded text-[11px] font-bold cursor-pointer transition whitespace-nowrap ${
                            refineSlot === s
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {getEquipmentSlotIcon(s)} {getEquipmentSlotLabel(s)}
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-center">
                      <div className="text-[11px] text-slate-400">
                        選択中の装備部位（最大+{MAX_GEAR_ENHANCE_LV}段階・+{EVOLUTION_REQUIRED_ENHANCE_LV}到達で進化解放）
                      </div>
                      <div className="text-base sm:text-lg font-bold text-white my-1 tabular-nums flex items-center justify-center gap-2">
                        <span className={`px-2 py-0.5 rounded border text-xs font-extrabold ${slotRarityInfo.badgeClass}`}>
                          {slotRarityInfo.label}
                        </span>
                        <span>
                          {slotTitle}{' '}
                          <span className="text-amber-400">+{slotEnhanceLv}/{MAX_GEAR_ENHANCE_LV}</span>
                        </span>
                      </div>
                      <div className="text-xs text-emerald-400 tabular-nums">
                        {slotBonusText}
                      </div>
                    </div>

                    {/* +100 Direct Enhancement Block */}
                    <div className="bg-slate-900 border border-amber-500/40 p-3 rounded-xl space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-amber-300">
                          🔨 装備強化 (+{slotEnhanceLv} → +{Math.min(MAX_GEAR_ENHANCE_LV, slotEnhanceLv + 1)})
                        </span>
                        <span className="text-[11px] text-slate-300 tabular-nums">
                          {slotCost.gold.toLocaleString()} G · 魔石 {slotCost.stones}個 · 成功率 {slotCost.successRate}%
                        </span>
                      </div>

                      {slotEnhanceLv >= MAX_GEAR_ENHANCE_LV ? (
                        <div className="w-full bg-slate-800 text-amber-300 py-2 px-4 rounded-lg font-bold text-xs text-center">
                          最高強化段階 (+{MAX_GEAR_ENHANCE_LV}) 到達済 — ランク進化可能！
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <button
                            type="button"
                            data-testid="gear-enhance-normal-btn"
                            onClick={() => {
                              if (refineSlot === 'weapon') onEnhanceWeapon(false);
                              else onEnhanceGearSlot(refineSlot, false);
                            }}
                            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 px-4 rounded-lg font-extrabold text-xs cursor-pointer transition"
                          >
                            🔨 装備を強化する (+{slotEnhanceLv} → +{slotEnhanceLv + 1})
                          </button>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(() => {
                              const next10 = Math.min(
                                MAX_GEAR_ENHANCE_LV,
                                Math.max(slotEnhanceLv + 1, Math.ceil((slotEnhanceLv + 1) / 10) * 10)
                              );
                              const next25 = Math.min(
                                MAX_GEAR_ENHANCE_LV,
                                Math.max(next10, slotEnhanceLv + 25)
                              );
                              return (
                                <>
                                  <button
                                    type="button"
                                    data-testid="gear-enhance-batch-5-btn"
                                    onClick={() => onBatchEnhanceGear(refineSlot, next10)}
                                    className="bg-amber-950/80 hover:bg-amber-900/90 border border-amber-500/60 text-amber-200 py-2 px-2 rounded-lg font-bold text-[11px] cursor-pointer transition tabular-nums"
                                  >
                                    ⚡ +{next10}まで
                                  </button>
                                  <button
                                    type="button"
                                    data-testid="gear-enhance-batch-10-btn"
                                    disabled={next25 <= slotEnhanceLv}
                                    onClick={() => onBatchEnhanceGear(refineSlot, next25)}
                                    className="bg-orange-950/80 hover:bg-orange-900/90 disabled:opacity-40 border border-orange-500/60 text-orange-200 py-2 px-2 rounded-lg font-bold text-[11px] cursor-pointer transition tabular-nums"
                                  >
                                    🔥 +{next25}まで
                                  </button>
                                  <button
                                    type="button"
                                    data-testid="gear-enhance-batch-max-btn"
                                    disabled={slotEnhanceLv >= MAX_GEAR_ENHANCE_LV}
                                    onClick={() => onBatchEnhanceGear(refineSlot, MAX_GEAR_ENHANCE_LV)}
                                    className="bg-fuchsia-950/80 hover:bg-fuchsia-900/90 disabled:opacity-40 border border-fuchsia-500/60 text-fuchsia-200 py-2 px-2 rounded-lg font-bold text-[11px] cursor-pointer transition tabular-nums"
                                  >
                                    ✨ +{MAX_GEAR_ENHANCE_LV} MAX
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* E -> Legend Stepwise Evolution Block (Requires +100) */}
                    <div
                      data-testid="gear-evolution-panel"
                      className="bg-slate-900 border border-fuchsia-500/50 p-3 rounded-xl space-y-2"
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-fuchsia-300">
                          🔥 装備ランク進化（強化+{EVOLUTION_REQUIRED_ENHANCE_LV}到達で開放）
                        </span>
                        {evoReq && (
                          <span className="font-bold text-amber-300">
                            ≪{evoReq.currentRarity}≫ → ≪{evoReq.nextRarity}≫
                          </span>
                        )}
                      </div>
                      {!evoReq ? (
                        <div className="p-2.5 rounded-lg bg-slate-950 border border-amber-400/50 text-center text-xs font-bold text-amber-300">
                          👑 最高レアリティ≪レジェンド≫に進化完了しています！
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] tabular-nums">
                            <div className={`p-2 rounded border ${meetsEnh ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' : 'bg-slate-950 border-rose-500/50 text-rose-300'}`}>
                              {meetsEnh ? '✓' : '✗'} 必須強化: +{slotEnhanceLv} / +{evoReq.requiredEnhanceLv}
                            </div>
                            <div className={`p-2 rounded border ${meetsGold ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' : 'bg-slate-950 border-rose-500/50 text-rose-300'}`}>
                              {meetsGold ? '✓' : '✗'} 費用: {evoReq.requiredGold.toLocaleString()} G
                            </div>
                            <div className={`p-2 rounded border ${meetsRelic ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' : 'bg-slate-950 border-rose-500/50 text-rose-300'}`}>
                              {meetsRelic ? '✓' : '✗'} {evoReq.requiredRelicName} ({heldRelic}/{evoReq.requiredRelicCount})
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid="gear-evolve-btn"
                            disabled={!canEvolve}
                            onClick={() => onEvolveGearSlot(refineSlot)}
                            className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-extrabold text-xs cursor-pointer transition"
                          >
                            {canEvolve
                              ? `🔥 ≪${evoReq.currentRarity} → ${evoReq.nextRarity}≫ に進化させる！`
                              : `進化条件（強化+${evoReq.requiredEnhanceLv}・${evoReq.requiredGold.toLocaleString()}G・${evoReq.requiredRelicName}×${evoReq.requiredRelicCount}）が必要です`}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Direct Material Equipment Crafting (Authentic Multi-Material Recipes) */}
              {blacksmithTab === 'craft_gear' && (() => {
                const activeTier =
                  FORGE_CRAFT_TIERS.find((t) => t.id === selectedForgeTier) ||
                  FORGE_CRAFT_TIERS[0];
                const canAffordTier = (tier: typeof activeTier) =>
                  player.gold >= tier.goldCost &&
                  tier.requiredMaterials.every((req) => (materials[req.name] || 0) >= req.count);
                const canCraftGear = canAffordTier(activeTier);
                return (
                  <div data-testid="forge-direct-craft-panel" className="space-y-3">
                    <div className="bg-slate-900 border border-emerald-500/50 p-3.5 rounded-xl space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-1">
                        <span className="text-xs font-extrabold text-emerald-300">
                          ⚒️ 本格素材鍛造クラフト（討伐遺品＋採取素材から武具を鍛造）
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono-num">
                          所持金: {player.gold.toLocaleString()} G · バッグ{(player.equipmentBag || []).length}/24
                        </span>
                      </div>

                      <div className="text-[10px] text-amber-200/90 bg-amber-950/35 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
                        💡 装備ドロップ率が調整され、モンスター・ボスから落ちる<strong>クラフト遺品</strong>の入手率が上昇しました。蜂系・動物系・迷宮・ボスの希少素材を集めて高ランク武具を鍛造しましょう！
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                        {ALL_EQUIPMENT_SLOTS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setCraftSlot(s)}
                            className={`py-2 px-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition whitespace-nowrap ${
                              craftSlot === s
                                ? 'bg-amber-500 text-slate-950 border-amber-400'
                                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            {getEquipmentSlotIcon(s)} {getEquipmentSlotLabel(s)}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2">
                        {FORGE_CRAFT_TIERS.map((tier) => {
                          const affordable = canAffordTier(tier);
                          const isSelected = selectedForgeTier === tier.id;
                          return (
                            <div
                              key={tier.id}
                              onClick={() => setSelectedForgeTier(tier.id)}
                              className={`p-3 rounded-lg border cursor-pointer transition ${
                                isSelected
                                  ? 'bg-emerald-950/45 border-emerald-400'
                                  : 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex justify-between items-center gap-2">
                                <span className="text-xs font-extrabold text-white">
                                  {tier.label}
                                </span>
                                <span
                                  className={`text-[11px] font-mono-num font-bold ${
                                    player.gold >= tier.goldCost ? 'text-amber-300' : 'text-rose-400'
                                  }`}
                                >
                                  費用: {tier.goldCost.toLocaleString()} G
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">{tier.desc}</div>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {tier.requiredMaterials.map((req) => {
                                  const owned = materials[req.name] || 0;
                                  const enough = owned >= req.count;
                                  const meta = AUTHENTIC_MATERIAL_BY_NAME[req.name];
                                  return (
                                    <span
                                      key={req.name}
                                      title={meta ? `入手先: ${meta.sourceHint}` : req.name}
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono-num ${
                                        enough
                                          ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                                          : 'bg-rose-950/50 border-rose-500/40 text-rose-300'
                                      }`}
                                    >
                                      <span>{meta?.icon || '🪨'} {req.name}</span>
                                      <strong className="font-bold">
                                        {owned}/{req.count}
                                      </strong>
                                    </span>
                                  );
                                })}
                              </div>
                              <div className="flex justify-between items-center mt-1.5 gap-2">
                                <span className="text-[10px] text-sky-300/90">
                                  補正: ATK+{tier.bonusAtk} / HP+{tier.bonusHp} · 排出: {tier.rarityPool[0]}〜{tier.rarityPool[tier.rarityPool.length - 1]}
                                </span>
                                <span
                                  className={`text-[10px] font-bold shrink-0 ${
                                    affordable ? 'text-emerald-300' : 'text-rose-400'
                                  }`}
                                >
                                  {affordable ? '✓ 鍛造可能' : '素材/G不足'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        data-testid="forge-direct-craft-btn"
                        disabled={!canCraftGear}
                        onClick={() => onCraftGearByTier(craftSlot, activeTier.id)}
                        className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs cursor-pointer transition"
                      >
                        {canCraftGear
                          ? `⚒️ ${getEquipmentSlotLabel(craftSlot)}を【${activeTier.label}】でクラフトする！`
                          : `【${activeTier.label}】の必要素材またはゴールドが不足しています`}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        );
      })()}

      {/* 【生活調理・錬金】直接クラフト式・料理＆錬金工房 */}
      {activeModal === 'life' && (() => {
        const alchemy = getAlchemyProgress(player);
        const activeRecipe = RECIPES.find((r) => r.id === selectedRecipeId) || RECIPES[0];
        const canCookActive = getMaxCraftableCount(player, materials, activeRecipe) > 0;
        const unlockedByLv = alchemy.level >= (activeRecipe.unlockAlchemyLv || 1);
        return (
          <div
            role="dialog"
            aria-label="錬金・料理工房"
            className="bg-slate-950/95 border border-emerald-500/60 rounded-xl p-5 sm:p-6 w-[520px] max-w-[95vw] shadow-2xl max-h-[85vh] flex flex-col"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-emerald-400">
                  🍳 料理・錬金クラフト工房（熟練度連動レシピ）
                </h3>
                <div className="text-[11px] text-slate-400 font-mono-num">
                  Alchemy Lv.{alchemy.level} ({alchemy.exp}/{alchemy.nextExp} EXP)
                </div>
              </div>
              <button
                type="button"
                aria-label="錬金工房ウィンドウを閉じる"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
              <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-300"
                  style={{ width: `${alchemy.progressPercent}%` }}
                />
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-1.5">
                  保有採取素材（採取やクラフトで錬金術熟練度UP）
                </div>
                <div className="grid grid-cols-2 gap-1.5 tabular-nums">
                  {Object.entries(materials)
                    .slice(0, 6)
                    .map(([matName, count]) => (
                      <div
                        key={matName}
                        className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded flex justify-between text-xs"
                      >
                        <span className="text-slate-200 truncate">{matName}</span>
                        <span className="font-bold text-emerald-400 shrink-0">{count}個</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Direct Recipe Crafting Card */}
              <div
                data-testid="life-direct-craft-panel"
                className="bg-slate-900 border border-emerald-500/40 p-3.5 rounded-xl space-y-2.5"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-emerald-300">
                    ⚗️ 選択レシピをクラフト
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    素材: {activeRecipe.requiredMaterial} ×{activeRecipe.requiredCount} (所持:{materials[activeRecipe.requiredMaterial] || 0})
                  </span>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs space-y-1.5">
                  <div className="flex justify-between items-center">
                    <strong className="text-amber-300">{activeRecipe.name}</strong>
                    {!unlockedByLv && (
                      <span className="text-rose-400 text-[11px] font-bold">
                        要Alchemy Lv.{activeRecipe.unlockAlchemyLv}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300">{activeRecipe.effectText}</div>
                  {activeRecipe.extraMaterials && activeRecipe.extraMaterials.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {[
                        { name: activeRecipe.requiredMaterial, count: activeRecipe.requiredCount },
                        ...activeRecipe.extraMaterials,
                      ].map((req) => {
                        const owned = materials[req.name] || 0;
                        return (
                          <span
                            key={req.name}
                            className={`text-[10px] px-1.5 py-0.5 rounded border font-mono-num ${
                              owned >= req.count
                                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                                : 'bg-rose-950/50 border-rose-500/40 text-rose-300'
                            }`}
                          >
                            {req.name} {owned}/{req.count}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {(() => {
                  const maxCraftable = getMaxCraftableCount(player, materials, activeRecipe);
                  const matGuide = getMaterialSourceGuide(activeRecipe.requiredMaterial);
                  return (
                    <>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          data-testid="life-direct-craft-btn"
                          disabled={!canCookActive}
                          onClick={() => onCraftRecipe(activeRecipe, false)}
                          className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 py-2.5 px-2 rounded-lg font-extrabold text-xs cursor-pointer transition"
                        >
                          🍳 ×1 作成
                        </button>
                        <button
                          type="button"
                          data-testid="life-batch-craft-5-btn"
                          disabled={maxCraftable < 5}
                          onClick={() => onCraftRecipeBatch(activeRecipe, 5)}
                          className="bg-teal-600 hover:bg-teal-500 disabled:bg-slate-800 disabled:text-slate-500 text-white py-2.5 px-2 rounded-lg font-extrabold text-xs cursor-pointer transition tabular-nums"
                        >
                          ⚡ ×5 まとめ作成
                        </button>
                        <button
                          type="button"
                          data-testid="life-batch-craft-max-btn"
                          disabled={maxCraftable < 1}
                          onClick={() => onCraftRecipeBatch(activeRecipe, maxCraftable)}
                          className="bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 py-2.5 px-2 rounded-lg font-extrabold text-xs cursor-pointer transition tabular-nums"
                        >
                          🔥 MAX ({maxCraftable})
                        </button>
                      </div>

                      {matGuide && (
                        <div className="bg-slate-950/90 border border-sky-500/35 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sky-300">
                              🧭 素材入手ガイド: {activeRecipe.requiredMaterial}
                            </div>
                            <div className="text-slate-300 mt-0.5">
                              {matGuide.locationName} — {matGuide.sourceLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onWarpToWorldPos(
                                matGuide.warpPos.x,
                                matGuide.warpPos.z,
                                matGuide.locationName
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] cursor-pointer shrink-0"
                          >
                            🚀 採取地へワープ
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400">
                  レシピ一覧（クリックで選択 / 右ボタンで即クラフト）
                </div>
                {RECIPES.map((recipe) => {
                  const owned = materials[recipe.requiredMaterial] || 0;
                  const isSelected = selectedRecipeId === recipe.id;
                  const unlocked = alchemy.level >= (recipe.unlockAlchemyLv || 1);
                  const canCraftRow = unlocked && owned >= recipe.requiredCount;
                  return (
                    <div
                      key={recipe.id}
                      onClick={() => setSelectedRecipeId(recipe.id)}
                      className={`p-3 rounded-lg border flex justify-between items-center gap-3 cursor-pointer transition ${
                        isSelected
                          ? 'bg-emerald-950/40 border-emerald-400'
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-amber-300 text-xs">
                          {unlocked ? '🔓' : '🔒'} {recipe.name}{' '}
                          <span className="text-[10px] text-slate-400 font-normal">
                            (要Alchemy Lv.{recipe.unlockAlchemyLv || 1})
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                          {recipe.requiredMaterial} ×{recipe.requiredCount} (保有:{owned}) · {recipe.effectText}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canCraftRow}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecipeId(recipe.id);
                          onCraftRecipe(recipe, false);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-3 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {!unlocked
                          ? `Lv.${recipe.unlockAlchemyLv}開放`
                          : owned < recipe.requiredCount
                          ? '素材不足'
                          : '🍳 クラフト'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【Y】名誉称号・実績アチーブメント (機能13) */}
      {activeModal === 'titles' && (
        <div
          role="dialog"
          aria-label="名誉称号・アチーブメント"
          className="bg-slate-950/95 border border-purple-500/60 rounded-xl p-5 sm:p-6 w-[460px] max-w-[94vw] shadow-2xl max-h-[85vh] flex flex-col"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
            <h3 className="font-bold text-base text-purple-300">
              名誉称号 &amp; 偉業アチーブメント
            </h3>
            <button
              type="button"
              aria-label="称号ウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          {/* Segmented Tab Controls */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-3 shrink-0">
            <button
              type="button"
              onClick={() => setTitlesTab('titles')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                titlesTab === 'titles'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              名誉称号 ({TITLES.filter((t) => isTitleUnlocked(player, t.name)).length}/{TITLES.length})
            </button>
            <button
              type="button"
              onClick={() => setTitlesTab('achievements')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                titlesTab === 'achievements'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              偉業アチーブメント ({unlockedAchievementIds.size}/{ACHIEVEMENTS.length})
            </button>
          </div>

          <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
            {titlesTab === 'titles' ? (
              TITLES.map((t) => {
                const isEquipped = player.activeTitle === t.name;
                const unlocked = isTitleUnlocked(player, t.name);
                const isWeeklyExclusive = t.exclusiveCategory === 'boss_rush_weekly';
                const weeklyTier = isWeeklyExclusive
                  ? INFINITE_WEEKLY_REWARD_TIERS.find((tier) => tier.exclusiveTitle === t.name)
                  : undefined;
                return (
                  <div
                    key={t.name}
                    className={`p-3 rounded-lg border flex justify-between items-center gap-3 transition ${
                      isWeeklyExclusive && unlocked
                        ? 'bg-gradient-to-r from-indigo-950/75 via-slate-900 to-amber-950/55 border-amber-400/70'
                        : !unlocked
                        ? 'bg-slate-950/80 border-slate-800/80 opacity-80'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    {weeklyTier && (
                      <div className={`shrink-0 ${unlocked ? '' : 'opacity-45 grayscale'}`}>
                        <ExclusiveTitleEmblemIcon tierRank={weeklyTier.maxRank} size="sm" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-amber-300 text-xs">
                          ≪{t.name}≫
                        </span>
                        {isWeeklyExclusive && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-400/60 text-indigo-200 text-[9px] font-bold">
                            🏆 週次ランキング専用
                          </span>
                        )}
                        {!unlocked && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-bold">
                            🔒 未解放
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{t.desc}</div>
                      <div className="text-xs text-emerald-400 mt-0.5 tabular-nums">
                        装着効果: {t.bonusText}
                      </div>
                      {!unlocked && t.unlockHint && (
                        <div className="text-[10px] text-amber-300/90 mt-0.5">
                          解放条件: {t.unlockHint}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onEquipTitle(t.name)}
                      className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 ${
                        !unlocked
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : isEquipped
                          ? 'bg-purple-600 text-white cursor-pointer'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
                      }`}
                    >
                      {!unlocked ? '未解放' : isEquipped ? '装着中' : '装着する'}
                    </button>
                  </div>
                );
              })
            ) : (
              ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedAchievementIds.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 rounded-lg border flex justify-between items-center gap-3 transition ${
                      isUnlocked
                        ? 'bg-slate-900 border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                        : 'bg-slate-950/80 border-slate-800/80 opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-300 text-xs truncate">
                          【{ach.title}】
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold whitespace-nowrap ${
                            isUnlocked
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isUnlocked ? '達成済' : '未達成'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {ach.desc}
                      </div>
                      <div className="text-[10px] text-emerald-400 mt-0.5">
                        {ach.rewardText}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTestTriggerAchievement(ach)}
                      title="このアチーブメントの豪華ポップアップ通知をテスト表示します"
                      className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      通知テスト
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 【O】エモートホイール (機能16) */}
      {activeModal === 'emote' && (
        <div
          role="dialog"
          aria-label="エモート・シグナル"
          className="bg-slate-950/95 border border-pink-500/60 rounded-xl p-4 sm:p-5 w-[350px] max-w-[94vw] max-h-[92dvh] overflow-y-auto shadow-2xl"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3.5">
            <h3 className="font-bold text-base text-pink-400">
              エモート・シグナル
            </h3>
            <button
              type="button"
              aria-label="エモートウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { cmd: '/wave', label: '手を振る' },
              { cmd: '/cheer', label: '歓声を上げる' },
              { cmd: '/bow', label: '礼をする' },
              { cmd: '/dance', label: '華麗に踊る' },
              { cmd: '/pray', label: '祈りを捧げる' },
              { cmd: '/battlecry', label: '鬨の声を上げる' },
            ].map((em) => (
              <button
                key={em.cmd}
                type="button"
                onClick={() => onTriggerEmote(em.cmd, em.label)}
                className="bg-slate-900 hover:bg-pink-600/30 border border-slate-800 py-2.5 px-3 rounded-lg text-xs font-semibold text-slate-100 transition cursor-pointer whitespace-nowrap"
              >
                {em.label} ({em.cmd})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 【P】パーティ編成・討伐 ＆ 討伐支援アイテム補給所 */}
      {activeModal === 'party' && (
        <div
          role="dialog"
          aria-label="パーティ・レイド編成管理"
          className="bg-slate-950/95 border border-sky-500/60 rounded-xl p-5 w-[500px] max-w-[94vw] max-h-[86vh] flex flex-col shadow-2xl"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3 shrink-0">
            <div>
              <h3 className="font-bold text-base text-sky-400">
                パーティ討伐編成 &amp; 回復・討伐有利アイテム補給
              </h3>
              <p className="text-[11px] text-emerald-400 tabular-nums">
                パーティ自動討伐稼働中: 仲間が3Dフィールドで自動追従＆近接モンスターへ自動連携攻撃！ ({party.length}/4名)
              </p>
            </div>
            <button
              type="button"
              aria-label="パーティウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          <div className="overflow-y-auto space-y-3 pr-1 flex-1">
            {/* 3D Companion Visibility Toggle Box */}
            <div className="bg-slate-900 border border-amber-500/50 p-3 rounded-xl flex flex-wrap justify-between items-center gap-2">
              <div>
                <div className="text-xs font-bold text-amber-300">
                  👥 フィールド上の3D仲間キャラクター表示設定 (ショートカット: [C]キー)
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  現在: <strong className={showPartyAllies ? 'text-emerald-300' : 'text-rose-300'}>{showPartyAllies ? '表示中 (背後に追従)' : '非表示 (3Dモデルを隠す)'}</strong> · 非表示にしてもパーティボーナスは維持されます
                </div>
              </div>
              <button
                type="button"
                data-testid="modal-toggle-party-allies"
                onClick={onToggleShowPartyAllies}
                className={`px-3.5 py-2 rounded-lg font-extrabold text-xs cursor-pointer transition shrink-0 ${
                  showPartyAllies
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {showPartyAllies ? '🙈 3Dの仲間を非表示にする' : '👁️ 3Dの仲間を表示する'}
              </button>
            </div>

            {/* Raid Boss Rank Selector (E -> S) & Challenge Card */}
            {(() => {
              const activeRaidRank = player.raidBossRank || 'E';
              const raidRankCfg = getRaidBossRankConfig(activeRaidRank);
              return (
                <div className="bg-gradient-to-r from-fuchsia-950/90 via-slate-900 to-purple-950/90 border border-fuchsia-400/70 p-3 rounded-xl space-y-2.5">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-fuchsia-300">
                        🐉 極限レイド討伐：{RAID_BOSS_CONFIG.name} ({raidRankCfg.title})
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                        ランク[{raidRankCfg.rank}] 推奨Lv.{raidRankCfg.recommendedLv} · HP ×{raidRankCfg.hpMult} · 報酬 ×{raidRankCfg.rewardMult} · 遺品×{raidRankCfg.dropQuantity}
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="party-summon-raid-boss"
                      onClick={onSummonRaidBoss}
                      className="px-3.5 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold text-xs cursor-pointer shrink-0 shadow"
                    >
                      🐉 ランク{activeRaidRank}レイドへ挑む
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {RAID_BOSS_RANK_CONFIGS.map((rc) => (
                      <button
                        key={rc.rank}
                        type="button"
                        data-testid={`raid-rank-${rc.rank}`}
                        onClick={() => onSetRaidBossRank(rc.rank)}
                        className={`py-1.5 rounded border text-xs font-extrabold cursor-pointer transition ${
                          activeRaidRank === rc.rank
                            ? 'bg-fuchsia-500 text-white border-fuchsia-300 ring-1 ring-fuchsia-300'
                            : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        {rc.rank}級
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Active Party Roster with Lv.10 Attack Gate & Lv.25 Ally Roles */}
            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
              <div className="flex flex-wrap justify-between items-center text-xs mb-2 gap-1">
                <span className="font-bold text-sky-300">
                  現在編成中のパーティ ({party.length}/4) · {player.level >= ALLY_ATTACK_UNLOCK_LV ? '⚔️味方攻撃稼働中' : `🔒味方攻撃はLv.${ALLY_ATTACK_UNLOCK_LV}解放`}
                </span>
                <span className="text-[11px] text-amber-300 font-mono-num">
                  連携攻撃力 +{(party.length - 1) * 25}% · 役職: {player.level >= ALLY_ROLE_UNLOCK_LV ? '🔓変更可能' : `🔒Lv.${ALLY_ROLE_UNLOCK_LV}解放`}
                </span>
              </div>
              <div className="space-y-1.5 mb-2.5 tabular-nums">
                {party.map((m, idx) => {
                  const allyKey = `ally${idx + 1}`;
                  const assignedRole = player.allyRoles?.[allyKey] || 'vanguard';
                  const canRoles = player.level >= ALLY_ROLE_UNLOCK_LV;
                  return (
                    <div
                      key={m.id}
                      className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-lg flex flex-wrap justify-between items-center gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-100">{m.name}</div>
                        <div className="text-[10px] text-emerald-300">
                          {m.role} · HP {m.hpPercent}% ({player.level >= ALLY_ATTACK_UNLOCK_LV ? '自動攻撃ON' : `Lv.${ALLY_ATTACK_UNLOCK_LV}で攻撃開始`})
                        </div>
                      </div>
                      <select
                        aria-label={`${m.name}の役職`}
                        disabled={!canRoles}
                        value={assignedRole}
                        onChange={(e) => onSetAllyRole(allyKey, e.target.value as AllyRoleId)}
                        className="bg-slate-900 border border-slate-700 disabled:opacity-50 rounded px-2 py-1 text-[11px] font-bold text-amber-300"
                      >
                        {ALLY_ROLE_DEFINITIONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.badge}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <button
                  type="button"
                  disabled={party.length >= 4}
                  onClick={onInviteLuke}
                  className="bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 py-2 px-2.5 rounded-lg font-bold text-[11px] text-white transition cursor-pointer"
                >
                  ＋ 冒険者ルーク招待
                </button>
                <button
                  type="button"
                  disabled={party.length >= 4}
                  onClick={() => onRecruitPartyMember('セレス (Lv.19)', '星詠み魔導DPS')}
                  className="bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 py-2 px-2.5 rounded-lg font-bold text-[11px] text-white transition cursor-pointer"
                >
                  ＋ 星詠みセレス招集
                </button>
                <button
                  type="button"
                  disabled={party.length >= 4}
                  onClick={() => onRecruitPartyMember('ガイ (Lv.21)', '黒曜の重装剣聖')}
                  className="bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 py-2 px-2.5 rounded-lg font-extrabold text-[11px] text-slate-950 transition cursor-pointer"
                >
                  ＋ 剣聖ガイ招集
                </button>
              </div>
            </div>

            {/* Combat & Recovery Advantage Items */}
            <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-xl">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="font-bold text-emerald-300">
                  🧪 回復・モンスター討伐有利アイテム（即時使用＆購入）
                </span>
                <span className="text-[11px] text-amber-300 font-mono-num">
                  所持金: {player.gold.toLocaleString()} G
                </span>
              </div>
              <div className="space-y-1.5">
                {COMBAT_ITEMS.map((cItem) => {
                  const owned = player.combatItems?.[cItem.id] || 0;
                  return (
                    <div
                      key={cItem.id}
                      className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg flex flex-wrap sm:flex-nowrap justify-between items-center gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span>{cItem.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono-num">
                            所持: {owned}個
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{cItem.desc}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={owned <= 0}
                          onClick={() => onUseCombatItem(cItem)}
                          className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[11px] cursor-pointer"
                        >
                          使用する
                        </button>
                        <button
                          type="button"
                          disabled={player.gold < cItem.priceGold}
                          onClick={() => onBuyCombatItem(cItem)}
                          className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-[11px] cursor-pointer font-mono-num"
                        >
                          購入 ({cItem.priceGold}G)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 【B】サンクチュアリ自由露店・プレイヤー間トレード・土地購入＆マイショップ開店・充実制 */}
      {activeModal === 'market' && (() => {
        const fulfillmentInfo = computeFulfillmentInfo(player, stats);
        const ownedShops = player.ownedShops || [];
        const bagItems = player.equipmentBag || [];
        return (
          <div
            role="dialog"
            aria-label="サンクチュアリ自由露店・トレード・土地購入マイショップ・充実制"
            className="bg-slate-950/95 border border-amber-400/60 rounded-xl p-5 w-[600px] max-w-[96vw] max-h-[86vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-2.5 shrink-0">
              <div>
                <h3 className="font-bold text-base text-amber-300">
                  サンクチュアリ商業ギルド・プレイヤー間トレード ＆ マイショップ経営
                </h3>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  所持金: <span className="text-amber-300 font-bold">{player.gold.toLocaleString()} G</span> · 魔石: <span className="text-purple-300 font-bold">{player.stones}</span> · 装備結晶: <span className="text-cyan-300 font-bold">{player.equipShards || 0}</span> · 充実ランク: <span className="text-emerald-300 font-bold">Lv.{fulfillmentInfo.rankLevel} {fulfillmentInfo.rankTitle}</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="露店ウィンドウを閉じる"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            {/* 5 Sub-Tabs: Stall / Auction House / P2P Trade / My Shop / Fulfillment */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 mb-3 shrink-0">
              {[
                { id: 'stall' as const, label: '⛺ 自由露店' },
                {
                  id: 'auction' as const,
                  label: `🔨 オークション (${auctions.filter((a) => a.status === 'active').length})`,
                },
                { id: 'trade' as const, label: `🤝 トレード (${p2pTrades.length})` },
                { id: 'landshop' as const, label: `🏪 マイショップ (${ownedShops.length}/4)` },
                { id: 'fulfillment' as const, label: `🌟 充実制 (Lv.${fulfillmentInfo.rankLevel})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMarketTab(t.id)}
                  className={`py-2 px-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition whitespace-nowrap ${
                    marketTab === t.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {/* Sub-Tab 1: Free Market Stall */}
              {marketTab === 'stall' && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-2">
                    出品中のアイテムを購入
                  </div>
                  <div className="space-y-2 mb-4 tabular-nums">
                    {marketListings.map((item) => (
                      <div
                        key={item.id}
                        className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex justify-between items-center gap-2"
                      >
                        <div>
                          <div className="font-bold text-slate-100 text-xs">
                            {item.itemName} ×{item.quantity}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            出品者: {item.seller} · {item.desc}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onBuyMarketItem(item)}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {item.price.toLocaleString()} G 購入
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs font-semibold text-slate-400 mb-2">
                    採取素材を露店へ即売却
                  </div>
                  <div className="grid grid-cols-2 gap-2 tabular-nums">
                    <button
                      type="button"
                      onClick={() => onSellMaterialToMarket('青銅の鉱脈', 12)}
                      className="bg-slate-900 hover:bg-slate-800 border border-slate-800 py-2 px-3 rounded text-xs text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      青銅の鉱脈を売却 (+12 G)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSellMaterialToMarket('星辰の魔晶石', 30)}
                      className="bg-slate-900 hover:bg-slate-800 border border-slate-800 py-2 px-3 rounded text-xs text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      星辰の魔晶石を売却 (+30 G)
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: Full Auction House (競売・入札・即決・出品・精算) */}
              {marketTab === 'auction' && (() => {
                const q = auctionSearch.trim().toLowerCase();
                const ownedMaterialEntries = Object.entries(materials).filter(([, c]) => c > 0);
                const selectedEquipForAuction =
                  bagItems.find((b) => b.id === auctionSelectedItemId) || bagItems[0] || null;
                const selectedMatNameForAuction =
                  ownedMaterialEntries.find(([n]) => n === auctionSelectedMat)?.[0] ||
                  ownedMaterialEntries[0]?.[0] ||
                  '';
                const selectedMatOwnedCount = selectedMatNameForAuction
                  ? materials[selectedMatNameForAuction] || 0
                  : 0;

                const filteredAuctions = auctions
                  .filter((a) => {
                    if (a.status === 'cancelled') return false;
                    if (auctionFilter === 'equipment' && a.kind !== 'equipment') return false;
                    if (auctionFilter === 'material' && a.kind !== 'material') return false;
                    if (
                      auctionFilter === 'mine' &&
                      a.sellerKey !== exchangeActorKey &&
                      a.highestBidderKey !== exchangeActorKey
                    ) {
                      return false;
                    }
                    if (q) {
                      const hay = `${a.item?.baseName || ''} ${a.materialName || ''} ${a.sellerName} ${a.desc}`.toLowerCase();
                      if (!hay.includes(q)) return false;
                    }
                    return true;
                  })
                  .sort((a, b) => {
                    if (auctionSort === 'price_asc') return a.currentBidGold - b.currentBidGold;
                    if (auctionSort === 'price_desc') return b.currentBidGold - a.currentBidGold;
                    return a.endsAt - b.endsAt;
                  });

                return (
                  <div data-testid="auction-house-panel" className="space-y-3">
                    <div className="bg-slate-900 border border-amber-500/40 p-3 rounded-xl space-y-2">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-extrabold text-amber-300">
                          🔨 エセリア大オークション（装備・希少クラフト遺品の入札 ＆ 即決取引）
                        </span>
                        <button
                          type="button"
                          onClick={() => onRefreshExchange?.()}
                          disabled={exchangeSyncing}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-sky-300 cursor-pointer"
                        >
                          {exchangeSyncing ? '同期中...' : '🔄 最新状態に更新'}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        希望の装備や希少素材に入札（残り1分以内の入札は自動延長）・即決購入が可能です。自分の装備やクラフト素材も自由に出品できます（成約手数料5%）。
                      </p>

                      {/* Filter, Search, Sort bar */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {(
                          [
                            ['all', 'すべて'],
                            ['equipment', '⚔️ 装備'],
                            ['material', '🧰 クラフト素材'],
                            ['mine', '⭐ 自分の出品・入札'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setAuctionFilter(id)}
                            className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                              auctionFilter === id
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                        <input
                          type="text"
                          value={auctionSearch}
                          onChange={(e) => setAuctionSearch(e.target.value)}
                          placeholder="名前・素材を検索..."
                          className="flex-1 min-w-[120px] bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                        />
                        <select
                          value={auctionSort}
                          onChange={(e) => setAuctionSort(e.target.value as 'ending' | 'price_asc' | 'price_desc')}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
                        >
                          <option value="ending">終了が近い順</option>
                          <option value="price_asc">現在価格が安い順</option>
                          <option value="price_desc">現在価格が高い順</option>
                        </select>
                      </div>
                    </div>

                    {/* Auction Listings */}
                    {filteredAuctions.length === 0 ? (
                      <div className="text-center py-6 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-400">
                        条件に一致するオークション出品はありません。
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredAuctions.map((auc) => {
                          const isEnded = auc.status !== 'active' || auctionNowMs >= auc.endsAt;
                          const isMine = auc.sellerKey === exchangeActorKey;
                          const isLeading = auc.highestBidderKey === exchangeActorKey && auc.bidCount > 0;
                          const minNextBid = getMinimumNextBid(auc);
                          const bidVal = Number(auctionBidInputs[auc.id] ?? minNextBid) || minNextBid;
                          const canSettleWinner =
                            isEnded && auc.bidCount > 0 && isLeading && !auc.settledByWinner;
                          const canSettleSeller =
                            isEnded && isMine && !auc.settledBySeller;
                          const rInfo = auc.item ? getEquipmentRarityInfo(auc.item.rarity) : null;
                          const matMeta = auc.materialName ? AUTHENTIC_MATERIAL_BY_NAME[auc.materialName] : null;

                          return (
                            <div
                              key={auc.id}
                              className={`bg-slate-900 border p-3 rounded-xl space-y-2 ${
                                isLeading
                                  ? 'border-emerald-500/60'
                                  : isMine
                                  ? 'border-amber-500/50'
                                  : 'border-slate-800'
                              }`}
                            >
                              <div className="flex flex-wrap justify-between items-start gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {auc.kind === 'equipment' && rInfo && auc.item ? (
                                      <>
                                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}>
                                          {rInfo.label}
                                        </span>
                                        <span className="text-xs font-bold text-white">
                                          {getEquipmentSlotIcon(auc.item.slot)} {auc.item.baseName}
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <span className="px-1.5 py-0.5 rounded border border-emerald-500/50 bg-emerald-950/70 text-emerald-200 text-[10px] font-extrabold">
                                          {matMeta?.icon || '🧰'} 素材
                                        </span>
                                        <span className="text-xs font-bold text-white">
                                          {auc.materialName} ×{auc.materialQuantity || 1}
                                        </span>
                                      </>
                                    )}
                                    {isMine && (
                                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500/50 text-amber-300 font-bold">
                                        自分の出品
                                      </span>
                                    )}
                                    {isLeading && (
                                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold">
                                        最高額入札中
                                      </span>
                                    )}
                                  </div>

                                  {auc.kind === 'equipment' && auc.item && (
                                    <div className="text-[10px] text-sky-300 font-mono-num mt-0.5">
                                      ATK+{auc.item.atkBonus} · 会心+{auc.item.critBonus}% · HP+{auc.item.maxHpBonus} · MP+{auc.item.maxMpBonus}
                                    </div>
                                  )}
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    出品: {auc.sellerName} · {auc.desc}
                                  </div>
                                </div>

                                <div className="text-right font-mono-num shrink-0">
                                  <div className="text-[10px] text-slate-400">
                                    残り:{' '}
                                    <strong className={isEnded ? 'text-rose-400' : 'text-amber-300'}>
                                      {isEnded ? (auc.status === 'sold' ? '落札済' : '終了') : formatAuctionRemaining(auc.endsAt, auctionNowMs)}
                                    </strong>
                                  </div>
                                  <div className="text-xs font-extrabold text-amber-300">
                                    現在: {auc.currentBidGold.toLocaleString()} G ({auc.bidCount}件)
                                  </div>
                                  <div className="text-[10px] text-emerald-300">
                                    即決: {auc.buyoutPriceGold.toLocaleString()} G
                                  </div>
                                  {auc.highestBidderName && (
                                    <div className="text-[9px] text-slate-400">
                                      最高入札者: {auc.highestBidderName}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Action Controls */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                                {!isEnded && !isMine && (
                                  <div className="flex flex-wrap items-center gap-1.5 w-full justify-end">
                                    <input
                                      type="number"
                                      min={minNextBid}
                                      max={auc.buyoutPriceGold}
                                      step={auc.minBidIncrement}
                                      value={auctionBidInputs[auc.id] ?? String(minNextBid)}
                                      onChange={(e) =>
                                        setAuctionBidInputs((prev) => ({
                                          ...prev,
                                          [auc.id]: e.target.value,
                                        }))
                                      }
                                      className="w-24 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-num text-white"
                                    />
                                    <button
                                      type="button"
                                      disabled={player.gold < minNextBid}
                                      onClick={() => onPlaceAuctionBid?.(auc, bidVal)}
                                      className="px-2.5 py-1.5 rounded bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[11px] cursor-pointer font-mono-num"
                                    >
                                      🔨 入札 ({Math.max(minNextBid, bidVal).toLocaleString()}G)
                                    </button>
                                    <button
                                      type="button"
                                      disabled={player.gold < auc.buyoutPriceGold}
                                      onClick={() => onBuyoutAuction?.(auc)}
                                      className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-[11px] cursor-pointer font-mono-num"
                                    >
                                      ⚡ 即決購入 ({auc.buyoutPriceGold.toLocaleString()}G)
                                    </button>
                                  </div>
                                )}

                                {!isEnded && isMine && (
                                  <div className="flex items-center justify-between w-full text-[11px]">
                                    <span className="text-slate-400">
                                      {auc.bidCount === 0
                                        ? '入札前なら出品を取り消せます'
                                        : '入札が入っているため終了まで取り消せません'}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={auc.bidCount > 0}
                                      onClick={() => onCancelAuction?.(auc)}
                                      className="px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-[10px] cursor-pointer"
                                    >
                                      ↩️ 出品取消
                                    </button>
                                  </div>
                                )}

                                {(canSettleWinner || canSettleSeller) && (
                                  <button
                                    type="button"
                                    onClick={() => onSettleAuction?.(auc)}
                                    className="w-full py-1.5 px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                                  >
                                    {canSettleWinner
                                      ? '🏆 落札アイテムを受け取る'
                                      : auc.bidCount > 0
                                      ? `💰 落札売上を受け取る (+${Math.floor(auc.currentBidGold * 0.95).toLocaleString()} G)`
                                      : '📦 未落札アイテムを回収する'}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Create New Auction Listing Panel */}
                    <div className="bg-slate-900/95 border border-amber-500/35 p-3 rounded-xl space-y-2.5">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-extrabold text-amber-300">
                          📦 新規オークション出品（装備 または 希少素材・遺品）
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setAuctionCreateMode('equipment')}
                            className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                              auctionCreateMode === 'equipment'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            ⚔️ バッグ装備 ({bagItems.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuctionCreateMode('material')}
                            className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                              auctionCreateMode === 'material'
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            🧰 クラフト素材・遺品 ({ownedMaterialEntries.length})
                          </button>
                        </div>
                      </div>

                      {auctionCreateMode === 'equipment' ? (
                        bagItems.length === 0 ? (
                          <div className="text-[11px] text-slate-400">
                            出品可能なバッグ装備がありません。
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <select
                              value={selectedEquipForAuction?.id || ''}
                              onChange={(e) => setAuctionSelectedItemId(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                            >
                              {bagItems.map((it) => (
                                <option key={it.id} value={it.id}>
                                  [{it.rarity}] {it.baseName} (ATK+{it.atkBonus} / HP+{it.maxHpBonus})
                                </option>
                              ))}
                            </select>
                            <div className="grid grid-cols-3 gap-2">
                              <label className="text-[10px] text-slate-300">
                                開始価格 (G)
                                <input
                                  type="number"
                                  min={100}
                                  value={auctionStartPrice}
                                  onChange={(e) => setAuctionStartPrice(e.target.value)}
                                  className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono-num text-white"
                                />
                              </label>
                              <label className="text-[10px] text-slate-300">
                                即決価格 (G)
                                <input
                                  type="number"
                                  min={200}
                                  value={auctionBuyoutPrice}
                                  onChange={(e) => setAuctionBuyoutPrice(e.target.value)}
                                  className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono-num text-white"
                                />
                              </label>
                              <label className="text-[10px] text-slate-300">
                                出品期間
                                <select
                                  value={auctionDurationMin}
                                  onChange={(e) => setAuctionDurationMin(Number(e.target.value))}
                                  className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                                >
                                  {AUCTION_DURATION_OPTIONS_MIN.map((m) => (
                                    <option key={m} value={m}>
                                      {m >= 60 ? `${m / 60}時間` : `${m}分`}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                            <button
                              type="button"
                              disabled={!selectedEquipForAuction}
                              onClick={() => {
                                if (!selectedEquipForAuction) return;
                                onCreateEquipmentAuction?.(
                                  selectedEquipForAuction,
                                  Number(auctionStartPrice) || 1000,
                                  Number(auctionBuyoutPrice) || 2500,
                                  auctionDurationMin
                                );
                              }}
                              className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                            >
                              🔨 選択装備をオークションへ出品する
                            </button>
                          </div>
                        )
                      ) : ownedMaterialEntries.length === 0 ? (
                        <div className="text-[11px] text-slate-400">
                          出品可能な素材・遺品を所持していません。
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid grid-cols-3 gap-2">
                            <select
                              value={selectedMatNameForAuction}
                              onChange={(e) => {
                                setAuctionSelectedMat(e.target.value);
                                setAuctionMatQty(1);
                              }}
                              className="col-span-2 bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-white"
                            >
                              {ownedMaterialEntries.map(([name, cnt]) => (
                                <option key={name} value={name}>
                                  {name} (所持 {cnt}個)
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min={1}
                              max={Math.max(1, selectedMatOwnedCount)}
                              value={auctionMatQty}
                              onChange={(e) =>
                                setAuctionMatQty(
                                  Math.max(1, Math.min(selectedMatOwnedCount, Number(e.target.value) || 1))
                                )
                              }
                              className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs font-mono-num text-white"
                              aria-label="出品数量"
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <label className="text-[10px] text-slate-300">
                              開始価格 (G)
                              <input
                                type="number"
                                min={100}
                                value={auctionStartPrice}
                                onChange={(e) => setAuctionStartPrice(e.target.value)}
                                className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono-num text-white"
                              />
                            </label>
                            <label className="text-[10px] text-slate-300">
                              即決価格 (G)
                              <input
                                type="number"
                                min={200}
                                value={auctionBuyoutPrice}
                                onChange={(e) => setAuctionBuyoutPrice(e.target.value)}
                                className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono-num text-white"
                              />
                            </label>
                            <label className="text-[10px] text-slate-300">
                              出品期間
                              <select
                                value={auctionDurationMin}
                                onChange={(e) => setAuctionDurationMin(Number(e.target.value))}
                                className="mt-0.5 w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                              >
                                {AUCTION_DURATION_OPTIONS_MIN.map((m) => (
                                  <option key={m} value={m}>
                                    {m >= 60 ? `${m / 60}時間` : `${m}分`}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                          <button
                            type="button"
                            disabled={!selectedMatNameForAuction || selectedMatOwnedCount < auctionMatQty}
                            onClick={() => {
                              if (!selectedMatNameForAuction) return;
                              onCreateMaterialAuction?.(
                                selectedMatNameForAuction,
                                auctionMatQty,
                                Number(auctionStartPrice) || 800,
                                Number(auctionBuyoutPrice) || 1800,
                                auctionDurationMin
                              );
                            }}
                            className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                          >
                            🔨 {selectedMatNameForAuction} ×{auctionMatQty} をオークション出品
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Sub-Tab 3: Improved Player-to-Player (P2P) Equipment Trade Exchange */}
              {marketTab === 'trade' && (() => {
                const tq = tradeSearch.trim().toLowerCase();
                const filteredTrades = p2pTrades
                  .filter((o) => {
                    if (tradeSlotFilter !== 'all' && o.item.slot !== tradeSlotFilter) return false;
                    if (tq) {
                      const hay = `${o.item.baseName} ${o.item.rarity} ${o.sellerName} ${o.desc}`.toLowerCase();
                      if (!hay.includes(tq)) return false;
                    }
                    return true;
                  })
                  .sort((a, b) => {
                    if (tradeSort === 'price_asc') return a.priceGold - b.priceGold;
                    if (tradeSort === 'price_desc') return b.priceGold - a.priceGold;
                    return 0;
                  });

                return (
                  <div className="space-y-3">
                    <div className="bg-slate-900 border border-cyan-500/40 p-3 rounded-xl space-y-2">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-bold text-cyan-300">
                          🤝 プレイヤー間トレード取引所（自由価格出品・出品取消・ライブ同期対応）
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-emerald-300 font-mono-num">
                            累計成立: {player.tradeCompletedCount || 0}回
                          </span>
                          <button
                            type="button"
                            onClick={() => onRefreshExchange?.()}
                            disabled={exchangeSyncing}
                            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-sky-300 cursor-pointer"
                          >
                            🔄 更新
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        希望の金額・装備結晶を設定して直接トレードへ出品できます。未成立の自分の出品はいつでも「出品取消」でバッグに戻せます。
                      </p>

                      {/* Search / Slot / Sort controls */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={tradeSearch}
                          onChange={(e) => setTradeSearch(e.target.value)}
                          placeholder="装備名・出品者で検索..."
                          className="flex-1 min-w-[120px] bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                        />
                        <select
                          value={tradeSlotFilter}
                          onChange={(e) => setTradeSlotFilter(e.target.value as 'all' | EquipmentSlot)}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
                        >
                          <option value="all">全部位</option>
                          {ALL_EQUIPMENT_SLOTS.map((s) => (
                            <option key={s} value={s}>
                              {getEquipmentSlotIcon(s)} {getEquipmentSlotLabel(s)}
                            </option>
                          ))}
                        </select>
                        <select
                          value={tradeSort}
                          onChange={(e) => setTradeSort(e.target.value as 'default' | 'price_asc' | 'price_desc')}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200"
                        >
                          <option value="default">新着順</option>
                          <option value="price_asc">価格が安い順</option>
                          <option value="price_desc">価格が高い順</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {filteredTrades.length === 0 ? (
                        <div className="text-center py-5 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-400">
                          該当するトレード出品がありません。
                        </div>
                      ) : (
                        filteredTrades.map((offer) => {
                          const rInfo = getEquipmentRarityInfo(offer.item.rarity);
                          const canAfford =
                            !offer.isOwnListing &&
                            player.gold >= offer.priceGold &&
                            (player.equipShards || 0) >= offer.priceShards;
                          return (
                            <div
                              key={offer.id}
                              className={`bg-slate-900 border p-3 rounded-xl flex flex-wrap sm:flex-nowrap justify-between items-center gap-2 ${
                                offer.isOwnListing ? 'border-amber-500/50' : 'border-slate-800'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}
                                  >
                                    {rInfo.label}
                                  </span>
                                  <span className="text-xs font-bold text-white">
                                    {getEquipmentSlotIcon(offer.item.slot)} {offer.item.baseName}
                                  </span>
                                  <span className="text-[10px] text-amber-300">
                                    出品: {offer.sellerName}
                                  </span>
                                </div>
                                <div className="text-[10px] text-sky-300 font-mono-num mt-0.5">
                                  ATK+{offer.item.atkBonus} · 会心+{offer.item.critBonus}% · HP+{offer.item.maxHpBonus} · MP+{offer.item.maxMpBonus}
                                </div>
                                {(offer.item.enchants || []).length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {(offer.item.enchants || []).map((enc, idx) => (
                                      <span
                                        key={idx}
                                        className="text-[9px] px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/40 text-purple-200"
                                      >
                                        ✦ {enc.name}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              {offer.isOwnListing ? (
                                <button
                                  type="button"
                                  onClick={() => onCancelPlayerTrade?.(offer)}
                                  className="px-3 py-2 rounded-lg bg-rose-600/85 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer shrink-0 font-mono-num"
                                >
                                  ↩️ 出品取消
                                  <div className="text-[10px] font-normal">
                                    {offer.priceGold.toLocaleString()}G + 結晶{offer.priceShards}
                                  </div>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onExecutePlayerTrade(offer)}
                                  className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs cursor-pointer shrink-0 font-mono-num"
                                >
                                  🤝 トレード成立
                                  <div className="text-[10px] font-bold">
                                    {offer.priceGold.toLocaleString()}G + 結晶{offer.priceShards}
                                  </div>
                                </button>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* List own bag equipment for P2P trade with custom price & shards */}
                    <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
                      <div className="text-xs font-bold text-amber-300 mb-1.5">
                        自分のバッグ装備を希望価格でトレードへ出品（生活充実度 +12pt）
                      </div>
                      {bagItems.length === 0 ? (
                        <div className="text-xs text-slate-400 py-2">
                          出品可能なバッグ内予備装備がありません（鍛冶炉の本格クラフトや討伐で入手できます）。
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                          {bagItems.map((item) => {
                            const rInfo = getEquipmentRarityInfo(item.rarity);
                            const defaultGold = Math.max(500, Math.round(item.sellValue * 1.45));
                            const defaultShards = Math.max(1, rInfo.rankIndex + 1);
                            const customGoldVal = Number(tradeCustomGold[item.id] ?? defaultGold) || defaultGold;
                            const customShardsVal =
                              tradeCustomShards[item.id] !== undefined
                                ? Math.max(0, Number(tradeCustomShards[item.id]) || 0)
                                : defaultShards;
                            return (
                              <div
                                key={item.id}
                                className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-2 bg-slate-950 px-2.5 py-2 rounded border border-slate-800 text-xs"
                              >
                                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold shrink-0 ${rInfo.badgeClass}`}
                                  >
                                    {rInfo.label}
                                  </span>
                                  <span className="text-white font-semibold truncate">
                                    {item.baseName}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <input
                                    type="number"
                                    min={100}
                                    value={tradeCustomGold[item.id] ?? String(defaultGold)}
                                    onChange={(e) =>
                                      setTradeCustomGold((prev) => ({ ...prev, [item.id]: e.target.value }))
                                    }
                                    className="w-20 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-[10px] font-mono-num text-amber-300"
                                    title="希望ゴールド"
                                  />
                                  <span className="text-[10px] text-slate-400">G</span>
                                  <input
                                    type="number"
                                    min={0}
                                    value={tradeCustomShards[item.id] ?? String(defaultShards)}
                                    onChange={(e) =>
                                      setTradeCustomShards((prev) => ({ ...prev, [item.id]: e.target.value }))
                                    }
                                    className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-[10px] font-mono-num text-cyan-300"
                                    title="希望装備結晶"
                                  />
                                  <span className="text-[10px] text-slate-400">結晶</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onListBagItemForTrade(item, customGoldVal, customShardsVal)
                                    }
                                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] cursor-pointer shrink-0"
                                  >
                                    出品する
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Sub-Tab 3: Buy Land & Open My Shop */}
              {marketTab === 'landshop' && (
                <div className="space-y-3">
                  <div className="bg-slate-900 border border-amber-500/40 p-3 rounded-xl">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                      <div>
                        <div className="text-xs font-bold text-amber-300">
                          🏪 エセリア土地権利書購入 ＆ マイショップ開店・経営
                        </div>
                        <div className="text-[11px] text-slate-300">
                          サンクチュアリの一等地の土地を購入して自分のお店を3D空間に開店できます。充実ランクに応じて売上倍率が最大×2.0に上昇！
                        </div>
                      </div>
                      {ownedShops.length > 0 && (
                        <button
                          type="button"
                          onClick={onCollectShopRevenue}
                          className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                        >
                          💰 全店舗の売上を回収する (倍率×{fulfillmentInfo.shopIncomeBonusMultiplier})
                        </button>
                      )}
                    </div>

                    {/* Shop Name & Specialty Customizer for Next Land Purchase */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-950/90 p-2.5 rounded-lg border border-slate-800">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          新規開店するマイショップの屋号（店名）
                        </label>
                        <input
                          type="text"
                          value={newShopName}
                          onChange={(e) => setNewShopName(e.target.value)}
                          placeholder="例: 星辰のアトリエ"
                          className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">
                          店舗の専門業種（業種別ボーナス）
                        </label>
                        <div className="grid grid-cols-2 gap-1">
                          {SHOP_SPECIALTIES.map((sp) => (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => setNewShopSpecialty(sp.id)}
                              className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer text-left truncate ${
                                newShopSpecialty === sp.id
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {sp.icon} {sp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 Land Plots Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {LAND_PLOTS.map((plot) => {
                      const owned = ownedShops.find((s) => s.plotId === plot.plotId);
                      const specInfo = SHOP_SPECIALTIES.find(
                        (s) => s.id === (owned?.specialty || newShopSpecialty)
                      );
                      const upgradeCost = owned ? owned.shopLevel * 2400 : 0;
                      return (
                        <div
                          key={plot.plotId}
                          className={`p-3 rounded-xl border flex flex-col justify-between gap-2 ${
                            owned
                              ? 'bg-amber-950/25 border-amber-400/70'
                              : 'bg-slate-900 border-slate-800'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-center gap-1">
                              <span className="text-xs font-bold text-white">{plot.zoneName}</span>
                              <span className="text-[10px] text-amber-300 font-mono-num">
                                X:{plot.x} / Z:{plot.z}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">{plot.desc}</p>

                            {owned ? (
                              <div className="mt-2 bg-slate-950/90 border border-amber-500/40 p-2 rounded-lg space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="text-xs font-extrabold text-amber-300">
                                    {specInfo?.icon} {owned.shopName} (Lv.{owned.shopLevel})
                                  </span>
                                  <span className="text-[10px] text-emerald-300 font-mono-num">
                                    基本収益 {owned.baseIncome}/回
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-300">
                                  業種: {specInfo?.label} · 累計売上:{' '}
                                  <strong className="text-amber-300">
                                    {owned.totalEarned.toLocaleString()} G
                                  </strong>
                                </div>
                              </div>
                            ) : (
                              <div className="mt-2 text-[11px] text-slate-300 font-mono-num">
                                土地価格:{' '}
                                <strong className="text-amber-300">
                                  {plot.priceGold.toLocaleString()} G
                                </strong>{' '}
                                · 基準収益: +{plot.baseIncome.toLocaleString()} G/回
                              </div>
                            )}
                          </div>

                          {owned ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                disabled={owned.shopLevel >= 5 || player.gold < upgradeCost}
                                onClick={() => onUpgradeShop(plot.plotId)}
                                className="flex-1 py-1.5 px-2 rounded bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                              >
                                {owned.shopLevel >= 5
                                  ? '最大店舗Lv.5到達'
                                  : `店舗増築 Lv.${owned.shopLevel + 1} (${upgradeCost.toLocaleString()}G)`}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={player.gold < plot.priceGold}
                              onClick={() =>
                                onPurchaseLandShop(plot.plotId, newShopName, newShopSpecialty)
                              }
                              className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                            >
                              🏞️ 土地を購入して開店 ({plot.priceGold.toLocaleString()} G)
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sub-Tab 4: Life Fulfillment System (充実制) */}
              {marketTab === 'fulfillment' && (
                <div className="space-y-3">
                  <div className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-teal-950/90 border border-emerald-400/60 p-4 rounded-xl space-y-2.5">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-extrabold mr-2">
                          エセリア充実制
                        </span>
                        <span className="font-extrabold text-sm text-white">
                          生活充実ランク Lv.{fulfillmentInfo.rankLevel} ≪{fulfillmentInfo.rankTitle}≫
                        </span>
                      </div>
                      <span className="text-xs font-mono-num text-emerald-300 font-bold">
                        総合充実度: {fulfillmentInfo.totalScore} / {fulfillmentInfo.nextThreshold} pt
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (fulfillmentInfo.totalScore /
                                Math.max(1, fulfillmentInfo.nextThreshold)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-num">
                      <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-lg">
                        <div className="text-[10px] text-slate-400">充実ATKボーナス</div>
                        <div className="font-bold text-amber-300">+{fulfillmentInfo.atkBonus}</div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-lg">
                        <div className="text-[10px] text-slate-400">充実最大HPボーナス</div>
                        <div className="font-bold text-emerald-300">
                          +{fulfillmentInfo.maxHpBonus}
                        </div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-lg">
                        <div className="text-[10px] text-slate-400">マイショップ売上倍率</div>
                        <div className="font-bold text-cyan-300">
                          ×{fulfillmentInfo.shopIncomeBonusMultiplier}
                        </div>
                      </div>
                      <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-lg">
                        <div className="text-[10px] text-slate-400">定期充実給付金</div>
                        <div className="font-bold text-yellow-300">
                          {fulfillmentInfo.dailyGoldBonus.toLocaleString()} G / 魔石+{fulfillmentInfo.dailyShardBonus}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onClaimFulfillmentBonus}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer shadow-lg"
                    >
                      🌟 充実制・生活祝福ボーナスを受け取る (+{fulfillmentInfo.dailyGoldBonus.toLocaleString()} G / 魔石+{fulfillmentInfo.dailyShardBonus} / 結晶+{fulfillmentInfo.dailyShardBonus} / HP&amp;MP全快)
                    </button>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs space-y-1.5">
                    <div className="font-bold text-slate-200">
                      充実度（充実ポイント）を高めるライフスタイル活動
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-300">
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        🏪 土地購入＆マイショップ開店: <strong className="text-amber-300">+45 pt / 店舗</strong> (増築でさらに+20pt)
                      </div>
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        🤝 プレイヤー間トレード成立: <strong className="text-cyan-300">+18 pt / 回</strong>
                      </div>
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        🍳 料理・錬金クラフト＆幻影釣り: <strong className="text-emerald-300">料理+6pt / 釣果+5pt</strong>
                      </div>
                      <div className="bg-slate-950 p-2 rounded border border-slate-800">
                        🕳️ 地下迷宮{LABYRINTH_TOTAL_FLOORS}階層・無限迷宮攻略: <strong className="text-purple-300">1階層ごとに+12〜18pt</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* 【M】新機能1：騎乗マウント＆聖霊ペット同伴システム */}
      {activeModal === 'mount' && (
        <div
          role="dialog"
          aria-label="騎乗マウント＆聖霊ペット管理"
          className="bg-slate-950/95 border border-cyan-500/60 rounded-xl p-5 sm:p-6 w-[480px] max-w-[94vw] shadow-2xl max-h-[82vh] flex flex-col"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
            <div>
              <h3 className="font-bold text-base text-cyan-300">
                騎乗マウント &amp; 聖霊ペット召喚
              </h3>
              <p className="text-[11px] text-slate-400">
                3Dフィールド上で騎乗・同伴し、移動速度と戦闘ステータスを大幅強化します
              </p>
            </div>
            <button
              type="button"
              aria-label="マウントウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          <div className="overflow-y-auto space-y-4 pr-1 flex-1">
            {/* Section 1: 3D Mounts */}
            <div>
              <div className="text-xs font-bold text-amber-300 mb-2 flex justify-between items-center">
                <span>◆ 騎乗マウント (3Dフィールド高速騎乗)</span>
                <span className="text-[11px] text-slate-400">
                  現在: {player.activeMount ? MOUNTS.find((m) => m.id === player.activeMount)?.name : '未騎乗'}
                </span>
              </div>
              <div className="space-y-2">
                {MOUNTS.map((m) => {
                  const isRiding = player.activeMount === m.id;
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg border flex justify-between items-center gap-3 transition ${
                        isRiding
                          ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white text-xs truncate">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {m.desc}
                        </div>
                        <div className="text-[11px] text-emerald-400 font-semibold mt-0.5 tabular-nums">
                          移動速度 +{m.speedBonusPercent}% · ATK +{m.atkBonus} · 会心 +{m.critBonus}%
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleMount(m.id)}
                        className={`px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                          isRiding
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                        }`}
                      >
                        {isRiding ? '騎乗解除' : '騎乗する'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: 3D Spirit Pets */}
            <div>
              <div className="text-xs font-bold text-purple-300 mb-2 flex justify-between items-center">
                <span>◆ 聖霊ペット (3D追従オービット＆戦闘支援)</span>
                <span className="text-[11px] text-slate-400">
                  現在: {player.activePet ? SPIRIT_PETS.find((p) => p.id === player.activePet)?.name : '未召喚'}
                </span>
              </div>
              <div className="space-y-2">
                {SPIRIT_PETS.map((pet) => {
                  const isSummoned = player.activePet === pet.id;
                  return (
                    <div
                      key={pet.id}
                      className={`p-3 rounded-lg border flex justify-between items-center gap-3 transition ${
                        isSummoned
                          ? 'bg-purple-950/40 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white text-xs truncate">
                          {pet.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {pet.desc}
                        </div>
                        <div className="text-[11px] text-emerald-400 font-semibold mt-0.5 tabular-nums">
                          {pet.regenText}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTogglePet(pet.id)}
                        className={`px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                          isSummoned
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-purple-600 hover:bg-purple-500 text-white'
                        }`}
                      >
                        {isSummoned ? '帰還させる' : '召喚する'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 【F】新機能2：星見の泉・幻影釣りミニゲーム＆魚拓コレクション図鑑 */}
      {activeModal === 'fishing' && (
        <div
          role="dialog"
          aria-label="星見の泉・幻影釣り＆魚拓図鑑"
          className="bg-slate-950/95 border border-sky-400/60 rounded-xl p-5 sm:p-6 w-[470px] max-w-[94vw] shadow-2xl max-h-[75vh] mt-12 flex flex-col"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
            <div>
              <h3 className="font-bold text-base text-sky-300">
                星見の泉・幻影釣り &amp; 魚拓図鑑
              </h3>
              <p className="text-[11px] text-slate-400 tabular-nums">
                累計釣果: {stats.fishCaught || 0} 匹 · 連続成功ストリーク:{' '}
                <strong className="text-amber-300">{player.fishingStreak || 0}連続</strong>
                {' '}(レア魚率 <strong className="text-emerald-300">+{Math.min(35, (player.fishingStreak || 0) * 5)}%</strong>)
              </p>
            </div>
            <button
              type="button"
              aria-label="釣りウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          {/* Interactive Tension Timing Bar */}
          <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl mb-3 shrink-0">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-sky-300">
                水脈テンションゲージ
              </span>
              <span className="text-[11px] text-amber-300 font-semibold">
                黄金ゾーン (35%〜65%) でフッキング！
              </span>
            </div>

            <div className="relative w-full h-5 bg-slate-950 rounded-full overflow-hidden border border-slate-700 mb-3">
              {/* Golden Sweet Spot Zone (35% - 65%) */}
              <div
                className="absolute top-0 bottom-0 bg-amber-400/35 border-x-2 border-amber-400"
                style={{ left: '35%', width: '30%' }}
              />
              {/* Moving Cursor */}
              <div
                className="absolute top-0 bottom-0 w-2.5 bg-white rounded-full shadow-[0_0_10px_#38bdf8] transition-all duration-35"
                style={{ left: `calc(${tensionPos}% - 5px)` }}
              />
            </div>

            <div>
              {!isCasting ? (
                <button
                  type="button"
                  data-testid="fishing-cast-btn"
                  onClick={() => setIsCasting(true)}
                  className="w-full bg-sky-600 hover:bg-sky-500 text-white py-2.5 px-4 rounded-lg font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  🎣 浮きを投げる（手動タイミング釣り）
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="fishing-hook-btn"
                  onClick={() => {
                    const hitSweet = tensionPos >= 35 && tensionPos <= 65;
                    setIsCasting(false);
                    onCatchFish(hitSweet);
                  }}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 px-4 rounded-lg font-extrabold text-xs cursor-pointer whitespace-nowrap animate-pulse"
                >
                  ⚡ 今だ！フッキング！
                </button>
              )}
            </div>

            {lastCaughtFish && (
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex justify-between items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-amber-300 font-bold truncate">
                    直近釣果: 【{lastCaughtFish.name}】
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold whitespace-nowrap shrink-0">
                    {lastCaughtFish.rarity}
                  </span>
                </div>
                <span className="text-emerald-400 font-mono-num text-[11px] font-bold whitespace-nowrap shrink-0">
                  +{lastCaughtFish.goldValue.toLocaleString()} G / 魔石+{lastCaughtFish.stoneReward}
                </span>
              </div>
            )}
          </div>

          {/* Fish Compendium List */}
          <div className="text-xs font-semibold text-slate-400 mb-1.5 shrink-0">
            星見の泉・魚拓コレクション図鑑 ({Object.keys(fishCounts).length}/{FISH_SPECIES.length}種解放)
          </div>
          <div className="overflow-y-auto space-y-2 pr-1 flex-1 tabular-nums">
            {FISH_SPECIES.map((f) => {
              const count = fishCounts[f.id] || 0;
              return (
                <div
                  key={f.id}
                  className={`p-2.5 rounded-lg border flex justify-between items-center gap-2 ${
                    count > 0
                      ? 'bg-slate-900 border-sky-500/40'
                      : 'bg-slate-950/80 border-slate-800 opacity-75'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs truncate">
                        {f.name}
                      </span>
                      <span className="text-[10px] text-amber-300 font-semibold">
                        {f.rarity}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {f.desc}
                    </div>
                    <div className="text-[10px] text-emerald-400 mt-0.5">
                      価値: {f.goldValue.toLocaleString()} G · 魔石+{f.stoneReward}
                      {f.atkBonus > 0 ? ` · 永久ATK+${f.atkBonus}` : ''}
                      {f.maxHpBonus > 0 ? ` · 永久HP+${f.maxHpBonus}` : ''}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded ${
                        count > 0
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {count > 0 ? `${count}匹 釣果` : '未発見'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 【G】新機能3：冒険者ギルド討伐依頼ボード＆星辰の祈願ルーレット */}
      {activeModal === 'guild' && (
        <div
          role="dialog"
          aria-label="冒険者ギルド依頼＆星辰ルーレット"
          className="bg-slate-950/95 border border-amber-500/60 rounded-xl p-5 sm:p-6 w-[480px] max-w-[94vw] shadow-2xl max-h-[75vh] mt-12 flex flex-col"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-amber-300">
                  冒険者ギルド公認ボード
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold">
                  Rank {guildRankInfo.rank} ({guildRankInfo.title})
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                保有ギルド勲章: {player.guildMedals || 0} 個 · 完了依頼: {claimedQuestIds.size}/{GUILD_QUESTS.length} 件
              </p>
            </div>
            <button
              type="button"
              aria-label="ギルドウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          {/* Guild Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-3 shrink-0">
            <button
              type="button"
              onClick={() => setGuildTab('quests')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                guildTab === 'quests'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              討伐・調達依頼ボード ({GUILD_QUESTS.length})
            </button>
            <button
              type="button"
              onClick={() => setGuildTab('roulette')}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                guildTab === 'roulette'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ★ 星辰の祈願ルーレット
            </button>
          </div>

          {guildTab === 'quests' ? (
            <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 tabular-nums">
              {GUILD_QUESTS.map((q) => {
                const currentProg = getQuestProgress(q);
                const isClaimed = claimedQuestIds.has(q.id);
                const isReady = currentProg >= q.targetCount;
                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-lg border flex justify-between items-center gap-3 ${
                      isClaimed
                        ? 'bg-slate-950/60 border-emerald-500/40 opacity-85'
                        : isReady
                        ? 'bg-slate-900 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">
                          {q.category}
                        </span>
                        <span className="font-bold text-white text-xs truncate">
                          {q.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {q.desc} (進行度: {Math.min(currentProg, q.targetCount)}/{q.targetCount})
                      </div>
                      <div className="text-[10px] text-emerald-400 mt-0.5">
                        報酬: {q.rewardGold.toLocaleString()} G · 精錬魔石 +{q.rewardStones} · ギルド勲章 +{q.rewardMedals}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isClaimed}
                      onClick={() => onClaimGuildQuest(q)}
                      className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                        isClaimed
                          ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40 cursor-default'
                          : isReady
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-sky-600/80 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {isClaimed ? '受領済' : isReady ? '報酬受領' : '即時達成＆受領'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-y-auto space-y-3 pr-1 flex-1 tabular-nums">
              <div className="bg-slate-900 border border-amber-500/40 p-4 rounded-xl text-center">
                <div className="text-xs text-amber-300 font-bold">
                  ★ 星辰の祈願ルーレット (1回 1,000 G) ★
                </div>
                <p className="text-[11px] text-slate-400 mt-1 mb-3">
                  ハズレなし！確定精錬巻物（武器Lv+1）や黄金財宝箱、永久ステータス秘薬が当たります
                </p>

                <button
                  type="button"
                  onClick={onSpinRoulette}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
                >
                  🎰 ルーレットを回す (1,000 G 消費 · 所持 {player.gold.toLocaleString()} G)
                </button>

                {lastRoulettePrize && (
                  <div className="mt-3 p-2.5 rounded-lg bg-amber-500/15 border border-amber-400/50 text-xs">
                    <div className="font-bold text-amber-300">
                      当選結果: {lastRoulettePrize.tier} 【{lastRoulettePrize.name}】
                    </div>
                    <div className="text-[11px] text-emerald-300 mt-0.5">
                      {lastRoulettePrize.desc}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400">
                  提供ラインナップ一覧
                </div>
                {ROULETTE_PRIZES.map((pz) => (
                  <div
                    key={pz.id}
                    className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="text-amber-400 font-bold mr-1.5">
                        {pz.tier}
                      </span>
                      <span className="font-bold text-white">{pz.name}</span>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {pz.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 【L】冒険日誌（プレイ実績・モンスター図鑑・アイテム収集・過去の戦績） */}
      {activeModal === 'journal' && (
        <div
          role="dialog"
          aria-label="冒険日誌"
          className="bg-slate-950/95 border border-indigo-400/60 rounded-xl p-5 sm:p-6 w-[560px] max-w-[95vw] shadow-2xl max-h-[78vh] mt-10 flex flex-col"
        >
          <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0 gap-3">
            <div>
              <h3 className="font-bold text-base text-indigo-300">
                冒険日誌・エセリア年代記
              </h3>
              <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                総合達成率 {journalCompletion.overallPercent}% · モンスター{' '}
                {journalCompletion.monstersDiscovered}/{journalCompletion.monstersTotal} · アイテム{' '}
                {journalCompletion.itemsDiscovered}/{journalCompletion.itemsTotal} · 偉業{' '}
                {journalCompletion.achievementsUnlocked}/{journalCompletion.achievementsTotal}
              </p>
            </div>
            <button
              type="button"
              aria-label="冒険日誌ウィンドウを閉じる"
              onClick={() => {
                setConfirmJournalReset(false);
                onCloseModal();
              }}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              閉じる [Esc]
            </button>
          </div>

          {/* Segmented Tabs (Added 戦績グラフ tab) */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-3 shrink-0">
            {[
              { id: 'records' as const, label: '戦績・実績' },
              { id: 'graphs' as const, label: '📈 戦績グラフ' },
              {
                id: 'monsters' as const,
                label: `図鑑 (${journalCompletion.monstersDiscovered}/${journalCompletion.monstersTotal})`,
              },
              {
                id: 'items' as const,
                label: `収集 (${journalCompletion.itemsDiscovered}/${journalCompletion.itemsTotal})`,
              },
              { id: 'timeline' as const, label: '冒険の軌跡' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setJournalTab(tab.id);
                  setSelectedBestiaryMonster(null);
                  setConfirmJournalReset(false);
                }}
                className={`py-1.5 px-2 rounded-md text-[11px] sm:text-xs font-semibold transition cursor-pointer whitespace-nowrap truncate ${
                  journalTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Visual Combat & Progression Analytics Graphs (戦績グラフ) */}
          {journalTab === 'graphs' && (() => {
            const fulfillmentInfo = computeFulfillmentInfo(player, stats);
            const recentRuns = [
              ...journal.pastRuns.slice(0, 5).reverse(),
              {
                id: 'current',
                timestamp: '現在',
                kills: stats.kills,
                bossesSlain: stats.bossesSlain,
                maxDps: Math.max(stats.maxDps, 120),
                maxCombo: stats.maxCombo,
                weaponLv: player.weaponLv,
                goldEarned: player.gold,
                activeTitle: player.activeTitle,
                outcome: 'snapshot' as const,
              },
            ];
            const maxRunDps = Math.max(500, ...recentRuns.map((r) => r.maxDps));
            const maxRunKills = Math.max(10, ...recentRuns.map((r) => r.kills));

            const radarAxes = [
              {
                label: '討伐戦果',
                val: Math.min(100, Math.round(((journal.lifetime.totalKills + stats.kills) / 50) * 100)),
                rawText: `${journal.lifetime.totalKills + stats.kills}体`,
                color: 'bg-rose-500',
              },
              {
                label: '最大DPS火力',
                val: Math.min(
                  100,
                  Math.round((Math.max(journal.lifetime.bestDps, stats.maxDps) / 3500) * 100)
                ),
                rawText: `${Math.max(journal.lifetime.bestDps, stats.maxDps).toLocaleString()}`,
                color: 'bg-amber-400',
              },
              {
                label: `地下迷宮(${LABYRINTH_TOTAL_FLOORS}階層)`,
                val: Math.min(
                  100,
                  Math.round(((player.highestLabyrinthFloor || 1) / LABYRINTH_TOTAL_FLOORS) * 100)
                ),
                rawText: `B${player.highestLabyrinthFloor || 1}F / ${LABYRINTH_TOTAL_FLOORS}F`,
                color: 'bg-cyan-400',
              },
              {
                label: '無限ボス迷宮',
                val: Math.min(100, Math.round(((player.highestInfiniteFloor || 1) / 20) * 100)),
                rawText: `第${player.highestInfiniteFloor || 1}層`,
                color: 'bg-purple-400',
              },
              {
                label: '生活充実度',
                val: Math.min(100, Math.round((fulfillmentInfo.totalScore / 600) * 100)),
                rawText: `Lv.${fulfillmentInfo.rankLevel} (${fulfillmentInfo.totalScore}pt)`,
                color: 'bg-emerald-400',
              },
              {
                label: '図鑑・偉業達成',
                val: journalCompletion.overallPercent,
                rawText: `${journalCompletion.overallPercent}%`,
                color: 'bg-indigo-400',
              },
            ];

            return (
              <div className="overflow-y-auto space-y-3.5 pr-1 flex-1 tabular-nums">
                {/* 1. SVG Multi-Series Bar & Trend Line Chart for Recent Runs */}
                <div className="bg-slate-900 border border-indigo-500/40 rounded-xl p-3.5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-indigo-300">
                      📈 遠征セッション別 最大DPS ＆ 討伐数推移グラフ (SVGリアルタイム描画)
                    </span>
                    <button
                      type="button"
                      onClick={onSaveSessionRecord}
                      className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      + 現在値をグラフに追加記録
                    </button>
                  </div>

                  <svg
                    viewBox="0 0 460 165"
                    className="w-full h-40 bg-slate-950/90 rounded-lg border border-slate-800 p-2"
                  >
                    {/* Horizontal grid lines */}
                    {[0.25, 0.5, 0.75, 1].map((g, idx) => (
                      <line
                        key={idx}
                        x1={36}
                        y1={135 - g * 105}
                        x2={440}
                        y2={135 - g * 105}
                        stroke="#1e293b"
                        strokeDasharray="3 3"
                      />
                    ))}
                    {/* Bars for DPS and Polyline for Kills */}
                    {recentRuns.map((run, idx) => {
                      const stepX = 380 / Math.max(1, recentRuns.length);
                      const cx = 55 + idx * stepX;
                      const barH = Math.max(6, Math.round((run.maxDps / maxRunDps) * 102));
                      const killY = 135 - Math.max(6, Math.round((run.kills / maxRunKills) * 100));
                      return (
                        <g key={run.id}>
                          <rect
                            x={cx - 14}
                            y={135 - barH}
                            width={28}
                            height={barH}
                            rx={4}
                            fill={run.id === 'current' ? '#f59e0b' : '#6366f1'}
                            opacity={0.85}
                          />
                          <circle cx={cx} cy={killY} r={4.5} fill="#22d3ee" />
                          <text
                            x={cx}
                            y={130 - barH}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#fde68a"
                          >
                            {run.maxDps}
                          </text>
                          <text
                            x={cx}
                            y={152}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#94a3b8"
                          >
                            {run.id === 'current' ? '現在' : `#${idx + 1}`}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
                    <span>■ 棒グラフ: 最大DPS火力 (紫=過去記録 / 金=現在)</span>
                    <span className="text-cyan-300">● シアン点: 討伐モンスター数</span>
                  </div>
                </div>

                {/* 2. 6-Axis Career Balance Chart */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="text-xs font-bold text-slate-200">
                    📊 冒険者キャリア6大指標バランスチャート
                  </div>
                  <div className="space-y-2">
                    {radarAxes.map((ax) => (
                      <div key={ax.label} className="space-y-0.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-300 font-semibold">{ax.label}</span>
                          <span className="text-amber-300 font-mono-num">
                            {ax.rawText} ({ax.val}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full ${ax.color}`}
                            style={{ width: `${ax.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tab 1: Battle Records & Career Achievements */}
          {journalTab === 'records' && (
            <div className="overflow-y-auto space-y-4 pr-1 flex-1 tabular-nums">
              {/* Completion Overview Bars */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 space-y-2.5">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-semibold text-slate-200">図鑑・実績コンプリート状況</span>
                  <span className="text-indigo-300 font-bold">
                    総合 {journalCompletion.overallPercent}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-[11px]">
                  {[
                    {
                      label: 'モンスター図鑑',
                      cur: journalCompletion.monstersDiscovered,
                      tot: journalCompletion.monstersTotal,
                      barClass: 'bg-amber-400',
                    },
                    {
                      label: 'アイテム収集',
                      cur: journalCompletion.itemsDiscovered,
                      tot: journalCompletion.itemsTotal,
                      barClass: 'bg-emerald-400',
                    },
                    {
                      label: '偉業アチーブメント',
                      cur: journalCompletion.achievementsUnlocked,
                      tot: journalCompletion.achievementsTotal,
                      barClass: 'bg-indigo-400',
                    },
                  ].map((prog) => {
                    const pct = prog.tot > 0 ? Math.round((prog.cur / prog.tot) * 100) : 0;
                    return (
                      <div key={prog.label}>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>{prog.label}</span>
                          <span className="font-semibold">
                            {prog.cur}/{prog.tot}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full ${prog.barClass}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Career Lifetime Stats Grid */}
              <div>
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="font-semibold text-slate-300">累計キャリア戦績</span>
                  <span className="text-[11px] text-slate-400">
                    記録開始: {journal.startedAt}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: '累計討伐数', val: `${journal.lifetime.totalKills} 体`, accent: 'text-white' },
                    {
                      label: 'ボス討伐 / 部位破壊',
                      val: `${journal.lifetime.totalBossesSlain} / ${journal.lifetime.totalPartBreaks}`,
                      accent: 'text-red-300',
                    },
                    {
                      label: '歴代最大DPS',
                      val: `${Math.max(journal.lifetime.bestDps, stats.maxDps).toLocaleString()}`,
                      accent: 'text-sky-300',
                    },
                    {
                      label: '最大連撃コンボ',
                      val: `${Math.max(journal.lifetime.bestCombo, stats.maxCombo)} Hit`,
                      accent: 'text-amber-300',
                    },
                    {
                      label: '累計獲得Gold',
                      val: `${journal.lifetime.totalGoldEarned.toLocaleString()} G`,
                      accent: 'text-amber-400',
                    },
                    {
                      label: '最高精錬 / 成功',
                      val: `+${Math.max(journal.lifetime.maxWeaponLv, player.weaponLv)} (${journal.lifetime.enhanceSuccesses}/${journal.lifetime.totalEnhances})`,
                      accent: 'text-purple-300',
                    },
                    {
                      label: '採取 / 調合回数',
                      val: `${journal.lifetime.totalGathers} / ${journal.lifetime.totalCrafts}`,
                      accent: 'text-emerald-300',
                    },
                    {
                      label: '累計釣果',
                      val: `${journal.lifetime.totalFishCaught} 匹`,
                      accent: 'text-cyan-300',
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2"
                    >
                      <div className="text-[10px] text-slate-400">{kpi.label}</div>
                      <div className={`text-xs sm:text-sm font-bold mt-0.5 ${kpi.accent}`}>
                        {kpi.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Past Battle Records Archive */}
              <div>
                <div className="flex justify-between items-center gap-2 mb-2">
                  <div className="text-xs font-semibold text-slate-300">
                    過去の戦績アーカイブ ({journal.pastRuns.length}件)
                  </div>
                  <button
                    type="button"
                    onClick={onSaveSessionRecord}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded text-[11px] font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    現在の戦績を記録する
                  </button>
                </div>

                {journal.pastRuns.length === 0 ? (
                  <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-4 text-center text-xs text-slate-400">
                    まだ過去の戦績は記録されていません。ワールドボス討伐・戦闘帰還・リスタート時に自動保存されるほか、上のボタンからいつでも現在の遠征戦績を保存できます。
                  </div>
                ) : (
                  <div className="space-y-2">
                    {journal.pastRuns.map((run) => {
                      const outcomeText =
                        run.outcome === 'victory'
                          ? 'ボス討伐勝利'
                          : run.outcome === 'defeat'
                          ? '戦闘帰還'
                          : '遠征スナップショット';
                      const outcomeColor =
                        run.outcome === 'victory'
                          ? 'text-amber-300'
                          : run.outcome === 'defeat'
                          ? 'text-red-300'
                          : 'text-indigo-300';
                      return (
                        <div
                          key={run.id}
                          className="bg-slate-900 border border-slate-800 rounded-lg p-3"
                        >
                          <div className="flex justify-between items-baseline gap-2 text-xs">
                            <span className={`font-bold ${outcomeColor}`}>
                              {outcomeText} · ≪{run.activeTitle}≫
                            </span>
                            <span className="text-[11px] text-slate-400 whitespace-nowrap">
                              {run.timestamp}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1">
                            討伐 {run.kills}体 · ボス {run.bossesSlain}体 · 最大DPS{' '}
                            {run.maxDps.toLocaleString()} · 最大連撃 {run.maxCombo} · 武具 +
                            {run.weaponLv} · 獲得 {run.goldEarned.toLocaleString()} G
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Encountered Monster Compendium */}
          {journalTab === 'monsters' && (
            <div className="relative flex flex-col flex-1 min-h-0">
              <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 tabular-nums">
                {onOpenBestiary && (
                  <div className="flex justify-between items-center bg-slate-900 border border-amber-500/40 rounded-lg px-3 py-2 gap-2">
                    <span className="text-[11px] text-slate-300">
                      各モンスターをクリックすると、討伐で判明する<strong className="text-amber-300">弱点属性・部位破壊の有効攻撃タイプ</strong>の詳細ポップアップが開きます。
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBestiaryMonster(null);
                        onOpenBestiary();
                      }}
                      className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px] cursor-pointer shrink-0"
                    >
                      📖 専用図鑑を開く
                    </button>
                  </div>
                )}
                {MONSTER_CATALOG.map((m) => {
                  const rec = journal.monsters[m.archetype];
                  const discovered = Boolean(rec?.encountered);
                  const defeated = (rec?.defeatedCount || 0) >= 1;
                  return (
                    <div
                      key={m.archetype}
                      data-testid={`journal-monster-entry-${m.archetype}`}
                      onClick={() => setSelectedBestiaryMonster(m.archetype)}
                      className={`p-3.5 rounded-lg border transition cursor-pointer ${
                        discovered
                          ? 'bg-slate-900 border-slate-700 hover:border-amber-400/75'
                          : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-600 opacity-85'
                      }`}
                    >
                      <div className="flex justify-between items-baseline gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-white truncate">
                            {discovered ? m.name : '？？？ (未遭遇モンスター)'}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            階級: {m.rank} · 生息域: {m.habitat}
                            {discovered ? ` · 基準HP ${m.baseHp.toLocaleString()}` : ''}
                          </div>
                        </div>
                        <div className="text-right text-[11px] whitespace-nowrap shrink-0 flex flex-col items-end gap-1">
                          {discovered ? (
                            <span className="text-amber-300 font-semibold">
                              遭遇 {rec.encounterCount} · 討伐 {rec.defeatedCount}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-semibold">未発見</span>
                          )}
                          <button
                            type="button"
                            data-testid={`open-monster-detail-${m.archetype}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBestiaryMonster(m.archetype);
                            }}
                            className={`px-2 py-0.5 rounded border text-[10px] font-extrabold cursor-pointer transition ${
                              defeated
                                ? 'bg-emerald-500/20 border-emerald-400/75 text-emerald-200 hover:bg-emerald-500/30'
                                : 'bg-slate-800 border-slate-600 text-amber-200 hover:bg-slate-700'
                            }`}
                          >
                            {defeated ? '🔍 弱点・部位詳細 (解析済)' : '🔒 詳細を見る (討伐で解析)'}
                          </button>
                        </div>
                      </div>

                      {discovered ? (
                        <div className="mt-2 pt-2 border-t border-slate-800/90 space-y-1 text-[11px]">
                          <p className="text-slate-200">{m.summary}</p>
                          <p className="text-sky-300">攻略メモ: {m.tactics}</p>
                          <div className="flex flex-wrap justify-between gap-2 text-slate-400 pt-0.5">
                            <span className="text-emerald-400">主な戦利品: {m.drops}</span>
                            <span>
                              初遭遇: {rec.firstSeenAt}
                              {rec.partsBrokenCount > 0
                                ? ` · 部位破壊 ${rec.partsBrokenCount}回`
                                : ''}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 pt-2 border-t border-slate-800/70 text-[11px] text-slate-400">
                          フィールドや迷宮を探索して接近・交戦すると生態が解放され、討伐すると弱点属性と部位破壊タイプが判明します。
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedBestiaryMonster && (
                <MonsterDetailPopup
                  archetype={selectedBestiaryMonster}
                  journal={journal}
                  onSelectArchetype={setSelectedBestiaryMonster}
                  onClose={() => setSelectedBestiaryMonster(null)}
                  onSummonRaidBoss={onSummonRaidBoss}
                />
              )}
            </div>
          )}

          {/* Tab 3: Collected Item Compendium */}
          {journalTab === 'items' && (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex flex-wrap gap-1 mb-2.5 shrink-0">
                {[
                  { id: 'all' as const, label: 'すべて' },
                  { id: 'material' as const, label: '採取素材' },
                  { id: 'craft' as const, label: '料理・錬金' },
                  { id: 'fish' as const, label: '星見の釣果' },
                  { id: 'treasure' as const, label: '魔石・秘宝' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setJournalItemFilter(cat.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                      journalItemFilter === cat.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="overflow-y-auto space-y-2 pr-1 flex-1 tabular-nums">
                {filteredJournalItems.map((item) => {
                  const rec = journal.items[item.id];
                  const discovered = Boolean(rec?.discovered);
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-lg border flex justify-between items-start gap-3 ${
                        discovered
                          ? 'bg-slate-900 border-slate-700'
                          : 'bg-slate-950/80 border-slate-800/80 opacity-75'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white">
                          {discovered ? item.name : '？？？ (未収集アイテム)'}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {itemCategoryLabel[item.category]} · {item.rarity} · 入手先: {item.source}
                        </div>
                        <div className="text-[11px] text-slate-300 mt-1">
                          {discovered
                            ? item.description
                            : '該当アクティビティで入手すると詳細が日誌に記録されます。'}
                        </div>
                      </div>
                      <div className="text-right shrink-0 text-[11px]">
                        {discovered ? (
                          <>
                            <div className="font-bold text-emerald-400">
                              累計 {rec.totalCollected}個
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {rec.firstObtainedAt}
                            </div>
                          </>
                        ) : (
                          <div className="font-semibold text-slate-500">未収集</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 4: Chronological Adventure Timeline */}
          {journalTab === 'timeline' && (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="overflow-y-auto space-y-1.5 pr-1 flex-1 tabular-nums">
                {journal.timeline.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-8">
                    まだ記録がありません。
                  </div>
                ) : (
                  journal.timeline.map((ev) => {
                    const meta = eventCategoryLabel[ev.category];
                    return (
                      <div
                        key={ev.id}
                        className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg flex justify-between items-baseline gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className={`font-bold mr-2 ${meta.colorClass}`}>
                            [{meta.label}]
                          </span>
                          <span className="text-slate-200">{ev.summary}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap shrink-0">
                          {ev.timestamp}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800 flex justify-between items-center gap-2 shrink-0 text-[11px]">
                <span className="text-slate-400">
                  日誌データはブラウザに自動保存されます
                </span>
                {!confirmJournalReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmJournalReset(true)}
                    className="text-slate-400 hover:text-red-300 px-2 py-1 rounded cursor-pointer whitespace-nowrap"
                  >
                    記録を初期化
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetJournal();
                        setConfirmJournalReset(false);
                      }}
                      className="bg-red-700 hover:bg-red-600 text-white px-2.5 py-1 rounded font-semibold cursor-pointer whitespace-nowrap"
                    >
                      初期化を実行
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmJournalReset(false)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded cursor-pointer whitespace-nowrap"
                    >
                      キャンセル
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 【サンクチュアリ村・会話NPC・買取NPC・深淵ダンジョン転送】 */}
      {activeModal === 'village' && (
        <div
          role="dialog"
          aria-label="サンクチュアリ村・NPC会話・高価買取・ダンジョン転送"
          className="bg-slate-950/95 border border-emerald-400/60 rounded-xl p-5 sm:p-6 w-[520px] max-w-[95vw] shadow-2xl max-h-[80vh] flex flex-col"
        >
          <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0">
            <div>
              <h3 className="font-bold text-base text-emerald-300">
                サンクチュアリ村・NPC交流 &amp; 深淵ダンジョン転送
              </h3>
              <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                所持金: {player.gold.toLocaleString()} G · 保有魔石: {player.stones} 個
              </p>
            </div>
            <button
              type="button"
              aria-label="村ウィンドウを閉じる"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>

          {/* Sub-Tabs: NPC会話 / 買取商セリア / エリア＆ダンジョン移動 */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg mb-3 shrink-0">
            {[
              { id: 'talk' as const, label: '喋るNPC・祝福' },
              { id: 'buyback' as const, label: '高価買取NPC' },
              { id: 'teleport' as const, label: '村・深淵ダンジョン移動' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setVillageTab(tab.id)}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  villageTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sub-Tab 1: Talking NPCs */}
          {villageTab === 'talk' && (
            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {VILLAGE_NPCS.map((npc) => {
                  const active = (selectedNpc?.id || VILLAGE_NPCS[0].id) === npc.id;
                  return (
                    <button
                      key={npc.id}
                      type="button"
                      onClick={() => onSelectNpc(npc)}
                      className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                        active
                          ? 'bg-emerald-950/50 border-emerald-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{npc.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{npc.roleTitle}</div>
                    </button>
                  );
                })}
              </div>

              {(() => {
                const activeNpc = selectedNpc || VILLAGE_NPCS[0];
                return (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="flex justify-between items-baseline">
                      <div>
                        <span className="font-bold text-sm text-amber-300">{activeNpc.name}</span>
                        <span className="text-xs text-slate-400 ml-2">{activeNpc.roleTitle}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        座標 X:{activeNpc.x} Z:{activeNpc.z}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 leading-relaxed">
                      「{activeNpc.greeting}」
                    </div>

                    <div className="space-y-1.5">
                      {activeNpc.dialogues.map((line, i) => (
                        <div
                          key={i}
                          className="text-xs text-slate-300 bg-slate-950/60 border border-slate-800/80 p-2.5 rounded-lg"
                        >
                          ・{line}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onHealAtElder}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        聖堂の祝福を受ける (HP/MP全回復・無料)
                      </button>
                      {activeNpc.type === 'buyback' && (
                        <button
                          type="button"
                          onClick={() => setVillageTab('buyback')}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          買取カウンターを開く
                        </button>
                      )}
                      {activeNpc.type === 'christmas' && (
                        <button
                          type="button"
                          onClick={() => onOpenChristmasModal?.()}
                          className="bg-red-600 hover:bg-red-500 text-white px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          🎄 クリスマスイベント会場を開く
                        </button>
                      )}
                      {activeNpc.type === 'dungeon' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onTeleportZone('dungeon_arena')}
                            className="bg-purple-600 hover:bg-purple-500 text-white px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            🔥 無限階層ボスラッシュへ突入する
                          </button>
                          <button
                            type="button"
                            onClick={() => onResetInfiniteDungeon(false)}
                            className="bg-amber-600 hover:bg-amber-500 text-slate-950 px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            🔄 無限迷宮を第1層にリセット
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Sub-Tab 2: Buyback NPC ('王立買取商セリア') */}
          {villageTab === 'buyback' && (
            <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 tabular-nums">
              <div className="bg-slate-900 border border-pink-500/40 p-3 rounded-lg text-xs text-slate-200">
                <span className="font-bold text-pink-300">王立買取商セリア: </span>
                「採取した素材や精錬魔石を王立商会の特別レートで即座に買い取りますわ！」
              </div>

              {BUYBACK_CATALOG.map((item) => {
                const count =
                  item.category === 'stone' ? player.stones : materials[item.name] || 0;
                return (
                  <div
                    key={item.name}
                    className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex justify-between items-center gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white">
                        {item.name}{' '}
                        <span className="text-emerald-400 font-semibold">(保有: {count}個)</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        買取単価: <span className="text-amber-300 font-bold">{item.unitPrice.toLocaleString()} G</span> · {item.desc}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={count < 1}
                        onClick={() => onBuybackItem(item, false)}
                        className="bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 px-2.5 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        1個売る (+{item.unitPrice} G)
                      </button>
                      <button
                        type="button"
                        disabled={count < 1}
                        onClick={() => onBuybackItem(item, true)}
                        className="bg-pink-600 hover:bg-pink-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-2.5 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        一括売却 (+{(count * item.unitPrice).toLocaleString()} G)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-Tab 3: Fast Travel between Village, Sanctuary Plaza, 30-Floor Underground Labyrinth, and Partitioned Infinite Boss-Rush Dungeon */}
          {villageTab === 'teleport' && (() => {
            const curFloor = player.infiniteFloor || 1;
            const maxFloor = player.highestInfiniteFloor || 1;
            const floorCfg = getInfiniteBossFloorConfig(curFloor);

            const labFloor = player.labyrinthFloor || 1;
            const maxLabFloor = player.highestLabyrinthFloor || 1;
            const labCfg = getLabyrinthFloorConfig(labFloor);
            return (
              <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
                <div className="text-xs text-slate-300 mb-1">
                  広大なエセリア全域（780m×780m）の各拠点、別画面の広大マップ『深淵の地下迷宮（全{LABYRINTH_TOTAL_FLOORS}階層）』、および結界仕切り付きの『無限階層ボスラッシュ迷宮』へ瞬時に転移できます。
                </div>

                {/* Separate 30-Floor Underground Labyrinth Dungeon Card */}
                <div className="bg-gradient-to-r from-cyan-950/95 via-slate-900 to-blue-950/90 border border-cyan-400/70 p-3.5 rounded-xl space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-cyan-400 text-slate-950 text-[10px] font-extrabold mr-2">
                        別画面・広大地下マップ（全{LABYRINTH_TOTAL_FLOORS}階層）
                      </span>
                      <span className="font-extrabold text-sm text-cyan-200">
                        深淵の地下迷宮 B{labFloor}F / 全{LABYRINTH_TOTAL_FLOORS}階層（最高到達 B{maxLabFloor}F · 制覇 {player.labyrinthClearedCount || 0}回）
                      </span>
                    </div>
                    <span className="text-[11px] text-cyan-300 font-mono-num">
                      専用地下領域 X:-195 / Z:-195 (108m×108m)
                    </span>
                  </div>
                  <div className="text-xs text-slate-200">
                    現在階層: <strong className="text-cyan-300">{labCfg.floorTitle}</strong> · 討伐進行:{' '}
                    <strong className="text-amber-300">
                      {labyrinthFloorKills} / {labCfg.guardianCount}体
                    </strong>{' '}
                    (突破報酬: {labCfg.goldReward.toLocaleString()} G + 魔石{labCfg.stoneReward} + 結晶{labCfg.shardReward} + 充実度+{labCfg.fulfillmentReward}pt)
                  </div>
                  <div className="text-[11px] text-cyan-200/90 bg-slate-950/60 border border-cyan-500/30 rounded-lg px-2.5 py-1.5">
                    🪜 各階層（B1F〜B{LABYRINTH_TOTAL_FLOORS}F）は端抜け道のない迷路構造！各階に📦宝箱・⚔️小ボス・🧑‍🌾迷いの村人が配置されており、北奥の階段を登り頂上ポータルから順に攻略できます。
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportZone('labyrinth_realm');
                        onStartLabyrinthFloor(labFloor);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      🕳️ 地下迷宮 B{labFloor}F（別画面マップ）へ突入
                    </button>
                      <button
                        type="button"
                        onClick={() => onResetLabyrinthDungeon(false)}
                        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 text-xs font-bold cursor-pointer"
                      >
                        🔄 地下迷宮をB1Fにリセット
                      </button>
                    </div>
                  </div>

                  {/* Weekly Day-of-Week Schedule Banner */}
                  {(() => {
                    const todayMod = getWeeklyDayModifiers();
                    return (
                      <div
                        data-testid="weekly-day-schedule-card"
                        className="bg-slate-900/95 border border-amber-500/45 p-3 rounded-xl space-y-1.5"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-1.5 text-xs">
                          <span className="font-extrabold text-amber-300">
                            📅 曜日限定スケジュール
                          </span>
                          <span className={`font-bold ${todayMod.accentClass}`}>
                            本日発動中：{todayMod.shortLabel}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
                          {WEEKLY_DAY_SCHEDULE.map((item) => {
                            const isActive =
                              (item.id === 'weekend_gold' && todayMod.isWeekendGoldBoost) ||
                              (item.id === 'mwf_boss_hp' && todayMod.isInfiniteBossHpBoost) ||
                              (item.id === 'tt_labyrinth_atk' && todayMod.isLabyrinthAtkBoost);
                            return (
                              <div
                                key={item.id}
                                className={`p-2 rounded-lg border ${
                                  isActive
                                    ? 'bg-amber-950/35 border-amber-400/80'
                                    : 'bg-slate-950/80 border-slate-800'
                                }`}
                              >
                                <div className={`font-extrabold ${item.accentClass}`}>
                                  {item.daysLabel} {isActive ? '【発動中】' : ''}
                                </div>
                                <div className="text-slate-200 text-[10px] mt-0.5">{item.effect}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Second Labyrinth Dungeon Card (Subterranean Underground Dungeon B1F~B30F) */}
                  {(() => {
                    const secFloor = player.secondLabyrinthFloor || 1;
                    const maxSecFloor = player.highestSecondLabyrinthFloor || 1;
                    const secCfg = getSecondLabyrinthFloorConfig(secFloor);
                    return (
                      <div
                        data-testid="second-labyrinth-teleport-card"
                        className="bg-gradient-to-r from-emerald-950/90 via-slate-900 to-teal-950/85 border border-emerald-400/75 p-3.5 rounded-xl space-y-2"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <span className="px-2 py-0.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-extrabold mr-2">
                              地下ダンジョン・第二迷宮（全{SECOND_LABYRINTH_TOTAL_FLOORS}階層）
                            </span>
                            <span className="font-extrabold text-sm text-emerald-200">
                              🕯️ 地下ダンジョン・第二迷宮 B{secFloor}F / {SECOND_LABYRINTH_TOTAL_FLOORS}F（最高 B{maxSecFloor}F · 制覇 {player.secondLabyrinthClearedCount || 0}回）
                            </span>
                          </div>
                          <span className="text-[11px] text-emerald-300 font-mono-num">
                            専用地下領域 X:245 / Z:-245
                          </span>
                        </div>
                        <div className="text-xs text-slate-200">
                          現在階層: <strong className="text-emerald-300">{secCfg.floorTitle}</strong> · 討伐進行:{' '}
                          <strong className="text-amber-300">
                            {secondLabyrinthFloorKills} / {secCfg.guardianCount}体
                          </strong>{' '}
                          (突破報酬: {secCfg.goldReward.toLocaleString()} G + 魔石{secCfg.stoneReward} + 結晶{secCfg.shardReward})
                        </div>
                        <div className="text-[11px] text-emerald-200/90 bg-slate-950/60 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
                          🕯️ 鍾乳洞・鉄格子監獄・苔むした地下石廊で構成された専用地下ダンジョンマップ！各階層に📦宝箱・⚔️小ボス・🧑‍🌾迷いの村人を配置。
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            data-testid="enter-second-labyrinth-btn"
                            onClick={() => {
                              onTeleportZone('second_labyrinth');
                              onStartSecondLabyrinthFloor?.(secFloor);
                            }}
                            className="px-3.5 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                          >
                            🕯️ 地下ダンジョン(第二迷宮) B{secFloor}F へ突入
                          </button>
                          <button
                            type="button"
                            onClick={() => onResetSecondLabyrinthDungeon?.(false)}
                            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-emerald-400/50 text-emerald-200 text-xs font-bold cursor-pointer"
                          >
                            🔄 第二迷宮をB1Fにリセット
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                {/* Highlighted Infinite Floor Boss-Rush Dungeon Card (With Partition Barrier Notice) */}
                <div className="bg-gradient-to-r from-purple-950/90 via-slate-900 to-rose-950/80 border border-rose-500/60 p-3.5 rounded-xl space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-extrabold mr-2">
                        無限階層ボスラッシュ型（専用仕切り結界完備）
                      </span>
                      <span className="font-extrabold text-sm text-amber-300">
                        深淵の無限階層迷宮（現在 第{curFloor}層 / 最高到達 第{maxFloor}層）
                      </span>
                    </div>
                    <span className="text-[11px] text-rose-200 font-mono-num">
                      隔離結界座標 X:0 / Z:-135
                    </span>
                  </div>
                  <div className="text-xs text-slate-200">
                    階層守護ボス: <strong className="text-rose-300">{floorCfg.bossName}</strong> (HP倍率 ×{floorCfg.hpMultiplier} / 攻撃速度 ×{floorCfg.attackSpeedMultiplier} / 撃破報酬: {floorCfg.goldReward.toLocaleString()} G + 魔石{floorCfg.stoneReward} + 結晶{floorCfg.shardReward})
                  </div>
                  <p className="text-[11px] text-purple-200">
                    🛡️ <strong>専用仕切り結界＆深層ギミック：</strong> アリーナ周囲22.5mを黒曜柱と魔力障壁で隔離！<strong>第10階層〜</strong>高速回避、<strong>第30階層〜</strong>配下召喚、<strong>100階層超過（101F〜100階層毎）</strong>でボスHP×2倍・攻撃速度×1.25倍に強化されます（スキルブックはドロップ対象外）。
                  </p>
                  <div className="bg-slate-950/75 border border-amber-500/40 rounded-lg px-3 py-2 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-amber-300 font-extrabold">👑 ローカル最高記録:</span>
                      {bossRushRanking.bestRecord ? (
                        <span className="font-mono-num text-white font-bold">
                          第{bossRushRanking.bestRecord.clearedFloor}層 撃破 · ⏱️{' '}
                          {formatBossRushDuration(bossRushRanking.bestRecord.clearTimeMs)}
                        </span>
                      ) : (
                        <span className="text-slate-400">まだ記録がありません（第1層突破で自動保存）</span>
                      )}
                    </div>
                    <button
                      type="button"
                      data-testid="village-open-boss-ranking-btn"
                      onClick={onOpenBossRanking}
                      className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/70 text-amber-200 text-[11px] font-extrabold cursor-pointer shrink-0"
                    >
                      🏆 ランキングを見る ({bossRushRanking.records.length}件)
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportZone('dungeon_arena');
                        onStartInfiniteFloor(curFloor);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      🔥 第{curFloor}層ボスラッシュへ突入・召喚
                    </button>
                    <button
                      type="button"
                      data-testid="reset-infinite-dungeon-btn"
                      onClick={() => onResetInfiniteDungeon(false)}
                      className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                      title="現在階層を第1層にリセットし、HP/MP全回復＆第1層ボスを再配置します（最高到達記録は維持）"
                    >
                      🔄 階層リセット (第1層へ戻す)
                    </button>
                    {(curFloor > 1 || maxFloor > 1) && (
                      <button
                        type="button"
                        data-testid="full-reset-infinite-dungeon-btn"
                        onClick={() => onResetInfiniteDungeon(true)}
                        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-rose-500/40 text-rose-200 text-xs font-bold cursor-pointer"
                        title="現在階層と最高到達記録の両方を第1層に完全初期化します"
                      >
                        🗑️ 最高到達記録ごと完全リセット
                      </button>
                    )}
                  </div>
                </div>

                {/* Star-Eclipse Raid Altar Card */}
                <div className="bg-gradient-to-r from-fuchsia-950/90 via-slate-900 to-purple-950/85 border border-fuchsia-500/65 p-3.5 rounded-xl flex flex-wrap justify-between items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-fuchsia-600 text-white text-[10px] font-extrabold">
                        極限レイドボス
                      </span>
                      <span className="font-bold text-xs text-fuchsia-200">
                        {RAID_BOSS_CONFIG.name}（星蝕のレイド祭壇）
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1">
                      X:{RAID_BOSS_CONFIG.arenaCenter.x} / Z:{RAID_BOSS_CONFIG.arenaCenter.z} · HP50%以下で第2形態『星蝕覚醒』移行。報酬 {RAID_BOSS_CONFIG.goldReward.toLocaleString()} G・魔石+{RAID_BOSS_CONFIG.stoneReward}・結晶+{RAID_BOSS_CONFIG.shardReward}・S〜レジェンド装備確定！
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSummonRaidBoss}
                    className="px-3.5 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    🐉 レイドボスへ挑戦
                  </button>
                </div>

                {[
                  {
                    zone: 'village' as const,
                    title: 'サンクチュアリ村（結界保護・安全地帯・NPC拠点）',
                    coords: 'X:-44 / Z:34',
                    desc: '聖堂結界によりモンスターが一切侵入できない安全地帯。村長オルドラン、守備隊長ヴァルド、高価買取商セリアが待機。',
                    btnText: '村の広場へ転移する',
                    color: 'bg-emerald-600 hover:bg-emerald-500 text-white',
                  },
                  {
                    zone: 'plaza' as const,
                    title: 'サンクチュアリ中央聖堂広場 & 星見の泉（初期安全圏）',
                    coords: 'X:0 / Z:4',
                    desc: '初期スポーン地点周辺もモンスターが湧かない安全圏に保護されています。星見の泉で幻影釣りが可能。',
                    btnText: '中央広場へ転移する',
                    color: 'bg-sky-600 hover:bg-sky-500 text-white',
                  },
                  {
                    zone: 'snow_village' as const,
                    title: '❄️ 白銀の雪村・フロストヘイヴン（第二の村・安全地帯）',
                    coords: 'X:155 / Z:145',
                    desc: '南東の白銀雪原に築かれた新たな村。雪村の長バルドル、氷晶商フレイヤ、クリスマスツリーが佇む安息の地。',
                    btnText: '雪村へ転移する',
                    color: 'bg-sky-500 hover:bg-sky-400 text-slate-950',
                  },
                  {
                    zone: 'christmas_plaza' as const,
                    title: '🎄 クリスマスイベント広場（巨大ツリー＆妖精ノエル）',
                    coords: 'X:12 / Z:14',
                    desc: '豪華な巨大クリスマスツリーが輝く聖夜広場。12月24日プレゼント＆サンタクロースボスイベント会場！',
                    btnText: 'ツリー広場へ転移',
                    color: 'bg-red-600 hover:bg-red-500 text-white',
                  },
                  {
                    zone: 'dungeon_gate' as const,
                    title: '深淵の黒曜門（ダンジョン入口・迷宮導師ゼルファ）',
                    coords: 'X:49 / Z:-49',
                    desc: '北東の荒野に聳え立つ古代の黒曜門。迷宮導師ゼルファが待機しています。',
                    btnText: '黒曜門の前へ転移する',
                    color: 'bg-indigo-600 hover:bg-indigo-500 text-white',
                  },
                ].map((dest) => (
                  <div
                    key={dest.zone}
                    className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex justify-between items-center gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">{dest.title}</span>
                        <span className="text-[10px] text-amber-300 font-mono-num">{dest.coords}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{dest.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTeleportZone(dest.zone)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${dest.color}`}
                    >
                      {dest.btnText}
                    </button>
                  </div>
                ))}

                {/* 3 New World Biomes Fast Travel Grid */}
                <div className="bg-slate-900/90 border border-slate-700/80 p-3.5 rounded-xl space-y-2">
                  <div className="text-xs font-extrabold text-amber-300">
                    🗺️ 新規バイオーム・探索転移（新モンスター＆武器持ち精鋭出現）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {WORLD_BIOMES.map((b) => {
                      const zoneKey =
                        b.id === 'frost_tundra'
                          ? ('biome_frost' as const)
                          : b.id === 'volcanic_caldera'
                          ? ('biome_volcano' as const)
                          : ('biome_sakura' as const);
                      const btnColor =
                        b.id === 'frost_tundra'
                          ? 'bg-sky-600 hover:bg-sky-500 text-white'
                          : b.id === 'volcanic_caldera'
                          ? 'bg-orange-600 hover:bg-orange-500 text-white'
                          : 'bg-pink-600 hover:bg-pink-500 text-white';
                      return (
                        <div
                          key={b.id}
                          className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{b.shortLabel}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{b.desc}</div>
                            <div className="text-[10px] text-amber-300/90 font-mono-num mt-0.5">
                              X:{b.center.x} / Z:{b.center.z}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onTeleportZone(zoneKey)}
                            className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-extrabold cursor-pointer ${btnColor}`}
                          >
                            このバイオームへ転移
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 【NEW】Google連携・クラウドセーブ管理＆セーブ時リセマラ・リセット確認ウィンドウ */}
      {activeModal === 'cloudsave' && (() => {
        const fulfillmentInfo = computeFulfillmentInfo(player, stats);
        return (
          <div
            role="dialog"
            aria-label="Google連携・クラウドセーブ＆リセット管理"
            className="bg-slate-950/95 border border-sky-400/70 rounded-xl p-5 sm:p-6 w-[580px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-sky-300">
                  💾 Googleアカウント連携・マルチスロットセーブ ＆ リセマラ・初期化管理
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Googleアカウントのみで簡単連携し、3つのセーブスロットへ冒険データを保存・復元・一括削除して最初からやり直せます。
                </p>
              </div>
              <button
                type="button"
                aria-label="セーブ管理ウィンドウを閉じる"
                onClick={() => {
                  setPendingSaveSlot(null);
                  setConfirmFullDbWipe(false);
                  onCloseModal();
                }}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
              {/* 1. Google-Only Authentication Banner */}
              <div className="bg-slate-900 border border-sky-500/40 p-3.5 rounded-xl flex flex-wrap justify-between items-center gap-3">
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>🔐 Googleアカウント連携ステータス</span>
                    {googleUser ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px]">
                        連携済: {googleUser.displayName || googleUser.email || 'Google冒険者'}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px]">
                        未ログイン（ブラウザ自動保存モード）
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    連携はGoogle認証のみ対応。ログインするとクラウド上のデータベースに3スロット保存・別端末からの続きプレイ・完全データ削除が可能です。
                  </p>
                </div>
                {googleUser ? (
                  <button
                    type="button"
                    onClick={onGoogleLogout}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer shrink-0"
                  >
                    ログアウト
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoogleLogin}
                    className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 shadow"
                  >
                    🌐 Googleでログイン (連携開始)
                  </button>
                )}
              </div>

              {/* 2. Save-Time Reset Confirmation Prompt ("セーブする際にリセットしますかと聞く。たまに最初からしたい人やリセマラ向け") */}
              {pendingSaveSlot !== null && (
                <div
                  role="alertdialog"
                  aria-label="セーブ時のリセット確認"
                  className="bg-gradient-to-r from-amber-950/95 via-slate-900 to-rose-950/95 border-2 border-amber-400 p-4 rounded-xl space-y-2.5 shadow-2xl"
                >
                  <div className="text-xs sm:text-sm font-extrabold text-amber-300">
                    ⚠️ 【スロット {pendingSaveSlot} セーブ前確認】リセットして最初からやり直しますか？
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    現在のステータス（所持金 {player.gold.toLocaleString()} G / 武器 +{player.weaponLv}）のままセーブしますか？<br />
                    それとも<strong>データをリセット（初期化）して最初から・リセマラ用として新規セーブ</strong>しますか？
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSaveToSlot(pendingSaveSlot, false);
                        setPendingSaveSlot(null);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      💾 いいえ、現在の進行状態のままセーブする
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveToSlot(pendingSaveSlot, true);
                        setPendingSaveSlot(null);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      🎲 はい、リセットして最初から（リセマラ初期化）セーブする
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingSaveSlot(null)}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      キャンセル
                    </button>
                  </div>
                </div>
              )}

              {/* 3. Three Save Slots List */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-200">
                    ◆ セーブデータスロット一覧（全3スロット）
                  </span>
                  {isCloudSyncing && (
                    <span className="text-[11px] text-sky-300 animate-pulse">
                      データ同期中...
                    </span>
                  )}
                </div>

                {[1, 2, 3].map((slotIdx) => {
                  const saved = cloudSlots.find((s) => s.slotIndex === slotIdx);
                  return (
                    <div
                      key={slotIdx}
                      className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-wrap sm:flex-nowrap justify-between items-center gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-300 text-[10px] font-extrabold">
                            SLOT {slotIdx}
                          </span>
                          <span className="font-bold text-xs text-white truncate">
                            {saved ? saved.slotName : '（空きスロット・未保存）'}
                          </span>
                        </div>
                        {saved ? (
                          <div className="text-[11px] text-slate-300 font-mono-num mt-1">
                            Gold: <strong className="text-amber-300">{saved.gold.toLocaleString()} G</strong> · 武器: +{saved.weaponLv} ({saved.weaponRarity.toUpperCase()}) · 無限迷宮: 第{saved.infiniteFloor}層 · 地下迷宮: B{saved.labyrinthFloor}F · 充実度: {saved.fulfillmentPts}pt
                            <div className="text-[10px] text-slate-500">
                              最終保存: {saved.updatedAt}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500 mt-1">
                            「セーブする」を押すと現在の冒険データ（またはリセット後の初期状態）を記録できます。
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPendingSaveSlot(slotIdx)}
                          className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                        >
                          💾 セーブする
                        </button>
                        <button
                          type="button"
                          disabled={!saved}
                          onClick={() => onLoadFromSlot(slotIdx)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs cursor-pointer"
                        >
                          📂 ロード
                        </button>
                        {saved && (
                          <button
                            type="button"
                            onClick={() => onDeleteSlot(slotIdx)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/80 text-rose-300 font-bold text-xs cursor-pointer"
                            title="このスロットのセーブデータを削除"
                          >
                            削除
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4. Quick Reroll Reset & Full Database Delete Section */}
              <div className="bg-slate-900/90 border border-rose-500/40 p-3.5 rounded-xl space-y-2.5">
                <div className="text-xs font-bold text-rose-300">
                  🔄 リセマラ向け即時リセット ＆ データベース完全削除（一からやり直す）
                </div>
                <p className="text-[11px] text-slate-300">
                  「ガチャを最初から引き直したい（リセマラ）」「データベースの保存データもすべて消去して完全に一から新しい生活をスタートしたい」場合は以下から選択できます。
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onImmediateRerollReset}
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                  >
                    🎲 今すぐリセマラ・最初からリセット (初期資金＆魔石で再スタート)
                  </button>

                  {!confirmFullDbWipe ? (
                    <button
                      type="button"
                      onClick={() => setConfirmFullDbWipe(true)}
                      className="px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-extrabold text-xs cursor-pointer"
                    >
                      🗑️ データベースを完全削除して一から始める
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-rose-950 border border-rose-400 px-2.5 py-1.5 rounded-lg">
                      <span className="text-[11px] text-rose-200 font-bold">
                        全スロット・店舗データを完全消去しますか？
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onWipeDatabaseAndReset();
                          setConfirmFullDbWipe(false);
                        }}
                        className="px-2.5 py-1 rounded bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-[11px] cursor-pointer"
                      >
                        完全削除を実行
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmFullDbWipe(false)}
                        className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[11px] cursor-pointer"
                      >
                        戻る
                      </button>
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 font-mono-num">
                  現在のキャラクター状態: Gold {player.gold.toLocaleString()} G · 武器 +{player.weaponLv} · 充実ランク Lv.{fulfillmentInfo.rankLevel} ({fulfillmentInfo.rankTitle})
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【NEW】専用 モンスター図鑑モーダル (Monster Bestiary) */}
      {activeModal === 'bestiary' && (() => {
        const discoveredCount = MONSTER_CATALOG.filter(
          (m) => journal.monsters[m.archetype]?.encountered
        ).length;
        const filteredBestiary = MONSTER_CATALOG.filter((m) =>
          bestiaryFilter === 'all' ? true : m.category === bestiaryFilter
        );
        const pct = Math.round((discoveredCount / MONSTER_CATALOG.length) * 100);
        return (
          <div
            role="dialog"
            aria-label="モンスター図鑑"
            data-testid="monster-bestiary-modal"
            className="relative bg-slate-950/95 border border-amber-400/70 rounded-xl p-5 sm:p-6 w-[620px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-amber-300">
                  📖 エセリア・モンスター図鑑 (発見 {discoveredCount} / {MONSTER_CATALOG.length}種 · {pct}%)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  累計討伐 {journal.lifetime.totalKills}体 · ボス討伐 {journal.lifetime.totalBossesSlain}体 · 部位破壊 {journal.lifetime.totalPartBreaks}回 · カード選択で弱点属性・部位破壊詳細を表示
                </p>
              </div>
              <button
                type="button"
                aria-label="モンスター図鑑を閉じる"
                onClick={() => {
                  setSelectedBestiaryMonster(null);
                  onCloseModal();
                }}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            {/* Completion Bar & Category Filter */}
            <div className="space-y-2.5 mb-3 shrink-0">
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-amber-400 transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                {[
                  { id: 'all' as const, label: 'すべて' },
                  { id: 'field' as const, label: '平原モンスター' },
                  { id: 'dungeon' as const, label: '迷宮・無限層' },
                  { id: 'boss' as const, label: 'ワールド/レイド' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedBestiaryMonster(null);
                      setBestiaryFilter(tab.id);
                    }}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition cursor-pointer truncate ${
                      bestiaryFilter === tab.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bestiary Cards */}
            <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 tabular-nums">
              {filteredBestiary.map((m) => {
                const rec = journal.monsters[m.archetype];
                const discovered = Boolean(rec?.encountered);
                const defeated = (rec?.defeatedCount || 0) >= 1;
                const isRaid = m.archetype === 'raid_boss';
                const rankBadgeClass =
                  m.rank === '極限レイド'
                    ? 'bg-fuchsia-500/20 border-fuchsia-400/70 text-fuchsia-300'
                    : m.rank === '神話級ボス'
                    ? 'bg-rose-500/20 border-rose-400/70 text-rose-300'
                    : m.rank === '強敵'
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-300'
                    : m.rank === '精鋭'
                    ? 'bg-sky-500/20 border-sky-400/70 text-sky-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300';

                return (
                  <div
                    key={m.archetype}
                    data-testid={`bestiary-entry-${m.archetype}`}
                    onClick={() => setSelectedBestiaryMonster(m.archetype)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      discovered
                        ? isRaid
                          ? 'bg-gradient-to-r from-fuchsia-950/60 via-slate-900 to-slate-900 border-fuchsia-500/60 hover:border-amber-400'
                          : 'bg-slate-900 border-slate-700 hover:border-amber-400/80'
                        : 'bg-slate-950/85 border-slate-800/90 hover:border-slate-600 opacity-85'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rankBadgeClass}`}>
                            {m.rank}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-white">
                            {discovered ? m.name : `？？？ (${m.rank}・未遭遇)`}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          出現場所: {m.habitat}
                          {discovered ? ` · 基準HP ${m.baseHp.toLocaleString()}` : ''}
                        </div>
                      </div>
                      <div className="text-right text-[11px] shrink-0 flex flex-col items-end gap-1">
                        {discovered ? (
                          <div className="font-bold text-amber-300">
                            遭遇 {rec.encounterCount} / 討伐 {rec.defeatedCount}
                          </div>
                        ) : (
                          <div className="font-semibold text-slate-500">未発見</div>
                        )}
                        <button
                          type="button"
                          data-testid={`bestiary-detail-btn-${m.archetype}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBestiaryMonster(m.archetype);
                          }}
                          className={`px-2 py-0.5 rounded border text-[10px] font-extrabold cursor-pointer transition ${
                            defeated
                              ? 'bg-emerald-500/20 border-emerald-400/75 text-emerald-200 hover:bg-emerald-500/30'
                              : 'bg-slate-800 border-slate-600 text-amber-200 hover:bg-slate-700'
                          }`}
                        >
                          {defeated ? '🔍 弱点・部位詳細' : '🔒 討伐で弱点判明'}
                        </button>
                      </div>
                    </div>

                    {discovered ? (
                      <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 text-[11px]">
                        <p className="text-slate-200">{m.summary}</p>
                        <p className="text-amber-300">
                          {defeated
                            ? `弱点 / 特効: ${m.weakness}`
                            : '弱点属性・部位破壊タイプ: 🔒 1体討伐すると詳細ポップアップで判明'}
                        </p>
                        <p className="text-sky-300">討伐攻略: {m.tactics}</p>
                        <div className="flex flex-wrap justify-between items-center gap-2 pt-0.5">
                          <span className="text-emerald-400">戦利品: {m.drops}</span>
                          <span className="text-slate-400">
                            初遭遇: {rec.firstSeenAt}
                            {rec.partsBrokenCount > 0
                              ? ` · 部位破壊 ${rec.partsBrokenCount}回`
                              : ''}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap justify-between items-center gap-2 text-[11px]">
                        <span className="text-slate-400">
                          ヒント: {m.habitat} で交戦すると生態が登録され、討伐すると弱点属性と部位破壊タイプが判明します。
                        </span>
                        {isRaid && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSummonRaidBoss();
                            }}
                            className="px-2.5 py-1 rounded bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-[10px] cursor-pointer shrink-0"
                          >
                            🐉 レイド祭壇へ挑む
                          </button>
                        )}
                      </div>
                    )}

                    {discovered && isRaid && (
                      <div className="mt-2 pt-2 border-t border-fuchsia-500/30 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSummonRaidBoss();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-extrabold text-[11px] cursor-pointer"
                        >
                          🐉 レイドボスへ再戦する
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedBestiaryMonster && (
              <MonsterDetailPopup
                archetype={selectedBestiaryMonster}
                journal={journal}
                catalogOrder={filteredBestiary.map((m) => m.archetype)}
                onSelectArchetype={setSelectedBestiaryMonster}
                onClose={() => setSelectedBestiaryMonster(null)}
                onSummonRaidBoss={onSummonRaidBoss}
              />
            )}
          </div>
        );
      })()}

      {/* 【専用画面】装備・剣ガチャ（11段階レアリティ鑑定 & 獲得バッグ管理） */}
      {activeModal === 'gacha' && (() => {
        const bagItems = player.equipmentBag || [];
        const shards = player.equipShards || 0;
        const normalCost = getEquipmentGachaCost(false, difficulty);
        const highCost = getEquipmentGachaCost(true, difficulty);
        const normalProbs = getRarityProbabilities('elite');
        const highProbs = getRarityProbabilities('boss');

        return (
          <div
            role="dialog"
            aria-label="装備・剣ガチャ（11段階レアリティ鑑定）"
            data-testid="equipment-gacha-modal"
            className="bg-slate-950/95 border border-amber-400/70 rounded-xl p-4 sm:p-5 w-[660px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-amber-300">
                  🔮 装備・剣ガチャ（11段階レアリティ鑑定）
                </h3>
                <p className="text-[11px] text-slate-400 font-mono-num">
                  所持金: <span className="text-amber-300 font-bold">{player.gold.toLocaleString()} G</span> · 精錬魔石: <span className="text-purple-300 font-bold">{player.stones}</span> · 装備結晶: <span className="text-cyan-300 font-bold">{shards} 個</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="装備・剣ガチャを閉じる"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {/* Gacha Draw Cards */}
              <div className="bg-slate-900 border border-amber-500/40 p-3.5 rounded-xl space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    武器・防具・装飾品 11段階レアリティ抽選（難易度連動価格・排出確率明記）
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowProbTable((prev) => !prev)}
                    className="text-[11px] text-sky-300 hover:text-sky-200 underline cursor-pointer"
                  >
                    {showProbTable ? '排出確率表を隠す' : '排出確率表を表示'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    data-testid="gacha-normal-btn"
                    onClick={() => onAppraiseEquipment(false)}
                    className="py-3 px-3.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer text-left transition"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span>⚔️ 通常 装備・剣ガチャ</span>
                      <span className="font-mono-num text-amber-200">
                        {normalCost.goldCost.toLocaleString()} G + 魔石{normalCost.stoneCost}
                      </span>
                    </div>
                    <div className="text-[10px] font-normal text-sky-100 mt-1">
                      剣・防具・装飾品をE〜レジェンドからランダム鑑定
                    </div>
                  </button>
                  <button
                    type="button"
                    data-testid="gacha-mythic-btn"
                    onClick={() => onAppraiseEquipment(true)}
                    className="py-3 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer text-left transition"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span>✨ 神話覚醒 装備・剣ガチャ</span>
                      <span className="font-mono-num text-slate-950">
                        {highCost.goldCost.toLocaleString()} G + 魔石{highCost.stoneCost}
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-slate-900 mt-1">
                      【Aランク以上100%確定】SSS〜レジェンド排出率大幅UP！
                    </div>
                  </button>
                </div>

                {showProbTable && (
                  <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-[10px] text-slate-400 mb-1.5 flex justify-between">
                      <span>レアリティ別 排出確率</span>
                      <span className="text-amber-300">通常ガチャ / 神話覚醒ガチャ</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                      {EQUIPMENT_RARITIES.map((r, i) => {
                        const isSubOne = (normalProbs[i]?.rawPercent ?? 1) < 1;
                        return (
                          <div
                            key={r.id}
                            className={`flex items-center justify-between bg-slate-900/90 px-2 py-1 rounded border text-[10px] ${
                              isSubOne ? 'border-amber-500/50 bg-amber-950/20' : 'border-slate-800/80'
                            }`}
                          >
                            <div className="flex items-center gap-1 min-w-0">
                              <span className={`px-1.5 py-0.2 rounded border text-[9px] font-extrabold ${r.badgeClass}`}>
                                {r.label}
                              </span>
                              {isSubOne && (
                                <span className="text-[8px] font-bold text-amber-300 whitespace-nowrap">
                                  1%未満
                                </span>
                              )}
                            </div>
                            <span className="font-mono-num text-slate-300 shrink-0">
                              {normalProbs[i].percent}% /{' '}
                              <strong className="text-amber-300">{highProbs[i].percent}%</strong>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Equipment Bag Preview right inside Gacha screen */}
              <div className="bg-slate-900/85 border border-slate-800 p-3 rounded-xl">
                <div className="flex flex-wrap justify-between items-center text-xs mb-2 gap-2">
                  <span className="font-bold text-slate-200">
                    獲得済み装備バッグ ({bagItems.length} / 24)
                  </span>
                  {bagItems.length > 0 && (
                    <button
                      type="button"
                      onClick={onDismantleAllLow}
                      className="px-2.5 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-400/50 text-cyan-200 text-[10px] font-bold cursor-pointer"
                    >
                      💎 Aランク以下を一括分解して結晶化
                    </button>
                  )}
                </div>

                {bagItems.length === 0 ? (
                  <div className="text-center py-5 text-xs text-slate-400">
                    バッグ内の予備装備はありません。上のガチャで武器や装備を鑑定してみましょう！
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {bagItems.map((item) => {
                      const rInfo = getEquipmentRarityInfo(item.rarity);
                      const slotLabel = getEquipmentSlotLabel(item.slot);
                      return (
                        <div
                          key={item.id}
                          className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-2 bg-slate-950/90 border border-slate-800 px-3 py-2 rounded-lg text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] text-slate-400">[{slotLabel}]</span>
                              <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${rInfo.badgeClass}`}>
                                {rInfo.label}
                              </span>
                              <span className="font-bold text-white truncate">{item.baseName}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono-num mt-0.5">
                              ATK+{item.atkBonus} · 会心+{item.critBonus}% · HP+{item.maxHpBonus} · MP+{item.maxMpBonus}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEquipBagItem(item)}
                              className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] cursor-pointer"
                            >
                              装着
                            </button>
                            <button
                              type="button"
                              onClick={() => onDismantleItem(item)}
                              className="px-2 py-1 rounded bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-[10px] cursor-pointer"
                            >
                              分解 (結晶+{Math.max(1, (rInfo.rankIndex + 1) * 2)})
                            </button>
                            <button
                              type="button"
                              onClick={() => onSellBagItem(item)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-[10px] cursor-pointer"
                            >
                              売却 (+{item.sellValue.toLocaleString()}G)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【持ち物・所持数一覧】ゲットした装備・モンスタードロップ品の所持個数・ソート・絞り込みメニュー */}
      {activeModal === 'inventory' && (
        <InventoryPanel
          player={player}
          materials={materials}
          fishCounts={fishCounts}
          journal={journal}
          onCloseModal={onCloseModal}
          onEquipBagItem={onEquipBagItem}
          onDismantleItem={onDismantleItem}
          onDismantleAllLow={onDismantleAllLow}
          onSellBagItem={onSellBagItem}
          onUseCombatItem={onUseCombatItem}
          onBuybackItem={onBuybackItem}
          onSaveEquipmentPreset={onSaveEquipmentPreset}
          onApplyEquipmentPreset={onApplyEquipmentPreset}
          onUpdateAutoSellSettings={onUpdateAutoSellSettings}
          onExecuteAutoSell={onExecuteAutoSell}
          onToggleLockEquipment={onToggleLockEquipment}
          onEquipBestGear={onEquipBestGear}
          onLearnSkillBook={onLearnSkillBook}
        />
      )}

      {/* 【スキルチェンジ・スキル強化・スキルブック】4枠スキル入替 & レベル強化 & 習得パネル */}
      {activeModal === 'skills' && (
        <SkillPanel
          player={player}
          onCloseModal={onCloseModal}
          onChangeSkillSlot={onChangeSkillSlot}
          onEnhanceSkill={onEnhanceSkill}
          onLearnSkillBook={onLearnSkillBook}
        />
      )}

      {/* 【転職神殿】Lv.50以上解放 */}
      {activeModal === 'job' && (
        <div
          role="dialog"
          aria-label="転職神殿"
          data-testid="job-change-modal"
          className="bg-slate-950/95 border border-amber-400/70 rounded-xl p-5 w-[540px] max-w-[95vw] max-h-[86vh] flex flex-col shadow-2xl"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3 shrink-0">
            <div>
              <h3 className="font-bold text-base text-amber-300">
                👑 聖堂転職神殿（条件: Lv.{ADVANCED_CONTENT_UNLOCK_LV}以上）
              </h3>
              <p className="text-[11px] text-slate-400">
                現在職業: <strong className="text-white">{player.job}</strong> (Lv.{player.level})
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>
          <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
            {player.level < ADVANCED_CONTENT_UNLOCK_LV && (
              <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/60 text-xs text-rose-200 font-bold">
                🔒 上級職への転職はプレイヤー Lv.{ADVANCED_CONTENT_UNLOCK_LV} 以上で解放されます（あと Lv.{ADVANCED_CONTENT_UNLOCK_LV - player.level}）。
              </div>
            )}
            {PLAYER_JOB_DEFINITIONS.map((j) => {
              const unlocked = player.level >= j.requiredLevel;
              const isCurrent = player.job === j.name;
              return (
                <div
                  key={j.id}
                  className={`p-3 rounded-xl border flex flex-wrap justify-between items-center gap-2 ${
                    isCurrent
                      ? 'bg-amber-950/40 border-amber-400'
                      : unlocked
                      ? 'bg-slate-900 border-slate-700'
                      : 'bg-slate-950 border-slate-800 opacity-75'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{j.name}</span>
                      <span className="text-[10px] text-amber-300 font-mono-num">
                        ATK×{j.atkMult} · 会心+{j.critBonus}% · HP+{j.hpBonus} · MP+{j.mpBonus}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">{j.desc}</div>
                  </div>
                  <button
                    type="button"
                    data-testid={`job-select-${j.id}`}
                    disabled={!unlocked || isCurrent}
                    onClick={() => onChangePlayerJob(j.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 ${
                      isCurrent
                        ? 'bg-emerald-700 text-white'
                        : unlocked
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isCurrent ? '現在の職業' : unlocked ? '転職する' : `要Lv.${j.requiredLevel}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 【コロシアム】Lv.50以上解放 Wave制ボス挑戦 */}
      {activeModal === 'colosseum' && (() => {
        const curChallenge = COLOSSEUM_CHALLENGES.find((c) => c.wave === coloWave) || COLOSSEUM_CHALLENGES[0];
        const unlocked = player.level >= ADVANCED_CONTENT_UNLOCK_LV;
        const playerAtk = computeTotalAtk(player);
        const startColo = (ch: typeof curChallenge) => {
          setColoWave(ch.wave);
          setColoEnemyMaxHp(ch.enemyHp);
          setColoEnemyHp(ch.enemyHp);
          setColoPlayerHp(player.maxHp);
          setColoInBattle(true);
          setColoLog(`🏟️ ${ch.title}『${ch.enemyName}』が出現！`);
        };
        const strikeColo = (mult: number, healPct = 0) => {
          if (!coloInBattle) return;
          const dmg = Math.round(playerAtk * mult * (1 + (Math.random() < computeTotalCrit(player) / 100 ? 0.5 : 0)));
          const nextE = Math.max(0, coloEnemyHp - dmg);
          const healed = healPct > 0 ? Math.round(player.maxHp * healPct) : 0;
          if (nextE <= 0) {
            setColoEnemyHp(0);
            setColoInBattle(false);
            setColoLog(`🎉 勝利！『${curChallenge.enemyName}』を撃破し報酬を獲得！`);
            onCompleteColosseumWave(curChallenge.wave);
            return;
          }
          const nextP = Math.max(0, Math.min(player.maxHp, coloPlayerHp + healed) - curChallenge.enemyAtk);
          setColoEnemyHp(nextE);
          if (nextP <= 0) {
            setColoPlayerHp(0);
            setColoInBattle(false);
            setColoLog('💥 敗北…装備強化や料理バフを整えて再挑戦しよう！');
          } else {
            setColoPlayerHp(nextP);
            setColoLog(`⚔️ 敵に ${dmg.toLocaleString()} DMG！${healed > 0 ? ` / HP+${healed}回復` : ''} (反撃 -${curChallenge.enemyAtk})`);
          }
        };
        return (
          <div
            role="dialog"
            aria-label="コロシアム"
            data-testid="colosseum-modal"
            className="bg-slate-950/95 border border-rose-500/70 rounded-xl p-5 w-[560px] max-w-[95vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-rose-300">
                  🏟️ エセリア大コロシアム（条件: Lv.{ADVANCED_CONTENT_UNLOCK_LV}以上）
                </h3>
                <p className="text-[11px] text-slate-400 font-mono-num">
                  最高制覇Wave: {player.colosseumBestWave || 0}/5 · 通算制覇: {player.colosseumClears || 0}回
                </p>
              </div>
              <button type="button" onClick={onCloseModal} className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer">
                閉じる [Esc]
              </button>
            </div>
            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {!unlocked && (
                <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/60 text-xs text-rose-200 font-bold">
                  🔒 コロシアムはプレイヤー Lv.{ADVANCED_CONTENT_UNLOCK_LV} 以上で開放されます（現在 Lv.{player.level}）。
                </div>
              )}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5 tabular-nums">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-rose-300">{curChallenge.enemyName}</span>
                  <span className="text-slate-200">{coloEnemyHp.toLocaleString()} / {coloEnemyMaxHp.toLocaleString()}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-rose-500 transition-all" style={{ width: `${Math.round((coloEnemyHp / coloEnemyMaxHp) * 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-300">あなたのHP ({player.job})</span>
                  <span className="text-slate-200">{coloPlayerHp.toLocaleString()} / {player.maxHp.toLocaleString()}</span>
                </div>
                <div className="text-[11px] text-amber-200 bg-slate-950 border border-slate-800 rounded p-2">{coloLog}</div>
                {coloInBattle ? (
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => strikeColo(1.5)} className="py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer">⚔️ 聖剣連撃</button>
                    <button type="button" onClick={() => strikeColo(2.4)} className="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer">💥 星辰奥義</button>
                    <button type="button" onClick={() => strikeColo(0.7, 0.3)} className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">✨ 聖光回復</button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => startColo(curChallenge)}
                    className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-extrabold cursor-pointer"
                  >
                    {unlocked ? `⚔️ ${curChallenge.title} に挑戦する！` : `要 Lv.${ADVANCED_CONTENT_UNLOCK_LV}`}
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {COLOSSEUM_CHALLENGES.map((c) => (
                  <button
                    key={c.wave}
                    type="button"
                    disabled={coloInBattle}
                    onClick={() => {
                      setColoWave(c.wave);
                      setColoEnemyMaxHp(c.enemyHp);
                      setColoEnemyHp(c.enemyHp);
                      setColoPlayerHp(player.maxHp);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border flex justify-between items-center text-xs cursor-pointer ${
                      coloWave === c.wave ? 'bg-rose-950/40 border-rose-400' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{c.title}</div>
                      <div className="text-[10px] text-slate-400">HP {c.enemyHp.toLocaleString()} · 報酬: {c.rewardGold.toLocaleString()}G / +{c.rewardExp} EXP / {c.rewardRelicName}×2</div>
                    </div>
                    <span className="text-[10px] text-amber-300 font-bold shrink-0">選択</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【闘技場】Lv.50以上解放 1v1決闘ランキング */}
      {activeModal === 'arena' && (() => {
        const target = ARENA_DUELISTS.find((d) => d.id === arenaTargetId) || ARENA_DUELISTS[0];
        const unlocked = player.level >= ADVANCED_CONTENT_UNLOCK_LV;
        const playerAtk = computeTotalAtk(player);
        const startDuel = (d: typeof target) => {
          setArenaTargetId(d.id);
          setArenaEnemyMaxHp(d.hp);
          setArenaEnemyHp(d.hp);
          setArenaPlayerHp(player.maxHp);
          setArenaGuard(false);
          setArenaInDuel(true);
          setArenaLog(`⚔️ 決闘開始！ Rank.${d.rank}『${d.name}』と対峙！`);
        };
        const actionDuel = (mode: 'strike' | 'parry' | 'burst') => {
          if (!arenaInDuel) return;
          const mult = mode === 'burst' ? 2.5 : mode === 'parry' ? 0.9 : 1.5;
          const dmg = Math.round(playerAtk * mult * (Math.random() < computeTotalCrit(player) / 100 ? 1.5 : 1));
          const nextE = Math.max(0, arenaEnemyHp - dmg);
          if (nextE <= 0) {
            setArenaEnemyHp(0);
            setArenaInDuel(false);
            setArenaLog(`🏆 決闘勝利！『${target.name}』を討ち果たしました！`);
            onWinArenaDuel(target.id);
            return;
          }
          const incoming = mode === 'parry' ? Math.round(target.atk * 0.25) : target.atk;
          const heal = mode === 'parry' ? Math.round(player.maxHp * 0.15) : 0;
          const nextP = Math.max(0, Math.min(player.maxHp, arenaPlayerHp + heal) - incoming);
          setArenaEnemyHp(nextE);
          setArenaGuard(mode === 'parry');
          if (nextP <= 0) {
            setArenaPlayerHp(0);
            setArenaInDuel(false);
            setArenaLog('💥 決闘敗北…強化を進めて再挑戦しましょう！');
          } else {
            setArenaPlayerHp(nextP);
            setArenaLog(`${mode === 'parry' ? '🛡️ パリィ反撃！' : '⚔️ 斬撃！'} ${dmg.toLocaleString()} DMG (被ダメ -${incoming}${heal > 0 ? ` / 回復+${heal}` : ''})`);
          }
        };
        return (
          <div
            role="dialog"
            aria-label="闘技場"
            data-testid="arena-modal"
            className="bg-slate-950/95 border border-indigo-400/70 rounded-xl p-5 w-[560px] max-w-[95vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-indigo-300">
                  ⚔️ 栄光の闘技場 1vs1 ランキング決闘（条件: Lv.{ADVANCED_CONTENT_UNLOCK_LV}以上）
                </h3>
                <p className="text-[11px] text-slate-400 font-mono-num">
                  現在Rank: {player.arenaRank || 1} · 通算勝利: {player.arenaWins || 0}勝 {arenaGuard ? '· 防御態勢' : ''}
                </p>
              </div>
              <button type="button" onClick={onCloseModal} className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer">
                閉じる [Esc]
              </button>
            </div>
            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {!unlocked && (
                <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/60 text-xs text-rose-200 font-bold">
                  🔒 闘技場はプレイヤー Lv.{ADVANCED_CONTENT_UNLOCK_LV} 以上で開放されます（現在 Lv.{player.level}）。
                </div>
              )}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2.5 tabular-nums">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-indigo-300">Rank.{target.rank} {target.name} ({target.jobTitle})</span>
                  <span className="text-slate-200">{arenaEnemyHp.toLocaleString()} / {arenaEnemyMaxHp.toLocaleString()}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div className="h-full bg-indigo-500 transition-all" style={{ width: `${Math.round((arenaEnemyHp / arenaEnemyMaxHp) * 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-300">あなたのHP</span>
                  <span className="text-slate-200">{arenaPlayerHp.toLocaleString()} / {player.maxHp.toLocaleString()}</span>
                </div>
                <div className="text-[11px] text-amber-200 bg-slate-950 border border-slate-800 rounded p-2">{arenaLog}</div>
                {arenaInDuel ? (
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => actionDuel('strike')} className="py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer">⚔️ 決闘斬撃</button>
                    <button type="button" onClick={() => actionDuel('parry')} className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">🛡️ パリィ回復</button>
                    <button type="button" onClick={() => actionDuel('burst')} className="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer">⚡ 秘技必殺</button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => startDuel(target)}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-extrabold cursor-pointer"
                  >
                    {unlocked ? `⚔️ Rank.${target.rank} ${target.name} に決闘を挑む！` : `要 Lv.${ADVANCED_CONTENT_UNLOCK_LV}`}
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {ARENA_DUELISTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={arenaInDuel}
                    onClick={() => {
                      setArenaTargetId(d.id);
                      setArenaEnemyMaxHp(d.hp);
                      setArenaEnemyHp(d.hp);
                      setArenaPlayerHp(player.maxHp);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border flex justify-between items-center text-xs cursor-pointer ${
                      arenaTargetId === d.id ? 'bg-indigo-950/40 border-indigo-400' : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">Rank.{d.rank} {d.name} <span className="text-indigo-300 font-normal">({d.jobTitle})</span></div>
                      <div className="text-[10px] text-slate-400">HP {d.hp.toLocaleString()} · 報酬: {d.rewardGold.toLocaleString()}G / +{d.rewardExp} EXP / 勲章+{d.rewardMedals} / {d.rewardRelicName}×2</div>
                    </div>
                    <span className="text-[10px] text-amber-300 font-bold shrink-0">選択</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {activeModal === 'casino' && (
        <CasinoModal
          player={player}
          onClose={onCloseModal}
          onBuyCoins={onBuyCasinoCoins}
          onSellCoins={onSellCasinoCoins}
          onDeductCoinsForKaroPay={onDeductCoinsForKaroPay}
          onClaimCashoutRefund={onClaimCashoutRefund}
          cashoutEnabled={cashoutEnabled}
          isLoggedIn={Boolean(googleUser)}
          loggedInEmail={googleUser?.email ?? null}
          onRequestGoogleLogin={onGoogleLogin}
          onPlaySlot={onPlayCasinoSlot}
          onPlayHighLow={onPlayCasinoHighLow}
          onPlayRoulette={onPlayCasinoRoulette}
          onRedeemPrize={onRedeemCasinoPrize}
        />
      )}

      {/* 【オンラインマルチプレイ】ルーム接続・招待リンク・冒険者合流ロビー */}
      {activeModal === 'multiplayer' && (() => {
        const roomUrl =
          typeof window !== 'undefined'
            ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(multiplayerRoomId)}`
            : `?room=${multiplayerRoomId}`;
        const statusLabel =
          multiplayerStatus === 'connected'
            ? `🟢 オンライン接続中 (${multiplayerLatencyMs ?? '--'}ms)`
            : multiplayerStatus === 'connecting'
            ? '🟡 サーバーへ接続中...'
            : '🟠 再接続中 (自動リトライ)...';
        return (
          <div
            role="dialog"
            aria-label="オンラインマルチプレイ"
            data-testid="multiplayer-modal"
            className="bg-slate-950/95 border border-sky-400/65 rounded-xl p-5 sm:p-6 w-[560px] max-w-[95vw] shadow-2xl max-h-[86vh] flex flex-col"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-sky-300">
                  🌐 オンラインマルチプレイ・ルーム管理
                </h3>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                  <span className="font-bold text-emerald-300">{statusLabel}</span>
                  <span>·</span>
                  <span>ルーム: <strong className="text-amber-300">{multiplayerRoomId}</strong></span>
                  {selfPeerId && <span className="text-slate-500 font-mono-num">({selfPeerId})</span>}
                </div>
              </div>
              <button
                type="button"
                aria-label="マルチプレイウィンドウを閉じる"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
              {/* Invite Link & Refresh */}
              <div className="bg-slate-900 border border-sky-500/40 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-bold text-sky-200">
                    🔗 フレンド招待URL（別タブ・別端末から即合流）
                  </span>
                  <button
                    type="button"
                    onClick={onRefreshServerRooms}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer"
                  >
                    🔄 人数更新
                  </button>
                </div>
                <div className="flex gap-1.5 items-center">
                  <input
                    type="text"
                    readOnly
                    value={roomUrl}
                    className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300 font-mono-num"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(roomUrl).catch(() => {});
                      setCopiedInviteLink(true);
                      setTimeout(() => setCopiedInviteLink(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    {copiedInviteLink ? '✓ コピー済' : 'URLコピー'}
                  </button>
                </div>
              </div>

              {/* Plan 08: Online Co-op Link Buff & One-Tap Quick Stamps */}
              <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                  <span className="font-bold text-emerald-300">
                    🤝 共闘リンクバフ（同室冒険者 {coopLinkBonus.linkedPeers}人連携中）
                  </span>
                  <span className="font-mono-num text-[11px] font-extrabold text-amber-300">
                    EXP +{coopLinkBonus.expBonusPercent}% · Gold +{coopLinkBonus.goldBonusPercent}% · ATK +{coopLinkBonus.atkBonusPercent}%
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  同じルームに他の冒険者がいると自動で共闘バフが発動（最大3人分まで重複）。下のクイックスタンプで現在地ワープ付きコールアウトを送信できます！
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {COOP_QUICK_STAMPS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSendCoopStamp(st)}
                      className="px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-emerald-950/70 border border-slate-700 hover:border-emerald-400/60 text-slate-100 text-[11px] font-bold cursor-pointer transition text-center"
                    >
                      {st.icon} {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preset Rooms & Custom Room Switcher */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5">
                <div className="text-xs font-bold text-amber-300">
                  🚪 チャンネル / ルーム切り替え
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {MULTIPLAYER_ROOMS.map((rm) => {
                    const liveEntry = serverRooms.find((s) => s.roomId === rm.id);
                    const count =
                      rm.id === multiplayerRoomId
                        ? Math.max(remotePeers.length + 1, liveEntry?.playerCount || 1)
                        : liveEntry?.playerCount || 0;
                    const active = multiplayerRoomId === rm.id;
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => onSwitchMultiplayerRoom(rm.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${
                          active
                            ? 'bg-sky-950/60 border-sky-400 text-white'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-200'
                        }`}
                      >
                        <div className="flex justify-between items-center text-xs font-extrabold">
                          <span>{rm.label}</span>
                          <span className="text-[10px] text-emerald-300 font-mono-num">
                            {count}人
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{rm.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customRoomInput.trim()) return;
                    onSwitchMultiplayerRoom(customRoomInput.trim());
                    setCustomRoomInput('');
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={customRoomInput}
                    onChange={(e) => setCustomRoomInput(e.target.value)}
                    placeholder="合言葉・カスタムルームIDを入力 (例: party-777)"
                    className="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    ルーム移動
                  </button>
                </form>
              </div>

              {/* Online Peers in Current Room */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-300">
                    👥 同室オンライン冒険者 ({remotePeers.length + 1}人)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ボス討伐ダメージ・ピン・チャット・エモートがリアルタイム同期されます
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-emerald-500/40 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-emerald-300">
                      ★ {player.name} (あなた) · Lv.{player.level} {player.job}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      ≪{player.activeTitle}≫ · ルーム {multiplayerRoomId}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-emerald-200 text-[10px] font-bold">
                    参加中
                  </span>
                </div>

                {remotePeers.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-400">
                    現在このルームに他のプレイヤーはいません。<br />
                    上の招待URLを共有するか別タブで開くと、リアルタイムで3Dキャラとチャットが同期されます！
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {remotePeers.map((peer) => {
                      const zoneText =
                        peer.zone === 'labyrinth'
                          ? `地下迷宮 B${peer.labyrinthFloor || 1}F`
                          : peer.zone === 'infinite'
                          ? `無限迷宮 第${peer.infiniteFloor || 1}層`
                          : '地上ワールド';
                      return (
                        <div
                          key={peer.id}
                          className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-amber-300 truncate">
                              🛡️ {peer.name} · Lv.{peer.level || 1} {peer.job || '冒険者'}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono-num">
                              {zoneText} (X:{Math.round(peer.x)}, Z:{Math.round(peer.z)})
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onWarpToPeer(peer)}
                              className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold cursor-pointer"
                            >
                              🚀 合流ワープ
                            </button>
                            <button
                              type="button"
                              onClick={() => onInvitePeer(peer.id)}
                              className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold cursor-pointer"
                            >
                              📩 招待通知
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【無限階層ボスラッシュ・ローカルランキング】達成階層＆クリア時間 最高記録ボード */}
      {activeModal === 'boss_ranking' && (() => {
        const best = bossRushRanking.bestRecord;
        const records = bossRushRanking.records;
        const diffLabelMap = Object.fromEntries(
          DIFFICULTY_TIERS.map((d) => [d.id, d.name.split(' ')[0]])
        );
        const formatDate = (iso: string) => {
          try {
            const d = new Date(iso);
            if (Number.isNaN(d.getTime())) return '--';
            return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          } catch {
            return '--';
          }
        };
        return (
          <div
            role="dialog"
            aria-label="無限階層ボスラッシュ・ローカルランキング"
            data-testid="boss-ranking-modal"
            className="bg-slate-950/95 border border-amber-400/70 rounded-xl p-5 sm:p-6 w-[620px] max-w-[96vw] shadow-2xl max-h-[86vh] flex flex-col"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
              <div>
                <h3 className="font-bold text-base text-amber-300">
                  🏆 無限階層ボスラッシュ・ランキング（ローカル最高記録）
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  達成階層（降順）→ クリア時間（昇順）で自動ランク付け・ブラウザへローカル保存
                </p>
              </div>
              <button
                type="button"
                aria-label="ランキングウィンドウを閉じる"
                onClick={() => {
                  setConfirmRankingReset(false);
                  onCloseModal();
                }}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
              {/* Weekly Ranking Reward Card (Starlight Crystals & Exclusive Titles) */}
              <div
                data-testid="boss-ranking-weekly-reward-card"
                className="bg-gradient-to-br from-indigo-950/90 via-slate-900 to-amber-950/55 border-2 border-indigo-400/70 rounded-xl p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-indigo-200">
                        ✨ 週次ランキング報酬（{weeklyBossRushStatus.resetInfo.weekKey}）
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-950/90 border border-indigo-400/40 text-[10px] text-sky-300 font-mono-num">
                        {weeklyBossRushStatus.resetInfo.weekRangeLabel}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-300 mt-0.5 tabular-nums">
                      毎週月曜 0:00 リセット · {weeklyBossRushStatus.resetInfo.remainingText} · 現在所持 星辰の魔晶石:{' '}
                      <strong className="text-cyan-300 font-mono-num">
                        {materials['星辰の魔晶石'] || 0}個
                      </strong>
                    </div>
                  </div>
                  <div className="text-right">
                    {weeklyBossRushStatus.currentWeek.rank ? (
                      <div className="px-2 py-1 rounded-lg bg-amber-950/80 border border-amber-400/70 text-[11px] font-extrabold text-amber-200 font-mono-num">
                        今週 第{weeklyBossRushStatus.currentWeek.rank}位
                        <span className="text-[9px] text-amber-300/80 ml-1">
                          ({weeklyBossRushStatus.currentWeek.source === 'online' ? 'オンライン' : 'ローカル'})
                        </span>
                      </div>
                    ) : (
                      <div className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[10px] font-bold text-slate-400">
                        今週 未ランクイン
                      </div>
                    )}
                  </div>
                </div>

                {/* Previous Week Unclaimed Reward Banner */}
                {weeklyBossRushStatus.previousWeek.canClaim &&
                  weeklyBossRushStatus.previousWeek.tier && (
                    <div className="p-2.5 rounded-lg bg-amber-950/70 border border-amber-400/80 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-amber-100">
                        <div className="font-extrabold text-amber-300">
                          📩 先週 ({weeklyBossRushStatus.previousWeek.weekKey}) 第
                          {weeklyBossRushStatus.previousWeek.rank}位 確定報酬が未受取です！
                        </div>
                        <div className="text-[10px] text-amber-200/90 font-mono-num mt-0.5">
                          星辰の魔晶石 +{weeklyBossRushStatus.previousWeek.pendingCrystals}個 · 精錬魔石 +
                          {weeklyBossRushStatus.previousWeek.pendingStones} · +
                          {weeklyBossRushStatus.previousWeek.pendingGold.toLocaleString()} G · 称号≪
                          {weeklyBossRushStatus.previousWeek.tier.exclusiveTitle}≫
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="claim-prev-weekly-reward-btn"
                        onClick={() => onClaimWeeklyBossRushReward('previous')}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 shadow"
                      >
                        🎁 先週分を受け取る
                      </button>
                    </div>
                  )}

                {/* Current Week Claim Action Row */}
                <div className="p-2.5 rounded-lg bg-slate-950/85 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  {weeklyBossRushStatus.currentWeek.canClaim &&
                  weeklyBossRushStatus.currentWeek.tier ? (
                    <>
                      <div className="min-w-0 flex-1 text-[11px]">
                        <div className="font-extrabold text-emerald-300">
                          {weeklyBossRushStatus.currentWeek.isUpgradeClaim
                            ? `⬆️ 上位ランク到達！${weeklyBossRushStatus.currentWeek.tier.badgeIcon} ${weeklyBossRushStatus.currentWeek.tier.label}（差額受取可能）`
                            : `🎉 ${weeklyBossRushStatus.currentWeek.tier.badgeIcon} ${weeklyBossRushStatus.currentWeek.tier.label} を獲得可能！`}
                        </div>
                        <div className="text-[10px] text-cyan-200 font-mono-num mt-0.5">
                          星辰の魔晶石 +{weeklyBossRushStatus.currentWeek.pendingCrystals}個 · 精錬魔石 +
                          {weeklyBossRushStatus.currentWeek.pendingStones} · +
                          {weeklyBossRushStatus.currentWeek.pendingGold.toLocaleString()} G · 専用称号≪
                          {weeklyBossRushStatus.currentWeek.tier.exclusiveTitle}≫
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="claim-current-weekly-reward-btn"
                        onClick={() => onClaimWeeklyBossRushReward('current')}
                        className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-amber-400 hover:from-cyan-300 hover:to-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 shadow"
                      >
                        {weeklyBossRushStatus.currentWeek.isUpgradeClaim
                          ? '⬆️ 昇格差額を受け取る'
                          : '🎁 週次報酬を受け取る'}
                      </button>
                    </>
                  ) : weeklyBossRushStatus.currentWeek.claimedEntry ? (
                    <div className="flex flex-wrap items-center justify-between w-full gap-2 text-[11px]">
                      <span className="text-emerald-300 font-bold">
                        ✓ 今週の週次報酬を受取済（
                        {weeklyBossRushStatus.currentWeek.claimedEntry.claimedMaxRank === 1
                          ? '1位枠・最高ランク達成'
                          : `TOP${weeklyBossRushStatus.currentWeek.claimedEntry.claimedMaxRank}枠 · さらに上位到達で差額受取可`}
                        ）
                      </span>
                      <span className="text-[10px] text-amber-300 font-bold">
                        解放称号: ≪{weeklyBossRushStatus.currentWeek.claimedEntry.unlockedTitle}≫
                      </span>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-300">
                      無限階層ボスラッシュに挑戦し、週間ランキング <strong className="text-amber-300">TOP 10</strong> に入賞すると毎週『<strong className="text-cyan-300">星辰の魔晶石</strong>』と専用称号が受け取れます！
                    </div>
                  )}
                </div>

                {/* Flashy Interactive Preview Stage for Starlight Crystals & Exclusive Title Emblems */}
                <WeeklyRewardPreviewStage
                  player={player}
                  currentTierRank={weeklyBossRushStatus.currentWeek.tier?.maxRank || null}
                  onTriggerPreviewCelebration={onPreviewWeeklyReward}
                />
              </div>

              {/* Plan 07: Local vs Online Scope & Boss Rush vs Santa Category Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl p-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    data-testid="ranking-scope-local"
                    onClick={() => setRankingScope('local')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                      rankingScope === 'local'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    💾 ローカル記録
                  </button>
                  <button
                    type="button"
                    data-testid="ranking-scope-online"
                    onClick={() => {
                      setRankingScope('online');
                      onRefreshOnlineRankings();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                      rankingScope === 'online'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    🌐 オンライン全体
                  </button>
                </div>

                {rankingScope === 'online' && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setRankingCategory('boss_rush')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        rankingCategory === 'boss_rush'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      🔥 無限ボスラッシュ
                    </button>
                    <button
                      type="button"
                      onClick={() => setRankingCategory('santa')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        rankingCategory === 'santa'
                          ? 'bg-red-600 text-white'
                          : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      🎅 サンタボス討伐
                    </button>
                    <button
                      type="button"
                      onClick={onRefreshOnlineRankings}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-[11px] font-bold cursor-pointer"
                    >
                      🔄
                    </button>
                  </div>
                )}
              </div>

              {rankingScope === 'local' ? (
                <>
              {/* Personal Best Spotlight */}
              <div
                data-testid="boss-ranking-best-card"
                className="bg-gradient-to-r from-amber-950/85 via-slate-900 to-rose-950/75 border-2 border-amber-400/75 rounded-xl p-4"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                  <span className="text-xs font-extrabold text-amber-300 tracking-wide">
                    👑 自己最高記録 (PERSONAL BEST)
                  </span>
                  {currentBossRushElapsedMs > 0 && (
                    <span className="px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/70 text-rose-200 text-[10px] font-mono-num font-bold">
                      挑戦中 ⏱️ {formatBossRushDuration(currentBossRushElapsedMs)} (現在 第{player.infiniteFloor || 1}層)
                    </span>
                  )}
                </div>

                {best ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                    <div className="bg-slate-950/85 border border-amber-500/40 rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold">最高達成階層</div>
                      <div className="text-2xl font-extrabold text-amber-300 font-mono-num mt-0.5">
                        第{best.clearedFloor}層
                      </div>
                    </div>
                    <div className="bg-slate-950/85 border border-sky-500/40 rounded-lg p-2.5 text-center">
                      <div className="text-[10px] text-slate-400 font-semibold">クリア時間</div>
                      <div className="text-2xl font-extrabold text-sky-300 font-mono-num mt-0.5">
                        {formatBossRushDuration(best.clearTimeMs)}
                      </div>
                    </div>
                    <div className="bg-slate-950/85 border border-slate-800 rounded-lg p-2.5 text-[11px] space-y-0.5">
                      <div className="font-bold text-white truncate">
                        {best.playerName} (Lv.{best.playerLevel} {best.playerJob})
                      </div>
                      <div className="text-amber-200/90 truncate">⚔️ {best.weaponLabel}</div>
                      <div className="text-slate-400 font-mono-num">
                        難易度: {diffLabelMap[best.difficulty] || best.difficulty} · {formatDate(best.recordedAt)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-300">
                    まだ無限階層ボスラッシュの撃破記録がありません。<br />
                    アリーナへ突入して第1層ボスを撃破すると、達成階層とクリア時間が自動でランキングに登録されます！
                  </div>
                )}
              </div>

              {/* Ranked Records List */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-200">
                    📊 ローカル歴代ランキング TOP {Math.max(records.length, 1)}（最大20件保存）
                  </span>
                  <span className="text-[10px] text-slate-400">
                    同階層はクリア時間が速い記録が上位
                  </span>
                </div>

                {records.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">
                    記録なし — 無限階層ボスラッシュに挑戦して1位を目指しましょう！
                  </div>
                ) : (
                  <div className="space-y-1.5" data-testid="boss-ranking-list">
                    {records.map((rec, idx) => {
                      const rankNum = idx + 1;
                      const medal =
                        rankNum === 1 ? '🥇' : rankNum === 2 ? '🥈' : rankNum === 3 ? '🥉' : `#${rankNum}`;
                      const isCurrentRun = currentBossRushRunId === rec.id;
                      return (
                        <div
                          key={rec.id}
                          className={`p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-xs transition ${
                            rankNum === 1
                              ? 'bg-amber-950/35 border-amber-400/65'
                              : isCurrentRun
                              ? 'bg-sky-950/40 border-sky-400/60'
                              : 'bg-slate-950/90 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span
                              className={`w-8 text-center font-extrabold font-mono-num shrink-0 ${
                                rankNum === 1
                                  ? 'text-base text-amber-300'
                                  : rankNum === 2
                                  ? 'text-sm text-slate-200'
                                  : rankNum === 3
                                  ? 'text-sm text-orange-300'
                                  : 'text-xs text-slate-400'
                              }`}
                            >
                              {medal}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-extrabold text-amber-300 font-mono-num">
                                  第{rec.clearedFloor}層達成
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-sky-950 border border-sky-500/40 text-sky-200 font-mono-num text-[10px] font-bold">
                                  ⏱️ {formatBossRushDuration(rec.clearTimeMs)}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px]">
                                  {diffLabelMap[rec.difficulty] || rec.difficulty}
                                </span>
                                {isCurrentRun && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-400/60 text-emerald-300 text-[9px] font-bold">
                                    今回の挑戦
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                {rec.playerName} · Lv.{rec.playerLevel} {rec.playerJob} · ⚔️ {rec.weaponLabel}
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono-num shrink-0">
                            {formatDate(rec.recordedAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
                </>
              ) : (
                <div className="bg-slate-900 border border-sky-500/40 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                    <span className="font-bold text-sky-300">
                      {rankingCategory === 'boss_rush'
                        ? onlineBossRushPeriod === 'weekly'
                          ? `📅 今週のオンライン週間ランキング (${weeklyBossRushStatus.resetInfo.weekKey})`
                          : '🌐 オンライン歴代全体・無限ボスラッシュ TOP 50'
                        : '🎅 オンライン全体・サンタボス討伐数 TOP 30'}
                    </span>
                    {rankingCategory === 'boss_rush' ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setOnlineBossRushPeriod('weekly')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                            onlineBossRushPeriod === 'weekly'
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          📅 今週（報酬対象）
                        </button>
                        <button
                          type="button"
                          onClick={() => setOnlineBossRushPeriod('all_time')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                            onlineBossRushPeriod === 'all_time'
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          👑 歴代全体
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400">
                        撃破時に自動でサーバーへ送信・共有されます
                      </span>
                    )}
                  </div>
                  {onlineRankingLoading && (
                    <div className="py-5 text-center text-xs text-sky-300">
                      オンラインランキングを取得中...
                    </div>
                  )}
                  {onlineRankingError && (
                    <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                      {onlineRankingError}
                    </div>
                  )}
                  {!onlineRankingLoading && rankingCategory === 'boss_rush' && (() => {
                    const activeOnlineList =
                      onlineBossRushPeriod === 'weekly'
                        ? onlineWeeklyBossRushRecords
                        : onlineBossRushRecords;
                    return activeOnlineList.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        {onlineBossRushPeriod === 'weekly'
                          ? `今週 (${weeklyBossRushStatus.resetInfo.weekKey}) のオンライン記録はまだありません。第1層を撃破して週間1位＆星辰の魔晶石×15を狙おう！`
                          : 'まだオンライン記録がありません。無限ボスラッシュ第1層を撃破して初代チャンピオンになろう！'}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {activeOnlineList.map((rec, idx) => {
                          const isSelf =
                            rec.playerName.trim().toLowerCase() ===
                            player.name.trim().toLowerCase();
                          return (
                            <div
                              key={rec.id}
                              className={`p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-xs ${
                                idx === 0
                                  ? 'bg-amber-950/35 border-amber-400/65'
                                  : isSelf
                                  ? 'bg-sky-950/45 border-sky-400/65'
                                  : 'bg-slate-950/90 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <span className="w-8 text-center font-extrabold font-mono-num text-amber-300 shrink-0">
                                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-extrabold text-amber-300 font-mono-num">
                                      第{rec.clearedFloor}層
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-sky-950 border border-sky-500/40 text-sky-200 font-mono-num text-[10px] font-bold">
                                      ⏱️ {formatBossRushDuration(rec.clearTimeMs)}
                                    </span>
                                    <span className="text-[10px] text-slate-300">
                                      {diffLabelMap[rec.difficulty] || rec.difficulty}
                                    </span>
                                    {onlineBossRushPeriod === 'weekly' && idx < 10 && (
                                      <span className="px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-400/50 text-cyan-200 text-[9px] font-bold">
                                        💎 星辰×{idx === 0 ? 15 : idx < 3 ? 8 : 3}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                    {rec.playerName} · Lv.{rec.playerLevel} {rec.playerJob} · ⚔️ {rec.weaponLabel}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono-num">
                                {formatDate(rec.recordedAt)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {!onlineRankingLoading && rankingCategory === 'santa' && (
                    onlineSantaRecords.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        まだサンタボス討伐記録がありません。クリスマスイベントからサンタボスに挑戦しよう！
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {onlineSantaRecords.map((rec, idx) => (
                          <div
                            key={rec.id}
                            className={`p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 text-xs ${
                              idx === 0
                                ? 'bg-red-950/40 border-red-400/70'
                                : 'bg-slate-950/90 border-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span className="w-8 text-center font-extrabold font-mono-num text-amber-300 shrink-0">
                                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-extrabold text-red-300 font-mono-num">
                                    🎅 {rec.defeatedCount}回討伐
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500/40 text-amber-200 font-mono-num text-[10px] font-bold">
                                    最高HP ×{rec.maxHpMultiplier.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {rec.playerName} · Lv.{rec.playerLevel} {rec.playerJob}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono-num">
                              {formatDate(rec.recordedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Action Footer */}
              <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onTeleportZone('dungeon_arena');
                    onStartInfiniteFloor(player.infiniteFloor || 1);
                  }}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                >
                  🔥 無限階層ボスラッシュへ挑戦 (第{player.infiniteFloor || 1}層)
                </button>

                {rankingScope === 'local' && records.length > 0 &&
                  (!confirmRankingReset ? (
                    <button
                      type="button"
                      data-testid="boss-ranking-clear-btn"
                      onClick={() => setConfirmRankingReset(true)}
                      className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-rose-950 border border-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      🗑️ ローカル記録を初期化
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="boss-ranking-clear-confirm-btn"
                        onClick={() => {
                          onClearBossRushRanking();
                          setConfirmRankingReset(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                      >
                        本当に削除する
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRankingReset(false)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                      >
                        キャンセル
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【NEW】クリスマスイベント会場モーダル（サンタクロースボス・12/24プレゼント・降雪切替） */}
      {activeModal === 'christmas' && (
        <div
          role="dialog"
          aria-label="クリスマスイベント会場"
          data-testid="christmas-event-modal"
          className="bg-gradient-to-b from-slate-950 via-red-950/35 to-emerald-950/35 border-2 border-red-400/75 rounded-2xl p-5 sm:p-6 w-[620px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
        >
          <div className="flex justify-between items-start border-b border-red-900/60 pb-3 mb-4 shrink-0 gap-3">
            <div>
              <h3 className="font-extrabold text-lg text-amber-300">
                🎄 聖夜のクリスマスイベント — エセリア・ホーリーナイト
              </h3>
              <p className="text-[11px] text-slate-300 mt-0.5">
                中央広場・白銀の雪村に巨大クリスマスツリーを設置！聖夜ボス『サンタクロース』への挑戦と、12月24日限定の特別なプレゼントを楽しもう！
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseModal}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold cursor-pointer shrink-0"
            >
              閉じる ✕
            </button>
          </div>

          <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
            {/* Real-Time Clock & Snow Toggle */}
            <div className="bg-slate-950/85 border border-emerald-500/40 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2">
              <div>
                <div className="text-[10px] text-emerald-300 font-bold">
                  📅 現在のリアルタイム日時
                </div>
                <div className="text-sm font-mono-num font-extrabold text-white mt-0.5">
                  {realTimeClock?.fullText || '----/--/-- --:--:--'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleChristmasSnow?.()}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${
                    christmasSnowEnabled
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 hover:bg-sky-500/30'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {christmasSnowEnabled ? '❄️ 聖夜の降雪: ON' : '❄️ 聖夜の降雪: OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => onTeleportZone('christmas_plaza')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                >
                  🎄 ツリー広場へ行く
                </button>
              </div>
            </div>

            {/* Dec 24 Mystery Present Card (Contents strictly hidden until Dec 24!) */}
            <div
              data-testid="christmas-present-card"
              className={`rounded-xl p-4 border-2 space-y-2 ${
                christmasPresentStatus?.canClaim
                  ? 'bg-gradient-to-r from-amber-950/90 via-red-950/80 to-emerald-950/80 border-amber-400'
                  : 'bg-slate-900/90 border-red-500/50'
              }`}
            >
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="text-sm font-extrabold text-amber-200">
                  🎁 {christmasPresentStatus?.headline || 'クリスマスプレゼントは12月24日に渡されます'}
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                    christmasPresentStatus?.canClaim
                      ? 'bg-amber-400 text-slate-950'
                      : christmasPresentStatus?.alreadyClaimed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-900/90 text-red-200 border border-red-500/50'
                  }`}
                >
                  {christmasPresentStatus?.canClaim
                    ? '✨ 本日12月24日 開封可能！'
                    : christmasPresentStatus?.alreadyClaimed
                    ? '✅ 今年分は受取済'
                    : `⏳ あと ${christmasPresentStatus?.daysRemaining ?? '--'} 日（当日までお楽しみ）`}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {christmasPresentStatus?.detailMessage ||
                  '12月24日になると特別なクリスマスプレゼントが贈られます。中身は当日になるまでお楽しみ！'}
              </p>
              <div className="pt-1">
                {christmasPresentStatus?.canClaim ? (
                  <button
                    type="button"
                    data-testid="claim-christmas-present-btn"
                    onClick={() => onClaimChristmasPresent?.()}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-110 text-slate-950 font-extrabold text-xs cursor-pointer shadow-lg"
                  >
                    🎁 12月24日のクリスマスプレゼントを受け取る！
                  </button>
                ) : (
                  <div className="text-[11px] text-amber-300/90 bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 text-center font-bold">
                    {christmasPresentStatus?.alreadyClaimed
                      ? '🎄 メリークリスマス！今年のプレゼントは受取済みです。来年の12月24日もお楽しみに！'
                      : '🔒 12月24日（クリスマス・イブ）になると受け取りボタンが解放されます。中身は当日になるまで秘密です！'}
                  </div>
                )}
              </div>
            </div>

            {/* Santa Claus Event Boss Card */}
            {(() => {
              const santaDefeated = player.santaBossDefeatedCount || 0;
              const diffInfo =
                DIFFICULTY_TIERS.find((d) => d.id === difficulty) || DIFFICULTY_TIERS[1];
              const santaHpMult = getSantaBossHpMultiplier(santaDefeated);
              const santaNextHp = getSantaBossScaledHp(santaDefeated, diffInfo.enemyHpMult);
              return (
                <div className="bg-gradient-to-r from-red-950/90 via-slate-900 to-rose-950/90 border border-red-400/70 rounded-xl p-4 space-y-2.5">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold mr-2">
                        イベント限定ボス
                      </span>
                      <span className="font-extrabold text-sm text-red-200">
                        🎅 {CHRISTMAS_BOSS_CONFIG.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-num text-amber-300 font-bold">
                      討伐回数: {santaDefeated}回 · 次回HP倍率: ×{santaHpMult.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    聖夜のツリー広場に降臨する超豪華イベントボス！1体倒すごとに次回出現時の体力が<strong className="text-rose-300">1.25倍</strong>（×1 → ×1.25 → ×1.56 → ×1.95…）に増加します。現在の次回出現HP:{' '}
                    <strong className="font-mono-num text-amber-200">
                      {santaNextHp.toLocaleString()}
                    </strong>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-mono-num">
                    <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2.5 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">討伐ゴールド (統一)</div>
                      <div className="text-amber-300 font-extrabold">
                        +{CHRISTMAS_BOSS_CONFIG.goldReward.toLocaleString()} G
                      </div>
                    </div>
                    <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2.5 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">精錬魔石</div>
                      <div className="text-sky-300 font-extrabold">+{CHRISTMAS_BOSS_CONFIG.stoneReward}</div>
                    </div>
                    <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2.5 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">装備結晶</div>
                      <div className="text-cyan-300 font-extrabold">+{CHRISTMAS_BOSS_CONFIG.shardReward}</div>
                    </div>
                    <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2.5 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">カジノコイン (統一)</div>
                      <div className="text-yellow-300 font-extrabold">
                        +{CHRISTMAS_BOSS_CONFIG.casinoCoinReward}枚
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="christmas-summon-santa-btn"
                    onClick={() => onChallengeSantaBoss?.()}
                    className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs cursor-pointer shadow-lg"
                  >
                    🎅 サンタクロースボスを召喚して挑戦する！（HP {santaNextHp.toLocaleString()} / ×{santaHpMult.toLocaleString(undefined, { maximumFractionDigits: 2 })}）
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 【NEW】1月限定イベント会場モーダル（来訪神・大鬼なまはげボス / 1月1日〜1月31日の1か月間のみ開放） */}
      {activeModal === 'january' && (() => {
        const isJanOpen = Boolean(januaryEventStatus?.isActive && januaryEventStatus?.canPlay);
        const diffInfo =
          DIFFICULTY_TIERS.find((d) => d.id === difficulty) || DIFFICULTY_TIERS[1];
        const namahagePattern = getEnemyBehaviorPattern('namahage_boss');
        const namahageHp = Math.max(1, Math.round(namahagePattern.baseHp * diffInfo.enemyHpMult));
        const namahageDefeated = player.namahageBossDefeatedCount || 0;
        return (
          <div
            role="dialog"
            aria-label="1月限定イベント会場"
            data-testid="january-event-modal"
            className="bg-gradient-to-b from-slate-950 via-red-950/45 to-amber-950/35 border-2 border-amber-400/80 rounded-2xl p-5 sm:p-6 w-[620px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start border-b border-amber-900/60 pb-3 mb-4 shrink-0 gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-lg text-amber-300">
                    👹 1月限定イベント — 新春なまはげ大討伐祭
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                      isJanOpen
                        ? 'bg-red-600 text-amber-100 border border-amber-300/80'
                        : 'bg-slate-800 text-slate-300 border border-slate-600'
                    }`}
                  >
                    {isJanOpen ? '🔥 1月限定開催中' : '🔒 開催期間外'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  開催期間: <strong className="text-amber-200">{januaryEventStatus?.periodLabel || '毎年1月1日 〜 1月31日（1か月限定）'}</strong> — 1月の1か月間だけ降臨する来訪神『大鬼なまはげ』に挑もう！
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold cursor-pointer shrink-0"
              >
                閉じる ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-3.5 pr-1 flex-1">
              {/* Real-Time Clock & Strict 1-Month January Period Status Banner */}
              <div
                data-testid="january-period-banner"
                className={`rounded-xl p-3.5 border-2 space-y-2 ${
                  isJanOpen
                    ? 'bg-gradient-to-r from-red-950/90 via-amber-950/75 to-slate-950 border-amber-400'
                    : 'bg-slate-900/95 border-slate-700'
                }`}
              >
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="text-[10px] text-amber-300 font-bold">
                      📅 現在のリアルタイム日時
                    </div>
                    <div className="text-sm font-mono-num font-extrabold text-white mt-0.5">
                      {realTimeClock?.fullText || '----/--/-- --:--:--'}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold font-mono-num ${
                      isJanOpen
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-red-950/90 text-red-200 border border-red-500/60'
                    }`}
                  >
                    {januaryEventStatus?.statusBadge || '🔒 1月までロック中'}
                  </span>
                </div>
                <div
                  className={`text-xs font-bold leading-relaxed rounded-lg px-3 py-2 border ${
                    isJanOpen
                      ? 'bg-amber-950/50 border-amber-500/40 text-amber-100'
                      : 'bg-slate-950/85 border-red-500/40 text-rose-200'
                  }`}
                >
                  <div>{januaryEventStatus?.headline}</div>
                  <div className="text-[11px] font-normal text-slate-300 mt-1">
                    {januaryEventStatus?.detailMessage}
                  </div>
                </div>
              </div>

              {/* Namahage Boss Card */}
              <div
                data-testid="january-namahage-card"
                className={`rounded-xl p-4 border space-y-2.5 ${
                  isJanOpen
                    ? 'bg-gradient-to-r from-red-950/90 via-slate-900 to-amber-950/85 border-red-400/75'
                    : 'bg-slate-900/80 border-slate-700/80'
                }`}
              >
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-red-700 text-amber-100 text-[10px] font-extrabold mr-2">
                      1月限定ボス (1か月のみ)
                    </span>
                    <span className="font-extrabold text-sm text-amber-200">
                      👹 {NAMAHAGE_BOSS_CONFIG.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-num text-amber-300 font-bold">
                    討伐回数: {namahageDefeated}回 · HP: {namahageHp.toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  「泣く子はいねがー！」の咆哮とともに1月限定で降臨する荒ぶる来訪神！巨大な出刃包丁による広範囲薙ぎ払いと、赤鬼の角付き鬼面・藁簑（ケデ）の2段階部位破壊に挑もう。
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px] font-mono-num">
                  <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2 py-1.5 text-center">
                    <div className="text-[10px] text-slate-400">討伐ゴールド</div>
                    <div className="text-amber-300 font-extrabold">
                      +{NAMAHAGE_BOSS_CONFIG.goldReward.toLocaleString()} G
                    </div>
                  </div>
                  <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2 py-1.5 text-center">
                    <div className="text-[10px] text-slate-400">精錬魔石</div>
                    <div className="text-sky-300 font-extrabold">+{NAMAHAGE_BOSS_CONFIG.stoneReward}</div>
                  </div>
                  <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2 py-1.5 text-center">
                    <div className="text-[10px] text-slate-400">星辰の魔晶石</div>
                    <div className="text-indigo-300 font-extrabold">+{NAMAHAGE_BOSS_CONFIG.starlightCrystalReward}</div>
                  </div>
                  <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2 py-1.5 text-center">
                    <div className="text-[10px] text-slate-400">装備結晶</div>
                    <div className="text-cyan-300 font-extrabold">+{NAMAHAGE_BOSS_CONFIG.shardReward}</div>
                  </div>
                  <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-2 py-1.5 text-center col-span-2 sm:col-span-1">
                    <div className="text-[10px] text-slate-400">限定ドロップ</div>
                    <div className="text-rose-300 font-extrabold">なまはげの鬼面</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  <div className="bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-300">
                    <span className="text-amber-300 font-bold">部位破壊①:</span> {namahagePattern.partBreak?.hornBreakLabel}
                  </div>
                  <div className="bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-300">
                    <span className="text-amber-300 font-bold">部位破壊②:</span> {namahagePattern.partBreak?.wingsBreakLabel}
                  </div>
                </div>

                {isJanOpen ? (
                  <button
                    type="button"
                    data-testid="january-summon-namahage-btn"
                    onClick={() => onChallengeNamahageBoss?.()}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 via-orange-600 to-red-600 hover:brightness-110 text-white font-extrabold text-xs cursor-pointer shadow-lg"
                  >
                    👹 大鬼なまはげを召喚して挑戦する！（HP {namahageHp.toLocaleString()}）
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    data-testid="january-summon-namahage-locked-btn"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 border border-slate-600 text-slate-400 font-extrabold text-xs cursor-not-allowed"
                  >
                    🔒 1月になるまで挑戦できません（次回開催: {januaryEventStatus?.nextStartLabel || '来年1月1日 00:00'} / 1か月限定）
                  </button>
                )}
              </div>

              {/* January New Year Gift Card (strictly locked outside January) */}
              <div
                data-testid="january-gift-card"
                className={`rounded-xl p-4 border space-y-2 ${
                  januaryEventStatus?.canClaimGift
                    ? 'bg-gradient-to-r from-amber-950/85 via-red-950/75 to-slate-950 border-amber-400/80'
                    : 'bg-slate-900/85 border-slate-700/80'
                }`}
              >
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div className="text-sm font-extrabold text-amber-200">
                    🎍 1月限定・新春お年玉ギフト（年1回）
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                      januaryEventStatus?.canClaimGift
                        ? 'bg-amber-400 text-slate-950'
                        : januaryEventStatus?.alreadyClaimedGift
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {januaryEventStatus?.canClaimGift
                      ? '✨ 受取可能！'
                      : januaryEventStatus?.alreadyClaimedGift
                      ? '✅ 今年分は受取済'
                      : '🔒 1月1日〜1月31日限定'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  1月イベント開催期間中（1月1日〜1月31日）に1回だけ受け取れる新春お年玉ギフト：+7,500 G / 精錬魔石×10 / 星辰の魔晶石×3 / カジノコイン+500枚 / ≪レジェンド≫『来訪神の福招き鬼面』。
                </p>
                {januaryEventStatus?.canClaimGift ? (
                  <button
                    type="button"
                    data-testid="claim-january-gift-btn"
                    onClick={() => onClaimJanuaryGift?.()}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:brightness-110 text-slate-950 font-extrabold text-xs cursor-pointer shadow-lg"
                  >
                    🎍 1月限定・新春お年玉ギフトを受け取る！
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    data-testid="claim-january-gift-locked-btn"
                    className="w-full py-2 px-4 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-400 font-bold text-[11px] cursor-not-allowed"
                  >
                    {januaryEventStatus?.alreadyClaimedGift
                      ? '✅ 今年の新春お年玉ギフトは受取済みです'
                      : '🔒 1月1日〜1月31日の開催期間中のみ受け取れます'}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 【Plan 09】ワールド探索マップ & ランドマーク発見図鑑 (Mキー) */}
      {activeModal === 'worldmap' && (() => {
        const discoveredIds = new Set(player.discoveredLandmarkIds || []);
        const summary = getLandmarkDiscoverySummary(player);
        const filtered =
          worldMapFilter === 'all'
            ? WORLD_LANDMARKS
            : WORLD_LANDMARKS.filter((lm) => lm.category === worldMapFilter);
        return (
          <div
            role="dialog"
            aria-label="ワールド探索マップ"
            data-testid="worldmap-modal"
            className="bg-slate-950/95 border border-cyan-400/70 rounded-2xl p-5 sm:p-6 w-[640px] max-w-[96vw] max-h-[88vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0 gap-3">
              <div>
                <h3 className="font-extrabold text-base text-cyan-300">
                  🗺️ ワールド探索マップ &amp; ランドマーク図鑑 [M]
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  実際にそのエリアへ足を運んで発見すると、ワープとピン設定が解放されます！ 現在地: X:{Math.round(playerPos.x)} / Z:{Math.round(playerPos.z)}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 mb-3 shrink-0">
              <div className="flex justify-between items-center text-xs mb-1.5 tabular-nums">
                <span className="font-bold text-cyan-200">
                  世界踏破率: {summary.discoveredCount} / {summary.totalCount} 拠点
                </span>
                <span className="font-extrabold text-amber-300 font-mono-num">
                  {summary.percent}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${summary.percent}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-1 mt-2.5">
                {([
                  { id: 'all', label: 'すべて' },
                  { id: 'village', label: '🏘️ 村・拠点' },
                  { id: 'biome', label: '🌲 バイオーム' },
                  { id: 'dungeon', label: '🏰 迷宮・アリーナ' },
                  { id: 'event', label: '🎄 イベント' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWorldMapFilter(tab.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition ${
                      worldMapFilter === tab.id
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {filtered.map((lm) => {
                const isDiscovered = discoveredIds.has(lm.id);
                const dist = Math.round(
                  Math.hypot(lm.x - playerPos.x, lm.z - playerPos.z)
                );
                return (
                  <div
                    key={lm.id}
                    data-testid={`worldmap-landmark-${lm.id}`}
                    className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 transition ${
                      isDiscovered
                        ? 'bg-slate-900 border-cyan-500/45'
                        : 'bg-slate-950/90 border-slate-800'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm">{lm.icon}</span>
                        <span className="font-extrabold text-xs text-white">{lm.name}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            isDiscovered
                              ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-900 border border-slate-700 text-slate-400'
                          }`}
                        >
                          {isDiscovered ? '✓ 発見済（解放）' : '🔒 未到達'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono-num">
                          距離 {dist}m (X:{lm.x}, Z:{lm.z})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{lm.desc}</p>
                      {!isDiscovered && (
                        <div className="text-[10px] text-amber-300 mt-0.5 tabular-nums">
                          現地へ到達でワープ＆ピン設定解放 ・ 初回ボーナス: +{lm.expReward} EXP / +{lm.goldReward} G
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-testid={`worldmap-pin-${lm.id}`}
                        disabled={!isDiscovered}
                        title={
                          isDiscovered
                            ? `${lm.name}へレーダーピンを設定`
                            : '未到達のエリアです。現地へ足を運ぶとピン設定が解放されます。'
                        }
                        onClick={() => onPinLandmark(lm)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                          isDiscovered
                            ? 'bg-slate-800 hover:bg-slate-700 text-sky-200 cursor-pointer'
                            : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isDiscovered ? '📌 ピン設定' : '🔒 ピン未解放'}
                      </button>
                      <button
                        type="button"
                        data-testid={`worldmap-warp-${lm.id}`}
                        disabled={!isDiscovered}
                        title={
                          isDiscovered
                            ? `${lm.name}へワープ`
                            : '未到達のエリアです。現地へ足を運ぶとワープが解放されます。'
                        }
                        onClick={() => onWarpToLandmark(lm)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                          isDiscovered
                            ? 'bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer'
                            : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isDiscovered ? '🚀 ワープ' : '🔒 ワープ未解放'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 【Plan 10】本日のデイリー冒険ミッション（リアルタイム日付連動） */}
      {activeModal === 'daily' && (() => {
        const nowDate = new Date();
        const missionState = ensureDailyMissionState(player, nowDate);
        const todayKey = missionState.dateKey;
        const missions = getDailyMissionsForDate(todayKey);
        const claimedCount = missionState.claimedIds.length;
        return (
          <div
            role="dialog"
            aria-label="デイリー冒険ミッション"
            data-testid="daily-missions-modal"
            className="bg-slate-950/95 border border-amber-400/70 rounded-2xl p-5 sm:p-6 w-[560px] max-w-[96vw] max-h-[86vh] flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3 shrink-0 gap-3">
              <div>
                <h3 className="font-extrabold text-base text-amber-300">
                  📅 本日のデイリー冒険ミッション ({todayKey})
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  毎日0時にミッションが更新！全3件達成で連続達成ボーナス（現在 {missionState.streakDays}日連続）
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
              >
                閉じる [Esc]
              </button>
            </div>

            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-3 mb-3 flex flex-wrap justify-between items-center gap-2 text-xs shrink-0 tabular-nums">
              <div>
                <span className="text-slate-300">本日の達成状況: </span>
                <strong className="text-amber-300 font-mono-num">{claimedCount} / {missions.length}</strong>
                {missionState.allClearBonusClaimed && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-400/60 text-emerald-300 text-[10px] font-bold">
                    ✨ 全達成ボーナス獲得済
                  </span>
                )}
              </div>
              <span className="text-amber-200 font-bold">
                🔥 連続達成ストリーク: {missionState.streakDays}日
              </span>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
              {missions.map((m) => {
                const prog = Math.min(m.target, missionState.progress[m.id] || 0);
                const isClaimed = missionState.claimedIds.includes(m.id);
                const canClaim = !isClaimed && prog >= m.target;
                const pct = Math.min(100, Math.round((prog / Math.max(1, m.target)) * 100));
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      canClaim
                        ? 'bg-amber-950/35 border-amber-400/75'
                        : isClaimed
                        ? 'bg-slate-950/80 border-emerald-500/40'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="font-extrabold text-xs text-white">
                          {m.kind === 'kill' ? '⚔️' : m.kind === 'gather_or_fish' ? '🌿' : '👑'} {m.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
                      </div>
                      <span className="text-xs font-extrabold font-mono-num text-amber-300 shrink-0">
                        {prog} / {m.target}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isClaimed ? 'bg-emerald-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap justify-between items-center gap-2 pt-0.5">
                      <span className="text-[11px] text-emerald-300 font-mono-num">
                        報酬: +{m.goldReward.toLocaleString()} G · 魔石+{m.stoneReward} · 欠片+{m.shardReward}
                      </span>
                      <button
                        type="button"
                        disabled={!canClaim}
                        onClick={() => onClaimDailyMission(m.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                          canClaim
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                            : isClaimed
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isClaimed ? '✓ 受取済' : canClaim ? '🎁 報酬を受け取る' : '進行中'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 【Plan 03】操作ガイド・キーボードショートカット一覧 (?キー) */}
      {activeModal === 'controls' && (
        <div
          role="dialog"
          aria-label="操作ガイド・ショートカット一覧"
          data-testid="controls-guide-modal"
          className="bg-slate-950/95 border border-sky-400/70 rounded-2xl p-5 sm:p-6 w-[560px] max-w-[96vw] max-h-[86vh] flex flex-col shadow-2xl"
        >
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-3 shrink-0">
            <h3 className="font-extrabold text-base text-sky-300">
              ⌨️ 操作ガイド &amp; ショートカットキー一覧 [?]
            </h3>
            <button
              type="button"
              onClick={onCloseModal}
              className="text-slate-400 hover:text-white px-2 py-1 text-xs cursor-pointer"
            >
              閉じる [Esc]
            </button>
          </div>
          <div className="overflow-y-auto space-y-3 pr-1 flex-1 min-h-0 text-xs">
            <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-3 space-y-1.5">
              <div className="font-bold text-emerald-300 mb-1">📱 スマホ・タッチ操作</div>
              {[
                ['左下スティック', '360°移動（左横の 💨走 で疾走切替・📷視点 でカメラ正面復帰）'],
                ['画面ドラッグ', '3Dカメラ回転（上画面が広く空いているので見渡し快適）'],
                ['右下 ⚔️攻撃 / スキル', '通常攻撃・セット中スキル4種・🌀回避・🦘ジャンプ・🎯ロックオン'],
                ['右下 状況ボタン', 'NPC・宝箱・村人・秘宝・ダンジョン入口に近づくと自動で出現'],
                ['下部バー 🗺️マップ / MENU', 'マップ＆ワープ開閉、⚡軽量切替、全機能＆詳細設定は MENU から操作'],
              ].map(([keyLabel, desc]) => (
                <div key={keyLabel} className="flex justify-between items-center gap-3 py-1 border-b border-slate-800/70 last:border-0">
                  <kbd className="px-2 py-0.5 rounded bg-slate-950 border border-emerald-700/70 text-emerald-300 font-bold text-[10px] shrink-0 whitespace-nowrap">
                    {keyLabel}
                  </kbd>
                  <span className="text-slate-200 text-right">{desc}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div className="font-bold text-amber-300 mb-1">⚔️ PC移動・戦闘アクション</div>
              {[
                ['W A S D / 矢印キー', 'キャラクター移動'],
                ['左ドラッグ / 右ドラッグ', '3Dカメラ回転（ホイールでズーム）'],
                ['Space', 'ジャンプ'],
                ['左クリック / E', '通常攻撃・採取・NPC会話・宝箱開封'],
                ['1 / 2 / 3 / 4', 'セット中のアクティブスキル発動'],
                ['Q', '回避ステップ（0.4秒無敵・ジャスト回避でMP+20 & スキル1.5倍）'],
                ['Tab / F', '最寄りモンスターをロックオン / ターゲット切替'],
                ['Z / X / C / V / B', '戦闘アイテム（ポーション・エリクサー等）を即時使用'],
              ].map(([keyLabel, desc]) => (
                <div key={keyLabel} className="flex justify-between items-center gap-3 py-1 border-b border-slate-800/70 last:border-0">
                  <kbd className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-amber-300 font-mono-num text-[11px] font-bold shrink-0">
                    {keyLabel}
                  </kbd>
                  <span className="text-slate-200 text-right">{desc}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1.5">
              <div className="font-bold text-cyan-300 mb-1">🧭 UI・探索ショートカット</div>
              {[
                ['M', 'ワールド探索マップ & ランドマークワープを開く'],
                ['U', 'スキル入替・強化パネルを開く'],
                ['H', 'シネマモード（HUD最小化・スクリーンショット撮影向け）'],
                ['?', 'この操作ガイドを表示'],
                ['Esc', '開いているウィンドウを閉じる / ターゲットロック解除'],
              ].map(([keyLabel, desc]) => (
                <div key={keyLabel} className="flex justify-between items-center gap-3 py-1 border-b border-slate-800/70 last:border-0">
                  <kbd className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 font-mono-num text-[11px] font-bold shrink-0">
                    {keyLabel}
                  </kbd>
                  <span className="text-slate-200 text-right">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export const GameModals = React.memo(
  GameModalsInner,
  (prev, next) => prev.activeModal === null && next.activeModal === null
);
