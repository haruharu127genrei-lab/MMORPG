import * as THREE from 'three';
import type { EnemyCombatArchetype, LabyrinthFloorLayout } from './rules';
import { EXPANDED_MONSTER_MAP, isExpandedMonsterArchetype } from './expandedMonsters';

export function createGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Neutral high-value organic detail base so per-vertex biome colors render accurately
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#eaecea');
  grad.addColorStop(0.5, '#dfe3df');
  grad.addColorStop(1, '#eaecea');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic ground micro-patches (soft low-noise variation)
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = 6 + (i % 4) * 3;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(130, 140, 134, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle fantasy terrain grid lines for spatial speed perception
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 256; g += 64) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(256, g);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(64, 64);
  return tex;
}

let _sharedShadowGeo: THREE.PlaneGeometry | null = null;
let _sharedShadowMat: THREE.MeshBasicMaterial | null = null;
let _sharedShadowTex: THREE.CanvasTexture | null = null;

export function createContactShadowDisc(radius = 0.85): THREE.Mesh {
  if (!_sharedShadowGeo) {
    _sharedShadowGeo = new THREE.PlaneGeometry(2.1, 2.1);
  }
  if (!_sharedShadowTex) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(4, 7, 16, 0.72)');
    grad.addColorStop(0.55, 'rgba(4, 7, 16, 0.42)');
    grad.addColorStop(0.85, 'rgba(4, 7, 16, 0.12)');
    grad.addColorStop(1, 'rgba(4, 7, 16, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    _sharedShadowTex = new THREE.CanvasTexture(canvas);
    _sharedShadowTex.colorSpace = THREE.SRGBColorSpace;
  }
  if (!_sharedShadowMat) {
    _sharedShadowMat = new THREE.MeshBasicMaterial({
      map: _sharedShadowTex,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }
  const disc = new THREE.Mesh(_sharedShadowGeo, _sharedShadowMat);
  disc.scale.setScalar(radius);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.04;
  disc.renderOrder = 1;
  return disc;
}

/**
 * Builds the Sanctuary Central Obelisk & Plaza landmark (8 distinct parts)
 */
export function createSanctuaryLandmark(): THREE.Group {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const trimMat = new THREE.MeshPhongMaterial({ color: 0xf59e0b, specular: 0xfef3c7, shininess: 85 });
  const crystalMat = new THREE.MeshPhongMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    specular: 0xe0f2fe,
    shininess: 110,
  });

  // 1. Stepped Plaza Base
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 7.2, 0.35, 12), stoneMat);
  base1.position.y = 0.175;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 0.45, 12), stoneMat);
  base2.position.y = 0.55;
  base2.receiveShadow = true;
  group.add(base2);

  // 2. Golden Rune Ring
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.12, 8, 28), trimMat);
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 0.38;
  group.add(runeRing);

  // 3. Four Sanctuary Pillars (shared geometry)
  const pillarGeo = new THREE.CylinderGeometry(0.42, 0.52, 4.5, 8);
  const capGeo = new THREE.BoxGeometry(1.1, 0.35, 1.1);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const pillar = new THREE.Mesh(pillarGeo, stoneMat);
    pillar.position.set(Math.cos(angle) * 4.2, 2.5, Math.sin(angle) * 4.2);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(capGeo, trimMat);
    cap.position.set(Math.cos(angle) * 4.2, 4.85, Math.sin(angle) * 4.2);
    group.add(cap);
  }

  // 4. Central Obelisk Spire
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.1, 7.5, 6), stoneMat);
  spire.position.y = 4.3;
  spire.castShadow = true;
  group.add(spire);

  // 5. Floating Aether Crystal & Orbiting Halo
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), crystalMat);
  crystal.position.y = 9.2;
  crystal.name = 'sanctuaryCrystal';
  group.add(crystal);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.08, 6, 20), trimMat);
  halo.position.y = 9.2;
  halo.name = 'sanctuaryHalo';
  group.add(halo);

  return group;
}

interface CharacterDetailTextures {
  armorBump: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  scaleBump: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
}

let _charDetailTex: CharacterDetailTextures | null = null;
function getCharacterDetailTextures(): CharacterDetailTextures {
  if (_charDetailTex) return _charDetailTex;

  const makeTex = (draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat = 2): THREE.CanvasTexture => {
    const s = 128;
    const canvas = document.createElement('canvas');
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, s);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.anisotropy = 4;
    return tex;
  };

  // Brushed forged metal & panel bevel lines
  const armorBump = makeTex((ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const v = 118 + ((y * 19) % 24);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, s - 8, s - 8);
    ctx.strokeStyle = '#a8a8a8';
    ctx.lineWidth = 1;
    ctx.strokeRect(7, 7, s - 14, s - 14);
  }, 2);

  // Fine woven cloth / velvet weave
  const fabricBump = makeTex((ctx, s) => {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const bright = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = bright ? '#989898' : '#646464';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 4);

  // Organic dragon / monster overlapping scales & stone grain
  const scaleBump = makeTex((ctx, s) => {
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, s, s);
    const step = 16;
    for (let row = 0; row < s / step + 1; row++) {
      for (let col = 0; col < s / step + 1; col++) {
        const cx = col * step + (row % 2 === 0 ? 0 : step / 2);
        const cy = row * step;
        const g = ctx.createRadialGradient(cx, cy - 2, 1, cx, cy, step * 0.65);
        g.addColorStop(0, '#c2c2c2');
        g.addColorStop(0.75, '#787878');
        g.addColorStop(1, '#3e3e3e');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, step * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 3);

  // Carved timber grain
  const woodBump = makeTex((ctx, s) => {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 3) {
      const v = 104 + ((x * 29) % 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 2, s);
    }
  }, 2);

  _charDetailTex = { armorBump, fabricBump, scaleBump, woodBump };
  return _charDetailTex;
}

interface AdventurerSharedGeos {
  bootGeo: THREE.BoxGeometry;
  bootSoleGeo: THREE.BoxGeometry;
  legGeo: THREE.CylinderGeometry;
  kneeGeo: THREE.SphereGeometry;
  torsoGeo: THREE.CylinderGeometry;
  chestPlateGeo: THREE.CylinderGeometry;
  beltGeo: THREE.CylinderGeometry;
  buckleGeo: THREE.BoxGeometry;
  pouchGeo: THREE.BoxGeometry;
  skirtGeo: THREE.CylinderGeometry;
  pauldronGeo: THREE.SphereGeometry;
  pauldronTrimGeo: THREE.TorusGeometry;
  armGeo: THREE.CapsuleGeometry;
  gauntletGeo: THREE.CylinderGeometry;
  handGeo: THREE.SphereGeometry;
  capeGeo: THREE.BoxGeometry;
  collarGeo: THREE.TorusGeometry;
  neckGeo: THREE.CylinderGeometry;
  headGeo: THREE.SphereGeometry;
  noseGeo: THREE.ConeGeometry;
  browGeo: THREE.BoxGeometry;
  blushGeo: THREE.SphereGeometry;
  eyeWhiteGeo: THREE.SphereGeometry;
  eyeIrisGeo: THREE.SphereGeometry;
  eyePupilGeo: THREE.SphereGeometry;
  eyeShineGeo: THREE.SphereGeometry;
  hairCrownGeo: THREE.SphereGeometry;
  hairBackGeo: THREE.CylinderGeometry;
  hairBangGeo: THREE.ConeGeometry;
  hairSideGeo: THREE.CapsuleGeometry;
  crestGeo: THREE.TorusGeometry;
  crestGemGeo: THREE.OctahedronGeometry;
  shieldGeo: THREE.CylinderGeometry;
  shieldRimGeo: THREE.TorusGeometry;
  shieldBossGeo: THREE.SphereGeometry;
  hiltGeo: THREE.CylinderGeometry;
  pommelGeo: THREE.OctahedronGeometry;
  guardGeo: THREE.BoxGeometry;
  guardWingGeo: THREE.ConeGeometry;
  bladeGeo: THREE.BoxGeometry;
  bladeFullerGeo: THREE.BoxGeometry;
  bladeTipGeo: THREE.ConeGeometry;
  auraGeo: THREE.CylinderGeometry;
  steelMat: THREE.MeshPhysicalMaterial;
  goldMat: THREE.MeshPhysicalMaterial;
  darkLeatherMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  blushMat: THREE.MeshStandardMaterial;
  eyeDarkMat: THREE.MeshBasicMaterial;
  eyeWhiteMat: THREE.MeshBasicMaterial;
}

let _advCache: AdventurerSharedGeos | null = null;
function getAdvShared(): AdventurerSharedGeos {
  if (_advCache) return _advCache;
  const tex = getCharacterDetailTextures();
  _advCache = {
    bootGeo: new THREE.BoxGeometry(0.27, 0.25, 0.42),
    bootSoleGeo: new THREE.BoxGeometry(0.29, 0.06, 0.45),
    legGeo: new THREE.CylinderGeometry(0.175, 0.145, 0.68, 14),
    kneeGeo: new THREE.SphereGeometry(0.14, 12, 10),
    torsoGeo: new THREE.CylinderGeometry(0.47, 0.35, 0.9, 16),
    chestPlateGeo: new THREE.CylinderGeometry(0.49, 0.39, 0.52, 14, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    beltGeo: new THREE.CylinderGeometry(0.385, 0.405, 0.15, 16),
    buckleGeo: new THREE.BoxGeometry(0.16, 0.13, 0.08),
    pouchGeo: new THREE.BoxGeometry(0.16, 0.18, 0.12),
    skirtGeo: new THREE.CylinderGeometry(0.37, 0.56, 0.38, 16),
    pauldronGeo: new THREE.SphereGeometry(0.29, 14, 12),
    pauldronTrimGeo: new THREE.TorusGeometry(0.25, 0.032, 8, 18),
    armGeo: new THREE.CapsuleGeometry(0.105, 0.42, 6, 12),
    gauntletGeo: new THREE.CylinderGeometry(0.125, 0.105, 0.28, 12),
    handGeo: new THREE.SphereGeometry(0.105, 10, 10),
    capeGeo: new THREE.BoxGeometry(0.92, 1.36, 0.045),
    collarGeo: new THREE.TorusGeometry(0.33, 0.065, 10, 20),
    neckGeo: new THREE.CylinderGeometry(0.12, 0.14, 0.18, 12),
    headGeo: new THREE.SphereGeometry(0.385, 20, 18),
    noseGeo: new THREE.ConeGeometry(0.035, 0.085, 6),
    browGeo: new THREE.BoxGeometry(0.11, 0.022, 0.03),
    blushGeo: new THREE.SphereGeometry(0.055, 8, 6),
    eyeWhiteGeo: new THREE.SphereGeometry(0.072, 10, 10),
    eyeIrisGeo: new THREE.SphereGeometry(0.052, 10, 10),
    eyePupilGeo: new THREE.SphereGeometry(0.028, 8, 8),
    eyeShineGeo: new THREE.SphereGeometry(0.018, 6, 6),
    hairCrownGeo: new THREE.SphereGeometry(0.415, 16, 14),
    hairBackGeo: new THREE.CylinderGeometry(0.33, 0.41, 0.68, 12),
    hairBangGeo: new THREE.ConeGeometry(0.11, 0.34, 7),
    hairSideGeo: new THREE.CapsuleGeometry(0.075, 0.34, 5, 10),
    crestGeo: new THREE.TorusGeometry(0.34, 0.038, 8, 20),
    crestGemGeo: new THREE.OctahedronGeometry(0.075, 0),
    shieldGeo: new THREE.CylinderGeometry(0.48, 0.32, 0.1, 8),
    shieldRimGeo: new THREE.TorusGeometry(0.44, 0.042, 8, 20),
    shieldBossGeo: new THREE.SphereGeometry(0.135, 12, 10),
    hiltGeo: new THREE.CylinderGeometry(0.048, 0.052, 0.44, 10),
    pommelGeo: new THREE.OctahedronGeometry(0.085, 0),
    guardGeo: new THREE.BoxGeometry(0.56, 0.1, 0.15),
    guardWingGeo: new THREE.ConeGeometry(0.075, 0.24, 6),
    bladeGeo: new THREE.BoxGeometry(0.095, 1.75, 0.24),
    bladeFullerGeo: new THREE.BoxGeometry(0.11, 1.42, 0.075),
    bladeTipGeo: new THREE.ConeGeometry(0.165, 0.38, 4),
    auraGeo: new THREE.CylinderGeometry(0.28, 0.22, 2.2, 14),
    steelMat: new THREE.MeshPhysicalMaterial({
      color: 0xe6edf5,
      metalness: 0.86,
      roughness: 0.22,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      bumpMap: tex.armorBump,
      bumpScale: 0.015,
    }),
    goldMat: new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.55,
      clearcoatRoughness: 0.15,
      bumpMap: tex.armorBump,
      bumpScale: 0.01,
    }),
    darkLeatherMat: new THREE.MeshStandardMaterial({
      color: 0x2b3648,
      roughness: 0.72,
      metalness: 0.12,
      bumpMap: tex.fabricBump,
      bumpScale: 0.018,
    }),
    skinMat: new THREE.MeshStandardMaterial({
      color: 0xffdfc4,
      roughness: 0.62,
      metalness: 0.02,
    }),
    blushMat: new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      roughness: 0.72,
      transparent: true,
      opacity: 0.42,
    }),
    eyeDarkMat: new THREE.MeshBasicMaterial({ color: 0x0f172a }),
    eyeWhiteMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
  return _advCache;
}

export type AdventurerVariant = 'player' | 'elena' | 'kyle' | 'luke' | 'peer';

/**
 * Builds high-fidelity RPG Player Paladin or Companion Adventurer with sculpted face, layered hair,
 * articulated arms/gauntlets, PBR forged plate armor, heraldic shield, and beveled aura sword.
 */
export function createAdventurerModel(
  primaryColorHex: number,
  isPlayer: boolean,
  variant?: AdventurerVariant
): {
  group: THREE.Group;
  swordAura: THREE.Mesh;
  weaponGroup: THREE.Group;
} {
  const group = new THREE.Group();
  group.add(createContactShadowDisc(0.88));
  const shared = getAdvShared();
  const tex = getCharacterDetailTextures();

  const resolvedVariant: AdventurerVariant =
    variant || (isPlayer ? 'player' : primaryColorHex === 0xec4899 ? 'elena' : primaryColorHex === 0x10b981 ? 'luke' : 'kyle');

  const capeColorMap: Record<AdventurerVariant, number> = {
    player: 0x991b1b,
    elena: 0x831843,
    kyle: 0x1e3a8a,
    luke: 0x064e3b,
    peer: 0x4338ca,
  };
  const hairColorMap: Record<AdventurerVariant, number> = {
    player: 0xe2e8f0,
    elena: 0xf472b6,
    kyle: 0xfacc15,
    luke: 0x1e293b,
    peer: 0x92400e,
  };
  const irisColorMap: Record<AdventurerVariant, number> = {
    player: 0x38bdf8,
    elena: 0xf43f5e,
    kyle: 0x22c55e,
    luke: 0xf59e0b,
    peer: 0x818cf8,
  };

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: primaryColorHex,
    metalness: 0.58,
    roughness: 0.3,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
    bumpMap: tex.armorBump,
    bumpScale: 0.018,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: capeColorMap[resolvedVariant],
    roughness: 0.84,
    metalness: 0.04,
    bumpMap: tex.fabricBump,
    bumpScale: 0.025,
    side: THREE.DoubleSide,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairColorMap[resolvedVariant],
    roughness: 0.44,
    metalness: 0.14,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: irisColorMap[resolvedVariant],
    emissive: irisColorMap[resolvedVariant],
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  // 1. Armored Boots, Soles, Greaves & Knee Guards
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(shared.legGeo, shared.darkLeatherMat);
    leg.position.set(sx * 0.22, 0.48, 0);
    group.add(leg);

    const knee = new THREE.Mesh(shared.kneeGeo, shared.steelMat);
    knee.scale.set(1.0, 0.92, 0.8);
    knee.position.set(sx * 0.22, 0.58, 0.12);
    group.add(knee);

    const boot = new THREE.Mesh(shared.bootGeo, shared.steelMat);
    boot.position.set(sx * 0.22, 0.15, 0.06);
    group.add(boot);

    const sole = new THREE.Mesh(shared.bootSoleGeo, shared.darkLeatherMat);
    sole.position.set(sx * 0.22, 0.03, 0.06);
    group.add(sole);
  }

  // 2. Layered Cuirass, Embossed Breastplate, Belt, Buckle, Pouch & Fauld Skirt
  const skirt = new THREE.Mesh(shared.skirtGeo, capeMat);
  skirt.position.y = 0.84;
  group.add(skirt);

  const belt = new THREE.Mesh(shared.beltGeo, shared.darkLeatherMat);
  belt.position.y = 1.02;
  group.add(belt);

  const buckle = new THREE.Mesh(shared.buckleGeo, shared.goldMat);
  buckle.position.set(0, 1.02, 0.39);
  group.add(buckle);

  const pouch = new THREE.Mesh(shared.pouchGeo, shared.darkLeatherMat);
  pouch.position.set(-0.37, 0.96, 0.16);
  pouch.rotation.y = -0.35;
  group.add(pouch);

  const torso = new THREE.Mesh(shared.torsoGeo, armorMat);
  torso.position.y = 1.44;
  if (isPlayer) torso.castShadow = true;
  group.add(torso);

  const breastPlate = new THREE.Mesh(shared.chestPlateGeo, shared.steelMat);
  breastPlate.position.set(0, 1.5, 0.04);
  group.add(breastPlate);

  const chestGem = new THREE.Mesh(shared.crestGemGeo, irisMat);
  chestGem.position.set(0, 1.58, 0.51);
  group.add(chestGem);

  const collar = new THREE.Mesh(shared.collarGeo, shared.goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.88;
  group.add(collar);

  const neck = new THREE.Mesh(shared.neckGeo, shared.skinMat);
  neck.position.y = 1.96;
  group.add(neck);

  // 3. Layered Pauldrons with Gold Trim & Articulated Arms + Gauntlets
  for (const sx of [-1, 1]) {
    const pauldron = new THREE.Mesh(shared.pauldronGeo, armorMat);
    pauldron.position.set(sx * 0.57, 1.77, 0);
    pauldron.scale.set(1.06, 0.74, 1.02);
    group.add(pauldron);

    const pTrim = new THREE.Mesh(shared.pauldronTrimGeo, shared.goldMat);
    pTrim.position.set(sx * 0.58, 1.68, 0);
    pTrim.rotation.x = Math.PI / 2;
    pTrim.rotation.y = sx * 0.28;
    group.add(pTrim);

    const arm = new THREE.Mesh(shared.armGeo, shared.darkLeatherMat);
    arm.position.set(sx * 0.58, 1.44, 0.1);
    arm.rotation.z = sx * 0.16;
    arm.rotation.x = -0.32;
    group.add(arm);

    const gauntlet = new THREE.Mesh(shared.gauntletGeo, shared.steelMat);
    gauntlet.position.set(sx * 0.65, 1.24, 0.24);
    gauntlet.rotation.x = -0.45;
    group.add(gauntlet);

    const hand = new THREE.Mesh(shared.handGeo, shared.goldMat);
    hand.position.set(sx * 0.68, 1.14, 0.31);
    group.add(hand);
  }

  // 4. Tailored Flowing Cape with Gold Hem Trim
  const cape = new THREE.Mesh(shared.capeGeo, capeMat);
  cape.position.set(0, 1.24, -0.44);
  cape.rotation.x = 0.18;
  group.add(cape);

  // 5. Expressive Sculpted Face, Multi-Layer Eyes, Eyebrows, Blush & Layered Hair
  const head = new THREE.Mesh(shared.headGeo, shared.skinMat);
  head.scale.set(0.98, 1.03, 0.98);
  head.position.y = 2.27;
  if (isPlayer) head.castShadow = true;
  group.add(head);

  const nose = new THREE.Mesh(shared.noseGeo, shared.skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.22, 0.385);
  group.add(nose);

  for (const sx of [-1, 1]) {
    const sclera = new THREE.Mesh(shared.eyeWhiteGeo, shared.eyeWhiteMat);
    sclera.scale.set(1.05, 1.18, 0.55);
    sclera.position.set(sx * 0.135, 2.27, 0.335);
    group.add(sclera);

    const iris = new THREE.Mesh(shared.eyeIrisGeo, irisMat);
    iris.scale.set(0.95, 1.15, 0.55);
    iris.position.set(sx * 0.135, 2.265, 0.365);
    group.add(iris);

    const pupil = new THREE.Mesh(shared.eyePupilGeo, shared.eyeDarkMat);
    pupil.scale.set(0.9, 1.1, 0.55);
    pupil.position.set(sx * 0.135, 2.265, 0.384);
    group.add(pupil);

    const shine = new THREE.Mesh(shared.eyeShineGeo, shared.eyeWhiteMat);
    shine.position.set(sx * 0.135 - 0.022, 2.295, 0.398);
    group.add(shine);

    const brow = new THREE.Mesh(shared.browGeo, hairMat);
    brow.position.set(sx * 0.14, 2.365, 0.355);
    brow.rotation.z = -sx * 0.1;
    group.add(brow);

    const blush = new THREE.Mesh(shared.blushGeo, shared.blushMat);
    blush.scale.set(1.15, 0.6, 0.4);
    blush.position.set(sx * 0.21, 2.18, 0.32);
    group.add(blush);
  }

  const hairCrown = new THREE.Mesh(shared.hairCrownGeo, hairMat);
  hairCrown.scale.set(1.03, 0.92, 1.05);
  hairCrown.position.set(0, 2.37, -0.04);
  group.add(hairCrown);

  const hairBack = new THREE.Mesh(shared.hairBackGeo, hairMat);
  hairBack.position.set(0, 2.1, -0.22);
  hairBack.rotation.x = 0.16;
  group.add(hairBack);

  for (const bx of [-0.2, -0.07, 0.07, 0.2]) {
    const bang = new THREE.Mesh(shared.hairBangGeo, hairMat);
    bang.position.set(bx, 2.47, 0.33);
    bang.rotation.x = Math.PI * 0.82;
    bang.rotation.z = bx * 0.45;
    group.add(bang);
  }

  for (const sx of [-1, 1]) {
    const sideLock = new THREE.Mesh(shared.hairSideGeo, hairMat);
    sideLock.position.set(sx * 0.36, 2.14, 0.08);
    sideLock.rotation.z = -sx * 0.16;
    group.add(sideLock);
  }

  if (resolvedVariant === 'elena') {
    for (const sx of [-1, 1]) {
      const lock = new THREE.Mesh(shared.hairBangGeo, hairMat);
      lock.scale.set(1.25, 1.9, 1.25);
      lock.position.set(sx * 0.4, 1.96, -0.04);
      lock.rotation.z = -sx * 0.25;
      group.add(lock);
    }
  }

  const crest = new THREE.Mesh(shared.crestGeo, shared.goldMat);
  crest.rotation.x = Math.PI / 2 - 0.15;
  crest.position.set(0, 2.53, 0.02);
  group.add(crest);

  const crestGem = new THREE.Mesh(shared.crestGemGeo, irisMat);
  crestGem.position.set(0, 2.55, 0.36);
  group.add(crestGem);

  // 6. Heraldic Kite Shield with Gold Rim & Center Crest on Left Arm
  const shieldGroup = new THREE.Group();
  shieldGroup.position.set(-0.7, 1.32, 0.26);
  shieldGroup.rotation.z = Math.PI / 2;
  shieldGroup.rotation.y = Math.PI / 2;
  const shieldPlate = new THREE.Mesh(shared.shieldGeo, armorMat);
  const shieldRim = new THREE.Mesh(shared.shieldRimGeo, shared.goldMat);
  shieldRim.rotation.x = Math.PI / 2;
  shieldRim.position.y = 0.02;
  const shieldBoss = new THREE.Mesh(shared.shieldBossGeo, shared.goldMat);
  shieldBoss.position.y = 0.06;
  shieldGroup.add(shieldPlate, shieldRim, shieldBoss);
  group.add(shieldGroup);

  // 7. Sculpted Holy Sword (Leather Grip, Gem Pommel, Winged Crossguard, Fuller Blade & Aura)
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0.74, 1.32, 0.34);
  weaponGroup.rotation.x = Math.PI / 5;

  const hilt = new THREE.Mesh(shared.hiltGeo, shared.darkLeatherMat);
  weaponGroup.add(hilt);

  const pommel = new THREE.Mesh(shared.pommelGeo, shared.goldMat);
  pommel.position.y = -0.24;
  weaponGroup.add(pommel);

  const crossguard = new THREE.Mesh(shared.guardGeo, shared.goldMat);
  crossguard.position.y = 0.22;
  weaponGroup.add(crossguard);

  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(shared.guardWingGeo, shared.goldMat);
    wing.position.set(sx * 0.31, 0.28, 0);
    wing.rotation.z = -sx * 0.65;
    weaponGroup.add(wing);
  }

  const blade = new THREE.Mesh(shared.bladeGeo, shared.steelMat);
  blade.position.y = 1.1;
  if (isPlayer) blade.castShadow = true;
  weaponGroup.add(blade);

  const fuller = new THREE.Mesh(shared.bladeFullerGeo, shared.goldMat);
  fuller.position.y = 1.02;
  weaponGroup.add(fuller);

  const bladeTip = new THREE.Mesh(shared.bladeTipGeo, shared.steelMat);
  bladeTip.position.y = 2.15;
  bladeTip.rotation.y = Math.PI / 4;
  weaponGroup.add(bladeTip);

  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.0,
    wireframe: true,
  });
  const swordAura = new THREE.Mesh(shared.auraGeo, auraMat);
  swordAura.position.y = 1.2;
  weaponGroup.add(swordAura);

  group.add(weaponGroup);

  return { group, swordAura, weaponGroup };
}

