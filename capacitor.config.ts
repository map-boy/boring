import type { CapacitorConfig } from '@capacitor/cli';

// appId is permanent once published on Google Play. Decide before the first upload.
// See docs/HOSTING_GUIDE.md section "Android app id".
const config: CapacitorConfig = {
  appId: 'rw.boring.app',
  appName: 'boring',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
