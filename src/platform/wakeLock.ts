// Keep the screen on during a game where the browser supports it
// (Chrome Android; iOS 18.4+ including Home Screen apps). Silently no-op elsewhere.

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
  if (on) {
    document.addEventListener('visibilitychange', onVisible);
    void request();
  } else {
    document.removeEventListener('visibilitychange', onVisible);
    void sentinel?.release().catch(() => undefined);
    sentinel = null;
  }
}