let _nodeBaseGeo: THREE.CylinderGeometry | null = null;
let _nodeBaseMat: THREE.MeshLambertMaterial | null = null;
let _nodeShardGeo: THREE.OctahedronGeometry | null = null;
const _nodeCrystalMats: THREE.MeshPhongMaterial[] = [];

/**
 * Builds a multi-part Gathering Node (Herbs, Bronze Ore, Starlight Crystal) using shared geometries/materials
 */
export function createGatheringNodeMesh(typeIndex: number): {
  group: THREE.Group;
  name: string;
} {
  const group = new THREE.Group();
  group.add(createContactShadowDisc(0.9));

  if (!_nodeBaseGeo) {
    _nodeBaseGeo = new THREE.CylinderGeometry(0.85, 1.05, 0.32, 7);
    _nodeBaseMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    _nodeShardGeo = new THREE.OctahedronGeometry(0.45, 0);
  }

  const base = new THREE.Mesh(_nodeBaseGeo, _nodeBaseMat!);
  base.position.y = 0.16;
  group.add(base);

  const configs = [
    { name: '生命の薬草', color: 0x22c55e, emissive: 0x15803d },
    { name: '青銅の鉱脈', color: 0xd97706, emissive: 0x92400e },
    { name: '星辰の魔晶石', color: 0xa855f7, emissive: 0x6b21a8 },
  ];
  const idx = typeIndex % 3;
  const cfg = configs[idx];
  if (!_nodeCrystalMats[idx]) {
    _nodeCrystalMats[idx] = new THREE.MeshPhongMaterial({
      color: cfg.color,
      emissive: cfg.emissive,
      emissiveIntensity: 0.45,
      specular: 0xffffff,
      shininess: 75,
    });
  }
  const crystalMat = _nodeCrystalMats[idx];

  // 2 clustered shards/shoots
  for (let i = 0; i < 2; i++) {
    const angle = i * Math.PI + 0.4;
    const h = 0.95 + (i % 2) * 0.35;
    const shard = new THREE.Mesh(_nodeShardGeo!, crystalMat);
    shard.scale.set(0.8, h * 1.45, 0.8);
    shard.position.set(Math.cos(angle) * 0.28, 0.35 + h * 0.4, Math.sin(angle) * 0.28);
    shard.rotation.z = (i === 0 ? -1 : 1) * 0.22;
    group.add(shard);
  }

  return { group, name: cfg.name };
}

interface MonsterAssetCache {
  bodyMat: THREE.Material;
  secondaryMat: THREE.Material;
  accentMat: THREE.MeshStandardMaterial;
  ringGeo: THREE.RingGeometry;
  hornGeo?: THREE.ConeGeometry;
  wingGeo?: THREE.BoxGeometry;
}

let _sharedGoblinEyeMat: THREE.MeshBasicMaterial | null = null;
let _sharedFangMat: THREE.MeshStandardMaterial | null = null;
let _sharedMageEyeMat: THREE.MeshBasicMaterial | null = null;
let _sharedBossEyeMat: THREE.MeshBasicMaterial | null = null;

const _monsterCache: Partial<Record<EnemyCombatArchetype, MonsterAssetCache>> = {};

function getMonsterAssetCache(archetype: EnemyCombatArchetype): MonsterAssetCache {
  if (!_sharedGoblinEyeMat) {
    _sharedGoblinEyeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    _sharedFangMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.08 });
    _sharedMageEyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    _sharedBossEyeMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  }
  const cached = _monsterCache[archetype];
  if (cached) return cached;

  const tex = getCharacterDetailTextures();
  const isRaid = archetype === 'raid_boss';
  const isSanta = archetype === 'santa_boss';
  const isNamahage = archetype === 'namahage_boss';
  const isBoss = archetype === 'boss' || isRaid || isSanta || isNamahage;
  const expandedSpec = isExpandedMonsterArchetype(archetype)
    ? EXPANDED_MONSTER_MAP[archetype]
    : undefined;
  const scale = isRaid
    ? 4.1
    : isNamahage
    ? 2.95
    : isSanta
    ? 2.85
    : isBoss
    ? 3.2
    : expandedSpec
    ? expandedSpec.scale
    : archetype === 'golem' || archetype === 'magma_golem' || archetype === 'snow_yeti'
    ? 1.52
    : archetype === 'orc_halberdier' || archetype === 'frost_knight_lance' || archetype === 'crystal_wyrm'
    ? 1.32
    : 1.08;

  const paletteMap: Record<string, [number, number, number]> = {
    raid_boss: [0x0f172a, 0x311042, 0xe879f9],
    boss: [0x7f1d1d, 0x1e293b, 0xf59e0b],
    santa_boss: [0xdc2626, 0xf8fafc, 0xfacc15],
    namahage_boss: [0xb91c1c, 0xd4a373, 0xfacc15],
    mage: [0x312e81, 0x1e1b4b, 0x38bdf8],
    golem: [0x475569, 0x334155, 0xf59e0b],
    goblin: [0x4d7c0f, 0x78350f, 0xdc2626],
    frost_wolf: [0xe0f2fe, 0x38bdf8, 0x7dd3fc],
    magma_golem: [0x1c1917, 0x44403c, 0xf97316],
    sakura_kitsune: [0xfce7f3, 0xf472b6, 0xfbbf24],
    crystal_wyrm: [0x0891b2, 0x164e63, 0x67e8f9],
    snow_yeti: [0xf1f5f9, 0x94a3b8, 0x38bdf8],
    skeleton_swordsman: [0xe2e8f0, 0x334155, 0x4ade80],
    goblin_axeman: [0x3f6212, 0x713f12, 0xef4444],
    orc_halberdier: [0x365314, 0x57534e, 0xd97706],
    dark_mage_staff: [0x1e1b4b, 0x450a0a, 0xf43f5e],
    frost_knight_lance: [0xcbd5e1, 0x0c4a6e, 0x38bdf8],
  };
  const [primaryHex, secondaryHex, accentHex] =
    expandedSpec?.palette || paletteMap[archetype] || paletteMap.goblin;

  const isArmored =
    archetype === 'frost_knight_lance' ||
    archetype === 'skeleton_swordsman' ||
    archetype === 'obsidian_scorpion' ||
    archetype === 'royal_guard_bee';
  const isCloth = archetype === 'mage' || archetype === 'dark_mage_staff' || archetype === 'santa_boss';
  const isCrystal = archetype === 'crystal_wyrm' || archetype === 'crystal_beetle' || archetype === 'frost_bee';
  const isStone = archetype === 'golem' || archetype === 'magma_golem' || archetype === 'moss_tortoise';

  const bodyMat: THREE.Material = isCrystal
    ? new THREE.MeshPhysicalMaterial({
        color: primaryHex,
        roughness: 0.16,
        metalness: 0.38,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1,
        bumpMap: tex.scaleBump,
        bumpScale: 0.025,
      })
    : isArmored
    ? new THREE.MeshPhysicalMaterial({
        color: primaryHex,
        roughness: archetype === 'frost_knight_lance' ? 0.24 : 0.48,
        metalness: archetype === 'frost_knight_lance' ? 0.82 : 0.22,
        clearcoat: archetype === 'frost_knight_lance' ? 0.5 : 0.15,
        bumpMap: tex.armorBump,
        bumpScale: 0.022,
      })
    : new THREE.MeshStandardMaterial({
        color: primaryHex,
        roughness: isCloth ? 0.84 : isStone ? 0.78 : isRaid || archetype === 'boss' ? 0.42 : 0.68,
        metalness: isRaid ? 0.55 : archetype === 'boss' ? 0.38 : isStone ? 0.28 : 0.08,
        bumpMap: isCloth ? tex.fabricBump : tex.scaleBump,
        bumpScale: isCloth ? 0.024 : 0.032,
      });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: secondaryHex,
    roughness: isArmored ? 0.36 : 0.74,
    metalness: isArmored ? 0.52 : 0.14,
    bumpMap: isCloth ? tex.fabricBump : isArmored ? tex.armorBump : tex.scaleBump,
    bumpScale: 0.022,
  });

  const accentEmissive =
    isBoss ||
    archetype === 'mage' ||
    archetype === 'golem' ||
    archetype === 'magma_golem' ||
    archetype === 'dark_mage_staff' ||
    archetype === 'crystal_wyrm' ||
    archetype === 'frost_knight_lance'
      ? accentHex
      : 0x220808;

  const entry: MonsterAssetCache = {
    bodyMat,
    secondaryMat,
    accentMat: new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentEmissive,
      emissiveIntensity: isRaid ? 0.72 : isBoss ? 0.54 : archetype === 'magma_golem' ? 0.78 : 0.44,
      roughness: isRaid || isCrystal ? 0.18 : 0.32,
      metalness: isRaid || isCrystal ? 0.65 : 0.45,
      bumpMap: tex.armorBump,
      bumpScale: 0.015,
    }),
    ringGeo: new THREE.RingGeometry(0.4 * scale, 2.25 * scale, 32),
    hornGeo: isBoss ? new THREE.ConeGeometry(isRaid ? 0.52 : 0.42, isRaid ? 3.1 : 2.35, 12) : undefined,
    wingGeo: isBoss
      ? new THREE.BoxGeometry(isRaid ? 5.0 : 3.9, isRaid ? 2.6 : 2.15, 0.22)
      : undefined,
  };
  _monsterCache[archetype] = entry;
  return entry;
}

/**
 * Builds distinct Enemy Archetype (including 5 biome species, 5 armed monsters, World Boss Ignis, Raid Boss Bahamut, and Christmas Boss Santa Claus)
 */
