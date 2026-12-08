import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_CONTROL_PREFERENCES,
  DEFAULT_PC_KEY_BINDINGS,
  applyMobilePreset,
  applyPcPreset,
  formatKeyCodeLabel,
  getCameraZoomForDistance,
  normalizeControlPreferences,
  rebindPcKey,
} from './controlSettings';

test('normalizeControlPreferences clamps out-of-range mobile and PC numeric settings', () => {
  const normalized = normalizeControlPreferences({
    defaultHudMode: 'invalid-mode',
    defaultGraphicsQuality: 'ultra-fake',
    mobile: {
      joystickScale: 3.5,
      actionButtonScale: 0.2,
      skillButtonScale: 2.0,
      opacity: 0.1,
      bottomOffsetPx: 140,
      sideInsetPx: -15,
      handedness: 'left',
      touchCameraSensitivity: 9.9,
      joystickDeadzone: 0.9,
      showSkillButtons: false,
    },
    pc: {
      mouseSensitivity: 0.05,
      hudScale: 2.5,
      dashMode: 'toggle',
      defaultCameraDistance: 'far',
      keyBindings: {
        attack: 'Escape', // reserved, should fall back
        dodge: 'KeyV',
      },
    },
  });

  assert.equal(normalized.defaultHudMode, 'auto');
  assert.equal(normalized.defaultGraphicsQuality, 'auto');
  assert.equal(normalized.mobile.joystickScale, 1.5);
  assert.equal(normalized.mobile.actionButtonScale, 0.7);
  assert.equal(normalized.mobile.skillButtonScale, 1.45);
  assert.equal(normalized.mobile.opacity, 0.45);
  assert.equal(normalized.mobile.bottomOffsetPx, 64);
  assert.equal(normalized.mobile.sideInsetPx, 0);
  assert.equal(normalized.mobile.handedness, 'left');
  assert.equal(normalized.mobile.touchCameraSensitivity, 2.2);
  assert.equal(normalized.mobile.joystickDeadzone, 0.3);
  assert.equal(normalized.mobile.showSkillButtons, false);

  assert.equal(normalized.pc.mouseSensitivity, 0.4);
  assert.equal(normalized.pc.hudScale, 1.2);
  assert.equal(normalized.pc.dashMode, 'toggle');
  assert.equal(normalized.pc.defaultCameraDistance, 'far');
  assert.equal(normalized.pc.keyBindings.attack, DEFAULT_PC_KEY_BINDINGS.attack);
  assert.equal(normalized.pc.keyBindings.dodge, 'KeyV');
});

test('rebindPcKey swaps conflicting keys and rejects reserved Escape key', () => {
  const escaped = rebindPcKey(DEFAULT_PC_KEY_BINDINGS, 'attack', 'Escape');
  assert.equal(escaped.rejected, true);
  assert.equal(escaped.bindings.attack, 'KeyE');

  const swapped = rebindPcKey(DEFAULT_PC_KEY_BINDINGS, 'attack', 'KeyQ');
  assert.equal(swapped.rejected, false);
  assert.equal(swapped.swappedWith, 'dodge');
  assert.equal(swapped.bindings.attack, 'KeyQ');
  assert.equal(swapped.bindings.dodge, 'KeyE');

  const direct = rebindPcKey(DEFAULT_PC_KEY_BINDINGS, 'lockOn', 'KeyR');
  assert.equal(direct.rejected, false);
  assert.equal(direct.swappedWith, null);
  assert.equal(direct.bindings.lockOn, 'KeyR');
});

test('applyMobilePreset and applyPcPreset apply expected customization profiles', () => {
  const largeMobile = applyMobilePreset(DEFAULT_CONTROL_PREFERENCES, 'large');
  assert.ok(largeMobile.mobile.joystickScale > 1.15);
  assert.ok(largeMobile.mobile.actionButtonScale > 1.15);

  const leftyMobile = applyMobilePreset(DEFAULT_CONTROL_PREFERENCES, 'lefty');
  assert.equal(leftyMobile.mobile.handedness, 'left');

  const arrowPc = applyPcPreset(DEFAULT_CONTROL_PREFERENCES, 'arrows');
  assert.equal(arrowPc.pc.keyBindings.moveUp, 'ArrowUp');
  assert.equal(arrowPc.pc.keyBindings.attack, 'KeyZ');

  const mmoPc = applyPcPreset(DEFAULT_CONTROL_PREFERENCES, 'mmo');
  assert.equal(mmoPc.pc.dashMode, 'toggle');
  assert.equal(mmoPc.pc.cameraResponseSpeed, 'snappy');
  assert.equal(mmoPc.pc.defaultCameraDistance, 'far');
});

test('formatKeyCodeLabel and getCameraZoomForDistance produce clean outputs', () => {
  assert.equal(formatKeyCodeLabel('KeyW'), 'W');
  assert.equal(formatKeyCodeLabel('Digit1'), '1');
  assert.equal(formatKeyCodeLabel('ShiftLeft'), 'L-Shift');
  assert.equal(formatKeyCodeLabel('ArrowUp'), '↑');
  assert.equal(formatKeyCodeLabel('Space'), 'Space');

  assert.ok(getCameraZoomForDistance('close') < getCameraZoomForDistance('normal'));
  assert.ok(getCameraZoomForDistance('far') > getCameraZoomForDistance('normal'));
});
