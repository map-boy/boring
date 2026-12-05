// Keep the screen on during a game.
// - Android app: the local KeepAwake plugin (native/android/KeepAwakePlugin.java), because
//   Android WebView has no Screen Wake Lock API.
// - Browsers: the Screen Wake Lock API (Chrome Android; iOS 18.4+ including Home Screen apps).
// Silently does nothing elsewhere.

import { Capacitor, registerPlugin } from '@capacitor/core';

interface KeepAwakeNative {
  keepAwake(): Promise<void>;
  allowSleep(): Promise<void>;
}

let native: KeepAwakeNative | null = null;
function nativePlugin(): KeepAwakeNative | null {
  try {
    if (!Capacitor.isNativePlatform()) return null;
    native ??= registerPlugin<KeepAwakeNative>('KeepAwake');
    return native;
  } catch {
    return null;
  }
}

type Sentinel = { release(): Promise<void> };
let sentinel: Sentinel | null = null;
let wanted = false;

async function request(): Promise<void> {
  const wl = (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } }).wakeLock;
  if (!wl || document.visibilityState !== 'visible') return;
  try {
    sentinel = await wl.request('screen');
  } catch {
    sentinel = null;
  }
}

function onVisible() {
  // The lock is dropped when the tab is hidden; take it again on return.
  if (wanted && document.visibilityState === 'visible') void request();
}

export function keepAwake(on: boolean): void {
  wanted = on;
  const app = nativePlugin();
  if (app) {
    void (on ? app.keepAwake() : app.allowSleep()).catch(() => undefined);
    return;
  }
  if (on) {
    document.addEventListener('visibilitychange', onVisible);
    void request();
  } else {
    document.removeEventListener('visibilitychange', onVisible);
    void sentinel?.release().catch(() => undefined);
    sentinel = null;
  }
}
