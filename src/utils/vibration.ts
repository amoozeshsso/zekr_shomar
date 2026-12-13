import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { VibrationAvailability } from '../types/counter';

const TAP_VIBRATION_MS = 100;
const COMPLETE_VIBRATION_PATTERN = [140, 80, 140, 80, 260];

function browserVibrate(pattern: number | number[]): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

export function detectVibrationSupport(): VibrationAvailability {
  if (Capacitor.isNativePlatform()) return 'supported';
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') return 'supported';
  return 'unsupported';
}

export async function triggerTapVibration(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
      return;
    } catch {
      // Fall back to the browser vibration API if native haptics is unavailable.
    }
  }
  browserVibrate(TAP_VIBRATION_MS);
}

export async function triggerCompleteVibration(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.notification({ type: NotificationType.Success });
      return;
    } catch {
      // Fall back to the browser vibration API if native haptics is unavailable.
    }
  }
  browserVibrate(COMPLETE_VIBRATION_PATTERN);
}