export function createMonsterModel(
  archetype: EnemyCombatArchetype
): {
  group: THREE.Group;
  telegraphRing: THREE.Mesh;
  hornMesh?: THREE.Object3D;
  wingGroup?: THREE.Group;
} {
  const group = new THREE.Group();
  const isRaid = archetype === 'raid_boss';
  const isSanta = archetype === 'santa_boss';
  const isNamahage = archetype === 'namahage_boss';
  const isBoss = archetype === 'boss' || isRaid || isSanta || isNamahage;
  const scale = isRaid
    ? 4.1
    : isNamahage
    ? 2.95
    : isSanta
    ? 2.85
    : isBoss
    ? 3.2
    : archetype === 'golem' || archetype === 'magma_golem' || archetype === 'snow_yeti'
    ? 1.52
    : archetype === 'orc_halberdier' || archetype === 'frost_knight_lance' || archetype === 'crystal_wyrm'
    ? 1.32
    : 1.08;
  const assets = getMonsterAssetCache(archetype);

  group.add(createContactShadowDisc(1.05 * scale));

  // Telegraph ring for attack windups (per-monster material for independent opacity)
  const ringMat = new THREE.MeshBasicMaterial({
    color: isRaid
      ? 0xd946ef
      : isSanta
      ? 0xef4444
      : isBoss
      ? 0xef4444
      : archetype === 'mage' || archetype === 'dark_mage_staff'
      ? 0xa855f7
      : archetype === 'frost_wolf' || archetype === 'crystal_wyrm' || archetype === 'frost_knight_lance'
      ? 0x38bdf8
      : archetype === 'sakura_kitsune'
      ? 0xf472b6
      : 0xf97316,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const telegraphRing = new THREE.Mesh(assets.ringGeo, ringMat);
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.05;
  group.add(telegraphRing);

  let hornMesh: THREE.Object3D | undefined;
  let wingGroup: THREE.Group | undefined;

  if (archetype === 'goblin') {
    // === GOBLIN WARRIOR: Hunched feral anatomy, sculpted ears, fierce brows, tusks, articulated arms, rimmed buckler & notched cleaver ===
    const legGeo = new THREE.CapsuleGeometry(0.135, 0.36, 5, 10);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, assets.bodyMat);
      leg.position.set(sx * 0.24, 0.32, 0);
      group.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), assets.secondaryMat);
      foot.position.set(sx * 0.24, 0.06, 0.08);
      group.add(foot);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.38, 5, 10), assets.bodyMat);
      arm.position.set(sx * 0.54, 1.06, 0.14);
      arm.rotation.z = sx * 0.25;
      arm.rotation.x = -0.35;
      group.add(arm);
    }

    const loin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.34, 12), assets.secondaryMat);
    loin.position.set(0, 0.65, 0);
    group.add(loin);

    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), assets.bodyMat);
    torso.scale.set(1.05, 1.15, 0.88);
    torso.position.set(0, 1.08, 0.06);
    torso.rotation.x = 0.2;
    group.add(torso);

    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.065, 8, 18), assets.accentMat);
    strap.position.set(0, 1.12, 0.06);
    strap.rotation.set(0.4, 0, 0.65);
    group.add(strap);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), assets.bodyMat);
    head.scale.set(1.05, 0.9, 1.12);
    head.position.set(0, 1.66, 0.25);
    group.add(head);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 7), assets.bodyMat);
    nose.rotation.x = Math.PI / 2 + 0.18;
    nose.position.set(0, 1.63, 0.66);
    group.add(nose);

    const earGeo = new THREE.ConeGeometry(0.11, 0.5, 8);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, assets.bodyMat);
      ear.position.set(sx * 0.48, 1.72, 0.22);
      ear.rotation.z = -sx * 1.18;
      ear.rotation.y = -sx * 0.25;
      group.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), _sharedGoblinEyeMat!);
      eye.position.set(sx * 0.14, 1.7, 0.56);
      group.add(eye);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.07), assets.secondaryMat);
      brow.position.set(sx * 0.14, 1.77, 0.57);
      brow.rotation.z = -sx * 0.32;
      group.add(brow);

      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.17, 6), _sharedFangMat!);
      tusk.position.set(sx * 0.12, 1.54, 0.58);
      group.add(tusk);
    }

    const mohawkGeo = new THREE.ConeGeometry(0.095, 0.34, 6);
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(mohawkGeo, assets.accentMat);
      spike.position.set(0, 1.98 - i * 0.055, 0.34 - i * 0.14);
      spike.rotation.x = -0.32 * i;
      group.add(spike);
    }

    const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.09, 14), assets.secondaryMat);
    buckler.rotation.z = Math.PI / 2;
    buckler.position.set(-0.64, 1.12, 0.22);
    const bucklerRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 18), assets.accentMat);
    bucklerRim.rotation.y = Math.PI / 2;
    bucklerRim.position.set(-0.67, 1.12, 0.22);
    const bucklerSpike = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 8), assets.accentMat);
    bucklerSpike.rotation.z = Math.PI / 2;
    bucklerSpike.position.set(-0.76, 1.12, 0.22);
    group.add(buckler, bucklerRim, bucklerSpike);

    const cleaverHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.38, 8), assets.secondaryMat);
    cleaverHilt.position.set(0.62, 1.02, 0.22);
    cleaverHilt.rotation.x = Math.PI / 3;
    const cleaver = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.08, 0.28), assets.accentMat);
    cleaver.position.set(0.62, 1.26, 0.38);
    cleaver.rotation.x = Math.PI / 3;
    group.add(cleaverHilt, cleaver);
  } else if (archetype === 'mage') {
    // === ASTRAL WARLOCK: Floating hooded cultist, layered embroidered robe, glowing cowl eyes, ringed staff & orbiting shards ===
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.72, 1.38, 16), assets.bodyMat);
    robe.position.y = 0.88;
    group.add(robe);

    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.055, 8, 24), assets.accentMat);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.22;
    group.add(hem);

    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.1, 0.1), assets.accentMat);
    sash.position.set(0, 0.82, 0.48);
    sash.rotation.x = -0.18;
    group.add(sash);

    const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.42, 0.38, 14), assets.secondaryMat);
    mantle.position.y = 1.52;
    group.add(mantle);

    for (const sx of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.65, 10), assets.bodyMat);
      sleeve.position.set(sx * 0.52, 1.24, 0.12);
      sleeve.rotation.z = sx * 0.35;
      group.add(sleeve);
    }

    const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.8, 14), assets.secondaryMat);
    cowl.position.set(0, 2.02, 0.02);
    cowl.rotation.x = -0.18;
    group.add(cowl);

    const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.036, 8, 18), assets.accentMat);
    cowlRim.position.set(0, 1.88, 0.2);
    group.add(cowlRim);

    const voidFace = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), assets.secondaryMat);
    voidFace.position.set(0, 1.88, 0.14);
    group.add(voidFace);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), _sharedMageEyeMat!);
      eye.scale.set(1.2, 0.75, 0.8);
      eye.position.set(sx * 0.11, 1.9, 0.39);
      group.add(eye);
    }

    const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const shard = new THREE.Mesh(shardGeo, assets.accentMat);
      shard.position.set(Math.cos(a) * 0.8, 1.35 + (i % 2) * 0.28, Math.sin(a) * 0.8);
      group.add(shard);
    }

    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.06, 2.15, 10), assets.secondaryMat);
    staff.position.set(0.68, 1.25, 0.28);
    staff.rotation.x = 0.15;
    const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 18), assets.accentMat);
    staffRing.position.set(0.68, 2.38, 0.44);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), assets.accentMat);
    orb.position.set(0.68, 2.38, 0.44);
    group.add(staff, staffRing, orb);
  } else if (archetype === 'golem') {
    // === IRON RUNE GOLEM: Faceted stone colossus, layered rune pauldrons, glowing reactor cage & clawed rune gauntlets ===
    const pillarGeo = new THREE.CylinderGeometry(0.3, 0.37, 1.05, 10);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(pillarGeo, assets.secondaryMat);
      leg.position.set(sx * 0.56, 0.52, 0);
      group.add(leg);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.84), assets.bodyMat);
      foot.position.set(sx * 0.56, 0.12, 0.1);
      group.add(foot);

      const kneeRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.065, 8, 16), assets.accentMat);
      kneeRing.rotation.x = Math.PI / 2;
      kneeRing.position.set(sx * 0.56, 0.75, 0);
      group.add(kneeRing);
    }

    const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), assets.bodyMat);
    chest.scale.set(1.25, 1.15, 0.92);
    chest.position.y = 1.85;
    group.add(chest);

    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 18), assets.secondaryMat);
    coreRing.position.set(0, 1.85, 0.74);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), assets.accentMat);
    core.position.set(0, 1.85, 0.8);
    group.add(coreRing, core);

    const boulderGeo = new THREE.DodecahedronGeometry(0.62, 1);
    const fistGeo = new THREE.BoxGeometry(0.56, 0.95, 0.56);
    for (const sx of [-1, 1]) {
      const shoulder = new THREE.Mesh(boulderGeo, assets.bodyMat);
      shoulder.position.set(sx * 1.22, 2.38, 0);
      group.add(shoulder);

      const shoulderRune = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 6, 14), assets.accentMat);
      shoulderRune.position.set(sx * 1.22, 2.38, 0.28);
      group.add(shoulderRune);

      const fist = new THREE.Mesh(fistGeo, assets.secondaryMat);
      fist.position.set(sx * 1.32, 1.32, 0.25);
      fist.rotation.x = -0.2;
      group.add(fist);

      const runeBand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.6), assets.accentMat);
      runeBand.position.set(sx * 1.32, 1.1, 0.25);
      group.add(runeBand);
    }

    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.68, 10), assets.secondaryMat);
    helm.position.set(0, 2.88, 0.08);
    const crownSpike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), assets.accentMat);
    crownSpike.position.set(0, 3.38, 0.06);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.22), assets.accentMat);
    visor.position.set(0, 2.9, 0.44);
    group.add(helm, crownSpike, visor);
  } else if (archetype === 'boss' || archetype === 'raid_boss') {
    // === DRAGONKIN WORLD BOSS (Ignis) & COSMIC VOID-DRAGON RAID BOSS (Abyss Bahamut) ===
    const tex = getCharacterDetailTextures();
    const legGeo = new THREE.CylinderGeometry(0.24 * scale, 0.3 * scale, 0.74 * scale, 12);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, assets.bodyMat);
      leg.position.set(sx * 0.34 * scale, 0.37 * scale, 0);
      group.add(leg);
      for (const cx of [-0.1, 0, 0.1]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.22 * scale, 6), _sharedFangMat!);
        claw.rotation.x = Math.PI / 2;
        claw.position.set((sx * 0.34 + cx) * scale, 0.07 * scale, 0.32 * scale);
        group.add(claw);
      }
    }

    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76 * scale, 1), assets.bodyMat);
    torso.scale.set(1.1, 1.22, 0.88);
    torso.position.y = 1.24 * scale;
    torso.castShadow = true;
    group.add(torso);

    const coreMat = isRaid ? new THREE.MeshBasicMaterial({ color: 0xe879f9 }) : assets.accentMat;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34 * scale, 0), coreMat);
    core.position.set(0, 1.28 * scale, 0.58 * scale);
    group.add(core);

    const plateMat = isRaid
      ? new THREE.MeshPhysicalMaterial({
          color: 0xf59e0b,
          roughness: 0.22,
          metalness: 0.88,
          clearcoat: 0.55,
          bumpMap: tex.armorBump,
          bumpScale: 0.02,
        })
      : assets.accentMat;

    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.42 * scale, 0.055 * scale, 8, 22), plateMat);
    coreRing.position.set(0, 1.28 * scale, 0.54 * scale);
    group.add(coreRing);

    const pauldronGeo = new THREE.DodecahedronGeometry(0.44 * scale, 1);
    for (const sx of [-1, 1]) {
      const pauldron = new THREE.Mesh(pauldronGeo, plateMat);
      pauldron.scale.set(1.15, 0.75, 1.0);
      pauldron.position.set(sx * 0.78 * scale, 1.78 * scale, 0);
      group.add(pauldron);

      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16 * scale, 0.56 * scale, 6, 12), assets.bodyMat);
      arm.position.set(sx * 0.78 * scale, 1.22 * scale, 0.14 * scale);
      arm.rotation.z = sx * 0.18;
      arm.rotation.x = -0.3;
      group.add(arm);
    }

    // Sculpted Dragon Head, Jaw, Nostrils, Fangs & Glowing Eyes
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.72 * scale, 0.62 * scale, 0.86 * scale), assets.bodyMat);
    head.position.set(0, 2.08 * scale, 0.18 * scale);
    group.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.48 * scale, 0.34 * scale, 0.65 * scale), assets.secondaryMat);
    snout.position.set(0, 1.98 * scale, 0.72 * scale);
    group.add(snout);

    const eyeMat = isRaid ? _sharedBossEyeMat! : _sharedGoblinEyeMat!;
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 10, 8), eyeMat);
      eye.position.set(sx * 0.22 * scale, 2.16 * scale, 0.58 * scale);
      const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 0.08 * scale, 0.24 * scale), plateMat);
      browRidge.position.set(sx * 0.22 * scale, 2.27 * scale, 0.58 * scale);
      browRidge.rotation.z = -sx * 0.25;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.22 * scale, 6), _sharedFangMat!);
      fang.rotation.x = Math.PI;
      fang.position.set(sx * 0.16 * scale, 1.8 * scale, 0.92 * scale);
      group.add(eye, browRidge, fang);
    }

    // Spiked Dragon Tail with Dorsal Plates
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28 * scale, 1.7 * scale, 10), assets.secondaryMat);
    tail.position.set(0, 0.75 * scale, -0.95 * scale);
    tail.rotation.x = -Math.PI * 0.36;
    group.add(tail);
    for (let s = 0; s < 4; s++) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.09 * scale, 0.3 * scale, 6), plateMat);
      spine.position.set(0, (1.65 - s * 0.28) * scale, (-0.52 - s * 0.26) * scale);
      spine.rotation.x = -0.6;
      group.add(spine);
    }

    // Sculpted Dragon Greatblade (Hilt, Crossguard, Blade & Beveled Tip)
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(0.86 * scale, 1.42 * scale, 0.42 * scale);
    bladeGroup.rotation.x = Math.PI / 3;
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.065 * scale, 0.52 * scale, 8), assets.secondaryMat);
    hilt.position.y = -0.68 * scale;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.14 * scale, 0.22 * scale), plateMat);
    guard.position.y = -0.4 * scale;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 1.72 * scale, 0.28 * scale), plateMat);
    blade.position.y = 0.45 * scale;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.19 * scale, 0.42 * scale, 4), plateMat);
    tip.position.y = 1.52 * scale;
    tip.rotation.y = Math.PI / 4;
    bladeGroup.add(hilt, guard, blade, tip);
    group.add(bladeGroup);

    if (isRaid) {
      const eclipseHalo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.18, 12, 36), plateMat);
      eclipseHalo.position.set(0, 1.45 * scale, -0.7 * scale);
      eclipseHalo.name = 'raidEclipseHalo';
      group.add(eclipseHalo);
    }

    // Breakable Ringed Dragon Horns
    if (assets.hornGeo) {
      const twinHorns = new THREE.Group();
      for (const sx of [-1, 1]) {
        const h = new THREE.Mesh(assets.hornGeo, plateMat);
        h.position.set(sx * (isRaid ? 1.15 : 0.88), 2.5 * scale, 0.36 * scale);
        h.rotation.x = Math.PI / 5;
        h.rotation.z = -sx * 0.32;
        twinHorns.add(h);
        const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.13 * scale, 0.032 * scale, 8, 14), assets.secondaryMat);
        hRing.position.set(sx * (isRaid ? 0.96 : 0.72), 2.34 * scale, 0.3 * scale);
        hRing.rotation.x = Math.PI / 2;
        twinHorns.add(hRing);
      }
      hornMesh = twinHorns;
      group.add(twinHorns);
    }

    // Breakable Ribbed Dragon Wings
    if (assets.wingGeo) {
      wingGroup = new THREE.Group();
      for (const sx of [-1, 1]) {
        const upperWing = new THREE.Mesh(assets.wingGeo, assets.accentMat);
        upperWing.position.set(sx * (isRaid ? 3.5 : 2.6), 1.58 * scale, -0.9);
        upperWing.rotation.z = -sx * 0.38;
        wingGroup.add(upperWing);

        const wingSpar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.15, isRaid ? 5.2 : 4.1, 8),
          plateMat
        );
        wingSpar.position.set(sx * (isRaid ? 3.5 : 2.6), 1.92 * scale, -0.82);
        wingSpar.rotation.z = Math.PI / 2 - sx * 0.38;
        wingGroup.add(wingSpar);

        const lowerWing = new THREE.Mesh(assets.wingGeo, plateMat);
        lowerWing.scale.set(0.74, 0.54, 0.8);
        lowerWing.position.set(sx * (isRaid ? 2.8 : 2.1), 1.1 * scale, -1.1);
        lowerWing.rotation.z = sx * 0.22;
        wingGroup.add(lowerWing);
      }
      group.add(wingGroup);
    }
  } else if (archetype === 'frost_wolf') {
    // === 1. FROST WOLF: Sleek quadruped icy wolf with fur ruff, paws, fangs, dorsal ice crystals & glowing eyes ===
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.05, 6, 14), assets.bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.8, 0);
    group.add(body);
    const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 8, 16), assets.secondaryMat);
    ruff.position.set(0, 0.94, 0.56);
    group.add(ruff);
    const legGeo = new THREE.CapsuleGeometry(0.095, 0.44, 5, 10);
    for (const sx of [-0.26, 0.26]) {
      for (const sz of [-0.52, 0.52]) {
        const leg = new THREE.Mesh(legGeo, assets.bodyMat);
        leg.position.set(sx, 0.34, sz);
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), assets.secondaryMat);
        paw.scale.set(1, 0.65, 1.25);
        paw.position.set(sx, 0.08, sz + 0.05);
        group.add(leg, paw);
      }
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), assets.bodyMat);
    head.scale.set(0.95, 0.85, 1.15);
    head.position.set(0, 1.1, 0.92);
    group.add(head);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 10), assets.secondaryMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 1.0, 1.38);
    group.add(snout);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), assets.secondaryMat);
      ear.position.set(sx * 0.19, 1.42, 0.82);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), _sharedMageEyeMat!);
      eye.position.set(sx * 0.16, 1.15, 1.22);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 6), _sharedFangMat!);
      fang.rotation.x = Math.PI;
      fang.position.set(sx * 0.09, 0.9, 1.44);
      group.add(ear, eye, fang);
    }
    for (let i = 0; i < 4; i++) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 6), assets.accentMat);
      spine.position.set(0, 1.2, 0.42 - i * 0.32);
      spine.rotation.x = -0.32;
      group.add(spine);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.92, 10), assets.secondaryMat);
    tail.position.set(0, 0.95, -1.06);
    tail.rotation.x = -1.1;
    group.add(tail);
  } else if (archetype === 'magma_golem') {
    // === 2. MAGMA GOLEM: Obsidian volcanic colossus with glowing lava veins, reactor cage, shoulder spikes & magma fists ===
    const legGeo = new THREE.BoxGeometry(0.56, 0.95, 0.56);
    for (const sx of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(legGeo, assets.bodyMat);
      leg.position.set(sx, 0.48, 0);
      const kneeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.6), assets.accentMat);
      kneeGlow.position.set(sx, 0.62, 0);
      group.add(leg, kneeGlow);
    }
    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.96, 1), assets.bodyMat);
    torso.scale.set(1.18, 1.1, 0.95);
    torso.position.set(0, 1.62, 0);
    group.add(torso);
    const lavaRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 18), assets.secondaryMat);
    lavaRing.position.set(0, 1.68, 0.72);
    const lavaCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), assets.accentMat);
    lavaCore.position.set(0, 1.68, 0.78);
    group.add(lavaRing, lavaCore);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.62), assets.secondaryMat);
    head.position.set(0, 2.58, 0.12);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.14), assets.accentMat);
    visor.position.set(0, 2.62, 0.42);
    group.add(head, visor);
    for (const sx of [-1, 1]) {
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), assets.secondaryMat);
      shoulder.position.set(sx * 1.18, 2.1, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.54, 6), assets.accentMat);
      spike.position.set(sx * 1.26, 2.66, 0);
      spike.rotation.z = -sx * 0.25;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.15, 0.48), assets.bodyMat);
      arm.position.set(sx * 1.28, 1.22, 0.15);
      const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), assets.accentMat);
      fist.position.set(sx * 1.28, 0.62, 0.22);
      group.add(shoulder, spike, arm, fist);
    }
  } else if (archetype === 'sakura_kitsune') {
    // === 3. SAKURA KITSUNE: Graceful spirit fox with gold shrine collar, floating blossom halo & 5 fanned spirit tails ===
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.88, 8, 14), assets.bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.76, 0);
    group.add(body);
    const legGeo = new THREE.CapsuleGeometry(0.075, 0.46, 5, 10);
    for (const sx of [-0.22, 0.22]) {
      for (const sz of [-0.42, 0.42]) {
        const leg = new THREE.Mesh(legGeo, assets.secondaryMat);
        leg.position.set(sx, 0.31, sz);
        group.add(leg);
      }
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 8, 18), assets.accentMat);
    collar.position.set(0, 0.96, 0.52);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), assets.accentMat);
    bell.position.set(0, 0.72, 0.72);
    group.add(collar, bell);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 12), assets.bodyMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 1.12, 0.86);
    group.add(head);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), assets.secondaryMat);
      ear.position.set(sx * 0.2, 1.46, 0.68);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), _sharedGoblinEyeMat!);
      eye.position.set(sx * 0.14, 1.16, 1.05);
      group.add(ear, eye);
    }
    for (let t = -2; t <= 2; t++) {
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 1.04, 10),
        t % 2 === 0 ? assets.secondaryMat : assets.bodyMat
      );
      tail.position.set(t * 0.22, 1.08 + Math.abs(t) * 0.04, -0.82);
      tail.rotation.x = -0.85;
      tail.rotation.z = -t * 0.28;
      group.add(tail);
    }
  } else if (archetype === 'crystal_wyrm') {
    // === 4. CRYSTAL WYRM: Prismatic faceted glacial wyrm with orbiting crystal halo, twin feathered ice wings & horned crest ===
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), assets.bodyMat);
    torso.scale.set(0.9, 1.1, 1.45);
    torso.position.set(0, 1.25, 0);
    group.add(torso);
    const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 22), assets.accentMat);
    chestRing.position.set(0, 1.25, 0);
    group.add(chestRing);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.88, 12), assets.bodyMat);
    neck.position.set(0, 1.85, 0.65);
    neck.rotation.x = 0.45;
    group.add(neck);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.88, 8), assets.accentMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 2.15, 1.15);
    group.add(head);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), _sharedMageEyeMat!);
      eye.position.set(sx * 0.16, 2.22, 1.18);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.6, 8), assets.accentMat);
      horn.position.set(sx * 0.22, 2.46, 0.86);
      horn.rotation.x = -0.4;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 0.08), assets.accentMat);
      wing.position.set(sx * 1.15, 1.65, -0.1);
      wing.rotation.z = sx * 0.32;
      const wingRib = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.7, 8), assets.secondaryMat);
      wingRib.position.set(sx * 1.15, 1.86, -0.06);
      wingRib.rotation.z = Math.PI / 2 + sx * 0.32;
      group.add(eye, horn, wing, wingRib);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 8), assets.secondaryMat);
    tail.rotation.x = -Math.PI / 2 - 0.25;
    tail.position.set(0, 1.05, -1.45);
    group.add(tail);
  } else if (archetype === 'snow_yeti') {
    // === 5. SNOW YETI: Broad shaggy alpine beast with furrowed brow, tusks, curved frost horns & clawed fists ===
    for (const sx of [-0.46, 0.46]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 6, 12), assets.bodyMat);
      leg.position.set(sx, 0.44, 0);
      group.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.92, 16, 14), assets.bodyMat);
    torso.scale.set(1.15, 1.15, 0.92);
    torso.position.set(0, 1.48, 0);
    group.add(torso);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), assets.secondaryMat);
    chest.position.set(0, 1.52, 0.55);
    group.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), assets.bodyMat);
    head.position.set(0, 2.38, 0.28);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.2), assets.secondaryMat);
    brow.position.set(0, 2.54, 0.68);
    group.add(head, brow);
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 8), assets.accentMat);
      horn.position.set(sx * 0.42, 2.74, 0.24);
      horn.rotation.z = -sx * 0.55;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), _sharedMageEyeMat!);
      eye.position.set(sx * 0.16, 2.44, 0.72);
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), _sharedFangMat!);
      tusk.position.set(sx * 0.14, 2.22, 0.72);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.92, 6, 12), assets.bodyMat);
      arm.position.set(sx * 1.15, 1.28, 0.15);
      arm.rotation.z = sx * 0.18;
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), assets.secondaryMat);
      fist.position.set(sx * 1.28, 0.68, 0.24);
      group.add(horn, eye, tusk, arm, fist);
    }
  } else if (
    archetype === 'skeleton_swordsman' ||
    archetype === 'goblin_axeman' ||
    archetype === 'orc_halberdier' ||
    archetype === 'dark_mage_staff' ||
    archetype === 'frost_knight_lance'
  ) {
    // === 5 ARMED MONSTERS (refined articulated bodies, PBR brushed metal/wood weapons & distinct headgear) ===
    const tex = getCharacterDetailTextures();
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6edf5,
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.45,
      bumpMap: tex.armorBump,
      bumpScale: 0.015,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.8,
      metalness: 0.04,
      bumpMap: tex.woodBump,
      bumpScale: 0.024,
    });
    const isTall = archetype === 'orc_halberdier' || archetype === 'frost_knight_lance';
    const isSlender = archetype === 'skeleton_swordsman' || archetype === 'dark_mage_staff';
    const legH = isTall ? 0.82 : 0.66;
    const legR = isSlender ? 0.11 : 0.19;

    if (archetype === 'dark_mage_staff') {
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.65, 16), assets.bodyMat);
      robe.position.set(0, 0.85, 0);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 22), assets.accentMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, 0.15, 0);
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.08), assets.accentMat);
      sash.position.set(0, 0.88, 0.4);
      sash.rotation.x = -0.22;
      group.add(robe, trim, sash);
    } else {
      for (const sx of [-0.24, 0.24]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(legR, legR * 0.88, legH, 12), assets.secondaryMat);
        leg.position.set(sx, legH / 2, 0);
        const boot = new THREE.Mesh(new THREE.BoxGeometry(legR * 1.9, 0.16, legR * 2.4), assets.secondaryMat);
        boot.position.set(sx, 0.08, 0.05);
        group.add(leg, boot);
      }
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(isSlender ? 0.3 : 0.45, isSlender ? 0.24 : 0.36, isTall ? 0.98 : 0.78, 14),
        assets.bodyMat
      );
      torso.position.set(0, legH + (isTall ? 0.48 : 0.38), 0);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(isSlender ? 0.25 : 0.38, 0.055, 8, 18), assets.accentMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.set(0, legH + 0.06, 0);
      group.add(torso, belt);
      for (const sx of [-1, 1]) {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(isSlender ? 0.17 : 0.27, 12, 10), assets.secondaryMat);
        pauldron.scale.set(1.05, 0.78, 1.0);
        pauldron.position.set(sx * (isSlender ? 0.36 : 0.54), legH + (isTall ? 0.82 : 0.66), 0);
        const arm = new THREE.Mesh(
          new THREE.CapsuleGeometry(isSlender ? 0.075 : 0.12, 0.42, 5, 10),
          assets.bodyMat
        );
        arm.position.set(sx * (isSlender ? 0.4 : 0.58), legH + (isTall ? 0.48 : 0.36), 0.12);
        arm.rotation.x = -0.32;
        group.add(pauldron, arm);
      }
    }

    const headY = archetype === 'dark_mage_staff' ? 1.88 : legH + (isTall ? 1.24 : 1.02);
    const head = new THREE.Mesh(new THREE.SphereGeometry(isTall ? 0.34 : 0.3, 16, 14), assets.bodyMat);
    head.position.set(0, headY, 0.04);
    group.add(head);

    const eyeMat =
      archetype === 'skeleton_swordsman'
        ? new THREE.MeshBasicMaterial({ color: 0x4ade80 })
        : archetype === 'frost_knight_lance'
        ? _sharedMageEyeMat!
        : _sharedBossEyeMat!;
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), eyeMat);
      eye.position.set(sx * 0.11, headY + 0.03, 0.3);
      group.add(eye);
    }

    if (archetype === 'dark_mage_staff') {
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.76, 14), assets.secondaryMat);
      hood.position.set(0, headY + 0.34, -0.04);
      const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 16), assets.accentMat);
      hoodTrim.position.set(0, headY + 0.04, 0.18);
      group.add(hood, hoodTrim);
    } else if (archetype === 'frost_knight_lance') {
      const visor = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 8, 16), assets.accentMat);
      visor.rotation.x = Math.PI / 2;
      visor.position.set(0, headY + 0.06, 0.04);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 8), assets.accentMat);
      plume.position.set(0, headY + 0.48, -0.06);
      plume.rotation.x = -0.3;
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.25, 0.11, 8), assets.secondaryMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-0.64, headY - 0.55, 0.38);
      const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 8, 18), assets.accentMat);
      shieldRim.position.set(-0.64, headY - 0.55, 0.43);
      group.add(visor, plume, shield, shieldRim);
    } else if (archetype === 'goblin_axeman' || archetype === 'orc_halberdier') {
      const helmCap = new THREE.Mesh(new THREE.SphereGeometry(isTall ? 0.36 : 0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), metalMat);
      helmCap.position.set(0, headY + 0.04, 0.04);
      group.add(helmCap);
      for (const sx of [-1, 1]) {
        const helmHorn = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.36, 8), _sharedFangMat!);
        helmHorn.position.set(sx * 0.32, headY + 0.24, 0.02);
        helmHorn.rotation.z = -sx * 0.65;
        group.add(helmHorn);
      }
    }

    const weapon = new THREE.Group();
    weapon.position.set(isSlender ? 0.52 : 0.68, headY - 0.55, 0.36);
    weapon.rotation.x = 0.35;

    if (archetype === 'skeleton_swordsman') {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.45, 10), woodMat);
      const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), assets.accentMat);
      pommel.position.y = -0.24;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.13), assets.accentMat);
      guard.position.y = 0.22;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.06), metalMat);
      blade.position.y = 1.08;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 4), metalMat);
      tip.position.y = 2.04;
      weapon.add(hilt, pommel, guard, blade, tip);
    } else if (archetype === 'goblin_axeman') {
      const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.06, 1.88, 10), woodMat);
      haft.position.y = 0.65;
      const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.08), metalMat);
      bladeL.position.set(-0.3, 1.32, 0);
      const bladeR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.08), metalMat);
      bladeR.position.set(0.3, 1.32, 0);
      const edgeGlow = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.1), assets.accentMat);
      edgeGlow.position.set(0, 1.32, 0);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), metalMat);
      finial.position.y = 1.72;
      weapon.add(haft, bladeL, bladeR, edgeGlow, finial);
    } else if (archetype === 'orc_halberdier') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 2.75, 10), woodMat);
      pole.position.y = 1.0;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 10), assets.accentMat);
      collar.position.y = 2.05;
      const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.58, 0.07), metalMat);
      axeHead.position.set(0.28, 2.05, 0);
      const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.68, 6), metalMat);
      spearTip.position.y = 2.66;
      weapon.add(pole, collar, axeHead, spearTip);
    } else if (archetype === 'dark_mage_staff') {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.065, 2.35, 10), woodMat);
      rod.position.y = 0.85;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.048, 8, 18), assets.secondaryMat);
      ring.position.y = 2.15;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), assets.accentMat);
      orb.position.y = 2.15;
      weapon.add(rod, ring, orb);
    } else if (archetype === 'frost_knight_lance') {
      const guard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 10), assets.secondaryMat);
      guard.position.y = 0.25;
      const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 8, 18), metalMat);
      guardRing.rotation.x = Math.PI / 2;
      guardRing.position.y = 0.06;
      const lance = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.58, 10), assets.accentMat);
      lance.position.y = 1.66;
      weapon.add(guard, guardRing, lance);
    }
    group.add(weapon);
  } else if (archetype === 'santa_boss') {
    // === CHRISTMAS EVENT BOSS: 聖夜の覇王サンタクロース (PBR Velvet coat, plush fur, gold trim, beard, hat, giant gift sack & candy-cane warhammer!) ===
    const tex = getCharacterDetailTextures();
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.72,
      metalness: 0.06,
      bumpMap: tex.fabricBump,
      bumpScale: 0.028,
    });
    const whiteFurMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.92,
      metalness: 0.02,
      bumpMap: tex.fabricBump,
      bumpScale: 0.036,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.36,
      metalness: 0.42,
      bumpMap: tex.armorBump,
      bumpScale: 0.015,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      roughness: 0.2,
      metalness: 0.88,
      clearcoat: 0.55,
      bumpMap: tex.armorBump,
      bumpScale: 0.012,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.62, metalness: 0.02 });
    const sackMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      roughness: 0.88,
      metalness: 0.03,
      bumpMap: tex.fabricBump,
      bumpScale: 0.032,
    });

    // 1. Boots
    for (const sx of [-0.9, 0.9]) {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 1.25), bootMat);
      boot.position.set(sx, 0.48, 0.15);
      group.add(boot);
    }
    // 2. Crimson Coat Torso + White Fur Hem
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.15, 2.9, 12), redMat);
    coat.position.set(0, 2.35, 0);
    group.add(coat);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.26, 8, 18), whiteFurMat);
    hem.rotation.x = Math.PI / 2;
    hem.position.set(0, 0.96, 0);
    group.add(hem);
    // 3. Black Belt + Golden Buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.94, 0.42, 12), bootMat);
    belt.position.set(0, 2.1, 0);
    group.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.56, 0.26), goldMat);
    buckle.position.set(0, 2.1, 1.88);
    group.add(buckle);
    // 4. Head, Rosy Cheeks & Fluffy White Beard
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.02, 12, 12), skinMat);
    head.position.set(0, 4.45, 0.1);
    group.add(head);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.96, 1.45, 9), whiteFurMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 3.62, 0.65);
    group.add(beard);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), bootMat);
      eye.position.set(sx * 0.34, 4.62, 0.98);
      group.add(eye);
      // Red arms with white cuffs
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.42, 1.9, 8), redMat);
      arm.position.set(sx * 2.05, 3.05, 0.2);
      arm.rotation.z = sx * 0.35;
      group.add(arm);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.14, 6, 12), whiteFurMat);
      cuff.position.set(sx * 2.35, 2.25, 0.28);
      group.add(cuff);
    }
    // 5. Breakable Santa Hat (mapped to hornMesh for Part Break!)
    const santaHatGroup = new THREE.Group();
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.24, 8, 16), whiteFurMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.set(0, 5.2, 0.1);
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.85, 10), redMat);
    hatCone.position.set(0.18, 6.08, -0.08);
    hatCone.rotation.z = -0.26;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), whiteFurMat);
    pom.position.set(0.48, 7.0, -0.15);
    santaHatGroup.add(hatBrim, hatCone, pom);
    hornMesh = santaHatGroup;
    group.add(santaHatGroup);

    // 6. Breakable Giant Gift Sack on Back (mapped to wingGroup for Part Break!)
    wingGroup = new THREE.Group();
    const sack = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 10), sackMat);
    sack.scale.set(1.15, 1.35, 0.95);
    sack.position.set(0, 3.1, -1.95);
    const giftBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
    giftBox1.position.set(-0.65, 4.75, -1.85);
    const giftBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), goldMat);
    giftBox2.position.set(0.55, 4.68, -1.78);
    wingGroup.add(sack, giftBox1, giftBox2);
    group.add(wingGroup);

    // 7. Giant Striped Candy-Cane Warhammer in Right Hand
    const caneGroup = new THREE.Group();
    caneGroup.position.set(2.45, 2.25, 0.95);
    caneGroup.rotation.x = 0.45;
    const caneShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8), whiteFurMat);
    caneShaft.position.y = 1.6;
    caneGroup.add(caneShaft);
    for (let s = 0; s < 5; s++) {
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 8), redMat);
      stripe.position.y = 0.2 + s * 0.72;
      caneGroup.add(stripe);
    }
    const hammerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 2.0, 10), redMat);
    hammerHead.rotation.z = Math.PI / 2;
    hammerHead.position.y = 3.55;
    const hammerRim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.35, 10), goldMat);
    hammerRim.rotation.z = Math.PI / 2;
    hammerRim.position.y = 3.55;
    caneGroup.add(hammerHead, hammerRim);
    group.add(caneGroup);
  } else if (archetype === 'namahage_boss') {
    // === JANUARY LIMITED EVENT BOSS: 荒ぶる来訪神・大鬼なまはげ (Fierce Red Oni Mask, Twin Horns, Layered Straw Kede Cloak, Giant Cleaver & Wooden Pail) ===
    const oniRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.12 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.92, metalness: 0.02 });
    const strawDarkMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.94, metalness: 0.02 });
    const indigoMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.08 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.05 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.82,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.35, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8, metalness: 0.05 });

    // 1. Straw Sandals & Shin Wraps (grounded at y = 0)
    for (const sx of [-0.95, 0.95]) {
      const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 1.35), strawDarkMat);
      sandal.position.set(sx, 0.18, 0.14);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.05, 8), indigoMat);
      shin.position.set(sx, 0.85, 0.05);
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.1, 6, 12), strawMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(sx, 0.95, 0.05);
      group.add(sandal, shin, wrap);
    }

    // 2. Layered Straw Kede Cloak (藁簑・ケデ) & Crimson Obi Sash
    const lowerKede = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.55, 2.05, 14), strawMat);
    lowerKede.position.set(0, 1.92, 0);
    const upperKede = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.25, 1.65, 14), strawDarkMat);
    upperKede.position.set(0, 3.25, 0);
    const obiSash = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 2.02, 0.45, 14), oniRedMat);
    obiSash.position.set(0, 2.45, 0);
    const shimenawa = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.16, 8, 18), goldMat);
    shimenawa.rotation.x = Math.PI / 2;
    shimenawa.position.set(0, 2.45, 0);
    group.add(lowerKede, upperKede, obiSash, shimenawa);

    // 3. Muscular Indigo Kimono Arms with Straw Shoulder Mantle
    const shoulderMantle = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.34, 8, 16), strawMat);
    shoulderMantle.rotation.x = Math.PI / 2;
    shoulderMantle.position.set(0, 3.92, 0);
    group.add(shoulderMantle);

    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 2.1, 8), indigoMat);
      arm.position.set(sx * 2.15, 3.15, 0.25);
      arm.rotation.z = sx * 0.34;
      const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.42, 8), strawMat);
      bracer.position.set(sx * 2.48, 2.3, 0.32);
      bracer.rotation.z = sx * 0.34;
      group.add(arm, bracer);
    }

    // 4. Fierce Red Oni Namahage Mask Head, Glowing Gold Eyes, Fangs & Wild Black Mane
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.95, 1.65), oniRedMat);
    head.position.set(0, 4.95, 0.18);
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(1.28, 10, 10), hairMat);
    hairCrown.scale.set(1.12, 0.92, 1.15);
    hairCrown.position.set(0, 5.45, -0.35);
    const hairBack = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.35, 10), hairMat);
    hairBack.position.set(0, 4.45, -0.92);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.46, 0.25), hairMat);
    mouth.position.set(0, 4.35, 0.98);
    group.add(head, hairCrown, hairBack, mouth);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), goldMat);
      eye.position.set(sx * 0.46, 5.18, 0.98);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.22), hairMat);
      brow.position.set(sx * 0.46, 5.52, 1.02);
      brow.rotation.z = -sx * 0.35;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 6), ivoryMat);
      fang.position.set(sx * 0.36, 4.34, 1.08);
      group.add(eye, brow, fang);
    }

    // 5. Breakable Twin Oni Horns & Demon Crest (mapped to hornMesh for Part Break!)
    const hornCrownGroup = new THREE.Group();
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.55, 8), ivoryMat);
      horn.position.set(sx * 0.62, 6.45, 0.42);
      horn.rotation.z = -sx * 0.28;
      horn.rotation.x = 0.22;
      hornCrownGroup.add(horn);
    }
    const foreheadCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
    foreheadCrest.position.set(0, 5.82, 0.98);
    hornCrownGroup.add(foreheadCrest);
    hornMesh = hornCrownGroup;
    group.add(hornCrownGroup);

    // 6. Breakable Back Straw Mantle & Shide Talismans (mapped to wingGroup for Part Break!)
    wingGroup = new THREE.Group();
    const backKede = new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.85, 10), strawMat);
    backKede.position.set(0, 3.35, -1.65);
    backKede.rotation.x = -0.35;
    wingGroup.add(backKede);
    for (const sx of [-1.1, 0, 1.1]) {
      const shide = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.08), ivoryMat);
      shide.position.set(sx, 3.6, -2.18);
      shide.rotation.z = sx * 0.18;
      wingGroup.add(shide);
    }
    group.add(wingGroup);

    // 7. Right Hand: Giant Japanese Cleaver Knife (大出刃包丁)
    const cleaverGroup = new THREE.Group();
    cleaverGroup.position.set(2.58, 2.2, 0.85);
    cleaverGroup.rotation.x = 0.38;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.45, 8), woodMat);
    handle.position.y = 0.35;
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.42), goldMat);
    bolster.position.y = 1.12;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.15, 1.05), steelMat);
    blade.position.set(0, 2.75, 0.28);
    const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 4), steelMat);
    bladeTip.rotation.y = Math.PI / 4;
    bladeTip.scale.set(0.22, 1, 1);
    bladeTip.position.set(0, 4.7, 0.28);
    cleaverGroup.add(handle, bolster, blade, bladeTip);
    group.add(cleaverGroup);

    // 8. Left Hand: Traditional Wooden Pail (手桶)
    const pailGroup = new THREE.Group();
    pailGroup.position.set(-2.55, 2.05, 0.85);
    const pailBody = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.62, 1.18, 12), woodMat);
    const pailHoop = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.06, 6, 14), steelMat);
    pailHoop.rotation.x = Math.PI / 2;
    pailHoop.position.y = 0.24;
    const pailHandle = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 6, 12, Math.PI), woodMat);
    pailHandle.position.y = 0.58;
    pailGroup.add(pailBody, pailHoop, pailHandle);
    group.add(pailGroup);
  } else if (isExpandedMonsterArchetype(archetype)) {
    const spec = EXPANDED_MONSTER_MAP[archetype];
    const s = spec.scale;
    const eyeMat = _sharedGoblinEyeMat!;
    const fangMat = _sharedFangMat!;
    const wingTranslucentMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: spec.palette[2],
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.62,
      roughness: 0.18,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });

    if (spec.bodyKind === 'bee') {
      // === BEE / WASP COMPOSITE MODEL (Hovering thorax, striped abdomen, sharp stinger, compound eyes, antennae, translucent buzzing wings) ===
      const hoverY = 1.45 * s;
      const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 14, 12), assets.bodyMat);
      thorax.scale.set(0.95, 0.9, 1.15);
      thorax.position.set(0, hoverY, 0.18 * s);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 12, 10), assets.secondaryMat);
      head.position.set(0, hoverY + 0.04 * s, 0.68 * s);

      const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.5 * s, 14, 12), assets.bodyMat);
      abdomen.scale.set(0.86, 0.84, 1.55);
      abdomen.position.set(0, hoverY - 0.14 * s, -0.62 * s);
      abdomen.rotation.x = -0.22;

      // Iconic bee/wasp stripes wrapping abdomen
      for (const zOff of [-0.34, -0.64, -0.94]) {
        const stripe = new THREE.Mesh(
          new THREE.TorusGeometry(0.39 * s * (zOff === -0.94 ? 0.72 : 1), 0.075 * s, 8, 16),
          assets.secondaryMat
        );
        stripe.position.set(0, hoverY - 0.12 * s + (zOff + 0.64) * 0.16 * s, zOff * s);
        group.add(stripe);
      }

      // Sharp venomous stinger
      const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.56 * s, 8), assets.accentMat);
      stinger.rotation.x = -Math.PI / 2 - 0.25;
      stinger.position.set(0, hoverY - 0.26 * s, -1.42 * s);

      // Compound eyes + curved antennae + mandibles
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12 * s, 10, 8), assets.accentMat);
        eye.scale.set(0.8, 1.35, 0.9);
        eye.position.set(sx * 0.2 * s, hoverY + 0.08 * s, 0.88 * s);
        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * s, 0.025 * s, 0.42 * s, 6), assets.secondaryMat);
        antenna.position.set(sx * 0.14 * s, hoverY + 0.34 * s, 0.86 * s);
        antenna.rotation.x = 0.55;
        antenna.rotation.z = -sx * 0.35;
        group.add(eye, antenna);
      }

      // 6 tucked insect legs
      for (const sx of [-1, 1]) {
        for (const lz of [-0.08, 0.18, 0.42]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.02 * s, 0.42 * s, 6), assets.secondaryMat);
          leg.position.set(sx * 0.3 * s, hoverY - 0.36 * s, lz * s);
          leg.rotation.z = sx * 0.45;
          group.add(leg);
        }
      }

      // Royal crown crest for royal_guard_bee
      if (archetype === 'royal_guard_bee') {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 0.36 * s, 6), assets.accentMat);
        crown.position.set(0, hoverY + 0.42 * s, 0.66 * s);
        group.add(crown);
      }

      // Translucent buzzing double wings
      wingGroup = new THREE.Group();
      wingGroup.position.set(0, hoverY + 0.32 * s, 0.12 * s);
      for (const sx of [-1, 1]) {
        const foreWing = new THREE.Mesh(new THREE.SphereGeometry(0.46 * s, 10, 8), wingTranslucentMat);
        foreWing.scale.set(1.65, 0.07, 0.62);
        foreWing.position.set(sx * 0.68 * s, 0.18 * s, 0.08 * s);
        foreWing.rotation.z = sx * 0.35;
        foreWing.rotation.y = -sx * 0.22;
        const hindWing = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 8, 6), wingTranslucentMat);
        hindWing.scale.set(1.35, 0.06, 0.52);
        hindWing.position.set(sx * 0.5 * s, 0.08 * s, -0.22 * s);
        hindWing.rotation.z = sx * 0.24;
        wingGroup.add(foreWing, hindWing);
      }

      group.add(thorax, head, abdomen, stinger, wingGroup);
    } else if (spec.bodyKind === 'bird') {
      // === AVIAN / HAWK / OWL / CRANE COMPOSITE MODEL ===
      const hoverY = 1.65 * s;
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 12, 10), assets.bodyMat);
      torso.scale.set(0.82, 0.85, 1.48);
      torso.position.set(0, hoverY, 0);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 0.45 * s, 8), assets.bodyMat);
      neck.position.set(0, hoverY + 0.28 * s, 0.48 * s);
      neck.rotation.x = 0.45;

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 10, 10), assets.bodyMat);
      head.position.set(0, hoverY + 0.46 * s, 0.68 * s);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1 * s, 0.38 * s, 6), assets.accentMat);
      beak.rotation.x = Math.PI / 2 + 0.18;
      beak.position.set(0, hoverY + 0.42 * s, 0.98 * s);

      const tailFan = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.08 * s, 0.72 * s), assets.secondaryMat);
      tailFan.position.set(0, hoverY - 0.06 * s, -0.82 * s);
      tailFan.rotation.x = -0.18;

      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 8, 6), eyeMat);
        eye.position.set(sx * 0.16 * s, hoverY + 0.5 * s, 0.84 * s);
        const talon = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.42 * s, 6), assets.accentMat);
        talon.position.set(sx * 0.2 * s, hoverY - 0.42 * s, 0.06 * s);
        group.add(eye, talon);
      }

      wingGroup = new THREE.Group();
      wingGroup.position.set(0, hoverY + 0.12 * s, 0.05 * s);
      for (const sx of [-1, 1]) {
        const wingInner = new THREE.Mesh(new THREE.BoxGeometry(0.92 * s, 0.08 * s, 0.56 * s), assets.bodyMat);
        wingInner.position.set(sx * 0.65 * s, 0.08 * s, 0);
        wingInner.rotation.z = sx * 0.18;
        const wingOuter = new THREE.Mesh(new THREE.BoxGeometry(0.82 * s, 0.06 * s, 0.42 * s), assets.secondaryMat);
        wingOuter.position.set(sx * 1.38 * s, 0.14 * s, -0.08 * s);
        wingOuter.rotation.z = sx * 0.08;
        wingGroup.add(wingInner, wingOuter);
      }
      group.add(torso, neck, head, beak, tailFan, wingGroup);
    } else if (spec.bodyKind === 'bear') {
      // === BEAR (FOREST GRIZZLY / POLAR BEAR) COMPOSITE MODEL ===
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68 * s, 14, 12), assets.bodyMat);
      torso.scale.set(1.05, 0.92, 1.38);
      torso.position.set(0, 1.02 * s, 0);

      const shoulderHump = new THREE.Mesh(new THREE.SphereGeometry(0.54 * s, 12, 10), assets.secondaryMat);
      shoulderHump.position.set(0, 1.34 * s, 0.36 * s);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 12, 10), assets.bodyMat);
      head.position.set(0, 1.28 * s, 0.96 * s);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32 * s, 0.26 * s, 0.36 * s), assets.secondaryMat);
      snout.position.set(0, 1.18 * s, 1.34 * s);

      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 8, 8), assets.secondaryMat);
        ear.position.set(sx * 0.3 * s, 1.62 * s, 0.9 * s);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 8, 6), assets.accentMat);
        eye.position.set(sx * 0.18 * s, 1.36 * s, 1.3 * s);
        for (const lz of [-0.52, 0.56]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.2 * s, 0.88 * s, 8), assets.bodyMat);
          leg.position.set(sx * 0.44 * s, 0.44 * s, lz * s);
          const paw = new THREE.Mesh(new THREE.BoxGeometry(0.32 * s, 0.14 * s, 0.38 * s), assets.secondaryMat);
          paw.position.set(sx * 0.44 * s, 0.07 * s, (lz + 0.08) * s);
          group.add(leg, paw);
        }
        group.add(ear, eye);
      }
      group.add(torso, shoulderHump, head, snout);
    } else if (spec.bodyKind === 'serpent') {
      // === SERPENT / LAVA SALAMANDER COMPOSITE MODEL ===
      for (let seg = 0; seg < 6; seg++) {
        const radius = (0.34 - seg * 0.036) * s;
        const bodySeg = new THREE.Mesh(
          new THREE.SphereGeometry(Math.max(0.12 * s, radius), 10, 8),
          seg % 2 === 0 ? assets.bodyMat : assets.secondaryMat
        );
        const xWave = Math.sin(seg * 0.95) * 0.28 * s;
        bodySeg.position.set(xWave, 0.34 * s + (seg === 0 ? 0.32 * s : 0), (0.85 - seg * 0.44) * s);
        group.add(bodySeg);
      }
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.32 * s, 0.78 * s, 6), assets.bodyMat);
      head.rotation.x = Math.PI / 2;
      head.position.set(0, 0.72 * s, 1.24 * s);
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s, 8, 6), assets.accentMat);
        eye.position.set(sx * 0.18 * s, 0.84 * s, 1.22 * s);
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.32 * s, 5), assets.accentMat);
        crest.position.set(sx * 0.16 * s, 0.98 * s, 0.96 * s);
        crest.rotation.x = -0.5;
        group.add(eye, crest);
      }
      if (archetype === 'lava_salamander') {
        for (const sx of [-1, 1]) {
          for (const lz of [-0.35, 0.45]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.12 * s, 0.42 * s, 6), assets.secondaryMat);
            leg.position.set(sx * 0.45 * s, 0.2 * s, lz * s);
            leg.rotation.z = sx * 0.45;
            group.add(leg);
          }
        }
      }
      group.add(head);
    } else if (spec.bodyKind === 'tortoise') {
      // === MOSS TORTOISE COMPOSITE MODEL ===
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.76 * s, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        assets.bodyMat
      );
      shell.scale.set(1.02, 0.82, 1.22);
      shell.position.set(0, 0.36 * s, 0);
      const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * s, 0.68 * s, 0.22 * s, 10), assets.secondaryMat);
      plastron.position.set(0, 0.3 * s, 0);
      const mossCrest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * s, 0), assets.accentMat);
      mossCrest.position.set(0, 0.94 * s, -0.08 * s);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 10, 8), assets.secondaryMat);
      head.position.set(0, 0.46 * s, 0.98 * s);
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 8, 6), eyeMat);
        eye.position.set(sx * 0.16 * s, 0.54 * s, 1.18 * s);
        for (const lz of [-0.48, 0.48]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.2 * s, 0.42 * s, 8), assets.secondaryMat);
          leg.position.set(sx * 0.58 * s, 0.21 * s, lz * s);
          group.add(leg);
        }
        group.add(eye);
      }
      group.add(shell, plastron, mossCrest, head);
    } else if (spec.bodyKind === 'beetle') {
      // === CRYSTAL BEETLE COMPOSITE MODEL ===
      const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.62 * s, 12, 10), assets.bodyMat);
      carapace.scale.set(0.95, 0.72, 1.38);
      carapace.position.set(0, 0.68 * s, -0.05 * s);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36 * s, 10, 8), assets.secondaryMat);
      head.position.set(0, 0.58 * s, 0.78 * s);
      const rhinoHorn = new THREE.Mesh(new THREE.ConeGeometry(0.13 * s, 0.92 * s, 6), assets.accentMat);
      rhinoHorn.position.set(0, 0.92 * s, 1.18 * s);
      rhinoHorn.rotation.x = 0.62;
      for (const sx of [-1, 1]) {
        const crystalRidge = new THREE.Mesh(new THREE.OctahedronGeometry(0.2 * s, 0), assets.accentMat);
        crystalRidge.position.set(sx * 0.34 * s, 0.98 * s, -0.1 * s);
        group.add(crystalRidge);
        for (const lz of [-0.45, 0.05, 0.5]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.04 * s, 0.56 * s, 6), assets.secondaryMat);
          leg.position.set(sx * 0.58 * s, 0.28 * s, lz * s);
          leg.rotation.z = sx * 0.42;
          group.add(leg);
        }
      }
      group.add(carapace, head, rhinoHorn);
    } else if (spec.bodyKind === 'mantis') {
      // === GALE MANTIS COMPOSITE MODEL ===
      const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 10, 8), assets.bodyMat);
      abdomen.scale.set(0.75, 0.8, 1.75);
      abdomen.position.set(0, 0.68 * s, -0.45 * s);
      const thorax = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 0.95 * s, 8), assets.bodyMat);
      thorax.position.set(0, 1.24 * s, 0.24 * s);
      thorax.rotation.x = 0.34;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.26 * s, 0.34 * s, 3), assets.bodyMat);
      head.rotation.x = Math.PI;
      head.position.set(0, 1.72 * s, 0.48 * s);
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09 * s, 8, 6), assets.accentMat);
        eye.position.set(sx * 0.18 * s, 1.78 * s, 0.58 * s);
        // Twin giant scythe arms
        const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.56 * s, 0.14 * s), assets.secondaryMat);
        upperArm.position.set(sx * 0.34 * s, 1.38 * s, 0.52 * s);
        upperArm.rotation.x = 0.6;
        const scytheBlade = new THREE.Mesh(new THREE.ConeGeometry(0.14 * s, 0.92 * s, 4), assets.accentMat);
        scytheBlade.position.set(sx * 0.44 * s, 1.15 * s, 0.96 * s);
        scytheBlade.rotation.x = Math.PI / 2 + 0.55;
        group.add(eye, upperArm, scytheBlade);
        for (const lz of [-0.42, 0.08]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.03 * s, 0.82 * s, 6), assets.secondaryMat);
          leg.position.set(sx * 0.42 * s, 0.38 * s, lz * s);
          leg.rotation.z = sx * 0.32;
          group.add(leg);
        }
      }
      group.add(abdomen, thorax, head);
    } else if (spec.bodyKind === 'scorpion') {
      // === OBSIDIAN SCORPION COMPOSITE MODEL ===
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.76 * s, 0.36 * s, 1.12 * s), assets.bodyMat);
      body.position.set(0, 0.46 * s, 0);
      // Segmented overarching venomous tail
      const tailPoints = [
        [0, 0.62, -0.66],
        [0, 0.98, -0.84],
        [0, 1.38, -0.72],
        [0, 1.62, -0.34],
        [0, 1.56, 0.08],
      ];
      for (const [tx, ty, tz] of tailPoints) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 8, 8), assets.secondaryMat);
        seg.position.set(tx * s, ty * s, tz * s);
        group.add(seg);
      }
      const tailStinger = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.48 * s, 6), assets.accentMat);
      tailStinger.position.set(0, 1.44 * s, 0.34 * s);
      tailStinger.rotation.x = Math.PI / 2 + 0.4;

      for (const sx of [-1, 1]) {
        // Giant front pincers
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.09 * s, 0.65 * s, 6), assets.bodyMat);
        arm.rotation.x = Math.PI / 2;
        arm.position.set(sx * 0.46 * s, 0.48 * s, 0.78 * s);
        const pincer = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 * s, 0), assets.accentMat);
        pincer.scale.set(0.85, 0.55, 1.35);
        pincer.position.set(sx * 0.52 * s, 0.5 * s, 1.18 * s);
        group.add(arm, pincer);
        for (const lz of [-0.36, 0.0, 0.36]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.035 * s, 0.52 * s, 6), assets.secondaryMat);
          leg.position.set(sx * 0.52 * s, 0.24 * s, lz * s);
          leg.rotation.z = sx * 0.48;
          group.add(leg);
        }
      }
      group.add(body, tailStinger);
    } else {
      // === QUADRUPED ANIMAL (BOAR / PANTHER / STAG / ELK / EMBER HOUND / STARLIGHT RAM) ===
      const isDeer = archetype === 'thunder_stag' || archetype === 'tundra_elk';
      const isBoar = archetype === 'wild_boar';
      const isRam = archetype === 'starlight_ram';
      const bodyY = (isDeer ? 1.1 : 0.84) * s;

      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.52 * s, 12, 10), assets.bodyMat);
      torso.scale.set(0.88, isBoar ? 0.96 : 0.78, 1.48);
      torso.position.set(0, bodyY, 0);

      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2 * s, 0.28 * s, (isDeer ? 0.68 : 0.42) * s, 8),
        assets.secondaryMat
      );
      neck.position.set(0, bodyY + (isDeer ? 0.42 : 0.18) * s, 0.64 * s);
      neck.rotation.x = isDeer ? 0.28 : 0.55;

      const headY = bodyY + (isDeer ? 0.74 : 0.26) * s;
      const headZ = (isDeer ? 0.86 : 0.92) * s;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 10, 10), assets.bodyMat);
      head.position.set(0, headY, headZ);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.2 * s, 0.38 * s), assets.secondaryMat);
      snout.position.set(0, headY - 0.06 * s, headZ + 0.32 * s);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1 * s, 0.58 * s, 6), assets.secondaryMat);
      tail.position.set(0, bodyY + 0.08 * s, -0.84 * s);
      tail.rotation.x = -0.75;

      const legH = (isDeer ? 0.96 : 0.68) * s;
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 8, 6), assets.accentMat);
        eye.position.set(sx * 0.18 * s, headY + 0.06 * s, headZ + 0.24 * s);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.28 * s, 5), assets.secondaryMat);
        ear.position.set(sx * 0.22 * s, headY + 0.24 * s, headZ - 0.05 * s);
        ear.rotation.z = -sx * 0.35;
        group.add(eye, ear);

        // Species-specific horns / tusks / antlers
        if (isBoar) {
          const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.065 * s, 0.42 * s, 6), fangMat);
          tusk.position.set(sx * 0.18 * s, headY - 0.02 * s, headZ + 0.46 * s);
          tusk.rotation.z = -sx * 0.4;
          tusk.rotation.x = 0.45;
          group.add(tusk);
        } else if (isDeer) {
          const antlerMain = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.78 * s, 6), assets.accentMat);
          antlerMain.position.set(sx * 0.24 * s, headY + 0.56 * s, headZ - 0.02 * s);
          antlerMain.rotation.z = -sx * 0.42;
          const antlerBranch = new THREE.Mesh(new THREE.ConeGeometry(0.045 * s, 0.42 * s, 5), assets.accentMat);
          antlerBranch.position.set(sx * 0.44 * s, headY + 0.72 * s, headZ + 0.12 * s);
          antlerBranch.rotation.z = -sx * 0.15;
          group.add(antlerMain, antlerBranch);
        } else if (isRam) {
          const ramHorn = new THREE.Mesh(new THREE.TorusGeometry(0.24 * s, 0.075 * s, 8, 12, Math.PI * 1.45), assets.accentMat);
          ramHorn.position.set(sx * 0.32 * s, headY + 0.16 * s, headZ - 0.04 * s);
          ramHorn.rotation.y = Math.PI / 2;
          group.add(ramHorn);
        }

        for (const lz of [-0.52, 0.5]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.09 * s, legH, 8), assets.secondaryMat);
          leg.position.set(sx * 0.32 * s, legH * 0.5, lz * s);
          group.add(leg);
        }
      }

      if (archetype === 'ember_hound') {
        const flameMane = new THREE.Mesh(new THREE.ConeGeometry(0.42 * s, 0.58 * s, 8), assets.accentMat);
        flameMane.position.set(0, bodyY + 0.42 * s, 0.5 * s);
        flameMane.rotation.x = -0.35;
        group.add(flameMane);
      }

      group.add(torso, neck, head, snout, tail);
    }
  }

  return { group, telegraphRing, hornMesh, wingGroup };
}

