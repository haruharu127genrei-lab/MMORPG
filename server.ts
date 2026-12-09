import 'dotenv/config';
import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  getOrCreateUser,
  getUserSaveSlots,
  upsertPlayerSaveSlot,
  deleteSingleSaveSlot,
  wipeAllUserDatabaseRecords,
  getAllOpenTrades,
  createTradeListing,
  completeTradeListing,
  getUserOwnedShops,
  upsertPlayerShop,
} from './src/db/repository.ts';
import {
  CompactPeerBatchPacket,
  CompactPeerMetaPatch,
  CompactPeerMoveTuple,
  WS_OPTIMIZATION_CONSTANTS,
  decodeZoneCode,
  encodeZoneCode,
  quantizeCoord,
  quantizeRotation,
  shouldSendActionToRecipient,
  shouldSendPeerMovementToRecipient,
} from './src/game/wsProtocol.ts';
import {
  BILLING_CATALOG,
  BillingOrderRecord,
  CASINO_BREAK_EVEN_TARGET_RATIO,
  CASINO_KAROPAY_COINS_PER_DOLLAR,
  CASINO_KAROPAY_MAX_COINS,
  CASINO_KAROPAY_MIN_COINS,
  CasinoCashoutRequest,
  KaroPayCheckoutSessionPayload,
  OperatorNotice,
  computeBreakEvenCashoutQuote,
  getBillingProductById,
  isSafeKaroPayCheckoutUrl,
  resolveSafeKaroPayBaseUrl,
  validateCasinoCashoutInput,
  validateOperatorNoticeInput,
  verifyKaroPaySessionAgainstOrder,
} from './src/game/billing.ts';
import {
  COMPENSATION_ID_PATTERN,
  ServerCompensationRecord,
  doesCompensationMatchPlayer,
  formatPresentRewardSummary,
  validateCompensationPayload,
} from './src/game/loginBonusAndPresents.ts';
import {
  ServerGoogleProfileRecord,
  validatePlayerName,
} from './src/game/playerProfile.ts';
import {
  ANTICHEAT_REPORT_ID_PATTERN,
  AntiCheatReportStatus,
  AntiCheatSignalCode,
  OPERATOR_SHARED_ANTICHEAT_POLICY,
  RapidInputGuard,
  ServerAntiCheatReport,
  validateAntiCheatReportPayload,
} from './src/game/antiCheatGuard.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PeerState {
  id: string;
  roomId: string;
  name: string;
  level: number;
  title: string;
  job: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  zone: 'overworld' | 'labyrinth' | 'infinite';
  labyrinthFloor: number;
  infiniteFloor: number;
  hp: number;
  maxHp: number;
  updatedAt: number;
}

interface RoomBossState {
  bossName: string;
  hp: number;
  maxHp: number;
  isRaidBoss: boolean;
  updatedAt: number;
}

function sanitizeRoomId(raw: unknown): string {
  const cleaned = String(raw || 'world-1')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 24);
  return cleaned || 'world-1';
}

