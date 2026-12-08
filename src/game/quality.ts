export type GraphicsQuality = 'lite' | 'balanced' | 'high';

export const QUALITY_ORDER: readonly GraphicsQuality[] = ['lite', 'balanced', 'high'];

export const QUALITY_LABELS: Record<GraphicsQuality, string> = {
  lite: '軽量',
  balanced: '標準',
  high: '高画質',
};

export const FPS_DOWNGRADE_THRESHOLD = 30;
export const FPS_DOWNGRADE_SUSTAIN_SEC = 3.0;
export const FPS_UPGRADE_THRESHOLD = 50;
export const FPS_UPGRADE_SUSTAIN_SEC = 6.0;
export const QUALITY_SWITCH_COOLDOWN_SEC = 12.0;

export interface ViewportMetricsInput {
  width: number;
  height: number;
  coarsePointer: boolean;
  maxTouchPoints: number;
}

export interface RenderPerformanceProfile {
  pixelRatio: number;
  shadowsEnabled: boolean;
  shadowAutoUpdate: boolean;
  shadowUpdateStride: number;
  useHighEnvMap: boolean;
  cameraFar: number;
  fogDensity: number;
  weatherParticleCount: number;
  weatherUpdateStride: number;
  combatParticleScale: number;
  cloudVisibleCount: number;
  cloudUpdateStride: number;
  hudSyncIntervalMs: number;
}

/**
 * Determines whether the current viewport/device should use the smartphone-only
 * unified bottom HUD and mobile lightweight rendering profile.
 * Covers BOTH portrait (e.g. 390x844) and landscape (e.g. 844x390) phones
 * without falsely triggering on desktop monitors.
 */
export function isMobileViewportMetrics(input: ViewportMetricsInput): boolean {
  const shortEdge = Math.min(input.width, input.height);
  const isTouchDevice = input.coarsePointer || input.maxTouchPoints > 0;
  if (isTouchDevice && shortEdge <= 600) {
    return true;
  }
  return input.width <= 640;
}

export function detectSmartphoneDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  return isMobileViewportMetrics({
    width: window.innerWidth,
    height: window.innerHeight,
    coarsePointer,
    maxTouchPoints,
  });
}

export function getRecommendedGraphicsQuality(isMobile: boolean): GraphicsQuality {
  return isMobile ? 'lite' : 'balanced';
}

export function getRenderPerformanceProfile(
  quality: GraphicsQuality,
  isMobile: boolean,
  devicePixelRatio: number,
  isSoftwareGl: boolean
): RenderPerformanceProfile {
  const safeDpr = Math.max(1, devicePixelRatio || 1);

  if (isMobile) {
    if (quality === 'lite') {
      return {
        pixelRatio: isSoftwareGl ? 0.75 : Math.min(safeDpr, 0.78),
        shadowsEnabled: false,
        shadowAutoUpdate: false,
        shadowUpdateStride: 6,
        useHighEnvMap: false,
        cameraFar: 230,
        fogDensity: 0.0082,
        weatherParticleCount: 44,
        weatherUpdateStride: 2,
        combatParticleScale: 0.45,
        cloudVisibleCount: 12,
        cloudUpdateStride: 4,
        hudSyncIntervalMs: 260,
      };
    }
    if (quality === 'balanced') {
      return {
        pixelRatio: isSoftwareGl ? 0.85 : Math.min(safeDpr, 0.95),
        shadowsEnabled: false,
        shadowAutoUpdate: false,
        shadowUpdateStride: 4,
        useHighEnvMap: false,
        cameraFar: 310,
        fogDensity: 0.0064,
        weatherParticleCount: 90,
        weatherUpdateStride: 2,
        combatParticleScale: 0.65,
        cloudVisibleCount: 20,
        cloudUpdateStride: 2,
        hudSyncIntervalMs: 200,
      };
    }
    return {
      pixelRatio: isSoftwareGl ? 1 : Math.min(safeDpr, 1.15),
      shadowsEnabled: !isSoftwareGl,
      shadowAutoUpdate: false,
      shadowUpdateStride: 4,
      useHighEnvMap: !isSoftwareGl,
      cameraFar: 380,
      fogDensity: 0.0052,
      weatherParticleCount: 140,
      weatherUpdateStride: 1,
      combatParticleScale: 0.8,
      cloudVisibleCount: 26,
      cloudUpdateStride: 2,
      hudSyncIntervalMs: 160,
    };
  }

  // Desktop profiles
  if (quality === 'lite') {
    return {
      pixelRatio: 1,
      shadowsEnabled: false,
      shadowAutoUpdate: false,
      shadowUpdateStride: 4,
      useHighEnvMap: false,
      cameraFar: 340,
      fogDensity: 0.0058,
      weatherParticleCount: 110,
      weatherUpdateStride: 1,
      combatParticleScale: 0.65,
      cloudVisibleCount: 22,
      cloudUpdateStride: 2,
      hudSyncIntervalMs: 180,
    };
  }
  if (quality === 'balanced') {
    return {
      pixelRatio: isSoftwareGl ? 1 : Math.min(safeDpr, 1.15),
      shadowsEnabled: !isSoftwareGl,
      shadowAutoUpdate: false,
      shadowUpdateStride: 3,
      useHighEnvMap: !isSoftwareGl,
      cameraFar: 460,
      fogDensity: 0.0045,
      weatherParticleCount: 210,
      weatherUpdateStride: 1,
      combatParticleScale: 1.0,
      cloudVisibleCount: 34,
      cloudUpdateStride: 1,
      hudSyncIntervalMs: 140,
    };
  }
  return {
    pixelRatio: isSoftwareGl ? 1 : Math.min(safeDpr, 1.5),
    shadowsEnabled: !isSoftwareGl,
    shadowAutoUpdate: true,
    shadowUpdateStride: 1,
    useHighEnvMap: !isSoftwareGl,
    cameraFar: 520,
    fogDensity: 0.0036,
    weatherParticleCount: 320,
    weatherUpdateStride: 1,
    combatParticleScale: 1.0,
    cloudVisibleCount: 34,
    cloudUpdateStride: 1,
    hudSyncIntervalMs: 140,
  };
}

