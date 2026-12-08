export type PeerZone = 'overworld' | 'labyrinth' | 'infinite';

/**
 * Compact numeric encoding for zones to cut repeated string bytes on the wire:
 * 0 = overworld, 1 = labyrinth, 2 = infinite
 */
export type CompactZoneCode = 0 | 1 | 2;

export interface PeerSyncSnapshot {
  name: string;
  level: number;
  title: string;
  job: string;
  x: number;
  y: number;
  z: number;
  rotation: number;
  zone: PeerZone;
  labyrinthFloor: number;
  infiniteFloor: number;
  hp: number;
  maxHp: number;
}

/**
 * Compact client -> server delta sync packet (`t: 's'`).
 * Only changed fields are included on the wire.
 */
export interface CompactClientSyncPacket {
  t: 's';
  x?: number;
  y?: number;
  z?: number;
  r?: number;
  n?: string;
  lv?: number;
  ti?: string;
  j?: string;
  zn?: CompactZoneCode;
  lf?: number;
  if?: number;
  hp?: number;
  mhp?: number;
}

/**
 * Ultra-compact movement tuple sent in server -> client batched ticks:
 * [peerId, x, y, z, rotation]
 */
export type CompactPeerMoveTuple = [string, number, number, number, number];

/**
 * Compact metadata patch sent only when non-position fields change.
 */
export interface CompactPeerMetaPatch {
  id: string;
  n?: string;
  lv?: number;
  ti?: string;
  j?: string;
  zn?: CompactZoneCode;
  lf?: number;
  if?: number;
  hp?: number;
  mhp?: number;
}

/**
 * Server -> client batched delta frame emitted at fixed server tick (10 Hz).
 */
export interface CompactPeerBatchPacket {
  t: 'b';
  m?: CompactPeerMoveTuple[];
  u?: CompactPeerMetaPatch[];
}

export interface InterestPeerPosition {
  zone: PeerZone;
  labyrinthFloor: number;
  x: number;
  z: number;
}

export const WS_OPTIMIZATION_CONSTANTS = {
  /** Minimum interval between client position syncs when peers are present */
  CLIENT_SYNC_INTERVAL_MS: 100,
  /** Minimum interval when moving in solo room (low-rate server presence sync) */
  CLIENT_SOLO_SYNC_INTERVAL_MS: 2500,
  /** Keepalive ping interval when tab is visible */
  CLIENT_PING_INTERVAL_MS: 12000,
  /** Keepalive ping interval when tab is hidden */
  CLIENT_HIDDEN_PING_INTERVAL_MS: 25000,
  /** Horizontal movement deadband (units) below which no sync packet is emitted */
  MOVE_EPSILON_XZ: 0.25,
  /** Vertical movement deadband (units) */
  MOVE_EPSILON_Y: 0.15,
  /** Rotation deadband (radians) */
  ROTATION_EPSILON: 0.08,
  /** Server tick interval for coalescing & batching peer deltas */
  SERVER_BROADCAST_TICK_MS: 100,
  /** Server boss hit coalescing window */
  SERVER_BOSS_SYNC_COALESCE_MS: 120,
  /** Maximum overworld distance for high-frequency movement ticks */
  OVERWORLD_INTEREST_RADIUS: 160,
  /** Maximum distance for broadcasting skill action VFX */
  ACTION_INTEREST_RADIUS: 110,
  /** Maximum WebSocket incoming frame payload size (bytes) */
  MAX_WS_PAYLOAD_BYTES: 16 * 1024,
  /** Per-socket message rate cap per second */
  MAX_MESSAGES_PER_SEC: 45,
} as const;

export function encodeZoneCode(zone: PeerZone): CompactZoneCode {
  if (zone === 'labyrinth') return 1;
  if (zone === 'infinite') return 2;
  return 0;
}

export function decodeZoneCode(raw: unknown): PeerZone {
  if (raw === 1 || raw === 'labyrinth') return 'labyrinth';
  if (raw === 2 || raw === 'infinite') return 'infinite';
  return 'overworld';
}

export function quantizeCoord(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(-1000, Math.min(1000, value));
  return Math.round(clamped * 10) / 10;
}

export function quantizeRotation(value: number): number {
  if (!Number.isFinite(value)) return 0;
  // Normalize into [-PI, PI] for shorter serialized values & clean delta math
  let wrapped = value % (Math.PI * 2);
  if (wrapped > Math.PI) wrapped -= Math.PI * 2;
  if (wrapped < -Math.PI) wrapped += Math.PI * 2;
  return Math.round(wrapped * 100) / 100;
}