function sanitizeZone(raw: unknown): 'overworld' | 'labyrinth' | 'infinite' {
  if (raw === 'labyrinth' || raw === 'infinite') return raw;
  return 'overworld';
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  // --- Security Hardening Middleware (iframe-safe headers + sliding-window rate limiter) ---
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  });

  const securityMetrics = {
    rateLimitHits: 0,
    failedAdminAuthAttempts: 0,
    lastBlockedAt: null as string | null,
  };
  const rateBuckets = new Map<string, number[]>();

  const getClientIp = (req: express.Request): string => {
    const fwd = String(req.headers['x-forwarded-for'] || '')
      .split(',')[0]
      .trim();
    return fwd || req.socket.remoteAddress || 'unknown';
  };

  const createRateLimiter = (
    bucketName: string,
    maxRequests: number,
    windowMs: number
  ): express.RequestHandler => {
    return (req, res, next) => {
      const now = Date.now();
      const key = `${bucketName}:${getClientIp(req)}`;
      const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
      if (recent.length >= maxRequests) {
        securityMetrics.rateLimitHits += 1;
        securityMetrics.lastBlockedAt = new Date(now).toISOString();
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000));
        res.setHeader('Retry-After', String(retryAfterSec));
        return res.status(429).json({
          ok: false,
          errorCode: 'RATE_LIMITED',
          error: `リクエスト回数が上限に達しました。${retryAfterSec}秒後に再試行してください。`,
        });
      }
      recent.push(now);
      rateBuckets.set(key, recent);
      if (rateBuckets.size > 2000) {
        for (const [k, list] of rateBuckets.entries()) {
          if (list.length === 0 || now - list[list.length - 1] > windowMs) {
            rateBuckets.delete(k);
          }
        }
      }
      next();
    };
  };

  const billingCreateLimiter = createRateLimiter('billing_create', 20, 10 * 60 * 1000);
  const billingVerifyLimiter = createRateLimiter('billing_verify', 45, 5 * 60 * 1000);
  const casinoCashoutLimiter = createRateLimiter('casino_cashout', 6, 60 * 60 * 1000);
  const adminAuthLimiter = createRateLimiter('admin_auth', 12, 15 * 60 * 1000);
  const presentsFetchLimiter = createRateLimiter('presents_fetch', 60, 5 * 60 * 1000);
  const profileSyncLimiter = createRateLimiter('profile_sync', 45, 10 * 60 * 1000);
  const telemetryReportLimiter = createRateLimiter('telemetry_input', 30, 10 * 60 * 1000);
  const exchangeReadLimiter = createRateLimiter('exchange_read', 90, 5 * 60 * 1000);
  const exchangeWriteLimiter = createRateLimiter('exchange_write', 40, 5 * 60 * 1000);

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: WS_OPTIMIZATION_CONSTANTS.MAX_WS_PAYLOAD_BYTES,
    perMessageDeflate: {
      threshold: 256,
      zlibDeflateOptions: { level: 3 },
      clientNoContextTakeover: true,
      serverNoContextTakeover: true,
    },
  });

  server.on('upgrade', (request, socket, head) => {
    const pathname = request.url ? request.url.split('?')[0] : '';
    if (pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  const peers = new Map<string, PeerState>();
  const peerSockets = new Map<string, WebSocket>();
  const peerWsGuards = new Map<string, RapidInputGuard>();
  const roomBossStates = new Map<string, RoomBossState>();

  // Dirty delta accumulators flushed at fixed 10 Hz tick to collapse N frames into 1 compact batch
  const dirtyPeerMoves = new Map<string, Set<string>>();
  const dirtyPeerMeta = new Map<string, Map<string, CompactPeerMetaPatch>>();
  const pendingBossSyncs = new Map<
    string,
    {
      peerId: string;
      attackerName: string;
      bossName: string;
      damage: number;
      hp: number;
      maxHp: number;
      isRaidBoss: boolean;
    }
  >();

  const serializePeerForWire = (p: PeerState) => ({
    id: p.id,
    name: p.name,
    level: p.level,
    title: p.title,
    job: p.job,
    x: quantizeCoord(p.x),
    y: quantizeCoord(p.y),
    z: quantizeCoord(p.z),
    rotation: quantizeRotation(p.rotation),
    zone: p.zone,
    labyrinthFloor: p.labyrinthFloor,
    infiniteFloor: p.infiniteFloor,
    hp: p.hp,
    maxHp: p.maxHp,
  });

  const getPeersInRoom = (roomId: string, excludePeerId?: string) => {
    const list: ReturnType<typeof serializePeerForWire>[] = [];
    peers.forEach((p) => {
      if (p.roomId === roomId && p.id !== excludePeerId) {
        list.push(serializePeerForWire(p));
      }
    });
    return list;
  };

  const countPeersInRoom = (roomId: string): number => {
    let count = 0;
    peers.forEach((p) => {
      if (p.roomId === roomId) count += 1;
    });
    return count;
  };

  const broadcastToRoom = (roomId: string, payload: unknown, excludePeerId?: string) => {
    const recipients: WebSocket[] = [];
    peers.forEach((p) => {
      if (p.roomId !== roomId || p.id === excludePeerId) return;
      const client = peerSockets.get(p.id);
      if (client && client.readyState === WebSocket.OPEN) {
        recipients.push(client);
      }
    });
    if (recipients.length === 0) return;
    const encoded = JSON.stringify(payload);
    for (let i = 0; i < recipients.length; i++) {
      recipients[i].send(encoded);
    }
  };

  const queuePeerDirtyMove = (roomId: string, peerId: string) => {
    let set = dirtyPeerMoves.get(roomId);
    if (!set) {
      set = new Set<string>();
      dirtyPeerMoves.set(roomId, set);
    }
    set.add(peerId);
  };

  const queuePeerDirtyMeta = (roomId: string, peerId: string, patch: CompactPeerMetaPatch) => {
    let roomMap = dirtyPeerMeta.get(roomId);
    if (!roomMap) {
      roomMap = new Map<string, CompactPeerMetaPatch>();
      dirtyPeerMeta.set(roomId, roomMap);
    }
    const existing = roomMap.get(peerId);
    roomMap.set(peerId, existing ? { ...existing, ...patch } : patch);
  };

  const clearPeerFromDirtyQueues = (roomId: string, peerId: string) => {
    dirtyPeerMoves.get(roomId)?.delete(peerId);
    dirtyPeerMeta.get(roomId)?.delete(peerId);
  };

  // Fixed-rate 10 Hz server tick: flush coalesced movement tuples & metadata patches with interest filtering
  setInterval(() => {
    if (dirtyPeerMoves.size === 0 && dirtyPeerMeta.size === 0) return;
    const activeRooms = new Set<string>([...dirtyPeerMoves.keys(), ...dirtyPeerMeta.keys()]);

    activeRooms.forEach((roomId) => {
      const movedIds = dirtyPeerMoves.get(roomId);
      const metaMap = dirtyPeerMeta.get(roomId);
      dirtyPeerMoves.delete(roomId);
      dirtyPeerMeta.delete(roomId);

      const roomPeerList: PeerState[] = [];
      peers.forEach((p) => {
        if (p.roomId === roomId) roomPeerList.push(p);
      });
      if (roomPeerList.length <= 1) return;

      for (let i = 0; i < roomPeerList.length; i++) {
        const recipient = roomPeerList[i];
        const sock = peerSockets.get(recipient.id);
        if (!sock || sock.readyState !== WebSocket.OPEN) continue;

        const moves: CompactPeerMoveTuple[] = [];
        if (movedIds && movedIds.size > 0) {
          movedIds.forEach((senderId) => {
            if (senderId === recipient.id) return;
            const sender = peers.get(senderId);
            if (!sender || sender.roomId !== roomId) return;
            if (!shouldSendPeerMovementToRecipient(sender, recipient)) return;
            moves.push([
              sender.id,
              quantizeCoord(sender.x),
              quantizeCoord(sender.y),
              quantizeCoord(sender.z),
              quantizeRotation(sender.rotation),
            ]);
          });
        }

        const updates: CompactPeerMetaPatch[] = [];
        if (metaMap && metaMap.size > 0) {
          metaMap.forEach((patch, senderId) => {
            if (senderId === recipient.id) return;
            updates.push(patch);
          });
        }

        if (moves.length === 0 && updates.length === 0) continue;
        const batch: CompactPeerBatchPacket = { t: 'b' };
        if (moves.length > 0) batch.m = moves;
        if (updates.length > 0) batch.u = updates;
        sock.send(JSON.stringify(batch));
      }
    });
  }, WS_OPTIMIZATION_CONSTANTS.SERVER_BROADCAST_TICK_MS);

  // Coalesce bursty raid boss damage broadcasts per room
  setInterval(() => {
    if (pendingBossSyncs.size === 0) return;
    pendingBossSyncs.forEach((pending, roomId) => {
      pendingBossSyncs.delete(roomId);
      broadcastToRoom(
        roomId,
        {
          type: 'boss_sync',
          peerId: pending.peerId,
          attackerName: pending.attackerName,
          bossName: pending.bossName,
          damage: pending.damage,
          hp: pending.hp,
          maxHp: pending.maxHp,
          isRaidBoss: pending.isRaidBoss,
        },
        pending.peerId
      );
    });
  }, WS_OPTIMIZATION_CONSTANTS.SERVER_BOSS_SYNC_COALESCE_MS);

  // Prune stale disconnected peers every 15 seconds
  setInterval(() => {
    const now = Date.now();
    const expired: PeerState[] = [];
    peers.forEach((p) => {
      const sock = peerSockets.get(p.id);
      if (!sock || sock.readyState !== WebSocket.OPEN || now - p.updatedAt > 60000) {
        expired.push(p);
      }
    });
    expired.forEach((p) => {
      clearPeerFromDirtyQueues(p.roomId, p.id);
      peers.delete(p.id);
      peerSockets.delete(p.id);
      broadcastToRoom(p.roomId, {
        type: 'peer:left',
        peerId: p.id,
        name: p.name,
      });
    });
  }, 15000);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', onlinePlayers: peers.size });
  });

  app.get('/api/multiplayer/rooms', (_req, res) => {
    const counts = new Map<string, number>([
      ['world-1', 0],
      ['world-2', 0],
      ['raid-lobby', 0],
    ]);
    peers.forEach((p) => {
      counts.set(p.roomId, (counts.get(p.roomId) || 0) + 1);
    });
    const rooms = Array.from(counts.entries()).map(([roomId, playerCount]) => ({
      roomId,
      playerCount,
    }));
    res.json({ rooms, totalOnline: peers.size });
  });

  // --- Shared Online Rankings (Infinite Boss Rush & Santa Boss Defeat Leaderboard) ---
  interface SharedBossRushEntry {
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
  interface SharedSantaEntry {
    id: string;
    playerName: string;
    playerLevel: number;
    playerJob: string;
    defeatedCount: number;
    maxHpMultiplier: number;
    maxScaledHp: number;
    recordedAt: string;
  }
  interface RankingsStore {
    bossRush: SharedBossRushEntry[];
    weeklyBossRush: Record<string, SharedBossRushEntry[]>;
    santaBoss: SharedSantaEntry[];
  }

  const getServerIsoWeekKey = (date: Date = new Date()): string => {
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
  };

  const rankingsFilePath = path.join(__dirname, 'data', 'online-rankings.json');
  let rankingsStore: RankingsStore = { bossRush: [], weeklyBossRush: {}, santaBoss: [] };

  const sortBossRushEntries = (list: SharedBossRushEntry[]) =>
    list
      .slice()
      .sort((a, b) => {
        if (b.clearedFloor !== a.clearedFloor) return b.clearedFloor - a.clearedFloor;
        if (a.clearTimeMs !== b.clearTimeMs) return a.clearTimeMs - b.clearTimeMs;
        return a.recordedAt.localeCompare(b.recordedAt);
      })
      .slice(0, 50);

  const upsertWeeklyBossRushEntry = (weekKey: string, entry: SharedBossRushEntry) => {
    const currentList = Array.isArray(rankingsStore.weeklyBossRush[weekKey])
      ? rankingsStore.weeklyBossRush[weekKey].slice()
      : [];
    const normalizedName = entry.playerName.trim().toLowerCase();
    const existingIdx = currentList.findIndex(
      (r) => r.playerName.trim().toLowerCase() === normalizedName
    );
    if (existingIdx >= 0) {
      const cur = currentList[existingIdx];
      if (
        entry.clearedFloor > cur.clearedFloor ||
        (entry.clearedFloor === cur.clearedFloor && entry.clearTimeMs < cur.clearTimeMs)
      ) {
        currentList[existingIdx] = entry;
      }
    } else {
      currentList.push(entry);
    }
    rankingsStore.weeklyBossRush[weekKey] = sortBossRushEntries(currentList);
    // Prune older weeks (keep up to 10 most recent weeks)
    const sortedKeys = Object.keys(rankingsStore.weeklyBossRush).sort();
    if (sortedKeys.length > 10) {
      for (const oldKey of sortedKeys.slice(0, sortedKeys.length - 10)) {
        delete rankingsStore.weeklyBossRush[oldKey];
      }
    }
  };

  try {
    if (fs.existsSync(rankingsFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(rankingsFilePath, 'utf-8'));
      if (parsed && Array.isArray(parsed.bossRush)) {
        rankingsStore.bossRush = parsed.bossRush.slice(0, 50);
      }
      if (parsed && parsed.weeklyBossRush && typeof parsed.weeklyBossRush === 'object') {
        for (const [wk, list] of Object.entries(parsed.weeklyBossRush)) {
          if (Array.isArray(list)) {
            rankingsStore.weeklyBossRush[wk] = sortBossRushEntries(list as SharedBossRushEntry[]);
          }
        }
      } else {
        // Backfill weekly records from existing all-time records on first migration
        for (const rec of rankingsStore.bossRush) {
          const d = new Date(rec.recordedAt);
          if (!Number.isNaN(d.getTime())) {
            upsertWeeklyBossRushEntry(getServerIsoWeekKey(d), rec);
          }
        }
      }
      if (parsed && Array.isArray(parsed.santaBoss)) {
        rankingsStore.santaBoss = parsed.santaBoss.slice(0, 50);
      }
    }
  } catch {}

  const persistRankings = () => {
    try {
      const dir = path.dirname(rankingsFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(rankingsFilePath, JSON.stringify(rankingsStore, null, 2), 'utf-8');
    } catch {}
  };

  const sortSantaEntries = (list: SharedSantaEntry[]) =>
    list
      .slice()
      .sort((a, b) => {
        if (b.defeatedCount !== a.defeatedCount) return b.defeatedCount - a.defeatedCount;
        if (b.maxScaledHp !== a.maxScaledHp) return b.maxScaledHp - a.maxScaledHp;
        return a.recordedAt.localeCompare(b.recordedAt);
      })
      .slice(0, 50);

  const buildBossRushRankingPayload = () => {
    const now = new Date();
    const currentWeekKey = getServerIsoWeekKey(now);
    const previousWeekKey = getServerIsoWeekKey(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
    return {
      records: rankingsStore.bossRush,
      weeklyRecords: rankingsStore.weeklyBossRush[currentWeekKey] || [],
      previousWeekRecords: rankingsStore.weeklyBossRush[previousWeekKey] || [],
      currentWeekKey,
      previousWeekKey,
    };
  };

  const ANDROID_PACKAGE_ID = 'app.aetheriaonline.mmorpg';
  const ANDROID_APK_FILENAME = 'aetheria-online.apk';
  const resolveLocalApkPath = (): string | null => {
    const candidates = [
      path.join(__dirname, 'public', 'downloads', ANDROID_APK_FILENAME),
      path.join(__dirname, 'dist', 'downloads', ANDROID_APK_FILENAME),
    ];
    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return candidate;
        }
      } catch {}
    }
    return null;
  };

  app.get('/.well-known/assetlinks.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    const envFingerprints = String(process.env.ANDROID_SHA256_FINGERPRINT || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (envFingerprints.length > 0) {
      return res.json([
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: ANDROID_PACKAGE_ID,
            sha256_cert_fingerprints: envFingerprints,
          },
        },
      ]);
    }
    const staticAssetLinks = path.join(__dirname, 'public', '.well-known', 'assetlinks.json');
    if (fs.existsSync(staticAssetLinks)) {
      return res.sendFile(staticAssetLinks);
    }
    return res.json([]);
  });

  app.get('/api/apk-info', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const version = String(process.env.ANDROID_APK_VERSION || '1.0.0').trim() || '1.0.0';
    const localApkPath = resolveLocalApkPath();
    if (localApkPath) {
      let fileSizeBytes: number | null = null;
      try {
        fileSizeBytes = fs.statSync(localApkPath).size;
      } catch {}
      return res.json({
        available: true,
        source: 'local',
        downloadUrl: `/downloads/${ANDROID_APK_FILENAME}`,
        fileName: ANDROID_APK_FILENAME,
        fileSizeBytes,
        version,
        packageId: ANDROID_PACKAGE_ID,
        displayMode: 'fullscreen',
        orientation: 'landscape',
      });
    }
    const rawExternalUrl = String(process.env.ANDROID_APK_URL || '').trim();
    let validExternalUrl: string | null = null;
    if (rawExternalUrl) {
      try {
        const parsed = new URL(rawExternalUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          validExternalUrl = parsed.toString();
        }
      } catch {}
    }
    if (validExternalUrl) {
      return res.json({
        available: true,
        source: 'external',
        downloadUrl: validExternalUrl,
        fileName: ANDROID_APK_FILENAME,
        fileSizeBytes: null,
        version,
        packageId: ANDROID_PACKAGE_ID,
        displayMode: 'fullscreen',
        orientation: 'landscape',
      });
    }
    return res.json({
      available: false,
      source: 'none',
      downloadUrl: null,
      fileName: ANDROID_APK_FILENAME,
      fileSizeBytes: null,
      version,
      packageId: ANDROID_PACKAGE_ID,
      displayMode: 'fullscreen',
      orientation: 'landscape',
    });
  });

  app.get(`/downloads/${ANDROID_APK_FILENAME}`, (_req, res) => {
    const localApkPath = resolveLocalApkPath();
    if (!localApkPath) {
      return res.status(404).json({
        error: 'APK file is not hosted on this server yet.',
      });
    }
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${ANDROID_APK_FILENAME}"`);
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(localApkPath);
  });

  const IOS_BUNDLE_ID = 'app.aetheriaonline.mmorpg';
  const IOS_IPA_FILENAME = 'aetheria-online.ipa';
  const resolveLocalIpaPath = (): string | null => {
    const candidates = [
      path.join(__dirname, 'public', 'downloads', IOS_IPA_FILENAME),
      path.join(__dirname, 'dist', 'downloads', IOS_IPA_FILENAME),
    ];
    for (const candidate of candidates) {
      try {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return candidate;
        }
      } catch {}
    }
    return null;
  };

  app.get('/api/ipa-info', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const version = String(process.env.IOS_IPA_VERSION || '1.0.0').trim() || '1.0.0';
    const localIpaPath = resolveLocalIpaPath();
    if (localIpaPath) {
      let fileSizeBytes: number | null = null;
      try {
        fileSizeBytes = fs.statSync(localIpaPath).size;
      } catch {}
      return res.json({
        available: true,
        source: 'local',
        downloadUrl: `/downloads/${IOS_IPA_FILENAME}`,
        fileName: IOS_IPA_FILENAME,
        fileSizeBytes,
        version,
        bundleId: IOS_BUNDLE_ID,
        displayMode: 'fullscreen',
        orientation: 'landscape',
      });
    }
    const rawExternalUrl = String(process.env.IOS_IPA_URL || '').trim();
    let validExternalUrl: string | null = null;
    if (rawExternalUrl) {
      try {
        const parsed = new URL(rawExternalUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          validExternalUrl = parsed.toString();
        }
      } catch {}
    }
    if (validExternalUrl) {
      return res.json({
        available: true,
        source: 'external',
        downloadUrl: validExternalUrl,
        fileName: IOS_IPA_FILENAME,
        fileSizeBytes: null,
        version,
        bundleId: IOS_BUNDLE_ID,
        displayMode: 'fullscreen',
        orientation: 'landscape',
      });
    }
    return res.json({
      available: false,
      source: 'none',
      downloadUrl: null,
      fileName: IOS_IPA_FILENAME,
      fileSizeBytes: null,
      version,
      bundleId: IOS_BUNDLE_ID,
      displayMode: 'fullscreen',
      orientation: 'landscape',
    });
  });

  app.get(`/downloads/${IOS_IPA_FILENAME}`, (_req, res) => {
    const localIpaPath = resolveLocalIpaPath();
    if (!localIpaPath) {
      return res.status(404).json({
        error: 'IPA file is not hosted on this server yet.',
      });
    }
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${IOS_IPA_FILENAME}"`);
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(localIpaPath);
  });

  app.get('/api/rankings/boss-rush', (_req, res) => {
    res.json(buildBossRushRankingPayload());
  });

  app.post('/api/rankings/boss-rush', (req, res) => {
    try {
      const body = req.body || {};
      const clearedFloor = Math.max(1, Math.min(9999, Math.floor(Number(body.clearedFloor) || 0)));
      const clearTimeMs = Math.max(500, Math.min(86400000, Math.floor(Number(body.clearTimeMs) || 0)));
      const playerName = String(body.playerName || '冒険者').trim().slice(0, 24) || '冒険者';
      const playerLevel = Math.max(1, Math.min(9999, Math.floor(Number(body.playerLevel) || 1)));
      const playerJob = String(body.playerJob || '冒険者').trim().slice(0, 24) || '冒険者';
      const difficulty = String(body.difficulty || 'normal').trim().slice(0, 20) || 'normal';
      const weaponLabel = String(body.weaponLabel || '武器').trim().slice(0, 48) || '武器';
      const id = String(body.id || `br_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`).slice(0, 64);

      const now = new Date();
      const entry: SharedBossRushEntry = {
        id,
        playerName,
        playerLevel,
        playerJob,
        clearedFloor,
        clearTimeMs,
        difficulty,
        weaponLabel,
        recordedAt: now.toISOString(),
      };

      const existingIdx = rankingsStore.bossRush.findIndex((r) => r.id === id);
      if (existingIdx >= 0) {
        const cur = rankingsStore.bossRush[existingIdx];
        if (
          entry.clearedFloor > cur.clearedFloor ||
          (entry.clearedFloor === cur.clearedFloor && entry.clearTimeMs < cur.clearTimeMs)
        ) {
          rankingsStore.bossRush[existingIdx] = entry;
        }
      } else {
        rankingsStore.bossRush.push(entry);
      }
      rankingsStore.bossRush = sortBossRushEntries(rankingsStore.bossRush);
      upsertWeeklyBossRushEntry(getServerIsoWeekKey(now), entry);
      persistRankings();
      res.json(buildBossRushRankingPayload());
    } catch (error: any) {
      res.status(400).json({ error: error?.message || 'Invalid boss rush ranking payload' });
    }
  });

  app.get('/api/rankings/santa-boss', (_req, res) => {
    res.json({ records: rankingsStore.santaBoss });
  });

  app.post('/api/rankings/santa-boss', (req, res) => {
    try {
      const body = req.body || {};
      const defeatedCount = Math.max(1, Math.min(1000, Math.floor(Number(body.defeatedCount) || 0)));
      const rawMult = Number(body.maxHpMultiplier);
      const maxHpMultiplier = Number(
        Math.max(1, Math.min(Math.pow(1.25, 60), Number.isFinite(rawMult) ? rawMult : 1)).toFixed(2)
      );
      const maxScaledHp = Math.max(1, Math.floor(Number(body.maxScaledHp) || 1000));
      const playerName = String(body.playerName || '冒険者').trim().slice(0, 24) || '冒険者';
      const playerLevel = Math.max(1, Math.min(9999, Math.floor(Number(body.playerLevel) || 1)));
      const playerJob = String(body.playerJob || '冒険者').trim().slice(0, 24) || '冒険者';
      const id = `santa_${playerName.toLowerCase()}`;

      const entry: SharedSantaEntry = {
        id,
        playerName,
        playerLevel,
        playerJob,
        defeatedCount,
        maxHpMultiplier,
        maxScaledHp,
        recordedAt: new Date().toISOString(),
      };

      const existingIdx = rankingsStore.santaBoss.findIndex((r) => r.id === id);
      if (existingIdx >= 0) {
        if (entry.defeatedCount >= rankingsStore.santaBoss[existingIdx].defeatedCount) {
          rankingsStore.santaBoss[existingIdx] = entry;
        }
      } else {
        rankingsStore.santaBoss.push(entry);
      }
      rankingsStore.santaBoss = sortSantaEntries(rankingsStore.santaBoss);
      persistRankings();
      res.json({ records: rankingsStore.santaBoss });
    } catch (error: any) {
      res.status(400).json({ error: error?.message || 'Invalid santa boss ranking payload' });
    }
  });

  // --- KaroPay Server-Verified Billing API (Checkout / Verification / Cancel) ---
  const ORDER_ID_PATTERN = /^aeth_[a-zA-Z0-9_-]{8,32}$/;
  const karopayOrdersFilePath = path.join(__dirname, 'data', 'karopay-orders.json');
  const billingOrders = new Map<string, BillingOrderRecord>();

  try {
    if (fs.existsSync(karopayOrdersFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(karopayOrdersFilePath, 'utf-8'));
      const list = Array.isArray(parsed?.orders) ? parsed.orders : [];
      for (const item of list) {
        if (item && typeof item.orderId === 'string' && ORDER_ID_PATTERN.test(item.orderId)) {
          billingOrders.set(item.orderId, item as BillingOrderRecord);
        }
      }
    }
  } catch (err) {
    console.warn('[KaroPay] Failed to load persisted orders:', err);
  }

  const persistBillingOrders = () => {
    try {
      const dir = path.dirname(karopayOrdersFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const latest = Array.from(billingOrders.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 500);
      if (billingOrders.size > 500) {
        billingOrders.clear();
        for (const rec of latest) {
          billingOrders.set(rec.orderId, rec);
        }
      }
      const tmpPath = `${karopayOrdersFilePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify({ orders: latest }, null, 2), 'utf-8');
      fs.renameSync(tmpPath, karopayOrdersFilePath);
    } catch (err) {
      console.error('[KaroPay] Failed to persist orders:', err);
    }
  };

  const getKaroPayServerConfig = () => {
    const apiKey = String(process.env.KAROPAY_API_KEY || '').trim();
    const receiveCode = String(process.env.KAROPAY_RECEIVE_CODE || '').trim();
    const apiBase = resolveSafeKaroPayBaseUrl(process.env.KAROPAY_API_BASE);
    const authMode: 'api_key' | 'receive_code' | 'none' = apiKey
      ? 'api_key'
      : receiveCode
      ? 'receive_code'
      : 'none';
    return {
      configured: authMode !== 'none',
      authMode,
      apiBase,
      apiKey,
      receiveCode,
    };
  };

  const resolvePublicAppOrigin = (req: express.Request): string => {
    const envUrl = String(process.env.APP_URL || '').trim();
    if (envUrl && !envUrl.includes('MY_APP_URL')) {
      try {
        const parsed = new URL(envUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin;
        }
      } catch {}
    }
    const rawProto = String(req.get('x-forwarded-proto') || req.protocol || 'https')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const proto = rawProto === 'http' ? 'http' : 'https';
    const rawHost = String(req.get('x-forwarded-host') || req.get('host') || 'localhost:3000')
      .split(',')[0]
      .trim();
    if (/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
      return `${proto}://${rawHost}`;
    }
    return 'http://localhost:3000';
  };

  const mapKaroPayErrorMessage = (code: string, fallback: string): string => {
    switch (code) {
      case 'UNAUTHORIZED':
        return 'KaroPay APIキーの認証に失敗しました。サーバー設定を確認してください。';
      case 'CODE_NOT_FOUND':
        return 'KaroPay サイト受取コードが見つかりません。サーバー設定を確認してください。';
      case 'INVALID_AMOUNT':
        return '決済金額が不正です。';
      case 'CHECKOUT_SESSION_NOT_FOUND':
        return 'KaroPayの決済セッションが見つかりませんでした。';
      case 'CHECKOUT_SESSION_NOT_PAYABLE':
        return 'この決済セッションはすでに期限切れまたは完了済みです。';
      case 'RATE_LIMITED':
        return 'リクエストが集中しています。少し待ってから再試行してください。';
      default:
        return fallback;
    }
  };

  const callKaroPayApi = async (
    apiBase: string,
    method: 'GET' | 'POST',
    apiPath: string,
    options: {
      apiKey?: string;
      idempotencyKey?: string;
      body?: Record<string, unknown>;
    } = {}
  ): Promise<{ ok: boolean; status: number; data: any }> => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (options.apiKey) {
      headers.Authorization = `Bearer ${options.apiKey}`;
    }
    if (options.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey;
    }
    if (method === 'POST') {
      headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(`${apiBase}${apiPath}`, {
      method,
      headers,
      body: method === 'POST' ? JSON.stringify(options.body || {}) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const text = await response.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { ok: false, error: 'INVALID_JSON', raw: text.slice(0, 200) };
    }
    return {
      ok: response.ok && Boolean(data?.ok !== false),
      status: response.status,
      data,
    };
  };

  app.get('/api/billing/config', (_req, res) => {
    const config = getKaroPayServerConfig();
    res.setHeader('Cache-Control', 'no-cache');
    res.json({
      configured: config.configured,
      authMode: config.authMode,
      catalog: BILLING_CATALOG,
      manageUrl: `${config.apiBase}/subscriptions`,
    });
  });

  app.get('/api/billing/orders', (req, res) => {
    const rawIds = String(req.query.orderIds || '').trim();
    if (!rawIds) {
      return res.json({ orders: [] });
    }
    const requestedIds = rawIds
      .split(',')
      .map((id) => id.trim())
      .filter((id) => ORDER_ID_PATTERN.test(id))
      .slice(0, 25);
    const matched: BillingOrderRecord[] = [];
    for (const id of requestedIds) {
      const rec = billingOrders.get(id);
      if (rec) matched.push(rec);
    }
    matched.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.setHeader('Cache-Control', 'no-cache');
    return res.json({ orders: matched });
  });

  app.post('/api/billing/orders', billingCreateLimiter, async (req, res) => {
    try {
      const config = getKaroPayServerConfig();
      if (config.authMode === 'none') {
        return res.status(503).json({
          ok: false,
          errorCode: 'KAROPAY_NOT_CONFIGURED',
          error:
            'KaroPay決済はまだ有効化されていません。環境変数 KAROPAY_API_KEY（または KAROPAY_RECEIVE_CODE）を設定してください。',
        });
      }

      const productId = String(req.body?.productId || '').trim();
      const playerName =
        String(req.body?.playerName || '冒険者')
          .replace(/[\r\n\t]/g, ' ')
          .trim()
          .slice(0, 24) || '冒険者';

      const product = getBillingProductById(productId);
      if (!product) {
        return res.status(400).json({
          ok: false,
          errorCode: 'UNKNOWN_PRODUCT',
          error: '指定された商品が見つかりません。',
        });
      }

      const orderId = `aeth_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
      const origin = resolvePublicAppOrigin(req);
      const successUrl = `${origin}/?karopay_order=${encodeURIComponent(orderId)}&karopay_result=success`;
      const cancelUrl = `${origin}/?karopay_order=${encodeURIComponent(orderId)}&karopay_result=cancel`;
      const description = `Aetheria Online - ${product.name} (${playerName})`.slice(0, 120);

      const sessionPayload: Record<string, unknown> = {
        amount: product.amount,
        description,
        clientReferenceId: orderId,
        successUrl,
        cancelUrl,
        expiresInMinutes: 30,
        mode: product.mode,
      };
      if (product.mode === 'subscription' && product.subscription) {
        sessionPayload.subscription = {
          interval: product.subscription.interval,
          intervalCount: product.subscription.intervalCount,
        };
      }

      let apiRes: { ok: boolean; status: number; data: any };
      if (config.authMode === 'api_key') {
        apiRes = await callKaroPayApi(config.apiBase, 'POST', '/api/checkout/sessions', {
          apiKey: config.apiKey,
          idempotencyKey: orderId,
          body: sessionPayload,
        });
      } else {
        apiRes = await callKaroPayApi(config.apiBase, 'POST', '/api/checkout/public/sessions', {
          body: {
            receiveCode: config.receiveCode,
            ...sessionPayload,
          },
        });
      }

      if (!apiRes.ok) {
        const errCode = String(apiRes.data?.error || 'KAROPAY_CREATE_FAILED');
        return res.status(apiRes.status >= 400 && apiRes.status < 600 ? apiRes.status : 502).json({
          ok: false,
          errorCode: errCode,
          error: mapKaroPayErrorMessage(errCode, 'KaroPay決済セッションの作成に失敗しました。'),
        });
      }

      const session = apiRes.data?.checkoutSession as KaroPayCheckoutSessionPayload | undefined;
      const rawUrl = apiRes.data?.url || (apiRes.data?.checkoutSession as any)?.checkoutUrl;
      if (!session?.id || !isSafeKaroPayCheckoutUrl(rawUrl)) {
        return res.status(502).json({
          ok: false,
          errorCode: 'INVALID_KAROPAY_RESPONSE',
          error: 'KaroPayから不正な決済URLが返されました。',
        });
      }

      let verifiedOwnerUid: string | null = null;
      let verifiedOwnerEmail: string | null = null;
      const authHeader = String(req.headers.authorization || '');
      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice('Bearer '.length).trim();
        if (token && !token.startsWith('adm1.')) {
          try {
            const decoded = await adminAuth.verifyIdToken(token);
            if (decoded?.uid) {
              verifiedOwnerUid = String(decoded.uid);
              verifiedOwnerEmail = decoded.email ? String(decoded.email).slice(0, 96) : null;
            }
          } catch {
            // Optional auth on checkout creation; guest checkout still allowed and logged
          }
        }
      }

      const order: BillingOrderRecord = {
        orderId,
        productId: product.id,
        productName: product.name,
        amount: product.amount,
        mode: product.mode,
        sessionId: String(session.id),
        checkoutUrl: rawUrl,
        status: 'open',
        fulfilled: false,
        payerName: null,
        subscriptionId: session.subscription?.id ? String(session.subscription.id) : null,
        transferId: null,
        playerName,
        ownerUid: verifiedOwnerUid,
        ownerEmail: verifiedOwnerEmail,
        adminNote: null,
        createdAt: new Date().toISOString(),
        expiresAt: session.expiresAt ? String(session.expiresAt) : null,
        paidAt: null,
        fulfilledAt: null,
        authMode: config.authMode,
      };

      billingOrders.set(orderId, order);
      persistBillingOrders();
      appendAdminAudit(
        verifiedOwnerEmail || verifiedOwnerUid || playerName,
        'BILLING_ORDER_CREATED',
        `${orderId} | ${playerName} | ${product.name} ($${product.amount})`
      );
      return res.status(201).json({ ok: true, order });
    } catch (error: any) {
      console.error('[KaroPay] Create order error:', error?.message || error);
      return res.status(502).json({
        ok: false,
        errorCode: 'KAROPAY_NETWORK_ERROR',
        error: 'KaroPayサーバーへの接続に失敗しました。しばらく待って再試行してください。',
      });
    }
  });

  app.post('/api/billing/orders/:orderId/verify', billingVerifyLimiter, async (req, res) => {
    try {
      const orderId = String(req.params.orderId || '').trim();
      if (!ORDER_ID_PATTERN.test(orderId)) {
        return res.status(400).json({ ok: false, errorCode: 'INVALID_ORDER_ID', error: '注文IDの形式が不正です。' });
      }
      const order = billingOrders.get(orderId);
      if (!order) {
        return res.status(404).json({ ok: false, errorCode: 'ORDER_NOT_FOUND', error: '注文履歴が見つかりませんでした。' });
      }
      const product = getBillingProductById(order.productId);
      if (!product) {
        return res.status(404).json({ ok: false, errorCode: 'UNKNOWN_PRODUCT', error: '対象商品が見つかりません。' });
      }

      // Already verified & fulfilled on server — return idempotent confirmation
      if (order.fulfilled) {
        return res.json({
          ok: true,
          order,
          product,
          verified: true,
          newlyFulfilled: false,
          reason: 'ALREADY_FULFILLED',
        });
      }

      const config = getKaroPayServerConfig();
      const useApiKey = order.authMode === 'api_key' && Boolean(config.apiKey);
      const encodedSessionId = encodeURIComponent(order.sessionId);
      const apiRes = useApiKey
        ? await callKaroPayApi(config.apiBase, 'GET', `/api/checkout/sessions/${encodedSessionId}`, {
            apiKey: config.apiKey,
          })
        : await callKaroPayApi(
            config.apiBase,
            'GET',
            `/api/checkout/public/sessions/${encodedSessionId}`
          );

      if (!apiRes.ok) {
        const errCode = String(apiRes.data?.error || 'KAROPAY_VERIFY_FAILED');
        return res.status(apiRes.status >= 400 && apiRes.status < 600 ? apiRes.status : 502).json({
          ok: false,
          errorCode: errCode,
          error: mapKaroPayErrorMessage(errCode, 'KaroPay決済の確認に失敗しました。'),
        });
      }

      const session = apiRes.data?.checkoutSession as KaroPayCheckoutSessionPayload | undefined;
      const validStatuses = new Set(['open', 'paying', 'paid', 'expired', 'canceled']);
      if (session?.status && validStatuses.has(session.status)) {
        order.status = session.status as BillingOrderRecord['status'];
      }
      if (session?.payerName) order.payerName = String(session.payerName).slice(0, 48);
      if (session?.transferId) order.transferId = String(session.transferId).slice(0, 64);
      if (session?.paidAt) order.paidAt = String(session.paidAt);
      if (session?.expiresAt) order.expiresAt = String(session.expiresAt);
      if (session?.subscription?.id) order.subscriptionId = String(session.subscription.id);

      const verification = verifyKaroPaySessionAgainstOrder(order, session);
      if (verification.validPaid) {
        order.fulfilled = true;
        order.fulfilledAt = new Date().toISOString();
        billingOrders.set(order.orderId, order);
        persistBillingOrders();
        appendAdminAudit(
          order.ownerEmail || order.ownerUid || order.playerName,
          'BILLING_ORDER_PAID',
          `${order.orderId} | ${order.playerName} | ${order.productName} ($${order.amount}) 決済確定・付与完了${order.transferId ? ` [TX:${order.transferId}]` : ''}`
        );
        return res.json({
          ok: true,
          order,
          product,
          verified: true,
          newlyFulfilled: true,
          reason: 'OK',
        });
      }

      billingOrders.set(order.orderId, order);
      persistBillingOrders();
      return res.json({
        ok: true,
        order,
        product,
        verified: false,
        newlyFulfilled: false,
        reason: verification.reason,
      });
    } catch (error: any) {
      console.error('[KaroPay] Verify order error:', error?.message || error);
      return res.status(502).json({
        ok: false,
        errorCode: 'KAROPAY_NETWORK_ERROR',
        error: 'KaroPayサーバーへの照会に失敗しました。少し待ってから再確認してください。',
      });
    }
  });

  app.post('/api/billing/orders/:orderId/cancel', async (req, res) => {
    try {
      const orderId = String(req.params.orderId || '').trim();
      if (!ORDER_ID_PATTERN.test(orderId)) {
        return res.status(400).json({ ok: false, errorCode: 'INVALID_ORDER_ID', error: '注文IDの形式が不正です。' });
      }
      const order = billingOrders.get(orderId);
      if (!order) {
        return res.status(404).json({ ok: false, errorCode: 'ORDER_NOT_FOUND', error: '注文履歴が見つかりませんでした。' });
      }
      if (order.fulfilled || order.status === 'paid') {
        return res.status(409).json({
          ok: false,
          errorCode: 'ORDER_ALREADY_PAID',
          error: 'すでに支払い完了済みの注文は取り消せません。',
        });
      }

      const config = getKaroPayServerConfig();
      if (order.status === 'open' && order.authMode === 'api_key' && config.apiKey) {
        await callKaroPayApi(
          config.apiBase,
          'POST',
          `/api/checkout/sessions/${encodeURIComponent(order.sessionId)}/cancel`,
          { apiKey: config.apiKey, body: {} }
        ).catch(() => null);
      }

      order.status = 'canceled';
      billingOrders.set(order.orderId, order);
      persistBillingOrders();
      appendAdminAudit(
        order.ownerEmail || order.ownerUid || order.playerName,
        'BILLING_ORDER_CANCELED',
        `${order.orderId} | ${order.playerName} | ${order.productName} ($${order.amount}) キャンセル`
      );
      return res.json({ ok: true, order });
    } catch (error: any) {
      console.error('[KaroPay] Cancel order error:', error?.message || error);
      return res.status(500).json({ ok: false, error: '注文の取り消しに失敗しました。' });
    }
  });

  // --- Casino Coin -> KaroPay Balance Cashout & Live Operations Config ---
  const CASHOUT_ID_PATTERN = /^cso_[a-zA-Z0-9_-]{8,32}$/;
  const cashoutsFilePath = path.join(__dirname, 'data', 'casino-cashouts.json');
  const opsConfigFilePath = path.join(__dirname, 'data', 'ops-config.json');
  const adminAuthFilePath = path.join(__dirname, 'data', 'admin-auth.json');
  const adminAuditFilePath = path.join(__dirname, 'data', 'admin-audit-log.json');

  const atomicWriteJson = (filePath: string, payload: unknown) => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf-8');
    fs.renameSync(tmpPath, filePath);
  };

  const casinoCashouts = new Map<string, CasinoCashoutRequest>();
  try {
    if (fs.existsSync(cashoutsFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(cashoutsFilePath, 'utf-8'));
      const list = Array.isArray(parsed?.cashouts) ? parsed.cashouts : [];
      for (const item of list) {
        if (item && typeof item.cashoutId === 'string' && CASHOUT_ID_PATTERN.test(item.cashoutId)) {
          casinoCashouts.set(item.cashoutId, item as CasinoCashoutRequest);
        }
      }
    }
  } catch (err) {
    console.warn('[CasinoCashout] Failed to load persisted cashouts:', err);
  }

  const persistCasinoCashouts = () => {
    try {
      const latest = Array.from(casinoCashouts.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 500);
      atomicWriteJson(cashoutsFilePath, { cashouts: latest });
    } catch (err) {
      console.error('[CasinoCashout] Failed to persist cashouts:', err);
    }
  };

  // --- Operator Compensation Store (All-player & Individual Present Box Delivery) ---
  const compensationsFilePath = path.join(__dirname, 'data', 'compensations.json');
  const compensationsMap = new Map<string, ServerCompensationRecord>();
  try {
    if (fs.existsSync(compensationsFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(compensationsFilePath, 'utf-8'));
      const list = Array.isArray(parsed?.compensations) ? parsed.compensations : [];
      for (const item of list) {
        if (item && typeof item.id === 'string' && COMPENSATION_ID_PATTERN.test(item.id)) {
          compensationsMap.set(item.id, item as ServerCompensationRecord);
        }
      }
    }
  } catch (err) {
    console.warn('[Compensation] Failed to load persisted compensations:', err);
  }

  const persistCompensations = () => {
    try {
      const latest = Array.from(compensationsMap.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 300);
      atomicWriteJson(compensationsFilePath, { compensations: latest });
    } catch (err) {
      console.error('[Compensation] Failed to persist compensations:', err);
    }
  };

  // --- Lightweight Google Account & Player Name Profile Store ---
  const playerProfilesFilePath = path.join(__dirname, 'data', 'player-profiles.json');
  const playerProfilesMap = new Map<string, ServerGoogleProfileRecord>();
  try {
    if (fs.existsSync(playerProfilesFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(playerProfilesFilePath, 'utf-8'));
      const list = Array.isArray(parsed?.profiles) ? parsed.profiles : [];
      for (const item of list) {
        if (item && typeof item.uid === 'string' && item.uid.trim().length > 0) {
          playerProfilesMap.set(item.uid, item as ServerGoogleProfileRecord);
        }
      }
    }
  } catch (err) {
    console.warn('[Profile] Failed to load persisted Google player profiles:', err);
  }

  const persistPlayerProfiles = () => {
    try {
      const latest = Array.from(playerProfilesMap.values())
        .sort((a, b) => b.lastLoginAt.localeCompare(a.lastLoginAt))
        .slice(0, 5000);
      atomicWriteJson(playerProfilesFilePath, { profiles: latest });
    } catch (err) {
      console.error('[Profile] Failed to persist Google player profiles:', err);
    }
  };

  // --- Confidential Operator-Only Anti-Cheat & Rapid-Input Report Store ---
  const antiCheatReportsFilePath = path.join(__dirname, 'data', 'anticheat-reports.json');
  const antiCheatReportsMap = new Map<string, ServerAntiCheatReport>();
  try {
    if (fs.existsSync(antiCheatReportsFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(antiCheatReportsFilePath, 'utf-8'));
      const list = Array.isArray(parsed?.reports) ? parsed.reports : [];
      for (const item of list) {
        if (item && typeof item.id === 'string' && ANTICHEAT_REPORT_ID_PATTERN.test(item.id)) {
          antiCheatReportsMap.set(item.id, item as ServerAntiCheatReport);
        }
      }
    }
  } catch (err) {
    console.warn('[AntiCheat] Failed to load persisted reports:', err);
  }

  const persistAntiCheatReports = () => {
    try {
      const latest = Array.from(antiCheatReportsMap.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 500);
      atomicWriteJson(antiCheatReportsFilePath, { reports: latest });
    } catch (err) {
      console.error('[AntiCheat] Failed to persist reports:', err);
    }
  };

  const appendAntiCheatReport = (
    input: Omit<ServerAntiCheatReport, 'id' | 'status' | 'operatorNote' | 'createdAt' | 'updatedAt'>
  ): ServerAntiCheatReport => {
    const nowIso = new Date().toISOString();
    const id = `acr_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
    const record: ServerAntiCheatReport = {
      ...input,
      id,
      status: 'open',
      operatorNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    antiCheatReportsMap.set(id, record);
    // Keep memory map bounded to newest 500 reports
    if (antiCheatReportsMap.size > 550) {
      const sortedIds = Array.from(antiCheatReportsMap.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => r.id);
      for (const oldId of sortedIds.slice(500)) {
        antiCheatReportsMap.delete(oldId);
      }
    }
    persistAntiCheatReports();
    return record;
  };

  const broadcastCompensationNotification = (comp: ServerCompensationRecord) => {
    const payload = JSON.stringify({
      type: 'compensation:new',
      id: comp.id,
      scope: comp.scope,
      title: comp.title,
    });
    const normTarget = (comp.targetPlayerName || '').trim().toLowerCase();
    peers.forEach((peer) => {
      if (comp.scope === 'individual') {
        if (!normTarget || peer.name.trim().toLowerCase() !== normTarget) return;
      }
      const sock = peerSockets.get(peer.id);
      if (sock && sock.readyState === WebSocket.OPEN) {
        sock.send(payload);
      }
    });
  };

  interface OpsConfigState {
    announcement: string;
    cashoutEnabled: boolean;
    updatedAt: string;
  }

  let opsConfig: OpsConfigState = {
    announcement: '',
    cashoutEnabled: true,
    updatedAt: new Date().toISOString(),
  };
  try {
    if (fs.existsSync(opsConfigFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(opsConfigFilePath, 'utf-8'));
      if (parsed && typeof parsed === 'object') {
        opsConfig = {
          announcement: String(parsed.announcement || '').slice(0, 180),
          cashoutEnabled: parsed.cashoutEnabled !== false,
          updatedAt: String(parsed.updatedAt || new Date().toISOString()),
        };
      }
    }
  } catch {}

  const persistOpsConfig = () => {
    try {
      atomicWriteJson(opsConfigFilePath, opsConfig);
    } catch (err) {
      console.error('[OpsConfig] Failed to persist config:', err);
    }
  };

  const NOTICE_ID_PATTERN = /^ntc_[a-zA-Z0-9_-]{6,32}$/;
  const opsNoticesFilePath = path.join(__dirname, 'data', 'ops-notices.json');
  const DEFAULT_OPERATOR_NOTICES: OperatorNotice[] = [
    {
      id: 'ntc_welcome_launch',
      category: 'update',
      title: '大型アップデート：新モンスター25種・本格クラフト・オークション追加！',
      body: '蜂系・動物系を含む25種類の通常モンスターを各地のバイオームおよび迷宮へ追加しました。\n装備ドロップの希少化に合わせて討伐遺品のドロップを強化し、本格クラフトとオークション機能を実装しています。ぜひ探索と取引をお楽しみください。',
      pinned: true,
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: 'エセリア運営事務局',
    },
    {
      id: 'ntc_casino_karopay_policy',
      category: 'important',
      title: 'カジノレート改定・KaroPay換金申請ルールのお知らせ',
      body: 'カジノコインの購入レートを「1,000 G → 1 コイン」、KaroPay換金レートを「1,000 コイン → $1 KaroPay」へ統一しました。\n不正防止のため、KaroPay換金申請はGoogleログイン済みアカウント限定・運営による手動審査および手動送金のみとなります。',
      pinned: false,
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: 'エセリア運営事務局',
    },
  ];
  let opsNotices: OperatorNotice[] = [...DEFAULT_OPERATOR_NOTICES];
  try {
    if (fs.existsSync(opsNoticesFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(opsNoticesFilePath, 'utf-8'));
      if (Array.isArray(parsed?.notices)) {
        opsNotices = parsed.notices
          .filter((n: any) => n && typeof n.id === 'string' && typeof n.title === 'string')
          .slice(0, 100);
      }
    }
  } catch (err) {
    console.warn('[OpsNotices] Failed to load notices:', err);
  }

  const sortNotices = (list: OperatorNotice[]): OperatorNotice[] =>
    [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    });

  const persistOpsNotices = () => {
    try {
      opsNotices = sortNotices(opsNotices).slice(0, 100);
      atomicWriteJson(opsNoticesFilePath, { notices: opsNotices });
    } catch (err) {
      console.error('[OpsNotices] Failed to persist notices:', err);
    }
  };

  interface AdminAuditEntry {
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    detail: string;
  }
  let adminAuditLog: AdminAuditEntry[] = [];
  try {
    if (fs.existsSync(adminAuditFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(adminAuditFilePath, 'utf-8'));
      if (Array.isArray(parsed?.entries)) {
        adminAuditLog = parsed.entries.slice(0, 1000);
      }
    }
  } catch {}

  const appendAdminAudit = (actor: string, action: string, detail: string) => {
    const entry: AdminAuditEntry = {
      id: `aud_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
      timestamp: new Date().toISOString(),
      actor: String(actor || 'admin').slice(0, 64),
      action: String(action || 'action').slice(0, 48),
      detail: String(detail || '').replace(/[\r\n\t]/g, ' ').slice(0, 260),
    };
    adminAuditLog = [entry, ...adminAuditLog].slice(0, 1000);
    try {
      atomicWriteJson(adminAuditFilePath, { entries: adminAuditLog });
    } catch {}
  };

  // --- Hidden Admin Operations Authentication (Server-Enforced) ---
  // Default owner email allowlist (overridable via ADMIN_EMAILS env var)
  const DEFAULT_ADMIN_EMAIL = 'haru.haru127genrei@gmail.com';
  const getAdminEmailAllowlist = (): Set<string> => {
    const envRaw = String(process.env.ADMIN_EMAILS || '').trim();
    const list = envRaw
      ? envRaw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
      : [DEFAULT_ADMIN_EMAIL];
    if (!list.includes(DEFAULT_ADMIN_EMAIL)) {
      list.push(DEFAULT_ADMIN_EMAIL);
    }
    return new Set(list);
  };

  // Ephemeral HMAC signing key (in-memory randomBytes fallback; never hardcoded)
  const adminTokenSecret =
    String(process.env.ADMIN_SESSION_SECRET || '').trim() || randomBytes(32).toString('hex');

  interface StoredAdminCredential {
    salt: string;
    hashHex: string;
    claimedAt: string;
  }
  let storedAdminCredential: StoredAdminCredential | null = null;
  try {
    if (fs.existsSync(adminAuthFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(adminAuthFilePath, 'utf-8'));
      if (parsed && typeof parsed.salt === 'string' && typeof parsed.hashHex === 'string') {
        storedAdminCredential = parsed as StoredAdminCredential;
      }
    }
  } catch {}

  const sha256Buf = (value: string) => createHash('sha256').update(value, 'utf8').digest();

  const verifyAdminPasscode = (candidate: string): boolean => {
    const envPasscode = String(process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      return timingSafeEqual(sha256Buf(candidate), sha256Buf(envPasscode));
    }
    if (!storedAdminCredential) return false;
    try {
      const derived = scryptSync(candidate, storedAdminCredential.salt, 64);
      const expected = Buffer.from(storedAdminCredential.hashHex, 'hex');
      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  };

  const issueAdminSessionToken = (actor: string): { token: string; expiresAt: string } => {
    const exp = Date.now() + 4 * 60 * 60 * 1000; // 4 hours
    const payloadB64 = Buffer.from(
      JSON.stringify({ sub: actor, role: 'admin', exp }),
      'utf8'
    ).toString('base64url');
    const sig = createHmac('sha256', adminTokenSecret).update(payloadB64).digest('base64url');
    return {
      token: `adm1.${payloadB64}.${sig}`,
      expiresAt: new Date(exp).toISOString(),
    };
  };

  const verifyAdminSessionToken = (token: string): { valid: boolean; actor?: string } => {
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'adm1') return { valid: false };
    const [, payloadB64, sigB64] = parts;
    const expectedSig = createHmac('sha256', adminTokenSecret).update(payloadB64).digest('base64url');
    const a = Buffer.from(sigB64, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { valid: false };
    try {
      const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
      if (decoded?.role !== 'admin' || typeof decoded?.exp !== 'number' || decoded.exp <= Date.now()) {
        return { valid: false };
      }
      return { valid: true, actor: String(decoded.sub || 'admin') };
    } catch {
      return { valid: false };
    }
  };

  interface AdminRequest extends express.Request {
    adminActor?: string;
  }

  const requireAdminAuth: express.RequestHandler = async (req: AdminRequest, res, next) => {
    const authHeader = String(req.headers.authorization || '');
    if (!authHeader.startsWith('Bearer ')) {
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(401).json({ ok: false, error: '管理者認証が必要です。' });
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(401).json({ ok: false, error: '認証トークンが不足しています。' });
    }

    // 1) Check server-signed admin session token
    if (token.startsWith('adm1.')) {
      const check = verifyAdminSessionToken(token);
      if (check.valid && check.actor) {
        req.adminActor = check.actor;
        return next();
      }
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(401).json({ ok: false, error: '管理者セッションが無効または期限切れです。' });
    }

    // 2) Check Firebase Google Auth ID Token against strict Admin Email Allowlist
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      const email = String(decoded.email || '').trim().toLowerCase();
      if (email && decoded.email_verified && getAdminEmailAllowlist().has(email)) {
        req.adminActor = email;
        return next();
      }
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(403).json({ ok: false, error: 'このアカウントには管理者権限がありません。' });
    } catch {
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(401).json({ ok: false, error: '管理者認証の検証に失敗しました。' });
    }
  };

  const computeServerEconomyTotals = () => {
    let totalRevenueDollars = 0;
    for (const o of billingOrders.values()) {
      if (o.status === 'paid' || o.fulfilled) {
        totalRevenueDollars += Number(o.amount) || 0;
      }
    }
    let totalCashedOutDollars = 0;
    for (const c of casinoCashouts.values()) {
      if (c.status === 'paid' || c.status === 'pending') {
        totalCashedOutDollars += Number(c.karopayDollars) || 0;
      }
    }
    return { totalRevenueDollars, totalCashedOutDollars };
  };

  // Public read-only live ops status & operator notices (NEVER leaks revenue, orders, or private user data)
  app.get('/api/ops/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const totals = computeServerEconomyTotals();
    const refQuote = computeBreakEvenCashoutQuote(CASINO_KAROPAY_MIN_COINS, {
      totalRevenueDollars: totals.totalRevenueDollars,
      totalCashedOutDollars: totals.totalCashedOutDollars,
      playerSpentCoins: CASINO_KAROPAY_MIN_COINS,
    });
    const sorted = sortNotices(opsNotices);
    res.json({
      announcement: opsConfig.announcement,
      cashoutEnabled: opsConfig.cashoutEnabled,
      cashoutRateCoinsPerDollar: CASINO_KAROPAY_COINS_PER_DOLLAR,
      effectiveCoinsPerDollar: refQuote.effectiveCoinsPerDollar,
      serverBalanceFactor: refQuote.serverBalanceFactor,
      cashoutStatusLabel: refQuote.statusLabel,
      minCoins: CASINO_KAROPAY_MIN_COINS,
      maxCoins: CASINO_KAROPAY_MAX_COINS,
      notices: sorted.slice(0, 30),
      updatedAt: opsConfig.updatedAt,
    });
  });

  app.get('/api/ops/notices', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ ok: true, notices: sortNotices(opsNotices).slice(0, 50) });
  });

  // Player-facing filtered compensation list (verifies Firebase token for UID matching if provided)
  app.get('/api/presents/compensations', presentsFetchLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const playerName = String(req.query.playerName || '')
      .replace(/[\r\n\t<>]/g, '')
      .trim()
      .slice(0, 32);
    let verifiedUid: string | null = null;
    const authHeader = String(req.headers.authorization || '');
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token && !token.startsWith('adm1.')) {
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          if (decoded?.uid) verifiedUid = String(decoded.uid);
        } catch {
          // Unverified token falls back to playerName / all-player matching only
        }
      }
    }

    const matched = Array.from(compensationsMap.values())
      .filter((comp) => doesCompensationMatchPlayer(comp, playerName, verifiedUid))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 60)
      .map((comp) => ({
        id: comp.id,
        scope: comp.scope,
        targetPlayerName: comp.scope === 'individual' ? comp.targetPlayerName : null,
        targetPlayerUid: null,
        title: comp.title,
        message: comp.message,
        rewards: comp.rewards,
        createdAt: comp.createdAt,
        expiresAt: comp.expiresAt,
        createdBy: '運営事務局',
      }));

    return res.json({ ok: true, compensations: matched });
  });

  // Player Casino -> KaroPay Cashout endpoints (STRICTLY login-required, manual operator review only — NO auto-payout)
  const verifyPlayerBearerToken = async (
    req: express.Request
  ): Promise<{ uid: string; email: string | null } | null> => {
    const authHeader = String(req.headers.authorization || '');
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token || token.startsWith('adm1.')) return null;
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      if (!decoded?.uid) return null;
      return {
        uid: String(decoded.uid),
        email: decoded.email ? String(decoded.email).slice(0, 96) : null,
      };
    } catch {
      return null;
    }
  };

  app.get('/api/casino/cashout', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const verifiedUser = await verifyPlayerBearerToken(req);
    if (!verifiedUser) {
      return res.status(401).json({
        ok: false,
        requiresLogin: true,
        requests: [],
        error: '換金履歴の確認・申請にはGoogleログインが必要です。',
      });
    }
    const rawIds = String(req.query.cashoutIds || '').trim();
    const requestedIds = new Set(
      rawIds
        ? rawIds
            .split(',')
            .map((s) => s.trim())
            .filter((s) => CASHOUT_ID_PATTERN.test(s))
            .slice(0, 25)
        : []
    );
    const matched: CasinoCashoutRequest[] = [];
    for (const rec of casinoCashouts.values()) {
      if (rec.playerUid === verifiedUser.uid) {
        matched.push(rec);
      } else if (!rec.playerUid && requestedIds.has(rec.cashoutId)) {
        matched.push(rec);
      }
    }
    matched.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return res.json({ ok: true, requests: matched.slice(0, 40) });
  });

  app.post('/api/casino/cashout', casinoCashoutLimiter, async (req, res) => {
    const verifiedUser = await verifyPlayerBearerToken(req);
    if (!verifiedUser) {
      appendAdminAudit(
        getClientIp(req),
        'CASHOUT_BLOCKED_UNAUTH',
        '未ログイン状態でのKaroPay換金申請をサーバー側でブロックしました'
      );
      return res.status(401).json({
        ok: false,
        requiresLogin: true,
        error: 'ログインしていないため、カジノコインからKaroPayへの換金申請はできません。Googleログイン後に再度お試しください。',
      });
    }
    if (!opsConfig.cashoutEnabled) {
      return res.status(503).json({
        ok: false,
        error: '現在、カジノコインのKaroPay換金受付は運営により一時停止されています。',
      });
    }
    const totals = computeServerEconomyTotals();
    const rawSpent = Math.max(0, Math.min(100_000_000, Math.floor(Number(req.body?.playerSpentCoins) || 0)));
    const rawWon = Math.max(0, Math.min(100_000_000, Math.floor(Number(req.body?.playerWonCoins) || 0)));
    const validation = validateCasinoCashoutInput(
      req.body?.coinAmount,
      req.body?.karopayRecipient,
      {
        totalRevenueDollars: totals.totalRevenueDollars,
        totalCashedOutDollars: totals.totalCashedOutDollars,
        playerSpentCoins: rawSpent,
        playerWonCoins: rawWon,
      }
    );
    if (!validation.valid) {
      return res.status(400).json({ ok: false, error: validation.error });
    }
    const playerName =
      String(req.body?.playerName || '冒険者')
        .replace(/[\r\n\t<>]/g, '')
        .trim()
        .slice(0, 24) || '冒険者';

    const cashoutId = `cso_${randomUUID().replace(/-/g, '').slice(0, 18)}`;
    // Strictly pending manual operator review (NEVER auto-paid)
    const record: CasinoCashoutRequest = {
      cashoutId,
      playerName,
      playerUid: verifiedUser.uid,
      playerEmail: verifiedUser.email,
      karopayRecipient: validation.karopayRecipient,
      coinAmount: validation.coinAmount,
      karopayDollars: validation.karopayDollars,
      effectiveCoinsPerDollar: validation.effectiveCoinsPerDollar,
      breakEvenMultiplier: validation.breakEvenMultiplier,
      status: 'pending',
      transferId: null,
      adminNote: null,
      createdAt: new Date().toISOString(),
      processedAt: null,
    };

    casinoCashouts.set(cashoutId, record);
    persistCasinoCashouts();
    appendAdminAudit(
      verifiedUser.email || verifiedUser.uid,
      'CASHOUT_REQUESTED',
      `${cashoutId} | ${playerName} (${verifiedUser.email || verifiedUser.uid}) | ${record.coinAmount.toLocaleString()}枚 -> $${record.karopayDollars} [受取:${record.karopayRecipient}] (手動審査待ち)`
    );
    return res.status(201).json({ ok: true, request: record });
  });

  // Hidden Admin Operations Auth endpoints (rate-limited, zero public links)
  app.get('/api/admin/auth/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const envPasscodeConfigured = Boolean(String(process.env.ADMIN_PASSCODE || '').trim());
    res.json({
      envPasscodeConfigured,
      bootstrapRequired: !envPasscodeConfigured && !storedAdminCredential,
      firebaseAdminEnabled: true,
    });
  });

  app.post('/api/admin/auth/bootstrap', adminAuthLimiter, (req, res) => {
    const envPasscodeConfigured = Boolean(String(process.env.ADMIN_PASSCODE || '').trim());
    if (envPasscodeConfigured || storedAdminCredential) {
      return res.status(403).json({
        ok: false,
        error: '管理者パスコードはすでに設定済みです。ログインフォームを使用してください。',
      });
    }
    const passcode = String(req.body?.passcode || '').trim();
    if (passcode.length < 10 || passcode.length > 128) {
      return res.status(400).json({
        ok: false,
        error: '初回管理者パスコードは10文字以上128文字以下で設定してください。',
      });
    }
    const salt = randomBytes(16).toString('hex');
    const hashHex = scryptSync(passcode, salt, 64).toString('hex');
    storedAdminCredential = {
      salt,
      hashHex,
      claimedAt: new Date().toISOString(),
    };
    try {
      atomicWriteJson(adminAuthFilePath, storedAdminCredential);
    } catch {
      return res.status(500).json({ ok: false, error: '管理者認証情報の保存に失敗しました。' });
    }
    const session = issueAdminSessionToken('owner-passcode');
    appendAdminAudit('owner-passcode', 'ADMIN_BOOTSTRAP', '初回管理者パスコードを設定しました');
    return res.status(201).json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      actor: 'owner-passcode',
    });
  });

  app.post('/api/admin/auth/login', adminAuthLimiter, (req, res) => {
    const passcode = String(req.body?.passcode || '').trim();
    if (!passcode || !verifyAdminPasscode(passcode)) {
      securityMetrics.failedAdminAuthAttempts += 1;
      return res.status(401).json({ ok: false, error: '管理者パスコードが正しくありません。' });
    }
    const session = issueAdminSessionToken('owner-passcode');
    appendAdminAudit('owner-passcode', 'ADMIN_LOGIN', 'パスコードで運営コンソールへログイン');
    return res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      actor: 'owner-passcode',
    });
  });

  // Protected Admin Operations Console endpoints (STRICT server-side auth)
  app.get('/api/admin/overview', requireAdminAuth, (req: AdminRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const allOrders = Array.from(billingOrders.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const paidOrders = allOrders.filter((o) => o.status === 'paid' || o.fulfilled);
    const totalRevenueDollars = paidOrders.reduce((sum, o) => sum + o.amount, 0);

    const allCashouts = Array.from(casinoCashouts.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const pendingCashouts = allCashouts.filter((c) => c.status === 'pending');
    const paidCashouts = allCashouts.filter((c) => c.status === 'paid');

    const roomCounts: Record<string, number> = {};
    peers.forEach((p) => {
      roomCounts[p.roomId] = (roomCounts[p.roomId] || 0) + 1;
    });

    // Per-player billing aggregation so admin can monitor every player's spending
    const playerBillingMap = new Map<
      string,
      {
        playerKey: string;
        playerName: string;
        ownerUid: string | null;
        ownerEmail: string | null;
        totalPaidDollars: number;
        paidCount: number;
        openCount: number;
        canceledCount: number;
        lastOrderAt: string;
      }
    >();
    for (const o of allOrders) {
      const key = o.ownerUid || o.ownerEmail || `name:${(o.playerName || '冒険者').toLowerCase()}`;
      const cur = playerBillingMap.get(key) || {
        playerKey: key,
        playerName: o.playerName || '冒険者',
        ownerUid: o.ownerUid || null,
        ownerEmail: o.ownerEmail || null,
        totalPaidDollars: 0,
        paidCount: 0,
        openCount: 0,
        canceledCount: 0,
        lastOrderAt: o.createdAt,
      };
      if (o.status === 'paid' || o.fulfilled) {
        cur.totalPaidDollars += Number(o.amount) || 0;
        cur.paidCount += 1;
      } else if (o.status === 'open' || o.status === 'paying') {
        cur.openCount += 1;
      } else {
        cur.canceledCount += 1;
      }
      if (!cur.ownerEmail && o.ownerEmail) cur.ownerEmail = o.ownerEmail;
      if (!cur.ownerUid && o.ownerUid) cur.ownerUid = o.ownerUid;
      if (o.createdAt > cur.lastOrderAt) {
        cur.lastOrderAt = o.createdAt;
        cur.playerName = o.playerName || cur.playerName;
      }
      playerBillingMap.set(key, cur);
    }
    const playerBillingSummaries = Array.from(playerBillingMap.values()).sort(
      (a, b) => b.totalPaidDollars - a.totalPaidDollars || b.lastOrderAt.localeCompare(a.lastOrderAt)
    );

    const karopayCfg = getKaroPayServerConfig();
    return res.json({
      ok: true,
      actor: req.adminActor || 'admin',
      karopay: {
        configured: karopayCfg.configured,
        authMode: karopayCfg.authMode,
        portalUrl: `${karopayCfg.apiBase}/`,
      },
      onlinePlayers: peers.size,
      roomCounts,
      billingSummary: {
        totalOrders: allOrders.length,
        paidOrdersCount: paidOrders.length,
        openOrdersCount: allOrders.filter((o) => o.status === 'open' || o.status === 'paying').length,
        totalRevenueDollars,
        uniquePayingPlayers: playerBillingSummaries.filter((p) => p.paidCount > 0).length,
      },
      playerBillingSummaries: playerBillingSummaries.slice(0, 120),
      cashoutSummary: {
        totalRequests: allCashouts.length,
        pendingCount: pendingCashouts.length,
        pendingDollars: pendingCashouts.reduce((s, c) => s + c.karopayDollars, 0),
        paidDollars: paidCashouts.reduce((s, c) => s + c.karopayDollars, 0),
        payoutRatioPct: Number(
          (
            ((pendingCashouts.reduce((s, c) => s + c.karopayDollars, 0) +
              paidCashouts.reduce((s, c) => s + c.karopayDollars, 0)) /
              Math.max(1, totalRevenueDollars || 2000)) *
            100
          ).toFixed(1)
        ),
        targetBreakEvenPct: Math.round(CASINO_BREAK_EVEN_TARGET_RATIO * 100),
      },
      securityMetrics,
      opsConfig,
      notices: sortNotices(opsNotices).slice(0, 100),
      recentOrders: allOrders.slice(0, 250),
      cashouts: allCashouts.slice(0, 250),
      compensations: Array.from(compensationsMap.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 80),
      onlinePlayerNames: Array.from(
        new Set(
          Array.from(peers.values())
            .map((p) => p.name)
            .filter((n) => Boolean(n && n.trim()))
        )
      ).slice(0, 80),
      antiCheatReports: Array.from(antiCheatReportsMap.values())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 200),
      antiCheatSummary: (() => {
        const all = Array.from(antiCheatReportsMap.values());
        return {
          total: all.length,
          unresolved: all.filter((r) => r.status === 'open').length,
          autoClickerCount: all.filter((r) => r.violationType === 'auto_clicker_tool').length,
          rateLimitCount: all.filter((r) => r.violationType === 'rate_limit_exceeded').length,
        };
      })(),
      operatorInternalPolicy: OPERATOR_SHARED_ANTICHEAT_POLICY,
      auditLog: adminAuditLog.slice(0, 400),
    });
  });

  // Admin-only Operator Notices CRUD
  app.post('/api/admin/notices', requireAdminAuth, (req: AdminRequest, res) => {
    const validation = validateOperatorNoticeInput(req.body);
    if (!validation.valid || !validation.sanitized) {
      return res.status(400).json({ ok: false, error: validation.error || 'お知らせ入力が不正です。' });
    }
    const nowIso = new Date().toISOString();
    const notice: OperatorNotice = {
      id: `ntc_${randomUUID().replace(/-/g, '').slice(0, 14)}`,
      category: validation.sanitized.category,
      title: validation.sanitized.title,
      body: validation.sanitized.body,
      pinned: validation.sanitized.pinned,
      publishedAt: nowIso,
      updatedAt: nowIso,
      author: 'エセリア運営事務局',
    };
    opsNotices = sortNotices([notice, ...opsNotices]).slice(0, 100);
    persistOpsNotices();
    appendAdminAudit(
      req.adminActor || 'admin',
      'NOTICE_PUBLISHED',
      `${notice.id} [${notice.category}${notice.pinned ? '/PIN' : ''}] ${notice.title}`
    );
    return res.status(201).json({ ok: true, notice, notices: opsNotices });
  });

  app.patch('/api/admin/notices/:noticeId', requireAdminAuth, (req: AdminRequest, res) => {
    const noticeId = String(req.params.noticeId || '').trim();
    if (!NOTICE_ID_PATTERN.test(noticeId)) {
      return res.status(400).json({ ok: false, error: 'お知らせIDの形式が不正です。' });
    }
    const idx = opsNotices.findIndex((n) => n.id === noticeId);
    if (idx < 0) {
      return res.status(404).json({ ok: false, error: '指定されたお知らせが見つかりません。' });
    }
    const existing = opsNotices[idx];
    const merged = {
      category: req.body?.category ?? existing.category,
      title: req.body?.title ?? existing.title,
      body: req.body?.body ?? existing.body,
      pinned: typeof req.body?.pinned === 'boolean' ? req.body.pinned : existing.pinned,
    };
    const validation = validateOperatorNoticeInput(merged);
    if (!validation.valid || !validation.sanitized) {
      return res.status(400).json({ ok: false, error: validation.error || '更新内容が不正です。' });
    }
    const updated: OperatorNotice = {
      ...existing,
      ...validation.sanitized,
      updatedAt: new Date().toISOString(),
    };
    opsNotices[idx] = updated;
    opsNotices = sortNotices(opsNotices);
    persistOpsNotices();
    appendAdminAudit(
      req.adminActor || 'admin',
      'NOTICE_UPDATED',
      `${updated.id} [${updated.category}${updated.pinned ? '/PIN' : ''}] ${updated.title}`
    );
    return res.json({ ok: true, notice: updated, notices: opsNotices });
  });

  app.delete('/api/admin/notices/:noticeId', requireAdminAuth, (req: AdminRequest, res) => {
    const noticeId = String(req.params.noticeId || '').trim();
    if (!NOTICE_ID_PATTERN.test(noticeId)) {
      return res.status(400).json({ ok: false, error: 'お知らせIDの形式が不正です。' });
    }
    const existing = opsNotices.find((n) => n.id === noticeId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: '指定されたお知らせが見つかりません。' });
    }
    opsNotices = opsNotices.filter((n) => n.id !== noticeId);
    persistOpsNotices();
    appendAdminAudit(
      req.adminActor || 'admin',
      'NOTICE_DELETED',
      `${noticeId} (${existing.title}) を削除しました`
    );
    return res.json({ ok: true, notices: opsNotices });
  });

  // Admin-only billing order management note
  app.post('/api/admin/billing/:orderId/note', requireAdminAuth, (req: AdminRequest, res) => {
    const orderId = String(req.params.orderId || '').trim();
    if (!ORDER_ID_PATTERN.test(orderId)) {
      return res.status(400).json({ ok: false, error: '注文IDの形式が不正です。' });
    }
    const order = billingOrders.get(orderId);
    if (!order) {
      return res.status(404).json({ ok: false, error: '注文が見つかりません。' });
    }
    const note = String(req.body?.adminNote || '')
      .replace(/[\r\n\t<>]/g, ' ')
      .trim()
      .slice(0, 180);
    order.adminNote = note || null;
    billingOrders.set(order.orderId, order);
    persistBillingOrders();
    appendAdminAudit(
      req.adminActor || 'admin',
      'BILLING_NOTE_UPDATED',
      `${orderId} (${order.playerName}) メモ更新: ${note || '(クリア)'}`
    );
    return res.json({ ok: true, order });
  });

  app.post('/api/admin/compensations', requireAdminAuth, (req: AdminRequest, res) => {
    const validation = validateCompensationPayload(req.body);
    if (!validation.valid || !validation.sanitized) {
      return res.status(400).json({ ok: false, error: validation.error || '入力内容が不正です。' });
    }
    const rawExpDays = Number(req.body?.expiresInDays);
    const expiresAt =
      Number.isFinite(rawExpDays) && rawExpDays >= 1 && rawExpDays <= 365
        ? new Date(Date.now() + Math.floor(rawExpDays) * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const record: ServerCompensationRecord = {
      id: `cmp_${randomUUID().replace(/-/g, '').slice(0, 18)}`,
      scope: validation.sanitized.scope,
      targetPlayerName: validation.sanitized.targetPlayerName,
      targetPlayerUid: validation.sanitized.targetPlayerUid,
      title: validation.sanitized.title,
      message: validation.sanitized.message,
      rewards: validation.sanitized.rewards,
      createdAt: new Date().toISOString(),
      expiresAt,
      createdBy: req.adminActor || 'admin',
      revoked: false,
    };

    compensationsMap.set(record.id, record);
    persistCompensations();
    broadcastCompensationNotification(record);

    const targetLabel =
      record.scope === 'all'
        ? '全員配布'
        : `個人配布(${record.targetPlayerName || record.targetPlayerUid || '-'})`;
    appendAdminAudit(
      req.adminActor || 'admin',
      'COMPENSATION_SENT',
      `${record.id} [${targetLabel}] ${record.title} / ${formatPresentRewardSummary(record.rewards)}`
    );

    return res.status(201).json({ ok: true, compensation: record });
  });

  app.post('/api/admin/compensations/:compId/revoke', requireAdminAuth, (req: AdminRequest, res) => {
    const compId = String(req.params.compId || '').trim();
    if (!COMPENSATION_ID_PATTERN.test(compId)) {
      return res.status(400).json({ ok: false, error: '補填IDの形式が不正です。' });
    }
    const existing = compensationsMap.get(compId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: '指定された補填が見つかりません。' });
    }
    existing.revoked = true;
    compensationsMap.set(compId, existing);
    persistCompensations();
    appendAdminAudit(
      req.adminActor || 'admin',
      'COMPENSATION_REVOKED',
      `${compId} (${existing.title}) を配布取消しました`
    );
    return res.json({ ok: true, compensation: existing });
  });

  // Silent internal input telemetry ingestion (NEVER discloses detection rules or outcomes to client)
  app.post('/api/telemetry/input-check', telemetryReportLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const validation = validateAntiCheatReportPayload(req.body);
    if (!validation.valid || !validation.sanitized) {
      return res.status(200).json({ ok: true });
    }

    let verifiedUid: string | null = null;
    const authHeader = String(req.headers.authorization || '');
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token && !token.startsWith('adm1.')) {
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          if (decoded?.uid) verifiedUid = String(decoded.uid);
        } catch {
          // Ignore unverified client token without exposing error
        }
      }
    }

    appendAntiCheatReport({
      violationType: validation.sanitized.violationType,
      signals: validation.sanitized.signals,
      source: 'client',
      actionType: validation.sanitized.actionType,
      playerName: validation.sanitized.playerName,
      playerUid: verifiedUid,
      clientIp: getClientIp(req),
      metrics: validation.sanitized.metrics,
    });

    return res.status(200).json({ ok: true });
  });

  // Admin-only status update for confidential anti-cheat reports
  app.post('/api/admin/anticheat/:reportId/status', requireAdminAuth, (req: AdminRequest, res) => {
    const reportId = String(req.params.reportId || '').trim();
    if (!ANTICHEAT_REPORT_ID_PATTERN.test(reportId)) {
      return res.status(400).json({ ok: false, error: '報告IDの形式が不正です。' });
    }
    const existing = antiCheatReportsMap.get(reportId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: '指定された報告が見つかりません。' });
    }
    const rawStatus = String(req.body?.status || '').trim();
    const validStatuses: AntiCheatReportStatus[] = ['open', 'reviewed', 'actioned', 'dismissed'];
    if (!validStatuses.includes(rawStatus as AntiCheatReportStatus)) {
      return res.status(400).json({ ok: false, error: 'ステータス指定が不正です。' });
    }
    const operatorNote = String(req.body?.operatorNote ?? existing.operatorNote)
      .replace(/[\r\n\t<>"'`\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 200);

    existing.status = rawStatus as AntiCheatReportStatus;
    existing.operatorNote = operatorNote;
    existing.updatedAt = new Date().toISOString();
    antiCheatReportsMap.set(reportId, existing);
    persistAntiCheatReports();

    appendAdminAudit(
      req.adminActor || 'admin',
      'ANTICHEAT_REPORT_UPDATED',
      `${reportId} (${existing.playerName}) -> ${existing.status}${operatorNote ? ` / ${operatorNote}` : ''}`
    );

    return res.json({ ok: true, report: existing });
  });

  app.post('/api/admin/cashouts/:cashoutId/decision', requireAdminAuth, (req: AdminRequest, res) => {
    const cashoutId = String(req.params.cashoutId || '').trim();
    if (!CASHOUT_ID_PATTERN.test(cashoutId)) {
      return res.status(400).json({ ok: false, error: '換金申請IDの形式が不正です。' });
    }
    const record = casinoCashouts.get(cashoutId);
    if (!record) {
      return res.status(404).json({ ok: false, error: '換金申請が見つかりませんでした。' });
    }
    const decision = String(req.body?.decision || '').trim();
    if (decision !== 'paid' && decision !== 'rejected') {
      return res.status(400).json({ ok: false, error: 'decision は paid または rejected を指定してください。' });
    }
    const transferId = String(req.body?.transferId || '')
      .replace(/[\r\n\t<>]/g, '')
      .trim()
      .slice(0, 64);
    const adminNote = String(req.body?.adminNote || '')
      .replace(/[\r\n\t<>]/g, '')
      .trim()
      .slice(0, 140);

    record.status = decision;
    record.transferId = transferId || record.transferId;
    record.adminNote = adminNote || null;
    record.processedAt = new Date().toISOString();
    casinoCashouts.set(cashoutId, record);
    persistCasinoCashouts();

    appendAdminAudit(
      req.adminActor || 'admin',
      decision === 'paid' ? 'CASHOUT_PAID' : 'CASHOUT_REJECTED',
      `${cashoutId} (${record.karopayRecipient} / $${record.karopayDollars}) -> ${decision}`
    );
    return res.json({ ok: true, request: record });
  });

  app.post('/api/admin/ops-config', requireAdminAuth, (req: AdminRequest, res) => {
    if (typeof req.body?.announcement === 'string') {
      opsConfig.announcement = req.body.announcement
        .replace(/[\r\n\t<>]/g, ' ')
        .trim()
        .slice(0, 180);
    }
    if (typeof req.body?.cashoutEnabled === 'boolean') {
      opsConfig.cashoutEnabled = req.body.cashoutEnabled;
    }
    opsConfig.updatedAt = new Date().toISOString();
    persistOpsConfig();
    appendAdminAudit(
      req.adminActor || 'admin',
      'OPS_CONFIG_UPDATE',
      `cashoutEnabled=${opsConfig.cashoutEnabled}, announcement="${opsConfig.announcement.slice(0, 50)}"`
    );
    return res.json({ ok: true, opsConfig });
  });

  app.post('/api/admin/billing/:orderId/verify', requireAdminAuth, async (req: AdminRequest, res) => {
    const orderId = String(req.params.orderId || '').trim();
    if (!ORDER_ID_PATTERN.test(orderId)) {
      return res.status(400).json({ ok: false, error: '注文IDの形式が不正です。' });
    }
    const order = billingOrders.get(orderId);
    if (!order) {
      return res.status(404).json({ ok: false, error: '注文が見つかりません。' });
    }
    try {
      const config = getKaroPayServerConfig();
      const useApiKey = order.authMode === 'api_key' && Boolean(config.apiKey);
      const encodedSessionId = encodeURIComponent(order.sessionId);
      const apiRes = useApiKey
        ? await callKaroPayApi(config.apiBase, 'GET', `/api/checkout/sessions/${encodedSessionId}`, {
            apiKey: config.apiKey,
          })
        : await callKaroPayApi(
            config.apiBase,
            'GET',
            `/api/checkout/public/sessions/${encodedSessionId}`
          );
      if (!apiRes.ok) {
        return res.status(502).json({ ok: false, error: 'KaroPay照会に失敗しました。' });
      }
      const session = apiRes.data?.checkoutSession as KaroPayCheckoutSessionPayload | undefined;
      const validStatuses = new Set(['open', 'paying', 'paid', 'expired', 'canceled']);
      if (session?.status && validStatuses.has(session.status)) {
        order.status = session.status as BillingOrderRecord['status'];
      }
      if (session?.payerName) order.payerName = String(session.payerName).slice(0, 48);
      if (session?.transferId) order.transferId = String(session.transferId).slice(0, 64);
      if (session?.paidAt) order.paidAt = String(session.paidAt);
      billingOrders.set(order.orderId, order);
      persistBillingOrders();
      appendAdminAudit(req.adminActor || 'admin', 'BILLING_ADMIN_VERIFY', `${orderId} -> ${order.status}`);
      return res.json({ ok: true, order });
    } catch {
      return res.status(502).json({ ok: false, error: 'KaroPayサーバーへの接続に失敗しました。' });
    }
  });

  // --- Lightweight Google Login Profile API (Protected by Firebase Google Auth) ---
  app.get('/api/profile/me', profileSyncLimiter, requireAuth, (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    const profile = playerProfilesMap.get(uid) || null;
    return res.json({ ok: true, profile });
  });

  app.post('/api/profile/google-sync', profileSyncLimiter, requireAuth, async (req: AuthRequest, res) => {
    const uid = req.user!.uid;
    const email = typeof req.user!.email === 'string' ? req.user!.email.trim().slice(0, 160) : null;
    const googleDisplayName =
      typeof req.user!.name === 'string' && req.user!.name.trim().length > 0
        ? req.user!.name.trim().slice(0, 80)
        : null;

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const recordLogin = Boolean(body.recordLogin);
    let nextRegisteredName: string | null = null;
    if (typeof body.registeredPlayerName === 'string' && body.registeredPlayerName.trim().length > 0) {
      const check = validatePlayerName(body.registeredPlayerName);
      if (!check.valid) {
        return res.status(400).json({ ok: false, error: check.error || 'プレイヤー名が不正です。' });
      }
      nextRegisteredName = check.sanitized;
    }

    const nowIso = new Date().toISOString();
    const existing = playerProfilesMap.get(uid);
    const mergedProfile: ServerGoogleProfileRecord = {
      uid,
      email: email || existing?.email || null,
      googleDisplayName: googleDisplayName || existing?.googleDisplayName || null,
      registeredPlayerName: nextRegisteredName || existing?.registeredPlayerName || null,
      firstLoginAt: existing?.firstLoginAt || nowIso,
      lastLoginAt: nowIso,
      loginCount: existing
        ? recordLogin
          ? existing.loginCount + 1
          : Math.max(1, existing.loginCount)
        : 1,
    };

    playerProfilesMap.set(uid, mergedProfile);
    persistPlayerProfiles();

    // Best-effort sync to Cloud SQL users table (non-fatal if DB unavailable in dev)
    try {
      await getOrCreateUser(
        uid,
        mergedProfile.email || 'adventurer@aetheria.online',
        mergedProfile.registeredPlayerName || mergedProfile.googleDisplayName || '冒険者'
      );
    } catch {
      // JSON profile store already persisted atomically
    }

    return res.json({ ok: true, profile: mergedProfile });
  });

  // --- Cloud SQL Save / Load / Delete API Routes (Protected by Firebase Google Auth) ---
  app.get('/api/saves', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'adventurer@aetheria.online';
      const displayName = req.user!.name || email.split('@')[0];
      await getOrCreateUser(uid, email, displayName);

      const slots = await getUserSaveSlots(uid);
      const shops = await getUserOwnedShops(uid);
      const trades = await getAllOpenTrades();
      res.json({ slots, shops, trades });
    } catch (error: any) {
      console.error('Failed to fetch cloud saves:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch cloud saves' });
    }
  });

  app.post('/api/saves', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'adventurer@aetheria.online';
      const displayName = req.user!.name || email.split('@')[0];
      await getOrCreateUser(uid, email, displayName);

      const {
        slotIndex = 1,
        saveLabel = 'メインセーブ',
        playerJson = '{}',
        materialsJson = '{}',
        journalJson = '{}',
        extraStateJson = '{}',
        level = 18,
        gold = 3500,
        weaponLv = 0,
        labyrinthFloor = 1,
        infiniteFloor = 1,
        fulfillmentPts = 0,
      } = req.body || {};

      const saved = await upsertPlayerSaveSlot({
        uid,
        slotIndex: Number(slotIndex) || 1,
        saveLabel: String(saveLabel || 'メインセーブ'),
        playerJson: typeof playerJson === 'string' ? playerJson : JSON.stringify(playerJson),
        materialsJson: typeof materialsJson === 'string' ? materialsJson : JSON.stringify(materialsJson),
        journalJson: typeof journalJson === 'string' ? journalJson : JSON.stringify(journalJson),
        extraStateJson: typeof extraStateJson === 'string' ? extraStateJson : JSON.stringify(extraStateJson),
        level: Number(level) || 18,
        gold: Number(gold) || 0,
        weaponLv: Number(weaponLv) || 0,
        labyrinthFloor: Number(labyrinthFloor) || 1,
        infiniteFloor: Number(infiniteFloor) || 1,
        fulfillmentPts: Number(fulfillmentPts) || 0,
      });

      const slots = await getUserSaveSlots(uid);
      res.json({ saved, slots });
    } catch (error: any) {
      console.error('Failed to save to Cloud SQL:', error);
      res.status(500).json({ error: error.message || 'Failed to save to Cloud SQL' });
    }
  });

  app.delete('/api/saves/:slotIndex', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const slotIndex = Number(req.params.slotIndex) || 1;
      await deleteSingleSaveSlot(uid, slotIndex);
      const slots = await getUserSaveSlots(uid);
      res.json({ deletedSlot: slotIndex, slots });
    } catch (error: any) {
      console.error('Failed to delete save slot:', error);
      res.status(500).json({ error: error.message || 'Failed to delete save slot' });
    }
  });

  app.delete('/api/saves', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await wipeAllUserDatabaseRecords(uid);
      res.json({ wiped: true, slots: [], shops: [] });
    } catch (error: any) {
      console.error('Failed to wipe database records:', error);
      res.status(500).json({ error: error.message || 'Failed to wipe database records' });
    }
  });

  app.post('/api/shops', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const { ownerName, plotId, shopName, specialty, shopLevel, dailyIncome } = req.body || {};
      const shop = await upsertPlayerShop({
        uid,
        ownerName: String(ownerName || '冒険者'),
        plotId: String(plotId || 'plot_1'),
        shopName: String(shopName || 'エセリア商店'),
        specialty: String(specialty || '総合武具・秘薬'),
        shopLevel: Number(shopLevel) || 1,
        dailyIncome: Number(dailyIncome) || 500,
      });
      const shops = await getUserOwnedShops(uid);
      res.json({ shop, shops });
    } catch (error: any) {
      console.error('Failed to save player shop:', error);
      res.status(500).json({ error: error.message || 'Failed to save player shop' });
    }
  });

  // ============================================================================
  // LIVE P2P TRADE & AUCTION HOUSE EXCHANGE STORE (Atomic File Persistence)
  // ============================================================================
  const EXCHANGE_STORE_PATH = path.resolve(__dirname, 'data', 'market-exchange.json');
  const EXCHANGE_ID_REGEX = /^[a-zA-Z0-9_-]{3,80}$/;
  const ALLOWED_EQUIP_SLOTS = new Set(['weapon', 'head', 'chest', 'legs', 'boots', 'accessory']);

  interface ServerExchangeTradeRecord {
    id: string;
    sellerName: string;
    sellerKey: string;
    item: Record<string, unknown>;
    priceGold: number;
    priceShards: number;
    desc: string;
    createdAt: number;
    status: 'open' | 'completed' | 'cancelled';
  }

  interface ServerAuctionRecord {
    id: string;
    kind: 'equipment' | 'material';
    sellerName: string;
    sellerKey: string;
    item?: Record<string, unknown>;
    materialName?: string;
    materialQuantity?: number;
    startPriceGold: number;
    currentBidGold: number;
    minBidIncrement: number;
    buyoutPriceGold: number;
    bidCount: number;
    highestBidderName: string | null;
    highestBidderKey: string | null;
    bidHistory: Array<{ bidderName: string; bidderKey: string; amount: number; at: number }>;
    createdAt: number;
    endsAt: number;
    status: 'active' | 'sold' | 'expired' | 'cancelled';
    settledByWinner?: boolean;
    settledBySeller?: boolean;
    isNpcListing?: boolean;
    desc: string;
  }

  interface ServerExchangeStore {
    trades: ServerExchangeTradeRecord[];
    auctions: ServerAuctionRecord[];
  }

  const sanitizeExchangeText = (val: unknown, maxLen: number): string =>
    String(val ?? '')
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .trim()
      .slice(0, maxLen);

  const sanitizeActorKey = (val: unknown): string => {
    const clean = String(val ?? '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64);
    return clean.length >= 3 ? clean : '';
  };

  const sanitizeEquipObject = (raw: unknown): Record<string, unknown> | null => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const obj = raw as Record<string, unknown>;
    const slot = String(obj.slot || '');
    if (!ALLOWED_EQUIP_SLOTS.has(slot)) return null;
    const id = sanitizeExchangeText(obj.id, 64);
    const baseName = sanitizeExchangeText(obj.baseName, 60);
    const rarity = sanitizeExchangeText(obj.rarity, 20);
    if (!id || !baseName || !rarity) return null;
    return {
      id,
      slot,
      rarity,
      baseName,
      atkBonus: Math.max(0, Math.min(50000, Math.floor(Number(obj.atkBonus) || 0))),
      critBonus: Math.max(0, Math.min(100, Math.floor(Number(obj.critBonus) || 0))),
      maxHpBonus: Math.max(0, Math.min(200000, Math.floor(Number(obj.maxHpBonus) || 0))),
      maxMpBonus: Math.max(0, Math.min(100000, Math.floor(Number(obj.maxMpBonus) || 0))),
      sellValue: Math.max(0, Math.min(5000000, Math.floor(Number(obj.sellValue) || 100))),
      obtainedFrom: sanitizeExchangeText(obj.obtainedFrom || '取引所', 48),
      enchants: Array.isArray(obj.enchants)
        ? obj.enchants.slice(0, 4).map((e: any) => ({
            id: sanitizeExchangeText(e?.id || 'enc', 32),
            name: sanitizeExchangeText(e?.name || '刻印', 32),
            atkBonus: Math.max(0, Math.min(5000, Math.floor(Number(e?.atkBonus) || 0))),
            critBonus: Math.max(0, Math.min(50, Math.floor(Number(e?.critBonus) || 0))),
            maxHpBonus: Math.max(0, Math.min(50000, Math.floor(Number(e?.maxHpBonus) || 0))),
            maxMpBonus: Math.max(0, Math.min(50000, Math.floor(Number(e?.maxMpBonus) || 0))),
          }))
        : [],
    };
  };

  const loadExchangeStore = (): ServerExchangeStore => {
    try {
      if (fs.existsSync(EXCHANGE_STORE_PATH)) {
        const parsed = JSON.parse(fs.readFileSync(EXCHANGE_STORE_PATH, 'utf-8'));
        return {
          trades: Array.isArray(parsed?.trades) ? parsed.trades.slice(0, 120) : [],
          auctions: Array.isArray(parsed?.auctions) ? parsed.auctions.slice(0, 120) : [],
        };
      }
    } catch (err) {
      console.error('Failed to read market-exchange.json:', err);
    }
    return { trades: [], auctions: [] };
  };

  let exchangeStore: ServerExchangeStore = loadExchangeStore();

  const persistExchangeStore = () => {
    try {
      const dir = path.dirname(EXCHANGE_STORE_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const tmp = `${EXCHANGE_STORE_PATH}.tmp`;
      fs.writeFileSync(
        tmp,
        JSON.stringify(
          {
            trades: exchangeStore.trades.slice(0, 120),
            auctions: exchangeStore.auctions.slice(0, 120),
          },
          null,
          2
        ),
        'utf-8'
      );
      fs.renameSync(tmp, EXCHANGE_STORE_PATH);
    } catch (err) {
      console.error('Failed to persist market-exchange.json:', err);
    }
  };

  const computeServerMinIncrement = (price: number): number => {
    if (price < 1000) return 50;
    if (price < 5000) return 150;
    if (price < 20000) return 500;
    return 1000;
  };

  app.get('/api/exchange/state', exchangeReadLimiter, (_req, res) => {
    const now = Date.now();
    let changed = false;
    for (const auc of exchangeStore.auctions) {
      if (auc.status === 'active' && now >= auc.endsAt) {
        auc.status = auc.bidCount > 0 ? 'sold' : 'expired';
        changed = true;
      }
    }
    if (changed) persistExchangeStore();
    const openTrades = exchangeStore.trades.filter((t) => t.status === 'open');
    const visibleAuctions = exchangeStore.auctions.filter(
      (a) => a.status !== 'cancelled' && !(a.settledByWinner && a.settledBySeller)
    );
    res.json({ trades: openTrades, auctions: visibleAuctions, serverNow: now });
  });

  app.post('/api/exchange/trades', exchangeWriteLimiter, (req, res) => {
    const body = req.body || {};
    const sellerKey = sanitizeActorKey(body.sellerKey);
    const sellerName = sanitizeExchangeText(body.sellerName || '冒険者', 36);
    const item = sanitizeEquipObject(body.item);
    const priceGold = Math.floor(Number(body.priceGold) || 0);
    const priceShards = Math.floor(Number(body.priceShards) || 0);
    if (!sellerKey || !item || priceGold < 100 || priceGold > 9_999_999 || priceShards < 0 || priceShards > 9999) {
      return res.status(400).json({ error: 'Invalid trade listing payload' });
    }
    const requestedId =
      typeof body.id === 'string' && EXCHANGE_ID_REGEX.test(body.id) ? body.id : null;
    const existingTrade = requestedId ? exchangeStore.trades.find((t) => t.id === requestedId) : undefined;
    if (existingTrade && existingTrade.sellerKey !== sellerKey) {
      return res.status(409).json({ error: 'Listing ID conflict' });
    }
    const id = requestedId || `tr_srv_${Date.now()}_${randomBytes(3).toString('hex')}`;
    const record: ServerExchangeTradeRecord = {
      id,
      sellerName,
      sellerKey,
      item,
      priceGold,
      priceShards,
      desc: sanitizeExchangeText(body.desc || `${sellerName}が出品した装備`, 120),
      createdAt: Date.now(),
      status: 'open',
    };
    exchangeStore.trades = [record, ...exchangeStore.trades.filter((t) => t.id !== id)].slice(0, 120);
    persistExchangeStore();
    res.json({ trade: record, trades: exchangeStore.trades.filter((t) => t.status === 'open') });
  });

  app.post('/api/exchange/trades/:id/complete', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const buyerKey = sanitizeActorKey(req.body?.buyerKey);
    if (!EXCHANGE_ID_REGEX.test(id) || !buyerKey) {
      return res.status(400).json({ error: 'Invalid trade completion request' });
    }
    const trade = exchangeStore.trades.find((t) => t.id === id);
    if (!trade) {
      return res.json({ ok: true, trades: exchangeStore.trades.filter((t) => t.status === 'open') });
    }
    if (trade.status !== 'open') {
      return res.status(409).json({ error: 'Trade is already closed' });
    }
    if (trade.sellerKey === buyerKey) {
      return res.status(400).json({ error: 'Cannot purchase your own trade listing' });
    }
    trade.status = 'completed';
    persistExchangeStore();
    res.json({ ok: true, trades: exchangeStore.trades.filter((t) => t.status === 'open') });
  });

  app.post('/api/exchange/trades/:id/cancel', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const sellerKey = sanitizeActorKey(req.body?.sellerKey);
    if (!EXCHANGE_ID_REGEX.test(id) || !sellerKey) {
      return res.status(400).json({ error: 'Invalid trade cancel request' });
    }
    const trade = exchangeStore.trades.find((t) => t.id === id);
    if (!trade) {
      return res.json({ ok: true, trades: exchangeStore.trades.filter((t) => t.status === 'open') });
    }
    if (trade.sellerKey !== sellerKey) {
      return res.status(403).json({ error: 'Not owner of this trade listing' });
    }
    trade.status = 'cancelled';
    persistExchangeStore();
    res.json({ ok: true, trades: exchangeStore.trades.filter((t) => t.status === 'open') });
  });

  app.post('/api/exchange/auctions', exchangeWriteLimiter, (req, res) => {
    const body = req.body || {};
    const sellerKey = sanitizeActorKey(body.sellerKey);
    const sellerName = sanitizeExchangeText(body.sellerName || '冒険者', 36);
    const kind = body.kind === 'material' ? 'material' : 'equipment';
    const startPriceGold = Math.floor(Number(body.startPriceGold) || 0);
    const buyoutPriceGold = Math.floor(Number(body.buyoutPriceGold) || 0);
    const durationMinutes = Math.max(5, Math.min(240, Math.floor(Number(body.durationMinutes) || 30)));
    const minInc = computeServerMinIncrement(startPriceGold);

    if (
      !sellerKey ||
      startPriceGold < 100 ||
      startPriceGold > 9_999_999 ||
      buyoutPriceGold < startPriceGold + minInc ||
      buyoutPriceGold > 9_999_999
    ) {
      return res.status(400).json({ error: 'Invalid auction price parameters' });
    }

    let item: Record<string, unknown> | undefined;
    let materialName: string | undefined;
    let materialQuantity: number | undefined;

    if (kind === 'equipment') {
      const sanitized = sanitizeEquipObject(body.item);
      if (!sanitized) return res.status(400).json({ error: 'Invalid equipment item' });
      item = sanitized;
    } else {
      materialName = sanitizeExchangeText(body.materialName, 48);
      materialQuantity = Math.floor(Number(body.materialQuantity) || 0);
      if (!materialName || materialQuantity < 1 || materialQuantity > 99) {
        return res.status(400).json({ error: 'Invalid material auction payload' });
      }
    }

    const now = Date.now();
    const requestedId =
      typeof body.id === 'string' && EXCHANGE_ID_REGEX.test(body.id) ? body.id : null;
    const existingAuc = requestedId ? exchangeStore.auctions.find((a) => a.id === requestedId) : undefined;
    if (existingAuc && existingAuc.sellerKey !== sellerKey) {
      return res.status(409).json({ error: 'Auction ID conflict' });
    }
    const id = requestedId || `auc_srv_${now}_${randomBytes(3).toString('hex')}`;
    const record: ServerAuctionRecord = {
      id,
      kind,
      sellerName,
      sellerKey,
      item,
      materialName,
      materialQuantity,
      startPriceGold,
      currentBidGold: startPriceGold,
      minBidIncrement: minInc,
      buyoutPriceGold,
      bidCount: 0,
      highestBidderName: null,
      highestBidderKey: null,
      bidHistory: [],
      createdAt: now,
      endsAt: now + durationMinutes * 60 * 1000,
      status: 'active',
      isNpcListing: false,
      desc: sanitizeExchangeText(body.desc || `${sellerName}のオークション出品`, 120),
    };
    exchangeStore.auctions = [record, ...exchangeStore.auctions.filter((a) => a.id !== id)].slice(0, 120);
    persistExchangeStore();
    res.json({ auction: record });
  });

  app.post('/api/exchange/auctions/:id/bid', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const bidderKey = sanitizeActorKey(req.body?.bidderKey);
    const bidderName = sanitizeExchangeText(req.body?.bidderName || '冒険者', 36);
    const bidAmount = Math.floor(Number(req.body?.bidAmount) || 0);
    if (!EXCHANGE_ID_REGEX.test(id) || !bidderKey || bidAmount < 100 || bidAmount > 9_999_999) {
      return res.status(400).json({ error: 'Invalid bid payload' });
    }
    const auc = exchangeStore.auctions.find((a) => a.id === id);
    if (!auc) return res.json({ ok: true });
    const now = Date.now();
    if (auc.status !== 'active' || now >= auc.endsAt) {
      return res.status(409).json({ error: 'Auction already ended' });
    }
    if (auc.sellerKey === bidderKey) {
      return res.status(400).json({ error: 'Cannot bid on your own auction' });
    }
    const minNext = auc.bidCount === 0 ? auc.startPriceGold : Math.min(auc.buyoutPriceGold, auc.currentBidGold + auc.minBidIncrement);
    if (bidAmount < minNext) {
      return res.status(400).json({ error: `Bid must be at least ${minNext}` });
    }
    if (bidAmount >= auc.buyoutPriceGold) {
      auc.currentBidGold = auc.buyoutPriceGold;
      auc.bidCount += 1;
      auc.highestBidderName = bidderName;
      auc.highestBidderKey = bidderKey;
      auc.status = 'sold';
      auc.settledByWinner = true;
      auc.endsAt = now;
      auc.bidHistory = [{ bidderName: `${bidderName}（即決）`, bidderKey, amount: auc.buyoutPriceGold, at: now }, ...auc.bidHistory].slice(0, 12);
    } else {
      auc.currentBidGold = bidAmount;
      auc.minBidIncrement = computeServerMinIncrement(bidAmount);
      auc.bidCount += 1;
      auc.highestBidderName = bidderName;
      auc.highestBidderKey = bidderKey;
      if (auc.endsAt - now < 60_000) auc.endsAt = now + 60_000;
      auc.bidHistory = [{ bidderName, bidderKey, amount: bidAmount, at: now }, ...auc.bidHistory].slice(0, 12);
    }
    persistExchangeStore();
    res.json({ ok: true, auction: auc });
  });

  app.post('/api/exchange/auctions/:id/buyout', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const buyerKey = sanitizeActorKey(req.body?.buyerKey);
    const buyerName = sanitizeExchangeText(req.body?.buyerName || '冒険者', 36);
    if (!EXCHANGE_ID_REGEX.test(id) || !buyerKey) {
      return res.status(400).json({ error: 'Invalid buyout request' });
    }
    const auc = exchangeStore.auctions.find((a) => a.id === id);
    if (!auc) return res.json({ ok: true });
    const now = Date.now();
    if (auc.status !== 'active' || now >= auc.endsAt) {
      return res.status(409).json({ error: 'Auction already ended' });
    }
    if (auc.sellerKey === buyerKey) {
      return res.status(400).json({ error: 'Cannot buyout your own auction' });
    }
    auc.currentBidGold = auc.buyoutPriceGold;
    auc.bidCount += 1;
    auc.highestBidderName = buyerName;
    auc.highestBidderKey = buyerKey;
    auc.status = 'sold';
    auc.settledByWinner = true;
    auc.endsAt = now;
    auc.bidHistory = [{ bidderName: `${buyerName}（即決）`, bidderKey: buyerKey, amount: auc.buyoutPriceGold, at: now }, ...auc.bidHistory].slice(0, 12);
    persistExchangeStore();
    res.json({ ok: true, auction: auc });
  });

  app.post('/api/exchange/auctions/:id/cancel', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const sellerKey = sanitizeActorKey(req.body?.sellerKey);
    if (!EXCHANGE_ID_REGEX.test(id) || !sellerKey) {
      return res.status(400).json({ error: 'Invalid auction cancel request' });
    }
    const auc = exchangeStore.auctions.find((a) => a.id === id);
    if (!auc) return res.json({ ok: true });
    if (auc.sellerKey !== sellerKey) {
      return res.status(403).json({ error: 'Not owner of this auction' });
    }
    if (auc.status !== 'active' || auc.bidCount > 0) {
      return res.status(409).json({ error: 'Cannot cancel an auction that has bids or already ended' });
    }
    auc.status = 'cancelled';
    auc.settledBySeller = true;
    persistExchangeStore();
    res.json({ ok: true, auction: auc });
  });

  app.post('/api/exchange/auctions/:id/settle', exchangeWriteLimiter, (req, res) => {
    const id = String(req.params.id || '');
    const actorKey = sanitizeActorKey(req.body?.actorKey);
    if (!EXCHANGE_ID_REGEX.test(id) || !actorKey) {
      return res.status(400).json({ error: 'Invalid settle request' });
    }
    const auc = exchangeStore.auctions.find((a) => a.id === id);
    if (!auc) return res.json({ ok: true });
    const now = Date.now();
    if (auc.status === 'active' && now >= auc.endsAt) {
      auc.status = auc.bidCount > 0 ? 'sold' : 'expired';
    }
    if (auc.status === 'active' || auc.status === 'cancelled') {
      return res.status(409).json({ error: 'Auction is not ready for settlement' });
    }
    if (auc.highestBidderKey === actorKey) auc.settledByWinner = true;
    if (auc.sellerKey === actorKey) auc.settledBySeller = true;
    persistExchangeStore();
    res.json({ ok: true, auction: auc });
  });

  app.get('/api/trades', requireAuth, async (_req: AuthRequest, res) => {
    try {
      const trades = await getAllOpenTrades();
      res.json({ trades });
    } catch (error: any) {
      console.error('Failed to fetch trades:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch trades' });
    }
  });

  app.post('/api/trades', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const body = req.body || {};
      const rawItem = body.offeredItemJson ?? body.itemJson;
      const goldVal = Math.max(100, Math.min(9_999_999, Math.floor(Number(body.requestedGold ?? body.priceGold) || 500)));
      const shardsVal = Math.max(0, Math.min(9999, Math.floor(Number(body.requestedShards ?? body.priceShards) || 0)));
      if (!rawItem) {
        return res.status(400).json({ error: 'Missing offered item payload' });
      }
      const created = await createTradeListing({
        uid,
        traderName: sanitizeExchangeText(body.traderName || '冒険者', 36),
        offeredItemJson:
          typeof rawItem === 'string' ? rawItem : JSON.stringify(rawItem),
        requestedGold: goldVal,
        requestedShards: shardsVal,
      });
      const trades = await getAllOpenTrades();
      res.json({ created, trades });
    } catch (error: any) {
      console.error('Failed to post trade:', error);
      res.status(500).json({ error: error.message || 'Failed to post trade' });
    }
  });

  app.post('/api/trades/:id/complete', requireAuth, async (req: AuthRequest, res) => {
    try {
      const tradeId = Number(req.params.id);
      if (!Number.isInteger(tradeId) || tradeId <= 0) {
        const trades = await getAllOpenTrades();
        return res.json({ trades });
      }
      await completeTradeListing(tradeId);
      const trades = await getAllOpenTrades();
      res.json({ trades });
    } catch (error: any) {
      console.error('Failed to complete trade:', error);
      res.status(500).json({ error: error.message || 'Failed to complete trade' });
    }
  });

  wss.on('connection', (ws: WebSocket, request: http.IncomingMessage) => {
    const peerId = 'adv_' + Math.random().toString(36).substring(2, 9);
    const wsClientIp =
      String(request.headers['x-forwarded-for'] || '')
        .split(',')[0]
        .trim() ||
      request.socket.remoteAddress ||
      'unknown';
    let initialRoom = 'world-1';
    try {
      const reqUrl = new URL(request.url || '/ws', 'http://localhost');
      initialRoom = sanitizeRoomId(reqUrl.searchParams.get('room'));
    } catch {}

    const initialPeer: PeerState = {
      id: peerId,
      roomId: initialRoom,
      name: '冒険者',
      level: 1,
      title: 'エセリアの旅人',
      job: '冒険者',
      x: 0,
      y: 0,
      z: 4,
      rotation: 3.14,
      zone: 'overworld',
      labyrinthFloor: 1,
      infiniteFloor: 1,
      hp: 500,
      maxHp: 500,
      updatedAt: Date.now(),
    };
    peers.set(peerId, initialPeer);
    peerSockets.set(peerId, ws);
    peerWsGuards.set(peerId, new RapidInputGuard());

    // Send initial authoritative room snapshot to connecting client
    ws.send(
      JSON.stringify({
        type: 'init',
        selfId: peerId,
        roomId: initialRoom,
        peers: getPeersInRoom(initialRoom, peerId),
        bossState: roomBossStates.get(initialRoom) || null,
      })
    );

    // Notify room peers about newly arrived adventurer
    broadcastToRoom(
      initialRoom,
      {
        type: 'peer:joined',
        peer: serializePeerForWire(initialPeer),
      },
      peerId
    );

    let rateWindowStart = Date.now();
    let rateMsgCount = 0;

    ws.on('message', (raw) => {
      try {
        const now = Date.now();
        if (now - rateWindowStart >= 1000) {
          rateWindowStart = now;
          rateMsgCount = 0;
        }
        rateMsgCount += 1;
        if (rateMsgCount > WS_OPTIMIZATION_CONSTANTS.MAX_MESSAGES_PER_SEC) {
          return;
        }

        const packet = JSON.parse(raw.toString());
        if (!packet || typeof packet !== 'object') return;
        const curPeer = peers.get(peerId);
        if (!curPeer) return;

        const msgType = packet.t || packet.type;

        if (msgType === 'ping' || msgType === 'p') {
          curPeer.updatedAt = now;
          ws.send(
            JSON.stringify({
              type: 'pong',
              sentAt: Number(packet.sentAt ?? packet.ts) || now,
              roomId: curPeer.roomId,
              onlineCount: countPeersInRoom(curPeer.roomId),
            })
          );
          return;
        }

        if (msgType === 'join') {
          const prevRoom = curPeer.roomId;
          const nextRoom = sanitizeRoomId(packet.roomId);
          const updatedPeer: PeerState = {
            ...curPeer,
            roomId: nextRoom,
            name: String(packet.name || curPeer.name).slice(0, 24),
            level: Math.max(1, Math.min(9999, Math.floor(Number(packet.level) || curPeer.level))),
            title: String(packet.title || curPeer.title).slice(0, 32),
            job: String(packet.job || curPeer.job).slice(0, 20),
            x: Number.isFinite(Number(packet.x)) ? quantizeCoord(Number(packet.x)) : curPeer.x,
            y: Number.isFinite(Number(packet.y)) ? quantizeCoord(Number(packet.y)) : curPeer.y,
            z: Number.isFinite(Number(packet.z)) ? quantizeCoord(Number(packet.z)) : curPeer.z,
            rotation: Number.isFinite(Number(packet.rotation))
              ? quantizeRotation(Number(packet.rotation))
              : curPeer.rotation,
            zone: decodeZoneCode(packet.zone),
            labyrinthFloor: Math.max(1, Math.min(999, Math.floor(Number(packet.labyrinthFloor) || 1))),
            infiniteFloor: Math.max(1, Math.min(9999, Math.floor(Number(packet.infiniteFloor) || 1))),
            hp: Math.max(0, Math.min(99999999, Math.round(Number(packet.hp) || curPeer.hp))),
            maxHp: Math.max(1, Math.min(99999999, Math.round(Number(packet.maxHp) || curPeer.maxHp))),
            updatedAt: now,
          };
          peers.set(peerId, updatedPeer);

          if (prevRoom !== nextRoom) {
            clearPeerFromDirtyQueues(prevRoom, peerId);
            broadcastToRoom(prevRoom, {
              type: 'peer:left',
              peerId,
              name: updatedPeer.name,
            });
          }

          ws.send(
            JSON.stringify({
              type: 'init',
              selfId: peerId,
              roomId: nextRoom,
              peers: getPeersInRoom(nextRoom, peerId),
              bossState: roomBossStates.get(nextRoom) || null,
            })
          );

          broadcastToRoom(
            nextRoom,
            {
              type: 'peer:joined',
              peer: serializePeerForWire(updatedPeer),
            },
            peerId
          );
          return;
        }

        // Compact delta sync (`t: 's'`) AND backwards-compatible legacy `type: 'sync'`
        if (msgType === 's' || msgType === 'sync') {
          const isCompact = msgType === 's';
          const nextName =
            (isCompact ? packet.n : packet.name) !== undefined
              ? String(isCompact ? packet.n : packet.name).slice(0, 24) || curPeer.name
              : curPeer.name;
          const rawLevel = isCompact ? packet.lv : packet.level;
          const nextLevel =
            rawLevel !== undefined && Number.isFinite(Number(rawLevel))
              ? Math.max(1, Math.min(9999, Math.floor(Number(rawLevel))))
              : curPeer.level;
          const rawTitle = isCompact ? packet.ti : packet.title;
          const nextTitle =
            rawTitle !== undefined ? String(rawTitle).slice(0, 32) : curPeer.title;
          const rawJob = isCompact ? packet.j : packet.job;
          const nextJob =
            rawJob !== undefined ? String(rawJob).slice(0, 20) || curPeer.job : curPeer.job;
          const rawX = packet.x;
          const rawY = packet.y;
          const rawZ = packet.z;
          const rawRot = isCompact ? packet.r : packet.rotation;
          const nextX =
            rawX !== undefined && Number.isFinite(Number(rawX))
              ? quantizeCoord(Number(rawX))
              : curPeer.x;
          const nextY =
            rawY !== undefined && Number.isFinite(Number(rawY))
              ? quantizeCoord(Number(rawY))
              : curPeer.y;
          const nextZ =
            rawZ !== undefined && Number.isFinite(Number(rawZ))
              ? quantizeCoord(Number(rawZ))
              : curPeer.z;
          const nextRot =
            rawRot !== undefined && Number.isFinite(Number(rawRot))
              ? quantizeRotation(Number(rawRot))
              : curPeer.rotation;
          const rawZone = isCompact ? packet.zn : packet.zone;
          const nextZone = rawZone !== undefined ? decodeZoneCode(rawZone) : curPeer.zone;
          const rawLabFloor = isCompact ? packet.lf : packet.labyrinthFloor;
          const nextLabFloor =
            rawLabFloor !== undefined && Number.isFinite(Number(rawLabFloor))
              ? Math.max(1, Math.min(999, Math.floor(Number(rawLabFloor))))
              : curPeer.labyrinthFloor;
          const rawInfFloor = isCompact ? packet.if : packet.infiniteFloor;
          const nextInfFloor =
            rawInfFloor !== undefined && Number.isFinite(Number(rawInfFloor))
              ? Math.max(1, Math.min(9999, Math.floor(Number(rawInfFloor))))
              : curPeer.infiniteFloor;
          const rawHp = packet.hp;
          const nextHp =
            rawHp !== undefined && Number.isFinite(Number(rawHp))
              ? Math.max(0, Math.min(99999999, Math.round(Number(rawHp))))
              : curPeer.hp;
          const rawMaxHp = isCompact ? packet.mhp : packet.maxHp;
          const nextMaxHp =
            rawMaxHp !== undefined && Number.isFinite(Number(rawMaxHp))
              ? Math.max(1, Math.min(99999999, Math.round(Number(rawMaxHp))))
              : curPeer.maxHp;

          const moved =
            nextX !== curPeer.x ||
            nextY !== curPeer.y ||
            nextZ !== curPeer.z ||
            nextRot !== curPeer.rotation;

          const metaPatch: CompactPeerMetaPatch = { id: peerId };
          let hasMetaChange = false;
          if (nextName !== curPeer.name) {
            metaPatch.n = nextName;
            hasMetaChange = true;
          }
          if (nextLevel !== curPeer.level) {
            metaPatch.lv = nextLevel;
            hasMetaChange = true;
          }
          if (nextTitle !== curPeer.title) {
            metaPatch.ti = nextTitle;
            hasMetaChange = true;
          }
          if (nextJob !== curPeer.job) {
            metaPatch.j = nextJob;
            hasMetaChange = true;
          }
          if (nextZone !== curPeer.zone) {
            metaPatch.zn = encodeZoneCode(nextZone);
            hasMetaChange = true;
          }
          if (nextLabFloor !== curPeer.labyrinthFloor) {
            metaPatch.lf = nextLabFloor;
            hasMetaChange = true;
          }
          if (nextInfFloor !== curPeer.infiniteFloor) {
            metaPatch.if = nextInfFloor;
            hasMetaChange = true;
          }
          if (nextHp !== curPeer.hp) {
            metaPatch.hp = nextHp;
            hasMetaChange = true;
          }
          if (nextMaxHp !== curPeer.maxHp) {
            metaPatch.mhp = nextMaxHp;
            hasMetaChange = true;
          }

          const updatedPeer: PeerState = {
            ...curPeer,
            name: nextName,
            level: nextLevel,
            title: nextTitle,
            job: nextJob,
            x: nextX,
            y: nextY,
            z: nextZ,
            rotation: nextRot,
            zone: nextZone,
            labyrinthFloor: nextLabFloor,
            infiniteFloor: nextInfFloor,
            hp: nextHp,
            maxHp: nextMaxHp,
            updatedAt: now,
          };
          peers.set(peerId, updatedPeer);

          if (moved || nextZone !== curPeer.zone || nextLabFloor !== curPeer.labyrinthFloor) {
            queuePeerDirtyMove(curPeer.roomId, peerId);
          }
          if (hasMetaChange) {
            queuePeerDirtyMeta(curPeer.roomId, peerId, metaPatch);
          }
        } else if (msgType === 'action') {
          curPeer.updatedAt = now;
          const wsGuard = peerWsGuards.get(peerId);
          if (wsGuard) {
            const wsCheck = wsGuard.recordInput('ws_action', true, now);
            if (wsCheck.report) {
              const mergedSignals: AntiCheatSignalCode[] =
                wsCheck.report.violationType === 'rate_limit_exceeded'
                  ? Array.from(new Set([...wsCheck.report.signals, 'server_ws_rate_exceeded']))
                  : wsCheck.report.signals;
              appendAntiCheatReport({
                violationType: wsCheck.report.violationType,
                signals: mergedSignals,
                source: 'server_ws',
                actionType: 'ws_action',
                playerName: curPeer.name || '冒険者',
                playerUid: null,
                clientIp: wsClientIp,
                metrics: wsCheck.report.metrics,
              });
            }
            if (!wsCheck.allowed) {
              // Silently drop excess rapid actions beyond 200 / 5s without informing client
              return;
            }
          }
          const ax = Number.isFinite(Number(packet.x)) ? quantizeCoord(Number(packet.x)) : curPeer.x;
          const ay = Number.isFinite(Number(packet.y)) ? quantizeCoord(Number(packet.y)) : curPeer.y;
          const az = Number.isFinite(Number(packet.z)) ? quantizeCoord(Number(packet.z)) : curPeer.z;
          const payload = JSON.stringify({
            type: 'peer:action',
            peerId,
            x: ax,
            y: ay,
            z: az,
            colorHex: Number(packet.colorHex) || 0x38bdf8,
            radius: Math.min(18, Math.max(2, Math.round((Number(packet.radius) || 5) * 10) / 10)),
          });
          // Interest-filter skill VFX by zone, labyrinth floor, and spatial proximity
          peers.forEach((recipient) => {
            if (recipient.roomId !== curPeer.roomId || recipient.id === peerId) return;
            if (!shouldSendActionToRecipient(curPeer, recipient, ax, az)) return;
            const sock = peerSockets.get(recipient.id);
            if (sock && sock.readyState === WebSocket.OPEN) {
              sock.send(payload);
            }
          });
        } else if (msgType === 'emote') {
          curPeer.updatedAt = now;
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'peer:emote',
              peerId,
              name: curPeer.name,
              label: String(packet.label || '').slice(0, 40),
              cmd: String(packet.cmd || '').slice(0, 16),
            },
            peerId
          );
        } else if (msgType === 'chat') {
          curPeer.updatedAt = now;
          const text = String(packet.text || '').trim().slice(0, 200);
          if (!text) return;
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'chat',
              id: String(packet.id || `chat_${now}_${peerId}`),
              channel: packet.channel || 'world',
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              text,
              peerId,
            },
            peerId
          );
        } else if (msgType === 'pin') {
          curPeer.updatedAt = now;
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'pin',
              id: String(packet.id || `pin_${now}`),
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              x: quantizeCoord(Number(packet.x) || 0),
              z: quantizeCoord(Number(packet.z) || 0),
              inLabyrinth: Boolean(packet.inLabyrinth),
              expiresAt: Number(packet.expiresAt) || now + 12000,
            },
            peerId
          );
        } else if (msgType === 'coop_boss_hit') {
          curPeer.updatedAt = now;
          const bossName = String(packet.bossName || 'ボス').slice(0, 48);
          const damage = Math.max(0, Math.min(500000, Math.round(Number(packet.damage) || 0)));
          const maxHp = Math.max(100, Number(packet.maxHp) || 5000);
          const isRaidBoss = Boolean(packet.isRaidBoss);
          const existing = roomBossStates.get(curPeer.roomId);
          const baseHp =
            existing && existing.bossName === bossName && existing.hp > 0
              ? existing.hp
              : Number.isFinite(Number(packet.bossHp))
              ? Math.max(0, Number(packet.bossHp))
              : maxHp;
          const nextHp = Math.max(0, baseHp - damage);
          const nextState: RoomBossState = {
            bossName,
            hp: nextHp,
            maxHp: Math.max(maxHp, existing?.maxHp || maxHp),
            isRaidBoss,
            updatedAt: now,
          };
          roomBossStates.set(curPeer.roomId, nextState);

          // Flush immediately on boss defeat; otherwise coalesce rapid hits inside 120ms window
          if (nextHp === 0) {
            pendingBossSyncs.delete(curPeer.roomId);
            broadcastToRoom(
              curPeer.roomId,
              {
                type: 'boss_sync',
                peerId,
                attackerName: curPeer.name,
                bossName,
                damage,
                hp: 0,
                maxHp: nextState.maxHp,
                isRaidBoss,
              },
              peerId
            );
          } else {
            const prevPending = pendingBossSyncs.get(curPeer.roomId);
            const accumulatedDamage =
              prevPending && prevPending.bossName === bossName
                ? prevPending.damage + damage
                : damage;
            pendingBossSyncs.set(curPeer.roomId, {
              peerId,
              attackerName: curPeer.name,
              bossName,
              damage: accumulatedDamage,
              hp: nextState.hp,
              maxHp: nextState.maxHp,
              isRaidBoss,
            });
          }
        } else if (msgType === 'party_invite') {
          curPeer.updatedAt = now;
          const targetId = String(packet.targetPeerId || '');
          const targetSocket = peerSockets.get(targetId);
          const payload = {
            type: 'party_invite',
            fromPeerId: peerId,
            fromName: curPeer.name,
            fromLevel: curPeer.level,
            roomId: curPeer.roomId,
            zone: curPeer.zone,
            x: quantizeCoord(curPeer.x),
            z: quantizeCoord(curPeer.z),
          };
          if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
            targetSocket.send(JSON.stringify(payload));
          }
        } else if (msgType === 'coop_callout') {
          curPeer.updatedAt = now;
          const stampId = String(packet.stampId || 'boss_found').slice(0, 24);
          const label = String(packet.label || '集合！').slice(0, 32);
          const text = String(packet.text || label).slice(0, 140);
          const includeWarp = Boolean(packet.includeWarp);
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'peer:callout',
              id: `callout_${now}_${peerId}`,
              peerId,
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              stampId,
              label,
              text,
              includeWarp,
              x: Number.isFinite(Number(packet.x)) ? quantizeCoord(Number(packet.x)) : curPeer.x,
              z: Number.isFinite(Number(packet.z)) ? quantizeCoord(Number(packet.z)) : curPeer.z,
              zone: sanitizeZone(packet.zone || curPeer.zone),
              labyrinthFloor: Number(packet.labyrinthFloor) || curPeer.labyrinthFloor,
              infiniteFloor: Number(packet.infiniteFloor) || curPeer.infiniteFloor,
            },
            peerId
          );
        }
      } catch {}
    });

    ws.on('close', () => {
      const leaving = peers.get(peerId);
      if (leaving) {
        clearPeerFromDirtyQueues(leaving.roomId, peerId);
      }
      peers.delete(peerId);
      peerSockets.delete(peerId);
      peerWsGuards.delete(peerId);
      if (leaving) {
        broadcastToRoom(leaving.roomId, {
          type: 'peer:left',
          peerId,
          name: leaving.name,
        });
      }
    });
  });

  // Explicitly serve core PWA icons & manifest with exact Content-Type in both dev and production
  // so Bubblewrap/TWA crawlers never receive SPA text/html fallbacks.
  const pwaStaticAssets: Record<string, string> = {
    '/manifest.json': 'application/json; charset=utf-8',
    '/pwa-192x192.png': 'image/png',
    '/pwa-512x512.png': 'image/png',
    '/pwa-maskable-512x512.png': 'image/png',
    '/apple-touch-icon.png': 'image/png',
    '/icon.svg': 'image/svg+xml',
  };
  for (const [routePath, contentType] of Object.entries(pwaStaticAssets)) {
    app.get(routePath, (_req, res, next) => {
      const fileName = routePath.slice(1);
      const candidates =
        process.env.NODE_ENV === 'production'
          ? [path.join(__dirname, 'dist', fileName), path.join(__dirname, 'public', fileName)]
          : [path.join(__dirname, 'public', fileName), path.join(__dirname, 'dist', fileName)];
      const found = candidates.find((p) => {
        try {
          return fs.existsSync(p) && fs.statSync(p).isFile();
        } catch {
          return false;
        }
      });
      if (!found) {
        return next();
      }
      res.setHeader('Content-Type', contentType);
      if (routePath === '/manifest.json') {
        res.setHeader('Cache-Control', 'no-cache');
      }
      return res.sendFile(found);
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: {
          server,
          path: '/__vite_hmr',
        },
        allowedHosts: true,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    const publicPath = path.join(__dirname, 'public');
    const staticOptions = {
      setHeaders: (res: express.Response, filePath: string) => {
        if (filePath.endsWith('.png')) {
          res.setHeader('Content-Type', 'image/png');
        } else if (filePath.endsWith('manifest.json') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
        }
        if (
          filePath.endsWith('sw.js') ||
          filePath.endsWith('manifest.json') ||
          filePath.endsWith('manifest.webmanifest') ||
          filePath.endsWith('index.html')
        ) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    };
    app.use(express.static(distPath, staticOptions));
    app.use(express.static(publicPath, staticOptions));
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path === '/ws' ||
        req.path.startsWith('/downloads/') ||
        req.path.startsWith('/.well-known/')
      ) {
        return next();
      }
      if (/\.(png|jpe?g|webp|gif|svg|ico|json|webmanifest|js|css|map|woff2?|apk)$/i.test(req.path)) {
        return res.status(404).end();
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Aetheria Online Server running on port ${PORT}`);
  });
}

startServer();
