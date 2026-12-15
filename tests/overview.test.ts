import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture } from './helpers';
import { StHost } from '../src/adapters/stHost';
import { addressHint } from '../src/adapters/st/overviewProbe';
import { Overview } from '../src/engines/diagnostics/overview';
import { Inspector } from '../src/engines/cleaner/lsInspector';

const start = 'GENERATION_STARTED',
  end = 'GENERATION_ENDED';
const loaded = 'WORLDINFO_ENTRIES_LOADED',
  active = 'WORLD_INFO_ACTIVATED';
const secret = 'private-chat-🌕-never-emit';
const shell = (id: number, html = '') =>
  '<div class="mes" mesid="' +
  id +
  '"><div class="mes_block"><div class="mes_text">' +
  html +
  '</div></div></div>';
const card = '<div class="TH-render"><iframe srcdoc="" id="TH-message--demo"></iframe></div>';

function setup() {
  const f = fixture(),
    bus = new Map<string, (...args: unknown[]) => void>();
  f.doc.body.innerHTML = '<div id="sheld"><div id="chat"></div></div><textarea id="customCSS"></textarea>';
  const root = f.doc.querySelector('#chat')!;
  f.ctx.eventTypes = Object.fromEntries([start, end, active, loaded].map((k) => [k, k]));
  f.ctx.eventSource = {
    on: (key, callback) => bus.set(key, callback),
    removeListener: (key) => bus.delete(key),
  };
  f.ctx.powerUserSettings = { custom_css: '' };
  const regex = vi.fn((_type: number, _opt: { allowedOnly: boolean }): unknown => []);
  f.host.overviewRegex = () => ({
    SCRIPT_TYPES: { GLOBAL: 0, SCOPED: 1, PRESET: 2 },
    getScriptsByType: regex,
  });
  const host = new StHost(f.host, f.doc);
  const read = vi.fn(() => {
    throw Error(secret);
  });
  const inspector = new Inspector(
    { storage: read, origin: () => 'https://secret.invalid', estimate: read },
    vi.fn(),
  );
  const publish = vi.fn();
  const overview = new Overview(
    host,
    () => inspector.state,
    () => ({ detected: 3, enabled: 2, yielded: 1 }),
    publish,
    (cb) => {
      f.queue.add(cb);
      return () => f.queue.delete(cb);
    },
  );
  const drain = () => {
    for (let i = 0; i < 5000 && f.queue.size; i++) f.tick();
    expect(f.queue.size).toBe(0);
  };
  const refresh = async () => {
    const result = overview.refresh();
    drain();
    expect((await result).ok).toBe(true);
    return overview.state;
  };
  const emit = (key: string, ...args: unknown[]) => bus.get(key)?.(...args);
  return { ...f, overview, root, publish, regex, read, inspector, emit, bus, drain, refresh };
}