/**
 * Builds a multi-part 3D Rideable Mount ('warhorse' | 'gryphon' | 'drake')
 */
export function createMountModel(mountId: string): {
  group: THREE.Group;
  leftWing?: THREE.Mesh;
  rightWing?: THREE.Mesh;
} {
  const group = new THREE.Group();

  const isDrake = mountId === 'drake';
  const isGryphon = mountId === 'gryphon';

  const bodyHex = isDrake ? 0xdc2626 : isGryphon ? 0x0284c7 : 0xe2e8f0;
  const trimHex = isDrake ? 0xf59e0b : isGryphon ? 0xfacc15 : 0x3b82f6;

  const bodyMat = new THREE.MeshLambertMaterial({ color: bodyHex });
  const trimMat = new THREE.MeshPhongMaterial({
    color: trimHex,
    emissive: isDrake ? 0x991b1b : 0x000000,
    emissiveIntensity: isDrake ? 0.4 : 0,
    specular: 0xffffff,
    shininess: 80,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 2.2), bodyMat);
  body.position.set(0, 0.85, 0);
  body.castShadow = true;
  group.add(body);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.25, 0.95), trimMat);
  saddle.position.set(0, 1.3, -0.05);
  group.add(saddle);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.95, 7), bodyMat);
  neck.position.set(0, 1.45, 0.95);
  neck.rotation.x = Math.PI / 5;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.52, 0.88), trimMat);
  head.position.set(0, 1.85, 1.35);
  group.add(head);

  const legGeo = new THREE.CylinderGeometry(0.16, 0.14, 0.85, 6);
  const legPositions = [
    [-0.42, 0.42, 0.72],
    [0.42, 0.42, 0.72],
    [-0.42, 0.42, -0.72],
    [0.42, 0.42, -0.72],
  ];
  legPositions.forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, bodyMat);
    leg.position.set(lx, ly, lz);
    group.add(leg);
  });

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 6), trimMat);
  tail.position.set(0, 0.95, -1.35);
  tail.rotation.x = -Math.PI / 3;
  group.add(tail);

  let leftWing: THREE.Mesh | undefined;
  let rightWing: THREE.Mesh | undefined;

  if (isGryphon || isDrake) {
    const wingGeo = new THREE.BoxGeometry(2.2, 0.12, 1.15);
    leftWing = new THREE.Mesh(wingGeo, trimMat);
    leftWing.position.set(-1.35, 1.35, 0.1);
    leftWing.rotation.z = 0.25;
    group.add(leftWing);

    rightWing = new THREE.Mesh(wingGeo, trimMat);
    rightWing.position.set(1.35, 1.35, 0.1);
    rightWing.rotation.z = -0.25;
    group.add(rightWing);
  }

  return { group, leftWing, rightWing };
}

