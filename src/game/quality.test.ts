import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAdaptiveFpsTrackerState,
  evaluateAdaptiveQualityWindow,
  stepDownGraphicsQuality,
  stepUpGraphicsQuality,
  isMobileViewportMetrics,
  getRecommendedGraphicsQuality,
  getRenderPerformanceProfile,
} from './quality.ts';

test('stepDownGraphicsQuality steps strictly high -> balanced -> lite -> null', () => {
  assert.equal(stepDownGraphicsQuality('high'), 'balanced');
  assert.equal(stepDownGraphicsQuality('balanced'), 'lite');
  assert.equal(stepDownGraphicsQuality('lite'), null);
});

test('stepUpGraphicsQuality recovers one step at a time up to preferred ceiling', () => {
  assert.equal(stepUpGraphicsQuality('lite', 'high'), 'balanced');
  assert.equal(stepUpGraphicsQuality('balanced', 'high'), 'high');
  assert.equal(stepUpGraphicsQuality('high', 'high'), null);
  assert.equal(stepUpGraphicsQuality('balanced', 'balanced'), null);
  assert.equal(stepUpGraphicsQuality('lite', 'lite'), null);
});

test('evaluateAdaptiveQualityWindow downgrades one step after <30 FPS for 3s and respects cooldown', () => {
  const tracker = createAdaptiveFpsTrackerState();

  // 2 seconds below 30 FPS should not trigger yet
  assert.equal(
    evaluateAdaptiveQualityWindow(tracker, {
      windowSec: 1.0,
      fps: 24,
      activeQuality: 'high',
      preferredQuality: 'high',
      enabled: true,
    }),
    null
  );
  assert.equal(
    evaluateAdaptiveQualityWindow(tracker, {
      windowSec: 1.0,
      fps: 27,
      activeQuality: 'high',
      preferredQuality: 'high',
      enabled: true,
    }),
    null
  );

  // 3rd second triggers high -> balanced
  const firstStep = evaluateAdaptiveQualityWindow(tracker, {
    windowSec: 1.0,
    fps: 26,
    activeQuality: 'high',
    preferredQuality: 'high',
    enabled: true,
  });
  assert.deepEqual(firstStep, {
    direction: 'down',
    prevQuality: 'high',
    nextQuality: 'balanced',
    fps: 26,
  });

  // During 12s cooldown, low FPS does not immediately cascade to lite
  for (let i = 0; i < 12; i++) {
    assert.equal(
      evaluateAdaptiveQualityWindow(tracker, {
        windowSec: 1.0,
        fps: 22,
        activeQuality: 'balanced',
        preferredQuality: 'high',
        enabled: true,
      }),
      null
    );
  }

  // After cooldown expires, 3 more seconds <30 FPS steps balanced -> lite
  assert.equal(
    evaluateAdaptiveQualityWindow(tracker, {
      windowSec: 1.0,
      fps: 22,
      activeQuality: 'balanced',
      preferredQuality: 'high',
      enabled: true,
    }),
    null
  );
  assert.equal(
    evaluateAdaptiveQualityWindow(tracker, {
      windowSec: 1.0,
      fps: 22,
      activeQuality: 'balanced',
      preferredQuality: 'high',
      enabled: true,
    }),
    null
  );
  const secondStep = evaluateAdaptiveQualityWindow(tracker, {
    windowSec: 1.0,
    fps: 22,
    activeQuality: 'balanced',
    preferredQuality: 'high',
    enabled: true,
  });
  assert.deepEqual(secondStep, {
    direction: 'down',
    prevQuality: 'balanced',
    nextQuality: 'lite',
    fps: 22,
  });
});

