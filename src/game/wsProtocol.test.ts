import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PeerSyncSnapshot,
  applyCompactPeerBatch,
  buildClientSyncDelta,
  encodeZoneCode,
  quantizeCoord,
  quantizeRotation,
  shouldSendActionToRecipient,
  shouldSendPeerMovementToRecipient,
} from './wsProtocol';

const BASE_SNAPSHOT: PeerSyncSnapshot = {
  name: '星剣士アリア',
  level: 42,
  title: '蒼天の星詠み',
  job: 'パラディン',
  x: 12.3456789,
  y: 0.001234,
  z: -24.987654,
  rotation: 1.5707963,
  zone: 'overworld',
  labyrinthFloor: 1,
  infiniteFloor: 1,
  hp: 2450,
  maxHp: 2800,
};

test('quantizeCoord and quantizeRotation clamp bounds and shrink numeric precision', () => {
  assert.equal(quantizeCoord(12.3456789), 12.3);
  assert.equal(quantizeCoord(5000), 1000);
  assert.equal(quantizeCoord(-5000), -1000);
  assert.equal(quantizeRotation(1.5707963), 1.57);
  assert.equal(Math.abs(quantizeRotation(Math.PI * 3)), 3.14);
  assert.equal(quantizeRotation(Math.PI * 1.5), -1.57);
});

test('buildClientSyncDelta suppresses sub-deadband jitter and shrinks movement payload >75%', () => {
  const first = buildClientSyncDelta(null, BASE_SNAPSHOT);
  assert.ok(first);
  assert.equal(first.packet.t, 's');
  assert.equal(first.packet.x, 12.3);
  assert.equal(first.packet.z, -25);

  // Tiny jitter below deadband should emit nothing (0 bytes)
  const jitter = buildClientSyncDelta(first.snapshot, {
    ...BASE_SNAPSHOT,
    x: 12.35,
    z: -24.95,
    rotation: 1.59,
  });
  assert.equal(jitter, null);

  // Genuine movement should send ONLY changed coordinates (no name/title/job/hp/zone)
  const moved = buildClientSyncDelta(first.snapshot, {
    ...BASE_SNAPSHOT,
    x: 15.62,
    z: -23.14,
  });
  assert.ok(moved);
  assert.deepEqual(moved.packet, { t: 's', x: 15.6, z: -23.1 });

  const legacyBytes = Buffer.byteLength(
    JSON.stringify({ type: 'sync', ...BASE_SNAPSHOT, x: 15.6234567, z: -23.1456789 }),
    'utf8'
  );
  const compactBytes = Buffer.byteLength(JSON.stringify(moved.packet), 'utf8');
  assert.ok(
    compactBytes < legacyBytes * 0.25,
    `Expected compact delta (${compactBytes}B) to be <25% of legacy (${legacyBytes}B)`
  );

  // Metadata-only change (e.g. HP drop) sends only HP without repeating coordinates
  const hpChange = buildClientSyncDelta(moved.snapshot, {
    ...moved.snapshot,
    hp: 1900,
  });
  assert.ok(hpChange);
  assert.deepEqual(hpChange.packet, { t: 's', hp: 1900 });
});

test('interest management filters cross-zone, cross-floor, and distant overworld updates', () => {
  const senderOverworld = { zone: 'overworld' as const, labyrinthFloor: 1, x: 0, z: 0 };
  const nearOverworld = { zone: 'overworld' as const, labyrinthFloor: 1, x: 40, z: 30 };
  const farOverworld = { zone: 'overworld' as const, labyrinthFloor: 1, x: 220, z: 180 };
  const labFloor1 = { zone: 'labyrinth' as const, labyrinthFloor: 1, x: -200, z: -200 };
  const labFloor3 = { zone: 'labyrinth' as const, labyrinthFloor: 3, x: -200, z: -200 };

  assert.equal(shouldSendPeerMovementToRecipient(senderOverworld, nearOverworld), true);
  assert.equal(shouldSendPeerMovementToRecipient(senderOverworld, farOverworld), false);
  assert.equal(shouldSendPeerMovementToRecipient(senderOverworld, labFloor1), false);
  assert.equal(shouldSendPeerMovementToRecipient(labFloor1, labFloor3), false);
  assert.equal(shouldSendPeerMovementToRecipient(labFloor3, labFloor3), true);

  assert.equal(shouldSendActionToRecipient(senderOverworld, nearOverworld, 10, 10), true);
  assert.equal(shouldSendActionToRecipient(senderOverworld, farOverworld, 10, 10), false);
  assert.equal(shouldSendActionToRecipient(senderOverworld, labFloor1, 10, 10), false);
});

test('applyCompactPeerBatch merges movement tuples and meta patches idempotently', () => {
  const initialPeers: Array<{
    id: string;
    name: string;
    level: number;
    x: number;
    y: number;
    z: number;
    rotation: number;
    zone: 'overworld' | 'labyrinth' | 'infinite';
    labyrinthFloor?: number;
    hp: number;
    maxHp: number;
  }> = [
    {
      id: 'adv_1',
      name: 'アリス',
      level: 10,
      x: 0,
      y: 0,
      z: 0,
      rotation: 0,
      zone: 'overworld',
      hp: 500,
      maxHp: 500,
    },
    {
      id: 'adv_2',
      name: 'ボブ',
      level: 12,
      x: 5,
      y: 0,
      z: 5,
      rotation: 0.5,
      zone: 'overworld',
      hp: 600,
      maxHp: 600,
    },
  ];

  const batch = {
    t: 'b' as const,
    m: [
      ['adv_1', 12.4, 0.5, -8.2, 1.25] as [string, number, number, number, number],
      ['self_0', 99, 0, 99, 0] as [string, number, number, number, number],
    ],
    u: [
      { id: 'adv_2', hp: 420, zn: encodeZoneCode('labyrinth'), lf: 4 },
    ],
  };

  const merged = applyCompactPeerBatch(initialPeers, batch, 'self_0');
  assert.equal(merged.length, 2);
  assert.equal(merged[0].x, 12.4);
  assert.equal(merged[0].y, 0.5);
  assert.equal(merged[0].z, -8.2);
  assert.equal(merged[0].rotation, 1.25);
  assert.equal(merged[1].hp, 420);
  assert.equal(merged[1].zone, 'labyrinth');
  assert.equal(merged[1].labyrinthFloor, 4);

  // Applying identical movement-only batch again is a no-op (returns same array reference)
  const repeatMoveOnly = applyCompactPeerBatch(
    merged,
    { t: 'b', m: [['adv_1', 12.4, 0.5, -8.2, 1.25]] },
    'self_0'
  );
  assert.equal(repeatMoveOnly, merged);
});