/**
 * Builds a floating 3D Spirit Pet ('sylphie' | 'carbuncle' | 'phoenix')
 */
export function createSpiritPetModel(petId: string): THREE.Group {
  const group = new THREE.Group();
  const colorHex =
    petId === 'phoenix' ? 0xf59e0b : petId === 'carbuncle' ? 0x38bdf8 : 0x10b981;

  const coreMat = new THREE.MeshPhongMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.75,
    specular: 0xffffff,
    shininess: 90,
  });
  const ringMat = new THREE.MeshPhongMaterial({
    color: 0xfef08a,
    specular: 0xffffff,
    shininess: 100,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), coreMat);
  group.add(core);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.04, 6, 16), ringMat);
  halo.rotation.x = Math.PI / 2;
  halo.name = 'petHalo';
  group.add(halo);

  const wingGeo = new THREE.BoxGeometry(0.65, 0.28, 0.06);
  const leftWing = new THREE.Mesh(wingGeo, ringMat);
  leftWing.position.set(-0.45, 0.1, 0);
  leftWing.rotation.z = 0.35;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, ringMat);
  rightWing.position.set(0.45, 0.1, 0);
  rightWing.rotation.z = -0.35;
  group.add(rightWing);

  return group;
}

/**
 * Builds the 3D Starlight Fishing Pond ('星見の泉') near the Sanctuary Plaza
 */
export function createStarlightPondModel(): {
  group: THREE.Group;
  rippleRing: THREE.Mesh;
  bobber: THREE.Group;
} {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    specular: 0xe0f2fe,
    shininess: 100,
    transparent: true,
    opacity: 0.88,
  });
  const crystalMat = new THREE.MeshPhongMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.7,
    specular: 0xffffff,
    shininess: 95,
  });

  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.45, 7, 24), stoneMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.22;
  rim.receiveShadow = true;
  group.add(rim);

  const water = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.16;
  group.add(water);

  const rippleGeo = new THREE.RingGeometry(1.1, 1.35, 20);
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });
  const rippleRing = new THREE.Mesh(rippleGeo, rippleMat);
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.y = 0.19;
  group.add(rippleRing);

  const shardGeo = new THREE.OctahedronGeometry(0.45, 0);
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + 0.5;
    const shard = new THREE.Mesh(shardGeo, crystalMat);
    shard.scale.set(0.8, 1.6, 0.8);
    shard.position.set(Math.cos(ang) * 4.5, 0.65, Math.sin(ang) * 4.5);
    group.add(shard);
  }

  const bobber = new THREE.Group();
  const floatBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  const floatTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  floatTip.position.y = 0.28;
  bobber.add(floatBall, floatTip);
  bobber.position.set(0, 0.35, 0);
  group.add(bobber);

  return { group, rippleRing, bobber };
}

let _npcGeos: {
  boot: THREE.BoxGeometry;
  coat: THREE.CylinderGeometry;
  hemTrim: THREE.TorusGeometry;
  stole: THREE.BoxGeometry;
  belt: THREE.CylinderGeometry;
  buckle: THREE.BoxGeometry;
  collar: THREE.TorusGeometry;
  neck: THREE.CylinderGeometry;
  arm: THREE.CapsuleGeometry;
  cuff: THREE.TorusGeometry;
  hand: THREE.SphereGeometry;
  head: THREE.SphereGeometry;
  nose: THREE.ConeGeometry;
  brow: THREE.BoxGeometry;
  eyeWhite: THREE.SphereGeometry;
  eye: THREE.SphereGeometry;
  eyeShine: THREE.SphereGeometry;
  beard: THREE.ConeGeometry;
  mustache: THREE.CapsuleGeometry;
  hairCrown: THREE.SphereGeometry;
  hatBrim: THREE.CylinderGeometry;
  hatCone: THREE.ConeGeometry;
  helm: THREE.SphereGeometry;
  plume: THREE.BoxGeometry;
  staff: THREE.CylinderGeometry;
  staffRing: THREE.TorusGeometry;
  orb: THREE.OctahedronGeometry;
  marker: THREE.OctahedronGeometry;
  skinMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  silverHairMat: THREE.MeshStandardMaterial;
  auburnHairMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshBasicMaterial;
  eyeWhiteMat: THREE.MeshBasicMaterial;
  darkBootMat: THREE.MeshStandardMaterial;
  goldAccentMat: THREE.MeshPhysicalMaterial;
} | null = null;

function getNpcShared() {
  if (_npcGeos) return _npcGeos;
  const tex = getCharacterDetailTextures();
  _npcGeos = {
    boot: new THREE.BoxGeometry(0.22, 0.22, 0.35),
    coat: new THREE.CylinderGeometry(0.36, 0.56, 1.38, 16),
    hemTrim: new THREE.TorusGeometry(0.555, 0.036, 8, 22),
    stole: new THREE.BoxGeometry(0.28, 1.15, 0.14),
    belt: new THREE.CylinderGeometry(0.42, 0.44, 0.15, 16),
    buckle: new THREE.BoxGeometry(0.16, 0.13, 0.09),
    collar: new THREE.TorusGeometry(0.34, 0.072, 10, 20),
    neck: new THREE.CylinderGeometry(0.11, 0.13, 0.16, 12),
    arm: new THREE.CapsuleGeometry(0.105, 0.44, 6, 12),
    cuff: new THREE.TorusGeometry(0.11, 0.03, 6, 14),
    hand: new THREE.SphereGeometry(0.095, 10, 10),
    head: new THREE.SphereGeometry(0.365, 18, 16),
    nose: new THREE.ConeGeometry(0.034, 0.08, 6),
    brow: new THREE.BoxGeometry(0.105, 0.022, 0.03),
    eyeWhite: new THREE.SphereGeometry(0.062, 10, 10),
    eye: new THREE.SphereGeometry(0.044, 10, 10),
    eyeShine: new THREE.SphereGeometry(0.016, 6, 6),
    beard: new THREE.ConeGeometry(0.21, 0.48, 10),
    mustache: new THREE.CapsuleGeometry(0.045, 0.14, 5, 8),
    hairCrown: new THREE.SphereGeometry(0.395, 16, 14),
    hatBrim: new THREE.CylinderGeometry(0.68, 0.72, 0.08, 20),
    hatCone: new THREE.ConeGeometry(0.42, 0.74, 16),
    helm: new THREE.SphereGeometry(0.415, 16, 14),
    plume: new THREE.BoxGeometry(0.13, 0.38, 0.48),
    staff: new THREE.CylinderGeometry(0.048, 0.058, 2.02, 10),
    staffRing: new THREE.TorusGeometry(0.24, 0.03, 8, 18),
    orb: new THREE.OctahedronGeometry(0.2, 0),
    marker: new THREE.OctahedronGeometry(0.26, 0),
    skinMat: new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.62, metalness: 0.02 }),
    woodMat: new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.78,
      metalness: 0.05,
      bumpMap: tex.woodBump,
      bumpScale: 0.025,
    }),
    silverHairMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.12 }),
    auburnHairMat: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.46, metalness: 0.1 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0x0f172a }),
    eyeWhiteMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    darkBootMat: new THREE.MeshStandardMaterial({
      color: 0x2b3648,
      roughness: 0.74,
      metalness: 0.12,
      bumpMap: tex.fabricBump,
      bumpScale: 0.018,
    }),
    goldAccentMat: new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.45,
      bumpMap: tex.armorBump,
      bumpScale: 0.012,
    }),
  };
  return _npcGeos;
}

/**
 * Builds high-fidelity role-specific RPG NPC (villager / guard / merchant / sage)
 * with sculpted face, layered woven attire, embroidered hems, articulated sleeves, and detailed props.
 */
export function createNpcModel(
  roleColorHex: number,
  hatColorHex: number,
  npcId?: string
): {
  group: THREE.Group;
  marker: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.add(createContactShadowDisc(0.85));
  const shared = getNpcShared();
  const tex = getCharacterDetailTextures();

  const robeMat = new THREE.MeshStandardMaterial({
    color: roleColorHex,
    roughness: npcId === 'npc_guard' ? 0.36 : 0.82,
    metalness: npcId === 'npc_guard' ? 0.55 : 0.05,
    bumpMap: npcId === 'npc_guard' ? tex.armorBump : tex.fabricBump,
    bumpScale: 0.022,
  });
  const trimMat = new THREE.MeshPhysicalMaterial({
    color: hatColorHex,
    metalness: 0.52,
    roughness: 0.3,
    clearcoat: 0.38,
    emissive: npcId === 'npc_sage' ? hatColorHex : 0x000000,
    emissiveIntensity: npcId === 'npc_sage' ? 0.28 : 0,
    bumpMap: tex.armorBump,
    bumpScale: 0.014,
  });
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe4ef,
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 0.5,
    bumpMap: tex.armorBump,
    bumpScale: 0.016,
  });

  // Boots
  for (const sx of [-1, 1]) {
    const boot = new THREE.Mesh(shared.boot, shared.darkBootMat);
    boot.position.set(sx * 0.2, 0.11, 0.05);
    group.add(boot);
  }

  // Tunic / Robe + Hem Trim + Embroidered Stole + Belt & Buckle + Mantle Collar
  const body = new THREE.Mesh(shared.coat, robeMat);
  body.position.y = 0.88;
  group.add(body);

  const hem = new THREE.Mesh(shared.hemTrim, trimMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.21;
  group.add(hem);

  const stole = new THREE.Mesh(shared.stole, trimMat);
  stole.position.set(0, 0.88, 0.41);
  group.add(stole);

  const belt = new THREE.Mesh(shared.belt, shared.darkBootMat);
  belt.position.y = 1.02;
  group.add(belt);

  const buckle = new THREE.Mesh(shared.buckle, shared.goldAccentMat);
  buckle.position.set(0, 1.02, 0.43);
  group.add(buckle);

  const collar = new THREE.Mesh(shared.collar, trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.56;
  group.add(collar);

  const neck = new THREE.Mesh(shared.neck, shared.skinMat);
  neck.position.y = 1.65;
  group.add(neck);

  // Articulated Sleeves, Cuffs & Hands
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(shared.arm, robeMat);
    arm.position.set(sx * 0.48, 1.2, 0.08);
    arm.rotation.z = sx * 0.22;
    arm.rotation.x = -0.26;
    group.add(arm);

    const cuff = new THREE.Mesh(shared.cuff, trimMat);
    cuff.position.set(sx * 0.54, 0.96, 0.16);
    cuff.rotation.x = Math.PI / 2 - 0.26;
    group.add(cuff);

    const hand = new THREE.Mesh(shared.hand, npcId === 'npc_guard' ? steelMat : shared.skinMat);
    hand.position.set(sx * 0.56, 0.9, 0.19);
    group.add(hand);
  }

  // Sculpted Face + Multi-Layer Eyes + Eyebrows + Nose
  const head = new THREE.Mesh(shared.head, shared.skinMat);
  head.scale.set(0.98, 1.03, 0.98);
  head.position.y = 1.93;
  group.add(head);

  const nose = new THREE.Mesh(shared.nose, shared.skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.89, 0.365);
  group.add(nose);

  const browMat =
    npcId === 'npc_merchant' ? shared.auburnHairMat : npcId === 'npc_guard' ? shared.darkBootMat : shared.silverHairMat;

  for (const sx of [-1, 1]) {
    const sclera = new THREE.Mesh(shared.eyeWhite, shared.eyeWhiteMat);
    sclera.scale.set(1.0, 1.15, 0.55);
    sclera.position.set(sx * 0.125, 1.935, 0.315);
    group.add(sclera);

    const eye = new THREE.Mesh(shared.eye, npcId === 'npc_sage' ? trimMat : shared.eyeMat);
    eye.scale.set(0.92, 1.15, 0.55);
    eye.position.set(sx * 0.125, 1.932, 0.342);
    group.add(eye);

    const shine = new THREE.Mesh(shared.eyeShine, shared.eyeWhiteMat);
    shine.position.set(sx * 0.125 - 0.018, 1.955, 0.362);
    group.add(shine);

    const brow = new THREE.Mesh(shared.brow, browMat);
    brow.position.set(sx * 0.13, 2.02, 0.335);
    brow.rotation.z = -sx * 0.08;
    group.add(brow);
  }

  if (npcId === 'npc_guard') {
    // Guard Captain: Visored plumed steel sallet helmet, pauldrons, embossed kite shield & crescent halberd
    const helm = new THREE.Mesh(shared.helm, steelMat);
    helm.scale.set(1.03, 0.86, 1.06);
    helm.position.set(0, 2.07, -0.04);
    group.add(helm);

    const visorBand = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.045, 8, 18), shared.goldAccentMat);
    visorBand.rotation.x = Math.PI / 2;
    visorBand.position.set(0, 2.03, -0.01);
    group.add(visorBand);

    const plume = new THREE.Mesh(shared.plume, trimMat);
    plume.position.set(0, 2.46, -0.06);
    group.add(plume);

    for (const sx of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), steelMat);
      pauldron.scale.set(1.05, 0.72, 1.0);
      pauldron.position.set(sx * 0.46, 1.48, 0);
      group.add(pauldron);
    }

    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.58), robeMat);
    shield.position.set(-0.6, 1.15, 0.24);
    const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), shared.goldAccentMat);
    shieldBoss.position.set(-0.67, 1.15, 0.24);
    group.add(shield, shieldBoss);

    const halberdShaft = new THREE.Mesh(shared.staff, shared.woodMat);
    halberdShaft.position.set(0.58, 1.25, 0.28);
    const halberdSpike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 6), steelMat);
    halberdSpike.position.set(0.58, 2.44, 0.28);
    const halberdBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.32), steelMat);
    halberdBlade.position.set(0.58, 2.1, 0.42);
    group.add(halberdShaft, halberdSpike, halberdBlade);
  } else if (npcId === 'npc_merchant') {
    // Merchant Celia: Wavy auburn bob hair, brooched feathered beret, satchel & caged glowing lantern
    const hair = new THREE.Mesh(shared.hairCrown, shared.auburnHairMat);
    hair.scale.set(1.06, 0.94, 1.06);
    hair.position.set(0, 1.99, -0.06);
    group.add(hair);

    for (const sx of [-1, 1]) {
      const sideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 5, 8), shared.auburnHairMat);
      sideHair.position.set(sx * 0.34, 1.82, 0.04);
      group.add(sideHair);
    }

    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.18, 16), robeMat);
    beret.position.set(0.06, 2.28, -0.02);
    beret.rotation.z = -0.18;
    const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), shared.goldAccentMat);
    brooch.position.set(0.28, 2.26, 0.32);
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.48, 6), trimMat);
    feather.position.set(0.38, 2.42, -0.04);
    feather.rotation.z = -0.65;
    group.add(beret, brooch, feather);

    const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.16), shared.woodMat);
    satchel.position.set(-0.48, 0.88, 0.1);
    group.add(satchel);

    const lanternCore = new THREE.Mesh(shared.orb, trimMat);
    lanternCore.position.set(0.58, 0.96, 0.34);
    const lanternCage = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.024, 6, 14), shared.goldAccentMat);
    lanternCage.position.set(0.58, 0.96, 0.34);
    group.add(lanternCore, lanternCage);
  } else if (npcId === 'npc_sage') {
    // Labyrinth Sage Zelpha: Layered arcane cowl hood, silver bangs, gilded floating grimoire & ringed crystal staff
    const hood = new THREE.Mesh(shared.hatCone, robeMat);
    hood.scale.set(1.18, 0.98, 1.18);
    hood.position.set(0, 2.28, -0.06);
    hood.rotation.x = -0.25;
    const hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 18), shared.goldAccentMat);
    hoodTrim.position.set(0, 1.98, 0.24);
    group.add(hood, hoodTrim);

    const tome = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), trimMat);
    tome.position.set(-0.66, 1.38, 0.28);
    tome.rotation.set(0.35, 0.4, 0.2);
    const tomePages = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.12), shared.eyeWhiteMat);
    tomePages.position.copy(tome.position);
    tomePages.rotation.copy(tome.rotation);
    group.add(tome, tomePages);

    const staff = new THREE.Mesh(shared.staff, shared.woodMat);
    staff.position.set(0.58, 1.08, 0.26);
    const staffRing = new THREE.Mesh(shared.staffRing, shared.goldAccentMat);
    staffRing.position.set(0.58, 2.24, 0.26);
    const staffCrystal = new THREE.Mesh(shared.orb, trimMat);
    staffCrystal.position.set(0.58, 2.24, 0.26);
    group.add(staff, staffRing, staffCrystal);
  } else {
    // Village Elder Ordran (default): Silver hair, sculpted mustache & beard, banded mage hat & crystal-cradled oak staff
    const hair = new THREE.Mesh(shared.hairCrown, shared.silverHairMat);
    hair.position.set(0, 1.99, -0.06);
    group.add(hair);

    const beard = new THREE.Mesh(shared.beard, shared.silverHairMat);
    beard.position.set(0, 1.62, 0.28);
    beard.rotation.x = Math.PI;
    group.add(beard);

    for (const sx of [-1, 1]) {
      const stache = new THREE.Mesh(shared.mustache, shared.silverHairMat);
      stache.position.set(sx * 0.1, 1.81, 0.33);
      stache.rotation.z = Math.PI / 2 - sx * 0.25;
      group.add(stache);
    }

    const hatBrim = new THREE.Mesh(shared.hatBrim, trimMat);
    hatBrim.position.y = 2.23;
    const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.048, 8, 18), shared.goldAccentMat);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.y = 2.29;
    const hatCone = new THREE.Mesh(shared.hatCone, robeMat);
    hatCone.position.set(0, 2.6, -0.03);
    hatCone.rotation.x = -0.1;
    group.add(hatBrim, hatBand, hatCone);

    const staff = new THREE.Mesh(shared.staff, shared.woodMat);
    staff.position.set(0.58, 1.04, 0.26);
    const staffRing = new THREE.Mesh(shared.staffRing, shared.goldAccentMat);
    staffRing.position.set(0.58, 2.2, 0.26);
    const staffOrb = new THREE.Mesh(shared.orb, trimMat);
    staffOrb.position.set(0.58, 2.2, 0.26);
    group.add(staff, staffRing, staffOrb);
  }

  const markerMat = new THREE.MeshBasicMaterial({ color: hatColorHex });
  const marker = new THREE.Mesh(shared.marker, markerMat);
  marker.position.y = 3.18;
  group.add(marker);

  return { group, marker };
}

