import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createGroundTexture,
  createSanctuaryLandmark,
  createAdventurerModel,
  createMonsterModel,
  createMountModel,
  createSpiritPetModel,
  createStarlightPondModel,
  createNpcModel,
  createSanctuaryVillageModel,
  createAbyssalDungeonModel,
  createLabyrinthRealmModel,
  createSecondLabyrinthRealmModel,
  createChristmasTreeModel,
  createSnowVillageModel,
  createWorldBiomesGroup,
  createInfiniteArenaFenceModel,
  createRaidAltarModel,
  createSkyDomeModel,
  updateSkyDomeColors,
  updateLabyrinthRealmLayout,
  createAstralObservatoryModel,
  createTreasureDigSiteModel,
} from './models';
import {
  getWeaponAuraInfo,
  MOUNTS,
  DifficultyId,
  DIFFICULTY_TIERS,
  VILLAGE_NPCS,
  VillageNpcDefinition,
  getInfiniteBossFloorConfig,
  getLabyrinthFloorConfig,
  getLabyrinthDepthAtmosphere,
  getLabyrinthFloorElevation,
  resolveLabyrinthCollision,
  isAtLabyrinthStairPortal,
  resolveInfiniteArenaFenceCollision,
  LABYRINTH_CENTER,
  LABYRINTH_STAIR_PORTAL_WORLD,
  SECOND_LABYRINTH_CENTER,
  SECOND_LABYRINTH_TOTAL_FLOORS,
  getSecondLabyrinthFloorConfig,
  generateSecondLabyrinthFloorLayout,
  getSecondLabyrinthFloorElevation,
  resolveSecondLabyrinthCollision,
  SNOW_VILLAGE_CENTER,
  CHRISTMAS_TREE_POS,
  SNOW_VILLAGE_TREE_POS,
  CHRISTMAS_BOSS_CONFIG,
  getSantaBossHpMultiplier,
  getSantaBossScaledHp,
  NAMAHAGE_BOSS_CONFIG,
  isJanuaryEventPlayable,
  DODGE_COOLDOWN_SEC,
  DODGE_IFRAME_SEC,
  WORLD_BIOMES,
  getBiomeAtPosition,
  INFINITE_ARENA_CENTER,
  RAID_BOSS_CONFIG,
  RAID_BOSS_RESPAWN_INTERVAL_SEC,
  RAID_HERALD_OVERWORLD_CHANCE,
  LabyrinthFloorLayout,
  generateLabyrinthFloorLayout,
  PLAYER_COLLISION_RADIUS,
  PLAYER_HITBOX_CONFIG,
  MONSTER_SPAWN_NAMES,
  EnemyCombatArchetype,
  getEnemyBehaviorPattern,
  getEnemyHitboxRadius,
  getEnemyAttackReach,
  evaluateEnemyAiDecision,
  EnemyAiState,
  PlayerOwnedShop,
  WeatherType,
  pickMonsterArchetypeForWeather,
  getOverworldTerrainHeight,
  AllyRoleId,
  RaidBossRank,
  ALLY_ROLE_UNLOCK_LV,
  canAlliesAttack,
  getAllyRoleDefinition,
  getRaidBossRankConfig,
  LABYRINTH_TOTAL_FLOORS,
  getLabyrinthMiniBossConfig,
  INFINITE_BOSS_EVADE_START_FLOOR,
  INFINITE_BOSS_SUMMON_START_FLOOR,
  INFINITE_BOSS_MAX_ACTIVE_MINIONS,
  shouldInfiniteBossEvade,
  shouldInfiniteBossSummon,
  getInfiniteBossSummonCooldownSec,
  ActiveTreasureHunt,
  EXPANDED_MONSTER_SPECS,
  TreasureCompassInfo,
  TREASURE_MAP_META,
  computeTreasureCompass,
  getWeeklyDayModifiers,
} from './rules';
import {
  BossGimmickType,
  BOSS_GIMMICK_META,
  getCalamityBossById,
  pickBossGimmick,
  pickRandomSummonMonsters,
} from './bossCatalog';
import { soundFX } from './sound';
import {
  GraphicsQuality,
  AutoQualityAdjustment,
  RenderPerformanceProfile,
  createAdaptiveFpsTrackerState,
  evaluateAdaptiveQualityWindow,
  detectSmartphoneDevice,
  getRenderPerformanceProfile,
} from './quality';
import {
  ControlPreferences,
  DEFAULT_CONTROL_PREFERENCES,
  getCameraZoomForDistance,
} from './controlSettings';

export type { GraphicsQuality, AutoQualityAdjustment };
export type VisualStyle = '2.5d' | '3d';
export type CameraResponseSpeed = 'smooth' | 'balanced' | 'snappy';

export interface BossHudState {
  active: boolean;
  name: string;
  hp: number;
  maxHp: number;
  stagger: number;
  maxStagger: number;
  isStaggered: boolean;
  hornBroken: boolean;
  wingsBroken: boolean;
  telegraphActive: boolean;
  infiniteFloor?: number;
  labyrinthFloor?: number;
  secondLabyrinthFloor?: number;
  isRaidBoss?: boolean;
  isSantaBoss?: boolean;
  isNamahageBoss?: boolean;
  raidPhase?: 1 | 2;
  evadeActive?: boolean;
  summonActive?: boolean;
}

export interface LockedTargetHudState {
  active: boolean;
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  distance: number;
  isBoss: boolean;
  telegraphActive: boolean;
}

export interface RemotePeerState {
  id: string;
  roomId?: string;
  name: string;
  level?: number;
  title?: string;
  job?: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  zone?: 'overworld' | 'labyrinth' | 'infinite';
  labyrinthFloor?: number;
  infiniteFloor?: number;
  hp?: number;
  maxHp?: number;
  lastEmote?: string;
  lastEmoteAt?: number;
}

export interface RadarEntityPoint {
  id: string;
  x: number;
  z: number;
  kind: 'monster' | 'boss' | 'npc' | 'node' | 'party';
  label?: string;
}

export interface RadarPinState {
  id: string;
  x: number;
  z: number;
  senderName: string;
  inLabyrinth: boolean;
  expiresAt: number;
}

export interface WorldApi {
  triggerSkill: (colorHex: number, radius: number, damage: number, staggerDmg: number) => {
    hitCount: number;
    totalDamageDealt: number;
    gatheredNodes: string[];
  };
  triggerRemoteAction?: (
    x: number,
    y: number,
    z: number,
    colorHex: number,
    radius: number
  ) => void;
  syncRemoteBossHp?: (bossName: string, nextHp: number, isRaidBoss?: boolean) => void;
  triggerEmoteAnim: (cmd: string) => void;
  summonLuke: () => void;
  spawnWorldBoss: () => void;
  spawnRaidBoss: () => void;
  spawnSantaBoss: (defeatedCountOverride?: number) => void;
  spawnNamahageBoss: () => boolean;
  spawnCalamityBoss: (bossId: string) => boolean;
  startInfiniteBossFloor: (floor: number) => void;
  startLabyrinthFloor: (floor: number) => void;
  startSecondLabyrinthFloor: (floor: number) => void;
  castFishingBobber: () => void;
  teleportTo: (x: number, z: number) => void;
  resetWorld: () => void;
  resolveRadarClick?: (normX: number, normY: number) => { x: number; z: number; inLabyrinth: boolean };
  setCameraPreset?: (preset: 'action' | 'wide' | 'reset') => void;
  rotateCamera?: (deltaYaw: number, deltaPitch?: number) => void;
  setMoveInput?: (moveX: number, moveY: number) => void;
  setDashInput?: (dashing: boolean) => void;
  triggerJump?: () => void;
  triggerDodge?: () => { started: boolean; cooldownRemaining: number };
  cycleTargetLock?: () => LockedTargetHudState | null;
  clearTargetLock?: () => void;
  triggerTreasureExcavateFx?: () => void;
}

interface WorldCanvasProps {
  gameState: 'title' | 'playing' | 'paused' | 'gameover';
  playerLevel?: number;
  weaponLv: number;
  partyCount?: number;
  showPartyAllies?: boolean;
  allyRoles?: Record<string, AllyRoleId>;
  raidBossRank?: RaidBossRank;
  ownedShops?: PlayerOwnedShop[];
  activeMount?: string | null;
  activePet?: string | null;
  timeOfDay: number;
  difficulty: DifficultyId;
  graphicsQuality?: GraphicsQuality;
  preferredGraphicsQuality?: GraphicsQuality;
  autoQualityEnabled?: boolean;
  isMobileMode?: boolean;
  radarVisible?: boolean;
  visualStyle?: VisualStyle;
  cameraResponseSpeed?: CameraResponseSpeed;
  autoCameraFollow?: boolean;
  weather?: WeatherType;
  radarMode?: 'auto' | 'local' | 'world';
  labyrinthFloor?: number;
  labyrinthChestOpened?: boolean;
  labyrinthLayout?: LabyrinthFloorLayout;
  secondLabyrinthFloor?: number;
  secondLabyrinthChestOpened?: boolean;
  secondLabyrinthLayout?: LabyrinthFloorLayout;
  christmasSnowEnabled?: boolean;
  santaBossDefeatedCount?: number;
  activeTreasureHunt?: ActiveTreasureHunt | null;
  constellationMoveSpeedPct?: number;
  activeRadarPin?: RadarPinState | null;
  controlPrefs?: ControlPreferences;
  remotePeers: RemotePeerState[];
  worldApiRef: React.MutableRefObject<WorldApi | null>;
  radarCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
  coordsTextRef?: React.RefObject<HTMLSpanElement | null>;
  fpsTextRef?: React.RefObject<HTMLSpanElement | null>;
  compassTrackRef?: React.RefObject<HTMLDivElement | null>;
  compassHeadingRef?: React.RefObject<HTMLSpanElement | null>;
  raidTimerTextRef?: React.RefObject<HTMLSpanElement | null>;
  playerOverheadRef?: React.RefObject<HTMLDivElement | null>;
  onAutoQualityAdjust?: (adjustment: AutoQualityAdjustment) => void;
  onPlayerMove: (pos: { x: number; y: number; z: number; rotation: number }) => void;
  onRadarUpdate?: (points: RadarEntityPoint[]) => void;
  onNearbyNpcChange?: (npc: VillageNpcDefinition | null) => void;
  onNearbyLabyrinthObjectChange?: (target: 'chest' | 'villager' | null) => void;
  onMonsterEncounter?: (
    archetype: EnemyCombatArchetype,
    name: string
  ) => void;
  onDamageDealt?: (damage: number, targetName: string, isCrit: boolean, isPartyHit?: boolean) => void;
  onAllyHealPlayer?: (healPercent: number, sourceName: string) => void;
  onMonsterKill: (
    name: string,
    isBoss: boolean,
    archetype?: EnemyCombatArchetype,
    infiniteFloorCleared?: number,
    labyrinthFloorHit?: number,
    isMiniBoss?: boolean,
    isSecondLabyrinth?: boolean,
    calamityBossId?: string
  ) => void;
  onPartBreak: (partName: string) => void;
  onNodeGather: (nodeName: string) => void;
  onPlayerDamage: (damage: number, sourceName: string) => void;
  onBossHudUpdate: (bossState: BossHudState) => void;
  onNormalAttackClick?: () => void;
  onClimbLabyrinthStairs?: () => void;
  onClimbSecondLabyrinthStairs?: () => void;
  onInfiniteBarrierBlocked?: () => void;
  onRaidBossAutoSpawn?: (bossName: string) => void;
  onMonsterAiEvent?: (monsterName: string, event: 'flee' | 'reinforce', count?: number) => void;
  onInfiniteBossGimmick?: (gimmick: 'evade' | 'summon', bossName: string, floor: number, count?: number) => void;
  onCalamityBossGimmick?: (event: {
    gimmick: BossGimmickType;
    bossId: string;
    bossName: string;
    durationSec: number;
    count?: number;
  }) => void;
  onDodgeStateChange?: (state: { cooldownRemaining: number; isDodging: boolean }) => void;
  onJustDodge?: (sourceName: string) => void;
  onLockedTargetUpdate?: (target: LockedTargetHudState | null) => void;
  onTreasureCompassUpdate?: (info: TreasureCompassInfo | null) => void;
}

