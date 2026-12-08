import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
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
  app.use(express.json({ limit: '2mb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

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
  const roomBossStates = new Map<string, RoomBossState>();

  const getPeersInRoom = (roomId: string, excludePeerId?: string): PeerState[] => {
    const list: PeerState[] = [];
    peers.forEach((p) => {
      if (p.roomId === roomId && p.id !== excludePeerId) {
        list.push(p);
      }
    });
    return list;
  };

  const broadcastToRoom = (roomId: string, payload: unknown, excludePeerId?: string) => {
    const encoded = JSON.stringify(payload);
    peers.forEach((p) => {
      if (p.roomId !== roomId || p.id === excludePeerId) return;
      const client = peerSockets.get(p.id);
      if (client && client.readyState === WebSocket.OPEN) {
        client.send(encoded);
      }
    });
  };

  // Prune stale disconnected peers every 15 seconds
  setInterval(() => {
    const now = Date.now();
    const expired: PeerState[] = [];
    peers.forEach((p) => {
      const sock = peerSockets.get(p.id);
      if (!sock || sock.readyState !== WebSocket.OPEN || now - p.updatedAt > 45000) {
        expired.push(p);
      }
    });
    expired.forEach((p) => {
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
      const { traderName, offeredItemJson, requestedGold, requestedShards } = req.body || {};
      const created = await createTradeListing({
        uid,
        traderName: String(traderName || '冒険者'),
        offeredItemJson:
          typeof offeredItemJson === 'string' ? offeredItemJson : JSON.stringify(offeredItemJson),
        requestedGold: Number(requestedGold) || 0,
        requestedShards: Number(requestedShards) || 0,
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
        peer: initialPeer,
      },
      peerId
    );

    ws.on('message', (raw) => {
      try {
        const packet = JSON.parse(raw.toString());
        const curPeer = peers.get(peerId);
        if (!curPeer) return;

        if (packet.type === 'ping') {
          curPeer.updatedAt = Date.now();
          ws.send(
            JSON.stringify({
              type: 'pong',
              sentAt: Number(packet.sentAt) || Date.now(),
              roomId: curPeer.roomId,
              onlineCount: getPeersInRoom(curPeer.roomId).length + 1,
            })
          );
          return;
        }

        if (packet.type === 'join') {
          const prevRoom = curPeer.roomId;
          const nextRoom = sanitizeRoomId(packet.roomId);
          const updatedPeer: PeerState = {
            ...curPeer,
            roomId: nextRoom,
            name: String(packet.name || curPeer.name).slice(0, 24),
            level: Math.max(1, Number(packet.level) || curPeer.level),
            title: String(packet.title || curPeer.title).slice(0, 32),
            job: String(packet.job || curPeer.job).slice(0, 20),
            x: Number.isFinite(Number(packet.x)) ? Number(packet.x) : curPeer.x,
            y: Number.isFinite(Number(packet.y)) ? Number(packet.y) : curPeer.y,
            z: Number.isFinite(Number(packet.z)) ? Number(packet.z) : curPeer.z,
            rotation: Number.isFinite(Number(packet.rotation)) ? Number(packet.rotation) : curPeer.rotation,
            zone: sanitizeZone(packet.zone),
            labyrinthFloor: Math.max(1, Number(packet.labyrinthFloor) || 1),
            infiniteFloor: Math.max(1, Number(packet.infiniteFloor) || 1),
            hp: Math.max(0, Number(packet.hp) || curPeer.hp),
            maxHp: Math.max(1, Number(packet.maxHp) || curPeer.maxHp),
            updatedAt: Date.now(),
          };
          peers.set(peerId, updatedPeer);

          if (prevRoom !== nextRoom) {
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
              peer: updatedPeer,
            },
            peerId
          );
          return;
        }

        if (packet.type === 'sync') {
          const updatedPeer: PeerState = {
            ...curPeer,
            name: String(packet.name || curPeer.name).slice(0, 24),
            level: Math.max(1, Number(packet.level) || curPeer.level),
            title: String(packet.title || curPeer.title).slice(0, 32),
            job: String(packet.job || curPeer.job).slice(0, 20),
            x: Number.isFinite(Number(packet.x)) ? Number(packet.x) : curPeer.x,
            y: Number.isFinite(Number(packet.y)) ? Number(packet.y) : curPeer.y,
            z: Number.isFinite(Number(packet.z)) ? Number(packet.z) : curPeer.z,
            rotation: Number.isFinite(Number(packet.rotation)) ? Number(packet.rotation) : curPeer.rotation,
            zone: packet.zone ? sanitizeZone(packet.zone) : curPeer.zone,
            labyrinthFloor: Number(packet.labyrinthFloor) || curPeer.labyrinthFloor,
            infiniteFloor: Number(packet.infiniteFloor) || curPeer.infiniteFloor,
            hp: packet.hp !== undefined ? Math.max(0, Number(packet.hp) || 0) : curPeer.hp,
            maxHp: packet.maxHp !== undefined ? Math.max(1, Number(packet.maxHp) || 500) : curPeer.maxHp,
            updatedAt: Date.now(),
          };
          peers.set(peerId, updatedPeer);

          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'peer:update',
              peer: updatedPeer,
            },
            peerId
          );
        } else if (packet.type === 'action') {
          curPeer.updatedAt = Date.now();
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'peer:action',
              peerId,
              name: curPeer.name,
              x: Number(packet.x) || curPeer.x,
              y: Number(packet.y) || curPeer.y,
              z: Number(packet.z) || curPeer.z,
              colorHex: Number(packet.colorHex) || 0x38bdf8,
              radius: Math.min(18, Math.max(2, Number(packet.radius) || 5)),
              skillName: String(packet.skillName || '').slice(0, 32),
            },
            peerId
          );
        } else if (packet.type === 'emote') {
          curPeer.updatedAt = Date.now();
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
        } else if (packet.type === 'chat') {
          curPeer.updatedAt = Date.now();
          const text = String(packet.text || '').trim().slice(0, 200);
          if (!text) return;
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'chat',
              id: String(packet.id || `chat_${Date.now()}_${peerId}`),
              channel: packet.channel || 'world',
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              text,
              peerId,
            },
            peerId
          );
        } else if (packet.type === 'pin') {
          curPeer.updatedAt = Date.now();
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'pin',
              id: String(packet.id || `pin_${Date.now()}`),
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              x: Number(packet.x) || 0,
              z: Number(packet.z) || 0,
              inLabyrinth: Boolean(packet.inLabyrinth),
              expiresAt: Number(packet.expiresAt) || Date.now() + 12000,
            },
            peerId
          );
        } else if (packet.type === 'coop_boss_hit') {
          curPeer.updatedAt = Date.now();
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
            updatedAt: Date.now(),
          };
          roomBossStates.set(curPeer.roomId, nextState);
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'boss_sync',
              peerId,
              attackerName: curPeer.name,
              bossName,
              damage,
              hp: nextState.hp,
              maxHp: nextState.maxHp,
              isRaidBoss,
            },
            peerId
          );
        } else if (packet.type === 'party_invite') {
          curPeer.updatedAt = Date.now();
          const targetId = String(packet.targetPeerId || '');
          const targetSocket = peerSockets.get(targetId);
          const payload = {
            type: 'party_invite',
            fromPeerId: peerId,
            fromName: curPeer.name,
            fromLevel: curPeer.level,
            roomId: curPeer.roomId,
            zone: curPeer.zone,
            x: curPeer.x,
            z: curPeer.z,
          };
          if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
            targetSocket.send(JSON.stringify(payload));
          }
        } else if (packet.type === 'coop_callout') {
          curPeer.updatedAt = Date.now();
          const stampId = String(packet.stampId || 'boss_found').slice(0, 24);
          const label = String(packet.label || '集合！').slice(0, 32);
          const text = String(packet.text || label).slice(0, 140);
          const includeWarp = Boolean(packet.includeWarp);
          broadcastToRoom(
            curPeer.roomId,
            {
              type: 'peer:callout',
              id: `callout_${Date.now()}_${peerId}`,
              peerId,
              sender: String(packet.sender || curPeer.name).slice(0, 24),
              stampId,
              label,
              text,
              includeWarp,
              x: Number.isFinite(Number(packet.x)) ? Number(packet.x) : curPeer.x,
              z: Number.isFinite(Number(packet.z)) ? Number(packet.z) : curPeer.z,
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
      peers.delete(peerId);
      peerSockets.delete(peerId);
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