/**
 * Builds the Sanctuary Village ('サンクチュアリ村') with 4 distinct medieval houses
 */
export function createSanctuaryVillageModel(): THREE.Group {
  const group = new THREE.Group();

  const plasterMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
  const timberMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
  const roofRedMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
  const roofBlueMat = new THREE.MeshLambertMaterial({ color: 0x1e3a8a });
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const plazaMat = new THREE.MeshLambertMaterial({
    color: 0x64748b,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(22, 24), plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.045;
  plaza.receiveShadow = true;
  group.add(plaza);

  const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 1.1, 10), stoneMat);
  wellBase.position.y = 0.55;
  wellBase.castShadow = true;
  group.add(wellBase);

  const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.4, 8), roofRedMat);
  wellRoof.position.y = 3.1;
  group.add(wellRoof);

  const postGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.4, 6);
  for (const side of [-1.4, 1.4]) {
    const post = new THREE.Mesh(postGeo, timberMat);
    post.position.set(side, 1.6, 0);
    group.add(post);
  }

  const houseConfigs = [
    { x: -13, z: -10, rotY: 0.45, roofMat: roofRedMat, w: 6.2, d: 5.2, h: 4.0 },
    { x: 13, z: -10, rotY: -0.45, roofMat: roofBlueMat, w: 6.5, d: 5.4, h: 4.2 },
    { x: -15, z: 7, rotY: 1.15, roofMat: roofBlueMat, w: 5.8, d: 4.8, h: 3.8 },
    { x: 15, z: 7, rotY: -1.15, roofMat: roofRedMat, w: 6.0, d: 5.0, h: 4.0 },
  ];

  const doorGeo = new THREE.BoxGeometry(1.2, 2.2, 0.15);
  const winGeo = new THREE.BoxGeometry(0.95, 0.95, 0.12);

  houseConfigs.forEach((cfg) => {
    const house = new THREE.Group();
    house.position.set(cfg.x, 0, cfg.z);
    house.rotation.y = cfg.rotY;

    const foundation = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w + 0.4, 0.5, cfg.d + 0.4),
      stoneMat
    );
    foundation.position.y = 0.25;
    house.add(foundation);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), plasterMat);
    walls.position.y = 0.5 + cfg.h / 2;
    walls.castShadow = true;
    walls.receiveShadow = true;
    house.add(walls);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(cfg.w, cfg.d) * 0.78, 2.8, 4),
      cfg.roofMat
    );
    roof.position.y = 0.5 + cfg.h + 1.4;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    house.add(roof);

    const door = new THREE.Mesh(doorGeo, timberMat);
    door.position.set(0, 1.6, cfg.d / 2 + 0.04);
    house.add(door);

    for (const wx of [-1.7, 1.7]) {
      const win = new THREE.Mesh(winGeo, windowMat);
      win.position.set(wx, 2.4, cfg.d / 2 + 0.04);
      house.add(win);
    }

    group.add(house);
  });

  const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 3.6, 6);
  const lampGeo = new THREE.OctahedronGeometry(0.35, 0);
  const lanternCoords = [
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
  ];
  lanternCoords.forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(poleGeo, timberMat);
    pole.position.set(lx, 1.8, lz);
    group.add(pole);

    const lamp = new THREE.Mesh(lampGeo, windowMat);
    lamp.position.set(lx, 3.7, lz);
    group.add(lamp);
  });

  return group;
}

/**
 * Builds the Abyssal Ruin Dungeon Gate & Boss Arena ('深淵の地下迷宮')
 */
export function createAbyssalDungeonModel(): {
  gateGroup: THREE.Group;
  arenaGroup: THREE.Group;
  portalRing: THREE.Mesh;
} {
  const gateGroup = new THREE.Group();
  const obsidianMat = new THREE.MeshLambertMaterial({ color: 0x1e1b4b });
  const portalMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const runeGoldMat = new THREE.MeshPhongMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.4,
    specular: 0xfef3c7,
    shininess: 85,
  });

  const stepBase = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.4, 0.6, 10), obsidianMat);
  stepBase.position.y = 0.3;
  gateGroup.add(stepBase);

  const obeliskGeo = new THREE.BoxGeometry(1.3, 6.8, 1.3);
  for (const px of [-3.2, 3.2]) {
    const obelisk = new THREE.Mesh(obeliskGeo, obsidianMat);
    obelisk.position.set(px, 3.6, 0);
    obelisk.castShadow = true;
    gateGroup.add(obelisk);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.4, 1.6), obsidianMat);
  lintel.position.set(0, 7.2, 0);
  gateGroup.add(lintel);

  const portalRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.22, 8, 22), runeGoldMat);
  portalRing.position.set(0, 3.6, 0);
  gateGroup.add(portalRing);

  const portalDisc = new THREE.Mesh(new THREE.CircleGeometry(2.35, 20), portalMat);
  portalDisc.position.set(0, 3.6, 0);
  gateGroup.add(portalDisc);

  const arenaGroup = new THREE.Group();
  const arenaFloorMat = new THREE.MeshLambertMaterial({
    color: 0x0f172a,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const arenaFloor = new THREE.Mesh(new THREE.CircleGeometry(38, 28), arenaFloorMat);
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = 0.045;
  arenaFloor.receiveShadow = true;
  arenaGroup.add(arenaFloor);

  const magicRingMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const magicRing = new THREE.Mesh(new THREE.RingGeometry(14.5, 15.2, 28), magicRingMat);
  magicRing.rotation.x = -Math.PI / 2;
  magicRing.position.y = 0.075;
  arenaGroup.add(magicRing);

  const colGeo = new THREE.CylinderGeometry(1.1, 1.3, 9.5, 7);
  const flameGeo = new THREE.OctahedronGeometry(0.95, 0);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const r = 30;
    const col = new THREE.Mesh(colGeo, obsidianMat);
    col.position.set(Math.cos(ang) * r, 4.75, Math.sin(ang) * r);
    col.castShadow = true;
    arenaGroup.add(col);

    const flame = new THREE.Mesh(flameGeo, portalMat);
    flame.position.set(Math.cos(ang) * r, 10.4, Math.sin(ang) * r);
    arenaGroup.add(flame);
  }

  return { gateGroup, arenaGroup, portalRing };
}

/**
 * Procedural painted stone flagstone texture for the 15-floor Underground Labyrinth floor
 */
export function createDungeonStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24344c';
  ctx.fillRect(0, 0, 256, 256);

  const tileSize = 64;
  const palette = ['#2f4360', '#374f70', '#2a3c56', '#334866'];
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 1 ? tileSize / 2 : 0;
    for (let col = -1; col < 5; col++) {
      const x = col * tileSize + offset;
      const y = row * tileSize;
      const shade = palette[(row * 3 + col + 4) % palette.length];
      ctx.fillStyle = shade;
      ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

      // Highlight top/left bevel and dark bottom/right stone edge for crisp 3D depth
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + tileSize - 3);
      ctx.lineTo(x + 3, y + 3);
      ctx.lineTo(x + tileSize - 3, y + 3);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + tileSize - 3, y + 3);
      ctx.lineTo(x + tileSize - 3, y + tileSize - 3);
      ctx.lineTo(x + 3, y + tileSize - 3);
      ctx.stroke();
    }
  }

  // Subtle arcane cyan rune border motif
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 232, 232);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

/**
 * Procedural ashlar dungeon masonry wall texture with carved rune band
 */
export function createDungeonWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#26364d';
  ctx.fillRect(0, 0, 256, 256);

  const brickH = 32;
  const brickW = 64;
  const colors = ['#3a4f6d', '#435b7c', '#334661', '#3f5675'];
  for (let row = 0; row < 8; row++) {
    const shift = row % 2 === 1 ? brickW / 2 : 0;
    for (let col = -1; col < 5; col++) {
      const bx = col * brickW + shift;
      const by = row * brickH;
      ctx.fillStyle = colors[(row * 5 + col + 8) % colors.length];
      ctx.fillRect(bx + 2, by + 2, brickW - 4, brickH - 4);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 3, by + 3, brickW - 6, brickH - 6);
    }
  }

  // Carved golden-cyan ancient rune frieze across middle wall height
  ctx.fillStyle = '#1b283b';
  ctx.fillRect(0, 110, 256, 36);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  ctx.lineTo(256, 112);
  ctx.moveTo(0, 144);
  ctx.lineTo(256, 144);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  for (let rx = 16; rx < 256; rx += 32) {
    ctx.beginPath();
    ctx.moveTo(rx, 118);
    ctx.lineTo(rx + 8, 128);
    ctx.lineTo(rx, 138);
    ctx.lineTo(rx - 8, 128);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

/**
 * Builds the decorated 108m x 108m 15-Floor Underground Labyrinth chamber with painted masonry,
 * royal crimson runner carpet, flickering wall braziers, entrance arch, and grand ascending staircase.
 */
export interface LabyrinthRealmModel {
  group: THREE.Group;
  floorTex: THREE.CanvasTexture;
  wallTex: THREE.CanvasTexture;
  floorMat: THREE.MeshLambertMaterial;
  wallMat: THREE.MeshLambertMaterial;
  trimStoneMat: THREE.MeshLambertMaterial;
  sconceMat: THREE.MeshLambertMaterial;
  crystalMat: THREE.MeshBasicMaterial;
  innerRingMat: THREE.MeshBasicMaterial;
  stairCrystal: THREE.Mesh;
  stairPortalRing: THREE.Mesh;
  stairGroup: THREE.Group;
  carpetGroup: THREE.Group;
  entranceGroup: THREE.Group;
  dynamicMazeGroup: THREE.Group;
  flameMeshes: THREE.Mesh[];
  chestGroup: THREE.Group;
  chestLid: THREE.Group;
  chestBeacon: THREE.Mesh;
  lostVillagerGroup: THREE.Group;
  lostVillagerMarker: THREE.Mesh;
}

export function createLabyrinthRealmModel(): LabyrinthRealmModel {
  const group = new THREE.Group();
  const floorTex = createDungeonStoneTexture();
  const wallTex = createDungeonWallTexture();

  // 1. Painted Stone Flagstone Floor
  const floorMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: floorTex });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(108, 108), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Crimson-Purple Woven Carpet Path (repositioned dynamically per floor)
  const carpetGroup = new THREE.Group();
  const carpetMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
  const carpetTrimMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 76), carpetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.065, -1);
  carpet.receiveShadow = true;
  carpetGroup.add(carpet);

  for (const sideX of [-3.85, 3.85]) {
    const border = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 76), carpetTrimMat);
    border.rotation.x = -Math.PI / 2;
    border.position.set(sideX, 0.07, -1);
    carpetGroup.add(border);
  }
  group.add(carpetGroup);

  // 3. Glowing Arcane Floor Sigil Rings
  const innerRingMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide });
  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(21, 21.8, 36),
    innerRingMat
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.075;
  group.add(innerRing);

  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(39, 39.9, 40),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.075;
  group.add(outerRing);

  // 4. Painted Ashlar Masonry Walls & Upper Stone Trim
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: wallTex });
  const trimStoneMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const wallSpecs: Array<[number, number, number, number, number]> = [
    [0, -54, 108, 14, 2.6],
    [0, 54, 108, 14, 2.6],
    [-54, 0, 2.6, 14, 108],
    [54, 0, 2.6, 14, 108],
  ];
  wallSpecs.forEach(([wx, wz, ww, wh, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), wallMat);
    wall.position.set(wx, wh / 2, wz);
    group.add(wall);

    const coping = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.6, 0.9, wd + 0.6), trimStoneMat);
    coping.position.set(wx, wh + 0.35, wz);
    group.add(coping);
  });

  // 5. Wall Buttress Pillars & Warm Glowing Dungeon Wall Torches (shared geos/mats)
  const buttressGeo = new THREE.BoxGeometry(2.2, 13.8, 2.2);
  const sconceMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const sconceGeo = new THREE.BoxGeometry(0.7, 0.9, 0.7);
  const flameGeo = new THREE.ConeGeometry(0.46, 1.35, 6);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
  const flameCoreGeo = new THREE.ConeGeometry(0.24, 0.85, 6);
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const haloGeo = new THREE.CircleGeometry(1.75, 12);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flameMeshes: THREE.Mesh[] = [];

  function addBrazier(bx: number, by: number, bz: number) {
    const stand = new THREE.Mesh(sconceGeo, sconceMat);
    stand.position.set(bx, by, bz);
    group.add(stand);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(bx, by + 1.0, bz);
    group.add(flame);
    flameMeshes.push(flame);

    const core = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    core.position.set(bx, by + 0.85, bz);
    group.add(core);

    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(bx, by + 1.05, bz);
    group.add(halo);
  }

  for (const offset of [-36, -18, 0, 18, 36]) {
    // North & South walls
    for (const wz of [-52.2, 52.2]) {
      const b = new THREE.Mesh(buttressGeo, trimStoneMat);
      b.position.set(offset, 6.9, wz);
      group.add(b);
      addBrazier(offset, 5.4, wz + (wz < 0 ? 1.4 : -1.4));
    }
    // West & East walls
    for (const wx of [-52.2, 52.2]) {
      const b = new THREE.Mesh(buttressGeo, trimStoneMat);
      b.position.set(wx, 6.9, offset);
      group.add(b);
      addBrazier(wx + (wx < 0 ? 1.4 : -1.4), 5.4, offset);
    }
  }

  // 5b. Procedural Inner Maze Walls & Crystal Columns Container
  const crystalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const dynamicMazeGroup = new THREE.Group();
  group.add(dynamicMazeGroup);

  // 7. Southern Entrance Return Arch (repositioned dynamically to layout.spawnLocalX)
  const entranceGroup = new THREE.Group();
  const archPillarGeo = new THREE.BoxGeometry(1.4, 7.2, 1.4);
  for (const ax of [-4.4, 4.4]) {
    const p = new THREE.Mesh(archPillarGeo, trimStoneMat);
    p.position.set(ax, 3.6, 46);
    entranceGroup.add(p);
  }
  const entLintel = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.3, 1.8), sconceMat);
  entLintel.position.set(0, 7.4, 46);
  entranceGroup.add(entLintel);
  group.add(entranceGroup);

  // 8. Broad 10-Step Climbable Grand Staircase + Raised Upper Sanctuary Landing (y = 3.6m)
  const stairGroup = new THREE.Group();
  const stepMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const stepTrimMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24 });

  // 10 crisp climbable steps spanning local z = -27.0 (y = 0) up to z = -38.0 (y = 3.6)
  for (let s = 0; s < 10; s++) {
    const stepH = (s + 1) * 0.36;
    const stepZ = -27.55 - s * 1.1;
    const step = new THREE.Mesh(new THREE.BoxGeometry(10.8, stepH, 1.15), stepMat);
    step.position.set(0, stepH / 2, stepZ);
    step.receiveShadow = true;
    stairGroup.add(step);

    const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.08, 0.16), stepTrimMat);
    goldEdge.position.set(0, stepH + 0.02, stepZ + 0.52);
    stairGroup.add(goldEdge);
  }

  // Staircase Flanking Stone Balustrades (z = -27 .. -38)
  const railGeo = new THREE.BoxGeometry(0.9, 4.6, 11.4);
  for (const rx of [-5.85, 5.85]) {
    const rail = new THREE.Mesh(railGeo, trimStoneMat);
    rail.position.set(rx, 2.3, -32.5);
    stairGroup.add(rail);
  }

  // Raised Upper Sanctuary Landing Platform (local z: -38 .. -50.5, width: 26m, top y = 3.6m)
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(26.0, 3.6, 12.5), stepMat);
  upperDeck.position.set(0, 1.8, -44.25);
  upperDeck.receiveShadow = true;
  stairGroup.add(upperDeck);

  // Upper Landing Top Stone Paving & Carpet Strip leading straight into the Portal
  const upperCarpet = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 8.2), carpetMat);
  upperCarpet.rotation.x = -Math.PI / 2;
  upperCarpet.position.set(0, 3.63, -42.1);
  stairGroup.add(upperCarpet);

  // Front parapet & side balustrades on the Raised Upper Landing
  for (const px of [-9.4, 9.4]) {
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.8, 0.9), trimStoneMat);
    frontWall.position.set(px, 2.4, -38.1);
    stairGroup.add(frontWall);
  }
  for (const sx of [-12.6, 12.6]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.0, 12.6), trimStoneMat);
    sideWall.position.set(sx, 2.5, -44.25);
    stairGroup.add(sideWall);
  }

  // Twin Braziers at the foot of the stairs and atop the upper landing
  addBrazier(-5.85, 0.9, -26.5);
  addBrazier(5.85, 0.9, -26.5);
  addBrazier(-6.8, 4.0, -42.5);
  addBrazier(6.8, 4.0, -42.5);

  // Ornate Next-Floor Portal Arch atop the Raised Upper Landing at local (0, 3.6, -45.5) -> world (-195, 3.6, -240.5)
  for (const px of [-4.2, 4.2]) {
    const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.6, 1.4), trimStoneMat);
    gatePillar.position.set(px, 7.4, -45.5);
    stairGroup.add(gatePillar);
  }
  const stairLintel = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.4, 1.8), stepTrimMat);
  stairLintel.position.set(0, 11.4, -45.5);
  stairGroup.add(stairLintel);

  const stairPortalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.24, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  stairPortalRing.position.set(0, 7.2, -45.5);
  stairGroup.add(stairPortalRing);

  const stairPortalDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 24),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  stairPortalDisc.position.set(0, 7.2, -45.5);
  stairGroup.add(stairPortalDisc);

  // High Beacon Crystal above the Staircase Landing
  const stairCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.35, 0),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  stairCrystal.position.set(0, 13.8, -45.5);
  stairGroup.add(stairCrystal);

  const stairFloorHalo = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 6.5, 32),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
  );
  stairFloorHalo.rotation.x = -Math.PI / 2;
  stairFloorHalo.position.set(0, 0.08, -25.8);
  stairGroup.add(stairFloorHalo);

  group.add(stairGroup);

  // 9. Labyrinth Floor Treasure Chest (1 per floor, lid opens when looted)
  const chestGroup = new THREE.Group();
  chestGroup.add(createContactShadowDisc(1.15));
  const chestWoodMat = new THREE.MeshLambertMaterial({ color: 0x7c2d12 });
  const chestGoldMat = new THREE.MeshPhongMaterial({ color: 0xfbbf24, specular: 0xffffff, shininess: 95 });
  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.92, 1.25), chestWoodMat);
  chestBase.position.y = 0.46;
  chestGroup.add(chestBase);

  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 1.32), chestGoldMat);
  chestBand.position.y = 0.85;
  chestGroup.add(chestBand);

  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.92, -0.62);
  const lidBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 1.28), chestWoodMat);
  lidBody.position.set(0, 0.24, 0.62);
  chestLid.add(lidBody);
  const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 1.32), chestGoldMat);
  lidTrim.position.set(0, 0.42, 0.62);
  chestLid.add(lidTrim);
  const lockClasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.16), chestGoldMat);
  lockClasp.position.set(0, 0.04, 1.28);
  chestLid.add(lockClasp);
  chestGroup.add(chestLid);

  const chestBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  chestBeacon.position.set(0, 2.25, 0);
  chestGroup.add(chestBeacon);
  group.add(chestGroup);

  // 10. Labyrinth Lost Villager NPC (1 per floor)
  const lostVillagerBuilt = createNpcModel(0x0284c7, 0xfde047, 'lost_villager');
  const lostVillagerGroup = lostVillagerBuilt.group;
  const lostVillagerMarker = lostVillagerBuilt.marker;
  group.add(lostVillagerGroup);

  const model: LabyrinthRealmModel = {
    group,
    floorTex,
    wallTex,
    floorMat,
    wallMat,
    trimStoneMat,
    sconceMat,
    crystalMat,
    innerRingMat,
    stairCrystal,
    stairPortalRing,
    stairGroup,
    carpetGroup,
    entranceGroup,
    dynamicMazeGroup,
    flameMeshes,
    chestGroup,
    chestLid,
    chestBeacon,
    lostVillagerGroup,
    lostVillagerMarker,
  };

  return model;
}

const sharedColGeo = new THREE.CylinderGeometry(1.1, 1.45, 10.2, 8);
const sharedColCapGeo = new THREE.BoxGeometry(3.1, 0.8, 3.1);
const sharedColCrystalGeo = new THREE.OctahedronGeometry(1.0, 0);

/**
 * Rebuilds the procedural inner maze walls, columns, entrance arch, and shifts the staircase platform
 * to match the current floor's randomized LabyrinthFloorLayout.
 */