interface MonsterEntity {
  id: string;
  archetype: EnemyCombatArchetype;
  name: string;
  group: THREE.Group;
  telegraphRing: THREE.Mesh;
  hornMesh?: THREE.Object3D;
  wingGroup?: THREE.Group;
  hp: number;
  maxHp: number;
  stagger: number;
  maxStagger: number;
  isStaggered: boolean;
  staggerTimer: number;
  hornBroken: boolean;
  wingsBroken: boolean;
  isBoss: boolean;
  isMiniBoss?: boolean;
  raidRank?: RaidBossRank;
  infiniteFloor?: number;
  labyrinthFloor?: number;
  secondLabyrinthFloor?: number;
  encountered: boolean;
  attackCooldown: number;
  windupTimer: number;
  koTimer: number;
  hitFlashTimer: number;
  orbitAngle: number;
  aiState: EnemyAiState;
  fleeTimer: number;
  callAnimTimer: number;
  hasCalledReinforcements: boolean;
  aggroBoostTimer: number;
  isReinforcement: boolean;
  summonCooldown?: number;
  evadeDashTimer?: number;
  calamityBossId?: string;
  calamityGimmicks?: BossGimmickType[];
  calamityGimmickCooldown?: number;
  calamityGimmickIntervalSec?: number;
  calamityAtkOverride?: number;
  reflectTimer?: number;
}

  interface NodeEntity {
    name: string;
    x: number;
    z: number;
    rotY: number;
    respawnTimer: number;
  }

  interface RingWaveEffect {
    mesh: THREE.Mesh;
    maxRadius: number;
    progress: number;
  }

  // Pre-allocated scratch math helpers (Zero GC in animation loop)
  const _vecA = new THREE.Vector3();
  const _vecB = new THREE.Vector3();
  const _vecC = new THREE.Vector3();
  const _camTarget = new THREE.Vector3();
  const _camLookAt = new THREE.Vector3(0, 1.65, 2.6);
  const _camDesired = new THREE.Vector3();
  const _headProjVec = new THREE.Vector3();
  const _dummyObj = new THREE.Object3D();

  export const WorldCanvas: React.FC<WorldCanvasProps> = ({
    gameState,
    playerLevel = 1,
    weaponLv,
    partyCount = 3,
    showPartyAllies = true,
    allyRoles,
    raidBossRank = 'E',
    ownedShops = [],
    activeMount = null,
    activePet = null,
    timeOfDay,
    difficulty,
    graphicsQuality = 'balanced',
    preferredGraphicsQuality,
    autoQualityEnabled = true,
    isMobileMode = false,
    radarVisible = true,
    visualStyle = '3d',
    cameraResponseSpeed = 'balanced',
    autoCameraFollow = true,
    weather = 'sunny',
    radarMode = 'auto',
    labyrinthFloor = 1,
    labyrinthChestOpened = false,
    labyrinthLayout,
    secondLabyrinthFloor = 1,
    secondLabyrinthChestOpened = false,
    secondLabyrinthLayout,
    christmasSnowEnabled = true,
    santaBossDefeatedCount = 0,
    activeTreasureHunt = null,
    constellationMoveSpeedPct = 0,
    activeRadarPin = null,
    controlPrefs = DEFAULT_CONTROL_PREFERENCES,
    remotePeers,
    worldApiRef,
    radarCanvasRef,
    coordsTextRef,
    fpsTextRef,
    compassTrackRef,
    compassHeadingRef,
    raidTimerTextRef,
    playerOverheadRef,
    onAutoQualityAdjust,
    onPlayerMove,
    onRadarUpdate,
    onNearbyNpcChange,
    onNearbyLabyrinthObjectChange,
    onMonsterEncounter,
    onDamageDealt,
    onAllyHealPlayer,
    onMonsterKill,
    onPartBreak,
    onNodeGather,
    onPlayerDamage,
    onBossHudUpdate,
    onNormalAttackClick,
    onClimbLabyrinthStairs,
    onClimbSecondLabyrinthStairs,
    onInfiniteBarrierBlocked,
    onRaidBossAutoSpawn,
    onMonsterAiEvent,
    onInfiniteBossGimmick,
    onCalamityBossGimmick,
    onDodgeStateChange,
    onJustDodge,
    onLockedTargetUpdate,
    onTreasureCompassUpdate,
  }) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    // Store mutable props/callbacks in refs so canvas never re-initializes
    const stateRef = useRef({
      gameState,
      playerLevel,
      weaponLv,
      partyCount,
      showPartyAllies,
      allyRoles,
      raidBossRank,
      ownedShops,
      activeMount,
      activePet,
      timeOfDay,
      difficulty,
      graphicsQuality,
      preferredGraphicsQuality,
      autoQualityEnabled,
      isMobileMode,
      radarVisible,
      visualStyle,
      cameraResponseSpeed,
      autoCameraFollow,
      weather,
      radarMode,
      labyrinthFloor,
      labyrinthChestOpened,
      labyrinthLayout,
      secondLabyrinthFloor,
      secondLabyrinthChestOpened,
      secondLabyrinthLayout,
      christmasSnowEnabled,
      santaBossDefeatedCount,
      activeTreasureHunt,
      constellationMoveSpeedPct,
      activeRadarPin,
      controlPrefs,
      remotePeers,
      radarCanvasRef,
      coordsTextRef,
      fpsTextRef,
      compassTrackRef,
      compassHeadingRef,
      raidTimerTextRef,
      playerOverheadRef,
      onAutoQualityAdjust,
      onPlayerMove,
      onRadarUpdate,
      onNearbyNpcChange,
      onNearbyLabyrinthObjectChange,
      onMonsterEncounter,
      onDamageDealt,
      onAllyHealPlayer,
      onMonsterKill,
      onPartBreak,
      onNodeGather,
      onPlayerDamage,
      onBossHudUpdate,
      onNormalAttackClick,
      onClimbLabyrinthStairs,
      onClimbSecondLabyrinthStairs,
      onInfiniteBarrierBlocked,
      onRaidBossAutoSpawn,
      onMonsterAiEvent,
      onInfiniteBossGimmick,
      onCalamityBossGimmick,
      onDodgeStateChange,
      onJustDodge,
      onLockedTargetUpdate,
      onTreasureCompassUpdate,
    });

    useEffect(() => {
      stateRef.current = {
        gameState,
        playerLevel,
        weaponLv,
        partyCount,
        showPartyAllies,
        allyRoles,
        raidBossRank,
        ownedShops,
        activeMount,
        activePet,
        timeOfDay,
        difficulty,
        graphicsQuality,
        preferredGraphicsQuality,
        autoQualityEnabled,
        isMobileMode,
        radarVisible,
        visualStyle,
        cameraResponseSpeed,
        autoCameraFollow,
        weather,
        radarMode,
        labyrinthFloor,
        labyrinthChestOpened,
        labyrinthLayout,
        secondLabyrinthFloor,
        secondLabyrinthChestOpened,
        secondLabyrinthLayout,
        christmasSnowEnabled,
        santaBossDefeatedCount,
        activeTreasureHunt,
        constellationMoveSpeedPct,
        activeRadarPin,
        controlPrefs,
        remotePeers,
        radarCanvasRef,
        coordsTextRef,
        fpsTextRef,
        compassTrackRef,
        compassHeadingRef,
        raidTimerTextRef,
        playerOverheadRef,
        onAutoQualityAdjust,
        onPlayerMove,
        onRadarUpdate,
        onNearbyNpcChange,
        onNearbyLabyrinthObjectChange,
        onMonsterEncounter,
        onDamageDealt,
        onAllyHealPlayer,
        onMonsterKill,
        onPartBreak,
        onNodeGather,
        onPlayerDamage,
        onBossHudUpdate,
        onNormalAttackClick,
        onClimbLabyrinthStairs,
        onClimbSecondLabyrinthStairs,
        onInfiniteBarrierBlocked,
        onRaidBossAutoSpawn,
        onMonsterAiEvent,
        onInfiniteBossGimmick,
        onCalamityBossGimmick,
        onDodgeStateChange,
        onJustDodge,
        onLockedTargetUpdate,
        onTreasureCompassUpdate,
      };
    }, [
      gameState,
      playerLevel,
      weaponLv,
      partyCount,
      showPartyAllies,
      allyRoles,
      raidBossRank,
      ownedShops,
      activeMount,
      activePet,
      timeOfDay,
      difficulty,
      graphicsQuality,
      preferredGraphicsQuality,
      autoQualityEnabled,
      isMobileMode,
      radarVisible,
      visualStyle,
      cameraResponseSpeed,
      autoCameraFollow,
      weather,
      radarMode,
      labyrinthFloor,
      labyrinthChestOpened,
      labyrinthLayout,
      secondLabyrinthFloor,
      secondLabyrinthChestOpened,
      secondLabyrinthLayout,
      christmasSnowEnabled,
      santaBossDefeatedCount,
      activeTreasureHunt,
      constellationMoveSpeedPct,
      activeRadarPin,
      remotePeers,
      radarCanvasRef,
      coordsTextRef,
      fpsTextRef,
      compassTrackRef,
      compassHeadingRef,
      raidTimerTextRef,
      playerOverheadRef,
      onAutoQualityAdjust,
      onPlayerMove,
      onRadarUpdate,
      onNearbyNpcChange,
      onNearbyLabyrinthObjectChange,
      onMonsterEncounter,
      onDamageDealt,
      onAllyHealPlayer,
      onMonsterKill,
      onPartBreak,
      onNodeGather,
      onPlayerDamage,
      onBossHudUpdate,
      onNormalAttackClick,
      onClimbLabyrinthStairs,
      onClimbSecondLabyrinthStairs,
      onInfiniteBarrierBlocked,
      onRaidBossAutoSpawn,
      onMonsterAiEvent,
      onInfiniteBossGimmick,
      onCalamityBossGimmick,
      onDodgeStateChange,
      onJustDodge,
      onLockedTargetUpdate,
      onTreasureCompassUpdate,
    ]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        if (navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent)) return true;
        try {
          const probe = document.createElement('canvas');
          const gl = probe.getContext('webgl2') || probe.getContext('webgl');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || '');
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return false;
        }
      })();

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x68b5e8);
      scene.fog = new THREE.FogExp2(0x68b5e8, 0.0056);

      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.5,
        480
      );
      camera.position.set(0, 9.2, 18.0);

    const initialMobileMode = Boolean(stateRef.current.isMobileMode) || detectSmartphoneDevice();
    const initialProfile = getRenderPerformanceProfile(
      stateRef.current.graphicsQuality || (initialMobileMode ? 'lite' : 'balanced'),
      initialMobileMode,
      window.devicePixelRatio || 1,
      isSoftwareGl
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !initialMobileMode,
      powerPreference: initialMobileMode ? 'default' : 'high-performance',
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(initialProfile.pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = initialProfile.shadowsEnabled;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = initialProfile.shadowAutoUpdate;
    renderer.debug.checkShaderErrors = false;
    renderer.domElement.style.touchAction = 'none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lazily generated Studio Environment Map (only built if 'high' quality is selected)
    let highEnvTexture: THREE.Texture | null = null;
    function getHighEnvTexture(): THREE.Texture {
      if (!highEnvTexture) {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        highEnvTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        pmremGenerator.dispose();
      }
      return highEnvTexture;
    }

    // Balanced Fantasy Lighting (No heavy PMREM needed in Lite/Balanced modes)
    const hemiLight = new THREE.HemisphereLight(0xa5d8ff, 0x264b3b, 0.92);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff4d6, 1.38);
    dirLight.position.set(22, 42, 18);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 512;
    dirLight.shadow.mapSize.height = 512;
    const d = 24;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 95;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);
    scene.add(dirLight.target);

    // Subtle cool back-rim light to sculpt character, NPC & enemy silhouettes without extra shadow cost
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.46);
    rimLight.position.set(-24, 26, -26);
    rimLight.castShadow = false;
    scene.add(rimLight);

    // Group overworld static geometry so entering the 30-Floor Labyrinth hides all overworld meshes
    const overworldGroup = new THREE.Group();
    scene.add(overworldGroup);

    // 3D Procedural Sky Dome + Sun & Moon Celestial Bodies + Drifting 3D Clouds
    const skyDome = createSkyDomeModel();
    overworldGroup.add(skyDome.group);

    const cloudCount = 34;
    const cloudGeo = new THREE.DodecahedronGeometry(1, 0);
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.86,
      fog: false,
    });
    const cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount * 2);
    cloudInst.frustumCulled = false;
    const cloudSeeds = Array.from({ length: cloudCount }, (_, idx) => ({
      x: (((idx * 73) % 340) - 170),
      y: 48 + (idx % 5) * 4.2,
      z: (((idx * 131) % 340) - 170),
      sx: 6.5 + (idx % 4) * 2.4,
      sy: 2.2 + (idx % 3) * 0.7,
      sz: 4.5 + (idx % 3) * 1.8,
      speed: 1.4 + (idx % 5) * 0.45,
    }));
    overworldGroup.add(cloudInst);

    // Sculpted 3D Ground Terrain (780x780 Sanctuary Realm with smooth biome vertex colors & horizon mountains)
    const groundTex = createGroundTexture();
    if (!isSoftwareGl && !initialMobileMode) {
      groundTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    }
    const groundSegs = initialMobileMode ? 108 : isSoftwareGl ? 132 : 180;
    const groundGeo = new THREE.PlaneGeometry(780, 780, groundSegs, groundSegs);
    groundGeo.rotateX(-Math.PI / 2);
    const groundPos = groundGeo.getAttribute('position') as THREE.BufferAttribute;
    const groundColors = new Float32Array(groundPos.count * 3);
    const _vColor = new THREE.Color();
    const _colGrassLow = new THREE.Color(0x346f4e);
    const _colGrassHill = new THREE.Color(0x4b8048);
    const _colFrostSnow = new THREE.Color(0xdff1ff);
    const _colFrostShade = new THREE.Color(0xc5e3fb);
    const _colBasalt = new THREE.Color(0x3a3230);
    const _colEmberAsh = new THREE.Color(0x5e3422);
    const _colSakuraMoss = new THREE.Color(0x446c26);
    const _colSakuraPetal = new THREE.Color(0x6d704e);
    const _colRock = new THREE.Color(0x5e6873);
    const _colPeakSnow = new THREE.Color(0xeef6ff);
    const smoothBand = (e0: number, e1: number, v: number) => {
      const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < groundPos.count; i++) {
      const vx = groundPos.getX(i);
      const vz = groundPos.getZ(i);
      const vy = getOverworldTerrainHeight(vx, vz);
      groundPos.setY(i, vy);

      // 1. Base Sanctuary Plains grass modulated by hill elevation
      const hillTint = smoothBand(0.4, 3.4, vy);
      _vColor.copy(_colGrassLow).lerp(_colGrassHill, hillTint);

      // 2. Smooth radial biome blending directly onto sculpted terrain vertices
      const distFrost = Math.hypot(vx - 150, vz - 140);
      if (distFrost < 96) {
        const wFrost = 1 - smoothBand(70, 96, distFrost);
        const shadeMix = smoothBand(-0.6, 1.8, vy);
        const frostTarget = _colFrostShade.clone().lerp(_colFrostSnow, shadeMix);
        _vColor.lerp(frostTarget, wFrost);
      }

      const distVolcano = Math.hypot(vx + 145, vz - 135);
      if (distVolcano < 92) {
        const wVolc = 1 - smoothBand(66, 92, distVolcano);
        const lavaProx = Math.min(
          Math.hypot(vx + 145, vz - 135) - 12,
          Math.hypot(vx + 175, vz - 118) - 7.5,
          Math.hypot(vx + 118, vz - 158) - 8.5
        );
        const emberW = 1 - smoothBand(0, 14, lavaProx);
        const volcTarget = _colBasalt.clone().lerp(_colEmberAsh, emberW * 0.72);
        _vColor.lerp(volcTarget, wVolc);
      }

      const distSakura = Math.hypot(vx - 155, vz);
      if (distSakura < 86) {
        const wSakura = 1 - smoothBand(60, 86, distSakura);
        const petalNoise = 0.5 + 0.5 * Math.sin(vx * 0.11) * Math.cos(vz * 0.11);
        const sakuraTarget = _colSakuraMoss.clone().lerp(_colSakuraPetal, petalNoise * 0.35);
        _vColor.lerp(sakuraTarget, wSakura);
      }

      // 3. Outer Horizon Mountain Rock & Glacier Snow Caps (clamped safely to [0, 1])
      if (vy > 5.0) {
        const rockMix = smoothBand(5.0, 14.5, vy);
        _vColor.lerp(_colRock, rockMix);
      }
      if (vy > 16.0) {
        const peakMix = smoothBand(16.0, 23.5, vy);
        _vColor.lerp(_colPeakSnow, peakMix);
      }

      groundColors[i * 3] = _vColor.r;
      groundColors[i * 3 + 1] = _vColor.g;
      groundColors[i * 3 + 2] = _vColor.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(groundColors, 3));
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: groundTex,
      vertexColors: true,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = !isSoftwareGl;
    overworldGroup.add(ground);

    // Terrain-conforming Stone Paths with polygonOffset (zero hill clipping or Z-fighting)
    const roadMat = new THREE.MeshLambertMaterial({
      color: 0x64748b,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const buildTerrainConformingRoad = (
      width: number,
      length: number,
      cx: number,
      cz: number,
      yawY: number
    ) => {
      const geo = new THREE.PlaneGeometry(width, length, 4, 24);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      const cosR = Math.cos(yawY);
      const sinR = Math.sin(yawY);
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i);
        const lz = pos.getZ(i);
        const wx = cx + lx * cosR + lz * sinR;
        const wz = cz - lx * sinR + lz * cosR;
        pos.setXYZ(i, wx, getOverworldTerrainHeight(wx, wz) + 0.045, wz);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, roadMat);
      mesh.receiveShadow = !isSoftwareGl;
      return mesh;
    };
    const road = buildTerrainConformingRoad(5.5, 58, 0, -14, 0);
    overworldGroup.add(road);

    // Road to Sanctuary Village (-44, 34)
    const villageRoad = buildTerrainConformingRoad(4.6, 56, -22, 17, -Math.atan2(44, 34));
    overworldGroup.add(villageRoad);

    // Central Sanctuary Landmark in initial spawn vista
    const landmark = createSanctuaryLandmark();
    landmark.position.set(0, getOverworldTerrainHeight(0, -24), -24);
    overworldGroup.add(landmark);
    const sanctuaryCrystal = landmark.getObjectByName('sanctuaryCrystal');
    const sanctuaryHalo = landmark.getObjectByName('sanctuaryHalo');

    // Sanctuary Village ('サンクチュアリ村') at South-West (-44, 0, 34)
    const villageGroup = createSanctuaryVillageModel();
    villageGroup.position.set(-44, getOverworldTerrainHeight(-44, 34), 34);
    overworldGroup.add(villageGroup);

    // Second Village ('白銀の雪村・フロストヘイヴン') at South-East (155, 0, 145)
    const snowVillageGroup = createSnowVillageModel();
    snowVillageGroup.position.set(
      SNOW_VILLAGE_CENTER.x,
      getOverworldTerrainHeight(SNOW_VILLAGE_CENTER.x, SNOW_VILLAGE_CENTER.z),
      SNOW_VILLAGE_CENTER.z
    );
    overworldGroup.add(snowVillageGroup);

    // 3 Open-World Biomes' Landmarks & Props grounded on sculpted terrain
    const worldBiomesGroup = createWorldBiomesGroup(getOverworldTerrainHeight);
    overworldGroup.add(worldBiomesGroup);

    // Christmas Trees at Central Sanctuary Plaza (12, 14) & Snow Village (155, 136)
    const mainChristmasTree = createChristmasTreeModel(1.15);
    mainChristmasTree.group.position.set(
      CHRISTMAS_TREE_POS.x,
      getOverworldTerrainHeight(CHRISTMAS_TREE_POS.x, CHRISTMAS_TREE_POS.z),
      CHRISTMAS_TREE_POS.z
    );
    overworldGroup.add(mainChristmasTree.group);

    const snowVillageTree = createChristmasTreeModel(0.85);
    snowVillageTree.group.position.set(
      SNOW_VILLAGE_TREE_POS.x,
      getOverworldTerrainHeight(SNOW_VILLAGE_TREE_POS.x, SNOW_VILLAGE_TREE_POS.z),
      SNOW_VILLAGE_TREE_POS.z
    );
    overworldGroup.add(snowVillageTree.group);

    // Abyssal Ruin Dungeon Gate (55, 0, -55) & Boss Arena (0, 0, -135)
    const dungeonModel = createAbyssalDungeonModel();
    dungeonModel.gateGroup.position.set(55, 0, -55);
    dungeonModel.gateGroup.rotation.y = -Math.PI / 4;
    overworldGroup.add(dungeonModel.gateGroup);

    dungeonModel.arenaGroup.position.set(0, 0, -135);
    overworldGroup.add(dungeonModel.arenaGroup);

    // 1. Infinite Boss-Rush Dungeon Fenced Perimeter & Sealed Gate at (0, 0, -135)
    const infiniteFence = createInfiniteArenaFenceModel();
    const infinitePartitionGroup = infiniteFence.group;
    infinitePartitionGroup.position.set(0, 0, -135);
    overworldGroup.add(infinitePartitionGroup);

    // 1b. Star-Eclipse Raid Altar at (92, 0, -72)
    const raidAltar = createRaidAltarModel();
    raidAltar.group.position.set(RAID_BOSS_CONFIG.arenaCenter.x, 0, RAID_BOSS_CONFIG.arenaCenter.z);
    overworldGroup.add(raidAltar.group);

    // 2. Separate Spacious 30-Floor Underground Labyrinth Realm at (-195, 0, -195) (Procedural Maze Walls, Chest, Mini-Boss & Lost Villager)
    const labyrinthModel = createLabyrinthRealmModel();
    const labyrinthRealmGroup = labyrinthModel.group;
    labyrinthRealmGroup.position.set(-195, 0, -195);
    labyrinthRealmGroup.visible = false;
    const labStairPointLight = new THREE.PointLight(0xffb74d, 2.4, 70, 1.25);
    labStairPointLight.position.set(0, 9.5, -28);
    labyrinthRealmGroup.add(labStairPointLight);
    scene.add(labyrinthRealmGroup);

    let activeLabyrinthLayout: LabyrinthFloorLayout =
      stateRef.current.labyrinthLayout ??
      generateLabyrinthFloorLayout(stateRef.current.labyrinthFloor || 1, 101);
    let appliedLabyrinthLayoutRef: LabyrinthFloorLayout | null = null;
    function syncLabyrinthGeometry(nextLayout: LabyrinthFloorLayout) {
      activeLabyrinthLayout = nextLayout;
      appliedLabyrinthLayoutRef = nextLayout;
      updateLabyrinthRealmLayout(labyrinthModel, nextLayout);
      labStairPointLight.position.set(nextLayout.stairLocalX, 9.5, nextLayout.rampStartZ - 1);
    }
    syncLabyrinthGeometry(activeLabyrinthLayout);

    // 2b. Second Labyrinth Realm ('氷晶の第二迷宮・クリスタルアビス') at (245, 0, -245)
    const secondLabyrinthModel = createSecondLabyrinthRealmModel();
    const secondLabyrinthRealmGroup = secondLabyrinthModel.group;
    secondLabyrinthRealmGroup.position.set(SECOND_LABYRINTH_CENTER.x, 0, SECOND_LABYRINTH_CENTER.z);
    secondLabyrinthRealmGroup.visible = false;
    const secondLabStairPointLight = new THREE.PointLight(0x38bdf8, 2.5, 74, 1.2);
    secondLabStairPointLight.position.set(0, 9.5, -28);
    secondLabyrinthRealmGroup.add(secondLabStairPointLight);
    scene.add(secondLabyrinthRealmGroup);

    let activeSecondLabLayout: LabyrinthFloorLayout =
      stateRef.current.secondLabyrinthLayout ??
      generateSecondLabyrinthFloorLayout(stateRef.current.secondLabyrinthFloor || 1, 777);
    let appliedSecondLabLayoutRef: LabyrinthFloorLayout | null = null;
    function syncSecondLabyrinthGeometry(nextLayout: LabyrinthFloorLayout) {
      activeSecondLabLayout = nextLayout;
      appliedSecondLabLayoutRef = nextLayout;
      updateLabyrinthRealmLayout(secondLabyrinthModel, nextLayout);
      secondLabStairPointLight.position.set(nextLayout.stairLocalX, 9.5, nextLayout.rampStartZ - 1);
    }
    syncSecondLabyrinthGeometry(activeSecondLabLayout);

    // 3D Party Map Pin Beacon (Cylinder Beam + Floating Crystal + Ground Ring)
    const pinBeaconGroup = new THREE.Group();
    const pinBeamGeo = new THREE.CylinderGeometry(0.18, 0.45, 16, 12, 1, true);
    const pinBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pinBeamMesh = new THREE.Mesh(pinBeamGeo, pinBeamMat);
    pinBeamMesh.position.y = 8;
    const pinDiamondGeo = new THREE.OctahedronGeometry(0.95, 0);
    const pinDiamondMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const pinDiamondMesh = new THREE.Mesh(pinDiamondGeo, pinDiamondMat);
    pinDiamondMesh.position.y = 5.2;
    const pinRingGeo = new THREE.RingGeometry(1.4, 2.1, 24);
    const pinRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pinRingMesh = new THREE.Mesh(pinRingGeo, pinRingMat);
    pinRingMesh.rotation.x = -Math.PI / 2;
    pinRingMesh.position.y = 0.16;
    pinBeaconGroup.add(pinBeamMesh, pinDiamondMesh, pinRingMesh);
    pinBeaconGroup.visible = false;
    scene.add(pinBeaconGroup);

    // 3. Dynamic 3D Player-Owned Shop Stalls (Purchased Land Plots)
    const shopStallMeshes = new Map<string, THREE.Group>();
    const sharedStallBaseGeo = new THREE.BoxGeometry(4.2, 1.2, 2.8);
    const sharedStallBaseMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const sharedStallRoofGeo = new THREE.ConeGeometry(3.2, 1.8, 4);
    const sharedStallOrbGeo = new THREE.OctahedronGeometry(0.45, 0);
    const sharedStallOrbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    function createShopStallMesh(colorHex = 0xf59e0b): THREE.Group {
      const g = new THREE.Group();
      const base = new THREE.Mesh(sharedStallBaseGeo, sharedStallBaseMat);
      base.position.y = 0.6;
      g.add(base);

      const roof = new THREE.Mesh(
        sharedStallRoofGeo,
        new THREE.MeshLambertMaterial({ color: colorHex })
      );
      roof.position.y = 3.3;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);

      const signOrb = new THREE.Mesh(sharedStallOrbGeo, sharedStallOrbMat);
      signOrb.position.y = 4.6;
      g.add(signOrb);
      return g;
    }

    // Spawn 3D Village & Dungeon NPCs grounded on sculpted overworld terrain
    const npcEntities: Array<{ def: VillageNpcDefinition; group: THREE.Group; marker: THREE.Mesh }> = [];
    VILLAGE_NPCS.forEach((npcDef) => {
      const built = createNpcModel(npcDef.robeColorHex, npcDef.hatColorHex, npcDef.id);
      built.group.position.set(npcDef.x, getOverworldTerrainHeight(npcDef.x, npcDef.z), npcDef.z);
      overworldGroup.add(built.group);
      npcEntities.push({ def: npcDef, group: built.group, marker: built.marker });
    });
    let currentNearbyNpcId: string | null = null;

    // 3D Starlight Fishing Pond ('星見の泉') near Sanctuary Plaza
    const starlightPond = createStarlightPondModel();
    starlightPond.group.position.set(-9.5, 0, -5.5);
    overworldGroup.add(starlightPond.group);
    let bobberSplashTimer = 0;

    // 3D Sanctuary Astral Observatory ('星見の天文台') next to NPC Astrea
    const astralObservatory = createAstralObservatoryModel();
    const obsY = getOverworldTerrainHeight(-24.5, 16.5);
    astralObservatory.group.position.set(-24.5, obsY, 16.5);
    overworldGroup.add(astralObservatory.group);

    // 3D Ancient Treasure Dig Site (appears in overworld when player approaches active hunt site)
    const treasureDigSite = createTreasureDigSiteModel();
    treasureDigSite.group.visible = false;
    overworldGroup.add(treasureDigSite.group);
    let treasureExcavateFxTimer = 0;
    let lastTreasureCompassSyncMs = 0;
    let hadActiveTreasureHunt = false;
    let lastTreasureSiteHuntId = '';

    // Helper to keep scattered overworld trees, boulders & flora clear of settlements, roads, arenas & lava pools
    const nudgeClearOfZones = (px: number, pz: number, extraPad = 0): [number, number] => {
      let x = px;
      let z = pz;
      const avoidCircles: Array<[number, number, number]> = [
        [0, -10, 26 + extraPad], // Central Sanctuary Plaza & Pond
        [14, 15, 11 + extraPad], // Christmas Tree Plaza
        [-44, 34, 31 + extraPad], // Sanctuary Village
        [-24.5, 16.5, 10 + extraPad], // Astral Observatory
        [55, -55, 16 + extraPad], // Abyssal Gate
        [0, -135, 44 + extraPad], // Infinite Boss-Rush Arena
        [RAID_BOSS_CONFIG.arenaCenter.x, RAID_BOSS_CONFIG.arenaCenter.z, 26 + extraPad], // Raid Altar
        [SNOW_VILLAGE_CENTER.x, SNOW_VILLAGE_CENTER.z, 35 + extraPad], // Snow Village Frosthaven
        [-145, 135, 17 + extraPad], // Volcanic Lava Pool 1
        [-175, 118, 12 + extraPad], // Volcanic Lava Pool 2
        [-118, 158, 13 + extraPad], // Volcanic Lava Pool 3
        [112, 0, 10 + extraPad], // Sakura Torii Gate
      ];
      for (const [cx, cz, r] of avoidCircles) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d < r) {
          const ang = d > 0.01 ? Math.atan2(dz, dx) : 0.65;
          x = cx + Math.cos(ang) * (r + 3.5);
          z = cz + Math.sin(ang) * (r + 3.5);
        }
      }
      // Keep north stone road clear
      if (Math.abs(x) < 6.5 + extraPad && z > -46 && z < 17) {
        x = x >= 0 ? 8.5 + extraPad : -(8.5 + extraPad);
      }
      return [x, z];
    };

    // Instanced Perimeter Pine Trees (96 instances across sculpted 3D terrain)
    const treeCount = 96;
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.35, 0.55, 3.0, 6),
      new THREE.MeshLambertMaterial({ color: 0x5c4033 }),
      treeCount
    );
    const canopyLowInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.3, 4.2, 7),
      new THREE.MeshLambertMaterial({ color: 0x1e4d2b }),
      treeCount
    );
    const canopyHighInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.7, 3.4, 7),
      new THREE.MeshLambertMaterial({ color: 0x2d6a3e }),
      treeCount
    );
    const _envColor = new THREE.Color();

    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.12;
      const radius = 36 + ((i * 23) % 130);
      let [x, z] = nudgeClearOfZones(Math.cos(angle) * radius, Math.sin(angle) * radius, 1.5);
      // Avoid spawning lush green pines inside the Volcanic Caldera lava field
      if (Math.hypot(x + 145, z - 135) < 76) {
        const pushAng = Math.atan2(z - 135, x + 145);
        x = -145 + Math.cos(pushAng) * 84;
        z = 135 + Math.sin(pushAng) * 84;
      }
      const gy = getOverworldTerrainHeight(x, z);
      const s = 0.85 + (i % 5) * 0.11;

      _dummyObj.position.set(x, gy + 1.25 * s, z);
      _dummyObj.scale.set(s, s, s);
      _dummyObj.rotation.set(0, i * 0.7, 0);
      _dummyObj.updateMatrix();
      trunkInst.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(x, gy + 3.85 * s, z);
      _dummyObj.updateMatrix();
      canopyLowInst.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(x, gy + 5.95 * s, z);
      _dummyObj.updateMatrix();
      canopyHighInst.setMatrixAt(i, _dummyObj.matrix);

      if (Math.hypot(x - 150, z - 140) < 82) {
        _envColor.setHex(0xdbeafe);
      } else {
        _envColor.setHSL(0.35 + (i % 5) * 0.014, 0.48, 0.25 + (i % 3) * 0.04);
      }
      canopyHighInst.setColorAt(i, _envColor);
    }
    trunkInst.computeBoundingSphere();
    canopyLowInst.computeBoundingSphere();
    canopyHighInst.computeBoundingSphere();
    if (canopyHighInst.instanceColor) canopyHighInst.instanceColor.needsUpdate = true;
    overworldGroup.add(trunkInst, canopyLowInst, canopyHighInst);

    // 3D Sculpted Granite Boulders & Outcrops (48 instances nestled into hills)
    const boulderCount = 48;
    const boulderGeo = new THREE.DodecahedronGeometry(1.15, 0);
    const boulderMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const boulderInst = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderCount);
    for (let i = 0; i < boulderCount; i++) {
      const ang = (i / boulderCount) * Math.PI * 2 + 0.21;
      const rad = 36 + ((i * 31) % 138);
      const [bx, bz] = nudgeClearOfZones(Math.cos(ang) * rad, Math.sin(ang) * rad, 1.0);
      const by = getOverworldTerrainHeight(bx, bz);
      const bs = 0.8 + (i % 4) * 0.48;
      _dummyObj.position.set(bx, by + bs * 0.3, bz);
      _dummyObj.scale.set(bs * 1.25, bs * 0.78, bs);
      _dummyObj.rotation.set((i % 3) * 0.2, i * 1.1, (i % 2) * 0.15);
      _dummyObj.updateMatrix();
      boulderInst.setMatrixAt(i, _dummyObj.matrix);
      _envColor.setHex(i % 2 === 0 ? 0x64748b : 0x475569);
      boulderInst.setColorAt(i, _envColor);
    }
    boulderInst.computeBoundingSphere();
    if (boulderInst.instanceColor) boulderInst.instanceColor.needsUpdate = true;
    overworldGroup.add(boulderInst);

    // 3D Spirit Wildflowers & Luminous Meadow Clusters (64 instances)
    const floraCount = 64;
    const floraGeo = new THREE.OctahedronGeometry(0.28, 0);
    const floraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const floraInst = new THREE.InstancedMesh(floraGeo, floraMat, floraCount);
    const floraPalette = [0xfef08a, 0x38bdf8, 0xf472b6, 0xa7f3d0];
    for (let i = 0; i < floraCount; i++) {
      const ang = (i / floraCount) * Math.PI * 2 + 0.08;
      const rad = 28 + ((i * 19) % 112);
      const [fx, fz] = nudgeClearOfZones(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.5);
      const fy = getOverworldTerrainHeight(fx, fz);
      _dummyObj.position.set(fx, fy + 0.18, fz);
      _dummyObj.scale.set(1.1, 0.7, 1.1);
      _dummyObj.rotation.set(0, i * 0.9, 0);
      _dummyObj.updateMatrix();
      floraInst.setMatrixAt(i, _dummyObj.matrix);
      _envColor.setHex(floraPalette[i % floraPalette.length]);
      floraInst.setColorAt(i, _envColor);
    }
    floraInst.computeBoundingSphere();
    if (floraInst.instanceColor) floraInst.instanceColor.needsUpdate = true;
    overworldGroup.add(floraInst);

    // Pooled Particle Ring Buffer (36 particles via InstancedMesh)
    const particleCapacity = 36;
    const particleMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
      particleCapacity
    );
    particleMesh.frustumCulled = false;
    particleMesh.visible = false;
    scene.add(particleMesh);

    const particles = Array.from({ length: particleCapacity }, () => ({
      active: false,
      x: 0,
      y: -10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
      color: new THREE.Color(0xfacc15),
    }));
    let particleCursor = 0;
    let activeParticleCount = 0;

    let activePerfProfile: RenderPerformanceProfile = initialProfile;

    function spawnParticles(origin: THREE.Vector3, colorHex: number, count = 10) {
      const scaledCount = Math.max(
        2,
        Math.round(count * activePerfProfile.combatParticleScale)
      );
      for (let i = 0; i < scaledCount; i++) {
        const p = particles[particleCursor];
        if (!p.active) activeParticleCount++;
        p.active = true;
        p.x = origin.x + (Math.random() - 0.5) * 0.8;
        p.y = origin.y + 0.9 + Math.random() * 0.6;
        p.z = origin.z + (Math.random() - 0.5) * 0.8;
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 5.5;
        p.vx = Math.cos(ang) * spd;
        p.vy = 2.5 + Math.random() * 4.5;
        p.vz = Math.sin(ang) * spd;
        p.life = 0.42;
        p.maxLife = 0.42;
        p.color.setHex(colorHex);
        particleMesh.setColorAt(particleCursor, p.color);
        particleCursor = (particleCursor + 1) % particleCapacity;
      }
      particleMesh.visible = true;
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    }

    // Pooled Weather Particle System (InstancedMesh, zero-GC in animate loop)
    const weatherParticleCapacity = 320;
    const weatherParticleGeo = new THREE.BoxGeometry(1, 1, 1);
    const weatherParticleMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const weatherParticleMesh = new THREE.InstancedMesh(
      weatherParticleGeo,
      weatherParticleMat,
      weatherParticleCapacity
    );
    weatherParticleMesh.frustumCulled = false;
    weatherParticleMesh.visible = false;
    scene.add(weatherParticleMesh);

    const weatherParticles = Array.from({ length: weatherParticleCapacity }, (_, idx) => ({
      offsetX: (((idx * 37) % 100) / 100 - 0.5) * 52,
      offsetY: (((idx * 53) % 100) / 100) * 22,
      offsetZ: (((idx * 71) % 100) / 100 - 0.5) * 52,
      speedJitter: 0.8 + ((idx * 19) % 40) / 100,
      phase: idx * 0.618,
    }));

    // Player Character
    const playerModel = createAdventurerModel(0x2563eb, true, 'player');
    playerModel.group.position.set(0, 0, 4);
    playerModel.group.rotation.y = Math.PI; // Facing north toward Sanctuary Landmark
    scene.add(playerModel.group);

    // 2.5D Tactical Footing Ring beneath player for crisp miniature diorama grounding
    const playerFootingGeo = new THREE.RingGeometry(0.96, 1.15, 28);
    const playerFootingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const playerFootingRing = new THREE.Mesh(playerFootingGeo, playerFootingMat);
    playerFootingRing.rotation.x = -Math.PI / 2;
    playerFootingRing.position.set(0, 0.04, 4);
    playerFootingRing.renderOrder = 2;
    scene.add(playerFootingRing);

    let playerVelY = 0;
    let isGrounded = true;
    let walkDist = 0;
    let swingAnimTimer = 0;
    let hitstopTimer = 0;
    let cameraTrauma = 0;
    let activeEmoteCmd = '';
    let emoteAnimTimer = 0;

    // Plan 01 & 02: Dodge Roll (i-frames + Just-Dodge) & Target Lock-On 3D Reticle
    let dodgeActiveTimer = 0;
    let dodgeIFrameTimer = 0;
    let dodgeCooldownTimer = 0;
    let dodgeDirX = 0;
    let dodgeDirZ = -1;
    let justDodgeTriggeredForRoll = false;
    let lastDodgeHudPushMs = 0;
    let lastDodgeHudCooldown = -1;
    let lockedMonsterId: string | null = null;
    let lastLockedHudKey = '';

    const lockReticleGroup = new THREE.Group();
    const lockOuterRingGeo = new THREE.RingGeometry(1.15, 1.38, 32);
    const lockOuterRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lockOuterRing = new THREE.Mesh(lockOuterRingGeo, lockOuterRingMat);
    lockOuterRing.rotation.x = -Math.PI / 2;
    lockReticleGroup.add(lockOuterRing);

    const lockInnerRingGeo = new THREE.RingGeometry(0.68, 0.82, 24);
    const lockInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lockInnerRing = new THREE.Mesh(lockInnerRingGeo, lockInnerRingMat);
    lockInnerRing.rotation.x = -Math.PI / 2;
    lockReticleGroup.add(lockInnerRing);

    lockReticleGroup.visible = false;
    lockReticleGroup.renderOrder = 4;
    scene.add(lockReticleGroup);

    // Companion Party Allies (Elena, Kyle, Luke)
    const partyAllyMeshes: Array<{ name: string; group: THREE.Group; weaponGroup: THREE.Group; colorHex: number }> = [
      { ...createAdventurerModel(0xec4899, false, 'elena'), name: 'エレナ', colorHex: 0xec4899 },
      { ...createAdventurerModel(0xf59e0b, false, 'kyle'), name: 'カイル', colorHex: 0xf59e0b },
    ];
    partyAllyMeshes.forEach((ally, idx) => {
      ally.group.position.set(idx === 0 ? -2.8 : 2.8, 0, 6.2);
      scene.add(ally.group);
    });
    let lukeGroup: THREE.Group | null = null;
    let partyAttackCooldown = 0;
    let partySwingAnimTimer = 0;

    // Active 3D Mount & Spirit Pet instances
    let currentMountId: string | null = null;
    let activeMountObj: { group: THREE.Group; leftWing?: THREE.Mesh; rightWing?: THREE.Mesh } | null = null;
    let currentPetId: string | null = null;
    let activePetGroup: THREE.Group | null = null;

    // Remote WebSocket peers & 3D Nameplate Canvas Helper
    const peerMeshes = new Map<string, THREE.Group>();
    const updatePeerLabelSprite = (group: THREE.Group, peer: RemotePeerState) => {
      const now = Date.now();
      const activeEmote =
        peer.lastEmote && peer.lastEmoteAt && now - peer.lastEmoteAt < 3500
          ? peer.lastEmote
          : '';
      const labelText = `Lv.${peer.level || 1} ${peer.name}`;
      const nextKey = `${labelText}|${activeEmote}`;
      if (group.userData.labelKey === nextKey && group.userData.labelSprite) return;

      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = activeEmote ? 96 : 56;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (activeEmote) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath();
          ctx.roundRect(16, 4, canvas.width - 32, 34, 12);
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(activeEmote.slice(0, 18), canvas.width / 2, 21);
        }
        const nameY = activeEmote ? 44 : 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.beginPath();
        ctx.roundRect(24, nameY, canvas.width - 48, 38, 10);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fef08a';
        ctx.fillText(labelText.slice(0, 18), canvas.width / 2, nameY + 19);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      let sprite = group.userData.labelSprite as THREE.Sprite | undefined;
      if (!sprite) {
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        sprite = new THREE.Sprite(mat);
        group.add(sprite);
        group.userData.labelSprite = sprite;
      } else {
        const oldMat = sprite.material as THREE.SpriteMaterial;
        if (oldMat.map) oldMat.map.dispose();
        oldMat.map = tex;
        oldMat.needsUpdate = true;
      }
      sprite.position.set(0, activeEmote ? 3.25 : 2.9, 0);
      sprite.scale.set(2.9, activeEmote ? 0.92 : 0.56, 1);
      group.userData.labelKey = nextKey;
    };

    // Instanced Gathering Nodes (32 nodes rendered with just 2 InstancedMesh draw calls instead of 160!)
    const nodeCount = 32;
    const nodeConfigs = [
      { name: '生命の薬草', color: 0x22c55e },
      { name: '青銅の鉱脈', color: 0xd97706 },
      { name: '星辰の魔晶石', color: 0xa855f7 },
    ];
    const nodeBaseInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.85, 1.05, 0.32, 7),
      new THREE.MeshLambertMaterial({ color: 0x475569 }),
      nodeCount
    );
    const nodeCrystalInst = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xffffff, shininess: 85 }),
      nodeCount
    );
    nodeBaseInst.frustumCulled = false;
    nodeCrystalInst.frustumCulled = false;

    const nodes: NodeEntity[] = [];
    const _nodeColor = new THREE.Color();
    for (let i = 0; i < nodeCount; i++) {
      const cfg = nodeConfigs[i % 3];
      const angle = (i / nodeCount) * Math.PI * 2 + 0.3;
      const radius = 18 + (i % 6) * 24;
      const nx = Math.cos(angle) * radius;
      const nz = Math.sin(angle) * radius;
      const ny = getOverworldTerrainHeight(nx, nz);
      nodes.push({ name: cfg.name, x: nx, z: nz, rotY: i * 0.5, respawnTimer: 0 });

      _dummyObj.position.set(nx, ny + 0.16, nz);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      nodeBaseInst.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(nx, ny + 0.9, nz);
      _dummyObj.scale.set(0.9, 1.5, 0.9);
      _dummyObj.updateMatrix();
      nodeCrystalInst.setMatrixAt(i, _dummyObj.matrix);
      _nodeColor.setHex(cfg.color);
      nodeCrystalInst.setColorAt(i, _nodeColor);
    }
    nodeBaseInst.instanceMatrix.needsUpdate = true;
    nodeCrystalInst.instanceMatrix.needsUpdate = true;
    if (nodeCrystalInst.instanceColor) nodeCrystalInst.instanceColor.needsUpdate = true;
    overworldGroup.add(nodeBaseInst, nodeCrystalInst);

    // Monsters (Overworld + Infinite Boss-Rush Dungeon)
    const monsters: MonsterEntity[] = [];
    const archetypes: Array<'goblin' | 'mage' | 'golem'> = ['goblin', 'mage', 'golem'];

    function getDifficultyConfig() {
      return (
        DIFFICULTY_TIERS.find((d) => d.id === stateRef.current.difficulty) || DIFFICULTY_TIERS[1]
      );
    }

    function keepOutSafeZones(x: number, z: number): { x: number; z: number } {
      let nx = x;
      let nz = z;
      // 1. Initial Spawn Safe Zone around (0, 4) radius 28m
      const distSpawn = Math.hypot(nx - 0, nz - 4);
      if (distSpawn < 28) {
        const ang = Math.atan2(nz - 4, nx - 0);
        nx = Math.cos(ang) * 32;
        nz = 4 + Math.sin(ang) * 32;
      }
      // 2. Sanctuary Village Safe Zone around (-44, 34) radius 32m
      const distVillage = Math.hypot(nx - -44, nz - 34);
      if (distVillage < 32) {
        const ang = Math.atan2(nz - 34, nx - -44);
        nx = -44 + Math.cos(ang) * 35;
        nz = 34 + Math.sin(ang) * 35;
      }
      // 3. Partitioned Infinite Boss-Rush Arena around (0, -135) radius 26m
      const distInfinite = Math.hypot(nx - 0, nz - -135);
      if (distInfinite < 26) {
        const ang = Math.atan2(nz - -135, nx - 0);
        nx = Math.cos(ang) * 28;
        nz = -135 + Math.sin(ang) * 28;
      }
      // 4. Star-Eclipse Raid Altar Keep-Out around (92, -72) radius 22m
      const distRaid = Math.hypot(
        nx - RAID_BOSS_CONFIG.arenaCenter.x,
        nz - RAID_BOSS_CONFIG.arenaCenter.z
      );
      if (distRaid < 22) {
        const ang = Math.atan2(
          nz - RAID_BOSS_CONFIG.arenaCenter.z,
          nx - RAID_BOSS_CONFIG.arenaCenter.x
        );
        nx = RAID_BOSS_CONFIG.arenaCenter.x + Math.cos(ang) * 24;
        nz = RAID_BOSS_CONFIG.arenaCenter.z + Math.sin(ang) * 24;
      }
      // 5. Snow Village Safe Zone around (155, 145) radius 32m
      const distSnowVillage = Math.hypot(nx - SNOW_VILLAGE_CENTER.x, nz - SNOW_VILLAGE_CENTER.z);
      if (distSnowVillage < 32) {
        const ang = Math.atan2(nz - SNOW_VILLAGE_CENTER.z, nx - SNOW_VILLAGE_CENTER.x);
        nx = SNOW_VILLAGE_CENTER.x + Math.cos(ang) * 36;
        nz = SNOW_VILLAGE_CENTER.z + Math.sin(ang) * 36;
      }
      // 6. Central Christmas Tree Plaza Keep-Out around (12, 14) radius 10m
      const distXmasTree = Math.hypot(nx - CHRISTMAS_TREE_POS.x, nz - CHRISTMAS_TREE_POS.z);
      if (distXmasTree < 10) {
        const ang = Math.atan2(nz - CHRISTMAS_TREE_POS.z, nx - CHRISTMAS_TREE_POS.x);
        nx = CHRISTMAS_TREE_POS.x + Math.cos(ang) * 12;
        nz = CHRISTMAS_TREE_POS.z + Math.sin(ang) * 12;
      }
      return { x: nx, z: nz };
    }

    function spawnMonsterEntity(
      archetype: EnemyCombatArchetype,
      index = 0,
      inDungeon = false,
      infiniteFloor?: number,
      labyrinthFloor?: number,
      silentInit = false,
      overridePos?: { x: number; z: number },
      isReinforcement = false,
      isMiniBoss = false,
      secondLabyrinthFloor?: number,
      santaDefeatedOverride?: number
    ) {
      const isRaidBoss = archetype === 'raid_boss';
      const isSantaBoss = archetype === 'santa_boss';
      const isNamahageBoss = archetype === 'namahage_boss';
      const isBoss = archetype === 'boss' || isRaidBoss || isSantaBoss || isNamahageBoss;
      const built = createMonsterModel(archetype);
      let x = 0;
      let z = 0;
      if (overridePos) {
        x = overridePos.x;
        z = overridePos.z;
      } else if (isNamahageBoss) {
        x = NAMAHAGE_BOSS_CONFIG.arenaCenter.x;
        z = NAMAHAGE_BOSS_CONFIG.arenaCenter.z;
      } else if (isSantaBoss) {
        x = CHRISTMAS_BOSS_CONFIG.arenaCenter.x;
        z = CHRISTMAS_BOSS_CONFIG.arenaCenter.z;
      } else if (isRaidBoss) {
        x = RAID_BOSS_CONFIG.arenaCenter.x;
        z = RAID_BOSS_CONFIG.arenaCenter.z;
      } else if (secondLabyrinthFloor && secondLabyrinthFloor > 0) {
        if (isBoss) {
          x = SECOND_LABYRINTH_CENTER.x + activeSecondLabLayout.stairLocalX;
          z = SECOND_LABYRINTH_CENTER.z + Math.max(-34, activeSecondLabLayout.rampStartZ + 5.5);
        } else if (isMiniBoss) {
          x = SECOND_LABYRINTH_CENTER.x + activeSecondLabLayout.miniBossSpawn.x;
          z = SECOND_LABYRINTH_CENTER.z + activeSecondLabLayout.miniBossSpawn.z;
        } else {
          const spawns = activeSecondLabLayout.monsterSpawns;
          const pt = spawns[(index + secondLabyrinthFloor) % spawns.length] || { x: 0, z: 0 };
          x = SECOND_LABYRINTH_CENTER.x + pt.x;
          z = SECOND_LABYRINTH_CENTER.z + pt.z;
        }
      } else if (labyrinthFloor && labyrinthFloor > 0) {
        if (isBoss) {
          x = LABYRINTH_CENTER.x + activeLabyrinthLayout.stairLocalX;
          z = LABYRINTH_CENTER.z + Math.max(-34, activeLabyrinthLayout.rampStartZ + 5.5);
        } else if (isMiniBoss) {
          x = LABYRINTH_CENTER.x + activeLabyrinthLayout.miniBossSpawn.x;
          z = LABYRINTH_CENTER.z + activeLabyrinthLayout.miniBossSpawn.z;
        } else {
          const spawns = activeLabyrinthLayout.monsterSpawns;
          const pt = spawns[(index + labyrinthFloor) % spawns.length] || { x: 0, z: 0 };
          x = LABYRINTH_CENTER.x + pt.x;
          z = LABYRINTH_CENTER.z + pt.z;
        }
      } else if (infiniteFloor && infiniteFloor > 0) {
        x = 0;
        z = -135;
      } else if (isBoss) {
        const inDng = playerModel.group.position.z < -95 && playerModel.group.position.x > -100;
        x = 0;
        z = inDng ? -135 : -36;
      } else if (inDungeon) {
        const ang = (index / 6) * Math.PI * 2 + 0.5;
        const r = 14 + (index % 2) * 10;
        x = Math.cos(ang) * r;
        z = -135 + Math.sin(ang) * r;
      } else {
        const angle = (index / 16) * Math.PI * 2 + 0.4;
        const radius = 34 + (index % 5) * 28;
        const safe = keepOutSafeZones(Math.cos(angle) * radius, Math.sin(angle) * radius);
        x = safe.x;
        z = safe.z;
      }
      const spawnGroundY =
        secondLabyrinthFloor && secondLabyrinthFloor > 0
          ? getSecondLabyrinthFloorElevation(x, z, activeSecondLabLayout)
          : labyrinthFloor && labyrinthFloor > 0
          ? getLabyrinthFloorElevation(x, z, activeLabyrinthLayout)
          : getOverworldTerrainHeight(x, z);
      built.group.position.set(x, spawnGroundY, z);
      if (isNamahageBoss) {
        built.group.scale.setScalar(1.26);
      } else if (isSantaBoss) {
        built.group.scale.setScalar(1.22);
      } else if (infiniteFloor && infiniteFloor > 0 && isBoss) {
        const scaleBoost = Math.min(1.65, 1 + (infiniteFloor - 1) * 0.05);
        built.group.scale.setScalar(scaleBoost);
      } else if (isMiniBoss) {
        built.group.scale.setScalar(secondLabyrinthFloor ? 1.45 : 1.42);
      } else if (secondLabyrinthFloor && secondLabyrinthFloor > 0 && isBoss) {
        built.group.scale.setScalar(1.28 + secondLabyrinthFloor * 0.015);
      } else if (labyrinthFloor && labyrinthFloor > 0 && isBoss) {
        built.group.scale.setScalar(1.25 + labyrinthFloor * 0.015);
      }
      scene.add(built.group);

      const floorCfg = infiniteFloor ? getInfiniteBossFloorConfig(infiniteFloor) : null;
      const labCfg = secondLabyrinthFloor
        ? getSecondLabyrinthFloorConfig(secondLabyrinthFloor)
        : labyrinthFloor
        ? getLabyrinthFloorConfig(labyrinthFloor)
        : null;
      const activeLabFloorNum = secondLabyrinthFloor || labyrinthFloor;
      const miniCfg = isMiniBoss && activeLabFloorNum ? getLabyrinthMiniBossConfig(activeLabFloorNum) : null;
      const reinfPrefix = isReinforcement && !infiniteFloor ? '【援軍】' : '';
      const labTag = secondLabyrinthFloor
        ? `[氷晶第二迷宮B${secondLabyrinthFloor}F] `
        : labyrinthFloor
        ? `[地下迷宮B${labyrinthFloor}F] `
        : '';
      const activeRaidRank: RaidBossRank | undefined = isRaidBoss
        ? stateRef.current.raidBossRank || 'E'
        : undefined;
      const raidRankCfg = activeRaidRank ? getRaidBossRankConfig(activeRaidRank) : null;
      const fieldNames = MONSTER_SPAWN_NAMES.field as Record<string, string>;
      const nameMap: Record<EnemyCombatArchetype, string> = {
        goblin: `${reinfPrefix}${
          infiniteFloor && !isBoss
            ? `【無限迷宮召喚】第${infiniteFloor}層・深淵の影兵`
            : labCfg
            ? `${labTag}${MONSTER_SPAWN_NAMES.labyrinthPrefixes.goblin}`
            : inDungeon
            ? MONSTER_SPAWN_NAMES.dungeon.goblin
            : MONSTER_SPAWN_NAMES.field.goblin
        }`,
        mage: `${reinfPrefix}${
          infiniteFloor && !isBoss
            ? `【無限迷宮召喚】第${infiniteFloor}層・魔導傀儡`
            : labCfg
            ? `${labTag}${MONSTER_SPAWN_NAMES.labyrinthPrefixes.mage}`
            : inDungeon
            ? MONSTER_SPAWN_NAMES.dungeon.mage
            : MONSTER_SPAWN_NAMES.field.mage
        }`,
        golem: `${reinfPrefix}${
          miniCfg
            ? `${secondLabyrinthFloor ? '[第二迷宮] ' : ''}${miniCfg.name}`
            : infiniteFloor && !isBoss
            ? `【無限迷宮召喚】第${infiniteFloor}層・重装機兵`
            : labCfg
            ? `${labTag}${MONSTER_SPAWN_NAMES.labyrinthPrefixes.golem}`
            : inDungeon
            ? MONSTER_SPAWN_NAMES.dungeon.golem
            : MONSTER_SPAWN_NAMES.field.golem
        }`,
        frost_wolf: `${reinfPrefix}${labTag}${fieldNames.frost_wolf || '氷牙フロストウルフ'}`,
        magma_golem: `${reinfPrefix}${labTag}${fieldNames.magma_golem || '溶岩核マグマゴーレム'}`,
        sakura_kitsune: `${reinfPrefix}${labTag}${fieldNames.sakura_kitsune || '桜霊九尾キツネ'}`,
        crystal_wyrm: `${reinfPrefix}${labTag}${fieldNames.crystal_wyrm || '蒼氷晶クリスタルワーム'}`,
        snow_yeti: `${reinfPrefix}${
          miniCfg
            ? `【第二迷宮B${secondLabyrinthFloor}F 小ボス】極寒氷帝イエティ`
            : `${labTag}${fieldNames.snow_yeti || '白銀巨獣スノーイエティ'}`
        }`,
        skeleton_swordsman: `${reinfPrefix}${labTag}${fieldNames.skeleton_swordsman || '骸骨大剣士【武装】'}`,
        goblin_axeman: `${reinfPrefix}${labTag}${fieldNames.goblin_axeman || 'ゴブリン戦斧兵【武装】'}`,
        orc_halberdier: `${reinfPrefix}${labTag}${fieldNames.orc_halberdier || 'オーク斧槍重装兵【武装】'}`,
        dark_mage_staff: `${reinfPrefix}${labTag}${fieldNames.dark_mage_staff || '暗黒魔導杖士【武装】'}`,
        frost_knight_lance: `${reinfPrefix}${labTag}${fieldNames.frost_knight_lance || '氷騎士ランスガード【武装】'}`,
        santa_boss: (() => {
          const defeated = Math.max(
            0,
            Math.floor(
              santaDefeatedOverride !== undefined
                ? santaDefeatedOverride
                : stateRef.current.santaBossDefeatedCount || 0
            )
          );
          const hpMult = getSantaBossHpMultiplier(defeated);
          return defeated > 0
            ? `${CHRISTMAS_BOSS_CONFIG.name} (HP×${hpMult.toLocaleString(undefined, { maximumFractionDigits: 2 })})`
            : CHRISTMAS_BOSS_CONFIG.name;
        })(),
        namahage_boss: NAMAHAGE_BOSS_CONFIG.name,
        boss: labCfg
          ? labCfg.bossName
          : floorCfg
          ? floorCfg.bossName
          : MONSTER_SPAWN_NAMES.field.boss,
        raid_boss: raidRankCfg
          ? `[Rank ${raidRankCfg.rank}] ${RAID_BOSS_CONFIG.name}`
          : RAID_BOSS_CONFIG.name,
        ...(Object.fromEntries(
          EXPANDED_MONSTER_SPECS.map((spec) => [
            spec.archetype,
            `${reinfPrefix}${labTag}${spec.name}`,
          ])
        ) as Record<string, string>),
      } as Record<EnemyCombatArchetype, string>;

      const pattern = getEnemyBehaviorPattern(archetype);
      const diffCfg = getDifficultyConfig();
      const dungeonMult = labCfg
        ? labCfg.hpMultiplier
        : floorCfg
        ? isBoss
          ? floorCfg.hpMultiplier
          : 1 + ((infiniteFloor || 1) - 1) * 0.16
        : inDungeon
        ? 1.35
        : 1.0;
      const raidHpMult = raidRankCfg ? raidRankCfg.hpMult : 1.0;
      const weeklyMods = getWeeklyDayModifiers();
      const weeklyInfiniteHpMult =
        infiniteFloor && infiniteFloor > 0 ? weeklyMods.infiniteBossRushHpMult : 1.0;
      const santaDefeatedCount = Math.max(
        0,
        Math.floor(
          santaDefeatedOverride !== undefined
            ? santaDefeatedOverride
            : stateRef.current.santaBossDefeatedCount || 0
        )
      );
      const maxHp = isSantaBoss
        ? getSantaBossScaledHp(santaDefeatedCount, diffCfg.enemyHpMult)
        : miniCfg
        ? Math.round(miniCfg.hp * (secondLabyrinthFloor ? 1.28 : 1.0) * diffCfg.enemyHpMult)
        : Math.round(
            pattern.baseHp * diffCfg.enemyHpMult * dungeonMult * raidHpMult * weeklyInfiniteHpMult
          );
      const maxStagger = miniCfg ? miniCfg.maxStagger : pattern.maxStagger;

      const entity: MonsterEntity = {
        id: `${archetype}_${Date.now()}_${Math.random()}`,
        archetype,
        name: nameMap[archetype],
        group: built.group,
        telegraphRing: built.telegraphRing,
        hornMesh: built.hornMesh,
        wingGroup: built.wingGroup,
        hp: maxHp,
        maxHp,
        stagger: 0,
        maxStagger,
        isStaggered: false,
        staggerTimer: 0,
        hornBroken: false,
        wingsBroken: false,
        isBoss,
        isMiniBoss,
        raidRank: activeRaidRank,
        infiniteFloor,
        labyrinthFloor,
        secondLabyrinthFloor,
        encountered: false,
        attackCooldown: 1.5 + (index % 3) * 0.6,
        windupTimer: 0,
        koTimer: 0,
        hitFlashTimer: 0,
        orbitAngle: index * 0.6,
        aiState: 'normal',
        fleeTimer: 0,
        callAnimTimer: 0,
        hasCalledReinforcements: isReinforcement,
        aggroBoostTimer: isReinforcement ? 20 : 0,
        isReinforcement,
        summonCooldown: isBoss && infiniteFloor && infiniteFloor >= INFINITE_BOSS_SUMMON_START_FLOOR ? 5.5 : 0,
        evadeDashTimer: 0,
      };
      monsters.push(entity);
      if (isBoss && !silentInit) {
        entity.encountered = true;
        stateRef.current.onMonsterEncounter?.(entity.archetype, entity.name);
        syncBossHud(entity);
      }
    }

    let lastBossHudKey = '';
    function syncBossHud(boss: MonsterEntity | undefined) {
      if (!boss || boss.koTimer > 0) {
        if (lastBossHudKey === 'inactive') return;
        lastBossHudKey = 'inactive';
        stateRef.current.onBossHudUpdate({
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
        return;
      }
      const hpVal = Math.max(0, Math.round(boss.hp));
      const staggerVal = Math.min(boss.maxStagger, Math.round(boss.stagger));
      const telegraphVal = boss.windupTimer > 0;
      const isRaidBoss = boss.archetype === 'raid_boss';
      const isSantaBoss = boss.archetype === 'santa_boss';
      const isNamahageBoss = boss.archetype === 'namahage_boss';
      const bossPattern = getEnemyBehaviorPattern(boss.archetype);
      const phase2Ratio = bossPattern.phase2ThresholdRatio ?? 0.5;
      const raidPhase: 1 | 2 | undefined = isRaidBoss
        ? boss.hp <= boss.maxHp * phase2Ratio
          ? 2
          : 1
        : undefined;
      const evadeActive = Boolean(boss.infiniteFloor && boss.infiniteFloor >= INFINITE_BOSS_EVADE_START_FLOOR);
      const summonActive = Boolean(boss.infiniteFloor && boss.infiniteFloor >= INFINITE_BOSS_SUMMON_START_FLOOR);
      const key = `${boss.name}|${hpVal}|${boss.maxHp}|${staggerVal}|${boss.isStaggered}|${boss.hornBroken}|${boss.wingsBroken}|${telegraphVal}|${boss.infiniteFloor || 0}|${boss.labyrinthFloor || 0}|${boss.secondLabyrinthFloor || 0}|${isSantaBoss}|${isNamahageBoss}|${raidPhase || 0}|${evadeActive}|${summonActive}`;
      if (key === lastBossHudKey) return;
      lastBossHudKey = key;
      stateRef.current.onBossHudUpdate({
        active: true,
        name: boss.name,
        hp: hpVal,
        maxHp: boss.maxHp,
        stagger: staggerVal,
        maxStagger: boss.maxStagger,
        isStaggered: boss.isStaggered,
        hornBroken: boss.hornBroken,
        wingsBroken: boss.wingsBroken,
        telegraphActive: telegraphVal,
        infiniteFloor: boss.infiniteFloor,
        labyrinthFloor: boss.labyrinthFloor,
        secondLabyrinthFloor: boss.secondLabyrinthFloor,
        isRaidBoss,
        isSantaBoss,
        isNamahageBoss,
        raidPhase,
        evadeActive,
        summonActive,
      });
    }

    function spawnLabyrinthWave(floor: number) {
      for (let i = monsters.length - 1; i >= 0; i--) {
        if (monsters[i].labyrinthFloor) {
          scene.remove(monsters[i].group);
          (monsters[i].telegraphRing.material as THREE.Material).dispose();
          monsters.splice(i, 1);
        }
      }
      const cfg = getLabyrinthFloorConfig(floor);
      const labPool: EnemyCombatArchetype[] = [
        'goblin',
        'mage',
        'golem',
        'skeleton_swordsman',
        'goblin_axeman',
        'dark_mage_staff',
        'killer_hornet',
        'shadow_panther',
        'royal_guard_bee',
        'obsidian_scorpion',
      ];
      const normalSpawnCount = Math.min(9, 5 + Math.floor(floor / 6));
      for (let i = 0; i < normalSpawnCount; i++) {
        spawnMonsterEntity(labPool[(i + floor) % labPool.length], i, true, undefined, floor);
      }
      // Every floor spawns 1 Mini-Boss in the northern chamber
      spawnMonsterEntity('golem', 0, true, undefined, floor, false, undefined, false, true);
      if (cfg.isBossFloor) {
        spawnMonsterEntity('boss', 0, true, undefined, floor);
      }
    }

    function spawnSecondLabyrinthWave(floor: number) {
      for (let i = monsters.length - 1; i >= 0; i--) {
        if (monsters[i].secondLabyrinthFloor) {
          scene.remove(monsters[i].group);
          (monsters[i].telegraphRing.material as THREE.Material).dispose();
          monsters.splice(i, 1);
        }
      }
      const cfg = getSecondLabyrinthFloorConfig(floor);
      const secPool: EnemyCombatArchetype[] = [
        'crystal_wyrm',
        'frost_knight_lance',
        'dark_mage_staff',
        'frost_wolf',
        'skeleton_swordsman',
        'orc_halberdier',
        'crystal_beetle',
        'frost_bee',
        'polar_bear',
        'tundra_elk',
      ];
      const normalSpawnCount = Math.min(9, 5 + Math.floor(floor / 5));
      for (let i = 0; i < normalSpawnCount; i++) {
        spawnMonsterEntity(
          secPool[(i + floor) % secPool.length],
          i,
          true,
          undefined,
          undefined,
          false,
          undefined,
          false,
          false,
          floor
        );
      }
      // Mini-boss Snow Yeti in the northern chamber of every 2nd Labyrinth floor
      spawnMonsterEntity('snow_yeti', 0, true, undefined, undefined, false, undefined, false, true, floor);
      if (cfg.isBossFloor) {
        spawnMonsterEntity('boss', 0, true, undefined, undefined, false, undefined, false, false, floor);
      }
    }

    // 16 Overworld monsters outside safe zones (weather-weighted) + Biome/Armed + 25 Expanded Bee/Animal/Nature Species
    const initialWeather = stateRef.current.weather || 'sunny';
    for (let i = 0; i < 16; i++) {
      spawnMonsterEntity(pickMonsterArchetypeForWeather(initialWeather, (i + 0.5) / 16), i, false);
    }
    const biomeSpeciesSpawns: Array<{ archetype: EnemyCombatArchetype; x: number; z: number }> = [
      // Frost Tundra Biome (around 150, 140 — outside Snow Village safe zone radius 32)
      { archetype: 'frost_wolf', x: 108, z: 122 },
      { archetype: 'frost_wolf', x: 194, z: 118 },
      { archetype: 'snow_yeti', x: 116, z: 186 },
      { archetype: 'frost_knight_lance', x: 196, z: 174 },
      { archetype: 'frost_bee', x: 104, z: 152 },
      { archetype: 'snow_owl', x: 188, z: 104 },
      { archetype: 'tundra_elk', x: 126, z: 192 },
      { archetype: 'polar_bear', x: 198, z: 158 },
      { archetype: 'crystal_beetle', x: 102, z: 172 },
      { archetype: 'starlight_ram', x: 178, z: 192 },
      // Volcanic Caldera Biome (around -145, 135)
      { archetype: 'magma_golem', x: -130, z: 112 },
      { archetype: 'orc_halberdier', x: -168, z: 148 },
      { archetype: 'dark_mage_staff', x: -120, z: 162 },
      { archetype: 'crimson_vespa', x: -112, z: 124 },
      { archetype: 'lava_salamander', x: -158, z: 118 },
      { archetype: 'ember_hound', x: -140, z: 168 },
      { archetype: 'obsidian_scorpion', x: -178, z: 132 },
      // Sakura Spirit Forest Biome (around 155, 0)
      { archetype: 'sakura_kitsune', x: 142, z: -26 },
      { archetype: 'sakura_kitsune', x: 172, z: 24 },
      { archetype: 'skeleton_swordsman', x: 132, z: 18 },
      { archetype: 'venom_wasp', x: 148, z: -42 },
      { archetype: 'royal_guard_bee', x: 184, z: -8 },
      { archetype: 'forest_bear', x: 138, z: 40 },
      { archetype: 'emerald_serpent', x: 166, z: -32 },
      { archetype: 'sakura_crane', x: 180, z: 36 },
      { archetype: 'gale_mantis', x: 124, z: -12 },
      // Plains Outskirts (Bees, Animals, Tortoise, Armed & Crystal Monsters)
      { archetype: 'goblin_axeman', x: 42, z: 48 },
      { archetype: 'crystal_wyrm', x: 88, z: -22 },
      { archetype: 'honey_bee', x: 46, z: -28 },
      { archetype: 'honey_bee', x: 58, z: -18 },
      { archetype: 'killer_hornet', x: 74, z: -38 },
      { archetype: 'golden_bumblebee', x: 64, z: 40 },
      { archetype: 'thunder_hornet', x: -72, z: 26 },
      { archetype: 'wild_boar', x: -48, z: -28 },
      { archetype: 'shadow_panther', x: -84, z: -56 },
      { archetype: 'thunder_stag', x: 76, z: 12 },
      { archetype: 'crimson_hawk', x: -38, z: 68 },
      { archetype: 'moss_tortoise', x: -56, z: 34 },
    ];
    biomeSpeciesSpawns.forEach((sp, idx) => {
      spawnMonsterEntity(sp.archetype, 20 + idx, false, undefined, undefined, true, {
        x: sp.x,
        z: sp.z,
      });
    });

    spawnMonsterEntity('boss', 0, true, 1, undefined, true);
    spawnMonsterEntity('raid_boss', 0, false, undefined, undefined, true);
    spawnLabyrinthWave(1);
    spawnSecondLabyrinthWave(1);

    // Active skill ring wave & 3D slash arc effects
    const ringWaves: RingWaveEffect[] = [];
    const sharedRingWaveGeo = new THREE.RingGeometry(0.25, 1.0, 24);
    const slashArcGeo = new THREE.RingGeometry(1.1, 2.2, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const slashArcs: Array<{ mesh: THREE.Mesh; life: number; maxLife: number }> = [];

    // Expose World API to React
    worldApiRef.current = {
      triggerSkill: (colorHex, radius, damage, staggerDmg) => {
        swingAnimTimer = 0.28;
        const ringMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(sharedRingWaveGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(playerModel.group.position);
        ring.position.y = playerModel.group.position.y + 0.14;
        ring.scale.setScalar(0.2 * radius);
        scene.add(ring);
        ringWaves.push({ mesh: ring, maxRadius: radius, progress: 0 });

        // 3D Whip Slash Arc ahead of the player
        const slashMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        });
        const slashMesh = new THREE.Mesh(slashArcGeo, slashMat);
        slashMesh.position.copy(playerModel.group.position);
        slashMesh.position.y += 1.15;
        slashMesh.rotation.order = 'YXZ';
        slashMesh.rotation.y = playerModel.group.rotation.y - Math.PI / 2;
        slashMesh.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.42;
        slashMesh.scale.setScalar(Math.max(0.85, radius * 0.34));
        scene.add(slashMesh);
        slashArcs.push({ mesh: slashMesh, life: 0.24, maxLife: 0.24 });

        let hitCount = 0;
        let totalDamageDealt = 0;
        const gatheredNodes: string[] = [];

        monsters.forEach((m) => {
          if (m.koTimer > 0) return;
          const dist = m.group.position.distanceTo(playerModel.group.position);
          if (dist <= radius + getEnemyHitboxRadius(m.archetype)) {
            if (!m.encountered) {
              m.encountered = true;
              stateRef.current.onMonsterEncounter?.(m.archetype, m.name);
            }
            if (
              m.isBoss &&
              m.infiniteFloor &&
              shouldInfiniteBossEvade(m.infiniteFloor, m.isStaggered, Math.random())
            ) {
              m.evadeDashTimer = 0.28;
              _vecA.subVectors(m.group.position, playerModel.group.position).setY(0);
              if (_vecA.lengthSq() > 0.001) _vecA.normalize();
              else _vecA.set(1, 0, 0);
              _vecB.set(-_vecA.z, 0, _vecA.x);
              m.group.position.addScaledVector(_vecB, (Math.random() < 0.5 ? 1 : -1) * 4.4);
              const dInf = Math.hypot(m.group.position.x, m.group.position.z + 135);
              if (dInf > 18.0) {
                const ang = Math.atan2(m.group.position.z + 135, m.group.position.x);
                m.group.position.x = Math.cos(ang) * 17.5;
                m.group.position.z = -135 + Math.sin(ang) * 17.5;
              }
              spawnParticles(m.group.position, 0x38bdf8, 12);
              soundFX.playJump();
              stateRef.current.onInfiniteBossGimmick?.('evade', m.name, m.infiniteFloor);
              return;
            }
            hitCount++;
            const isCrit = m.isStaggered;
            const actualDmg = isCrit ? Math.round(damage * 1.5) : damage;
            totalDamageDealt += actualDmg;
            m.hp -= actualDmg;
            m.stagger += staggerDmg;
            m.hitFlashTimer = 0.08;
            stateRef.current.onDamageDealt?.(actualDmg, m.name, isCrit, false);

            // Calamity Boss Damage Reflect Barrier bounces 35% damage back!
            if (m.reflectTimer && m.reflectTimer > 0 && actualDmg > 0) {
              const reflectedDmg = Math.max(12, Math.min(450, Math.round(actualDmg * 0.35)));
              stateRef.current.onPlayerDamage(reflectedDmg, `${m.name}の反射バリア`);
              spawnParticles(playerModel.group.position, 0xfef08a, 10);
            }

            // Knockback impulse on non-boss
            _vecA.subVectors(m.group.position, playerModel.group.position).setY(0).normalize();
            m.group.position.addScaledVector(_vecA, m.isBoss ? 0.18 : 0.9);
            if (!m.isBoss && !m.labyrinthFloor && !m.infiniteFloor) {
              const safePos = keepOutSafeZones(m.group.position.x, m.group.position.z);
              m.group.position.x = safePos.x;
              m.group.position.z = safePos.z;
            }

            spawnParticles(m.group.position, colorHex, 8);

            // Stagger & Part Break logic for Boss / Raid Boss
            if (!m.isStaggered && m.stagger >= m.maxStagger) {
              m.isStaggered = true;
              m.staggerTimer = 4.0;
              m.windupTimer = 0;
              cameraTrauma = Math.min(1, cameraTrauma + 0.45);
            }

            if (m.isBoss) {
              const partBreakCfg = getEnemyBehaviorPattern(m.archetype).partBreak;
              if (partBreakCfg) {
                if (!m.hornBroken && m.hp <= m.maxHp * partBreakCfg.hornHpRatio) {
                  m.hornBroken = true;
                  if (m.hornMesh) m.hornMesh.visible = false;
                  stateRef.current.onPartBreak(partBreakCfg.hornBreakLabel);
                }
                if (!m.wingsBroken && m.hp <= m.maxHp * partBreakCfg.wingsHpRatio) {
                  m.wingsBroken = true;
                  if (m.wingGroup) m.wingGroup.visible = false;
                  stateRef.current.onPartBreak(partBreakCfg.wingsBreakLabel);
                }
              }
              syncBossHud(m);
            }

            if (m.hp <= 0) {
              m.hp = 0;
              m.koTimer = 0.35;
              hitstopTimer = 0.06;
              cameraTrauma = Math.min(1, cameraTrauma + (m.isBoss ? 0.7 : 0.35));
              soundFX.playHit(true);
              stateRef.current.onMonsterKill(
                m.name,
                m.isBoss,
                m.archetype,
                m.infiniteFloor,
                m.secondLabyrinthFloor ?? m.labyrinthFloor,
                m.isMiniBoss,
                Boolean(m.secondLabyrinthFloor),
                m.calamityBossId
              );
              if (m.isBoss) {
                syncBossHud(undefined);
                if (m.infiniteFloor) {
                  for (let mi = monsters.length - 1; mi >= 0; mi--) {
                    const other = monsters[mi];
                    if (other !== m && other.infiniteFloor && !other.isBoss && other.koTimer === 0) {
                      other.hp = 0;
                      other.koTimer = 0.3;
                    }
                  }
                }
              }
            }
          }
        });

        if (hitCount > 0) {
          hitstopTimer = Math.max(hitstopTimer, 0.04);
          cameraTrauma = Math.min(1, cameraTrauma + 0.22);
          soundFX.playHit(false);
        }

        // Gather nearby active nodes (InstancedMesh update)
        let gatheredAnyNode = false;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (n.respawnTimer > 0) continue;
          const dx = n.x - playerModel.group.position.x;
          const dz = n.z - playerModel.group.position.z;
          if (dx * dx + dz * dz <= 5.2 * 5.2) {
            n.respawnTimer = 7.0;
            gatheredAnyNode = true;
            _dummyObj.position.set(0, -30, 0);
            _dummyObj.scale.setScalar(0.001);
            _dummyObj.updateMatrix();
            nodeBaseInst.setMatrixAt(i, _dummyObj.matrix);
            nodeCrystalInst.setMatrixAt(i, _dummyObj.matrix);
            gatheredNodes.push(n.name);
            _vecA.set(n.x, getOverworldTerrainHeight(n.x, n.z) + 0.5, n.z);
            spawnParticles(_vecA, 0x22c55e, 6);
            soundFX.playGather();
            stateRef.current.onNodeGather(n.name);
          }
        }
        if (gatheredAnyNode) {
          nodeBaseInst.instanceMatrix.needsUpdate = true;
          nodeCrystalInst.instanceMatrix.needsUpdate = true;
        }

        return { hitCount, gatheredNodes, totalDamageDealt };
      },

      triggerEmoteAnim: (cmd: string) => {
        activeEmoteCmd = cmd;
        emoteAnimTimer = 2.4;
        const colorMap: Record<string, number> = {
          '/wave': 0x38bdf8,
          '/cheer': 0xfacc15,
          '/bow': 0xa855f7,
          '/dance': 0xf43f5e,
        };
        spawnParticles(playerModel.group.position, colorMap[cmd] ?? 0xfacc15, 16);
      },

      startInfiniteBossFloor: (floor: number) => {
        // Remove any existing infinite dungeon boss & summoned minions before spawning the new floor boss
        for (let i = monsters.length - 1; i >= 0; i--) {
          if (monsters[i].infiniteFloor) {
            scene.remove(monsters[i].group);
            (monsters[i].telegraphRing.material as THREE.Material).dispose();
            monsters.splice(i, 1);
          }
        }
        spawnMonsterEntity('boss', 0, true, Math.max(1, floor));
        cameraTrauma = 0.5;
        soundFX.playBossSpawn();
      },

      startLabyrinthFloor: (floor: number) => {
        const clampedFloor = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, floor));
        if (stateRef.current.labyrinthLayout && stateRef.current.labyrinthLayout.floor === clampedFloor) {
          syncLabyrinthGeometry(stateRef.current.labyrinthLayout);
        }
        spawnLabyrinthWave(clampedFloor);
        cameraTrauma = 0.45;
        soundFX.playBossSpawn();
      },

      startSecondLabyrinthFloor: (floor: number) => {
        const clampedFloor = Math.max(1, Math.min(SECOND_LABYRINTH_TOTAL_FLOORS, floor));
        if (
          stateRef.current.secondLabyrinthLayout &&
          stateRef.current.secondLabyrinthLayout.floor === clampedFloor
        ) {
          syncSecondLabyrinthGeometry(stateRef.current.secondLabyrinthLayout);
        }
        spawnSecondLabyrinthWave(clampedFloor);
        cameraTrauma = 0.48;
        soundFX.playBossSpawn();
      },

      summonLuke: () => {
        if (lukeGroup) return;
        const built = createAdventurerModel(0x10b981, false, 'luke');
        lukeGroup = built.group;
        lukeGroup.position.set(
          playerModel.group.position.x + 2.8,
          0,
          playerModel.group.position.z + 2.2
        );
        scene.add(lukeGroup);
        spawnParticles(lukeGroup.position, 0x10b981, 10);
      },

      spawnWorldBoss: () => {
        const existingBoss = monsters.find(
          (m) =>
            m.archetype === 'boss' &&
            !m.infiniteFloor &&
            !m.labyrinthFloor &&
            !m.secondLabyrinthFloor &&
            m.koTimer === 0
        );
        if (existingBoss) {
          syncBossHud(existingBoss);
          return;
        }
        spawnMonsterEntity('boss', 0, false);
        cameraTrauma = 0.55;
        soundFX.playBossSpawn();
      },

      spawnSantaBoss: (defeatedCountOverride?: number) => {
        const effectiveDefeated = Math.max(
          0,
          Math.floor(
            defeatedCountOverride !== undefined
              ? defeatedCountOverride
              : stateRef.current.santaBossDefeatedCount || 0
          )
        );
        const expectedMaxHp = getSantaBossScaledHp(
          effectiveDefeated,
          getDifficultyConfig().enemyHpMult
        );
        const existingIdx = monsters.findIndex(
          (m) => m.archetype === 'santa_boss' && m.koTimer === 0
        );
        if (existingIdx >= 0) {
          const existingSanta = monsters[existingIdx];
          if (existingSanta.hp === existingSanta.maxHp && existingSanta.maxHp !== expectedMaxHp) {
            scene.remove(existingSanta.group);
            (existingSanta.telegraphRing.material as THREE.Material).dispose();
            monsters.splice(existingIdx, 1);
          } else {
            syncBossHud(existingSanta);
            cameraTrauma = 0.5;
            soundFX.playBossSpawn();
            return;
          }
        }
        spawnMonsterEntity(
          'santa_boss',
          0,
          false,
          undefined,
          undefined,
          false,
          undefined,
          false,
          false,
          undefined,
          effectiveDefeated
        );
        spawnParticles(
          _vecA.set(CHRISTMAS_BOSS_CONFIG.arenaCenter.x, 1.5, CHRISTMAS_BOSS_CONFIG.arenaCenter.z),
          0xfde047,
          20
        );
        cameraTrauma = 0.6;
        soundFX.playBossSpawn();
      },

      spawnNamahageBoss: (): boolean => {
        // Strict January-only (1 month: Jan 1 - Jan 31) runtime playability gate
        if (!isJanuaryEventPlayable(new Date())) {
          return false;
        }
        const existingIdx = monsters.findIndex(
          (m) => m.archetype === 'namahage_boss' && m.koTimer === 0
        );
        if (existingIdx >= 0) {
          syncBossHud(monsters[existingIdx]);
          cameraTrauma = 0.55;
          soundFX.playBossSpawn();
          return true;
        }
        spawnMonsterEntity('namahage_boss', 0, false);
        spawnParticles(
          _vecA.set(NAMAHAGE_BOSS_CONFIG.arenaCenter.x, 1.6, NAMAHAGE_BOSS_CONFIG.arenaCenter.z),
          0xef4444,
          24
        );
        cameraTrauma = 0.65;
        soundFX.playBossSpawn();
        return true;
      },

      spawnRaidBoss: () => {
        const desiredRank = stateRef.current.raidBossRank || 'E';
        const existingIdx = monsters.findIndex(
          (m) => m.archetype === 'raid_boss' && m.koTimer === 0
        );
        if (existingIdx >= 0) {
          const existingRaid = monsters[existingIdx];
          if (existingRaid.hp === existingRaid.maxHp && existingRaid.raidRank !== desiredRank) {
            scene.remove(existingRaid.group);
            (existingRaid.telegraphRing.material as THREE.Material).dispose();
            monsters.splice(existingIdx, 1);
          } else {
            syncBossHud(existingRaid);
            cameraTrauma = 0.55;
            soundFX.playBossSpawn();
            return;
          }
        }
        spawnMonsterEntity('raid_boss', 0, false);
        cameraTrauma = 0.65;
        soundFX.playBossSpawn();
      },

      spawnCalamityBoss: (bossId: string) => {
        const def = getCalamityBossById(bossId);
        if (!def) return false;
        // Remove previous calamity boss & its reinforcement minions so the fight stays crisp
        for (let i = monsters.length - 1; i >= 0; i--) {
          const existing = monsters[i];
          if (existing.calamityBossId || (existing.isReinforcement && !existing.infiniteFloor && !existing.labyrinthFloor)) {
            scene.remove(existing.group);
            (existing.telegraphRing.material as THREE.Material).dispose();
            monsters.splice(i, 1);
          }
        }
        // Position the boss 16m ahead of the player (or outside village safe zone)
        const forwardAng = playerModel.group.rotation.y;
        let sx = playerModel.group.position.x + Math.sin(forwardAng) * 16;
        let sz = playerModel.group.position.z + Math.cos(forwardAng) * 16;
        const safe = keepOutSafeZones(sx, sz);
        sx = THREE.MathUtils.clamp(safe.x, -220, 220);
        sz = THREE.MathUtils.clamp(safe.z, -220, 220);
        const beforeLen = monsters.length;
        spawnMonsterEntity('boss', 0, false, undefined, undefined, false, { x: sx, z: sz });
        if (monsters.length > beforeLen) {
          const spawned = monsters[monsters.length - 1];
          const diffCfg =
            DIFFICULTY_TIERS.find((d) => d.id === stateRef.current.difficulty) || DIFFICULTY_TIERS[1];
          const scaledHp = Math.round(def.baseHp * diffCfg.enemyHpMult);
          spawned.name = def.name;
          spawned.hp = scaledHp;
          spawned.maxHp = scaledHp;
          spawned.calamityBossId = def.id;
          spawned.calamityGimmicks = def.gimmicks.slice();
          spawned.calamityGimmickIntervalSec = def.gimmickIntervalSec;
          spawned.calamityGimmickCooldown = 3.0;
          spawned.calamityAtkOverride = def.baseAtk;
          spawned.reflectTimer = 0;
          spawned.group.scale.setScalar(def.scale);
          // Apply distinct body & accent tint per boss so all 25 look unique
          let meshIdx = 0;
          spawned.group.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh && obj !== spawned.telegraphRing) {
              const mesh = obj as THREE.Mesh;
              if (mesh.material && !Array.isArray(mesh.material)) {
                const cloned = (mesh.material as THREE.MeshStandardMaterial).clone();
                if (cloned.color) {
                  cloned.color.setHex(meshIdx % 2 === 0 ? def.bodyColorHex : def.accentColorHex);
                }
                if (cloned.emissive && meshIdx % 2 === 1) {
                  cloned.emissive.setHex(def.accentColorHex);
                  cloned.emissiveIntensity = 0.45;
                }
                mesh.material = cloned;
                meshIdx++;
              }
            }
          });
          syncBossHud(spawned);
          spawnParticles(_vecA.set(sx, 2.0, sz), def.accentColorHex, 28);
          cameraTrauma = 0.72;
          soundFX.playBossSpawn();
          return true;
        }
        return false;
      },

      triggerRemoteAction: (rx, ry, rz, colorHex, radius) => {
        const ringMat = new THREE.MeshBasicMaterial({
          color: colorHex || 0xf59e0b,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(sharedRingWaveGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(rx, ry + 0.16, rz);
        ring.scale.setScalar(0.2 * Math.max(2, radius));
        scene.add(ring);
        ringWaves.push({ mesh: ring, maxRadius: Math.max(2, radius), progress: 0 });
        spawnParticles(_vecA.set(rx, ry + 0.6, rz), colorHex || 0xf59e0b, 10);
      },

      syncRemoteBossHp: (bossName, nextHp, isRaidBoss) => {
        const targetBoss = monsters.find(
          (m) =>
            m.isBoss &&
            m.koTimer === 0 &&
            m.hp > 0 &&
            (isRaidBoss ? m.archetype === 'raid_boss' : m.archetype === 'boss') &&
            m.name === bossName
        );
        if (!targetBoss || nextHp >= targetBoss.hp) return;
        targetBoss.hp = Math.max(0, nextHp);
        targetBoss.hitFlashTimer = 0.08;
        spawnParticles(targetBoss.group.position, 0xfbbf24, 6);
        const partBreakCfg = getEnemyBehaviorPattern(targetBoss.archetype).partBreak;
        if (partBreakCfg) {
          if (!targetBoss.hornBroken && targetBoss.hp <= targetBoss.maxHp * partBreakCfg.hornHpRatio) {
            targetBoss.hornBroken = true;
            if (targetBoss.hornMesh) targetBoss.hornMesh.visible = false;
          }
          if (!targetBoss.wingsBroken && targetBoss.hp <= targetBoss.maxHp * partBreakCfg.wingsHpRatio) {
            targetBoss.wingsBroken = true;
            if (targetBoss.wingGroup) targetBoss.wingGroup.visible = false;
          }
        }
        if (targetBoss.hp <= 0) {
          targetBoss.hp = 0;
          targetBoss.koTimer = 0.35;
          syncBossHud(undefined);
          stateRef.current.onMonsterKill(
            targetBoss.name,
            targetBoss.isBoss,
            targetBoss.archetype,
            targetBoss.infiniteFloor,
            targetBoss.secondLabyrinthFloor ?? targetBoss.labyrinthFloor,
            targetBoss.isMiniBoss,
            Boolean(targetBoss.secondLabyrinthFloor),
            targetBoss.calamityBossId
          );
        } else {
          syncBossHud(targetBoss);
        }
      },

      castFishingBobber: () => {
        bobberSplashTimer = 1.8;
        spawnParticles(starlightPond.group.position, 0x38bdf8, 12);
        soundFX.playSplash();
      },

      triggerTreasureExcavateFx: () => {
        treasureExcavateFxTimer = 2.8;
        if (!treasureDigSite.group.visible) {
          const px = playerModel.group.position.x;
          const pz = playerModel.group.position.z;
          treasureDigSite.group.position.set(px, getOverworldTerrainHeight(px, pz), pz);
          treasureDigSite.group.visible = true;
        }
        spawnParticles(treasureDigSite.group.position, 0xf59e0b, 22);
        spawnParticles(treasureDigSite.group.position, 0x38bdf8, 12);
        soundFX.playVictory();
      },

      teleportTo: (tx: number, tz: number) => {
        infiniteArenaAuthorized =
          Math.hypot(tx - INFINITE_ARENA_CENTER.x, tz - INFINITE_ARENA_CENTER.z) < 22.0;
        stairPortalCooldown = 1.6;
        const inLabDest = tx < -135 && tz < -135;
        const inSecondLabDest = tx > 165 && tz < -165;
        if (inLabDest && stateRef.current.labyrinthLayout) {
          syncLabyrinthGeometry(stateRef.current.labyrinthLayout);
        }
        if (inSecondLabDest && stateRef.current.secondLabyrinthLayout) {
          syncSecondLabyrinthGeometry(stateRef.current.secondLabyrinthLayout);
        }
        const startY = inSecondLabDest
          ? getSecondLabyrinthFloorElevation(tx, tz, activeSecondLabLayout)
          : inLabDest
          ? getLabyrinthFloorElevation(tx, tz, activeLabyrinthLayout)
          : getOverworldTerrainHeight(tx, tz);
        playerModel.group.position.set(tx, startY, tz);
        if (inLabDest || inSecondLabDest) {
          playerModel.group.rotation.y = Math.PI;
          targetCameraYaw = 0;
        }
        playerVelY = 0;
        isGrounded = true;
        camLookAtInitialized = false;
        spawnParticles(playerModel.group.position, 0xa855f7, 14);
        lastZoneSyncKey = '';
        stateRef.current.onPlayerMove({
          x: Math.round(tx),
          y: Math.round(startY),
          z: Math.round(tz),
          rotation: Number(playerModel.group.rotation.y.toFixed(2)),
        });
      },

      resetWorld: () => {
        infiniteArenaAuthorized = false;
        stairPortalCooldown = 1.0;
        playerModel.group.position.set(0, 0, 4);
        playerModel.group.rotation.y = Math.PI;
        targetCameraYaw = 0;
        targetCameraPitch = 0.44;
        targetCameraZoom = 1.0;
        playerVelY = 0;
        isGrounded = true;
        camLookAtInitialized = false;
        lastZoneSyncKey = '';
        stateRef.current.onPlayerMove({ x: 0, y: 0, z: 4, rotation: 3.14 });
      },

      resolveRadarClick: (normX: number, normY: number) => {
        const w = 240;
        const pad = 10;
        const mx = normX * w;
        const my = normY * w;
        const inLab = playerModel.group.position.x < -135 && playerModel.group.position.z < -135;
        const inSecondLab = playerModel.group.position.x > 165 && playerModel.group.position.z < -165;
        if (inLab) {
          const span = 108;
          const wx = THREE.MathUtils.clamp(-249 + ((mx - pad) / (w - pad * 2)) * span, -246, -144);
          const wz = THREE.MathUtils.clamp(-249 + ((my - pad) / (w - pad * 2)) * span, -246, -144);
          return { x: Math.round(wx), z: Math.round(wz), inLabyrinth: true };
        }
        if (inSecondLab) {
          const span = 108;
          const minX = SECOND_LABYRINTH_CENTER.x - 54;
          const minZ = SECOND_LABYRINTH_CENTER.z - 54;
          const wx = THREE.MathUtils.clamp(
            minX + ((mx - pad) / (w - pad * 2)) * span,
            SECOND_LABYRINTH_CENTER.x - 51,
            SECOND_LABYRINTH_CENTER.x + 51
          );
          const wz = THREE.MathUtils.clamp(
            minZ + ((my - pad) / (w - pad * 2)) * span,
            SECOND_LABYRINTH_CENTER.z - 51,
            SECOND_LABYRINTH_CENTER.z + 51
          );
          return { x: Math.round(wx), z: Math.round(wz), inLabyrinth: true };
        }
        const rMode = stateRef.current.radarMode || 'auto';
        const useLocalZoom = rMode !== 'world';
        const centerWX = useLocalZoom ? playerModel.group.position.x : 0;
        const centerWZ = useLocalZoom ? playerModel.group.position.z : 0;
        const halfSpan = useLocalZoom ? 92 : 275;
        const wx = THREE.MathUtils.clamp(
          centerWX + ((mx - w / 2) / (w / 2 - pad)) * halfSpan,
          -270,
          270
        );
        const wz = THREE.MathUtils.clamp(
          centerWZ + ((my - w / 2) / (w / 2 - pad)) * halfSpan,
          -270,
          270
        );
        return { x: Math.round(wx), z: Math.round(wz), inLabyrinth: false };
      },

      setCameraPreset: (preset) => {
        if (preset === 'reset') {
          targetCameraYaw = (playerModel.group.rotation.y + Math.PI) % (Math.PI * 2);
          targetCameraPitch = 0.44;
          const distPreset = stateRef.current.controlPrefs?.pc.defaultCameraDistance || 'normal';
          targetCameraZoom = getCameraZoomForDistance(distPreset);
        } else if (preset === 'action') {
          targetCameraPitch = 0.3;
          targetCameraZoom = 0.72;
        } else if (preset === 'wide') {
          targetCameraPitch = 0.72;
          targetCameraZoom = 1.38;
        }
      },

      rotateCamera: (deltaYaw, deltaPitch = 0) => {
        targetCameraYaw += deltaYaw;
        targetCameraPitch = THREE.MathUtils.clamp(targetCameraPitch + deltaPitch, 0.16, 1.12);
      },

      setMoveInput: (mx, my) => {
        virtualMoveX = mx;
        virtualMoveY = my;
      },

      setDashInput: (dashing) => {
        virtualDash = dashing;
      },

      triggerJump: () => {
        if (isGrounded && stateRef.current.gameState === 'playing') {
          playerVelY = 10.5;
          isGrounded = false;
          playerModel.group.scale.set(0.86, 1.18, 0.86);
          soundFX.playJump();
        }
      },

      triggerDodge: () => {
        if (stateRef.current.gameState !== 'playing') {
          return { started: false, cooldownRemaining: dodgeCooldownTimer };
        }
        if (dodgeCooldownTimer > 0) {
          return { started: false, cooldownRemaining: Number(dodgeCooldownTimer.toFixed(1)) };
        }
        let dx = virtualMoveX;
        let dz = virtualMoveY;
        const kb = stateRef.current.controlPrefs?.pc.keyBindings || DEFAULT_CONTROL_PREFERENCES.pc.keyBindings;
        if (keysHeld.has(kb.moveUp) || keysHeld.has('ArrowUp')) dz -= 1;
        if (keysHeld.has(kb.moveDown) || keysHeld.has('ArrowDown')) dz += 1;
        if (keysHeld.has(kb.moveLeft) || keysHeld.has('ArrowLeft')) dx -= 1;
        if (keysHeld.has(kb.moveRight) || keysHeld.has('ArrowRight')) dx += 1;
        if (dx !== 0 || dz !== 0) {
          const dlen = Math.hypot(dx, dz) || 1;
          dx /= dlen;
          dz /= dlen;
          const cosY = Math.cos(cameraYaw);
          const sinY = Math.sin(cameraYaw);
          dodgeDirX = dx * cosY + dz * sinY;
          dodgeDirZ = -dx * sinY + dz * cosY;
        } else {
          dodgeDirX = Math.sin(playerModel.group.rotation.y);
          dodgeDirZ = Math.cos(playerModel.group.rotation.y);
        }
        const normD = Math.hypot(dodgeDirX, dodgeDirZ) || 1;
        dodgeDirX /= normD;
        dodgeDirZ /= normD;
        dodgeActiveTimer = 0.28;
        dodgeIFrameTimer = DODGE_IFRAME_SEC;
        dodgeCooldownTimer = DODGE_COOLDOWN_SEC;
        justDodgeTriggeredForRoll = false;
        playerModel.group.rotation.y = Math.atan2(dodgeDirX, dodgeDirZ);
        playerModel.group.scale.set(0.82, 0.9, 1.24);
        spawnParticles(playerModel.group.position, 0x38bdf8, 12);
        soundFX.playJump();
        stateRef.current.onDodgeStateChange?.({
          cooldownRemaining: DODGE_COOLDOWN_SEC,
          isDodging: true,
        });

        // Responsive near-miss Just-Dodge check if an enemy/boss is right about to strike
        const px = playerModel.group.position.x;
        const pz = playerModel.group.position.z;
        for (let i = 0; i < monsters.length; i++) {
          const m = monsters[i];
          if (m.koTimer > 0 || m.windupTimer <= 0 || m.windupTimer > 0.5) continue;
          const mDist = Math.hypot(m.group.position.x - px, m.group.position.z - pz);
          const reach = getEnemyAttackReach(m.archetype, false);
          if (mDist <= reach.effectiveHitRadius + 2.8) {
            justDodgeTriggeredForRoll = true;
            spawnParticles(playerModel.group.position, 0x10b981, 14);
            spawnParticles(playerModel.group.position, 0xfef08a, 14);
            hitstopTimer = 0.045;
            soundFX.playVictory();
            stateRef.current.onJustDodge?.(m.name);
            break;
          }
        }
        return { started: true, cooldownRemaining: DODGE_COOLDOWN_SEC };
      },

      cycleTargetLock: () => {
        const px = playerModel.group.position.x;
        const pz = playerModel.group.position.z;
        const inSecLab = px > 165 && pz < -165;
        const inLab = !inSecLab && px < -135 && pz < -135;
        const candidates = monsters
          .filter((m) => {
            if (m.koTimer > 0 || !m.group.visible) return false;
            const mInSec = Boolean(m.secondLabyrinthFloor);
            const mInLab = Boolean(m.labyrinthFloor);
            if (inSecLab !== mInSec || inLab !== mInLab) return false;
            return Math.hypot(m.group.position.x - px, m.group.position.z - pz) <= 56;
          })
          .sort((a, b) => {
            if (a.isBoss !== b.isBoss) return a.isBoss ? -1 : 1;
            const da = Math.hypot(a.group.position.x - px, a.group.position.z - pz);
            const db = Math.hypot(b.group.position.x - px, b.group.position.z - pz);
            return da - db;
          });

        if (candidates.length === 0) {
          lockedMonsterId = null;
          lockReticleGroup.visible = false;
          lastLockedHudKey = '';
          stateRef.current.onLockedTargetUpdate?.(null);
          return null;
        }
        const curIdx = candidates.findIndex((c) => c.id === lockedMonsterId);
        const nextTarget = candidates[(curIdx + 1) % candidates.length];
        lockedMonsterId = nextTarget.id;
        const d = Math.round(Math.hypot(nextTarget.group.position.x - px, nextTarget.group.position.z - pz));
        const hud: LockedTargetHudState = {
          active: true,
          id: nextTarget.id,
          name: nextTarget.name,
          hp: Math.max(0, Math.round(nextTarget.hp)),
          maxHp: nextTarget.maxHp,
          distance: d,
          isBoss: nextTarget.isBoss,
          telegraphActive: nextTarget.windupTimer > 0,
        };
        lastLockedHudKey = `${hud.id}|${hud.hp}|${hud.distance}|${hud.telegraphActive}`;
        stateRef.current.onLockedTargetUpdate?.(hud);
        return hud;
      },

      clearTargetLock: () => {
        lockedMonsterId = null;
        lockReticleGroup.visible = false;
        lastLockedHudKey = '';
        stateRef.current.onLockedTargetUpdate?.(null);
      },
    };

    // Free-Orbit 3D Camera State + Pointer Drag Orbit + 2-Finger Pinch Zoom + Click/Tap-to-Attack + Wheel Zoom
    const initialZoom = getCameraZoomForDistance(
      stateRef.current.controlPrefs?.pc.defaultCameraDistance || 'normal'
    );
    let cameraZoom = initialZoom;
    let targetCameraZoom = initialZoom;
    let cameraYaw = 0;
    let targetCameraYaw = 0;
    let cameraPitch = 0.44;
    let targetCameraPitch = 0.44;
    let virtualMoveX = 0;
    let virtualMoveY = 0;
    let virtualDash = false;
    let pcDashToggled = false;
    let camLookAtInitialized = false;

    const activePointers = new Map<number, { x: number; y: number }>();
    let activePointerId: number | null = null;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let pointerLastX = 0;
    let pointerLastY = 0;
    let pointerMovedDist = 0;
    let pointerDownBtn = 0;
    let pinchActive = false;
    let lastPinchDist = 0;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      if (stateRef.current.gameState !== 'playing') return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {}

      if (activePointers.size >= 2) {
        pinchActive = true;
        lastPinchDist = getPinchDistance();
        activePointerId = null;
        return;
      }

      activePointerId = e.pointerId;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      pointerLastX = e.clientX;
      pointerLastY = e.clientY;
      pointerMovedDist = 0;
      pointerDownBtn = e.button;
      pinchActive = false;
    };

    const onCanvasPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size >= 2 && stateRef.current.gameState === 'playing') {
        const nextDist = getPinchDistance();
        if (lastPinchDist > 0 && nextDist > 0) {
          const delta = lastPinchDist - nextDist;
          targetCameraZoom = THREE.MathUtils.clamp(targetCameraZoom + delta * 0.0032, 0.56, 1.65);
        }
        lastPinchDist = nextDist;
        pinchActive = true;
        return;
      }

      if (activePointerId !== e.pointerId) return;
      const dx = e.clientX - pointerLastX;
      const dy = e.clientY - pointerLastY;
      pointerLastX = e.clientX;
      pointerLastY = e.clientY;
      pointerMovedDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (
        stateRef.current.gameState === 'playing' &&
        (pointerMovedDist > 5 || pointerDownBtn === 2)
      ) {
        const prefs = stateRef.current.controlPrefs || DEFAULT_CONTROL_PREFERENCES;
        const isTouchPointer = e.pointerType === 'touch';
        const sens = isTouchPointer
          ? prefs.mobile.touchCameraSensitivity
          : prefs.pc.mouseSensitivity;
        const invertSign = isTouchPointer
          ? prefs.mobile.invertTouchY
            ? -1
            : 1
          : prefs.pc.invertMouseY
          ? -1
          : 1;
        targetCameraYaw -= dx * 0.0072 * sens;
        targetCameraPitch = THREE.MathUtils.clamp(
          targetCameraPitch + dy * 0.0052 * sens * invertSign,
          0.16,
          1.12
        );
      }
    };

    const onCanvasPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {}

      if (activePointers.size < 2) {
        lastPinchDist = 0;
      }

      if (activePointerId !== e.pointerId) {
        if (activePointers.size === 1) {
          const [remainingId, remainingPt] = Array.from(activePointers.entries())[0];
          activePointerId = remainingId;
          pointerLastX = remainingPt.x;
          pointerLastY = remainingPt.y;
          pointerDownX = remainingPt.x;
          pointerDownY = remainingPt.y;
          pointerMovedDist = 10; // Prevent accidental attack after pinch lift
        }
        return;
      }

      activePointerId = null;
      const allowLeftClickAttack =
        e.pointerType !== 'mouse' ||
        (stateRef.current.controlPrefs?.pc.leftClickAttack ?? true);
      if (
        allowLeftClickAttack &&
        !pinchActive &&
        pointerMovedDist <= 6 &&
        pointerDownBtn === 0 &&
        stateRef.current.gameState === 'playing'
      ) {
        stateRef.current.onNormalAttackClick?.();
      }
      if (activePointers.size === 0) {
        pinchActive = false;
      }
    };

    const onCanvasContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onCanvasWheel = (e: WheelEvent) => {
      targetCameraZoom = THREE.MathUtils.clamp(targetCameraZoom + e.deltaY * 0.0008, 0.56, 1.65);
    };

    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    renderer.domElement.addEventListener('pointermove', onCanvasPointerMove);
    renderer.domElement.addEventListener('pointerup', onCanvasPointerUp);
    renderer.domElement.addEventListener('pointercancel', onCanvasPointerUp);
    renderer.domElement.addEventListener('contextmenu', onCanvasContextMenu);
    renderer.domElement.addEventListener('wheel', onCanvasWheel, { passive: true });

    // Unified Keyboard Input Handling (with blur release hygiene + customizable PC keybinds)
    const keysHeld = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      const prefs = stateRef.current.controlPrefs || DEFAULT_CONTROL_PREFERENCES;
      const kb = prefs.pc.keyBindings;
      const wasHeld = keysHeld.has(e.code);
      keysHeld.add(e.code);
      if (
        !wasHeld &&
        prefs.pc.dashMode === 'toggle' &&
        (e.code === kb.dash || (kb.dash === 'ShiftLeft' && e.code === 'ShiftRight')) &&
        stateRef.current.gameState === 'playing'
      ) {
        pcDashToggled = !pcDashToggled;
      }
      if (e.code === kb.jump && isGrounded && stateRef.current.gameState === 'playing') {
        playerVelY = 10.5;
        isGrounded = false;
        playerModel.group.scale.set(0.86, 1.18, 0.86);
        soundFX.playJump();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
      const kb = stateRef.current.controlPrefs?.pc.keyBindings || DEFAULT_CONTROL_PREFERENCES.pc.keyBindings;
      if (e.code === kb.jump && playerVelY > 0) {
        playerVelY *= 0.45; // Variable jump height cut
      }
    };
    const clearKeys = () => keysHeld.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // Pre-warm shaders (skip on software WebGL)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastFrameTime = performance.now();
    const startTime = lastFrameTime;
    let animFrameId = 0;
    let softwareTimerId = 0;
    let isDisposed = false;
    let lastHudSync = 0;
    let lastReactPosSync = 0;
    let lastPosSendX = Math.round(playerModel.group.position.x);
    let lastPosSendZ = Math.round(playerModel.group.position.z);
    let lastZoneSyncKey = '';
    let lastWeaponLvApplied = -1;
    let lastAtmosKey = '';
    let lastObservedWeather: WeatherType = stateRef.current.weather || 'sunny';
    let lastWeatherParticleStyle: WeatherType | '' = '';
    let baseOverworldBgHex = 0x68b5e8;
    let baseOverworldDirIntensity = 1.35;
    let stormLightningCooldown = 4.2;
    let stormLightningFlash = 0;
    let lastAppliedQuality: GraphicsQuality | '' = '';
    let lastAppliedMobileMode: boolean | null = null;
    let lastObservedPreferredQuality: GraphicsQuality | '' = '';
    let lastObservedAutoEnabled: boolean | undefined = undefined;
    let lastShadowCenterX = 0;
    let lastShadowCenterZ = 0;
    let shadowFrameCounter = 0;
    let cloudFrameCounter = 0;
    let weatherFrameCounter = 0;
    let fpsAccumTime = 0;
    let fpsFrameCount = 0;
    let infiniteArenaAuthorized = false;
    let stairPortalCooldown = 0;
    let infiniteBlockedNotifyCooldown = 0;
    let raidAutoSpawnTimer = RAID_BOSS_RESPAWN_INTERVAL_SEC;
    let labyrinthRespawnTimer = 8.0;
    let currentNearbyLabObj: 'chest' | 'villager' | null = null;
    const adaptiveTracker = createAdaptiveFpsTrackerState();
    let prevOwnedShopsRef: PlayerOwnedShop[] | undefined = undefined;
    let prevRemotePeersRef: RemotePeerState[] | undefined = undefined;

    function applyGraphicsQuality(q: GraphicsQuality, mobileMode: boolean) {
      if (q === lastAppliedQuality && mobileMode === lastAppliedMobileMode) return;
      lastAppliedQuality = q;
      lastAppliedMobileMode = mobileMode;
      const profile = getRenderPerformanceProfile(
        q,
        mobileMode,
        window.devicePixelRatio || 1,
        isSoftwareGl
      );
      activePerfProfile = profile;
      const fog = scene.fog as THREE.FogExp2;
      renderer.setPixelRatio(profile.pixelRatio);
      renderer.shadowMap.enabled = profile.shadowsEnabled;
      renderer.shadowMap.autoUpdate = profile.shadowAutoUpdate;
      dirLight.castShadow = profile.shadowsEnabled;
      scene.environment = profile.useHighEnvMap ? getHighEnvTexture() : null;
      camera.far = profile.cameraFar;
      fog.density = profile.fogDensity;
      cloudInst.count = Math.min(cloudCount, profile.cloudVisibleCount) * 2;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true;
      }
      lastAtmosKey = '';
    }
    applyGraphicsQuality(
      stateRef.current.graphicsQuality || (initialMobileMode ? 'lite' : 'balanced'),
      initialMobileMode
    );

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (isDisposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              softwareTimerId = window.setTimeout(poll, 6);
            } else {
              if (sync) gl.deleteSync(sync);
              softwareTimerId = window.setTimeout(cb, 80);
            }
          };
          softwareTimerId = window.setTimeout(poll, 6);
          return;
        }
      } catch {}
      softwareTimerId = window.setTimeout(cb, 80);
    }

    function scheduleNextFrame() {
      if (isDisposed) return;
      if (isSoftwareGl) {
        afterDraw(() => {
          if (!isDisposed) animate(performance.now());
        });
      } else {
        animFrameId = requestAnimationFrame(animate);
      }
    }

    function lerpAngle(current: number, target: number, alpha: number): number {
      let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return current + diff * alpha;
    }

    function animate(nowMs: number) {
      if (isDisposed) return;

      const rawDt = Math.max(0.001, (nowMs - lastFrameTime) / 1000);
      lastFrameTime = nowMs;
      const dt = Math.min(rawDt, 0.1);
      const elapsed = (nowMs - startTime) / 1000;
      const currentState = stateRef.current.gameState;
      const targetQuality: GraphicsQuality = stateRef.current.graphicsQuality || 'balanced';
      const preferredQuality: GraphicsQuality =
        stateRef.current.preferredGraphicsQuality || targetQuality;
      const autoEnabled = stateRef.current.autoQualityEnabled !== false;

      if (
        lastObservedPreferredQuality !== '' &&
        (lastObservedPreferredQuality !== preferredQuality ||
          lastObservedAutoEnabled !== autoEnabled)
      ) {
        adaptiveTracker.lowFpsSeconds = 0;
        adaptiveTracker.highFpsSeconds = 0;
        adaptiveTracker.cooldownSeconds = 0;
      }
      lastObservedPreferredQuality = preferredQuality;
      lastObservedAutoEnabled = autoEnabled;

      const isMobileActive = Boolean(stateRef.current.isMobileMode);
      if (targetQuality !== lastAppliedQuality || isMobileActive !== lastAppliedMobileMode) {
        applyGraphicsQuality(targetQuality, isMobileActive);
      }

      // Live FPS tracker & Stepwise Auto-FPS Adaptive Guard
      // (<30 FPS for ~3s => step down 1 tier; >=50 FPS for ~6s => recover 1 tier up to preferredQuality)
      if (document.hidden || rawDt > 0.5) {
        fpsAccumTime = 0;
        fpsFrameCount = 0;
        adaptiveTracker.lowFpsSeconds = 0;
        adaptiveTracker.highFpsSeconds = 0;
      } else {
        fpsAccumTime += rawDt;
        fpsFrameCount++;
        if (fpsAccumTime >= 1.0) {
          const currentFps = Math.round(fpsFrameCount / fpsAccumTime);
          if (stateRef.current.fpsTextRef?.current) {
            stateRef.current.fpsTextRef.current.textContent = `${currentFps} FPS`;
          }
          if (!isSoftwareGl && currentState === 'playing') {
            const activeForEval: GraphicsQuality =
              (lastAppliedQuality as GraphicsQuality) || targetQuality;
            const adjustment = evaluateAdaptiveQualityWindow(adaptiveTracker, {
              windowSec: fpsAccumTime,
              fps: currentFps,
              activeQuality: activeForEval,
              preferredQuality,
              enabled: autoEnabled,
            });
            if (adjustment) {
              applyGraphicsQuality(adjustment.nextQuality, isMobileActive);
              stateRef.current.onAutoQualityAdjust?.(adjustment);
            }
          } else {
            adaptiveTracker.lowFpsSeconds = 0;
            adaptiveTracker.highFpsSeconds = 0;
          }
          fpsAccumTime = 0;
          fpsFrameCount = 0;
        }
      }

      // Sync procedural labyrinth 3D geometry if floor layout changed
      const requestedLabLayout = stateRef.current.labyrinthLayout;
      if (requestedLabLayout && requestedLabLayout !== appliedLabyrinthLayoutRef) {
        syncLabyrinthGeometry(requestedLabLayout);
      }
      const requestedSecondLabLayout = stateRef.current.secondLabyrinthLayout;
      if (requestedSecondLabLayout && requestedSecondLabLayout !== appliedSecondLabLayoutRef) {
        syncSecondLabyrinthGeometry(requestedSecondLabLayout);
      }

      const pxPos = playerModel.group.position.x;
      const pzPos = playerModel.group.position.z;

      // Zone visibility culling: switch between Overworld, 1st Underground Labyrinth, and 2nd Crystal Labyrinth
      const inUndergroundLabyrinth = pxPos < -135 && pzPos < -135;
      const inSecondLabyrinth = pxPos > 165 && pzPos < -165;
      const inAnyLabyrinth = inUndergroundLabyrinth || inSecondLabyrinth;
      if (
        overworldGroup.visible === inAnyLabyrinth ||
        labyrinthRealmGroup.visible !== inUndergroundLabyrinth ||
        secondLabyrinthRealmGroup.visible !== inSecondLabyrinth
      ) {
        overworldGroup.visible = !inAnyLabyrinth;
        labyrinthRealmGroup.visible = inUndergroundLabyrinth;
        secondLabyrinthRealmGroup.visible = inSecondLabyrinth;
      }

      // Overworld Static Landmark & Zone Distance Culling
      if (!inAnyLabyrinth) {
        // Animate Christmas Tree stars & festive sparkle
        mainChristmasTree.starMesh.rotation.y += dt * 1.9;
        snowVillageTree.starMesh.rotation.y += dt * 1.9;

        const dxL = pxPos;
        const dzL = pzPos + 24;
        const landmarkVis = dxL * dxL + dzL * dzL < 120 * 120;
        if (landmark.visible !== landmarkVis) landmark.visible = landmarkVis;
        if (landmarkVis) {
          if (sanctuaryCrystal) {
            sanctuaryCrystal.rotation.y += dt * 1.2;
            sanctuaryCrystal.position.y = 9.2 + Math.sin(elapsed * 2.2) * 0.25;
          }
          if (sanctuaryHalo) {
            sanctuaryHalo.rotation.x = Math.sin(elapsed * 1.5) * 0.4;
            sanctuaryHalo.rotation.z += dt * 0.8;
          }
        }

        const dxV = pxPos + 44;
        const dzV = pzPos - 34;
        const villageVis = dxV * dxV + dzV * dzV < 130 * 130;
        if (villageGroup.visible !== villageVis) villageGroup.visible = villageVis;

        const dxSV = pxPos - SNOW_VILLAGE_CENTER.x;
        const dzSV = pzPos - SNOW_VILLAGE_CENTER.z;
        const snowVillageVis = dxSV * dxSV + dzSV * dzSV < 145 * 145;
        if (snowVillageGroup.visible !== snowVillageVis) snowVillageGroup.visible = snowVillageVis;

        const dxG = pxPos - 55;
        const dzG = pzPos + 55;
        const gateVis = dxG * dxG + dzG * dzG < 115 * 115;
        if (dungeonModel.gateGroup.visible !== gateVis) dungeonModel.gateGroup.visible = gateVis;

        const dxA = pxPos;
        const dzA = pzPos + 135;
        const arenaVis = dxA * dxA + dzA * dzA < 135 * 135;
        if (dungeonModel.arenaGroup.visible !== arenaVis) {
          dungeonModel.arenaGroup.visible = arenaVis;
          infinitePartitionGroup.visible = arenaVis;
        }
        if (infinitePartitionGroup.visible) {
          infiniteFence.gateSealCrystal.rotation.y += dt * 1.6;
        }

        const dxP = pxPos + 9.5;
        const dzP = pzPos + 5.5;
        const pondVis = dxP * dxP + dzP * dzP < 95 * 95;
        if (starlightPond.group.visible !== pondVis) starlightPond.group.visible = pondVis;

        const dxR = pxPos - RAID_BOSS_CONFIG.arenaCenter.x;
        const dzR = pzPos - RAID_BOSS_CONFIG.arenaCenter.z;
        const raidVis = dxR * dxR + dzR * dzR < 135 * 135;
        if (raidAltar.group.visible !== raidVis) raidAltar.group.visible = raidVis;
        if (raidVis) {
          raidAltar.summonCrystal.rotation.y += dt * 1.9;
          raidAltar.summonCrystal.position.y = 4.6 + Math.sin(elapsed * 2.5) * 0.3;
          raidAltar.ritualRing.rotation.z += dt * 0.45;
          for (let ri = 0; ri < raidAltar.beaconCrystals.length; ri++) {
            raidAltar.beaconCrystals[ri].rotation.y += dt * 1.4;
          }
        }

        // Keep 3D Sky Dome centered on player & drift volumetric 3D clouds
        skyDome.group.position.set(pxPos, 0, pzPos);
        const sunAngle = ((stateRef.current.timeOfDay - 6) / 24) * Math.PI * 2;
        skyDome.sunMesh.position.set(Math.cos(sunAngle) * 260, Math.sin(sunAngle) * 230, -180);
        skyDome.sunMesh.visible = skyDome.sunMesh.position.y > -20;
        skyDome.moonMesh.position.set(-Math.cos(sunAngle) * 260, -Math.sin(sunAngle) * 230, -180);
        skyDome.moonMesh.visible = skyDome.moonMesh.position.y > -20;

        cloudFrameCounter = (cloudFrameCounter + 1) % activePerfProfile.cloudUpdateStride;
        if (cloudFrameCounter === 0) {
          const activeClouds = Math.min(cloudCount, activePerfProfile.cloudVisibleCount);
          const cloudDt = dt * activePerfProfile.cloudUpdateStride;
          for (let ci = 0; ci < activeClouds; ci++) {
            const cs = cloudSeeds[ci];
            cs.x += cs.speed * cloudDt;
            if (cs.x > 180) cs.x = -180;
            _dummyObj.position.set(pxPos + cs.x, cs.y, pzPos + cs.z);
            _dummyObj.scale.set(cs.sx, cs.sy, cs.sz);
            _dummyObj.rotation.set(0, ci * 0.4, 0);
            _dummyObj.updateMatrix();
            cloudInst.setMatrixAt(ci * 2, _dummyObj.matrix);

            _dummyObj.position.set(pxPos + cs.x + cs.sx * 0.55, cs.y - 0.6, pzPos + cs.z + 1.2);
            _dummyObj.scale.set(cs.sx * 0.72, cs.sy * 0.8, cs.sz * 0.75);
            _dummyObj.updateMatrix();
            cloudInst.setMatrixAt(ci * 2 + 1, _dummyObj.matrix);
          }
          cloudInst.instanceMatrix.needsUpdate = true;
        }
      }

      // Animate Subterranean Labyrinth (1st or 2nd) Staircase Beacon, Chest, Lost Villager & Torches when inside
      if (inUndergroundLabyrinth || inSecondLabyrinth) {
        const activeRealmModel = inSecondLabyrinth ? secondLabyrinthModel : labyrinthModel;
        const chestOpened = Boolean(
          inSecondLabyrinth
            ? stateRef.current.secondLabyrinthChestOpened
            : stateRef.current.labyrinthChestOpened
        );
        activeRealmModel.stairCrystal.rotation.y += dt * 1.8;
        activeRealmModel.stairCrystal.position.y = 13.8 + Math.sin(elapsed * 2.6) * 0.35;
        activeRealmModel.stairPortalRing.rotation.z += dt * 1.1;
        activeRealmModel.chestBeacon.visible = !chestOpened;
        activeRealmModel.chestLid.rotation.x = THREE.MathUtils.lerp(
          activeRealmModel.chestLid.rotation.x,
          chestOpened ? -1.15 : 0,
          1 - Math.exp(-10 * dt)
        );
        if (!chestOpened) {
          activeRealmModel.chestBeacon.rotation.y += dt * 2.4;
          activeRealmModel.chestBeacon.position.y = 2.25 + Math.sin(elapsed * 3.4) * 0.18;
        }
        activeRealmModel.lostVillagerMarker.rotation.y += dt * 2.2;
        activeRealmModel.lostVillagerMarker.position.y = 3.15 + Math.sin(elapsed * 3.0) * 0.16;
        const flicker = 0.92 + Math.sin(elapsed * 9.5) * 0.12;
        for (let fi = 0; fi < activeRealmModel.flameMeshes.length; fi++) {
          activeRealmModel.flameMeshes[fi].scale.set(1, flicker + (fi % 3) * 0.06, 1);
        }
      }

      // Day / Dusk / Night & Weather Lighting + Depth-Scaled Subterranean Labyrinth Atmosphere (update only on change)
      const curWeather: WeatherType = stateRef.current.weather || 'sunny';
      const tod = stateRef.current.timeOfDay;
      const curLabFloor = Math.max(1, Math.min(LABYRINTH_TOTAL_FLOORS, stateRef.current.labyrinthFloor || 1));
      const curSecondLabFloor = Math.max(
        1,
        Math.min(SECOND_LABYRINTH_TOTAL_FLOORS, stateRef.current.secondLabyrinthFloor || 1)
      );
      const todBand = inSecondLabyrinth
        ? `lab2_${curSecondLabFloor}`
        : inUndergroundLabyrinth
        ? `lab_${curLabFloor}`
        : tod >= 6 && tod <= 16
        ? 'day'
        : tod > 16 && tod <= 19
        ? 'dusk'
        : 'night';
      const atmosKey = `${todBand}_3d_${inAnyLabyrinth ? 'none' : curWeather}`;
      if (atmosKey !== lastAtmosKey) {
        lastAtmosKey = atmosKey;
        const fogComp = 0.86;
        const desiredFar = lastAppliedQuality === 'high' ? 520 : 460;
        if (camera.far !== desiredFar) {
          camera.far = desiredFar;
          camera.updateProjectionMatrix();
        }
        renderer.toneMappingExposure = 1.08;

        const fog = scene.fog as THREE.FogExp2;
        if (inSecondLabyrinth) {
          stormLightningFlash = 0;
          const depthAtmos = getLabyrinthDepthAtmosphere(curSecondLabFloor);
          (scene.background as THREE.Color).setHex(0x091114);
          fog.color.setHex(0x0b161a);
          fog.density = Math.max(0.0105, depthAtmos.fogDensity * 1.02 * fogComp);
          hemiLight.color.setHex(0x6ee7b7);
          hemiLight.groundColor.setHex(0x111827);
          hemiLight.intensity = Math.max(0.42, depthAtmos.hemiIntensity + 0.1);
          dirLight.intensity = Math.max(0.46, depthAtmos.dirIntensity + 0.08);
          dirLight.color.setHex(0xfde68a);
          scene.environmentIntensity = Math.max(0.28, depthAtmos.environmentIntensity);
          secondLabStairPointLight.color.setHex(0x34d399);
          secondLabStairPointLight.intensity = 3.1;
        } else if (inUndergroundLabyrinth) {
          stormLightningFlash = 0;
          const depthAtmos = getLabyrinthDepthAtmosphere(curLabFloor);
          (scene.background as THREE.Color).setHex(depthAtmos.fogColorHex);
          fog.color.setHex(depthAtmos.fogColorHex);
          fog.density = depthAtmos.fogDensity * fogComp;
          hemiLight.color.setHex(depthAtmos.hemiSkyHex);
          hemiLight.groundColor.setHex(depthAtmos.hemiGroundHex);
          hemiLight.intensity = depthAtmos.hemiIntensity;
          dirLight.intensity = depthAtmos.dirIntensity;
          dirLight.color.setHex(depthAtmos.dirColorHex);
          scene.environmentIntensity = depthAtmos.environmentIntensity;

          labyrinthModel.wallMat.color.setHex(depthAtmos.wallTintHex);
          labyrinthModel.floorMat.color.setHex(depthAtmos.floorTintHex);
          labyrinthModel.trimStoneMat.color.setHex(depthAtmos.trimTintHex);
          labyrinthModel.crystalMat.color.setHex(depthAtmos.crystalColorHex);
          labyrinthModel.innerRingMat.color.setHex(depthAtmos.ringColorHex);
          labStairPointLight.color.setHex(depthAtmos.stairLightColorHex);
          labStairPointLight.intensity = depthAtmos.stairLightIntensity;
        } else {
          scene.environmentIntensity = 1.0;
          const baseFogDensity =
            (lastAppliedQuality === 'lite'
              ? 0.0072
              : lastAppliedQuality === 'high'
              ? 0.0046
              : 0.0056) * fogComp;
          const weatherFogMult =
            curWeather === 'rain'
              ? 1.45
              : curWeather === 'storm'
              ? 1.85
              : curWeather === 'blizzard'
              ? 2.25
              : 1.0;
          fog.density = baseFogDensity * weatherFogMult;

          let bgHex = 0x68b5e8;
          let hemiSky = 0xa5d8ff;
          let hemiGround = 0x264b3b;
          let hemiInt = 0.92;
          let dirInt = 1.35;
          let dirCol = 0xfff4d6;

          if (todBand === 'dusk') {
            bgHex = 0xea580c;
            hemiSky = 0xfdba74;
            hemiGround = 0x264b3b;
            hemiInt = 0.85;
            dirInt = 0.85;
            dirCol = 0xfdba74;
          } else if (todBand === 'night') {
            bgHex = 0x0b132b;
            hemiSky = 0x93c5fd;
            hemiGround = 0x1e293b;
            hemiInt = 0.72;
            dirInt = 0.42;
            dirCol = 0x93c5fd;
          }

          if (curWeather === 'rain') {
            bgHex = todBand === 'day' ? 0x526f8a : todBand === 'dusk' ? 0x5c4d63 : 0x081021;
            hemiSky = 0x93c5fd;
            hemiInt *= 0.88;
            dirInt *= 0.72;
            dirCol = 0xcbd5e1;
          } else if (curWeather === 'storm') {
            bgHex = todBand === 'day' ? 0x2e3b4e : todBand === 'dusk' ? 0x372c46 : 0x050914;
            hemiSky = 0x64748b;
            hemiInt *= 0.74;
            dirInt *= 0.48;
            dirCol = 0x94a3b8;
          } else if (curWeather === 'blizzard') {
            bgHex = todBand === 'day' ? 0xc7dcec : todBand === 'dusk' ? 0x8ea4ba : 0x1a263b;
            hemiSky = 0xe0f2fe;
            hemiGround = 0x475569;
            hemiInt *= 1.06;
            dirInt *= 0.8;
            dirCol = 0xe2e8f0;
          }

          baseOverworldBgHex = bgHex;
          baseOverworldDirIntensity = dirInt;
          (scene.background as THREE.Color).setHex(bgHex);
          fog.color.setHex(bgHex);
          hemiLight.color.setHex(hemiSky);
          hemiLight.groundColor.setHex(hemiGround);
          hemiLight.intensity = hemiInt;
          dirLight.intensity = dirInt;
          dirLight.color.setHex(dirCol);

          if (curWeather === 'storm') {
            updateSkyDomeColors(skyDome, 0x0f172a, 0x1e293b, bgHex);
            cloudMat.color.setHex(0x64748b);
          } else if (curWeather === 'rain') {
            updateSkyDomeColors(skyDome, 0x1e3a5f, 0x3b5978, bgHex);
            cloudMat.color.setHex(0x94a3b8);
          } else if (curWeather === 'blizzard') {
            updateSkyDomeColors(skyDome, 0x94a3b8, 0xb8cde0, bgHex);
            cloudMat.color.setHex(0xe2e8f0);
          } else if (todBand === 'dusk') {
            updateSkyDomeColors(skyDome, 0x312e81, 0xc2410c, bgHex);
            cloudMat.color.setHex(0xfed7aa);
          } else if (todBand === 'night') {
            updateSkyDomeColors(skyDome, 0x020617, 0x0f172a, bgHex);
            cloudMat.color.setHex(0x334155);
          } else {
            updateSkyDomeColors(skyDome, 0x1d6fb8, 0x4ca2df, bgHex);
            cloudMat.color.setHex(0xffffff);
          }
        }
      }

      // Storm lightning flash pulse (overworld only)
      if (!inUndergroundLabyrinth && curWeather === 'storm' && currentState === 'playing') {
        stormLightningCooldown -= dt;
        if (stormLightningCooldown <= 0) {
          stormLightningFlash = 0.34;
          stormLightningCooldown = 3.5 + Math.random() * 5.0;
        }
        if (stormLightningFlash > 0) {
          stormLightningFlash = Math.max(0, stormLightningFlash - dt);
          const pulse = Math.sin((stormLightningFlash / 0.34) * Math.PI);
          dirLight.intensity = baseOverworldDirIntensity + pulse * 2.4;
          (scene.background as THREE.Color)
            .setHex(baseOverworldBgHex)
            .lerp(_nodeColor.setHex(0xcbd5e1), pulse * 0.45);
        } else if (dirLight.intensity !== baseOverworldDirIntensity) {
          dirLight.intensity = baseOverworldDirIntensity;
          (scene.background as THREE.Color).setHex(baseOverworldBgHex);
        }
      } else if (stormLightningFlash > 0) {
        stormLightningFlash = 0;
        if (!inUndergroundLabyrinth) {
          dirLight.intensity = baseOverworldDirIntensity;
          (scene.background as THREE.Color).setHex(baseOverworldBgHex);
        }
      }

      // When weather shifts, gradually migrate up to 4 distant undamaged overworld monsters to match new spawn weights
      if (curWeather !== lastObservedWeather) {
        lastObservedWeather = curWeather;
        let migrated = 0;
        for (let mi = monsters.length - 1; mi >= 0 && migrated < 4; mi--) {
          const m = monsters[mi];
          if (m.isBoss || m.infiniteFloor || m.labyrinthFloor || m.koTimer > 0) continue;
          if (m.hp < m.maxHp) continue;
          const distToPlayer = Math.hypot(m.group.position.x - pxPos, m.group.position.z - pzPos);
          if (distToPlayer < 55) continue;
          scene.remove(m.group);
          (m.telegraphRing.material as THREE.Material).dispose();
          monsters.splice(mi, 1);
          spawnMonsterEntity(
            pickMonsterArchetypeForWeather(curWeather, Math.random()),
            mi + migrated,
            false,
            undefined,
            undefined,
            true
          );
          migrated++;
        }
      }

      // Update Weapon Refinement Aura (+3..+30)
      if (stateRef.current.weaponLv !== lastWeaponLvApplied) {
        lastWeaponLvApplied = stateRef.current.weaponLv;
        const auraInfo = getWeaponAuraInfo(lastWeaponLvApplied);
        const auraMat = playerModel.swordAura.material as THREE.MeshBasicMaterial;
        auraMat.color.setHex(auraInfo.colorHex);
        auraMat.opacity = auraInfo.opacity;
      }
      if (lastWeaponLvApplied >= 3) {
        const auraSpin = lastWeaponLvApplied >= 20 ? 7.2 : lastWeaponLvApplied >= 15 ? 5.8 : 4.5;
        playerModel.swordAura.rotation.y += dt * auraSpin;
        if (lastWeaponLvApplied >= 20) {
          const auraScale = 1.08 + Math.sin(elapsed * 5.2) * 0.08;
          playerModel.swordAura.scale.setScalar(auraScale);
        } else {
          playerModel.swordAura.scale.setScalar(1.0);
        }
      }

      // Weapon swing or high-fidelity 3D Emote animation
      if (swingAnimTimer > 0) {
        swingAnimTimer = Math.max(0, swingAnimTimer - dt);
        playerModel.weaponGroup.rotation.x = Math.PI / 5 + Math.sin(swingAnimTimer * 22) * 1.1;
        playerModel.weaponGroup.rotation.z = 0;
        playerModel.group.rotation.x = 0;
        playerModel.group.rotation.z = 0;
      } else if (emoteAnimTimer > 0) {
        emoteAnimTimer = Math.max(0, emoteAnimTimer - dt);
        const phase = (2.4 - emoteAnimTimer) * 6;
        if (activeEmoteCmd === '/wave') {
          playerModel.weaponGroup.rotation.x = -0.7 + Math.sin(phase * 2.2) * 0.55;
          playerModel.weaponGroup.rotation.z = Math.cos(phase * 2.2) * 0.45;
          playerModel.group.rotation.z = Math.sin(phase * 1.5) * 0.12;
        } else if (activeEmoteCmd === '/cheer') {
          playerModel.weaponGroup.rotation.x = -0.95 + Math.sin(phase * 3) * 0.35;
          playerModel.group.scale.y = 1 + Math.abs(Math.sin(phase * 2.5)) * 0.22;
        } else if (activeEmoteCmd === '/bow') {
          const bowAmt = Math.sin(Math.min(Math.PI, (2.4 - emoteAnimTimer) * 1.5)) * 0.55;
          playerModel.group.rotation.x = bowAmt;
          playerModel.weaponGroup.rotation.x = Math.PI / 2;
        } else if (activeEmoteCmd === '/dance') {
          playerModel.group.rotation.y += dt * 8.5;
          playerModel.group.rotation.z = Math.sin(phase * 2.5) * 0.24;
          playerModel.weaponGroup.rotation.x = Math.sin(phase * 3.5) * 0.9;
        }
      } else {
        playerModel.weaponGroup.rotation.x = Math.PI / 5;
        playerModel.weaponGroup.rotation.z = 0;
        playerModel.group.rotation.x = 0;
        playerModel.group.rotation.z = 0;
      }

      // Sim-level hitstop freeze check
      const simDt = currentState === 'playing' ? (hitstopTimer > 0 ? 0 : dt) : 0;
      if (hitstopTimer > 0) {
        hitstopTimer = Math.max(0, hitstopTimer - dt);
      }

      if (currentState === 'title') {
        playerFootingRing.visible = false;
        camLookAtInitialized = false;
        // Live 3D World Camera Tour around Sanctuary Landmark, Mountains & Player
        const tourAngle = elapsed * 0.22;
        camera.position.set(
          Math.sin(tourAngle) * 20,
          8.2 + Math.sin(elapsed * 0.55) * 1.4,
          -4 + Math.cos(tourAngle) * 19
        );
        camera.lookAt(0, 4.2, -16);
        renderer.render(scene, camera);
        scheduleNextFrame();
        return;
      }

      // Animate Starlight Fishing Pond ripples & bobber only when near pond
      if (!inUndergroundLabyrinth && Math.hypot(playerModel.group.position.x + 9.5, playerModel.group.position.z + 5.5) < 55) {
        const rippleScale = 0.8 + ((elapsed * 0.65) % 1.8);
        starlightPond.rippleRing.scale.setScalar(rippleScale);
        (starlightPond.rippleRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          0.65 * (1 - (rippleScale - 0.8) / 1.8)
        );
        if (bobberSplashTimer > 0) {
          bobberSplashTimer = Math.max(0, bobberSplashTimer - dt);
          starlightPond.bobber.position.y = 0.35 + Math.sin(elapsed * 18) * 0.22;
        } else {
          starlightPond.bobber.position.y = 0.35 + Math.sin(elapsed * 3.5) * 0.06;
        }
      }

      // Animate Sanctuary 3D Astral Observatory armillary rings & crystal core
      if (!inUndergroundLabyrinth && Math.hypot(playerModel.group.position.x + 24.5, playerModel.group.position.z - 16.5) < 75) {
        astralObservatory.outerRing.rotation.y = elapsed * 0.42;
        astralObservatory.outerRing.rotation.x = Math.sin(elapsed * 0.28) * 0.25;
        astralObservatory.midRing.rotation.x = Math.PI / 3 + elapsed * 0.65;
        astralObservatory.midRing.rotation.z = elapsed * 0.35;
        astralObservatory.innerRing.rotation.y = -elapsed * 0.92;
        astralObservatory.innerRing.rotation.x = elapsed * 0.52;
        astralObservatory.starCore.rotation.y = elapsed * 1.1;
        astralObservatory.starCore.position.y = 3.85 + Math.sin(elapsed * 2.2) * 0.14;
      }

      // Sync & animate 3D Ancient Treasure Dig Site + throttled HUD compass updates
      const activeHunt = stateRef.current.activeTreasureHunt || null;
      if (treasureExcavateFxTimer > 0) {
        treasureExcavateFxTimer = Math.max(0, treasureExcavateFxTimer - dt);
        treasureDigSite.group.visible = !inUndergroundLabyrinth;
        treasureDigSite.chestGroup.position.y = THREE.MathUtils.damp(
          treasureDigSite.chestGroup.position.y,
          0.42,
          5.5,
          dt
        );
        treasureDigSite.chestLid.rotation.x = THREE.MathUtils.damp(
          treasureDigSite.chestLid.rotation.x,
          -1.25,
          6.0,
          dt
        );
        treasureDigSite.runeRing.rotation.z = elapsed * 2.6;
        treasureDigSite.beaconMat.opacity = Math.max(0, (treasureExcavateFxTimer / 2.8) * 0.35);
        if (treasureExcavateFxTimer <= 0 && !activeHunt) {
          treasureDigSite.group.visible = false;
          treasureDigSite.chestGroup.position.y = -0.35;
          treasureDigSite.chestLid.rotation.x = 0;
        }
      } else if (activeHunt && !inUndergroundLabyrinth) {
        const compass = computeTreasureCompass(
          playerModel.group.position.x,
          playerModel.group.position.z,
          cameraYaw,
          activeHunt
        );
        if (lastTreasureSiteHuntId !== activeHunt.id) {
          lastTreasureSiteHuntId = activeHunt.id;
          const siteY = getOverworldTerrainHeight(activeHunt.x, activeHunt.z);
          treasureDigSite.group.position.set(activeHunt.x, siteY, activeHunt.z);
          treasureDigSite.chestGroup.position.y = -0.35;
          treasureDigSite.chestLid.rotation.x = 0;
          const bColor = TREASURE_MAP_META[activeHunt.rarity].beaconColorHex;
          treasureDigSite.beaconMat.color.setHex(bColor);
          treasureDigSite.runeMat.color.setHex(bColor);
        }
        const shouldShowSite = Boolean(compass && compass.isVisibleIn3D);
        treasureDigSite.group.visible = shouldShowSite;
        if (shouldShowSite) {
          treasureDigSite.runeRing.rotation.z = elapsed * 1.1;
          treasureDigSite.beaconMat.opacity = 0.18 + Math.sin(elapsed * 3.0) * 0.06;
        }
        const nowCompassMs = performance.now();
        if (nowCompassMs - lastTreasureCompassSyncMs > 120) {
          lastTreasureCompassSyncMs = nowCompassMs;
          hadActiveTreasureHunt = true;
          stateRef.current.onTreasureCompassUpdate?.(compass);
        }
      } else {
        treasureDigSite.group.visible = false;
        if (hadActiveTreasureHunt) {
          hadActiveTreasureHunt = false;
          lastTreasureSiteHuntId = '';
          stateRef.current.onTreasureCompassUpdate?.(null);
        }
      }

      // Sync 3D Rideable Mount beneath Player
      if (stateRef.current.activeMount !== currentMountId) {
        if (activeMountObj) {
          scene.remove(activeMountObj.group);
          activeMountObj = null;
        }
        currentMountId = stateRef.current.activeMount || null;
        if (currentMountId) {
          activeMountObj = createMountModel(currentMountId);
          scene.add(activeMountObj.group);
          spawnParticles(playerModel.group.position, 0xfacc15, 12);
        }
      }

      // Sync 3D Spirit Pet orbiting Player
      if (stateRef.current.activePet !== currentPetId) {
        if (activePetGroup) {
          scene.remove(activePetGroup);
          activePetGroup = null;
        }
        currentPetId = stateRef.current.activePet || null;
        if (currentPetId) {
          activePetGroup = createSpiritPetModel(currentPetId);
          scene.add(activePetGroup);
          spawnParticles(playerModel.group.position, 0x38bdf8, 10);
        }
      }

      let playerMoveInputX = 0;
      let playerMoveInputZ = 0;

      if (currentState === 'playing' && simDt > 0) {
        stairPortalCooldown = Math.max(0, stairPortalCooldown - simDt);
        infiniteBlockedNotifyCooldown = Math.max(0, infiniteBlockedNotifyCooldown - simDt);

        // Raid Boss 5-minute periodic auto-spawn check
        const hasAliveRaidBoss = monsters.some(
          (m) => m.archetype === 'raid_boss' && m.koTimer === 0
        );
        if (!hasAliveRaidBoss) {
          raidAutoSpawnTimer -= simDt;
          if (raidAutoSpawnTimer <= 0) {
            raidAutoSpawnTimer = RAID_BOSS_RESPAWN_INTERVAL_SEC;
            spawnMonsterEntity('raid_boss', 0, false);
            soundFX.playBossSpawn();
            stateRef.current.onRaidBossAutoSpawn?.(RAID_BOSS_CONFIG.name);
          }
        } else {
          raidAutoSpawnTimer = RAID_BOSS_RESPAWN_INTERVAL_SEC;
        }

        // Plan 01: Update Dodge Timers & HUD Push
        if (dodgeActiveTimer > 0) dodgeActiveTimer = Math.max(0, dodgeActiveTimer - simDt);
        if (dodgeIFrameTimer > 0) dodgeIFrameTimer = Math.max(0, dodgeIFrameTimer - simDt);
        if (dodgeCooldownTimer > 0) dodgeCooldownTimer = Math.max(0, dodgeCooldownTimer - simDt);
        const roundedDodgeCd = Number(dodgeCooldownTimer.toFixed(1));
        if (
          roundedDodgeCd !== lastDodgeHudCooldown &&
          (nowMs - lastDodgeHudPushMs >= 110 || roundedDodgeCd === 0)
        ) {
          lastDodgeHudCooldown = roundedDodgeCd;
          lastDodgeHudPushMs = nowMs;
          stateRef.current.onDodgeStateChange?.({
            cooldownRemaining: roundedDodgeCd,
            isDodging: dodgeActiveTimer > 0,
          });
        }

        // Player Customizable WASD / Arrow / Virtual Joystick movement (Camera-Relative in Full 3D!) + Dodge Override
        const activePrefs = stateRef.current.controlPrefs || DEFAULT_CONTROL_PREFERENCES;
        const activeKb = activePrefs.pc.keyBindings;
        const dashKeyHeld =
          keysHeld.has(activeKb.dash) ||
          (activeKb.dash === 'ShiftLeft' && keysHeld.has('ShiftRight'));
        const isDashing =
          virtualDash ||
          (activePrefs.pc.dashMode === 'toggle' ? pcDashToggled : dashKeyHeld);
        const mountDef = currentMountId ? MOUNTS.find((m) => m.id === currentMountId) : null;
        const mountSpeedMult = mountDef ? 1 + mountDef.speedBonusPercent / 100 : 1.0;
        const astralSpeedMult = 1 + (stateRef.current.constellationMoveSpeedPct || 0) / 100;
        // Calamity Boss debuff timers stored on window-scoped ref map via closure state
        const calamityDebuffState =
          ((mountRef.current as any).__calamityDebuffs ||= { reverse: 0, slow: 0 }) as {
            reverse: number;
            slow: number;
          };
        calamityDebuffState.reverse = Math.max(0, calamityDebuffState.reverse - simDt);
        calamityDebuffState.slow = Math.max(0, calamityDebuffState.slow - simDt);

        let moveSpeed =
          (isDashing ? 14.5 : 8.5) *
          mountSpeedMult *
          astralSpeedMult *
          (calamityDebuffState.slow > 0 ? 0.55 : 1.0);
        let moveX = virtualMoveX;
        let moveZ = virtualMoveY;
        if (keysHeld.has(activeKb.moveUp) || keysHeld.has('ArrowUp')) moveZ -= 1;
        if (keysHeld.has(activeKb.moveDown) || keysHeld.has('ArrowDown')) moveZ += 1;
        if (keysHeld.has(activeKb.moveLeft) || keysHeld.has('ArrowLeft')) moveX -= 1;
        if (keysHeld.has(activeKb.moveRight) || keysHeld.has('ArrowRight')) moveX += 1;
        if (calamityDebuffState.reverse > 0) {
          moveX = -moveX;
          moveZ = -moveZ;
        }

        if (dodgeActiveTimer > 0) {
          moveX = dodgeDirX;
          moveZ = dodgeDirZ;
          moveSpeed = 24.5;
          playerMoveInputX = moveX;
          playerMoveInputZ = moveZ;
          const prevPX = playerModel.group.position.x;
          const prevPZ = playerModel.group.position.z;
          const prevPY = playerModel.group.position.y;
          const rawNextX = prevPX + moveX * moveSpeed * simDt;
          const rawNextZ = prevPZ + moveZ * moveSpeed * simDt;
          if (inSecondLabyrinth) {
            const resolvedLab2 = resolveSecondLabyrinthCollision(
              rawNextX,
              rawNextZ,
              prevPX,
              prevPZ,
              prevPY,
              PLAYER_COLLISION_RADIUS,
              activeSecondLabLayout
            );
            playerModel.group.position.x = resolvedLab2.x;
            playerModel.group.position.z = resolvedLab2.z;
          } else if (inUndergroundLabyrinth) {
            const resolvedLab = resolveLabyrinthCollision(
              rawNextX,
              rawNextZ,
              prevPX,
              prevPZ,
              prevPY,
              PLAYER_COLLISION_RADIUS,
              activeLabyrinthLayout
            );
            playerModel.group.position.x = resolvedLab.x;
            playerModel.group.position.z = resolvedLab.z;
          } else {
            const clampedX = THREE.MathUtils.clamp(rawNextX, -275, 275);
            const clampedZ = THREE.MathUtils.clamp(rawNextZ, -275, 275);
            const fenceRes = resolveInfiniteArenaFenceCollision(
              clampedX,
              clampedZ,
              infiniteArenaAuthorized
            );
            playerModel.group.position.x = fenceRes.x;
            playerModel.group.position.z = fenceRes.z;
          }
          walkDist += moveSpeed * simDt;
        } else if (moveX !== 0 || moveZ !== 0) {
          const len = Math.hypot(moveX, moveZ);
          if (len > 1) {
            moveX /= len;
            moveZ /= len;
          } else if (virtualMoveX === 0 && virtualMoveY === 0) {
            moveX /= len;
            moveZ /= len;
          }
            const cosY = Math.cos(cameraYaw);
            const sinY = Math.sin(cameraYaw);
            const rxIn = moveX;
            const rzIn = moveZ;
            moveX = rxIn * cosY + rzIn * sinY;
            moveZ = -rxIn * sinY + rzIn * cosY;
          playerMoveInputX = moveX;
          playerMoveInputZ = moveZ;
          const prevPX = playerModel.group.position.x;
          const prevPZ = playerModel.group.position.z;
          const prevPY = playerModel.group.position.y;
          const rawNextX = prevPX + moveX * moveSpeed * simDt;
          const rawNextZ = prevPZ + moveZ * moveSpeed * simDt;

          if (inSecondLabyrinth) {
            const resolvedLab2 = resolveSecondLabyrinthCollision(
              rawNextX,
              rawNextZ,
              prevPX,
              prevPZ,
              prevPY,
              PLAYER_COLLISION_RADIUS,
              activeSecondLabLayout
            );
            playerModel.group.position.x = resolvedLab2.x;
            playerModel.group.position.z = resolvedLab2.z;
          } else if (inUndergroundLabyrinth) {
            const resolvedLab = resolveLabyrinthCollision(
              rawNextX,
              rawNextZ,
              prevPX,
              prevPZ,
              prevPY,
              PLAYER_COLLISION_RADIUS,
              activeLabyrinthLayout
            );
            playerModel.group.position.x = resolvedLab.x;
            playerModel.group.position.z = resolvedLab.z;
          } else {
            const clampedX = THREE.MathUtils.clamp(rawNextX, -275, 275);
            const clampedZ = THREE.MathUtils.clamp(rawNextZ, -275, 275);
            const fenceRes = resolveInfiniteArenaFenceCollision(
              clampedX,
              clampedZ,
              infiniteArenaAuthorized
            );
            playerModel.group.position.x = fenceRes.x;
            playerModel.group.position.z = fenceRes.z;
            if (fenceRes.blockedByFence && infiniteBlockedNotifyCooldown <= 0) {
              infiniteBlockedNotifyCooldown = 2.6;
              spawnParticles(playerModel.group.position, 0xf43f5e, 10);
              soundFX.playEnhance(false);
              stateRef.current.onInfiniteBarrierBlocked?.();
            }
          }

          const targetRot = Math.atan2(moveX, moveZ);
          playerModel.group.rotation.y = lerpAngle(
            playerModel.group.rotation.y,
            targetRot,
            1 - Math.exp(-18 * simDt)
          );
          walkDist += moveSpeed * simDt;
        }

        // Rotate Dungeon Gate Portal Ring when visible & Distance-Cull NPCs
        if (dungeonModel.gateGroup.visible) {
          dungeonModel.portalRing.rotation.z += dt * 1.4;
        }
        let closestNpc: VillageNpcDefinition | null = null;
        let minDistSq = 7.2 * 7.2;
        for (let idx = 0; idx < npcEntities.length; idx++) {
          const ne = npcEntities[idx];
          const ndx = ne.group.position.x - playerModel.group.position.x;
          const ndz = ne.group.position.z - playerModel.group.position.z;
          const dNpcSq = ndx * ndx + ndz * ndz;
          const npcVis = !inAnyLabyrinth && dNpcSq < 85 * 85;
          if (ne.group.visible !== npcVis) ne.group.visible = npcVis;
          if (!npcVis) continue;
          ne.marker.rotation.y += dt * 2.2;
          ne.marker.position.y = 3.15 + Math.sin(elapsed * 3 + idx) * 0.16;
          if (dNpcSq < 12 * 12) {
            ne.group.lookAt(playerModel.group.position.x, 0, playerModel.group.position.z);
          }
          if (dNpcSq < minDistSq) {
            minDistSq = dNpcSq;
            closestNpc = ne.def;
          }
        }
        const nextNpcId = closestNpc ? closestNpc.id : null;
        if (nextNpcId !== currentNearbyNpcId) {
          currentNearbyNpcId = nextNpcId;
          stateRef.current.onNearbyNpcChange?.(closestNpc);
        }

        // Detect nearby Labyrinth Treasure Chest or Lost Villager (1st or 2nd Labyrinth)
        let nextLabObj: 'chest' | 'villager' | null = null;
        if (inUndergroundLabyrinth || inSecondLabyrinth) {
          const curCenter = inSecondLabyrinth ? SECOND_LABYRINTH_CENTER : LABYRINTH_CENTER;
          const curLayout = inSecondLabyrinth ? activeSecondLabLayout : activeLabyrinthLayout;
          const curModel = inSecondLabyrinth ? secondLabyrinthModel : labyrinthModel;
          const chestDone = Boolean(
            inSecondLabyrinth
              ? stateRef.current.secondLabyrinthChestOpened
              : stateRef.current.labyrinthChestOpened
          );
          const chestWX = curCenter.x + curLayout.chestPos.x;
          const chestWZ = curCenter.z + curLayout.chestPos.z;
          const dChest = Math.hypot(playerModel.group.position.x - chestWX, playerModel.group.position.z - chestWZ);

          const vilWX = curCenter.x + curLayout.villagerPos.x;
          const vilWZ = curCenter.z + curLayout.villagerPos.z;
          const dVillager = Math.hypot(playerModel.group.position.x - vilWX, playerModel.group.position.z - vilWZ);
          if (dVillager < 10) {
            curModel.lostVillagerGroup.lookAt(
              playerModel.group.position.x - curCenter.x,
              0,
              playerModel.group.position.z - curCenter.z
            );
          }

          if (!chestDone && dChest <= 4.4) {
            nextLabObj = 'chest';
          } else if (dVillager <= 4.8) {
            nextLabObj = 'villager';
          }
        }
        if (nextLabObj !== currentNearbyLabObj) {
          currentNearbyLabObj = nextLabObj;
          stateRef.current.onNearbyLabyrinthObjectChange?.(nextLabObj);
        }

        const mountOffsetY = activeMountObj ? 0.95 : 0;
        const floorBaseY = inSecondLabyrinth
          ? getSecondLabyrinthFloorElevation(
              playerModel.group.position.x,
              playerModel.group.position.z,
              activeSecondLabLayout
            )
          : inUndergroundLabyrinth
          ? getLabyrinthFloorElevation(
              playerModel.group.position.x,
              playerModel.group.position.z,
              activeLabyrinthLayout
            )
          : getOverworldTerrainHeight(playerModel.group.position.x, playerModel.group.position.z);
        const groundY = floorBaseY + mountOffsetY;

        // Jump & Gravity physics + Staircase Elevation Grounding
        if (!isGrounded) {
          playerModel.group.position.y += playerVelY * simDt;
          playerVelY -= 26.0 * simDt;
          if (playerModel.group.position.y <= groundY) {
            playerModel.group.position.y = groundY;
            playerVelY = 0;
            isGrounded = true;
            playerModel.group.scale.set(1.18, 0.82, 1.18);
          }
        } else {
          // Gait-synced bob when walking on ground/stairs or riding mount (or cheer emote bounce)
          const cheerHop =
            emoteAnimTimer > 0 && activeEmoteCmd === '/cheer'
              ? Math.abs(Math.sin(elapsed * 11)) * 0.85
              : 0;
          playerModel.group.position.y =
            groundY +
            cheerHop +
            (moveX !== 0 || moveZ !== 0 ? Math.abs(Math.sin(walkDist * 1.4)) * 0.18 : 0);
        }

        // Check if player climbed the dungeon stairs up to the Next-Floor Portal
        if (
          inUndergroundLabyrinth &&
          stairPortalCooldown <= 0 &&
          isAtLabyrinthStairPortal(
            playerModel.group.position.x,
            playerModel.group.position.z,
            playerModel.group.position.y,
            activeLabyrinthLayout
          )
        ) {
          stairPortalCooldown = 2.2;
          stateRef.current.onClimbLabyrinthStairs?.();
        } else if (
          inSecondLabyrinth &&
          stairPortalCooldown <= 0 &&
          isAtLabyrinthStairPortal(
            playerModel.group.position.x - SECOND_LABYRINTH_CENTER.x + LABYRINTH_CENTER.x,
            playerModel.group.position.z - SECOND_LABYRINTH_CENTER.z + LABYRINTH_CENTER.z,
            playerModel.group.position.y,
            activeSecondLabLayout
          )
        ) {
          stairPortalCooldown = 2.2;
          stateRef.current.onClimbSecondLabyrinthStairs?.();
        }

        // Update 3D Mount transform & wing flap
        if (activeMountObj) {
          activeMountObj.group.position.set(
            playerModel.group.position.x,
            Math.max(floorBaseY, playerModel.group.position.y - mountOffsetY),
            playerModel.group.position.z
          );
          activeMountObj.group.rotation.y = playerModel.group.rotation.y;
          if (activeMountObj.leftWing && activeMountObj.rightWing) {
            const flap = Math.sin(elapsed * 9.5) * 0.45;
            activeMountObj.leftWing.rotation.z = 0.25 + flap;
            activeMountObj.rightWing.rotation.z = -0.25 - flap;
          }
        }

        // Update 3D Spirit Pet orbit around player
        if (activePetGroup) {
          const orbitAng = elapsed * 2.4;
          activePetGroup.position.set(
            playerModel.group.position.x + Math.cos(orbitAng) * 1.85,
            playerModel.group.position.y + 2.35 + Math.sin(elapsed * 4.2) * 0.22,
            playerModel.group.position.z + Math.sin(orbitAng) * 1.85
          );
          activePetGroup.rotation.y += dt * 2.5;
        }

        // Smoothly damp squash-and-stretch back to (1,1,1)
        const dampFactor = 1 - Math.exp(-12 * dt);
        playerModel.group.scale.x = THREE.MathUtils.lerp(playerModel.group.scale.x, 1, dampFactor);
        playerModel.group.scale.y = THREE.MathUtils.lerp(playerModel.group.scale.y, 1, dampFactor);
        playerModel.group.scale.z = THREE.MathUtils.lerp(playerModel.group.scale.z, 1, dampFactor);

        // Party Formation & Companion Subjugation AI (Allies auto-attack unlocked at Lv.10+, Roles active at Lv.25+)
        partyAttackCooldown = Math.max(0, partyAttackCooldown - simDt);
        partySwingAnimTimer = Math.max(0, partySwingAnimTimer - simDt);
        const playerLv = stateRef.current.playerLevel ?? 1;
        const alliesUnlocked = canAlliesAttack(playerLv);
        const canPartyStrike = alliesUnlocked && partyAttackCooldown <= 0;
        let partyStruckThisTick = false;

        const showAllies = stateRef.current.showPartyAllies !== false;
        const playerRot = playerModel.group.rotation.y;

        partyAllyMeshes.forEach((ally, idx) => {
          ally.group.visible = showAllies;
          if (!showAllies) return;
          // Calm V-formation behind the player instead of spinning around with elapsed time
          const sideAngle = playerRot + (idx === 0 ? 2.45 : -2.45);
          const desiredX = playerModel.group.position.x + Math.sin(sideAngle) * 2.8;
          const desiredZ = playerModel.group.position.z + Math.cos(sideAngle) * 2.8;
          ally.group.position.x = THREE.MathUtils.lerp(ally.group.position.x, desiredX, dampFactor * 0.45);
          ally.group.position.z = THREE.MathUtils.lerp(ally.group.position.z, desiredZ, dampFactor * 0.45);
          const allyFloorY = inSecondLabyrinth
            ? getSecondLabyrinthFloorElevation(
                ally.group.position.x,
                ally.group.position.z,
                activeSecondLabLayout
              )
            : inUndergroundLabyrinth
            ? getLabyrinthFloorElevation(
                ally.group.position.x,
                ally.group.position.z,
                activeLabyrinthLayout
              )
            : getOverworldTerrainHeight(ally.group.position.x, ally.group.position.z);
          ally.group.position.y =
            allyFloorY +
            (moveX !== 0 || moveZ !== 0 ? Math.abs(Math.sin(walkDist * 1.4 + idx)) * 0.14 : 0);
          ally.group.rotation.y = playerRot;
          ally.weaponGroup.rotation.x =
            partySwingAnimTimer > 0
              ? Math.PI / 5 + Math.sin(partySwingAnimTimer * 24 + idx) * 0.95
              : Math.PI / 5;
        });

        if (lukeGroup) {
          lukeGroup.visible = showAllies;
          if (showAllies) {
            const backAngle = playerRot + Math.PI;
            const desiredX = playerModel.group.position.x + Math.sin(backAngle) * 3.4;
            const desiredZ = playerModel.group.position.z + Math.cos(backAngle) * 3.4;
            lukeGroup.position.x = THREE.MathUtils.lerp(lukeGroup.position.x, desiredX, dampFactor * 0.4);
            lukeGroup.position.z = THREE.MathUtils.lerp(lukeGroup.position.z, desiredZ, dampFactor * 0.4);
            lukeGroup.position.y = inSecondLabyrinth
              ? getSecondLabyrinthFloorElevation(
                  lukeGroup.position.x,
                  lukeGroup.position.z,
                  activeSecondLabLayout
                )
              : inUndergroundLabyrinth
              ? getLabyrinthFloorElevation(
                  lukeGroup.position.x,
                  lukeGroup.position.z,
                  activeLabyrinthLayout
                )
              : getOverworldTerrainHeight(lukeGroup.position.x, lukeGroup.position.z);
            lukeGroup.rotation.y = playerRot;
          }
        }

        if (canPartyStrike) {
          const nearEnemy = monsters.find(
            (m) =>
              m.koTimer === 0 &&
              m.group.position.distanceTo(playerModel.group.position) <=
                12.5 + getEnemyHitboxRadius(m.archetype) * 0.35
          );
          if (nearEnemy) {
            partyStruckThisTick = true;
            partySwingAnimTimer = 0.28;
            const rolesMap = stateRef.current.allyRoles || {};
            const rolesUnlocked = playerLv >= ALLY_ROLE_UNLOCK_LV;
            const elenaRole = getAllyRoleDefinition(rolesUnlocked ? rolesMap.p1 : undefined);
            const kyleRole = getAllyRoleDefinition(rolesUnlocked ? rolesMap.p2 : undefined);
            const activeRoleDefs = [elenaRole, kyleRole];
            if (lukeGroup) {
              activeRoleDefs.push(getAllyRoleDefinition(rolesUnlocked ? rolesMap.p_luke : undefined));
            }
            const totalRoleDmgMult = activeRoleDefs.reduce((acc, r) => acc + r.damageMult, 0);
            const avgStaggerMult =
              activeRoleDefs.reduce((acc, r) => acc + r.staggerMult, 0) / activeRoleDefs.length;
            const totalHealPct = activeRoleDefs.reduce((acc, r) => acc + r.partyHealPercent, 0);

            const enemyPattern = getEnemyBehaviorPattern(nearEnemy.archetype);
            const raidSynergy = enemyPattern.allyRaidSynergyMultiplier;
            const allyDmg = Math.round(
              (38 + stateRef.current.weaponLv * 12) * Math.max(1, totalRoleDmgMult * 0.65) * raidSynergy
            );
            nearEnemy.hp -= allyDmg;
            nearEnemy.stagger += Math.round(enemyPattern.allyStaggerGain * avgStaggerMult);
            nearEnemy.hitFlashTimer = 0.06;
            spawnParticles(nearEnemy.group.position, 0x38bdf8, 5);
            stateRef.current.onDamageDealt?.(allyDmg, nearEnemy.name, false, true);
            if (totalHealPct > 0) {
              stateRef.current.onAllyHealPlayer?.(totalHealPct, '仲間の癒やし');
            }
            if (nearEnemy.isBoss) syncBossHud(nearEnemy);
            if (nearEnemy.hp <= 0) {
              nearEnemy.hp = 0;
              nearEnemy.koTimer = 0.35;
              soundFX.playHit(true);
              stateRef.current.onMonsterKill(
                nearEnemy.name,
                nearEnemy.isBoss,
                nearEnemy.archetype,
                nearEnemy.infiniteFloor,
                nearEnemy.secondLabyrinthFloor ?? nearEnemy.labyrinthFloor,
                nearEnemy.isMiniBoss,
                Boolean(nearEnemy.secondLabyrinthFloor),
                nearEnemy.calamityBossId
              );
              if (nearEnemy.isBoss) {
                syncBossHud(undefined);
                if (nearEnemy.infiniteFloor) {
                  for (let mi = monsters.length - 1; mi >= 0; mi--) {
                    const other = monsters[mi];
                    if (other !== nearEnemy && other.infiniteFloor && !other.isBoss && other.koTimer === 0) {
                      other.hp = 0;
                      other.koTimer = 0.3;
                    }
                  }
                }
              }
            }
          }
          if (partyStruckThisTick) {
            partyAttackCooldown = 1.45;
          }
        }

        // Sync 3D Player-Owned Shop Stalls only when ownedShops array changes
        const currentShops = stateRef.current.ownedShops || [];
        if (currentShops !== prevOwnedShopsRef) {
          prevOwnedShopsRef = currentShops;
          const activeShopIds = new Set<string>();
          currentShops.forEach((shop, idx) => {
            activeShopIds.add(shop.plotId);
            let stall = shopStallMeshes.get(shop.plotId);
            if (!stall) {
              const colors = [0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899];
              stall = createShopStallMesh(colors[idx % colors.length]);
              stall.position.set(shop.x, getOverworldTerrainHeight(shop.x, shop.z), shop.z);
              overworldGroup.add(stall);
              shopStallMeshes.set(shop.plotId, stall);
            }
          });
          shopStallMeshes.forEach((stall, plotId) => {
            if (!activeShopIds.has(plotId)) {
              overworldGroup.remove(stall);
              shopStallMeshes.delete(plotId);
            }
          });
        }

        // Check if local player is inside the partitioned Infinite Boss-Rush Arena (0, -135)
        const playerDistToInfiniteArena = Math.hypot(
          playerModel.group.position.x - 0,
          playerModel.group.position.z - -135
        );
        const playerInInfiniteArena = playerDistToInfiniteArena <= 22.5;
        const playerInLabyrinthRealm = inUndergroundLabyrinth;

        // Move DirectionalLight shadow frustum cleanly with player
        if (renderer.shadowMap.enabled && Math.hypot(playerModel.group.position.x - lastShadowCenterX, playerModel.group.position.z - lastShadowCenterZ) > 3.0) {
          lastShadowCenterX = playerModel.group.position.x;
          lastShadowCenterZ = playerModel.group.position.z;
          dirLight.target.position.set(lastShadowCenterX, 0, lastShadowCenterZ);
          dirLight.position.set(lastShadowCenterX + 22, 42, lastShadowCenterZ + 18);
          dirLight.target.updateMatrixWorld();
          renderer.shadowMap.needsUpdate = true;
        }

        // If player is outside the Infinite Boss-Rush Arena without button entry, keep them out of the fence
        if (!playerInLabyrinthRealm) {
          const fenceCheck = resolveInfiniteArenaFenceCollision(
            playerModel.group.position.x,
            playerModel.group.position.z,
            infiniteArenaAuthorized
          );
          playerModel.group.position.x = fenceCheck.x;
          playerModel.group.position.z = fenceCheck.z;
        }

        // Sync Remote WebSocket Peers across Overworld & Labyrinth zones
        const currentPeers = stateRef.current.remotePeers;
        const localZone: 'overworld' | 'labyrinth' | 'infinite' = playerInLabyrinthRealm
          ? 'labyrinth'
          : playerInInfiniteArena
          ? 'infinite'
          : 'overworld';
        const curLabFloor = stateRef.current.labyrinthFloor || 1;
        if (currentPeers.length > 0 || peerMeshes.size > 0 || currentPeers !== prevRemotePeersRef) {
          prevRemotePeersRef = currentPeers;
          const activePeerIds = new Set<string>();
          currentPeers.forEach((peer) => {
            activePeerIds.add(peer.id);
            let mesh = peerMeshes.get(peer.id);
            if (!mesh) {
              mesh = createAdventurerModel(0xf59e0b, false, 'peer').group;
              scene.add(mesh);
              peerMeshes.set(peer.id, mesh);
            }
            updatePeerLabelSprite(mesh, peer);
            const peerZone = peer.zone || 'overworld';
            const sameZone =
              peerZone === localZone &&
              (localZone !== 'labyrinth' || (peer.labyrinthFloor || 1) === curLabFloor);
            mesh.visible = sameZone;
            const px = peer.x;
            const pz = peer.z;
            const peerGroundY =
              peerZone === 'labyrinth'
                ? getLabyrinthFloorElevation(px, pz, activeLabyrinthLayout)
                : Math.max(peer.y, getOverworldTerrainHeight(px, pz));
            if (mesh.position.lengthSq() < 0.001 && (Math.abs(px) > 1 || Math.abs(pz) > 1)) {
              mesh.position.set(px, peerGroundY, pz);
              mesh.rotation.y = peer.rotation;
            } else {
              const peerSmoothAlpha = 1 - Math.exp(-12 * simDt);
              mesh.position.lerp(_vecA.set(px, peerGroundY, pz), peerSmoothAlpha);
              let rotDiff = (peer.rotation - mesh.rotation.y) % (Math.PI * 2);
              if (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
              if (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
              mesh.rotation.y += rotDiff * peerSmoothAlpha;
            }
          });
          peerMeshes.forEach((mesh, id) => {
            if (!activePeerIds.has(id)) {
              const sprite = mesh.userData.labelSprite as THREE.Sprite | undefined;
              if (sprite) {
                const mat = sprite.material as THREE.SpriteMaterial;
                if (mat.map) mat.map.dispose();
                mat.dispose();
              }
              scene.remove(mesh);
              peerMeshes.delete(id);
            }
          });
        }

        // Update Gathering Nodes respawn & instanced crystal rotation
        const curPx = playerModel.group.position.x;
        const curPz = playerModel.group.position.z;
        let nodesMatrixDirty = false;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const ny = getOverworldTerrainHeight(n.x, n.z);
          if (n.respawnTimer > 0) {
            n.respawnTimer -= simDt;
            if (n.respawnTimer <= 0) {
              n.respawnTimer = 0;
              _dummyObj.position.set(n.x, ny + 0.16, n.z);
              _dummyObj.rotation.set(0, 0, 0);
              _dummyObj.scale.set(1, 1, 1);
              _dummyObj.updateMatrix();
              nodeBaseInst.setMatrixAt(i, _dummyObj.matrix);

              _dummyObj.position.set(n.x, ny + 0.9, n.z);
              _dummyObj.rotation.set(0, n.rotY, 0);
              _dummyObj.scale.set(0.9, 1.5, 0.9);
              _dummyObj.updateMatrix();
              nodeCrystalInst.setMatrixAt(i, _dummyObj.matrix);
              nodesMatrixDirty = true;
            }
          } else if (!inUndergroundLabyrinth) {
            const dx = n.x - curPx;
            const dz = n.z - curPz;
            if (dx * dx + dz * dz < 65 * 65) {
              n.rotY += simDt * 0.9;
              _dummyObj.position.set(n.x, ny + 0.9 + Math.sin(elapsed * 2 + i) * 0.08, n.z);
              _dummyObj.rotation.set(0, n.rotY, 0);
              _dummyObj.scale.set(0.9, 1.5, 0.9);
              _dummyObj.updateMatrix();
              nodeCrystalInst.setMatrixAt(i, _dummyObj.matrix);
              nodesMatrixDirty = true;
            }
          }
        }
        if (nodesMatrixDirty) {
          nodeBaseInst.instanceMatrix.needsUpdate = true;
          nodeCrystalInst.instanceMatrix.needsUpdate = true;
        }

        // Crowd Attack Token Pool (max 2 simultaneous winding-up attackers) - zero allocation
        let activeAttackers = 0;
        for (let i = 0; i < monsters.length; i++) {
          if (monsters[i].windupTimer > 0) activeAttackers++;
        }

        // Check if player is inside Sanctuary Village (-44, 34) or Snow Village (155, 145) safe zones
        const playerDistToVillage = Math.hypot(pxPos - -44, pzPos - 34);
        const playerDistToSnowVillage = Math.hypot(
          pxPos - SNOW_VILLAGE_CENTER.x,
          pzPos - SNOW_VILLAGE_CENTER.z
        );
        const playerInVillageSafeZone = playerDistToVillage < 30 || playerDistToSnowVillage < 30;

        // Periodic Labyrinth Monster Respawn (1st or 2nd Labyrinth)
        if ((inUndergroundLabyrinth || inSecondLabyrinth) && currentState === 'playing') {
          labyrinthRespawnTimer -= simDt;
          if (labyrinthRespawnTimer <= 0) {
            labyrinthRespawnTimer = 10.0;
            const activeFloor = inSecondLabyrinth ? curSecondLabFloor : curLabFloor;
            const activeLayout = inSecondLabyrinth ? activeSecondLabLayout : activeLabyrinthLayout;
            const activeCenter = inSecondLabyrinth ? SECOND_LABYRINTH_CENTER : LABYRINTH_CENTER;
            const targetNormalCount = Math.min(9, 5 + Math.floor(activeFloor / 6));
            let activeLabNormal = 0;
            for (let i = 0; i < monsters.length; i++) {
              const lm = monsters[i];
              const matchFloor = inSecondLabyrinth
                ? lm.secondLabyrinthFloor === activeFloor
                : lm.labyrinthFloor === activeFloor;
              if (matchFloor && !lm.isBoss && !lm.isMiniBoss && lm.koTimer === 0) {
                activeLabNormal++;
              }
            }
            if (activeLabNormal < targetNormalCount && activeLayout.monsterSpawns.length > 0) {
              const distantSpawns = activeLayout.monsterSpawns.filter(
                (pt) =>
                  Math.hypot(
                    activeCenter.x + pt.x - pxPos,
                    activeCenter.z + pt.z - pzPos
                  ) >= 16
              );
              const pool = distantSpawns.length > 0 ? distantSpawns : activeLayout.monsterSpawns;
              const chosen = pool[Math.floor(Math.random() * pool.length)];
              const spawnPos = { x: activeCenter.x + chosen.x, z: activeCenter.z + chosen.z };
              const respawnPool: EnemyCombatArchetype[] = inSecondLabyrinth
                ? ['crystal_wyrm', 'frost_knight_lance', 'dark_mage_staff', 'frost_wolf', 'skeleton_swordsman']
                : ['goblin', 'mage', 'golem', 'skeleton_swordsman', 'goblin_axeman'];
              spawnMonsterEntity(
                respawnPool[Math.floor(Math.random() * respawnPool.length)],
                monsters.length,
                true,
                undefined,
                inSecondLabyrinth ? undefined : activeFloor,
                true,
                spawnPos,
                false,
                false,
                inSecondLabyrinth ? activeFloor : undefined
              );
              spawnParticles(_vecA.set(spawnPos.x, 0.2, spawnPos.z), 0x38bdf8, 8);
            }
          }
        }

        // Update Monsters (3 distinct behavior policies + Boss mechanics + Village & Partition barriers)
        for (let i = monsters.length - 1; i >= 0; i--) {
          const m = monsters[i];

          // KO topple transition before removal
          if (m.koTimer > 0) {
            m.koTimer -= dt;
            m.group.rotation.x += dt * 4.2;
            m.group.scale.multiplyScalar(0.94);
            if (m.koTimer <= 0) {
              scene.remove(m.group);
              (m.telegraphRing.material as THREE.Material).dispose();
              const wasBoss = m.isBoss;
              const wasLabyrinth = Boolean(m.labyrinthFloor || m.secondLabyrinthFloor);
              const prevArch = m.archetype;
              const prevPos = { x: m.group.position.x, z: m.group.position.z };
              monsters.splice(i, 1);
              if (!wasBoss && !wasLabyrinth) {
                setTimeout(() => {
                  const isSpecialBiomeArch =
                    prevArch !== 'goblin' && prevArch !== 'mage' && prevArch !== 'golem';
                  spawnMonsterEntity(
                    isSpecialBiomeArch
                      ? prevArch
                      : pickMonsterArchetypeForWeather(
                          stateRef.current.weather || 'sunny',
                          Math.random()
                        ),
                    i,
                    false,
                    undefined,
                    undefined,
                    true,
                    isSpecialBiomeArch ? keepOutSafeZones(prevPos.x, prevPos.z) : undefined
                  );
                  // Slightly elevated early Raid Boss herald chance when overworld field monster respawns
                  const raidAlive = monsters.some(
                    (rm) => rm.archetype === 'raid_boss' && rm.koTimer === 0
                  );
                  if (!raidAlive && Math.random() < RAID_HERALD_OVERWORLD_CHANCE) {
                    raidAutoSpawnTimer = RAID_BOSS_RESPAWN_INTERVAL_SEC;
                    spawnMonsterEntity('raid_boss', 0, false);
                    soundFX.playBossSpawn();
                    stateRef.current.onRaidBossAutoSpawn?.(RAID_BOSS_CONFIG.name);
                  }
                }, 5000);
              }
            }
            continue;
          }

          if (m.hitFlashTimer > 0) {
            m.hitFlashTimer -= dt;
          }

          // Enforce Realm Visibility Culling first so inactive realm monsters never render or run AI
          if (m.secondLabyrinthFloor) {
            if (!inSecondLabyrinth) {
              m.group.visible = false;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            m.group.visible = true;
            m.group.position.x = THREE.MathUtils.clamp(
              m.group.position.x,
              SECOND_LABYRINTH_CENTER.x - 47,
              SECOND_LABYRINTH_CENTER.x + 47
            );
            m.group.position.z = THREE.MathUtils.clamp(
              m.group.position.z,
              SECOND_LABYRINTH_CENTER.z - 49,
              SECOND_LABYRINTH_CENTER.z + 47
            );
          } else if (m.labyrinthFloor) {
            if (!playerInLabyrinthRealm) {
              m.group.visible = false;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            m.group.visible = true;
            m.group.position.x = THREE.MathUtils.clamp(m.group.position.x, -242, -148);
            m.group.position.z = THREE.MathUtils.clamp(m.group.position.z, -244, -148);
          } else if (m.infiniteFloor) {
            const mDistToInfinite = Math.hypot(m.group.position.x - 0, m.group.position.z - -135);
            if (mDistToInfinite > 18.5) {
              const pullAng = Math.atan2(m.group.position.z - -135, m.group.position.x - 0);
              m.group.position.x = Math.cos(pullAng) * 18.0;
              m.group.position.z = -135 + Math.sin(pullAng) * 18.0;
            }
            if (!playerInInfiniteArena || inAnyLabyrinth) {
              m.group.visible = !inAnyLabyrinth && Math.hypot(m.group.position.x - pxPos, m.group.position.z - pzPos) < 95;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            m.group.visible = true;
          } else {
            if (inAnyLabyrinth || playerInInfiniteArena) {
              m.group.visible = !inAnyLabyrinth && Math.hypot(m.group.position.x - pxPos, m.group.position.z - pzPos) < 95;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            // Enforce Sanctuary Village barrier (-44, 34): monsters cannot enter within 32m
            const mDistToVillage = Math.hypot(m.group.position.x - -44, m.group.position.z - 34);
            if (mDistToVillage < 32) {
              const pushAngle = Math.atan2(m.group.position.z - 34, m.group.position.x - -44);
              m.group.position.x = -44 + Math.cos(pushAngle) * 32.5;
              m.group.position.z = 34 + Math.sin(pushAngle) * 32.5;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            // Enforce Snow Village barrier (155, 145): monsters cannot enter within 32m
            const mDistToSnowVil = Math.hypot(
              m.group.position.x - SNOW_VILLAGE_CENTER.x,
              m.group.position.z - SNOW_VILLAGE_CENTER.z
            );
            if (mDistToSnowVil < 32) {
              const pushAngle = Math.atan2(
                m.group.position.z - SNOW_VILLAGE_CENTER.z,
                m.group.position.x - SNOW_VILLAGE_CENTER.x
              );
              m.group.position.x = SNOW_VILLAGE_CENTER.x + Math.cos(pushAngle) * 32.5;
              m.group.position.z = SNOW_VILLAGE_CENTER.z + Math.sin(pushAngle) * 32.5;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
            const mDistToInfinite = Math.hypot(m.group.position.x - 0, m.group.position.z - -135);
            if (mDistToInfinite < 24.5) {
              const pushAng = Math.atan2(m.group.position.z - -135, m.group.position.x - 0);
              m.group.position.x = Math.cos(pushAng) * 25.0;
              m.group.position.z = -135 + Math.sin(pushAng) * 25.0;
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
              continue;
            }
          }

          const distSq =
            (m.group.position.x - pxPos) * (m.group.position.x - pxPos) +
            (m.group.position.z - pzPos) * (m.group.position.z - pzPos);
          m.group.visible = distSq < 110 * 110;
          if (distSq > 45 * 45) {
            if (m.windupTimer > 0) {
              m.windupTimer = 0;
              (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            }
            continue;
          }

          if (m.isStaggered) {
            m.staggerTimer -= simDt;
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            if (m.staggerTimer <= 0) {
              m.isStaggered = false;
              m.stagger = 0;
            }
            if (m.isBoss) syncBossHud(m);
            continue;
          }

          // If player is inside Sanctuary Village safe zone, monsters do not aggro or attack
          if (playerInVillageSafeZone) {
            m.windupTimer = 0;
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            continue;
          }

          m.aggroBoostTimer = Math.max(0, m.aggroBoostTimer - simDt);
          m.fleeTimer = Math.max(0, m.fleeTimer - simDt);

          if (m.callAnimTimer > 0) {
            m.callAnimTimer = Math.max(0, m.callAnimTimer - simDt);
            const baseCallY = m.labyrinthFloor
              ? getLabyrinthFloorElevation(
                  m.group.position.x,
                  m.group.position.z,
                  activeLabyrinthLayout
                )
              : getOverworldTerrainHeight(m.group.position.x, m.group.position.z);
            m.group.position.y = baseCallY + Math.abs(Math.sin(elapsed * 16)) * 0.48;
            continue;
          }

          const dist = Math.sqrt(distSq);
          const pattern = getEnemyBehaviorPattern(m.archetype);
          if (m.archetype === 'raid_boss') {
            const halo = m.group.getObjectByName('raidEclipseHalo');
            if (halo) halo.rotation.z += dt * 1.1;
          }
          if (!m.encountered && dist <= pattern.encounterRadius) {
            m.encountered = true;
            stateRef.current.onMonsterEncounter?.(m.archetype, m.name);
            if (m.isBoss) syncBossHud(m);
          } else if (m.isBoss && pattern.hudSyncRadius > 0 && dist <= pattern.hudSyncRadius) {
            syncBossHud(m);
          }

          if (m.evadeDashTimer && m.evadeDashTimer > 0) {
            m.evadeDashTimer = Math.max(0, m.evadeDashTimer - simDt);
          }

          // Infinite Boss Rush Floor 30+ Gimmick: Occasional Minion Summoning
          if (
            m.isBoss &&
            m.infiniteFloor &&
            m.infiniteFloor >= INFINITE_BOSS_SUMMON_START_FLOOR &&
            !m.isStaggered &&
            m.koTimer === 0 &&
            playerInInfiniteArena
          ) {
            m.summonCooldown = Math.max(0, (m.summonCooldown || 0) - simDt);
            if (m.summonCooldown <= 0) {
              let activeMinions = 0;
              for (let mi = 0; mi < monsters.length; mi++) {
                const om = monsters[mi];
                if (om.infiniteFloor === m.infiniteFloor && !om.isBoss && om.koTimer === 0) {
                  activeMinions++;
                }
              }
              const didSummon = shouldInfiniteBossSummon({
                infiniteFloor: m.infiniteFloor,
                hpRatio: m.maxHp > 0 ? m.hp / m.maxHp : 1,
                isStaggered: m.isStaggered,
                activeMinionCount: activeMinions,
                summonCooldown: 0,
                roll0to1: Math.random(),
              });
              if (didSummon) {
                const spawnCnt = Math.min(2, INFINITE_BOSS_MAX_ACTIVE_MINIONS - activeMinions);
                m.summonCooldown = getInfiniteBossSummonCooldownSec(m.infiniteFloor);
                m.callAnimTimer = 0.65;
                m.windupTimer = 0;
                (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
                for (let si = 0; si < spawnCnt; si++) {
                  const sAng = (si * Math.PI) + Math.random() * 1.4;
                  let sx = m.group.position.x + Math.cos(sAng) * 6.2;
                  let sz = m.group.position.z + Math.sin(sAng) * 6.2;
                  const sd = Math.hypot(sx, sz + 135);
                  if (sd > 17.5) {
                    const cAng = Math.atan2(sz + 135, sx);
                    sx = Math.cos(cAng) * 17.0;
                    sz = -135 + Math.sin(cAng) * 17.0;
                  }
                  spawnMonsterEntity(
                    archetypes[(si + Math.floor(elapsed)) % archetypes.length],
                    monsters.length + si,
                    true,
                    m.infiniteFloor,
                    undefined,
                    true,
                    { x: sx, z: sz },
                    true
                  );
                  spawnParticles(_vecA.set(sx, 0.4, sz), 0xa855f7, 10);
                }
                soundFX.playBossSpawn();
                stateRef.current.onInfiniteBossGimmick?.('summon', m.name, m.infiniteFloor, spawnCnt);
              } else {
                m.summonCooldown = 2.8;
              }
            }
          }

          // 25 Calamity Bosses Chaotic & Annoying Gimmicks Engine
          if (
            m.calamityBossId &&
            m.calamityGimmicks &&
            m.calamityGimmicks.length > 0 &&
            !m.isStaggered &&
            m.koTimer === 0 &&
            dist < 46
          ) {
            m.reflectTimer = Math.max(0, (m.reflectTimer || 0) - simDt);
            m.calamityGimmickCooldown = Math.max(0, (m.calamityGimmickCooldown || 0) - simDt);
            if (m.calamityGimmickCooldown <= 0) {
              const bossDef = getCalamityBossById(m.calamityBossId);
              const gimmick = bossDef
                ? pickBossGimmick(bossDef)
                : m.calamityGimmicks[Math.floor(Math.random() * m.calamityGimmicks.length)];
              const gMeta = BOSS_GIMMICK_META[gimmick];
              m.calamityGimmickCooldown = m.calamityGimmickIntervalSec || 5.2;
              const debuffStore =
                ((mountRef.current as any).__calamityDebuffs ||= { reverse: 0, slow: 0 }) as {
                  reverse: number;
                  slow: number;
                };
              let spawnedCnt: number | undefined;

              if (gimmick === 'random_minion_summon') {
                let activeSummons = 0;
                for (let mi = 0; mi < monsters.length; mi++) {
                  if (monsters[mi].isReinforcement && monsters[mi].koTimer === 0) activeSummons++;
                }
                const toSpawn = Math.max(1, Math.min(3, 4 - activeSummons));
                const pickedTypes = pickRandomSummonMonsters(toSpawn);
                spawnedCnt = pickedTypes.length;
                for (let si = 0; si < pickedTypes.length; si++) {
                  const ang = (si * Math.PI * 2) / pickedTypes.length + Math.random();
                  const rawX = m.group.position.x + Math.cos(ang) * 7.2;
                  const rawZ = m.group.position.z + Math.sin(ang) * 7.2;
                  const safePos = keepOutSafeZones(rawX, rawZ);
                  spawnMonsterEntity(
                    pickedTypes[si],
                    monsters.length + si,
                    false,
                    undefined,
                    undefined,
                    true,
                    { x: safePos.x, z: safePos.z },
                    true
                  );
                  spawnParticles(_vecA.set(safePos.x, 0.8, safePos.z), 0xa855f7, 12);
                }
                soundFX.playBossSpawn();
              } else if (gimmick === 'reverse_controls') {
                debuffStore.reverse = gMeta.durationSec || 4.5;
                spawnParticles(playerModel.group.position, 0xc084fc, 16);
              } else if (gimmick === 'blind_smoke') {
                spawnParticles(playerModel.group.position, 0x1e1b4b, 20);
              } else if (gimmick === 'damage_reflect') {
                m.reflectTimer = gMeta.durationSec || 3.5;
                spawnParticles(m.group.position, 0xfef08a, 18);
              } else if (gimmick === 'vampiric_heal') {
                const healAmt = Math.max(200, Math.round(m.maxHp * 0.07));
                m.hp = Math.min(m.maxHp, m.hp + healAmt);
                spawnParticles(m.group.position, 0x34d399, 18);
                syncBossHud(m);
              } else if (gimmick === 'mp_drain') {
                spawnParticles(playerModel.group.position, 0x38bdf8, 16);
              } else if (gimmick === 'teleport_blink') {
                const backAng = playerModel.group.rotation.y + Math.PI + (Math.random() - 0.5) * 0.8;
                const bx = playerModel.group.position.x + Math.sin(backAng) * 11.5;
                const bz = playerModel.group.position.z + Math.cos(backAng) * 11.5;
                const safeB = keepOutSafeZones(bx, bz);
                m.group.position.x = THREE.MathUtils.clamp(safeB.x, -220, 220);
                m.group.position.z = THREE.MathUtils.clamp(safeB.z, -220, 220);
                spawnParticles(m.group.position, 0x22d3ee, 20);
              } else if (gimmick === 'gravity_vortex') {
                _vecA.subVectors(playerModel.group.position, m.group.position).setY(0);
                if (_vecA.lengthSq() < 0.01) _vecA.set(1, 0, 0);
                _vecA.normalize();
                const pushDir = dist < 12 ? 10.5 : -8.5;
                playerModel.group.position.x = THREE.MathUtils.clamp(
                  playerModel.group.position.x + _vecA.x * pushDir,
                  -240,
                  240
                );
                playerModel.group.position.z = THREE.MathUtils.clamp(
                  playerModel.group.position.z + _vecA.z * pushDir,
                  -240,
                  240
                );
                cameraTrauma = Math.min(1, cameraTrauma + 0.55);
                spawnParticles(playerModel.group.position, 0x818cf8, 20);
              } else if (gimmick === 'fake_telegraph_bait') {
                spawnParticles(m.group.position, 0xf97316, 18);
                if (dist < 10.5 && dodgeActiveTimer <= 0) {
                  const baitDmg = Math.max(25, Math.round((m.calamityAtkOverride || 80) * 0.75));
                  stateRef.current.onPlayerDamage(baitDmg, `${m.name}のフェイント衝撃波`);
                }
              } else if (gimmick === 'curse_slow') {
                debuffStore.slow = gMeta.durationSec || 4.5;
                spawnParticles(playerModel.group.position, 0x84cc16, 16);
              }

              stateRef.current.onCalamityBossGimmick?.({
                gimmick,
                bossId: m.calamityBossId,
                bossName: m.name,
                durationSec: gMeta.durationSec,
                count: spawnedCnt,
              });
            }
          }

          // Evaluate Non-Boss Tactical AI (Call Nearby Reinforcements / Flee when critically injured)
          const hpRatio = m.maxHp > 0 ? m.hp / m.maxHp : 1;
          const aiDecision = evaluateEnemyAiDecision({
            archetype: m.archetype,
            isBoss: m.isBoss || Boolean(m.isMiniBoss),
            isReinforcement: m.isReinforcement,
            hpRatio,
            distToPlayer: dist,
            hasCalledReinforcements: m.hasCalledReinforcements,
            fleeTimer: m.fleeTimer,
          });

          if (aiDecision.triggerCallReinforcements) {
            m.hasCalledReinforcements = true;
            m.callAnimTimer = 0.85;
            m.windupTimer = 0;
            m.aiState = 'calling_reinforcements';
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            spawnParticles(m.group.position, 0xf97316, 12);

            // Rally nearby allied monsters within 34m
            for (let oi = 0; oi < monsters.length; oi++) {
              const other = monsters[oi];
              if (other === m || other.isBoss || other.koTimer > 0) continue;
              if (
                Boolean(other.labyrinthFloor) === Boolean(m.labyrinthFloor) &&
                Boolean(other.infiniteFloor) === Boolean(m.infiniteFloor) &&
                other.group.position.distanceTo(m.group.position) <= 34
              ) {
                other.aggroBoostTimer = 10.0;
              }
            }

            // Summon 1 reinforcement nearby if total count is bounded
            if (monsters.length < 34) {
              const rAng = Math.random() * Math.PI * 2;
              let rx = m.group.position.x + Math.cos(rAng) * 5.2;
              let rz = m.group.position.z + Math.sin(rAng) * 5.2;
              if (m.labyrinthFloor) {
                const clampedR = resolveLabyrinthCollision(
                  rx,
                  rz,
                  m.group.position.x,
                  m.group.position.z,
                  0,
                  1.0,
                  activeLabyrinthLayout
                );
                rx = clampedR.x;
                rz = Math.max(-236, Math.min(-148, clampedR.z));
              } else {
                const safeR = keepOutSafeZones(rx, rz);
                rx = safeR.x;
                rz = safeR.z;
              }
              spawnMonsterEntity(
                archetypes[(i + 1) % archetypes.length],
                monsters.length,
                Boolean(m.infiniteFloor),
                undefined,
                m.labyrinthFloor,
                false,
                { x: rx, z: rz },
                true
              );
            }
            stateRef.current.onMonsterAiEvent?.(m.name, 'reinforce', 1);
            continue;
          } else if (aiDecision.startFlee) {
            m.fleeTimer = 3.6;
            m.aiState = 'fleeing';
            m.windupTimer = 0;
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            spawnParticles(m.group.position, 0x38bdf8, 6);
            stateRef.current.onMonsterAiEvent?.(m.name, 'flee');
          } else {
            m.aiState = aiDecision.nextState;
          }

          _vecA.subVectors(playerModel.group.position, m.group.position).setY(0);
          if (_vecA.lengthSq() > 0.0001) {
            _vecA.normalize();
          } else {
            _vecA.set(0, 0, 1);
          }

          const isRaidBoss = m.archetype === 'raid_boss';
          const raidPhase2 =
            isRaidBoss && m.hp <= m.maxHp * (pattern.phase2ThresholdRatio ?? 0.5);
          const effectiveEngageRange =
            m.aggroBoostTimer > 0 ? Math.max(pattern.engageRange, 36) : pattern.engageRange;

          // Tactical Flee vs Distinct Archetype Movement Policies
          if (m.aiState === 'fleeing') {
            _vecC
              .set(-_vecA.z, 0, _vecA.x)
              .multiplyScalar(Math.sin(elapsed * 3.2 + m.orbitAngle) * 0.35);
            _vecA.negate().add(_vecC).normalize();
            const fleeSpeed = Math.max(4.8, pattern.moveSpeed * 1.18);
            m.group.position.addScaledVector(_vecA, fleeSpeed * simDt);
            m.group.lookAt(
              m.group.position.x + _vecA.x * 4,
              m.group.position.y,
              m.group.position.z + _vecA.z * 4
            );
          } else if (pattern.policy === 'melee_swarmer') {
            if (dist < effectiveEngageRange && dist > pattern.stopRange) {
              m.group.position.addScaledVector(_vecA, pattern.moveSpeed * simDt);
              m.group.lookAt(playerModel.group.position.x, m.group.position.y, playerModel.group.position.z);
            }
          } else if (pattern.policy === 'ranged_kiter') {
            const kiteMax = pattern.kiteMaxRange ?? 9.5;
            m.orbitAngle += simDt * (pattern.orbitAngularRate ?? 0.75);
            if (dist < pattern.stopRange) {
              m.group.position.addScaledVector(_vecA, -(pattern.retreatSpeed ?? 3.0) * simDt);
            } else if (dist < effectiveEngageRange && dist > kiteMax) {
              m.group.position.addScaledVector(_vecA, pattern.moveSpeed * simDt);
            } else if (dist <= kiteMax) {
              _vecB.set(-_vecA.z, 0, _vecA.x);
              m.group.position.addScaledVector(_vecB, (pattern.orbitSpeed ?? 2.2) * simDt);
            }
            m.group.lookAt(playerModel.group.position.x, m.group.position.y, playerModel.group.position.z);
          } else {
            const moveSpd = m.wingsBroken
              ? pattern.wingsBrokenMoveSpeed ?? pattern.moveSpeed
              : raidPhase2
              ? pattern.phase2MoveSpeed ?? pattern.moveSpeed
              : pattern.moveSpeed;
            if (dist < effectiveEngageRange && dist > pattern.stopRange && m.windupTimer <= 0) {
              m.group.position.addScaledVector(_vecA, moveSpd * simDt);
              m.group.lookAt(playerModel.group.position.x, m.group.position.y, playerModel.group.position.z);
            }
          }

          // Ground monsters onto 3D overworld terrain or labyrinth floor
          m.group.position.y = m.secondLabyrinthFloor
            ? getSecondLabyrinthFloorElevation(
                m.group.position.x,
                m.group.position.z,
                activeSecondLabLayout
              )
            : m.labyrinthFloor
            ? getLabyrinthFloorElevation(
                m.group.position.x,
                m.group.position.z,
                activeLabyrinthLayout
              )
            : getOverworldTerrainHeight(m.group.position.x, m.group.position.z);

          // Re-clamp monster out of village safe zones & respect Infinite / Raid Arena boundaries
          const afterMoveDistVillage = Math.hypot(m.group.position.x - -44, m.group.position.z - 34);
          if (afterMoveDistVillage < 32) {
            const pushAngle = Math.atan2(m.group.position.z - 34, m.group.position.x - -44);
            m.group.position.x = -44 + Math.cos(pushAngle) * 32.5;
            m.group.position.z = 34 + Math.sin(pushAngle) * 32.5;
          }
          const afterMoveDistSnow = Math.hypot(
            m.group.position.x - SNOW_VILLAGE_CENTER.x,
            m.group.position.z - SNOW_VILLAGE_CENTER.z
          );
          if (afterMoveDistSnow < 32) {
            const pushAngle = Math.atan2(
              m.group.position.z - SNOW_VILLAGE_CENTER.z,
              m.group.position.x - SNOW_VILLAGE_CENTER.x
            );
            m.group.position.x = SNOW_VILLAGE_CENTER.x + Math.cos(pushAngle) * 32.5;
            m.group.position.z = SNOW_VILLAGE_CENTER.z + Math.sin(pushAngle) * 32.5;
          }
          const afterMoveDistInfinite = Math.hypot(m.group.position.x - 0, m.group.position.z - -135);
          if (isRaidBoss) {
            const dRaid = Math.hypot(
              m.group.position.x - RAID_BOSS_CONFIG.arenaCenter.x,
              m.group.position.z - RAID_BOSS_CONFIG.arenaCenter.z
            );
            if (dRaid > RAID_BOSS_CONFIG.arenaRadius) {
              const rAng = Math.atan2(
                m.group.position.z - RAID_BOSS_CONFIG.arenaCenter.z,
                m.group.position.x - RAID_BOSS_CONFIG.arenaCenter.x
              );
              m.group.position.x =
                RAID_BOSS_CONFIG.arenaCenter.x + Math.cos(rAng) * RAID_BOSS_CONFIG.arenaRadius;
              m.group.position.z =
                RAID_BOSS_CONFIG.arenaCenter.z + Math.sin(rAng) * RAID_BOSS_CONFIG.arenaRadius;
            }
          } else if (m.secondLabyrinthFloor) {
            const mResolved2 = resolveSecondLabyrinthCollision(
              m.group.position.x,
              m.group.position.z,
              m.group.position.x,
              m.group.position.z,
              0,
              1.0,
              activeSecondLabLayout
            );
            m.group.position.x = mResolved2.x;
            m.group.position.z = Math.max(
              SECOND_LABYRINTH_CENTER.z - 49,
              Math.min(SECOND_LABYRINTH_CENTER.z + 47, mResolved2.z)
            );
          } else if (m.labyrinthFloor) {
            const mResolved = resolveLabyrinthCollision(
              m.group.position.x,
              m.group.position.z,
              m.group.position.x,
              m.group.position.z,
              0,
              1.0,
              activeLabyrinthLayout
            );
            m.group.position.x = mResolved.x;
            m.group.position.z = Math.max(-244, Math.min(-148, mResolved.z));
          } else if (m.infiniteFloor && afterMoveDistInfinite > 18.5) {
            const pullAng = Math.atan2(m.group.position.z - -135, m.group.position.x - 0);
            m.group.position.x = Math.cos(pullAng) * 18.0;
            m.group.position.z = -135 + Math.sin(pullAng) * 18.0;
          } else if (!m.infiniteFloor && !m.labyrinthFloor && !m.secondLabyrinthFloor && afterMoveDistInfinite < 24.5) {
            const pushAng = Math.atan2(m.group.position.z - -135, m.group.position.x - 0);
            m.group.position.x = Math.cos(pushAng) * 25.0;
            m.group.position.z = -135 + Math.sin(pushAng) * 25.0;
          }

          // Attack Telegraph & Execution (driven by bossBehaviors.json + PLAYER_HURTBOX_RADIUS)
          if (m.aiState === 'fleeing') {
            m.windupTimer = 0;
            (m.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
            continue;
          }
          const reach = getEnemyAttackReach(m.archetype, raidPhase2);
          const phaseCfg =
            raidPhase2 && pattern.phases.phase2 ? pattern.phases.phase2 : pattern.phases.phase1;
          const infiniteAttackSpeedMult =
            m.isBoss && m.infiniteFloor && m.infiniteFloor > 100
              ? getInfiniteBossFloorConfig(m.infiniteFloor).attackSpeedMultiplier
              : 1;
          const effectiveWindupSec = Math.max(0.25, phaseCfg.windupSec / infiniteAttackSpeedMult);
          const effectiveCooldownSec = Math.max(0.35, phaseCfg.cooldownSec / infiniteAttackSpeedMult);
          if (m.windupTimer > 0) {
            m.windupTimer -= simDt;
            const ringMat = m.telegraphRing.material as THREE.MeshBasicMaterial;
            const windupFrac = Math.max(0, Math.min(1, 1 - m.windupTimer / Math.max(0.25, effectiveWindupSec)));
            ringMat.opacity = 0.42 + windupFrac * 0.42 + Math.sin(elapsed * 20) * 0.14;
            m.telegraphRing.scale.setScalar(0.55 + windupFrac * 0.55);
            if (m.windupTimer <= 0) {
              ringMat.opacity = 0;
              m.telegraphRing.scale.setScalar(1);
              const jumpEvaded =
                playerModel.group.position.y - floorBaseY > PLAYER_HITBOX_CONFIG.jumpEvadeHeight &&
                pattern.policy !== 'ranged_kiter';
              if (dist <= reach.effectiveHitRadius && !jumpEvaded) {
                if (dodgeIFrameTimer > 0) {
                  // Plan 01: Invulnerable dodge roll — trigger Just-Dodge counter!
                  if (!justDodgeTriggeredForRoll) {
                    justDodgeTriggeredForRoll = true;
                    spawnParticles(playerModel.group.position, 0x10b981, 14);
                    spawnParticles(playerModel.group.position, 0xfef08a, 14);
                    hitstopTimer = 0.05;
                    soundFX.playVictory();
                    stateRef.current.onJustDodge?.(m.name);
                  }
                } else {
                  const diffCfg = getDifficultyConfig();
                  const activeLabFloor = m.secondLabyrinthFloor || m.labyrinthFloor || 0;
                  const floorAtkScale = m.infiniteFloor
                    ? 1 + (m.infiniteFloor - 1) * 0.25
                    : activeLabFloor > 0
                    ? (1 + (activeLabFloor - 1) * 0.16) * (m.secondLabyrinthFloor ? 1.25 : 1.0)
                    : 1;
                  const baseRawDmg = m.isMiniBoss
                    ? getLabyrinthMiniBossConfig(activeLabFloor || 1).baseDamage
                    : m.hornBroken && phaseCfg.hornBrokenDamage !== undefined
                    ? phaseCfg.hornBrokenDamage
                    : phaseCfg.baseDamage;
                  const raidAtkScale =
                    m.archetype === 'raid_boss' && m.raidRank
                      ? getRaidBossRankConfig(m.raidRank).atkMult
                      : 1;
                  const weeklyLabAtkScale =
                    activeLabFloor > 0 ? getWeeklyDayModifiers().labyrinthMonsterAtkMult : 1.0;
                  const rawDmg = Math.max(
                    5,
                    Math.round(
                      baseRawDmg *
                        diffCfg.enemyAtkMult *
                        floorAtkScale *
                        raidAtkScale *
                        weeklyLabAtkScale
                    )
                  );
                  cameraTrauma = Math.min(1, cameraTrauma + 0.35);
                  stateRef.current.onPlayerDamage(rawDmg, m.name);
                }
              }
              m.attackCooldown = effectiveCooldownSec;
            }
            if (m.isBoss) syncBossHud(m);
          } else {
            m.attackCooldown -= simDt;
            if (dist <= reach.triggerRange && m.attackCooldown <= 0 && activeAttackers < 2) {
              m.windupTimer = effectiveWindupSec;
              activeAttackers++;
              if (m.isBoss) syncBossHud(m);
            }
          }
        }

        // Plan 02: Update Target Lock-On 3D Reticle & HUD State
        let activeLockedMonster: MonsterEntity | null = null;
        if (lockedMonsterId) {
          const found = monsters.find((m) => m.id === lockedMonsterId && m.koTimer === 0 && m.group.visible);
          if (found) {
            const dLock = Math.hypot(
              found.group.position.x - playerModel.group.position.x,
              found.group.position.z - playerModel.group.position.z
            );
            if (dLock <= 64) {
              activeLockedMonster = found;
            }
          }
          if (!activeLockedMonster) {
            lockedMonsterId = null;
            lockReticleGroup.visible = false;
            if (lastLockedHudKey !== '') {
              lastLockedHudKey = '';
              stateRef.current.onLockedTargetUpdate?.(null);
            }
          } else {
            const reticleScale = activeLockedMonster.isBoss ? 2.0 : 1.05;
            lockReticleGroup.visible = true;
            lockReticleGroup.position.set(
              activeLockedMonster.group.position.x,
              activeLockedMonster.group.position.y + 0.16,
              activeLockedMonster.group.position.z
            );
            lockReticleGroup.scale.setScalar(reticleScale);
            lockReticleGroup.rotation.y += simDt * 2.4;
            lockOuterRingMat.color.setHex(
              activeLockedMonster.windupTimer > 0 ? 0xef4444 : 0x38bdf8
            );
            const distInt = Math.round(
              Math.hypot(
                activeLockedMonster.group.position.x - playerModel.group.position.x,
                activeLockedMonster.group.position.z - playerModel.group.position.z
              )
            );
            const hpInt = Math.max(0, Math.round(activeLockedMonster.hp));
            const tel = activeLockedMonster.windupTimer > 0;
            const nextKey = `${activeLockedMonster.id}|${hpInt}|${distInt}|${tel}`;
            if (nextKey !== lastLockedHudKey) {
              lastLockedHudKey = nextKey;
              stateRef.current.onLockedTargetUpdate?.({
                active: true,
                id: activeLockedMonster.id,
                name: activeLockedMonster.name,
                hp: hpInt,
                maxHp: activeLockedMonster.maxHp,
                distance: distInt,
                isBoss: activeLockedMonster.isBoss,
                telegraphActive: tel,
              });
            }
          }
        }

        // Direct DOM coordinate + radar canvas + raid timer update (Zero React re-renders during walking!)
        if (nowMs - lastHudSync > activePerfProfile.hudSyncIntervalMs) {
          lastHudSync = nowMs;
          const rx = Math.round(playerModel.group.position.x);
          const rz = Math.round(playerModel.group.position.z);
          if (stateRef.current.coordsTextRef?.current) {
            stateRef.current.coordsTextRef.current.textContent = `X:${rx} Z:${rz}`;
          }
          if (stateRef.current.raidTimerTextRef?.current) {
            const raidAlive = monsters.some((rm) => rm.archetype === 'raid_boss' && rm.koTimer === 0);
            if (raidAlive) {
              stateRef.current.raidTimerTextRef.current.textContent = '🐉 レイド出現中';
            } else {
              const secLeft = Math.max(0, Math.ceil(raidAutoSpawnTimer));
              const mm = Math.floor(secLeft / 60);
              const ss = String(secLeft % 60).padStart(2, '0');
              stateRef.current.raidTimerTextRef.current.textContent = `🐉 次レイド ${mm}:${ss}`;
            }
          }

          const zoneKey =
            rx > 165 && rz < -165
              ? 'lab2'
              : rx < -135 && rz < -135
              ? 'lab'
              : Math.hypot(rx - SNOW_VILLAGE_CENTER.x, rz - SNOW_VILLAGE_CENTER.z) < 30
              ? 'snowvil'
              : Math.hypot(rx + 44, rz - 34) < 30
              ? 'vil'
              : Math.hypot(rx, rz + 135) <= 23
              ? 'inf'
              : rz < -95
              ? 'dng'
              : getBiomeAtPosition(rx, rz).id;

          const movedEnough = Math.hypot(rx - lastPosSendX, rz - lastPosSendZ) >= 3;
          if (zoneKey !== lastZoneSyncKey || (movedEnough && nowMs - lastReactPosSync > 850)) {
            lastZoneSyncKey = zoneKey;
            lastReactPosSync = nowMs;
            lastPosSendX = rx;
            lastPosSendZ = rz;
            stateRef.current.onPlayerMove({
              x: rx,
              y: Math.round(playerModel.group.position.y),
              z: rz,
              rotation: Number(playerModel.group.rotation.y.toFixed(2)),
            });
          }

          const rCanvas =
            stateRef.current.radarVisible === false ? null : stateRef.current.radarCanvasRef?.current;
          if (rCanvas) {
            const ctx = rCanvas.getContext('2d');
            if (ctx) {
              const w = rCanvas.width;
              const h = rCanvas.height;
              const pad = 10;
              const drawPlayerBeacon = (pxMap: number, pyMap: number, rotY: number) => {
                // In Three.js model faces +sin(rotY), +cos(rotY) -> canvas (+X, +Z)
                const dirX = Math.sin(rotY);
                const dirY = Math.cos(rotY);
                const ang = Math.atan2(dirY, dirX);

                // Soft forward field-of-view cone
                ctx.save();
                ctx.translate(pxMap, pyMap);
                ctx.rotate(ang);
                ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, Math.round(w * 0.13), -0.45, 0.45);
                ctx.closePath();
                ctx.fill();

                // Crisp directional arrow
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(8, 0);
                ctx.lineTo(-5, -5.5);
                ctx.lineTo(-2.5, 0);
                ctx.lineTo(-5, 5.5);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
              };

              ctx.clearRect(0, 0, w, h);

              if (inUndergroundLabyrinth || inSecondLabyrinth) {
                // --- HIGH-CONTRAST 30-FLOOR LABYRINTH (1ST OR 2ND) BLUEPRINT + STAIRCASE GUIDE ---
                const activeMapCenter = inSecondLabyrinth ? SECOND_LABYRINTH_CENTER : LABYRINTH_CENTER;
                const activeMapLayout = inSecondLabyrinth ? activeSecondLabLayout : activeLabyrinthLayout;
                const activeChestDone = Boolean(
                  inSecondLabyrinth
                    ? stateRef.current.secondLabyrinthChestOpened
                    : stateRef.current.labyrinthChestOpened
                );
                ctx.fillStyle = inSecondLabyrinth ? '#0c1614' : '#111c33';
                ctx.fillRect(0, 0, w, h);

                const labMinX = activeMapCenter.x - 54;
                const labMaxX = activeMapCenter.x + 54;
                const labMinZ = activeMapCenter.z - 54;
                const labMaxZ = activeMapCenter.z + 54;
                const span = labMaxX - labMinX;
                const toMapX = (wx: number) =>
                  pad + ((THREE.MathUtils.clamp(wx, labMinX, labMaxX) - labMinX) / span) * (w - pad * 2);
                const toMapY = (wz: number) =>
                  pad + ((THREE.MathUtils.clamp(wz, labMinZ, labMaxZ) - labMinZ) / span) * (h - pad * 2);

                // Outer dungeon stone wall border
                ctx.fillStyle = inSecondLabyrinth ? '#12221e' : '#182742';
                ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
                ctx.strokeStyle = inSecondLabyrinth ? '#10b981' : '#64748b';
                ctx.lineWidth = 3;
                ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

                // Flagstone grid lines
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                ctx.lineWidth = 1;
                for (let g = 1; g < 4; g++) {
                  const gx = pad + ((w - pad * 2) * g) / 4;
                  const gy = pad + ((h - pad * 2) * g) / 4;
                  ctx.beginPath();
                  ctx.moveTo(gx, pad);
                  ctx.lineTo(gx, h - pad);
                  ctx.moveTo(pad, gy);
                  ctx.lineTo(w - pad, gy);
                  ctx.stroke();
                }

                // Inner Procedural Maze Walls on Labyrinth Blueprint
                ctx.fillStyle = inSecondLabyrinth ? '#1f3a34' : '#475569';
                ctx.strokeStyle = inSecondLabyrinth ? '#34d399' : '#94a3b8';
                ctx.lineWidth = 1;
                for (let wi = 0; wi < activeMapLayout.innerWalls.length; wi++) {
                  const wb = activeMapLayout.innerWalls[wi];
                  const sx1 = toMapX(activeMapCenter.x + wb.minX);
                  const sy1 = toMapY(activeMapCenter.z + wb.minZ);
                  const sx2 = toMapX(activeMapCenter.x + wb.maxX);
                  const sy2 = toMapY(activeMapCenter.z + wb.maxZ);
                  ctx.fillRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
                  ctx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
                }

                // Raised Upper Sanctuary Landing Platform (y = 3.6m) & Staircase Ramp
                const sxLocal = activeMapLayout.stairLocalX;
                const deckX1 = toMapX(activeMapCenter.x + sxLocal - 13);
                const deckY1 = toMapY(activeMapCenter.z + activeMapLayout.platformBackZ);
                const deckX2 = toMapX(activeMapCenter.x + sxLocal + 13);
                const deckY2 = toMapY(activeMapCenter.z + activeMapLayout.rampEndZ);
                ctx.fillStyle = inSecondLabyrinth ? 'rgba(16, 185, 129, 0.22)' : 'rgba(56, 189, 248, 0.2)';
                ctx.strokeStyle = inSecondLabyrinth ? '#34d399' : '#fbbf24';
                ctx.lineWidth = 1.4;
                ctx.fillRect(deckX1, deckY1, deckX2 - deckX1, deckY2 - deckY1);
                ctx.strokeRect(deckX1, deckY1, deckX2 - deckX1, deckY2 - deckY1);

                // Runner path from southern entrance up to the staircase
                const carpetX = toMapX(activeMapCenter.x + sxLocal);
                const carpetTop = toMapY(activeMapCenter.z + activeMapLayout.rampStartZ);
                const carpetBot = toMapY(activeMapCenter.z + 38);
                ctx.fillStyle = inSecondLabyrinth ? 'rgba(51, 65, 85, 0.72)' : 'rgba(185, 28, 28, 0.55)';
                ctx.fillRect(carpetX - 6, carpetTop, 12, carpetBot - carpetTop);
                ctx.strokeStyle = inSecondLabyrinth ? 'rgba(52, 211, 153, 0.75)' : 'rgba(251, 191, 36, 0.7)';
                ctx.lineWidth = 1;
                ctx.strokeRect(carpetX - 6, carpetTop, 12, carpetBot - carpetTop);

                // Central arcane rings
                const cxMap = toMapX(activeMapCenter.x);
                const cyMap = toMapY(activeMapCenter.z);
                ctx.strokeStyle = inSecondLabyrinth ? 'rgba(45, 212, 191, 0.55)' : 'rgba(34, 211, 238, 0.55)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(cxMap, cyMap, (17 / span) * (w - pad * 2), 0, Math.PI * 2);
                ctx.stroke();

                // Procedural Crystal Columns
                ctx.fillStyle = '#38bdf8';
                for (let ci = 0; ci < activeMapLayout.columns.length; ci++) {
                  const col = activeMapLayout.columns[ci];
                  ctx.beginPath();
                  ctx.arc(toMapX(activeMapCenter.x + col.x), toMapY(activeMapCenter.z + col.z), 2.2, 0, Math.PI * 2);
                  ctx.fill();
                }

                // Entrance gate marker at South
                const entX = toMapX(activeMapCenter.x + activeMapLayout.spawnLocalX);
                const entY = toMapY(activeMapCenter.z + activeMapLayout.spawnLocalZ + 2);
                ctx.fillStyle = '#34d399';
                ctx.fillRect(entX - 6, entY - 2, 12, 4);
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#a7f3d0';
                ctx.fillText('入口', entX, entY - 5);

                // Staircase Ramp & Next-Floor Portal Position
                const stairX = toMapX(activeMapCenter.x + activeMapLayout.portalLocalX);
                const stairY = toMapY(activeMapCenter.z + activeMapLayout.portalLocalZ);
                const rampBotY = toMapY(activeMapCenter.z + activeMapLayout.rampStartZ);
                ctx.fillStyle = 'rgba(251, 191, 36, 0.32)';
                ctx.fillRect(stairX - 7, deckY2, 14, rampBotY - deckY2);
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 1.2;
                ctx.strokeRect(stairX - 7, deckY2, 14, rampBotY - deckY2);

                const plx = toMapX(playerModel.group.position.x);
                const ply = toMapY(playerModel.group.position.z);

                ctx.save();
                ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 4]);
                ctx.beginPath();
                ctx.moveTo(plx, ply);
                ctx.lineTo(stairX, stairY);
                ctx.stroke();
                ctx.restore();

                // Distinctive Staircase Emblem (glowing circle + 3 ascending stair steps + '階段' badge)
                ctx.fillStyle = 'rgba(34, 211, 238, 0.34)';
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(stairX, stairY, 11.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // 3 crisp stair steps icon
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(stairX - 6, stairY + 2, 12, 3);
                ctx.fillRect(stairX - 4, stairY - 2, 8, 3);
                ctx.fillRect(stairX - 2, stairY - 6, 4, 3);

                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(stairX - 22, stairY + 12, 44, 13);
                ctx.fillStyle = '#fde047';
                ctx.fillText('階段(次層)', stairX, stairY + 22);

                // Labyrinth Party Allies, Online Peers & Monsters
                if (stateRef.current.showPartyAllies !== false) {
                  ctx.fillStyle = '#38bdf8';
                  ctx.strokeStyle = '#0f172a';
                  ctx.lineWidth = 1.2;
                  for (let i = 0; i < partyAllyMeshes.length; i++) {
                    const ally = partyAllyMeshes[i];
                    ctx.beginPath();
                    ctx.arc(toMapX(ally.group.position.x), toMapY(ally.group.position.z), 3.4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                  }
                }
                const curLabFForMap = stateRef.current.labyrinthFloor || 1;
                stateRef.current.remotePeers.forEach((peer) => {
                  if (peer.zone === 'labyrinth' && (peer.labyrinthFloor || 1) === curLabFForMap) {
                    const rpx = toMapX(peer.x);
                    const rpy = toMapY(peer.z);
                    ctx.fillStyle = '#f59e0b';
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(rpx, rpy, 4.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.font = 'bold 9px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#fef08a';
                    ctx.fillText(peer.name.slice(0, 4), rpx, rpy - 6);
                  }
                });

                // Treasure Chest & Lost Villager on Labyrinth Minimap
                if (!activeChestDone) {
                  const chestMapX = toMapX(activeMapCenter.x + activeMapLayout.chestPos.x);
                  const chestMapY = toMapY(activeMapCenter.z + activeMapLayout.chestPos.z);
                  ctx.fillStyle = '#facc15';
                  ctx.strokeStyle = '#7c2d12';
                  ctx.lineWidth = 1.6;
                  ctx.fillRect(chestMapX - 4.5, chestMapY - 4, 9, 8);
                  ctx.strokeRect(chestMapX - 4.5, chestMapY - 4, 9, 8);
                  ctx.font = 'bold 9px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#fef08a';
                  ctx.fillText('宝', chestMapX, chestMapY - 6);
                }
                const vilMapX = toMapX(activeMapCenter.x + activeMapLayout.villagerPos.x);
                const vilMapY = toMapY(activeMapCenter.z + activeMapLayout.villagerPos.z);
                ctx.fillStyle = '#34d399';
                ctx.strokeStyle = '#064e3b';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(vilMapX, vilMapY, 4.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.font = 'bold 9px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#a7f3d0';
                ctx.fillText('村人', vilMapX, vilMapY - 6);

                for (let i = 0; i < monsters.length; i++) {
                  const m = monsters[i];
                  const belongsToThisLab = inSecondLabyrinth
                    ? Boolean(m.secondLabyrinthFloor)
                    : Boolean(m.labyrinthFloor);
                  if (m.koTimer > 0 || !belongsToThisLab) continue;
                  const mx = toMapX(m.group.position.x);
                  const my = toMapY(m.group.position.z);
                  if (m.isBoss || m.isMiniBoss) {
                    ctx.fillStyle = m.isBoss ? '#fbbf24' : '#fb923c';
                    ctx.strokeStyle = m.isBoss ? '#ef4444' : '#9a3412';
                    ctx.lineWidth = 2;
                    const sz = m.isBoss ? 6.5 : 5.0;
                    ctx.beginPath();
                    ctx.moveTo(mx, my - sz);
                    ctx.lineTo(mx + sz, my);
                    ctx.lineTo(mx, my + sz);
                    ctx.lineTo(mx - sz, my);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                  } else {
                    ctx.fillStyle = m.aiState === 'fleeing' ? '#38bdf8' : '#f87171';
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                  }
                }

                // Temporary Party Pin Indicator on Labyrinth Minimap
                const labPin = stateRef.current.activeRadarPin;
                if (labPin && labPin.inLabyrinth && Date.now() < labPin.expiresAt) {
                  const pinX = toMapX(labPin.x);
                  const pinY = toMapY(labPin.z);
                  const pulseR = 6 + Math.abs(Math.sin(elapsed * 5.5)) * 7;
                  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
                  ctx.lineWidth = 1.8;
                  ctx.beginPath();
                  ctx.arc(pinX, pinY, pulseR, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.fillStyle = '#fde047';
                  ctx.strokeStyle = '#0ea5e9';
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  ctx.moveTo(pinX, pinY - 7);
                  ctx.lineTo(pinX + 5.5, pinY);
                  ctx.lineTo(pinX, pinY + 7);
                  ctx.lineTo(pinX - 5.5, pinY);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                  ctx.font = 'bold 9px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#fef08a';
                  ctx.fillText('📍ピン', pinX, pinY - 9);
                }

                drawPlayerBeacon(plx, ply, playerModel.group.rotation.y);
              } else {
                // --- CRISP OVERWORLD RADAR (LOCAL ZOOM FOLLOW OR FULL WORLD) ---
                const rMode = stateRef.current.radarMode || 'auto';
                const useLocalZoom = rMode !== 'world';
                const centerWX = useLocalZoom ? playerModel.group.position.x : 0;
                const centerWZ = useLocalZoom ? playerModel.group.position.z : 0;
                const halfSpan = useLocalZoom ? 92 : 275;

                const toMapX = (wx: number) =>
                  ((wx - centerWX) / halfSpan) * (w / 2 - pad) + w / 2;
                const toMapY = (wz: number) =>
                  ((wz - centerWZ) / halfSpan) * (h / 2 - pad) + h / 2;
                const inBounds = (mx: number, my: number) =>
                  mx >= -16 && mx <= w + 16 && my >= -16 && my <= h + 16;

                // Terrain backdrop & grid
                ctx.fillStyle = '#13221d';
                ctx.fillRect(0, 0, w, h);

                ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                ctx.lineWidth = 1;
                const gridStep = useLocalZoom ? 30 : 100;
                const startGX = Math.floor((centerWX - halfSpan) / gridStep) * gridStep;
                for (let gx = startGX; gx <= centerWX + halfSpan; gx += gridStep) {
                  const sx = toMapX(gx);
                  ctx.beginPath();
                  ctx.moveTo(sx, 0);
                  ctx.lineTo(sx, h);
                  ctx.stroke();
                }
                const startGZ = Math.floor((centerWZ - halfSpan) / gridStep) * gridStep;
                for (let gz = startGZ; gz <= centerWZ + halfSpan; gz += gridStep) {
                  const sy = toMapY(gz);
                  ctx.beginPath();
                  ctx.moveTo(0, sy);
                  ctx.lineTo(w, sy);
                  ctx.stroke();
                }

                // Stone Roads (Plaza->Obelisk & Plaza->Village)
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
                ctx.lineWidth = useLocalZoom ? 5 : 2.5;
                ctx.beginPath();
                ctx.moveTo(toMapX(0), toMapY(14));
                ctx.lineTo(toMapX(0), toMapY(-40));
                ctx.moveTo(toMapX(0), toMapY(4));
                ctx.lineTo(toMapX(-44), toMapY(34));
                ctx.stroke();

                // Starlight Pond
                const pondX = toMapX(-9.5);
                const pondY = toMapY(-5.5);
                if (inBounds(pondX, pondY)) {
                  ctx.fillStyle = 'rgba(14, 165, 233, 0.45)';
                  ctx.strokeStyle = '#38bdf8';
                  ctx.lineWidth = 1.5;
                  ctx.beginPath();
                  ctx.arc(pondX, pondY, useLocalZoom ? 7 : 3.5, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                }

                // Sanctuary Village Safe Zone (-44, 34)
                const vilX = toMapX(-44);
                const vilY = toMapY(34);
                const vilR = useLocalZoom ? (28 / halfSpan) * (w / 2 - pad) : 11;
                if (vilX + vilR >= 0 && vilX - vilR <= w && vilY + vilR >= 0 && vilY - vilR <= h) {
                  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
                  ctx.strokeStyle = '#34d399';
                  ctx.lineWidth = 1.8;
                  ctx.beginPath();
                  ctx.arc(vilX, vilY, vilR, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                  ctx.font = 'bold 10px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#a7f3d0';
                  ctx.fillText('村', vilX, vilY + 3);
                }

                // 3 New Biome Zones on Overworld Radar
                WORLD_BIOMES.forEach((b) => {
                  const bx = toMapX(b.center.x);
                  const by = toMapY(b.center.z);
                  const br = useLocalZoom ? (b.radius / halfSpan) * (w / 2 - pad) : (b.radius / 275) * (w / 2 - pad);
                  if (bx + br >= 0 && bx - br <= w && by + br >= 0 && by - br <= h) {
                    ctx.fillStyle =
                      b.id === 'frost_tundra'
                        ? 'rgba(186, 230, 253, 0.14)'
                        : b.id === 'volcanic_caldera'
                        ? 'rgba(249, 115, 22, 0.16)'
                        : 'rgba(244, 114, 182, 0.15)';
                    ctx.strokeStyle = b.accentHex;
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.arc(bx, by, br, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.font = 'bold 9px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillStyle = b.accentHex;
                    ctx.fillText(b.shortLabel, bx, by - 4);
                  }
                });

                // Second Village ('白銀の雪村・フロストヘイヴン') Safe Zone (155, 145)
                const svilX = toMapX(SNOW_VILLAGE_CENTER.x);
                const svilY = toMapY(SNOW_VILLAGE_CENTER.z);
                const svilR = useLocalZoom ? (28 / halfSpan) * (w / 2 - pad) : 10;
                if (svilX + svilR >= 0 && svilX - svilR <= w && svilY + svilR >= 0 && svilY - svilR <= h) {
                  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
                  ctx.strokeStyle = '#7dd3fc';
                  ctx.lineWidth = 1.8;
                  ctx.beginPath();
                  ctx.arc(svilX, svilY, svilR, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                  ctx.font = 'bold 9px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#e0f2fe';
                  ctx.fillText('雪村', svilX, svilY + 3);
                }

                // Central Christmas Tree Landmark (12, 14)
                const xmasX = toMapX(CHRISTMAS_TREE_POS.x);
                const xmasY = toMapY(CHRISTMAS_TREE_POS.z);
                if (inBounds(xmasX, xmasY)) {
                  ctx.fillStyle = '#22c55e';
                  ctx.strokeStyle = '#fde047';
                  ctx.lineWidth = 1.5;
                  ctx.beginPath();
                  ctx.moveTo(xmasX, xmasY - 6);
                  ctx.lineTo(xmasX + 5, xmasY + 4);
                  ctx.lineTo(xmasX - 5, xmasY + 4);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                }

                // Infinite Boss-Rush Arena (0, -135) with Fenced Perimeter Indicator
                const infX = toMapX(0);
                const infY = toMapY(-135);
                const infR = useLocalZoom ? (22.5 / halfSpan) * (w / 2 - pad) : 9;
                if (infX + infR >= 0 && infX - infR <= w && infY + infR >= 0 && infY - infR <= h) {
                  ctx.fillStyle = 'rgba(168, 85, 247, 0.24)';
                  ctx.strokeStyle = '#f43f5e';
                  ctx.lineWidth = 2.2;
                  ctx.save();
                  ctx.setLineDash([4, 2]);
                  ctx.beginPath();
                  ctx.arc(infX, infY, infR, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                  ctx.restore();
                  ctx.font = 'bold 9px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#fecdd3';
                  ctx.fillText('無限(柵)', infX, infY + 3);
                }

                // Star-Eclipse Raid Altar (92, -72)
                const raidX = toMapX(RAID_BOSS_CONFIG.arenaCenter.x);
                const raidY = toMapY(RAID_BOSS_CONFIG.arenaCenter.z);
                const raidR = useLocalZoom ? (16 / halfSpan) * (w / 2 - pad) : 7;
                if (raidX + raidR >= 0 && raidX - raidR <= w && raidY + raidR >= 0 && raidY - raidR <= h) {
                  ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
                  ctx.strokeStyle = '#e879f9';
                  ctx.lineWidth = 1.8;
                  ctx.beginPath();
                  ctx.arc(raidX, raidY, raidR, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                  ctx.font = 'bold 9px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillStyle = '#f5d0fe';
                  ctx.fillText('レイド', raidX, raidY + 3);
                }

                // Sanctuary Obelisk (0, -24) & Abyssal Gate (55, -55)
                const obX = toMapX(0);
                const obY = toMapY(-24);
                if (inBounds(obX, obY)) {
                  ctx.fillStyle = '#38bdf8';
                  ctx.fillRect(obX - 3.5, obY - 3.5, 7, 7);
                }
                const gtX = toMapX(55);
                const gtY = toMapY(-55);
                if (inBounds(gtX, gtY)) {
                  ctx.fillStyle = '#c084fc';
                  ctx.strokeStyle = '#fde047';
                  ctx.lineWidth = 1.5;
                  ctx.beginPath();
                  ctx.moveTo(gtX, gtY - 5);
                  ctx.lineTo(gtX + 5, gtY);
                  ctx.lineTo(gtX, gtY + 5);
                  ctx.lineTo(gtX - 5, gtY);
                  ctx.closePath();
                  ctx.fill();
                  ctx.stroke();
                }

                // Gathering Nodes
                ctx.fillStyle = '#bef264';
                for (let i = 0; i < nodes.length; i++) {
                  const n = nodes[i];
                  if (n.respawnTimer > 0) continue;
                  const nx = toMapX(n.x);
                  const ny = toMapY(n.z);
                  if (!inBounds(nx, ny)) continue;
                  ctx.fillRect(nx - 1.5, ny - 1.5, 3, 3);
                }

                // NPCs
                ctx.fillStyle = '#34d399';
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1;
                for (let i = 0; i < npcEntities.length; i++) {
                  const ne = npcEntities[i];
                  const nx = toMapX(ne.group.position.x);
                  const ny = toMapY(ne.group.position.z);
                  if (!inBounds(nx, ny)) continue;
                  ctx.beginPath();
                  ctx.arc(nx, ny, 3, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                }

                // Party Allies & Online Peers
                if (stateRef.current.showPartyAllies !== false) {
                  ctx.fillStyle = '#38bdf8';
                  ctx.strokeStyle = '#0f172a';
                  ctx.lineWidth = 1;
                  for (let i = 0; i < partyAllyMeshes.length; i++) {
                    const ally = partyAllyMeshes[i];
                    const ax = toMapX(ally.group.position.x);
                    const ay = toMapY(ally.group.position.z);
                    if (!inBounds(ax, ay)) continue;
                    ctx.beginPath();
                    ctx.arc(ax, ay, 3.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                  }
                }
                stateRef.current.remotePeers.forEach((peer) => {
                  if ((peer.zone || 'overworld') === 'overworld') {
                    const rpx = toMapX(peer.x);
                    const rpy = toMapY(peer.z);
                    if (!inBounds(rpx, rpy)) return;
                    ctx.fillStyle = '#f59e0b';
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(rpx, rpy, 4.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.font = 'bold 9px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#fef08a';
                    ctx.fillText(peer.name.slice(0, 4), rpx, rpy - 6);
                  }
                });

                // Monsters & Bosses (skip labyrinth-only mobs)
                for (let i = 0; i < monsters.length; i++) {
                  const m = monsters[i];
                  if (m.koTimer > 0 || m.labyrinthFloor || m.secondLabyrinthFloor) continue;
                  const mx = toMapX(m.group.position.x);
                  const my = toMapY(m.group.position.z);
                  if (!inBounds(mx, my)) continue;
                  if (m.archetype === 'raid_boss') {
                    ctx.fillStyle = '#e879f9';
                    ctx.strokeStyle = '#fde047';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(mx, my - 6.5);
                    ctx.lineTo(mx + 6.5, my);
                    ctx.lineTo(mx, my + 6.5);
                    ctx.lineTo(mx - 6.5, my);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                  } else if (m.isBoss) {
                    ctx.fillStyle = '#fbbf24';
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 1.8;
                    ctx.fillRect(mx - 4.5, my - 4.5, 9, 9);
                    ctx.strokeRect(mx - 4.5, my - 4.5, 9, 9);
                  } else {
                    ctx.fillStyle = '#ef4444';
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                  }
                }

                // Temporary Party Pin Indicator on Overworld Minimap
                const owPin = stateRef.current.activeRadarPin;
                if (owPin && !owPin.inLabyrinth && Date.now() < owPin.expiresAt) {
                  const pinX = toMapX(owPin.x);
                  const pinY = toMapY(owPin.z);
                  if (inBounds(pinX, pinY)) {
                    const pulseR = 6 + Math.abs(Math.sin(elapsed * 5.5)) * 7;
                    ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.arc(pinX, pinY, pulseR, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.fillStyle = '#fde047';
                    ctx.strokeStyle = '#0ea5e9';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(pinX, pinY - 7);
                    ctx.lineTo(pinX + 5.5, pinY);
                    ctx.lineTo(pinX, pinY + 7);
                    ctx.lineTo(pinX - 5.5, pinY);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    ctx.font = 'bold 9px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillStyle = '#fef08a';
                    ctx.fillText('📍ピン', pinX, pinY - 9);
                  }
                }

                // Compass N marker
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
                ctx.fillRect(w / 2 - 8, 2, 16, 12);
                ctx.fillStyle = '#38bdf8';
                ctx.fillText('N', w / 2, 11);

                drawPlayerBeacon(
                  toMapX(playerModel.group.position.x),
                  toMapY(playerModel.group.position.z),
                  playerModel.group.rotation.y
                );
              }
            }
          }
        }
      }

      // Update Skill Ring Waves & 3D Slash Arcs
      for (let i = ringWaves.length - 1; i >= 0; i--) {
        const rw = ringWaves[i];
        rw.progress += dt * 2.6;
        rw.mesh.scale.setScalar((0.2 + rw.progress * 0.9) * rw.maxRadius);
        const mat = rw.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.78 * (1 - rw.progress));
        if (rw.progress >= 1) {
          scene.remove(rw.mesh);
          mat.dispose();
          ringWaves.splice(i, 1);
        }
      }
      for (let i = slashArcs.length - 1; i >= 0; i--) {
        const sa = slashArcs[i];
        sa.life -= dt;
        const p = 1 - sa.life / sa.maxLife;
        sa.mesh.rotation.z += dt * 11.5;
        sa.mesh.scale.addScalar(dt * 3.4);
        const smat = sa.mesh.material as THREE.MeshBasicMaterial;
        smat.opacity = Math.max(0, 0.88 * (1 - p));
        if (sa.life <= 0) {
          scene.remove(sa.mesh);
          smat.dispose();
          slashArcs.splice(i, 1);
        }
      }

      // Update Pooled Particles (skip entirely when zero particles are active!)
      if (activeParticleCount > 0) {
        let nextActiveCount = 0;
        for (let i = 0; i < particleCapacity; i++) {
          const p = particles[i];
          if (!p.active) {
            _dummyObj.position.set(0, -20, 0);
            _dummyObj.scale.setScalar(0.001);
            _dummyObj.updateMatrix();
            particleMesh.setMatrixAt(i, _dummyObj.matrix);
            continue;
          }
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            _dummyObj.position.set(0, -20, 0);
            _dummyObj.scale.setScalar(0.001);
            _dummyObj.updateMatrix();
            particleMesh.setMatrixAt(i, _dummyObj.matrix);
            continue;
          }
          nextActiveCount++;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          p.vy -= 14 * dt;
          const s = (p.life / p.maxLife) * 1.1;
          const pFloor = inUndergroundLabyrinth
            ? getLabyrinthFloorElevation(p.x, p.z)
            : getOverworldTerrainHeight(p.x, p.z);
          _dummyObj.position.set(p.x, Math.max(pFloor + 0.1, p.y), p.z);
          _dummyObj.scale.setScalar(s);
          _dummyObj.rotation.set(elapsed * 4, elapsed * 3, 0);
          _dummyObj.updateMatrix();
          particleMesh.setMatrixAt(i, _dummyObj.matrix);
        }
        activeParticleCount = nextActiveCount;
        particleMesh.instanceMatrix.needsUpdate = true;
        if (activeParticleCount === 0) {
          particleMesh.visible = false;
        }
      }

      // Update 3D Party Pin Beacon when active in current realm
      const curPin = stateRef.current.activeRadarPin;
      if (
        curPin &&
        Date.now() < curPin.expiresAt &&
        curPin.inLabyrinth === inUndergroundLabyrinth
      ) {
        const pinY = inUndergroundLabyrinth
          ? getLabyrinthFloorElevation(curPin.x, curPin.z, activeLabyrinthLayout)
          : getOverworldTerrainHeight(curPin.x, curPin.z);
        pinBeaconGroup.visible = true;
        pinBeaconGroup.position.set(curPin.x, pinY, curPin.z);
        pinDiamondMesh.rotation.y += dt * 3.0;
        pinDiamondMesh.position.y = 5.2 + Math.sin(elapsed * 4.0) * 0.45;
        pinRingMesh.scale.setScalar(0.9 + Math.abs(Math.sin(elapsed * 3.6)) * 0.45);
      } else if (pinBeaconGroup.visible) {
        pinBeaconGroup.visible = false;
      }

      // Current Ground Height beneath player
      const curFloorY = inSecondLabyrinth
        ? getSecondLabyrinthFloorElevation(
            playerModel.group.position.x,
            playerModel.group.position.z,
            activeSecondLabLayout
          )
        : inUndergroundLabyrinth
        ? getLabyrinthFloorElevation(
            playerModel.group.position.x,
            playerModel.group.position.z,
            activeLabyrinthLayout
          )
        : getOverworldTerrainHeight(playerModel.group.position.x, playerModel.group.position.z);

      // Update Pooled 3D Weather Particles (Rain / Storm / Blizzard + Christmas & Snow Biome Snowfall)
      const curBiomeForSnow = !inAnyLabyrinth ? getBiomeAtPosition(pxPos, pzPos).id : 'labyrinth_1';
      const shouldFallSnow =
        !inAnyLabyrinth &&
        curWeather === 'sunny' &&
        (Boolean(stateRef.current.christmasSnowEnabled) ||
          curBiomeForSnow === 'frost_tundra' ||
          curBiomeForSnow === 'snow_village');
      const effectiveParticleWeather: WeatherType = shouldFallSnow ? 'blizzard' : curWeather;
      if (inAnyLabyrinth || (curWeather === 'sunny' && !shouldFallSnow)) {
        if (weatherParticleMesh.visible) {
          weatherParticleMesh.visible = false;
        }
      } else {
        weatherParticleMesh.visible = true;
        if (lastWeatherParticleStyle !== effectiveParticleWeather) {
          lastWeatherParticleStyle = effectiveParticleWeather;
          if (effectiveParticleWeather === 'rain') {
            weatherParticleMat.color.setHex(0x93c5fd);
            weatherParticleMat.opacity = 0.62;
          } else if (effectiveParticleWeather === 'storm') {
            weatherParticleMat.color.setHex(0xbae6fd);
            weatherParticleMat.opacity = 0.78;
          } else {
            weatherParticleMat.color.setHex(0xf0f9ff);
            weatherParticleMat.opacity = 0.86;
          }
        }
        const activeWeatherCount = Math.min(
          weatherParticleCapacity,
          activePerfProfile.weatherParticleCount
        );
        weatherParticleMesh.count = activeWeatherCount;
        weatherFrameCounter = (weatherFrameCounter + 1) % activePerfProfile.weatherUpdateStride;
        if (weatherFrameCounter === 0) {
          const wDt = dt * activePerfProfile.weatherUpdateStride;
          const pCenterX = playerModel.group.position.x;
          const pCenterZ = playerModel.group.position.z;
          const baseY = curFloorY - 0.5;
          const heightSpan = 22.0;

          for (let wi = 0; wi < activeWeatherCount; wi++) {
            const wp = weatherParticles[wi];
            if (effectiveParticleWeather === 'rain') {
              wp.offsetX -= 2.8 * wDt;
              wp.offsetY -= (26.0 + wp.speedJitter * 8.0) * wDt;
              _dummyObj.scale.set(0.038, 1.35, 0.038);
              _dummyObj.rotation.set(0, 0, -0.13);
            } else if (effectiveParticleWeather === 'storm') {
              wp.offsetX -= 12.5 * wDt;
              wp.offsetZ += 4.5 * wDt;
              wp.offsetY -= (34.0 + wp.speedJitter * 10.0) * wDt;
              _dummyObj.scale.set(0.048, 1.85, 0.048);
              _dummyObj.rotation.set(0.12, 0, -0.38);
            } else {
              const gentleFactor = shouldFallSnow ? 0.35 : 1.0;
              wp.offsetX += (-9.5 * gentleFactor + Math.sin(elapsed * 2.2 + wp.phase) * 2.6) * wDt;
              wp.offsetZ += (3.2 * gentleFactor + Math.cos(elapsed * 1.9 + wp.phase) * 1.8) * wDt;
              wp.offsetY -= ((shouldFallSnow ? 2.6 : 4.5) + wp.speedJitter * 2.0) * wDt;
              _dummyObj.scale.set(0.18, 0.18, 0.18);
              _dummyObj.rotation.set(elapsed * 2.4 + wp.phase, elapsed * 1.8, wp.phase);
            }

            if (wp.offsetY < 0) wp.offsetY = ((wp.offsetY % heightSpan) + heightSpan) % heightSpan;
            if (wp.offsetX < -26) wp.offsetX += 52;
            else if (wp.offsetX > 26) wp.offsetX -= 52;
            if (wp.offsetZ < -26) wp.offsetZ += 52;
            else if (wp.offsetZ > 26) wp.offsetZ -= 52;

            _dummyObj.position.set(pCenterX + wp.offsetX, baseY + wp.offsetY, pCenterZ + wp.offsetZ);
            _dummyObj.updateMatrix();
            weatherParticleMesh.setMatrixAt(wi, _dummyObj.matrix);
          }
          weatherParticleMesh.instanceMatrix.needsUpdate = true;
        }
      }

      playerFootingRing.visible = false;

      // Auto-View Alignment (Lock-On Target Assist OR gentle behind-player yaw follow when enabled)
      const autoViewOn = stateRef.current.autoCameraFollow !== false;
      if (activePointerId === null && currentState === 'playing') {
        const lockedTarget = lockedMonsterId
          ? monsters.find((m) => m.id === lockedMonsterId && m.koTimer === 0 && m.group.visible)
          : null;
        if (lockedTarget) {
          const toTargetYaw = Math.atan2(
            playerModel.group.position.x - lockedTarget.group.position.x,
            playerModel.group.position.z - lockedTarget.group.position.z
          );
          targetCameraYaw = lerpAngle(targetCameraYaw, toTargetYaw, 1 - Math.exp(-5.0 * dt));
        } else if (autoViewOn) {
          if (playerMoveInputX !== 0 || playerMoveInputZ !== 0) {
            const behindPlayerYaw = playerModel.group.rotation.y + Math.PI;
            targetCameraYaw = lerpAngle(targetCameraYaw, behindPlayerYaw, 1 - Math.exp(-2.4 * dt));
          }
          if (lastBossHudKey !== 'inactive' && lastBossHudKey !== '') {
            targetCameraPitch = THREE.MathUtils.lerp(targetCameraPitch, 0.5, 1 - Math.exp(-1.5 * dt));
          }
        }
      }

      // Smooth Lerp Follow Camera (Full 3D Free-Orbit Third-Person) + Configurable Response Speed
      const camSpeedMode = stateRef.current.cameraResponseSpeed || 'balanced';
      const followRate =
        camSpeedMode === 'smooth' ? 5.8 : camSpeedMode === 'snappy' ? 18.0 : 10.5;
      const lookAtRate =
        camSpeedMode === 'smooth' ? 7.2 : camSpeedMode === 'snappy' ? 22.0 : 13.0;
      const orbitRate =
        camSpeedMode === 'smooth' ? 10.0 : camSpeedMode === 'snappy' ? 18.0 : 14.0;
      const shakeMult = camSpeedMode === 'smooth' ? 0.55 : 1.0;

      cameraYaw = THREE.MathUtils.damp(cameraYaw, targetCameraYaw, orbitRate, dt);
      cameraPitch = THREE.MathUtils.damp(cameraPitch, targetCameraPitch, orbitRate, dt);
      cameraZoom = THREE.MathUtils.damp(cameraZoom, targetCameraZoom, 12, dt);

      const camDist = 15.5 * cameraZoom;
      const horizDist = Math.cos(cameraPitch) * camDist;
      const vertOffset = Math.sin(cameraPitch) * camDist + 1.35;
      const desiredX = playerModel.group.position.x + Math.sin(cameraYaw) * horizDist;
      const desiredZ = playerModel.group.position.z + Math.cos(cameraYaw) * horizDist;
      const camFloorY = inSecondLabyrinth
        ? getSecondLabyrinthFloorElevation(desiredX, desiredZ, activeSecondLabLayout)
        : inUndergroundLabyrinth
        ? getLabyrinthFloorElevation(desiredX, desiredZ, activeLabyrinthLayout)
        : getOverworldTerrainHeight(desiredX, desiredZ);
      const desiredY = Math.max(camFloorY + 1.3, playerModel.group.position.y + vertOffset);
      _camDesired.set(desiredX, desiredY, desiredZ);
      _camTarget.set(
        playerModel.group.position.x - Math.sin(cameraYaw) * 1.4,
        playerModel.group.position.y + 1.65,
        playerModel.group.position.z - Math.cos(cameraYaw) * 1.4
      );

      if (!camLookAtInitialized) {
        camera.position.copy(_camDesired);
        _camLookAt.copy(_camTarget);
        camLookAtInitialized = true;
      } else {
        const posLerpAlpha = 1 - Math.exp(-followRate * dt);
        const lookLerpAlpha = 1 - Math.exp(-lookAtRate * dt);
        camera.position.lerp(_camDesired, posLerpAlpha);
        _camLookAt.lerp(_camTarget, lookLerpAlpha);
      }

      if (cameraTrauma > 0) {
        const shake = cameraTrauma * cameraTrauma * 0.45 * shakeMult;
        camera.position.x += (Math.random() - 0.5) * shake;
        camera.position.y += (Math.random() - 0.5) * shake;
        cameraTrauma = Math.max(0, cameraTrauma - dt * 1.8);
      }

      camera.lookAt(_camLookAt);

      // Update Top Horizontal Compass Bar via Direct DOM Ref (0 React re-renders)
      const headingDeg = ((((-cameraYaw * 180) / Math.PI) % 360) + 360) % 360;
      if (stateRef.current.compassTrackRef?.current) {
        const offsetPx = -(headingDeg * 2);
        stateRef.current.compassTrackRef.current.style.transform = `translate3d(${offsetPx.toFixed(1)}px, 0, 0)`;
      }
      if (stateRef.current.compassHeadingRef?.current) {
        const compassDirs = [
          'N (北)',
          'NE (北東)',
          'E (東)',
          'SE (南東)',
          'S (南)',
          'SW (南西)',
          'W (西)',
          'NW (北西)',
        ];
        const dirIdx = Math.round(headingDeg / 45) % 8;
        stateRef.current.compassHeadingRef.current.textContent = `${compassDirs[dirIdx]} ${Math.round(headingDeg)}°`;
      }

      // Throttled shadow map updates when shadows are enabled without autoUpdate
      if (renderer.shadowMap.enabled && !renderer.shadowMap.autoUpdate) {
        shadowFrameCounter = (shadowFrameCounter + 1) % activePerfProfile.shadowUpdateStride;
        if (shadowFrameCounter === 0) {
          renderer.shadowMap.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);



      scheduleNextFrame();
    }

    scheduleNextFrame();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animFrameId);
      clearTimeout(softwareTimerId);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('pointermove', onCanvasPointerMove);
      renderer.domElement.removeEventListener('pointerup', onCanvasPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onCanvasPointerUp);
      renderer.domElement.removeEventListener('contextmenu', onCanvasContextMenu);
      renderer.domElement.removeEventListener('wheel', onCanvasWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      window.removeEventListener('resize', onResize);
      if (highEnvTexture) highEnvTexture.dispose();
      skyDome.domeGeo.dispose();
      skyDome.domeMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      boulderGeo.dispose();
      boulderMat.dispose();
      floraGeo.dispose();
      floraMat.dispose();
      pinBeamGeo.dispose();
      pinBeamMat.dispose();
      pinDiamondGeo.dispose();
      pinDiamondMat.dispose();
      pinRingGeo.dispose();
      pinRingMat.dispose();
      labyrinthModel.floorTex.dispose();
      labyrinthModel.wallTex.dispose();
      secondLabyrinthModel.floorTex.dispose();
      secondLabyrinthModel.wallTex.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      groundTex.dispose();
      playerFootingGeo.dispose();
      playerFootingMat.dispose();
      weatherParticleGeo.dispose();
      weatherParticleMat.dispose();
      particleMesh.geometry.dispose();
      (particleMesh.material as THREE.Material).dispose();
      sharedRingWaveGeo.dispose();
      slashArcGeo.dispose();
      renderer.dispose();
    };
  }, [worldApiRef]);

  return (
    <div className="fixed inset-0 w-full h-full z-0">
      <div
        ref={mountRef}
        data-testid="world-canvas-container"
        className="w-full h-full"
      />
    </div>
  );
};