export function shortestAngleDelta(a: number, b: number): number {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff);
}

export function quantizeSnapshot(snapshot: PeerSyncSnapshot): PeerSyncSnapshot {
  return {
    name: String(snapshot.name || '冒険者').slice(0, 24),
    level: Math.max(1, Math.min(9999, Math.floor(Number(snapshot.level) || 1))),
    title: String(snapshot.title || '').slice(0, 32),
    job: String(snapshot.job || '冒険者').slice(0, 20),
    x: quantizeCoord(snapshot.x),
    y: quantizeCoord(snapshot.y),
    z: quantizeCoord(snapshot.z),
    rotation: quantizeRotation(snapshot.rotation),
    zone: decodeZoneCode(snapshot.zone),
    labyrinthFloor: Math.max(1, Math.min(999, Math.floor(Number(snapshot.labyrinthFloor) || 1))),
    infiniteFloor: Math.max(1, Math.min(9999, Math.floor(Number(snapshot.infiniteFloor) || 1))),
    hp: Math.max(0, Math.min(99999999, Math.round(Number(snapshot.hp) || 0))),
    maxHp: Math.max(1, Math.min(99999999, Math.round(Number(snapshot.maxHp) || 500))),
  };
}

/**
 * Computes a minimal client -> server delta packet containing only changed fields.
 * Returns `null` when movement is below deadband and no metadata changed.
 */
export function buildClientSyncDelta(
  prev: PeerSyncSnapshot | null,
  rawNext: PeerSyncSnapshot
): { packet: CompactClientSyncPacket; snapshot: PeerSyncSnapshot } | null {
  const next = quantizeSnapshot(rawNext);
  if (!prev) {
    return {
      snapshot: next,
      packet: {
        t: 's',
        x: next.x,
        y: next.y,
        z: next.z,
        r: next.rotation,
        n: next.name,
        lv: next.level,
        ti: next.title,
        j: next.job,
        zn: encodeZoneCode(next.zone),
        lf: next.labyrinthFloor,
        if: next.infiniteFloor,
        hp: next.hp,
        mhp: next.maxHp,
      },
    };
  }

  const packet: CompactClientSyncPacket = { t: 's' };
  let changed = false;

  const movedXZ = Math.hypot(next.x - prev.x, next.z - prev.z) >= WS_OPTIMIZATION_CONSTANTS.MOVE_EPSILON_XZ;
  const movedY = Math.abs(next.y - prev.y) >= WS_OPTIMIZATION_CONSTANTS.MOVE_EPSILON_Y;
  const rotated =
    shortestAngleDelta(prev.rotation, next.rotation) >= WS_OPTIMIZATION_CONSTANTS.ROTATION_EPSILON;

  if (movedXZ || movedY) {
    if (next.x !== prev.x) packet.x = next.x;
    if (next.y !== prev.y) packet.y = next.y;
    if (next.z !== prev.z) packet.z = next.z;
    changed = true;
  }
  if (rotated && next.rotation !== prev.rotation) {
    packet.r = next.rotation;
    changed = true;
  }

  if (next.name !== prev.name) {
    packet.n = next.name;
    changed = true;
  }
  if (next.level !== prev.level) {
    packet.lv = next.level;
    changed = true;
  }
  if (next.title !== prev.title) {
    packet.ti = next.title;
    changed = true;
  }
  if (next.job !== prev.job) {
    packet.j = next.job;
    changed = true;
  }
  if (next.zone !== prev.zone) {
    packet.zn = encodeZoneCode(next.zone);
    changed = true;
  }
  if (next.labyrinthFloor !== prev.labyrinthFloor) {
    packet.lf = next.labyrinthFloor;
    changed = true;
  }
  if (next.infiniteFloor !== prev.infiniteFloor) {
    packet.if = next.infiniteFloor;
    changed = true;
  }
  if (next.hp !== prev.hp) {
    packet.hp = next.hp;
    changed = true;
  }
  if (next.maxHp !== prev.maxHp) {
    packet.mhp = next.maxHp;
    changed = true;
  }

  if (!changed) return null;

  // Persist quantized snapshot with unsent sub-epsilon coordinates kept from `prev`
  // so small drifts eventually accumulate cleanly across the deadband.
  const committedSnapshot: PeerSyncSnapshot = {
    ...next,
    x: packet.x !== undefined ? packet.x : prev.x,
    y: packet.y !== undefined ? packet.y : prev.y,
    z: packet.z !== undefined ? packet.z : prev.z,
    rotation: packet.r !== undefined ? packet.r : prev.rotation,
  };

  return { packet, snapshot: committedSnapshot };
}

