import { expect, test, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { waitForStReady } from '../m1/ready';

// Standalone: LIGHTBOAT_DISPOSABLE_ST must point to an isolated 1.19.1 only.
// Run with playwright test --config tests/e2e/v05/playwright.config.ts.
// A0 freezes the controller, not the current branch's UI. No ST files are written.
const sha = 'd4ea4531e9a0ffb963d641035e64ea16500a42d2';
const root = '/scripts/extensions/third-party/lab/dist/chunks/';
const controller = 'createController-DqgKiNRh.js';
const bootstrap = 'bootstrap1191-wxZjVaL0.js';
type Arm = 'native' | 'off' | 'only' | 'default';

async function setup(page: Page) {
  const address = new URL(process.env['LIGHTBOAT_DISPOSABLE_ST'] ?? '');
  if (
    !['127.0.0.1', 'localhost', '[::1]'].includes(address.hostname) ||
    address.href !== address.origin + '/' ||
    !['http:', 'https:'].includes(address.protocol)
  )
    throw Error('isolated loopback ST required');
  const artifacts = new Map<string, Buffer>();
  const files = execFileSync('git', ['ls-tree', '-r', '--name-only', sha, '--', 'dist/chunks'], {
    encoding: 'utf8',
  });
  for (const path of files.trim().split(/\r?\n/)) {
    const code = execFileSync('git', ['show', sha + ':' + path]);
    const dir = process.env['LIGHTBOAT_FROZEN_ROOT'];
    if (dir && !code.equals(readFileSync(join(dir, path)))) throw Error('frozen bytes mismatch');
    artifacts.set(path.slice('dist/chunks/'.length), code);
  }
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== address.origin) return route.abort();
    if (url.pathname.startsWith(root)) {
      const body = artifacts.get(url.pathname.slice(root.length));
      return body ? route.fulfill({ body, contentType: 'text/javascript' }) : route.abort();
    }
    if (url.pathname === '/api/extensions/discover') {
      const response = await route.fetch();
      const data: { name: string }[] = await response.json();
      return route.fulfill({ response, json: data.filter((x) => !x.name.startsWith('third-party/')) });
    }
    if (url.pathname === '/api/settings/get') {
      const response = await route.fetch();
      const payload = await response.json();
      const settings = JSON.parse(payload.settings);
      const bag = (settings.extension_settings ??= {});
      for (const key of Object.keys(bag)) if (key.startsWith('st_lightboat')) delete bag[key];
      bag.regex = [];
      settings.firstRun = false;
      settings.main_api = 'openai';
      Object.assign(settings.power_user, {
        chat_truncation: 200,
        custom_css: '',
        auto_load_chat: false,
        auto_connect: false,
      });
      return route.fulfill({ response, json: { ...payload, settings: JSON.stringify(settings) } });
    }
    if (url.pathname === '/api/settings/save') return route.fulfill({ json: { ok: true } });
    if (url.pathname.startsWith('/api/backends/') || url.pathname.startsWith('/api/chats/save'))
      return route.abort();
    return route.continue();
  });
  await page.goto(address.href, { waitUntil: 'load', timeout: 60_000 });
  await waitForStReady(page);
  await page.evaluate(async () => {
    const path = '/script.js',
      st = await import(path);
    await st.clearChat({ clearData: true });
    st.setCharacterId('0');
    st.characters[0].chat = 'A0-' + crypto.randomUUID();
    const ctx = Reflect.get(window, 'SillyTavern').getContext();
    for (let i = 0; i < 160; i++)
      st.chat.push({
        name: i % 2 ? 'User' : 'Lab',
        is_user: !!(i % 2),
        is_system: false,
        extra: {},
        send_date: Date.now(),
        mes: ('message-' + i + ' ' + ('普通正文测试 abc ' + i + ' ').repeat(8)).repeat(7),
      });
    await st.printMessages();
    await st.eventSource.emit(st.event_types.CHAT_CHANGED, ctx.chatId);
    await st.eventSource.emit(st.event_types.CHAT_LOADED, {
      detail: { id: st.this_chid, character: st.characters[0] },
    });
    await document.fonts.ready;
  });
  await page.waitForTimeout(6400);
}

