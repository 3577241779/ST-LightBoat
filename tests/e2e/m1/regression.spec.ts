import { test, expect, seed } from './fixtures';
import { calibrateIdle, sampleScroll } from './metrics';
import { pairs, frozen } from './baseline';

test('原四项：减绘和字体撤权、原生回复与静默隐藏、dryRun、存储时间', async ({ launch, page }, info) => {
  const session = await launch('normal');
  await seed(page, frozen.messages);
  await page.locator('#st-lightboat-wand-item').dispatchEvent('click');
  await page.locator('#lb-tab-typography').click();
  const font = await page.request.get(new URL('/webfonts/NotoSans/NotoSans-Bold.woff2', page.url()).href);
  expect(font.ok()).toBe(true);
  await page
    .locator('input[type=file].lb-sr-only')
    .setInputFiles({ name: 'Fixture.woff2', mimeType: 'font/woff2', buffer: await font.body() });
  await page.locator('#lb-body-font').selectOption({ index: 1 });
  const root = page.locator('body > #sheld > #chat');
  const text = root.locator('.st-lightboat-cv-skip'),
    styled = root.locator('.st-lightboat-body-font');
  await expect(styled).toHaveCount(frozen.styled);
  await expect(root.locator('p[style*="st-lightboat-font-"]')).toHaveCount(frozen.styled);
  await expect.poll(() => text.count()).toBeGreaterThan(0);
  const reduced = await text.count();
  const revoked = await root.evaluate(async (el) => {
    el.querySelectorAll('.mes_text').forEach((block) => {
      const button = document.createElement('button');
      button.className = 'lightboat-test-attachment';
      block.append(button);
    });
    await Promise.resolve();
    return el.querySelectorAll('.st-lightboat-cv-skip,.st-lightboat-body-font').length;
  });
  expect(revoked).toBe(frozen.afterInteractive);
  await root.locator('.lightboat-test-attachment').evaluateAll((nodes) => nodes.forEach((el) => el.remove()));
  await expect(styled).toHaveCount(frozen.styled);
  await page.locator('#lb-tab-context').click();
  await page.evaluate(async () => {
    const path = '/script.js',
      st = await import(path);
    await st.saveReply({ type: 'normal', getMessage: 'AUTHENTIC_AI_TEXT' });
  });
  const search = page.locator('#lb-nav-search'),
    row = page.locator('#lb-panel-context .lb-row').first();
  await search.fill('AUTHENTIC_AI_TEXT');
  await expect(row).toContainText('AUTHENTIC_AI_TEXT');
  await expect(row).not.toContainText('未挂载');
  await search.fill('text-34-public');
  await expect(row).toContainText('text-34-public');
  const hidden = await page.evaluate(async () => {
    const c = Reflect.get(window, 'SillyTavern').getContext();
    await c.executeSlashCommandsWithOptions('/hide 34-34', {
      handleParserErrors: false,
      handleExecutionErrors: false,
    });
    return c.chat[34].is_system;
  });
  expect(hidden).toBe(true);
  await expect(page.locator('#lb-panel-context .lb-empty')).toContainText('当前筛选下没有匹配楼层');
  await expect(page.locator('#lb-panel-context')).not.toContainText('text-34-public');
  await search.fill('text-35-public');
  await expect(row).toContainText('text-35-public');
  await page.evaluate(async () => {
    const path = '/script.js';
    await (await import(path)).Generate('normal', {}, true);
  });
  await expect(row).toContainText('text-35-public');
  const openStorage = async () => {
    await page.locator('#lb-tab-cleaner').click();
    const cleaner = page.locator('#lb-panel-cleaner');
    await expect(cleaner).toContainText('存储体检');
    await expect(cleaner).toContainText(/快照时间：\d\d:\d\d:\d\d/);
    return (await cleaner.innerText()).match(/快照时间：\d\d:\d\d:\d\d/)?.[0];
  };
  const first = await openStorage();
  await page.locator('#lb-tab-context').click();
  expect(await openStorage()).toBe(first);
  expect(session.errors).toEqual([]);
  await info.attach('baseline.json', {
    body: JSON.stringify({ frozen, reduced, revoked, ...session }),
    contentType: 'application/json',
  });
});

// 每个 test 拥有独立的 browser context。样本只比较同引擎、同档和同一对条件。
// 路由会影响 HTTP 缓存，因此不能拿这里的结果做网络冷热跑分。
const paired = process.env['LIGHTBOAT_PAIRS'] === '1';
const control = process.env['LIGHTBOAT_CONTROL'] === 'native' ? 'native' : 'baseline';
const mode = process.env['LIGHTBOAT_PROFILE'] === 'balanced' ? 'balanced' : 'aggressive';
const runs = paired
  ? pairs().flatMap((order, i) =>
      order.map((side) => ({ id: 'pair-' + (i + 1), arm: side === 'candidate' ? mode : control }) as const),
    )
  : ([
      { id: 'sample', arm: 'native' },
      { id: 'sample', arm: 'baseline' },
      { id: 'sample', arm: 'balanced' },
      { id: 'sample', arm: 'aggressive' },
    ] as const);
