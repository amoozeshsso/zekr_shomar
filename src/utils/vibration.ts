import type { VibrationAvailability } from '../types/counter';

const TAP_VIBRATION_MS = 100;
const COMPLETE_VIBRATION_PATTERN = [140, 80, 140, 80, 260];

export function detectVibrationSupport(): VibrationAvailability {
  if (typeof navigator === 'undefined') {
    return 'unsupported';
  }
  if (typeof navigator.vibrate !== 'function') {
    return 'unsupported';
  }
  return 'supported';
}

export function triggerTapVibration(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    return Boolean(navigator.vibrate(TAP_VIBRATION_MS));
  } catch {
    return false;
  }
}

export function triggerCompleteVibration(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    return Boolean(navigator.vibrate(COMPLETE_VIBRATION_PATTERN));
  } catch {
    return false;
  }
}