async function measure(page: Page, arm: Arm) {
  return page.evaluate(
    async ({ arm, base, boot, entry }) => {
      const chat = document.querySelector<HTMLElement>('#chat')!;
      const cv = () => chat.querySelectorAll('.st-lightboat-cv-skip').length;
      const ctx = Reflect.get(window, 'SillyTavern').getContext();
      const bag = ctx.extensionSettings;
      delete bag.st_lightboat;
      if (arm === 'off' || arm === 'only')
        bag.st_lightboat = { schemaVersion: 1, fluidityEnabled: arm === 'only' };
      const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      chat.scrollTop = chat.scrollHeight;
      await frame();
      await frame();
      if (cv() || document.hidden || chat.querySelectorAll(':scope > .mes').length !== 160)
        throw Error('unsteady fixture');
      let dispose = () => {};
      if (arm !== 'native') {
        const api = (await import(base + entry)).c;
        const host = await (await import(base + boot)).createLiveHostBindings();
        const ctrl = api.createController({ host });
        if (ctrl.mode !== 'normal') throw Error('unsafe fixture');
        dispose = () => ctrl.destroy();
      }
      try {
        await wait(1500);
        const before = cv();
        if (Boolean(before) !== (arm === 'only')) throw Error('arm not active');
        const output = [];
        for (const distance of [65000, 4800]) {
          chat.scrollTop = 65000;
          await wait(500);
          const initialDrift = chat.scrollTop - 65000;
          chat.scrollTop = 65000;
          if (chat.scrollHeight - chat.clientHeight < 65000) throw Error('distance clipped');
          const marks: number[] = [];
          const lt: number[] = [];
          let observer: PerformanceObserver | undefined;
          if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
            observer = new PerformanceObserver((e) => lt.push(...e.getEntries().map((t) => t.duration)));
            observer.observe({ entryTypes: ['longtask'] });
          }
          for (let i = 0; i <= 120; i++) {
            await frame();
            marks.push(performance.now());
            chat.scrollTop = 65000 - (distance * i) / 120;
          }
          await frame();
          if (observer) lt.push(...observer.takeRecords().map((t) => t.duration));
          observer?.disconnect();
          const dt = marks
            .slice(1)
            .map((v, i) => v - marks[i]!)
            .sort((a, b) => a - b);
          const quantile = (p: number) => Math.round(dt[Math.ceil(p * dt.length) - 1]! * 10) / 10;
          output.push({
            distance,
            before,
            initialDrift,
            p50: quantile(0.5),
            p95: quantile(0.95),
            p99: quantile(0.99),
            over50: dt.filter((t) => t >= 50).length,
            longTaskMs: observer ? lt.reduce((a, v) => a + v, 0) : null,
            endpoint: chat.scrollTop,
            range: chat.scrollHeight - chat.clientHeight,
          });
        }
        return output;
      } finally {
        dispose();
        if (cv()) throw Error('cv leak');
      }
    },
    { arm, base: root, entry: controller, boot: bootstrap },
  );
}

test('A0 D1 160 rows, paired fixed distance, frozen controller', async ({ page, browserName }, info) => {
  test.setTimeout(360_000);
  await setup(page);
  const samples = [];
  const arms: Arm[] = ['native', 'off', 'only', 'default'];
  for (let i = 0; i < 5; i++) {
    const order = i % 2 ? [...arms].reverse() : arms;
    for (const arm of order) {
      const values = await measure(page, arm);
      const row = { browserName, round: i + 1, arm, values };
      samples.push(row);
      console.log('D1 ' + JSON.stringify(row));
    }
  }
  expect(samples).toHaveLength(20);
  await info.attach('A0', { body: JSON.stringify({ sha, samples }), contentType: 'application/json' });
});
