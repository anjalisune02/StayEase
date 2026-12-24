import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests exercise the production-like Vite application while mocking
 * every /api request in the browser. They never start the Express server or
 * connect to either PostgreSQL database.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  // Use the locally installed Chrome channel. Playwright's bundled Chromium is
  // normally preferred, but its 316 MiB archive is currently throughput-blocked
  // in this environment; Chrome is Chromium-based and keeps these tests runnable.
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: {
    command: 'npm run dev --workspace=frontend -- --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
