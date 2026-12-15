import { test as base, expect, webkit, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { frozen } from './baseline';
import { resolve } from 'node:path';

// 只允许显式指定可丢弃的回环宿主。绝不改宿主安装目录。
const basePath = '/scripts/extensions/third-party/ST-LightBoat/';
export type Launch =
  'native' | 'baseline' | 'coexist' | 'url' | 'persisted' | 'corrupt' | 'normal' | 'balanced' | 'aggressive';
interface RecordEntry {
  name: string;
  status: number;
  sha256: string;
}
export const entry = '#st-lightboat-entry-card, #st-lightboat-drawer';
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
export const test = base.extend<{
  launch: (mode: Launch) => Promise<{ requests: string[]; files: RecordEntry[]; errors: string[] }>;
}>({
  // Windows WebKit 的临时无痕上下文会中止二进制字体 IDB 事务。
  // 每个测试独立空用户目录，保留真实 IDB 与全部上传断言，关闭后由 Playwright 移除。
  context: async ({ browserName, browser, viewport, reducedMotion, serviceWorkers }, use) => {
    const options = { viewport, reducedMotion, serviceWorkers };
    const context = browserName === 'webkit'
      ? await webkit.launchPersistentContext('', { ...options, headless: true })
      : await browser.newContext(options);
    try { await use(context); }
    finally { await context.close(); }
  },
  launch: async ({ page }, use) => {
    const raw = process.env['LIGHTBOAT_DISPOSABLE_ST'];
    if (!raw) throw Error('请指定 LIGHTBOAT_DISPOSABLE_ST 为可丢弃的本机 ST 1.19.1 地址');
    const url = new URL(raw);
    if (
      !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
      url.pathname !== '/' ||
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw Error('only an isolated loopback ST origin is supported');
    let installed = false;
    const files: RecordEntry[] = [],
      requests: string[] = [],
      errors: string[] = [];
    const builds = JSON.parse(readFileSync('node_modules/.cache/lightboat-build.json', 'utf8')) as Record<
      string,
      { sha256: string }
    >;
    const allowed = new Set(['manifest.json', ...Object.keys(builds).map((path) => 'dist/' + path)]);
    page.on('pageerror', (e) => errors.push(e.name));
    page.on('request', (r) => {
      const path = new URL(r.url()).pathname;
      if (path.startsWith(basePath)) requests.push(path.slice(basePath.length));
    });
    await use(async (mode) => {
      const old = mode === 'baseline';
      const pending: Promise<void>[] = [];
      if (!old) page.on('response', response => {
        const path = new URL(response.url()).pathname;
        if (!installed || !path.startsWith(basePath)) return;
        const name = path.slice(basePath.length);
        pending.push(response.body().then(body => {
          const sha256 = hash(body);
          if (response.status() !== 200 || hash(readFileSync(resolve(name))) !== sha256)
            errors.push('bad_response:' + name);
          files.push({name,status:response.status(),sha256});
        }).catch(() => { errors.push('unreadable:' + name); }));
      });
      if (old) {
        allowed.clear();
        const bundle = execFileSync(
          'git',
          ['ls-tree', '-r', '--name-only', frozen.commit, '--', 'dist', 'manifest.json'],
          { encoding: 'utf8' },
        );
        for (const name of bundle.trim().split(/\r?\n/)) allowed.add(name);
        if (allowed.size !== 11) throw Error('unexpected frozen tree');
      }
      await page.route('**/*', async (route) => {
        const request = route.request(),
          target = new URL(request.url());
        if (target.origin !== url.origin) return route.abort();
        if (target.pathname === '/api/extensions/discover') {
          const response = await route.fetch();
          const list = (await response.json()) as Array<{ name: string; type: string }>;
          const own = 'third-party/ST-LightBoat';
          installed = list.some((x) => x.name === own);
          const filtered = list.filter(
            (x) => x.name !== own && (mode === 'coexist' || !x.name.startsWith('third-party/')),
          );
          if (mode === 'coexist' && !filtered.some((x) => x.name.startsWith('third-party/')))
            throw Error('missing co-installed extension');
          if (mode !== 'native') filtered.push({ name: own, type: 'local' });
          return route.fulfill({ response, json: filtered });
        }
        if (target.pathname.startsWith(basePath)) {
          const name = target.pathname.slice(basePath.length);
          if (!allowed.has(name)) {
            errors.push('unexpected_asset');
            return route.abort();
          }
          const body = old
            ? execFileSync('git', ['cat-file', 'blob', frozen.commit + ':' + name])
            : readFileSync(resolve(name));
          const sha256 = hash(body);
          if (!old && name !== 'manifest.json' && sha256 !== builds[name.slice(5)]?.sha256)
            throw Error('stale artifact ' + name);
          if (installed && !old) return route.continue();
          files.push({ name, status: 200, sha256 });
          return route.fulfill({
            status: 200,
            contentType: name.endsWith('.js') ? 'text/javascript' : 'application/json',
            body,
          });
        }
        if (target.pathname === '/api/settings/get') {
          const response = await route.fetch();
          const payload = await response.json();
          const settings = JSON.parse(payload.settings);
          const bag = (settings.extension_settings ??= {});
          bag.st_lightboat = {
            schemaVersion: 1,
            persistedSafeMode: mode === 'persisted',
            fluidityEnabled: true,
            typographyEnabled: true,
            fontSizePx: 23,
          };
          if (mode === 'corrupt') bag.st_lightboat_next_v1 = { schemaVersion: 999 };
          else if (mode === 'balanced' || mode === 'aggressive')
            bag.st_lightboat_next_v1 = {
              schemaVersion: 2,
              perfPreset: mode,
              coverCards: true,
              autoHistory: mode === 'aggressive',
              streamGuard: true,
              cooperate: mode === 'aggressive',
              foldCode: mode === 'aggressive',
              reduceBlur: mode === 'aggressive',
              reduceShadows: mode === 'aggressive',
            };
          else delete bag.st_lightboat_next_v1;
          settings.power_user ??= {};
          settings.firstRun = false;
          settings.power_user.auto_load_chat = false;
          settings.power_user.auto_connect = false;
          settings.power_user.chat_truncation = 200;
          return route.fulfill({ response, json: { ...payload, settings: JSON.stringify(settings) } });
        }
        // 各臂之间不共享宿主写回的主题、最近会话和开关。
        if (target.pathname.startsWith('/api/horde/'))
          return route.fulfill({json:target.pathname.endsWith('status') ? {ok:false} : []});
        if (target.pathname === '/api/settings/save') return route.fulfill({ json: { ok: true } });
        return route.continue();
      });
      await page.goto(url.origin + (mode === 'url' ? '/?qz_safe=1' : '/'), { waitUntil: 'domcontentloaded' });
      if (mode !== 'native') await expect(page.locator(entry)).toHaveCount(1);
      await page.waitForLoadState('load');
      // 1.19.1 的 EventEmitter 在所有 APP_READY 监听器结束后登记粘性事件。
      await page.waitForFunction(() => {
        const ctx = Reflect.get(window, 'SillyTavern')?.getContext();
        return ctx?.characters?.length > 0 && ctx.eventSource.autoFireLastArgs?.has(ctx.eventTypes.APP_READY);
      });
      await Promise.all(pending);
      return { requests, files, errors };
    });
  },
});
export { expect };

export async function seed(page: Page, n = 40, heavy = false) {
  await page.waitForFunction(() => Reflect.get(window, 'SillyTavern')?.getContext().characters?.length > 0);
  await page.evaluate(
    async ({ n, heavy, stale }) => {
      const modulePath = '/script.js';
      const st = await import(modulePath);
      await st.clearChat({ clearData: true });
      st.setCharacterId('0');
      const current = () => Reflect.get(window, 'SillyTavern').getContext();
      const oldId = current().chatId;
      st.characters[0].chat = 'LightBoat-Round4-' + crypto.randomUUID();
      const context = current();
      if (!context.chatId || context.chatId === oldId || context.chatId !== st.characters[0].chat)
        throw Error('fixture failed to switch chat');
      context.chatMetadata.integrity = crypto.randomUUID();
      for (let i = 0; i < n; i++)
        st.chat.push({
          name: i % 2 ? 'TestU' : 'TestA',
          mes: 'text-' + i + '-public ' + 'ordinary '.repeat(14),
          is_user: !!(i % 2),
          is_system: false,
          extra: {},
          send_date: Date.now(),
        });
      const expected: unknown[] = [...st.chat];
      await st.printMessages();
      await context.eventSource.emit(context.eventTypes.CHAT_CHANGED, stale ? oldId : context.chatId);
      await context.eventSource.emit(context.eventTypes.CHAT_LOADED, {
        detail: { id: st.this_chid, character: st.characters[0] },
      });
      const actual = current();
      const rows = Array.from<Element>(st.chatElement[0].querySelectorAll(':scope > .mes'));
      if (actual.chatId !== context.chatId || actual.chat !== st.chat || actual.chat.length !== n ||
          rows.length !== n || rows.some((row,i) => row.getAttribute('mesid') !== String(i) ||
            actual.chat[i] !== expected[i] || !row.querySelector('.mes_text')?.textContent?.includes('text-' + i + '-public')))
        throw Error('fixture index or object identity mismatch');
      const blocks = st.chatElement[0].querySelectorAll('.mes_text') as NodeListOf<HTMLElement>;
      if (heavy)
        blocks.forEach((block, i) => {
          const group = i % 10;
          if (group < 6) return;
          if (group === 6) {
            const pre = document.createElement('pre'),
              code = document.createElement('code');
            code.textContent = 'sample line\n'.repeat(30);
            pre.append(code);
            block.append(pre);
          } else if (group === 7) {
            const img = document.createElement('img');
            img.width = 240;
            img.height = 200;
            img.src =
              'data:image/svg+xml,' +
              encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="200"><rect width="240" height="200" fill="#444"/></svg>',
              );
            block.append(img);
          } else {
            const div = document.createElement('div'),
              frame = document.createElement('iframe');
            if (group === 8) {
              div.className = 'TH-render';
              frame.id = 'TH-message--fixture-' + i;
            } else frame.setAttribute('sandbox', '');
            frame.srcdoc =
              '<input value="initial">' +
              (group === 8 ? '<script>setInterval(()=>document.title=String(Date.now()),100)</script>' : '');
            div.append(frame);
            block.append(div);
          }
        });
    },
    { n, heavy, stale: heavy && process.env['LIGHTBOAT_STALE_ID'] === '1' },
  );
  await expect(page.locator('body > #sheld > #chat > .mes')).toHaveCount(n);
}