export interface AutoQualityAdjustment {
  direction: 'down' | 'up';
  prevQuality: GraphicsQuality;
  nextQuality: GraphicsQuality;
  fps: number;
}

export interface AdaptiveFpsTrackerState {
  lowFpsSeconds: number;
  highFpsSeconds: number;
  cooldownSeconds: number;
}

export function createAdaptiveFpsTrackerState(): AdaptiveFpsTrackerState {
  return {
    lowFpsSeconds: 0,
    highFpsSeconds: 0,
    cooldownSeconds: 0,
  };
}

export function stepDownGraphicsQuality(current: GraphicsQuality): GraphicsQuality | null {
  const idx = QUALITY_ORDER.indexOf(current);
  if (idx <= 0) return null;
  return QUALITY_ORDER[idx - 1];
}

export function stepUpGraphicsQuality(
  current: GraphicsQuality,
  preferredCeiling: GraphicsQuality
): GraphicsQuality | null {
  const curIdx = QUALITY_ORDER.indexOf(current);
  const maxIdx = QUALITY_ORDER.indexOf(preferredCeiling);
  if (curIdx < 0 || curIdx >= maxIdx) return null;
  return QUALITY_ORDER[curIdx + 1];
}

export function evaluateAdaptiveQualityWindow(
  tracker: AdaptiveFpsTrackerState,
  params: {
    windowSec: number;
    fps: number;
    activeQuality: GraphicsQuality;
    preferredQuality: GraphicsQuality;
    enabled: boolean;
  }
): AutoQualityAdjustment | null {
  const { windowSec, fps, activeQuality, preferredQuality, enabled } = params;
  if (!enabled || windowSec <= 0) {
    tracker.lowFpsSeconds = 0;
    tracker.highFpsSeconds = 0;
    return null;
  }

  if (tracker.cooldownSeconds > 0) {
    tracker.cooldownSeconds = Math.max(0, tracker.cooldownSeconds - windowSec);
    tracker.lowFpsSeconds = 0;
    tracker.highFpsSeconds = 0;
    return null;
  }

  if (fps < FPS_DOWNGRADE_THRESHOLD) {
    tracker.highFpsSeconds = 0;
    const nextDown = stepDownGraphicsQuality(activeQuality);
    if (!nextDown) {
      tracker.lowFpsSeconds = 0;
      return null;
    }
    tracker.lowFpsSeconds += windowSec;
    if (tracker.lowFpsSeconds >= FPS_DOWNGRADE_SUSTAIN_SEC) {
      tracker.lowFpsSeconds = 0;
      tracker.highFpsSeconds = 0;
      tracker.cooldownSeconds = QUALITY_SWITCH_COOLDOWN_SEC;
      return {
        direction: 'down',
        prevQuality: activeQuality,
        nextQuality: nextDown,
        fps,
      };
    }
    return null;
  }

  tracker.lowFpsSeconds = 0;

  if (fps >= FPS_UPGRADE_THRESHOLD) {
    const nextUp = stepUpGraphicsQuality(activeQuality, preferredQuality);
    if (!nextUp) {
      tracker.highFpsSeconds = 0;
      return null;
    }
    tracker.highFpsSeconds += windowSec;
    if (tracker.highFpsSeconds >= FPS_UPGRADE_SUSTAIN_SEC) {
      tracker.lowFpsSeconds = 0;
      tracker.highFpsSeconds = 0;
      tracker.cooldownSeconds = QUALITY_SWITCH_COOLDOWN_SEC;
      return {
        direction: 'up',
        prevQuality: activeQuality,
        nextQuality: nextUp,
        fps,
      };
    }
    return null;
  }

  // Hysteresis band (30..49 FPS): reset sustained streaks without switching
  tracker.highFpsSeconds = 0;
  return null;
}
