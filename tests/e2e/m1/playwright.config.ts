import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  outputDir: '../../../node_modules/.cache/lightboat-e2e',
  use: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', serviceWorkers: 'block' },
  expect: { timeout: 15_000 },
  projects: [
    { name: 'Edge Chromium', use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'WebKit', use: { browserName: 'webkit' } },
  ],
});
