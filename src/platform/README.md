# src/platform

Browser and phone APIs. Every call fails soft (the game works without them).

| File | Purpose |
|---|---|
| `storage.ts` | Settings and last names in localStorage |
| `feedback.ts` | Synthesised sounds; vibration via Capacitor Haptics or navigator.vibrate |
| `wakeLock.ts` | Keep the screen on during a game |
| `pwa.ts` | Service worker registration, install prompt, platform checks |
