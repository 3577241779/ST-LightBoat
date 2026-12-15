import { defineConfig } from '@playwright/test';

const mobile = process.env['LIGHTBOAT_MOBILE'] === '1';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  retries: 0,
  timeout: 150_000,
  outputDir: '../../../node_modules/.cache/lightboat-e2e' + (mobile ? '-mobile' : ''),
  use: {
    viewport: mobile ? { width: 360, height: 640 } : { width: 1280, height: 800 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  },
  expect: { timeout: 15_000 },
  projects: [
    { name: 'Edge Chromium', use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'WebKit', use: { browserName: 'webkit' } },
  ],
});
