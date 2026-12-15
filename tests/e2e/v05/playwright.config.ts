import { defineConfig } from '@playwright/test';

const mobile = process.env['LIGHTBOAT_MOBILE'] === '1';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  retries: 0,
  outputDir: '../../../node_modules/.cache/lightboat-e2e-v05' + (mobile ? '-mobile' : ''),
  use: {
    viewport: mobile ? { width: 360, height: 640 } : { width: 1280, height: 800 },
    hasTouch: mobile,
    isMobile: mobile,
    locale: 'en-US',
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'Edge', use: { browserName: 'chromium', channel: 'msedge' } },
    { name: 'WebKit', use: { browserName: 'webkit' } },
  ],
});
