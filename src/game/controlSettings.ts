export type CameraResponseSpeedSetting = 'smooth' | 'balanced' | 'snappy';
export type DefaultHudMode = 'auto' | 'mobile' | 'desktop';
export type DefaultGraphicsSetting = 'auto' | 'lite' | 'balanced' | 'high';
export type MobileHandedness = 'right' | 'left';
export type PcDashMode = 'hold' | 'toggle';
export type DefaultCameraDistance = 'close' | 'normal' | 'far';

export type PcKeyAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'dash'
  | 'attack'
  | 'dodge'
  | 'lockOn'
  | 'skill1'
  | 'skill2'
  | 'skill3'
  | 'skill4'
  | 'worldMap'
  | 'inventory';

export type PcKeyBindings = Record<PcKeyAction, string>;

export interface MobileControlSettings {
  joystickScale: number; // 0.70 - 1.50
  actionButtonScale: number; // 0.70 - 1.50
  skillButtonScale: number; // 0.70 - 1.45
  opacity: number; // 0.45 - 1.00
  bottomOffsetPx: number; // 0 - 64
  sideInsetPx: number; // 0 - 40
  handedness: MobileHandedness; // 'right' = move left / attack right, 'left' = mirrored
  touchCameraSensitivity: number; // 0.40 - 2.20
  invertTouchY: boolean;
  joystickDeadzone: number; // 0.05 - 0.30
  defaultDashOn: boolean;
  autoEnableTouchPad: boolean;
  showSkillButtons: boolean;
  showLockOnButton: boolean;
  showDashButton: boolean;
  showCameraResetButton: boolean;
}

export interface PcControlSettings {
  keyBindings: PcKeyBindings;
  mouseSensitivity: number; // 0.40 - 2.20
  invertMouseY: boolean;
  cameraResponseSpeed: CameraResponseSpeedSetting;
  autoCameraFollow: boolean;
  defaultCameraDistance: DefaultCameraDistance;
  dashMode: PcDashMode;
  leftClickAttack: boolean;
  hudScale: number; // 0.85 - 1.20
  defaultHudCollapsed: boolean;
}

export interface ControlPreferences {
  version: 1;
  defaultHudMode: DefaultHudMode;
  defaultGraphicsQuality: DefaultGraphicsSetting;
  mobile: MobileControlSettings;
  pc: PcControlSettings;
}

export const CONTROL_PREFS_STORAGE_KEY = 'aetheria_control_preferences_v1';

export const DEFAULT_PC_KEY_BINDINGS: PcKeyBindings = {
  moveUp: 'KeyW',
  moveDown: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  jump: 'Space',
  dash: 'ShiftLeft',
  attack: 'KeyE',
  dodge: 'KeyQ',
  lockOn: 'KeyF',
  skill1: 'Digit1',
  skill2: 'Digit2',
  skill3: 'Digit3',
  skill4: 'Digit4',
  worldMap: 'KeyM',
  inventory: 'KeyI',
};

export const DEFAULT_MOBILE_CONTROL_SETTINGS: MobileControlSettings = {
  joystickScale: 1.0,
  actionButtonScale: 1.0,
  skillButtonScale: 1.0,
  opacity: 0.92,
  bottomOffsetPx: 8,
  sideInsetPx: 8,
  handedness: 'right',
  touchCameraSensitivity: 1.0,
  invertTouchY: false,
  joystickDeadzone: 0.12,
  defaultDashOn: false,
  autoEnableTouchPad: true,
  showSkillButtons: true,
  showLockOnButton: true,
  showDashButton: true,
  showCameraResetButton: true,
};

export const DEFAULT_PC_CONTROL_SETTINGS: PcControlSettings = {
  keyBindings: { ...DEFAULT_PC_KEY_BINDINGS },
  mouseSensitivity: 1.0,
  invertMouseY: false,
  cameraResponseSpeed: 'balanced',
  autoCameraFollow: true,
  defaultCameraDistance: 'normal',
  dashMode: 'hold',
  leftClickAttack: true,
  hudScale: 1.0,
  defaultHudCollapsed: false,
};

