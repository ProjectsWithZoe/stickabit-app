import { defineConfig } from '@playwright/test';

// PW_CHROMIUM lets a machine with its own Chromium skip the Playwright download.
const executablePath = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 390, height: 844 },
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: { command: 'node scripts/serve-out.mjs', port: 4173, reuseExistingServer: false },
});