/**
 * Interest management: determines whether a recipient should receive a peer's update.
 * Metadata/zone updates are always sent so the room roster remains authoritative,
 * while movement-only updates are filtered by zone, labyrinth floor, and distance.
 */
export function shouldSendPeerMovementToRecipient(
  sender: InterestPeerPosition,
  recipient: InterestPeerPosition,
  maxOverworldDist: number = WS_OPTIMIZATION_CONSTANTS.OVERWORLD_INTEREST_RADIUS
): boolean {
  if (sender.zone !== recipient.zone) return false;
  if (sender.zone === 'labyrinth' && sender.labyrinthFloor !== recipient.labyrinthFloor) {
    return false;
  }
  if (sender.zone === 'overworld') {
    const dx = sender.x - recipient.x;
    const dz = sender.z - recipient.z;
    if (dx * dx + dz * dz > maxOverworldDist * maxOverworldDist) {
      return false;
    }
  }
  return true;
}

export function shouldSendActionToRecipient(
  sender: InterestPeerPosition,
  recipient: InterestPeerPosition,
  actionX: number,
  actionZ: number,
  maxDist: number = WS_OPTIMIZATION_CONSTANTS.ACTION_INTEREST_RADIUS
): boolean {
  if (sender.zone !== recipient.zone) return false;
  if (sender.zone === 'labyrinth' && sender.labyrinthFloor !== recipient.labyrinthFloor) {
    return false;
  }
  const dx = actionX - recipient.x;
  const dz = actionZ - recipient.z;
  return dx * dx + dz * dz <= maxDist * maxDist;
}

/**
 * Idempotently merges a server-batched compact delta packet into the client peer list.
 */
export function applyCompactPeerBatch<
  T extends {
    id: string;
    name: string;
    level?: number;
    title?: string;
    job?: string;
    x: number;
    y: number;
    z: number;
    rotation: number;
    zone?: PeerZone;
    labyrinthFloor?: number;
    infiniteFloor?: number;
    hp?: number;
    maxHp?: number;
  },
>(peers: T[], batch: CompactPeerBatchPacket, selfId: string | null): T[] {
  const moves = Array.isArray(batch.m) ? batch.m : [];
  const metaUpdates = Array.isArray(batch.u) ? batch.u : [];
  if (moves.length === 0 && metaUpdates.length === 0) return peers;

  const byId = new Map<string, T>();
  for (let i = 0; i < peers.length; i++) {
    byId.set(peers[i].id, peers[i]);
  }

  let mutated = false;

  for (let i = 0; i < moves.length; i++) {
    const tuple = moves[i];
    if (!Array.isArray(tuple) || tuple.length < 5) continue;
    const [id, x, y, z, r] = tuple;
    if (typeof id !== 'string' || !id || id === selfId) continue;
    const existing = byId.get(id);
    if (!existing) continue;
    const nx = Number.isFinite(x) ? x : existing.x;
    const ny = Number.isFinite(y) ? y : existing.y;
    const nz = Number.isFinite(z) ? z : existing.z;
    const nr = Number.isFinite(r) ? r : existing.rotation;
    if (
      nx !== existing.x ||
      ny !== existing.y ||
      nz !== existing.z ||
      nr !== existing.rotation
    ) {
      byId.set(id, { ...existing, x: nx, y: ny, z: nz, rotation: nr });
      mutated = true;
    }
  }

  for (let i = 0; i < metaUpdates.length; i++) {
    const patch = metaUpdates[i];
    if (!patch || typeof patch.id !== 'string' || !patch.id || patch.id === selfId) continue;
    const existing = byId.get(patch.id);
    if (!existing) continue;
    const nextPeer: T = { ...existing };
    if (typeof patch.n === 'string') nextPeer.name = patch.n;
    if (typeof patch.lv === 'number') nextPeer.level = patch.lv;
    if (typeof patch.ti === 'string') nextPeer.title = patch.ti;
    if (typeof patch.j === 'string') nextPeer.job = patch.j;
    if (patch.zn !== undefined) nextPeer.zone = decodeZoneCode(patch.zn);
    if (typeof patch.lf === 'number') nextPeer.labyrinthFloor = patch.lf;
    if (typeof patch.if === 'number') nextPeer.infiniteFloor = patch.if;
    if (typeof patch.hp === 'number') nextPeer.hp = patch.hp;
    if (typeof patch.mhp === 'number') nextPeer.maxHp = patch.mhp;
    byId.set(patch.id, nextPeer);
    mutated = true;
  }

  return mutated ? Array.from(byId.values()) : peers;
}