afterEach(() => vi.restoreAllMocks());
describe('v0.5 八项只读总览', () => {
  it('只数真实根的顶层有效索引，同楼多个小窗口只算一条，外域与假 TH 不授权卡片试用', async () => {
    const f = setup();
    const fake = f.doc.createElement('div');
    fake.id = 'bg_tabs';
    fake.innerHTML = '<div id="sheld"><div id="chat">' + shell(3, card) + '</div></div>';
    f.doc.body.prepend(fake);
    f.root.innerHTML =
      shell(0, '<iframe></iframe><iframe></iframe>') +
      shell(1, '<div class="TH-render"></div>') +
      shell(2, '<iframe id="TH-message--fake" srcdoc=""></iframe>');
    const out = await f.refresh();
    expect(out.mountedRows).toMatchObject({ value: 3, dataCount: 9, status: 'measured' });
    expect(out.cards).toMatchObject({ value: 2, iframeRows: 2, thRows: 0 });
    expect(out.recommendations).not.toContain('coverCards');
    expect(f.read).not.toHaveBeenCalled();
    expect(f.execute).not.toHaveBeenCalled();
    expect(f.save).not.toHaveBeenCalled();
    expect(out.plugins).toMatchObject({ value: 3, enabled: 2, yielded: 1 });
    expect(out.health).toBe('insufficient_data');
    expect(out.connection).toMatchObject({ category: 'other_or_unknown', compression: 'unknown' });
    f.overview.destroy();
  });
  it('重复索引和越界楼不产生虚假数量或试用，冲突解除后只允许运行有证据的项目', async () => {
    const f = setup();
    f.root.innerHTML = shell(1, card) + shell(1, card) + shell(90, card);
    expect((await f.refresh()).mountedRows).toMatchObject({ status: 'partial', value: 1 });
    expect(f.overview.eligible('coverCards')).toBe(false);
    f.root.innerHTML = shell(1, card) + shell(2, card);
    expect((await f.refresh()).cards).toMatchObject({ value: 2, thRows: 2 });
    expect(f.overview.eligible('coverCards')).toBe(true);
    for (const key of ['reduceText', 'fluidity', 'clear', 'hide', 'foldCode', 'streamGuard'])
      expect(f.overview.eligible(key)).toBe(false);
    f.root.replaceChildren();
    expect(f.overview.eligible('coverCards')).toBe(false);
    f.overview.destroy();
  });
  it('长代码要有实际高度证据，260px 不够，切聊后不能复用', async () => {
    const f = setup();
    f.root.innerHTML = shell(4, '<pre><code>hello</code></pre>');
    let height = 260;
    vi.spyOn(f.root.querySelector('pre')!, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, 0, 300, height),
    );
    expect((await f.refresh()).recommendations).not.toContain('foldCode');
    height++;
    expect((await f.refresh()).recommendations).toContain('foldCode');
    f.ctx.chatId = 'file B';
    expect(f.overview.eligible('foldCode')).toBe(false);
    f.overview.session();
    expect(f.overview.state.mountedRows.value).toBeNull();
    f.overview.destroy();
  });
  it('正则按分域授权统计，禁用、未授权、失效域与零条分开，不能执行 getter、宏或泄密', async () => {
    const f = setup(),
      getter = vi.fn(() => secret);
    const a = {
      markdownOnly: true,
      replaceString: '~~~' + secret,
      get findRegex() {
        return getter();
      },
    };
    f.regex.mockImplementation((type, opt) => {
      if (type === 0)
        return [a, { disabled: true, replaceString: '~~~' }, { promptOnly: true, replaceString: 'x' }];
      if (type === 1) return opt.allowedOnly ? [] : [a];
      throw Error(secret);
    });
    const out = await f.refresh();
    expect(out.regex).toMatchObject({
      status: 'partial',
      value: 2,
      markdownOnly: 1,
      fenced: 1,
      domains: { global: { configured: 3, enabled: 2 }, scoped: { configured: 1, enabled: 0 }, preset: null },
    });
    expect(out.recommendations).not.toContain('foldCode');
    expect(getter).not.toHaveBeenCalled();
    expect(JSON.stringify(out)).not.toContain(secret);
    f.host.overviewRegex = () => undefined;
    expect((await f.refresh()).regex).toMatchObject({ status: 'unknown', value: null });
    f.overview.destroy();
  });
  it('CSS 分片不切代理对，不修改未提交的 textarea，扫描途中修改需重新取样', async () => {
    const f = setup(),
      text = 'a'.repeat(4095) + '🌕' + secret + '汉字'.repeat(250000);
    f.ctx.powerUserSettings = { custom_css: text };
    const edit = f.doc.querySelector('textarea')!;
    edit.value = 'uncommitted';
    const promise = f.overview.refresh();
    expect(f.overview.refresh()).toBe(promise);
    f.tick();
    expect(f.queue.size).toBeGreaterThan(0);
    f.drain();
    expect((await promise).ok).toBe(true);
    expect(f.overview.state.css).toMatchObject({
      value: new TextEncoder().encode(text).length,
      editing: true,
    });
    expect(edit.value).toBe('uncommitted');
    expect(JSON.stringify(f.overview.state)).not.toContain(secret);
    const other = f.overview.refresh();
    f.tick();
    f.ctx.powerUserSettings.custom_css = 'new';
    f.drain();
    expect(await other).toMatchObject({ ok: false, error: { code: 'stale_expired' } });
    f.overview.destroy();
  });
  it('只复用成功扫描估算与原始时间，重扫失败不假报新结果，不把两口径相加', async () => {
    const f = setup();
    expect((await f.refresh()).storage).toMatchObject({ status: 'unknown', value: null, measuredAtMs: null });
    f.inspector.state = {
      ...f.inspector.state,
      scanStatus: 'ready',
      scannedAtMs: 1234,
      origin: secret,
      localStorageMetric: { status: 'ready', approxTextBytes: 144, keyCount: 3 },
      siteEstimateMetric: { status: 'ready', usageBytes: 46464, quotaBytes: 123456 },
    };
    expect((await f.refresh()).storage).toMatchObject({
      status: 'measured',
      value: 144,
      siteUsageBytes: 46464,
      siteQuotaBytes: 123456,
      measuredAtMs: 1234,
    });
    f.inspector.state = { ...f.inspector.state, scanStatus: 'error' };
    const result = await f.refresh();
    expect(result.storage).toMatchObject({ status: 'stale', value: 144, measuredAtMs: 1234 });
    expect(JSON.stringify(result)).not.toContain(secret);
    expect(f.read).not.toHaveBeenCalled();
    f.overview.destroy();
  });
  it('跨账户、取消和销毁都撤销未完成帧，晚到回调不得发布', async () => {
    const f = setup();
    const old = f.overview.refresh();
    f.account.currentUser = { handle: 'bob' };
    f.drain();
    expect(await old).toMatchObject({ ok: false, error: { code: 'stale_expired' } });
    const next = f.overview.refresh();
    f.overview.cancel();
    expect((await next).ok).toBe(false);
    const late = f.overview.refresh();
    const stale = [...f.queue];
    f.overview.destroy();
    expect(f.queue.size).toBe(0);
    expect(f.bus.size).toBe(0);
    expect((await late).ok).toBe(false);
    f.publish.mockClear();
    for (const tick of stale) tick();
    expect(f.publish).not.toHaveBeenCalled();
  });
  it('世界书仅匹配本轮，按 world + uid 去重，不取正文，没有激活信号不能报零', () => {
    const f = setup(),
      getter = vi.fn(() => secret);
    const entry = {
      world: secret,
      uid: 0,
      get content() {
        return getter();
      },
    };
    const data = {
      globalLore: [entry],
      characterLore: [entry],
      chatLore: [],
      personaLore: [{ world: 'b', uid: 0 }],
    };
    f.emit(start, 'normal', {}, false);
    f.emit(loaded, data);
    expect(f.overview.state.worldInfo).toMatchObject({
      value: 2,
      activated: { status: 'unknown', value: null },
    });
    f.emit(active, [entry, entry]);
    expect(f.overview.state.worldInfo.activated.value).toBe(1);
    f.emit(end);
    expect(getter).not.toHaveBeenCalled();
    expect(JSON.stringify(f.overview.state)).not.toContain(secret);
    f.emit(start, 'normal', {}, true);
    f.emit(loaded, data);
    expect(f.overview.state.worldInfo.value).toBeNull();
    f.emit(start, 'normal', {}, false);
    f.emit(start, 'swipe', {}, false);
    f.emit(loaded, data);
    f.emit(active, [entry]);
    expect(f.overview.state.worldInfo.value).toBeNull();
    expect(f.overview.state.worldInfo.activated.value).toBeNull();
    f.emit(end);
    f.overview.session();
    f.emit(active, [entry]);
    expect(f.overview.state.worldInfo.activated.value).toBeNull();
    f.overview.destroy();
  });
  it('已挂载的一楼替换原对象、同容器多个 iframe 或加载闸门收回时，都不再允许开始试用', async () => {
    const f = setup();
    f.root.innerHTML = shell(0, card.replace('</div>', '<iframe></iframe></div>'));
    expect((await f.refresh()).cards).toMatchObject({ thRows: 0, iframeRows: 1 });
    expect(f.overview.eligible('coverCards')).toBe(false);
    f.root.innerHTML = shell(0, card);
    await f.refresh();
    expect(f.overview.eligible('coverCards')).toBe(true);
    f.chat[0] = { ...f.chat[0] };
    expect(f.overview.eligible('coverCards')).toBe(false);
    await f.refresh();
    f.activity.loaded = false;
    expect(f.overview.eligible('coverCards')).toBe(false);
    f.overview.destroy();
  });
  it('采样后遗留的干扰和嵌套重入都不得把旧结果发给新的扫描', async () => {
    const f = setup();
    f.root.innerHTML = shell(0, card);
    const old = f.overview.refresh(),
      first = [...f.queue];
    f.overview.cancel();
    const latest = f.overview.refresh();
    for (const cb of first) cb();
    expect(f.overview.state.status).toBe('scanning');
    f.drain();
    expect((await old).ok).toBe(false);
    expect((await latest).ok).toBe(true);
    f.publish.mockImplementationOnce(() => f.overview.session());
    expect((await f.overview.refresh()).ok).toBe(false);
    expect(f.queue.size).toBe(0);
    expect(f.overview.state.mountedRows.value).toBeNull();
    f.overview.destroy();
  });
  it('扫描完成时即捕获两种估算，不要求用户先打开总览，读取快照不再扫描', () => {
    const f = setup();
    f.inspector.state = {
      ...f.inspector.state,
      scanStatus: 'ready',
      scannedAtMs: 5656,
      localStorageMetric: { status: 'ready', approxTextBytes: 792, keyCount: 5 },
      siteEstimateMetric: { status: 'ready', usageBytes: 2048, quotaBytes: 123456 },
    };
    const out = f.overview.state;
    expect(out.storage).toMatchObject({
      status: 'measured',
      value: 792,
      measuredAtMs: 5656,
      siteUsageBytes: 2048,
    });
    expect(f.overview.state).toBe(out);
    f.inspector.state = { ...f.inspector.state, scanStatus: 'error' };
    expect(f.overview.state.storage).toMatchObject({ status: 'stale', value: 792, measuredAtMs: 5656 });
    expect(f.read).not.toHaveBeenCalled();
    f.overview.destroy();
    expect(f.overview.state.storage.value).toBeNull();
  });
  it('时钟每次跳 0.25ms 后单帧主动让出，替换根时旧片结果作废', async () => {
    const f = setup();
    f.root.innerHTML = shell(0, '<i></i>'.repeat(90));
    let time = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => (time += 0.25));
    const pending = f.overview.refresh();
    f.tick();
    expect(time).toBeLessThanOrEqual(2);
    expect(f.overview.state.status).toBe('scanning');
    f.root.replaceWith(f.root.cloneNode(true));
    f.drain();
    expect(await pending).toMatchObject({ ok: false, error: { code: 'stale_expired' } });
    f.overview.destroy();
  });
  it('新旧轮交叠只可返回未知，真实生成期间的程序滚动不作为防抢滚证据', async () => {
    const f = setup();
    f.root.innerHTML = shell(1, 'test');
    f.emit(start, 'normal', {}, true);
    f.emit(start, 'normal', {}, false);
    f.emit(loaded, { globalLore: [], characterLore: [], chatLore: [], personaLore: [] });
    expect(f.overview.state.worldInfo.value).toBeNull();
    f.emit(end);
    f.emit(start, 'normal', {}, false);
    f.root.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
    f.root.dispatchEvent(new Event('scroll'));
    expect((await f.refresh()).recommendations).not.toContain('streamGuard');
    f.emit(end);
    f.overview.destroy();
  });
  it('含交互的超长代码与混合子框只展示规模，不成为授权候选', async () => {
    const f = setup();
    f.root.innerHTML =
      shell(2, '<pre><code><span role="button">run</span></code></pre>') +
      shell(3, card.replace('</div>', '<span><iframe></iframe></span></div>'));
    vi.spyOn(f.root.querySelector('pre')!, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, 0, 250, 500),
    );
    const out = await f.refresh();
    expect(out.mountedRows.longCodeRows).toBe(0);
    expect(out.cards).toMatchObject({ iframeRows: 1, thRows: 0 });
    expect(out.recommendations).toEqual([]);
    expect(out.prescriptions[0]).toEqual({
      page: 'overview',
      target: 'coexistence',
      action: 'details',
      reason: 'inspect_conflict',
    });
    f.overview.destroy();
  });
  it('计数预算耗尽时只报部分数据，跨块围栏不漏报，超限替换式不得扫描到底', async () => {
    const f = setup();
    f.regex.mockImplementation((type) =>
      type === 0
        ? [{ replaceString: 'x'.repeat(4095) + '~~~' }]
        : type === 1
          ? [{ replaceString: 'x'.repeat(1024 * 1024 + 1) }]
          : [],
    );
    const out = await f.refresh();
    expect(out.regex).toMatchObject({
      status: 'partial',
      fenced: 1,
      domains: { global: { fenced: 1 }, scoped: null },
    });
    f.emit(start, 'normal', {}, false);
    let time = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => (time += 0.35));
    f.emit(loaded, {
      globalLore: Array.from({ length: 4 }, (_, uid) => ({ uid, world: 'w' })),
      characterLore: [],
      chatLore: [],
      personaLore: [],
    });
    expect(f.overview.state.worldInfo).toMatchObject({
      status: 'partial',
      value: 2,
      reason: 'partial_evidence',
    });
    f.overview.destroy();
  });
  it('帧调度器故障只返回固定错误码，不泄露异常文本或卡住单飞', async () => {
    const f = setup();
    const overview = new Overview(
      new StHost(f.host, f.doc),
      () => f.inspector.state,
      () => ({ detected: 0, enabled: 0, yielded: 0 }),
      vi.fn(),
      () => {
        throw Error(secret);
      },
    );
    for (let i = 0; i < 2; i++) {
      const result = await overview.refresh();
      expect(result).toMatchObject({ ok: false, error: { code: 'unknown_error' } });
      expect(overview.state.status).toBe('error');
      expect(JSON.stringify([overview.state, result])).not.toContain(secret);
    }
    overview.destroy();
    f.overview.destroy();
  });
  it.each(['localhost', '127.0.0.1', '[::1]'])('只读地址提示 %s', (name) =>
    expect(addressHint(name)).toBe('local'),
  );
  it.each(['10.0.0.1', '172.31.0.8', '192.168.1.2', '[fd11::1]'])('私网提示 %s', (name) =>
    expect(addressHint(name)).toBe('private_hint'),
  );
  it.each(['localhost.example', '172.32.1.1', '123.123.123.123', 'bad.invalid', ''])(
    '不能据 %s 判断公网',
    (name) => expect(addressHint(name)).toBe('other_or_unknown'),
  );
});
