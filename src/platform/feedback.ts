// Sound and vibration. Sounds are synthesised (no audio files = smaller app).
// Vibration: Capacitor Haptics in the Android app, navigator.vibrate in browsers.
// iOS Safari has no Vibration API, so iPhone gets sound only.

import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function canVibrate(): boolean {
  return isNativeApp() || (typeof navigator !== 'undefined' && 'vibrate' in navigator);
}

export function vibrate(ms: number): void {
  try {
    if (isNativeApp()) {
      void Haptics.vibrate({ duration: ms }).catch(() => undefined);
      return;
    }
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
}

let ctx: AudioContext | null = null;

/** Must be called from a user tap first (autoplay rules on iOS and Chrome). */
export function unlockAudio(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function beep(freq: number, ms: number, volume = 0.08, type: OscillatorType = 'triangle'): void {
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + ms / 1000 + 0.02);
  } catch {
    /* ignore */
  }
}

export interface FeedbackPrefs {
  sound: boolean;
  vibration: boolean;
}

export const fx = {
  tick(p: FeedbackPrefs) {
    if (p.sound) beep(880, 35, 0.05);
    if (p.vibration) vibrate(12);
  },
  stop(p: FeedbackPrefs) {
    if (p.sound) {
      beep(523, 120);
      setTimeout(() => beep(784, 180), 110);
    }
    if (p.vibration) vibrate(60);
  },
  card(p: FeedbackPrefs) {
    if (p.sound) beep(660, 90);
    if (p.vibration) vibrate(25);
  },
  /** Dare timer finished. A soft two-note chime that plays even with sound off: the players started the timer. */
  chime(p: FeedbackPrefs) {
    beep(784, 260, 0.05, 'sine');
    setTimeout(() => beep(1047, 420, 0.04, 'sine'), 220);
    if (p.vibration) vibrate(120);
  },
  timeUp(p: FeedbackPrefs) {
    if (p.sound) beep(440, 300);
    if (p.vibration) vibrate(200);
  },
};