export function updateLabyrinthRealmLayout(
  model: LabyrinthRealmModel,
  layout: LabyrinthFloorLayout
): void {
  // Dispose previous dynamic wall geometries cleanly
  while (model.dynamicMazeGroup.children.length > 0) {
    const child = model.dynamicMazeGroup.children[0];
    model.dynamicMazeGroup.remove(child);
    if (child instanceof THREE.Mesh) {
      if (
        child.geometry !== sharedColGeo &&
        child.geometry !== sharedColCapGeo &&
        child.geometry !== sharedColCrystalGeo
      ) {
        child.geometry.dispose();
      }
    }
  }

  // Move staircase, entrance arch, treasure chest & lost villager to this floor's coordinates
  model.stairGroup.position.set(layout.stairLocalX, 0, layout.stairZShift);
  model.carpetGroup.position.set(layout.stairLocalX, 0, 0);
  model.entranceGroup.position.set(layout.spawnLocalX, 0, 0);
  model.chestGroup.position.set(layout.chestPos.x, 0, layout.chestPos.z);
  model.chestLid.rotation.x = 0;
  model.chestBeacon.visible = true;
  model.lostVillagerGroup.position.set(layout.villagerPos.x, 0, layout.villagerPos.z);

  // Build procedural interior divider walls
  for (const w of layout.innerWalls) {
    const ww = Math.max(2, w.maxX - w.minX);
    const wd = Math.max(2, w.maxZ - w.minZ);
    const cx = (w.minX + w.maxX) / 2;
    const cz = (w.minZ + w.maxZ) / 2;
    const wh = 10.6;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), model.wallMat);
    wall.position.set(cx, wh / 2, cz);
    wall.receiveShadow = true;
    model.dynamicMazeGroup.add(wall);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(ww + 0.5, 0.7, wd + 0.5),
      model.trimStoneMat
    );
    coping.position.set(cx, wh + 0.3, cz);
    model.dynamicMazeGroup.add(coping);
  }

  // Build crystal columns cleanly outside walls & safe zones
  for (const colPos of layout.columns) {
    const col = new THREE.Mesh(sharedColGeo, model.trimStoneMat);
    col.position.set(colPos.x, 5.1, colPos.z);
    model.dynamicMazeGroup.add(col);

    const cap = new THREE.Mesh(sharedColCapGeo, model.sconceMat);
    cap.position.set(colPos.x, 10.4, colPos.z);
    model.dynamicMazeGroup.add(cap);

    const crystal = new THREE.Mesh(sharedColCrystalGeo, model.crystalMat);
    crystal.position.set(colPos.x, 11.8, colPos.z);
    model.dynamicMazeGroup.add(crystal);
  }
}

/**
 * Builds the fenced, sealed perimeter structure around the Infinite Boss-Rush Arena (0, 0, -135):
 * - 24 Stone Fence Posts with iron/gold rails & instanced iron pickets
 * - Southern Sealed Iron Gate Arch blocking walk-in access without pressing the Infinite Floor Move button
 */
export function createInfiniteArenaFenceModel(): {
  group: THREE.Group;
  gateSealCrystal: THREE.Mesh;
} {
  const group = new THREE.Group();
  const radius = 22.5;
  const segments = 24;

  // 1. Stone Foundation Curb Ring around the arena perimeter
  const curbMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const curbRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.65, 6, 48), curbMat);
  curbRing.rotation.x = Math.PI / 2;
  curbRing.position.y = 0.28;
  group.add(curbRing);

  // 2. Translucent Arcane Containment Cylinder
  const barrierCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 8.2, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  barrierCylinder.position.y = 4.1;
  group.add(barrierCylinder);

  // 3. 24 Stone & Iron Fence Posts + Horizontal Double Fence Rails
  const postMat = new THREE.MeshLambertMaterial({ color: 0x1e1b4b });
  const ironMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const goldTrimMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
  const runeMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

  const postGeo = new THREE.BoxGeometry(0.95, 3.6, 0.95);
  const tallPillarGeo = new THREE.BoxGeometry(1.5, 8.8, 1.5);
  const capOrbGeo = new THREE.OctahedronGeometry(0.45, 0);

  const chordLen = 2 * radius * Math.sin(Math.PI / segments);
  const railGeo = new THREE.BoxGeometry(chordLen, 0.22, 0.22);

  // InstancedMesh for 72 vertical iron fence pickets (3 per segment)
  const picketGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.75, 6);
  const picketInst = new THREE.InstancedMesh(picketGeo, ironMat, segments * 3);
  const dummy = new THREE.Object3D();
  let picketIdx = 0;

  for (let i = 0; i < segments; i++) {
    const ang = (i / segments) * Math.PI * 2;
    const nextAng = ((i + 1) / segments) * Math.PI * 2;
    const px = Math.cos(ang) * radius;
    const pz = Math.sin(ang) * radius;

    const isTall = i % 2 === 0;
    const post = new THREE.Mesh(isTall ? tallPillarGeo : postGeo, postMat);
    post.position.set(px, isTall ? 4.4 : 1.8, pz);
    post.lookAt(0, post.position.y, 0);
    group.add(post);

    const orb = new THREE.Mesh(capOrbGeo, runeMat);
    orb.position.set(px, isTall ? 9.2 : 3.9, pz);
    group.add(orb);

    // Midpoint between post i and i+1 for rails & pickets
    const nx = Math.cos(nextAng) * radius;
    const nz = Math.sin(nextAng) * radius;
    const mx = (px + nx) / 2;
    const mz = (pz + nz) / 2;
    const segRotY = Math.atan2(px - nx, pz - nz) + Math.PI / 2;

    for (const ry of [1.15, 2.45]) {
      const rail = new THREE.Mesh(railGeo, ry > 2 ? goldTrimMat : ironMat);
      rail.position.set(mx, ry, mz);
      rail.rotation.y = segRotY;
      group.add(rail);
    }

    for (const fFrac of [0.25, 0.5, 0.75]) {
      dummy.position.set(
        px + (nx - px) * fFrac,
        1.65,
        pz + (nz - pz) * fFrac
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      picketInst.setMatrixAt(picketIdx++, dummy.matrix);
    }
  }
  picketInst.instanceMatrix.needsUpdate = true;
  picketInst.computeBoundingSphere();
  group.add(picketInst);

  // 4. Southern Sealed Iron Gate Arch (local (0, 0, +22.5) facing approaching players)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, radius);

  const gatePillarGeo = new THREE.BoxGeometry(1.7, 7.6, 1.7);
  for (const gx of [-3.4, 3.4]) {
    const gp = new THREE.Mesh(gatePillarGeo, postMat);
    gp.position.set(gx, 3.8, 0);
    gateGroup.add(gp);
  }
  const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.3, 1.9), goldTrimMat);
  gateLintel.position.set(0, 7.9, 0);
  gateGroup.add(gateLintel);

  // Locked vertical & diagonal iron barrier bars sealing the gate opening
  for (let b = -2.2; b <= 2.2; b += 0.88) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.4, 6), ironMat);
    bar.position.set(b, 3.4, 0);
    gateGroup.add(bar);
  }
  const lockBeam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.45, 0.45), goldTrimMat);
  lockBeam.position.set(0, 3.4, 0.25);
  gateGroup.add(lockBeam);

  const gateSealCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
  );
  gateSealCrystal.position.set(0, 4.6, 0.85);
  gateGroup.add(gateSealCrystal);

  group.add(gateGroup);

  return { group, gateSealCrystal };
}

/**
 * Builds the 3D Star-Eclipse Raid Altar landmark (X:92, Z:-72) where Abyss Bahamut descends.
 */
export function createRaidAltarModel(): {
  group: THREE.Group;
  summonCrystal: THREE.Mesh;
  ritualRing: THREE.Mesh;
  beaconCrystals: THREE.Mesh[];
} {
  const group = new THREE.Group();

  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.86,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.82,
  });
  const ritualMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const crimsonMat = new THREE.MeshPhongMaterial({
    color: 0xe879f9,
    emissive: 0x9333ea,
    emissiveIntensity: 0.75,
    specular: 0xfef08a,
    shininess: 95,
  });

  // Outer octagonal basalt dais
  const outerDais = new THREE.Mesh(new THREE.CylinderGeometry(16, 17.5, 0.45, 8), basaltMat);
  outerDais.position.y = 0.225;
  outerDais.receiveShadow = true;
  group.add(outerDais);

  // Inner raised rune stage
  const innerDais = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.4, 0.55, 8), basaltMat);
  innerDais.position.y = 0.7;
  innerDais.receiveShadow = true;
  group.add(innerDais);

  // Glowing Eclipse Ritual Ring
  const ritualRing = new THREE.Mesh(new THREE.RingGeometry(11.4, 12.6, 32), ritualMat);
  ritualRing.rotation.x = -Math.PI / 2;
  ritualRing.position.y = 0.48;
  group.add(ritualRing);

  const goldHalo = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.16, 6, 24), goldTrimMat);
  goldHalo.rotation.x = Math.PI / 2;
  goldHalo.position.y = 0.98;
  group.add(goldHalo);

  // 4 Outer Obsidian Obelisks with Floating Crystals
  const pillarGeo = new THREE.BoxGeometry(1.5, 6.2, 1.5);
  const capGeo = new THREE.BoxGeometry(2.0, 0.55, 2.0);
  const beaconGeo = new THREE.OctahedronGeometry(0.85, 0);
  const beaconCrystals: THREE.Mesh[] = [];

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const px = Math.cos(ang) * 14.5;
    const pz = Math.sin(ang) * 14.5;

    const pillar = new THREE.Mesh(pillarGeo, basaltMat);
    pillar.position.set(px, 3.1, pz);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(capGeo, goldTrimMat);
    cap.position.set(px, 6.4, pz);
    group.add(cap);

    const crystal = new THREE.Mesh(beaconGeo, crimsonMat);
    crystal.position.set(px, 7.8, pz);
    group.add(crystal);
    beaconCrystals.push(crystal);
  }

  // Central Summon Beacon Crystal hovering above the northern altar edge
  const summonCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), crimsonMat);
  summonCrystal.position.set(0, 4.6, -12.5);
  group.add(summonCrystal);

  return { group, summonCrystal, ritualRing, beaconCrystals };
}

export interface SkyDomeHandle {
  group: THREE.Group;
  domeGeo: THREE.BufferGeometry;
  domeMat: THREE.MeshBasicMaterial;
  sunMesh: THREE.Mesh;
  moonMesh: THREE.Mesh;
}

const _skyZenith = new THREE.Color();
const _skyMid = new THREE.Color();
const _skyHorizon = new THREE.Color();
const _skyTmp = new THREE.Color();

export function updateSkyDomeColors(
  sky: SkyDomeHandle,
  zenithHex: number,
  midHex: number,
  horizonHex: number
): void {
  const posAttr = sky.domeGeo.getAttribute('position') as THREE.BufferAttribute;
  let colAttr = sky.domeGeo.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (!colAttr) {
    colAttr = new THREE.BufferAttribute(new Float32Array(posAttr.count * 3), 3);
    sky.domeGeo.setAttribute('color', colAttr);
  }
  _skyZenith.setHex(zenithHex);
  _skyMid.setHex(midHex);
  _skyHorizon.setHex(horizonHex);

  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const t = THREE.MathUtils.clamp(y / 410, 0, 1);
    if (t < 0.32) {
      _skyTmp.copy(_skyHorizon).lerp(_skyMid, t / 0.32);
    } else {
      _skyTmp.copy(_skyMid).lerp(_skyZenith, (t - 0.32) / 0.68);
    }
    colAttr.setXYZ(i, _skyTmp.r, _skyTmp.g, _skyTmp.b);
  }
  colAttr.needsUpdate = true;
}

/**
 * Builds a 3D Sky Dome with gradient vertex colors and orbiting Sun / Moon celestial orbs.
 */
export function createSkyDomeModel(): SkyDomeHandle {
  const group = new THREE.Group();
  const domeGeo = new THREE.SphereGeometry(410, 24, 16);
  const domeMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  group.add(domeMesh);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(14, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
  );
  sunMesh.position.set(140, 180, -210);
  group.add(sunMesh);

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(10, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, fog: false })
  );
  moonMesh.position.set(-140, -180, -210);
  group.add(moonMesh);

  const handle: SkyDomeHandle = { group, domeGeo, domeMat, sunMesh, moonMesh };
  updateSkyDomeColors(handle, 0x1d6fb8, 0x54a7e3, 0x93d5fa);
  return handle;
}

/**
 * Builds a grand illuminated 3D Christmas Tree with 4 evergreen tiers, golden star topper,
 * colorful glowing ornaments, gold garland rings, and wrapped gift boxes around the base.
 */
export function createChristmasTreeModel(scale = 1): {
  group: THREE.Group;
  starMesh: THREE.Mesh;
  ornaments: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const ornaments: THREE.Mesh[] = [];

  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
  const pineDarkMat = new THREE.MeshLambertMaterial({ color: 0x14532d });
  const pineBrightMat = new THREE.MeshLambertMaterial({ color: 0x166534 });
  const snowMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.75,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Festive stone pedestal
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8 * scale, 4.2 * scale, 0.35 * scale, 16),
    new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
  );
  baseDisc.position.y = 0.175 * scale;
  group.add(baseDisc);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58 * scale, 0.78 * scale, 2.2 * scale, 8),
    trunkMat
  );
  trunk.position.y = 1.2 * scale;
  group.add(trunk);

  // 4 layered evergreen tiers + garland rings
  const tiers = [
    { r: 3.6, h: 3.1, y: 3.3 },
    { r: 2.9, h: 2.8, y: 5.4 },
    { r: 2.15, h: 2.5, y: 7.3 },
    { r: 1.35, h: 2.2, y: 9.0 },
  ];
  const ornamentColors = [0xef4444, 0xfacc15, 0x38bdf8, 0xe879f9, 0x4ade80];
  const ornamentMats = ornamentColors.map(
    (c) =>
      new THREE.MeshPhongMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.55,
        shininess: 95,
      })
  );
  const ornamentGeo = new THREE.SphereGeometry(0.22 * scale, 8, 8);

  tiers.forEach((tier, tIdx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r * scale, tier.h * scale, 10),
      tIdx % 2 === 0 ? pineDarkMat : pineBrightMat
    );
    cone.position.y = tier.y * scale;
    group.add(cone);

    // Subtle snow rim on each tier
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry((tier.r * 0.88) * scale, 0.08 * scale, 5, 16),
      tIdx % 2 === 0 ? goldMat : snowMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = (tier.y - tier.h * 0.36) * scale;
    group.add(rim);

    // Glowing ornaments around this tier
    const count = 7 - tIdx;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + tIdx * 0.5;
      const orn = new THREE.Mesh(ornamentGeo, ornamentMats[(i + tIdx) % ornamentMats.length]);
      orn.position.set(
        Math.cos(ang) * tier.r * 0.78 * scale,
        (tier.y - tier.h * 0.25) * scale,
        Math.sin(ang) * tier.r * 0.78 * scale
      );
      group.add(orn);
      ornaments.push(orn);
    }
  });

  // Glowing Golden Star Topper
  const starMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.75 * scale, 0), goldMat);
  starMesh.position.y = 10.65 * scale;
  group.add(starMesh);

  // Wrapped Colorful Gift Boxes around the base
  const giftColors = [0xdc2626, 0x2563eb, 0x16a34a, 0x9333ea, 0xea580c, 0x0284c7, 0xdb2777, 0xca8a04];
  giftColors.forEach((col, idx) => {
    const ang = (idx / giftColors.length) * Math.PI * 2 + 0.2;
    const dist = (2.25 + (idx % 2) * 0.65) * scale;
    const boxW = (0.75 + (idx % 3) * 0.18) * scale;
    const boxH = (0.65 + ((idx + 1) % 3) * 0.16) * scale;
    const gBox = new THREE.Group();
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxW, boxH, boxW),
      new THREE.MeshLambertMaterial({ color: col })
    );
    boxMesh.position.y = boxH / 2;
    const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.04, boxH + 0.04, boxW * 0.18), goldMat);
    ribbon1.position.y = boxH / 2;
    const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(boxW * 0.18, boxH + 0.04, boxW + 0.04), goldMat);
    ribbon2.position.y = boxH / 2;
    gBox.add(boxMesh, ribbon1, ribbon2);
    gBox.position.set(Math.cos(ang) * dist, 0.35 * scale, Math.sin(ang) * dist);
    gBox.rotation.y = ang * 1.3;
    group.add(gBox);
  });

  return { group, starMesh, ornaments };
}

/**
 * Builds the Second Village: '白銀の雪村・フロストヘイヴン' (Snow Village with alpine lodges,
 * warm glowing windows, central hearth bonfire, wooden arch, and frost safe-zone ward ring).
 */
export function createSnowVillageModel(): THREE.Group {
  const group = new THREE.Group();

  const snowPlazaMat = new THREE.MeshLambertMaterial({
    color: 0xe0f2fe,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const logMat = new THREE.MeshLambertMaterial({ color: 0x713f12 });
  const roofSnowMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const windowGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

  // Snow-packed village square disc
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(27, 28), snowPlazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.05;
  group.add(plaza);

  // Protective frost-blue safe-zone perimeter ring
  const wardRing = new THREE.Mesh(
    new THREE.RingGeometry(27.2, 28.4, 36),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  wardRing.rotation.x = -Math.PI / 2;
  wardRing.position.y = 0.09;
  group.add(wardRing);

  // 4 Cozy Snow-Roofed Timber Alpine Lodges
  const housePositions = [
    { x: -13, z: -10, ry: 0.5 },
    { x: 13, z: -9, ry: -0.6 },
    { x: -12, z: 12, ry: 2.3 },
    { x: 13, z: 11, ry: -2.2 },
  ];
  housePositions.forEach((h) => {
    const lodge = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.2, 5.4), logMat);
    walls.position.y = 2.1;
    lodge.add(walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 4), roofSnowMat);
    roof.position.y = 5.65;
    roof.rotation.y = Math.PI / 4;
    lodge.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.4, 0.95), stoneMat);
    chimney.position.set(1.8, 5.4, -1.1);
    lodge.add(chimney);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.14), stoneMat);
    door.position.set(0, 1.1, 2.72);
    lodge.add(door);

    for (const wx of [-1.9, 1.9]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.14), windowGlowMat);
      win.position.set(wx, 2.45, 2.72);
      lodge.add(win);
    }

    lodge.position.set(h.x, 0, h.z);
    lodge.rotation.y = h.ry;
    group.add(lodge);
  });

  // Central Hearth Bonfire & Stone Ring
  const firePit = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.32, 6, 14), stoneMat);
  firePit.rotation.x = Math.PI / 2;
  firePit.position.y = 0.25;
  group.add(firePit);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 6), fireMat);
  flame.position.y = 1.25;
  group.add(flame);

  // Village Entrance Wooden Archway (facing NW toward Sanctuary Plains)
  const arch = new THREE.Group();
  for (const sx of [-3.2, 3.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.2, 7), logMat);
    post.position.set(sx, 3.1, 0);
    arch.add(post);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), windowGlowMat);
    lantern.position.set(sx, 5.2, 0.55);
    arch.add(lantern);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.72, 0.8), logMat);
  beam.position.set(0, 6.0, 0);
  const beamSnow = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.25, 0.9), roofSnowMat);
  beamSnow.position.set(0, 6.45, 0);
  arch.add(beam, beamSnow);
  arch.position.set(-16, 0, -16);
  arch.rotation.y = Math.PI / 4;
  group.add(arch);

  return group;
}

/**
 * Builds the 3 Distinct Open-World Biomes' 3D Landmarks & Props grounded on the sculpted terrain:
 * 1. Frost Tundra (SE: 150, 140) — Frosted pines, ice crystals
 * 2. Volcanic Caldera (SW: -145, 135) — Basalt-rimmed glowing lava pools, obsidian spires
 * 3. Sakura Spirit Forest (E: 155, 0) — Vermilion Torii gate, pink cherry trees
 * (Biome ground tinting is painted directly into the sculpted terrain vertex colors to eliminate disc clipping/Z-fighting.)
 */
export function createWorldBiomesGroup(
  getTerrainY: (x: number, z: number) => number = () => 0
): THREE.Group {
  const group = new THREE.Group();

  // === 1. FROST TUNDRA BIOME (SE: 150, 140) ===
  const iceCrystalMat = new THREE.MeshPhongMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.38,
    shininess: 110,
  });
  const frostTrunkMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const frostPineMat = new THREE.MeshLambertMaterial({ color: 0xe0f2fe });

  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + 0.15;
    const rad = 40 + (i % 4) * 11;
    let x = 150 + Math.cos(ang) * rad;
    let z = 140 + Math.sin(ang) * rad;
    // Keep Frosthaven Snow Village plaza (155, 145) clear of spires & pines
    const distSV = Math.hypot(x - 155, z - 145);
    if (distSV < 34) {
      const pushAng = Math.atan2(z - 145, x - 155);
      x = 155 + Math.cos(pushAng) * 36;
      z = 145 + Math.sin(pushAng) * 36;
    }
    const gy = getTerrainY(x, z);
    if (i % 3 === 0) {
      // Ice crystal cluster grounded firmly into terrain slope
      const spireH = 4.8 + (i % 3) * 1.4;
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(1.1 + (i % 2) * 0.5, spireH, 5),
        iceCrystalMat
      );
      spire.position.set(x, gy + spireH * 0.44, z);
      spire.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
      group.add(spire);
    } else {
      // Frosted snow pine rooted on terrain contour
      const pine = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.7, 6), frostTrunkMat);
      trunk.position.y = 1.25;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4.0, 7), frostPineMat);
      c1.position.y = 3.6;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.0, 7), frostPineMat);
      c2.position.y = 5.6;
      pine.add(trunk, c1, c2);
      pine.position.set(x, gy - 0.1, z);
      group.add(pine);
    }
  }

  // === 2. VOLCANIC CALDERA BIOME (SW: -145, 135) ===
  const lavaMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const lavaRimMat = new THREE.MeshLambertMaterial({ color: 0x292524 });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.78,
    metalness: 0.3,
  });

  const lavaPools = [
    { x: -145, z: 135, r: 12 },
    { x: -175, z: 118, r: 7.5 },
    { x: -118, z: 158, r: 8.5 },
  ];
  lavaPools.forEach((p) => {
    const py = getTerrainY(p.x, p.z);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(p.r, 24), lavaMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(p.x, py + 0.05, p.z);
    group.add(pool);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r + 0.15, 0.55, 6, 24), lavaRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 1, 0.55);
    rim.position.set(p.x, py + 0.16, p.z);
    group.add(rim);
  });

  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const rad = 24 + (i % 4) * 14;
    let x = -145 + Math.cos(ang) * rad;
    let z = 135 + Math.sin(ang) * rad;
    // Keep spires outside molten lava pools
    for (const p of lavaPools) {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < p.r + 3.2) {
        const pushAng = Math.atan2(z - p.z, x - p.x);
        x = p.x + Math.cos(pushAng) * (p.r + 4.2);
        z = p.z + Math.sin(pushAng) * (p.r + 4.2);
      }
    }
    const gy = getTerrainY(x, z);
    const spireH = 5.5 + (i % 4) * 2.2;
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(1.8 + (i % 3) * 0.6, spireH, 6),
      obsidianMat
    );
    spire.position.set(x, gy + spireH * 0.44, z);
    group.add(spire);
  }

  // === 3. SAKURA SPIRIT FOREST BIOME (E: 155, 0) ===
  const sakuraTrunkMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });
  const sakuraBlossomMat = new THREE.MeshLambertMaterial({ color: 0xf9a8d4 });
  const sakuraDeepMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });
  const toriiRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const toriiBaseMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

  // Vermilion Torii Gate grounded at the flattened entrance to Sakura Forest
  const torii = new THREE.Group();
  for (const sx of [-3.4, 3.4]) {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.65, 8), toriiBaseMat);
    plinth.position.set(sx, 0.3, 0);
    torii.add(plinth);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 7.6, 8), toriiRedMat);
    pillar.position.set(sx, 3.8, 0);
    torii.add(pillar);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.65, 0.85), toriiRedMat);
  topBeam.position.set(0, 7.5, 0);
  const subBeam = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 0.55), toriiRedMat);
  subBeam.position.set(0, 6.1, 0);
  torii.add(topBeam, subBeam);
  torii.position.set(112, getTerrainY(112, 0), 0);
  torii.rotation.y = Math.PI / 2;
  group.add(torii);

  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + 0.25;
    const rad = 18 + (i % 4) * 14;
    let x = 155 + Math.cos(ang) * rad;
    let z = Math.sin(ang) * rad;
    // Keep Torii gate entrance corridor clear
    if (Math.hypot(x - 112, z) < 9) {
      z += z >= 0 ? 10 : -10;
    }
    const gy = getTerrainY(x, z);
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.52, 3.6, 7), sakuraTrunkMat);
    trunk.position.y = 1.7;
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 0), sakuraBlossomMat);
    crown1.scale.set(1.2, 0.72, 1.2);
    crown1.position.set(0, 4.4, 0);
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), sakuraDeepMat);
    crown2.scale.set(1.1, 0.68, 1.1);
    crown2.position.set(0.6, 5.4, -0.4);
    tree.add(trunk, crown1, crown2);
    tree.position.set(x, gy - 0.1, z);
    group.add(tree);
  }

  return group;
}

function createUndergroundDungeonFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Deep subterranean wet slate mortar base
  ctx.fillStyle = '#0f1419';
  ctx.fillRect(0, 0, 256, 256);

  const tile = 64;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const offset = (row % 2) * 32;
      const x = (col * tile + offset) % 256;
      const y = row * tile;
      const shade = 26 + ((row * 17 + col * 31) % 18);
      const greenBias = ((row + col) % 3 === 0) ? 10 : 3;
      ctx.fillStyle = `rgb(${shade}, ${shade + greenBias + 4}, ${shade + 9})`;
      ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);

      // Rough stone cracks & subterranean lichen speckles
      ctx.strokeStyle = 'rgba(8, 12, 16, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 14);
      ctx.lineTo(x + 32, y + 29);
      ctx.lineTo(x + 48, y + 24);
      ctx.stroke();

      if ((row * 5 + col * 3) % 4 === 0) {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
        ctx.fillRect(x + 6, y + tile - 14, 20, 8);
      }
      // Subtle damp edge highlight
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 4, y + 4, tile - 8, tile - 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function createUndergroundDungeonWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b0f14';
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  for (let row = 0; row < 8; row++) {
    const shift = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const bx = col * 64 + shift;
      const by = row * rowH;
      const v = 30 + ((row * 19 + col * 23 + 120) % 20);
      ctx.fillStyle = `rgb(${v}, ${v + 5}, ${v + 12})`;
      ctx.fillRect(bx + 2, by + 2, 60, rowH - 4);

      // Damp vertical water streak & subterranean moss band near lower wall
      if (row >= 5 && (col + row) % 2 === 0) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
        ctx.fillRect(bx + 6, by + rowH - 10, 48, 7);
      }
      ctx.fillStyle = 'rgba(203, 213, 225, 0.08)';
      ctx.fillRect(bx + 3, by + 3, 56, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 2);
  return tex;
}

/**
 * Builds the Second Labyrinth Realm as a distinct Subterranean Underground Dungeon ('地下ダンジョン・第二迷宮'):
 * damp mossy basalt flagstone floor, rough catacomb brick walls, iron cell gate alcoves,
 * vaulted overhead stone arch ribs, high cavern ceiling (FrontSide at y=32m so zoomed-out camera stays unobstructed),
 * hanging cave stalactites, iron-caged torches, glowing underground crystal veins, and a weathered basalt staircase.
 */
export function createSecondLabyrinthRealmModel(): LabyrinthRealmModel {
  const group = new THREE.Group();
  const floorTex = createUndergroundDungeonFloorTexture();
  const wallTex = createUndergroundDungeonWallTexture();

  // 1. Damp Mossy Basalt Flagstone Floor
  const floorMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8, map: floorTex });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(108, 108), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Weathered Subterranean Cobble Causeway Runner (replaces royal red carpet of Labyrinth 1)
  const carpetGroup = new THREE.Group();
  const stonePathMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const mossEdgeMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
  const causeway = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 76), stonePathMat);
  causeway.rotation.x = -Math.PI / 2;
  causeway.position.set(0, 0.065, -1);
  causeway.receiveShadow = true;
  carpetGroup.add(causeway);

  for (const sideX of [-3.65, 3.65]) {
    const mossBorder = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 76), mossEdgeMat);
    mossBorder.rotation.x = -Math.PI / 2;
    mossBorder.position.set(sideX, 0.072, -1);
    carpetGroup.add(mossBorder);
  }
  group.add(carpetGroup);

  // 3. Subterranean Rune Drain Grate & Glowing Emerald-Teal Underground Sigil Ring
  const innerRingMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide });
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(15.5, 16.3, 6), innerRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.078;
  group.add(innerRing);

  const outerHexRing = new THREE.Mesh(
    new THREE.RingGeometry(34, 34.8, 8),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  outerHexRing.rotation.x = -Math.PI / 2;
  outerHexRing.position.y = 0.078;
  group.add(outerHexRing);

  // 4. Rough Catacomb Perimeter Walls, Vaulted Archway Buttresses & Iron Dungeon Cell Bars
  const wallMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8, map: wallTex });
  const trimStoneMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const ironBarMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.48,
    metalness: 0.82,
  });

  const wallSpecs: Array<[number, number, number, number, number]> = [
    [0, -54, 108, 16, 2.8],
    [0, 54, 108, 16, 2.8],
    [-54, 0, 2.8, 16, 108],
    [54, 0, 2.8, 16, 108],
  ];
  wallSpecs.forEach(([wx, wz, ww, wh, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), wallMat);
    wall.position.set(wx, wh / 2, wz);
    group.add(wall);

    const coping = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.8, 1.4, wd + 0.8), trimStoneMat);
    coping.position.set(wx, wh + 0.55, wz);
    group.add(coping);
  });

  // High Subterranean Cavern Ceiling (single-sided facing down at y=32m so overhead camera never clips)
  const cavernRoofMat = new THREE.MeshLambertMaterial({
    color: 0x0f172a,
    side: THREE.FrontSide,
  });
  const cavernRoof = new THREE.Mesh(new THREE.PlaneGeometry(114, 114), cavernRoofMat);
  cavernRoof.rotation.x = Math.PI / 2;
  cavernRoof.position.y = 32;
  group.add(cavernRoof);

  // Vaulted Dungeon Perimeter Arch Ribs (framing the subterranean ceiling feel along the walls)
  const archSpanGeo = new THREE.BoxGeometry(108, 1.5, 2.2);
  for (const ribZ of [-36, -12, 12, 36]) {
    const rib = new THREE.Mesh(archSpanGeo, trimStoneMat);
    rib.position.set(0, 17.2, ribZ);
    group.add(rib);
  }

  // Hanging Subterranean Cave Stalactites (InstancedMesh along perimeter ledges & ribs)
  const stalactiteGeo = new THREE.ConeGeometry(0.95, 4.4, 5);
  const stalactiteMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const stalactiteCoords: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 36; i++) {
    const side = i % 4;
    const t = -46 + ((Math.floor(i / 4) * 11.5) % 92);
    const scale = 0.72 + ((i * 7) % 5) * 0.18;
    if (side === 0) stalactiteCoords.push([t, 15.6, -50.8, scale]);
    else if (side === 1) stalactiteCoords.push([t, 15.6, 50.8, scale]);
    else if (side === 2) stalactiteCoords.push([-50.8, 15.6, t, scale]);
    else stalactiteCoords.push([50.8, 15.6, t, scale]);
  }
  const stalactites = new THREE.InstancedMesh(stalactiteGeo, stalactiteMat, stalactiteCoords.length);
  const dummy = new THREE.Object3D();
  stalactiteCoords.forEach(([sx, sy, sz, sc], idx) => {
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(Math.PI, idx * 0.7, 0);
    dummy.scale.set(sc, sc * 1.15, sc);
    dummy.updateMatrix();
    stalactites.setMatrixAt(idx, dummy.matrix);
  });
  stalactites.instanceMatrix.needsUpdate = true;
  group.add(stalactites);

  // Iron Dungeon Cell Bar Alcoves along West & East Catacomb Walls
  const barGeo = new THREE.CylinderGeometry(0.09, 0.09, 6.2, 6);
  const cellFrameGeo = new THREE.BoxGeometry(0.6, 6.6, 6.8);
  for (const wx of [-52.3, 52.3]) {
    for (const cz of [-26, 2, 28]) {
      const recess = new THREE.Mesh(cellFrameGeo, ironBarMat);
      recess.position.set(wx, 3.3, cz);
      group.add(recess);
      for (let b = -2.4; b <= 2.4; b += 0.96) {
        const bar = new THREE.Mesh(barGeo, ironBarMat);
        bar.position.set(wx + (wx < 0 ? 0.42 : -0.42), 3.1, cz + b);
        group.add(bar);
      }
    }
  }

  // 5. Iron-Caged Subterranean Wall Braziers & Glowing Underground Emerald-Crystal Clusters
  const buttressGeo = new THREE.BoxGeometry(2.4, 15.8, 2.4);
  const sconceMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const cageGeo = new THREE.CylinderGeometry(0.58, 0.42, 1.05, 6);
  const flameGeo = new THREE.ConeGeometry(0.45, 1.38, 6);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const flameCoreGeo = new THREE.ConeGeometry(0.24, 0.85, 6);
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0 });
  const haloGeo = new THREE.CircleGeometry(1.9, 12);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x14b8a6,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flameMeshes: THREE.Mesh[] = [];

  function addDungeonBrazier(bx: number, by: number, bz: number) {
    const cage = new THREE.Mesh(cageGeo, sconceMat);
    cage.position.set(bx, by, bz);
    group.add(cage);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(bx, by + 1.0, bz);
    group.add(flame);
    flameMeshes.push(flame);

    const core = new THREE.Mesh(flameCoreGeo, flameCoreMat);
    core.position.set(bx, by + 0.85, bz);
    group.add(core);

    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(bx, by + 1.05, bz);
    group.add(halo);
  }

  const crystalMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const crystalShardGeo = new THREE.ConeGeometry(0.48, 2.2, 5);

  for (const offset of [-36, -12, 12, 36]) {
    for (const wz of [-52.0, 52.0]) {
      const b = new THREE.Mesh(buttressGeo, trimStoneMat);
      b.position.set(offset, 7.9, wz);
      group.add(b);
      addDungeonBrazier(offset, 5.2, wz + (wz < 0 ? 1.5 : -1.5));
    }
    for (const wx of [-52.0, 52.0]) {
      const b = new THREE.Mesh(buttressGeo, trimStoneMat);
      b.position.set(wx, 7.9, offset);
      group.add(b);
      addDungeonBrazier(wx + (wx < 0 ? 1.5 : -1.5), 5.2, offset);
    }
  }

  // Corner Underground Crystal Veins
  for (const [cx, cz] of [[-48, -48], [48, -48], [-48, 48], [48, 48]]) {
    for (let k = 0; k < 3; k++) {
      const shard = new THREE.Mesh(crystalShardGeo, crystalMat);
      shard.position.set(cx + (k - 1) * 1.1, 1.0 + k * 0.25, cz + (k === 1 ? 0.9 : -0.6));
      shard.rotation.z = (k - 1) * 0.28;
      group.add(shard);
    }
  }

  // 5b. Procedural Inner Catacomb Walls & Pillars Container
  const dynamicMazeGroup = new THREE.Group();
  group.add(dynamicMazeGroup);

  // 6. Southern Subterranean Entrance Iron-Reinforced Archway
  const entranceGroup = new THREE.Group();
  const archPillarGeo = new THREE.BoxGeometry(1.6, 7.8, 1.6);
  for (const ax of [-4.6, 4.6]) {
    const p = new THREE.Mesh(archPillarGeo, trimStoneMat);
    p.position.set(ax, 3.9, 46);
    entranceGroup.add(p);
  }
  const entLintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.5, 2.0), ironBarMat);
  entLintel.position.set(0, 8.0, 46);
  entranceGroup.add(entLintel);
  group.add(entranceGroup);

  // 7. Weathered Basalt 10-Step Dungeon Staircase + Raised Crypt Portal Landing (y = 3.6m)
  const stairGroup = new THREE.Group();
  const stepMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const stepTrimMat = new THREE.MeshLambertMaterial({ color: 0x10b981 });

  for (let s = 0; s < 10; s++) {
    const stepH = (s + 1) * 0.36;
    const stepZ = -27.55 - s * 1.1;
    const step = new THREE.Mesh(new THREE.BoxGeometry(10.8, stepH, 1.15), stepMat);
    step.position.set(0, stepH / 2, stepZ);
    step.receiveShadow = true;
    stairGroup.add(step);

    const runeEdge = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.08, 0.16), stepTrimMat);
    runeEdge.position.set(0, stepH + 0.02, stepZ + 0.52);
    stairGroup.add(runeEdge);
  }

  const railGeo = new THREE.BoxGeometry(1.0, 4.8, 11.4);
  for (const rx of [-5.85, 5.85]) {
    const rail = new THREE.Mesh(railGeo, trimStoneMat);
    rail.position.set(rx, 2.4, -32.5);
    stairGroup.add(rail);
  }

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(26.0, 3.6, 12.5), stepMat);
  upperDeck.position.set(0, 1.8, -44.25);
  upperDeck.receiveShadow = true;
  stairGroup.add(upperDeck);

  const upperStoneStrip = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 8.2), stonePathMat);
  upperStoneStrip.rotation.x = -Math.PI / 2;
  upperStoneStrip.position.set(0, 3.63, -42.1);
  stairGroup.add(upperStoneStrip);

  for (const px of [-9.4, 9.4]) {
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.8, 0.9), trimStoneMat);
    frontWall.position.set(px, 2.4, -38.1);
    stairGroup.add(frontWall);
  }
  for (const sx of [-12.6, 12.6]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.0, 12.6), trimStoneMat);
    sideWall.position.set(sx, 2.5, -44.25);
    stairGroup.add(sideWall);
  }

  addDungeonBrazier(-5.85, 0.9, -26.5);
  addDungeonBrazier(5.85, 0.9, -26.5);
  addDungeonBrazier(-6.8, 4.0, -42.5);
  addDungeonBrazier(6.8, 4.0, -42.5);

  // Ancient Subterranean Monolith Portal Gate at local (0, 3.6, -45.5)
  for (const px of [-4.2, 4.2]) {
    const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7.8, 1.6), trimStoneMat);
    gatePillar.position.set(px, 7.5, -45.5);
    stairGroup.add(gatePillar);
  }
  const stairLintel = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.5, 2.0), ironBarMat);
  stairLintel.position.set(0, 11.6, -45.5);
  stairGroup.add(stairLintel);

  const stairPortalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.26, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  stairPortalRing.position.set(0, 7.2, -45.5);
  stairGroup.add(stairPortalRing);

  const stairPortalDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 24),
    new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  stairPortalDisc.position.set(0, 7.2, -45.5);
  stairGroup.add(stairPortalDisc);

  const stairCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.4, 0),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  stairCrystal.position.set(0, 14.0, -45.5);
  stairGroup.add(stairCrystal);

  const stairFloorHalo = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 6.5, 32),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  stairFloorHalo.rotation.x = -Math.PI / 2;
  stairFloorHalo.position.set(0, 0.08, -25.8);
  stairGroup.add(stairFloorHalo);

  group.add(stairGroup);

  // 8. Underground Dungeon Ironbound Treasure Chest
  const chestGroup = new THREE.Group();
  chestGroup.add(createContactShadowDisc(1.15));
  const chestIronMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const chestTrimMat = new THREE.MeshPhongMaterial({ color: 0x34d399, specular: 0xffffff, shininess: 95 });
  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.92, 1.25), chestIronMat);
  chestBase.position.y = 0.46;
  chestGroup.add(chestBase);

  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 1.32), chestTrimMat);
  chestBand.position.y = 0.85;
  chestGroup.add(chestBand);

  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.92, -0.62);
  const lidBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 1.28), chestIronMat);
  lidBody.position.set(0, 0.24, 0.62);
  chestLid.add(lidBody);
  const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 1.32), chestTrimMat);
  lidTrim.position.set(0, 0.42, 0.62);
  chestLid.add(lidTrim);
  const lockClasp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.16), chestTrimMat);
  lockClasp.position.set(0, 0.04, 1.28);
  chestLid.add(lockClasp);
  chestGroup.add(chestLid);

  const chestBeacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  chestBeacon.position.set(0, 2.25, 0);
  chestGroup.add(chestBeacon);
  group.add(chestGroup);

  // 9. Subterranean Lost Villager NPC
  const lostVillagerBuilt = createNpcModel(0x059669, 0x34d399, 'lost_villager');
  const lostVillagerGroup = lostVillagerBuilt.group;
  const lostVillagerMarker = lostVillagerBuilt.marker;
  group.add(lostVillagerGroup);

  return {
    group,
    floorTex,
    wallTex,
    floorMat,
    wallMat,
    trimStoneMat,
    sconceMat,
    crystalMat,
    innerRingMat,
    stairCrystal,
    stairPortalRing,
    stairGroup,
    carpetGroup,
    entranceGroup,
    dynamicMazeGroup,
    flameMeshes,
    chestGroup,
    chestLid,
    chestBeacon,
    lostVillagerGroup,
    lostVillagerMarker,
  };
}


/**
 * Builds the Sanctuary 3D Astral Observatory ('星見の天文台') composite PBR landmark
 * with stepped octagonal stone plinth, 4 pillars, 3 counter-rotating brass armillary rings,
 * and a levitating starlight crystal core.
 */
export function createAstralObservatoryModel(): {
  group: THREE.Group;
  outerRing: THREE.Mesh;
  midRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  starCore: THREE.Mesh;
} {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.86,
    metalness: 0.08,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.78,
    metalness: 0.14,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.24,
    metalness: 0.86,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.35,
  });

  // 2-tier stepped octagonal stone plinth (bottom flush at y = 0)
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.45, 8), stoneMat);
  baseLower.position.y = 0.225;
  baseLower.receiveShadow = true;
  baseLower.castShadow = true;
  group.add(baseLower);

  const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.65, 0.38, 8), darkSlateMat);
  baseUpper.position.y = 0.64;
  baseUpper.receiveShadow = true;
  group.add(baseUpper);

  // Brass inlay compass ring on upper dais
  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.06, 8, 32), brassMat);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.85;
  group.add(daisRing);

  // 4 surrounding stone pillars with brass finials
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(ang) * 2.65;
    const pz = Math.sin(ang) * 2.65;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 6), stoneMat);
    pillar.position.set(px, 1.5, pz);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.2, 6), brassMat);
    cap.position.set(px, 2.68, pz);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), crystalMat);
    orb.position.set(px, 2.98, pz);
    group.add(pillar, cap, orb);
  }

  // Central astrolabe pedestal & brass cradle
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 1.45, 8), darkSlateMat);
  pedestal.position.y = 1.55;
  pedestal.castShadow = true;
  group.add(pedestal);

  const cradle = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.08, 10, 32, Math.PI),
    brassMat
  );
  cradle.rotation.z = Math.PI;
  cradle.position.y = 3.85;
  group.add(cradle);

  // 3 Concentric Rotating Armillary Rings
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.075, 10, 36), brassMat);
  outerRing.position.y = 3.85;
  group.add(outerRing);

  const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 10, 32), brassMat);
  midRing.position.y = 3.85;
  midRing.rotation.x = Math.PI / 3;
  group.add(midRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 8, 28), brassMat);
  innerRing.position.y = 3.85;
  innerRing.rotation.y = Math.PI / 4;
  group.add(innerRing);

  // Central Starlight Crystal Core
  const starCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), crystalMat);
  starCore.position.y = 3.85;
  group.add(starCore);

  return { group, outerRing, midRing, innerRing, starCore };
}

/**
 * Builds the 3D Ancient Treasure Dig Site (excavation mound, 4 rune stones,
 * shimmering vertical beacon, rotating rune ring, and rising ornate chest).
 */
export function createTreasureDigSiteModel(): {
  group: THREE.Group;
  runeRing: THREE.Mesh;
  beaconBeam: THREE.Mesh;
  beaconMat: THREE.MeshBasicMaterial;
  runeMat: THREE.MeshBasicMaterial;
  chestGroup: THREE.Group;
  chestLid: THREE.Group;
} {
  const group = new THREE.Group();

  const moundMat = new THREE.MeshStandardMaterial({
    color: 0x5c4033,
    roughness: 0.92,
    metalness: 0.02,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.84,
    metalness: 0.1,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6b3a1f,
    roughness: 0.72,
    metalness: 0.08,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.25,
    metalness: 0.85,
    emissive: 0x78350f,
    emissiveIntensity: 0.3,
  });

  // Grounded earth mound
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.25, 0.42, 12), moundMat);
  mound.position.y = 0.21;
  mound.receiveShadow = true;
  group.add(mound);

  // 4 Ancient Stone Markers framing the buried site
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.24), stoneMat);
    stone.position.set(Math.cos(ang) * 2.15, 0.45, Math.sin(ang) * 2.15);
    stone.rotation.y = -ang;
    stone.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
    stone.castShadow = true;
    group.add(stone);
  }

  // Rotating Rune Ring slightly above mound
  const runeMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const runeRing = new THREE.Mesh(new THREE.RingGeometry(1.65, 2.0, 28), runeMat);
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = 0.08;
  group.add(runeRing);

  // Vertical Shimmering Light Pillar
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 1.05, 16, 14, 1, true),
    beaconMat
  );
  beaconBeam.position.y = 8.0;
  group.add(beaconBeam);

  // Buried Ornate Chest (starts partially submerged, rises on excavation)
  const chestGroup = new THREE.Group();
  chestGroup.position.y = -0.35;

  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.68, 0.84), woodMat);
  chestBase.position.y = 0.34;
  chestBase.castShadow = true;
  chestGroup.add(chestBase);

  const strapLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.71, 0.88), goldTrimMat);
  strapLeft.position.set(-0.42, 0.35, 0);
  const strapRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.71, 0.88), goldTrimMat);
  strapRight.position.set(0.42, 0.35, 0);
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.08), goldTrimMat);
  lockPlate.position.set(0, 0.56, 0.44);
  chestGroup.add(strapLeft, strapRight, lockPlate);

  // Hinged arched lid pivoted along back edge
  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.68, -0.42);
  const lidBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.26, 0.86), woodMat);
  lidBody.position.set(0, 0.13, 0.42);
  const lidTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.29, 0.9), goldTrimMat);
  lidTrimL.position.set(-0.42, 0.14, 0.42);
  const lidTrimR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.29, 0.9), goldTrimMat);
  lidTrimR.position.set(0.42, 0.14, 0.42);
  chestLid.add(lidBody, lidTrimL, lidTrimR);
  chestGroup.add(chestLid);

  group.add(chestGroup);

  return { group, runeRing, beaconBeam, beaconMat, runeMat, chestGroup, chestLid };
}