export const DEFAULT_CONTROL_PREFERENCES: ControlPreferences = {
  version: 1,
  defaultHudMode: 'auto',
  defaultGraphicsQuality: 'auto',
  mobile: { ...DEFAULT_MOBILE_CONTROL_SETTINGS },
  pc: {
    ...DEFAULT_PC_CONTROL_SETTINGS,
    keyBindings: { ...DEFAULT_PC_KEY_BINDINGS },
  },
};

export interface MobileControlPreset {
  id: 'standard' | 'large' | 'compact' | 'lefty';
  label: string;
  description: string;
  patch: Partial<MobileControlSettings>;
}

export const MOBILE_CONTROL_PRESETS: MobileControlPreset[] = [
  {
    id: 'standard',
    label: '標準バランス',
    description: '視界と押しやすさのバランス型',
    patch: { ...DEFAULT_MOBILE_CONTROL_SETTINGS },
  },
  {
    id: 'large',
    label: '大きめ・押しやすい',
    description: 'ボタン・スティックを約1.25倍に拡大',
    patch: {
      joystickScale: 1.25,
      actionButtonScale: 1.26,
      skillButtonScale: 1.2,
      opacity: 0.96,
      bottomOffsetPx: 12,
      sideInsetPx: 6,
      handedness: 'right',
    },
  },
  {
    id: 'compact',
    label: 'コンパクト・画面広め',
    description: '3D画面を広く確保する小型・半透明配置',
    patch: {
      joystickScale: 0.82,
      actionButtonScale: 0.84,
      skillButtonScale: 0.82,
      opacity: 0.72,
      bottomOffsetPx: 4,
      sideInsetPx: 4,
      handedness: 'right',
    },
  },
  {
    id: 'lefty',
    label: '左手攻撃（左右反転）',
    description: '右スティック移動・左アクション配置',
    patch: {
      handedness: 'left',
      joystickScale: 1.08,
      actionButtonScale: 1.08,
      skillButtonScale: 1.04,
      opacity: 0.92,
      bottomOffsetPx: 10,
      sideInsetPx: 8,
    },
  },
];

export interface PcControlPreset {
  id: 'wasd' | 'arrows' | 'mmo';
  label: string;
  description: string;
  patch: Partial<PcControlSettings>;
}

export const PC_CONTROL_PRESETS: PcControlPreset[] = [
  {
    id: 'wasd',
    label: '標準 (WASD)',
    description: 'WASD移動・E攻撃・Q回避・1〜4スキル',
    patch: {
      keyBindings: { ...DEFAULT_PC_KEY_BINDINGS },
      dashMode: 'hold',
      mouseSensitivity: 1.0,
      cameraResponseSpeed: 'balanced',
      defaultCameraDistance: 'normal',
      leftClickAttack: true,
    },
  },
  {
    id: 'arrows',
    label: '矢印キー重視',
    description: '矢印移動・Z攻撃・X回避・Space跳躍',
    patch: {
      keyBindings: {
        ...DEFAULT_PC_KEY_BINDINGS,
        moveUp: 'ArrowUp',
        moveDown: 'ArrowDown',
        moveLeft: 'ArrowLeft',
        moveRight: 'ArrowRight',
        attack: 'KeyZ',
        dodge: 'KeyX',
        lockOn: 'KeyC',
        dash: 'ShiftRight',
      },
      dashMode: 'hold',
    },
  },
  {
    id: 'mmo',
    label: 'MMOアクション重視',
    description: 'クイック視点・遠めカメラ・トグルダッシュ',
    patch: {
      keyBindings: {
        ...DEFAULT_PC_KEY_BINDINGS,
        attack: 'KeyR',
        dodge: 'KeyV',
        lockOn: 'KeyF',
        skill1: 'Digit1',
        skill2: 'Digit2',
        skill3: 'Digit3',
        skill4: 'Digit4',
      },
      dashMode: 'toggle',
      mouseSensitivity: 1.25,
      cameraResponseSpeed: 'snappy',
      defaultCameraDistance: 'far',
      leftClickAttack: true,
    },
  },
];