for (const { id, arm } of runs) {
  test('混排滚动 ' + id + ' ' + arm, async ({ launch, page }, info) => {
    const idle = await calibrateIdle(page);
    const session = await launch(arm);
    await seed(page, 200, true);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const handles = await page.locator('body > #sheld > #chat iframe').elementHandles();
    expect(handles.length).toBe(40);
    const initial = await Promise.all(handles.map((el) => el.contentFrame()));
    const navigations: string[] = [];
    const identity = await page.evaluateHandle(() =>
      [...document.querySelectorAll<HTMLIFrameElement>('body > #sheld > #chat iframe')].map(
        (el) => [el, el.contentWindow, el.contentDocument] as const
      )
    );
    await sampleScroll(page, idle.refreshMs, 1500);
    page.on('framenavigated', (frame) => {
      if (frame.parentFrame()) navigations.push('navigation');
    });
    const sample = await sampleScroll(page, idle.refreshMs);
    const equal = await sampleScroll(page, idle.refreshMs, 4000, 16000);
    expect(Math.abs(equal.distance - 32000)).toBeLessThanOrEqual(2);
    expect(equal.rows).toBe(200);
    expect(equal.iframeElements).toBe(40);
    expect(sample.rows).toBe(200);
    expect(sample.iframeElements).toBe(handles.length);
    expect(navigations).toHaveLength(0);
    await Promise.all(handles.map(async (handle, i) => {
      expect(initial[i]).not.toBeNull();
      expect(await handle.contentFrame()).toBe(initial[i]);
    }));
    const extra = await identity.evaluate(async (snapshot) => {
      const root = document.querySelector<HTMLElement>('body > #sheld > #chat')!;
      const frames = [...root.querySelectorAll('iframe')];
      const identity = frames.filter((f,i) => {
        const old = snapshot[i];
        return old && old[0] === f && f.isConnected && old[1] && old[1] === f.contentWindow && old[2] === f.contentDocument;
      }).length;
      const height = root.scrollHeight;
      const wand = document.querySelector<HTMLElement>('#st-lightboat-wand-item');
      let openMs: number | null = null;
      if (wand) {
        const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
        const start = performance.now();
        wand.click();
        const shadow = () => document.querySelector('#st-lightboat-modal-host')?.shadowRoot;
        while (!shadow()?.querySelector('#lb-tab-context') && performance.now()-start < 5000) await frame();
        await frame();
        if (shadow()?.querySelector('#lb-tab-context')) openMs = performance.now()-start;
      }
      return { identity, height, openMs };
    });
    await identity.dispose();
    expect(extra.identity).toBe(40);
    if (arm !== 'native') expect(extra.openMs).not.toBeNull();
    const mods: { id: string | null; phase: string | null }[] = [];
    if (arm === 'balanced' || arm === 'aggressive') {
      // 首屏为总览。仅在目标页按真实注册状态断言，不能靠偏好、请求或翻译文案推断激活。
      const tab = page.locator('#lb-tab-fluidity');
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      const panel = page.locator('#lb-panel-fluidity');
      await expect(panel).toBeVisible();
      const required: [string, string][] = [['stream', 'streamingBridge'], ['cards', 'cardBridge']];
      if (arm === 'aggressive') required.push(['history', 'historyBridge'], ['effects', 'effectsBridge']);
      for (const [id, bridge] of required) {
        const module = panel.locator(`[data-lb-module="${id}"]`);
        await expect(module, '增强未激活 ' + id).toHaveAttribute('data-lb-phase', 'active');
        expect(session.requests.some(p => p.startsWith('dist/chunks/' + bridge + '-')), '缺少 ' + bridge).toBe(true);
      }
      // 复核同一时刻的联合快照，避免几个模块先后短暂激活的假绿。
      mods.push(...await panel.locator('[data-lb-module]').evaluateAll((els) =>
        els.map(el => ({ id: el.getAttribute('data-lb-module'), phase: el.getAttribute('data-lb-phase') })),
      ));
      for (const [id] of required) expect(mods).toContainEqual({ id, phase: 'active' });
      if (arm === 'aggressive') expect(session.requests.some(p => p.includes('/longChatEngine-'))).toBe(true);
      expect(sample.covers).toBeGreaterThan(0);
      expect(equal.covers).toBeGreaterThan(0);
    }
    if (arm === 'native') expect(session.requests).toHaveLength(0);
    expect(session.errors).toEqual([]);
    await info.attach('scroll.json', {
      body: JSON.stringify({ id, arm, sample, equal, idle, extra: { ...extra, mods }, navigations, ...session }),
      contentType: 'application/json',
    });
  });
}
if (process.env['LIGHTBOAT_COEXIST'] === '1') {
  test('共存夹具：实际已安装第三方扩展与加载图', async ({ launch, page }, info) => {
    const idle = await calibrateIdle(page);
    const session = await launch('coexist');
    await seed(page, 200, true);
    const sample = await sampleScroll(page,idle.refreshMs);
    expect(sample.rows).toBe(200);
    expect(session.errors).toEqual([]);
    await info.attach('coexist.json', {
      body: JSON.stringify({ sample, ...session }),
      contentType: 'application/json',
    });
  });
}
