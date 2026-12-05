import { defineConfig, devices } from '@playwright/test';

// E2E runs against the production build (npm run build && npm run preview).
// Set BASE_URL to test any other server instead.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173/';

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL, ...devices['Pixel 7'], hasTouch: false, isMobile: false, trace: 'retain-on-failure' },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm run preview', url: baseURL, reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