export const PC_KEY_ACTION_META: {
  action: PcKeyAction;
  label: string;
  category: 'move' | 'combat' | 'menu';
}[] = [
  { action: 'moveUp', label: '前進', category: 'move' },
  { action: 'moveDown', label: '後退', category: 'move' },
  { action: 'moveLeft', label: '左移動', category: 'move' },
  { action: 'moveRight', label: '右移動', category: 'move' },
  { action: 'jump', label: 'ジャンプ', category: 'move' },
  { action: 'dash', label: 'ダッシュ', category: 'move' },
  { action: 'attack', label: '通常攻撃 / 調べる', category: 'combat' },
  { action: 'dodge', label: '回避ステップ', category: 'combat' },
  { action: 'lockOn', label: 'ターゲットロックオン', category: 'combat' },
  { action: 'skill1', label: 'スキル 1', category: 'combat' },
  { action: 'skill2', label: 'スキル 2', category: 'combat' },
  { action: 'skill3', label: 'スキル 3', category: 'combat' },
  { action: 'skill4', label: 'スキル 4', category: 'combat' },
  { action: 'worldMap', label: 'ワールドマップ', category: 'menu' },
  { action: 'inventory', label: 'インベントリ', category: 'menu' },
];

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeKeyCode(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'Escape' || trimmed.length > 24) return fallback;
  return trimmed;
}