test('evaluateAdaptiveQualityWindow recovers toward preferredQuality when >=50 FPS for 6s and skips when disabled', () => {
  const tracker = createAdaptiveFpsTrackerState();

  // Hysteresis band (40 FPS) does not trigger upgrade or downgrade
  assert.equal(
    evaluateAdaptiveQualityWindow(tracker, {
      windowSec: 3.0,
      fps: 40,
      activeQuality: 'lite',
      preferredQuality: 'high',
      enabled: true,
    }),
    null
  );

  // 5 seconds at 58 FPS is not enough yet
  for (let i = 0; i < 5; i++) {
    assert.equal(
      evaluateAdaptiveQualityWindow(tracker, {
        windowSec: 1.0,
        fps: 58,
        activeQuality: 'lite',
        preferredQuality: 'high',
        enabled: true,
      }),
      null
    );
  }

  // 6th second recovers lite -> balanced
  const recovered = evaluateAdaptiveQualityWindow(tracker, {
    windowSec: 1.0,
    fps: 58,
    activeQuality: 'lite',
    preferredQuality: 'high',
    enabled: true,
  });
  assert.deepEqual(recovered, {
    direction: 'up',
    prevQuality: 'lite',
    nextQuality: 'balanced',
    fps: 58,
  });

  // Never exceeds preferredQuality ceiling or triggers when disabled
  const disabledTracker = createAdaptiveFpsTrackerState();
  for (let i = 0; i < 5; i++) {
    assert.equal(
      evaluateAdaptiveQualityWindow(disabledTracker, {
        windowSec: 1.0,
        fps: 15,
        activeQuality: 'high',
        preferredQuality: 'high',
        enabled: false,
      }),
      null
    );
  }
});

test('isMobileViewportMetrics detects portrait and landscape smartphones without falsely matching desktop', () => {
  // Portrait smartphone
  assert.equal(
    isMobileViewportMetrics({ width: 390, height: 844, coarsePointer: true, maxTouchPoints: 5 }),
    true
  );
  // Landscape smartphone (e.g. Android Chrome 896x412)
  assert.equal(
    isMobileViewportMetrics({ width: 896, height: 412, coarsePointer: true, maxTouchPoints: 5 }),
    true
  );
  // Narrow viewport fallback
  assert.equal(
    isMobileViewportMetrics({ width: 520, height: 740, coarsePointer: false, maxTouchPoints: 0 }),
    true
  );
  // Standard desktop monitor
  assert.equal(
    isMobileViewportMetrics({ width: 1280, height: 720, coarsePointer: false, maxTouchPoints: 0 }),
    false
  );
  // Large touchscreen desktop/monitor
  assert.equal(
    isMobileViewportMetrics({ width: 1440, height: 900, coarsePointer: false, maxTouchPoints: 10 }),
    false
  );
});

test('getRecommendedGraphicsQuality and getRenderPerformanceProfile apply aggressive lightening on smartphones', () => {
  assert.equal(getRecommendedGraphicsQuality(true), 'lite');
  assert.equal(getRecommendedGraphicsQuality(false), 'balanced');

  const mobileLite = getRenderPerformanceProfile('lite', true, 3, false);
  const desktopBalanced = getRenderPerformanceProfile('balanced', false, 2, false);

  assert.ok(mobileLite.pixelRatio <= 0.8);
  assert.equal(mobileLite.shadowsEnabled, false);
  assert.equal(mobileLite.useHighEnvMap, false);
  assert.ok(mobileLite.cameraFar < desktopBalanced.cameraFar);
  assert.ok(mobileLite.weatherParticleCount < desktopBalanced.weatherParticleCount);
  assert.ok(mobileLite.cloudVisibleCount < desktopBalanced.cloudVisibleCount);
  assert.ok(mobileLite.combatParticleScale < desktopBalanced.combatParticleScale);
  assert.ok(mobileLite.hudSyncIntervalMs > desktopBalanced.hudSyncIntervalMs);
  assert.ok(mobileLite.weatherUpdateStride >= 2);
  assert.ok(mobileLite.cloudUpdateStride >= 2);
});

