import { defineConfig, devices } from '@playwright/test';

// Run against `npx -y serve -l 8715 localsr` (the published folder), in Chromium, WebKit and Firefox.
export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.mjs/,
  timeout: 90_000,
  workers: 3,
  reporter: [['list']],
  use: { baseURL: process.env.SHOWCASE_BASE || 'http://localhost:8715', viewport: { width: 1280, height: 800 } },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
  ],
});