export function normalizeControlPreferences(raw: unknown): ControlPreferences {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawMobile = (src.mobile && typeof src.mobile === 'object'
    ? src.mobile
    : {}) as Record<string, unknown>;
  const rawPc = (src.pc && typeof src.pc === 'object' ? src.pc : {}) as Record<string, unknown>;
  const rawKeys = (rawPc.keyBindings && typeof rawPc.keyBindings === 'object'
    ? rawPc.keyBindings
    : {}) as Record<string, unknown>;

  const defaultHudMode: DefaultHudMode =
    src.defaultHudMode === 'mobile' ||
    src.defaultHudMode === 'desktop' ||
    src.defaultHudMode === 'auto'
      ? src.defaultHudMode
      : 'auto';

  const defaultGraphicsQuality: DefaultGraphicsSetting =
    src.defaultGraphicsQuality === 'lite' ||
    src.defaultGraphicsQuality === 'balanced' ||
    src.defaultGraphicsQuality === 'high' ||
    src.defaultGraphicsQuality === 'auto'
      ? src.defaultGraphicsQuality
      : 'auto';

  const keyBindings: PcKeyBindings = {
    moveUp: normalizeKeyCode(rawKeys.moveUp, DEFAULT_PC_KEY_BINDINGS.moveUp),
    moveDown: normalizeKeyCode(rawKeys.moveDown, DEFAULT_PC_KEY_BINDINGS.moveDown),
    moveLeft: normalizeKeyCode(rawKeys.moveLeft, DEFAULT_PC_KEY_BINDINGS.moveLeft),
    moveRight: normalizeKeyCode(rawKeys.moveRight, DEFAULT_PC_KEY_BINDINGS.moveRight),
    jump: normalizeKeyCode(rawKeys.jump, DEFAULT_PC_KEY_BINDINGS.jump),
    dash: normalizeKeyCode(rawKeys.dash, DEFAULT_PC_KEY_BINDINGS.dash),
    attack: normalizeKeyCode(rawKeys.attack, DEFAULT_PC_KEY_BINDINGS.attack),
    dodge: normalizeKeyCode(rawKeys.dodge, DEFAULT_PC_KEY_BINDINGS.dodge),
    lockOn: normalizeKeyCode(rawKeys.lockOn, DEFAULT_PC_KEY_BINDINGS.lockOn),
    skill1: normalizeKeyCode(rawKeys.skill1, DEFAULT_PC_KEY_BINDINGS.skill1),
    skill2: normalizeKeyCode(rawKeys.skill2, DEFAULT_PC_KEY_BINDINGS.skill2),
    skill3: normalizeKeyCode(rawKeys.skill3, DEFAULT_PC_KEY_BINDINGS.skill3),
    skill4: normalizeKeyCode(rawKeys.skill4, DEFAULT_PC_KEY_BINDINGS.skill4),
    worldMap: normalizeKeyCode(rawKeys.worldMap, DEFAULT_PC_KEY_BINDINGS.worldMap),
    inventory: normalizeKeyCode(rawKeys.inventory, DEFAULT_PC_KEY_BINDINGS.inventory),
  };

  return {
    version: 1,
    defaultHudMode,
    defaultGraphicsQuality,
    mobile: {
      joystickScale: Number(
        clampNumber(rawMobile.joystickScale, 0.7, 1.5, DEFAULT_MOBILE_CONTROL_SETTINGS.joystickScale).toFixed(2)
      ),
      actionButtonScale: Number(
        clampNumber(
          rawMobile.actionButtonScale,
          0.7,
          1.5,
          DEFAULT_MOBILE_CONTROL_SETTINGS.actionButtonScale
        ).toFixed(2)
      ),
      skillButtonScale: Number(
        clampNumber(
          rawMobile.skillButtonScale,
          0.7,
          1.45,
          DEFAULT_MOBILE_CONTROL_SETTINGS.skillButtonScale
        ).toFixed(2)
      ),
      opacity: Number(
        clampNumber(rawMobile.opacity, 0.45, 1.0, DEFAULT_MOBILE_CONTROL_SETTINGS.opacity).toFixed(2)
      ),
      bottomOffsetPx: Math.round(
        clampNumber(
          rawMobile.bottomOffsetPx,
          0,
          64,
          DEFAULT_MOBILE_CONTROL_SETTINGS.bottomOffsetPx
        )
      ),
      sideInsetPx: Math.round(
        clampNumber(rawMobile.sideInsetPx, 0, 40, DEFAULT_MOBILE_CONTROL_SETTINGS.sideInsetPx)
      ),
      handedness: rawMobile.handedness === 'left' ? 'left' : 'right',
      touchCameraSensitivity: Number(
        clampNumber(
          rawMobile.touchCameraSensitivity,
          0.4,
          2.2,
          DEFAULT_MOBILE_CONTROL_SETTINGS.touchCameraSensitivity
        ).toFixed(2)
      ),
      invertTouchY: asBoolean(rawMobile.invertTouchY, DEFAULT_MOBILE_CONTROL_SETTINGS.invertTouchY),
      joystickDeadzone: Number(
        clampNumber(
          rawMobile.joystickDeadzone,
          0.05,
          0.3,
          DEFAULT_MOBILE_CONTROL_SETTINGS.joystickDeadzone
        ).toFixed(2)
      ),
      defaultDashOn: asBoolean(
        rawMobile.defaultDashOn,
        DEFAULT_MOBILE_CONTROL_SETTINGS.defaultDashOn
      ),
      autoEnableTouchPad: asBoolean(
        rawMobile.autoEnableTouchPad,
        DEFAULT_MOBILE_CONTROL_SETTINGS.autoEnableTouchPad
      ),
      showSkillButtons: asBoolean(
        rawMobile.showSkillButtons,
        DEFAULT_MOBILE_CONTROL_SETTINGS.showSkillButtons
      ),
      showLockOnButton: asBoolean(
        rawMobile.showLockOnButton,
        DEFAULT_MOBILE_CONTROL_SETTINGS.showLockOnButton
      ),
      showDashButton: asBoolean(
        rawMobile.showDashButton,
        DEFAULT_MOBILE_CONTROL_SETTINGS.showDashButton
      ),
      showCameraResetButton: asBoolean(
        rawMobile.showCameraResetButton,
        DEFAULT_MOBILE_CONTROL_SETTINGS.showCameraResetButton
      ),
    },
    pc: {
      keyBindings,
      mouseSensitivity: Number(
        clampNumber(
          rawPc.mouseSensitivity,
          0.4,
          2.2,
          DEFAULT_PC_CONTROL_SETTINGS.mouseSensitivity
        ).toFixed(2)
      ),
      invertMouseY: asBoolean(rawPc.invertMouseY, DEFAULT_PC_CONTROL_SETTINGS.invertMouseY),
      cameraResponseSpeed:
        rawPc.cameraResponseSpeed === 'smooth' ||
        rawPc.cameraResponseSpeed === 'balanced' ||
        rawPc.cameraResponseSpeed === 'snappy'
          ? rawPc.cameraResponseSpeed
          : DEFAULT_PC_CONTROL_SETTINGS.cameraResponseSpeed,
      autoCameraFollow: asBoolean(
        rawPc.autoCameraFollow,
        DEFAULT_PC_CONTROL_SETTINGS.autoCameraFollow
      ),
      defaultCameraDistance:
        rawPc.defaultCameraDistance === 'close' ||
        rawPc.defaultCameraDistance === 'normal' ||
        rawPc.defaultCameraDistance === 'far'
          ? rawPc.defaultCameraDistance
          : DEFAULT_PC_CONTROL_SETTINGS.defaultCameraDistance,
      dashMode: rawPc.dashMode === 'toggle' ? 'toggle' : 'hold',
      leftClickAttack: asBoolean(
        rawPc.leftClickAttack,
        DEFAULT_PC_CONTROL_SETTINGS.leftClickAttack
      ),
      hudScale: Number(
        clampNumber(rawPc.hudScale, 0.85, 1.2, DEFAULT_PC_CONTROL_SETTINGS.hudScale).toFixed(2)
      ),
      defaultHudCollapsed: asBoolean(
        rawPc.defaultHudCollapsed,
        DEFAULT_PC_CONTROL_SETTINGS.defaultHudCollapsed
      ),
    },
  };
}

