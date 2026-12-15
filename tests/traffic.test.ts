import { afterEach, describe, expect, it, vi } from 'vitest';
import { business, deferred, fixture, state } from './helpers';
import type { LightBoatController } from '../src/types/contract';
const original = Object.getOwnPropertyDescriptor(window, 'fetch');
const clients: LightBoatController[] = [];
function setup() {
  const f = fixture();
  const c = f.create();
  clients.push(c);
  return { c, a: business(c), read: () => state(c).telemetry };
}
const settle = async () => {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
};
afterEach(() => {
  for (const c of clients.splice(0)) c.destroy();
  if (original) Object.defineProperty(window, 'fetch', original);
  else Reflect.deleteProperty(window, 'fetch');
  vi.restoreAllMocks();
});
describe('v4 顶层流量旁路', () => {
  it.each([true, false])('仅网络授权后核验原始标志，外包启用 %s，关闭立即丢弃证据', (enabled) => {
    const f = fixture(),
      next = vi.fn(),
      name = 'third-party/renamed';
    const wrapper = Object.assign(vi.fn(), {
      [Symbol.for('norocos.st-traffic-inspector.fetch-wrapper')]: { original: next },
    });
    Object.defineProperty(window, 'fetch', { configurable: true, value: wrapper, writable: true });
    f.ctx.extensionSettings = { st_traffic_inspector: { enabled } };
    const c = f.create({
      document,
      host: {
        ...f.host,
        extensions: {
          extensionNames: [name],
          findExtension: () => ({ name, enabled: true }),
          getExtensionManifest: () => ({
            display_name: '请求透视镜 (Traffic Inspector)',
            author: 'NorocosA',
            version: '1.1.11',
            js: 'index.js',
          }),
        },
      },
    });
    clients.push(c);
    const a = business(c);
    expect(state(c).coexistence.blocked.traffic).toBeUndefined();
    expect(a.setTrafficEnabled(true).ok).toBe(!enabled);
    expect(state(c).coexistence.blocked.traffic).toBe(enabled ? 'traffic' : undefined);
    a.setTrafficEnabled(false);
    expect(state(c).coexistence.blocked.traffic).toBeUndefined();
    expect(window.fetch).toBe(wrapper);
    expect(next).not.toHaveBeenCalled();
  });
  it('关闭期间未读写 fetch，清空和销毁也无触碰', () => {
    const actual = window.fetch,
      get = vi.fn(() => actual),
      set = vi.fn();
    Object.defineProperty(window, 'fetch', { get, set, configurable: true });
    const f = setup();
    expect(f.a.setTrafficEnabled).toBeTypeOf('function');
    f.a.setTrafficEnabled(false);
    f.a.clearTelemetry();
    f.c.destroy();
    expect(get).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
    expect(window.fetch).toBe(actual);
  });
  it('保留原 Promise、this、扩展 Symbol、RequestInit；不读请求头及正文流，不 clone，不记录 query/hash/凭据', async () => {
    const secret = Symbol(),
      response = new Response('raw secret', {
        headers: { 'Content-Type': 'text/event-stream', 'Content-Length': '10', 'Set-Cookie': 'PRIVATE' },
      });
    const clone = vi.spyOn(response, 'clone'),
      get = vi.spyOn(response.headers, 'get');
    const pending = Promise.resolve(response);
    const originalFetch = Object.assign(
      vi.fn(() => pending),
      { [secret]: { chain: true } },
    );
    window.fetch = originalFetch;
    const f = setup();
    expect(f.a.setTrafficEnabled(true).ok).toBe(true);
    const receiver = {},
      init = Object.defineProperty({ body: '汉', method: 'post', [secret]: 23 }, 'headers', {
        get() {
          throw Error('should not be read');
        },
      });
    const url = 'https://PRIVATE:PRIVATE@example.org/api/chats/get?access_token=PRIVATE#PRIVATE';
    expect(Reflect.get(window.fetch, secret)).toBe(originalFetch[secret]);
    expect(window.fetch.call(receiver, url, init)).toBe(pending);
    await settle();
    expect(originalFetch.mock.contexts[0]).toBe(receiver);
    expect(originalFetch.mock.calls).toHaveLength(1);
    const args: unknown[] = originalFetch.mock.calls[0]!;
    expect(args).toHaveLength(2);
    expect(args[0]).toBe(url);
    expect(args[1]).toBe(init);
    expect(clone).not.toHaveBeenCalled();
    expect(response.bodyUsed).toBe(false);
    expect(get.mock.calls.map((x) => x[0].toLowerCase()).sort()).toEqual(['content-length', 'content-type']);
    expect(f.read().traffic).toMatchObject([
      {
        method: 'POST',
        pathname: '/api/chats/get',
        status: 200,
        ok: true,
        isStream: true,
        reqBytesApprox: 3,
        resBytesApprox: 10,
      },
    ]);
    expect(JSON.stringify(f.read())).not.toContain('PRIVATE');
    f.a.setTrafficEnabled(false);
    expect(window.fetch).toBe(originalFetch);
    expect(f.read().traffic).toHaveLength(0);
  });
  it('幂等共享、独立取消、原位归还；清空后未完成请求永不追记', async () => {
    const gate = deferred<Response>();
    const base = vi.fn(() => gate.promise);
    window.fetch = base;
    const f = setup(),
      g = setup();
    f.a.setTrafficEnabled(true);
    const once = window.fetch;
    f.a.setTrafficEnabled(true);
    g.a.setTrafficEnabled(true);
    expect(window.fetch).toBe(once);
    const p = window.fetch('/api/test');
    f.a.clearTelemetry();
    gate.resolve(new Response('ok'));
    await p;
    await settle();
    expect(f.read().traffic).toHaveLength(0);
    expect(g.read().traffic).toHaveLength(1);
    f.c.destroy();
    expect(window.fetch).toBe(once);
    g.c.destroy();
    expect(window.fetch).toBe(base);
  });
  it('外包后绝不强拔，旧层失活再启用不套娃', async () => {
    const base = vi.fn(async () => new Response());
    window.fetch = base;
    const f = setup();
    f.a.setTrafficEnabled(true);
    const inner = window.fetch;
    const outer: typeof window.fetch = (...args) => inner(...args);
    window.fetch = outer;
    f.a.setTrafficEnabled(false);
    expect(window.fetch).toBe(outer);
    await window.fetch('/api/test');
    await settle();
    expect(f.read().traffic).toHaveLength(0);
    expect(f.a.setTrafficEnabled(true).ok).toBe(false);
    expect(window.fetch).toBe(outer);
    window.fetch = inner;
    expect(f.a.setTrafficEnabled(true).ok).toBe(true);
    await window.fetch('/api/test');
    await settle();
    expect(f.read().traffic).toHaveLength(1);
    f.c.destroy();
    expect(window.fetch).toBe(base);
  });
  it('连续请求仅 50 条，直通清零与还原，过期 action 不能重装', async () => {
    const base = async () => new Response(null, { status: 204 });
    window.fetch = base;
    const f = setup();
    f.a.setTrafficEnabled(true);
    for (let i = 0; i < 54; i++) await window.fetch('/api/test?private=' + i);
    await settle();
    expect(f.read().traffic).toHaveLength(50);
    expect(f.read().traffic[0]!.id).toBe(54);
    await f.a.setPersistedSafeMode(true);
    expect(f.c.getState()).not.toHaveProperty('telemetry');
    expect(f.a.setTrafficEnabled(true).ok).toBe(false);
    expect(window.fetch).toBe(base);
  });
  it('原始 reject 和同步异常不变，异常文字和不安全 URL 不外泄', async () => {
    const err = Error('PRIVATE');
    window.fetch = vi
      .fn()
      .mockRejectedValueOnce(err)
      .mockImplementationOnce(() => {
        throw err;
      })
      .mockResolvedValue(new Response());
    const f = setup();
    f.a.setTrafficEnabled(true);
    await expect(window.fetch('/fail?key=PRIVATE')).rejects.toBe(err);
    expect(() => window.fetch('data:text/plain,PRIVATE')).toThrow(err);
    await window.fetch('data:text/plain,PRIVATE');
    await window.fetch('/api/key/sk-PRIVATE');
    await settle();
    expect(JSON.stringify(f.read())).not.toContain('PRIVATE');
    expect(f.read().traffic.some((t) => t.status === null)).toBe(true);
  });
  it('不可写宿主 fetch 显式失败，零安装', () => {
    const base = window.fetch;
    Object.defineProperty(window, 'fetch', { value: base, configurable: true, writable: false });
    const f = setup();
    expect(f.a.setTrafficEnabled(true).ok).toBe(false);
    expect(window.fetch).toBe(base);
    expect(f.read().trafficEnabled).toBe(false);
  });
  it('旁路通知排在原请求后，清空直到结算不再读取旧响应头', async () => {
    const gate = deferred<Response>(),
      r = new Response(),
      spy = vi.spyOn(r.headers, 'get');
    window.fetch = vi.fn(() => gate.promise);
    const f = setup();
    f.a.setTrafficEnabled(true);
    const pending = window.fetch('/api/chats/get');
    f.a.clearTelemetry();
    gate.resolve(r);
    await pending;
    await settle();
    expect(spy).not.toHaveBeenCalled();
    expect(f.read().traffic).toHaveLength(0);
    const order: string[] = [];
    f.c.subscribe(() => {
      if (f.read().traffic.length) order.push('side');
    });
    await window.fetch('/api/chats/get').then(() => order.push('main'));
    await settle();
    expect(order[0]).toBe('main');
    expect(order).toContain('side');
  });
  it('真实 Request 不读取请求头或 body，异常路径与自定义方法只传安全标签', async () => {
    const h = vi.fn(() => {
      throw Error('private');
    });
    const r = new Request('https://example.org/api/user/PRIVATE?key=PRIVATE', {
      method: 'X-PRIVATE',
      body: 'PRIVATE',
    });
    Object.defineProperty(r, 'headers', { get: h });
    Object.defineProperty(r, 'body', { get: h });
    window.fetch = async () => new Response(null, { status: 201 });
    const f = setup();
    f.a.setTrafficEnabled(true);
    await window.fetch(r);
    await settle();
    expect(h).not.toHaveBeenCalled();
    expect(f.read().traffic[0]).toMatchObject({ reqBytesApprox: null, status: 201, method: 'OTHER' });
    expect(JSON.stringify(f.read())).not.toContain('PRIVATE');
  });
  it('旁路过载时主请求全部发出，未知响应长度保留 null', async () => {
    const gate = deferred<Response>(),
      req = vi.fn(() => gate.promise);
    window.fetch = req;
    const f = setup();
    f.a.setTrafficEnabled(true);
    const results = Array.from({ length: 45 }, () => window.fetch('/api/chats/get'));
    expect(req).toHaveBeenCalledTimes(45);
    gate.resolve(new Response());
    await Promise.all(results);
    await settle();
    expect(f.read().traffic).toHaveLength(32);
    expect(f.read().traffic.every((r) => r.resBytesApprox === null)).toBe(true);
  });
  it('同名 Symbol 被伪造为结构相同的第三方对象时拒绝接管，永不安装未认证 wrapper', () => {
    const base = window.fetch,
      slot = Symbol.for('st-lightboat.fetchPipeline.v1');
    const impostor = { base, wrapper: vi.fn(), clients: new Set(), serial: 0, inflight: 0 };
    Object.defineProperty(window, slot, { value: impostor, configurable: true });
    try {
      const f = setup();
      expect(f.a.setTrafficEnabled(true)).toMatchObject({ ok: false, error: { code: 'ownership_conflict' } });
      expect(window.fetch).toBe(base);
      expect(impostor.clients.size).toBe(0);
    } finally {
      Reflect.deleteProperty(window, slot);
      window.fetch = base;
    }
  });
  it('realm 标记不公开回调、原始传输或客户端集合', () => {
    window.fetch = async () => new Response();
    const f = setup();
    f.a.setTrafficEnabled(true);
    const tag = Object.getOwnPropertyDescriptor(window, Symbol.for('st-lightboat.fetchPipeline.v1'))?.value;
    expect(tag).toBeDefined();
    expect(Object.isFrozen(tag)).toBe(true);
    expect(Reflect.ownKeys(tag)).toEqual([]);
  });
  it('超过 120 秒的响应按旁路预算退让，主请求仍原样完成', async () => {
    const gate = deferred<Response>();
    window.fetch = () => gate.promise;
    const f = setup();
    f.a.setTrafficEnabled(true);
    let now = 10;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const p = window.fetch('/api/chats/get');
    now += 120001;
    const r = new Response();
    gate.resolve(r);
    expect(await p).toBe(r);
    await settle();
    expect(f.read().traffic).toEqual([]);
  });
  it('标记被外部删除后不二次叠包，最后一位持有者仍归还原引用', () => {
    const base = window.fetch,
      slot = Symbol.for('st-lightboat.fetchPipeline.v1');
    const f = setup(),
      g = setup();
    expect(f.a.setTrafficEnabled(true).ok).toBe(true);
    const first = window.fetch;
    Reflect.deleteProperty(window, slot);
    try {
      expect(g.a.setTrafficEnabled(true).ok).toBe(false);
      expect(window.fetch).toBe(first);
      f.c.destroy();
      expect(window.fetch).toBe(base);
      expect(g.a.setTrafficEnabled(true).ok).toBe(true);
    } finally {
      g.c.destroy();
      f.c.destroy();
    }
  });
  it('计时器故障只能损失统计，不能阻断主请求', async () => {
    const result = Promise.resolve(new Response()),
      base = vi.fn(() => result);
    window.fetch = base;
    const f = setup();
    expect(f.a.setTrafficEnabled(true).ok).toBe(true);
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => {
      throw Error('clock');
    });
    try {
      expect(window.fetch('/api/chats/get')).toBe(result);
      expect(base).toHaveBeenCalledTimes(1);
    } finally {
      clock.mockRestore();
    }
  });
});