export function loadControlPreferences(): ControlPreferences {
  try {
    if (typeof localStorage === 'undefined') {
      return normalizeControlPreferences(DEFAULT_CONTROL_PREFERENCES);
    }
    const raw = localStorage.getItem(CONTROL_PREFS_STORAGE_KEY);
    if (!raw) {
      // Respect legacy individual keys on first migration
      const legacyHud = localStorage.getItem('aetheria_mobile_hud_v1');
      const legacyCam = localStorage.getItem('aetheria_camera_response_v1');
      const legacyAutoCam = localStorage.getItem('aetheria_auto_camera_follow_v1');
      const legacyQuality = localStorage.getItem('aetheria_graphics_quality_v1');
      return normalizeControlPreferences({
        ...DEFAULT_CONTROL_PREFERENCES,
        defaultHudMode:
          legacyHud === 'mobile' || legacyHud === 'desktop' || legacyHud === 'auto'
            ? legacyHud
            : 'auto',
        defaultGraphicsQuality:
          legacyQuality === 'lite' || legacyQuality === 'balanced' || legacyQuality === 'high'
            ? legacyQuality
            : 'auto',
        pc: {
          ...DEFAULT_PC_CONTROL_SETTINGS,
          cameraResponseSpeed:
            legacyCam === 'smooth' || legacyCam === 'balanced' || legacyCam === 'snappy'
              ? legacyCam
              : 'balanced',
          autoCameraFollow: legacyAutoCam !== 'false',
        },
      });
    }
    return normalizeControlPreferences(JSON.parse(raw));
  } catch {
    return normalizeControlPreferences(DEFAULT_CONTROL_PREFERENCES);
  }
}

export function saveControlPreferences(prefs: ControlPreferences): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const normalized = normalizeControlPreferences(prefs);
    localStorage.setItem(CONTROL_PREFS_STORAGE_KEY, JSON.stringify(normalized));
    // Keep legacy keys in sync
    localStorage.setItem('aetheria_mobile_hud_v1', normalized.defaultHudMode);
    localStorage.setItem('aetheria_camera_response_v1', normalized.pc.cameraResponseSpeed);
    localStorage.setItem(
      'aetheria_auto_camera_follow_v1',
      normalized.pc.autoCameraFollow ? 'true' : 'false'
    );
    if (normalized.defaultGraphicsQuality !== 'auto') {
      localStorage.setItem('aetheria_graphics_quality_v1', normalized.defaultGraphicsQuality);
    }
  } catch {}
}

/**
 * Rebinds a PC action to a new KeyboardEvent.code.
 * Rejects Escape (reserved for pause/close). If another action already uses `newCode`,
 * swaps their keys cleanly so no duplicate key conflicts occur.
 */
export function rebindPcKey(
  bindings: PcKeyBindings,
  action: PcKeyAction,
  newCode: string
): { bindings: PcKeyBindings; swappedWith: PcKeyAction | null; rejected: boolean } {
  const code = newCode.trim();
  if (!code || code === 'Escape' || code === 'MetaLeft' || code === 'MetaRight') {
    return { bindings: { ...bindings }, swappedWith: null, rejected: true };
  }
  if (bindings[action] === code) {
    return { bindings: { ...bindings }, swappedWith: null, rejected: false };
  }
  const next: PcKeyBindings = { ...bindings };
  let swappedWith: PcKeyAction | null = null;
  const previousCode = bindings[action];
  (Object.keys(next) as PcKeyAction[]).forEach((otherAction) => {
    if (otherAction !== action && next[otherAction] === code) {
      next[otherAction] = previousCode;
      swappedWith = otherAction;
    }
  });
  next[action] = code;
  return { bindings: next, swappedWith, rejected: false };
}

export function applyMobilePreset(
  prefs: ControlPreferences,
  presetId: MobileControlPreset['id']
): ControlPreferences {
  const preset = MOBILE_CONTROL_PRESETS.find((p) => p.id === presetId);
  if (!preset) return prefs;
  return normalizeControlPreferences({
    ...prefs,
    mobile: {
      ...prefs.mobile,
      ...preset.patch,
    },
  });
}

export function applyPcPreset(
  prefs: ControlPreferences,
  presetId: PcControlPreset['id']
): ControlPreferences {
  const preset = PC_CONTROL_PRESETS.find((p) => p.id === presetId);
  if (!preset) return prefs;
  return normalizeControlPreferences({
    ...prefs,
    pc: {
      ...prefs.pc,
      ...preset.patch,
      keyBindings: preset.patch.keyBindings
        ? { ...preset.patch.keyBindings }
        : { ...prefs.pc.keyBindings },
    },
  });
}

export function formatKeyCodeLabel(code: string): string {
  if (!code) return '-';
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num${code.slice(6)}`;
  switch (code) {
    case 'Space':
      return 'Space';
    case 'ShiftLeft':
      return 'L-Shift';
    case 'ShiftRight':
      return 'R-Shift';
    case 'ControlLeft':
      return 'L-Ctrl';
    case 'ControlRight':
      return 'R-Ctrl';
    case 'AltLeft':
      return 'L-Alt';
    case 'AltRight':
      return 'R-Alt';
    case 'ArrowUp':
      return '↑';
    case 'ArrowDown':
      return '↓';
    case 'ArrowLeft':
      return '←';
    case 'ArrowRight':
      return '→';
    case 'Tab':
      return 'Tab';
    case 'Enter':
      return 'Enter';
    case 'Backspace':
      return 'BS';
    case 'Slash':
      return '/';
    case 'Period':
      return '.';
    case 'Comma':
      return ',';
    case 'Semicolon':
      return ';';
    case 'BracketLeft':
      return '[';
    case 'BracketRight':
      return ']';
    default:
      return code.slice(0, 8);
  }
}

export function getCameraZoomForDistance(distance: DefaultCameraDistance): number {
  if (distance === 'close') return 0.78;
  if (distance === 'far') return 1.32;
  return 1.0;
}
