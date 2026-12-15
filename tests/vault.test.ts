import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { Inspector, browserStorage } from '../src/engines/cleaner/lsInspector';
import {
  metadata,
  safeVault,
  verifyEntry,
  type Entry,
  type Vault,
  type Scope,
} from '../src/engines/cleaner/safeVault';
import { StorageCleaner } from '../src/engines/cleaner/storageCleaner';
import { deferred, fixture, business, state } from './helpers';
import type { ActionResult, CleanupRequest } from '../src/types/contract';

beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  for (const key of Object.keys(localStorage)) localStorage.removeItem(key);
});
function ok<T>(r: ActionResult<T>) {
  if (!r.ok) throw Error(r.error.code);
  return r.data;
}
function memory() {
  const map = new Map<string, Entry>();
  const db: Vault = {
    async list() {
      return Array.from(map.values(), metadata);
    },
    async read(id) {
      return { ...map.get(id)! };
    },
    async append(entries) {
      for (const e of entries) map.set(e.id, { ...e });
    },
    async purge(entries) {
      for (const e of entries) map.delete(e.id);
    },
  };
  return { db, map };
}
async function setup(real = false) {
  const doc = document.implementation.createHTMLDocument();
  const { db, map } = memory(),
    access = browserStorage(),
    scan = new Inspector(access, () => {});
  const user = { id: 'alice' };
  const factory = (scope: Scope) => (real ? safeVault(scope) : db);
  const engine = () =>
    new StorageCleaner(
      doc,
      access,
      scan,
      () => user.id,
      () => {},
      factory,
    );
  const cleaner = engine();
  localStorage.setItem('plugin-log', 'SECRET-1');
  localStorage.setItem('addon-draft', 'SECRET-2');
  await scan.scan();
  const preview = async (input: CleanupRequest) => ok(await cleaner.previewCleanup(input));
  const recycle = (keys = ['plugin-log']) =>
    preview({ kind: 'recycle', keys, scanGeneration: scan.state.scanGeneration });
  const first = async () => {
    const ticket = await recycle();
    expect(await cleaner.confirmCleanup(ticket.token)).toMatchObject({
      ok: true,
      data: { completed: 1, backedUp: 1 },
    });
    ok(await cleaner.inspectDomain('vault'));
    return cleaner.state.vault[0]!.id;
  };
  return { doc, db, map, scan, cleaner, engine, user, recycle, preview, first };
}
describe('v3 保险箱 · 完整读回后才允许清理', () => {
  it('真实控制器只公开受保护元数据，旧代或伪造票从不进保险箱', async () => {
    const f = fixture(),
      c = f.create(),
      a = business(c);
    localStorage.setItem('plugin-log', 'sensitive data');
    localStorage.setItem('st_lightboat_archive_v1', 'protected');
    ok(await a.rescanStorageCheckup());
    const s = state(c).cleaner;
    expect(JSON.stringify(s)).not.toContain('sensitive data');
    expect(s.filteredItems.find((x) => x.key === 'st_lightboat_archive_v1')?.protected).toBe(true);
    const p = ok(
      await a.previewCleanup({ kind: 'recycle', keys: ['plugin-log'], scanGeneration: s.scanGeneration }),
    );
    expect(state(c).cleaner.preview?.token).toBe(p.token);
    expect(JSON.stringify(state(c))).not.toContain('sensitive data');
    a.cancelCleanup(p.token);
    expect((await a.confirmCleanup(p.token)).ok).toBe(false);
    await a.rescanStorageCheckup();
    expect(
      (await a.previewCleanup({ kind: 'recycle', keys: ['plugin-log'], scanGeneration: s.scanGeneration }))
        .ok,
    ).toBe(false);
    expect(localStorage.getItem('plugin-log')).toBe('sensitive data');
    c.destroy();
  });
  it.each([
    'SillyTavernSettings',
    'settings',
    'extension_settings',
    'st_lightboat',
    'st_lightboat_archive_v1',
    'language',
    'alice_userInput',
    'alertWI_card',
    'token',
    '__proto__',
  ])('禁止夹带 %s，整批无写', async (key) => {
    localStorage.setItem(key, 'must not delete');
    const f = await setup();
    await expect(f.recycle(['plugin-log', key])).rejects.toThrow();
    expect(f.map.size).toBe(0);
    expect(localStorage.getItem(key)).toBe('must not delete');
  });
  it.each(['write', 'verify', 'quota', 'mismatch', 'second', 'account', 'destroy', 'rescan', 'changed'])(
    '读回/生命周期故障 %s，两个源键均完整',
    async (mode) => {
      const f = await setup(),
        p = await f.recycle(['plugin-log', 'addon-draft']);
      const normal = f.db.read;
      f.db.read = async (id) => {
        if (mode === 'verify') throw Error('failed');
        if (mode === 'rescan') await f.scan.scan();
        if (mode === 'destroy') f.cleaner.destroy();
        if (mode === 'account') f.user.id = 'bob';
        if (mode === 'changed') localStorage.setItem('addon-draft', 'EDITED!!');
        const e = await normal(id);
        if (mode === 'mismatch' || (mode === 'second' && e.key === 'addon-draft'))
          return { ...e, rawValue: 'TAMPERED' };
        return e;
      };
      if (mode === 'write' || mode === 'quota')
        f.db.append = async () => {
          throw new DOMException('', mode === 'quota' ? 'QuotaExceededError' : 'AbortError');
        };
      const r = await f.cleaner.confirmCleanup(p.token);
      expect(r.ok).toBe(false);
      if (mode === 'quota') expect(r).toMatchObject({ error: { code: 'quota_exceeded' } });
      expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
      expect(localStorage.getItem('addon-draft')).toBe(mode === 'changed' ? 'EDITED!!' : 'SECRET-2');
      expect((await f.cleaner.confirmCleanup(p.token)).ok).toBe(false);
    },
  );
  it('旧扫描值、重复键与旧票均拒绝，同长度变更也失效', async () => {
    const f = await setup();
    await expect(f.recycle(['plugin-log', 'plugin-log'])).rejects.toThrow();
    const p = await f.recycle();
    await f.recycle(['addon-draft']);
    expect((await f.cleaner.confirmCleanup(p.token)).ok).toBe(false);
    localStorage.setItem('plugin-log', 'SECRET-3');
    await expect(f.recycle()).rejects.toThrow();
    expect(f.map.size).toBe(0);
  });
  it('同源锁被占用不进入 IDB，按已消费拒绝复用原票', async () => {
    const f = await setup(),
      p = await f.recycle();
    const request = vi.fn(async (_id: string, _options: unknown, cb: (lock: null) => Promise<void>) =>
      cb(null),
    );
    vi.stubGlobal('navigator', { locks: { request } });
    expect(await f.cleaner.confirmCleanup(p.token)).toMatchObject({ error: { code: 'busy' } });
    expect(await f.cleaner.confirmCleanup(p.token)).toMatchObject({
      error: { code: 'confirmation_consumed' },
    });
    expect(request).toHaveBeenCalledExactlyOnceWith(
      'st_lightboat_safevault:v1',
      { mode: 'exclusive', ifAvailable: true },
      expect.anything(),
    );
    expect(f.map.size).toBe(0);
    expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
  });
  it('预览两分钟过期自动撤回，无写入', async () => {
    const f = await setup();
    vi.useFakeTimers();
    const p = await f.recycle();
    await vi.advanceTimersByTimeAsync(120000);
    expect(f.cleaner.state.preview).toBeNull();
    expect((await f.cleaner.confirmCleanup(p.token)).ok).toBe(false);
    expect(f.map.size).toBe(0);
  });
  it('后台冻结只推进系统时钟也不能消费已过期的清理票', async () => {
    const f = await setup();
    vi.useFakeTimers();
    const p = await f.recycle();
    vi.setSystemTime(Date.now() + 120001);
    expect(await f.cleaner.confirmCleanup(p.token)).toMatchObject({ error: { code: 'stale_expired' } });
    expect(f.map.size).toBe(0);
    expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
  });
  it('单飞跨控制器，旧控制器撤销后不继续源删除', async () => {
    const f = await setup(),
      p = await f.recycle(),
      gate = deferred<void>();
    f.db.append = () => gate.promise;
    const ongoing = f.cleaner.confirmCleanup(p.token);
    expect(
      await f.engine().previewCleanup({
        kind: 'recycle',
        keys: ['plugin-log'],
        scanGeneration: f.scan.state.scanGeneration,
      }),
    ).toMatchObject({ error: { code: 'busy' } });
    f.cleaner.destroy();
    gate.resolve();
    expect((await ongoing).ok).toBe(false);
    expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
  });
  it('还原冲突默认跳过，显式覆盖先回收被替换值；保留原备份', async () => {
    const f = await setup(),
      id = await f.first();
    expect(localStorage.getItem('plugin-log')).toBeNull();
    expect(JSON.stringify(f.cleaner.state)).not.toContain('SECRET');
    localStorage.setItem('plugin-log', 'NEW');
    const p = await f.preview({ kind: 'restore', id });
    expect(p.conflict).toBe(true);
    expect(ok(await f.cleaner.confirmCleanup(p.token))).toMatchObject({ skipped: true, completed: 0 });
    expect(localStorage.getItem('plugin-log')).toBe('NEW');
    const again = await f.preview({ kind: 'restore', id });
    const result = ok(await f.cleaner.confirmCleanup(again.token, 'overwrite'));
    expect(result).toMatchObject({ completed: 1, backedUp: 1 });
    expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
    expect([...f.map.values()].map((e) => [e.rawValue, e.source])).toEqual([
      ['SECRET-1', 'cleanup'],
      ['NEW', 'overwrite'],
    ]);
  });
  it.each(['arrived', 'edited', 'missing', 'backup_failed', 'verify_failed'])(
    '确认恢复间隙 %s 不盲覆写',
    async (mode) => {
      const f = await setup(),
        id = await f.first();
      if (mode !== 'arrived') localStorage.setItem('plugin-log', 'A');
      const p = await f.preview({ kind: 'restore', id });
      if (mode === 'edited' || mode === 'arrived') localStorage.setItem('plugin-log', 'B');
      if (mode === 'missing') f.map.delete(id);
      if (mode === 'backup_failed')
        f.db.append = async () => {
          throw Error();
        };
      if (mode === 'verify_failed') f.db.append = async () => {};
      expect((await f.cleaner.confirmCleanup(p.token, 'overwrite')).ok).toBe(false);
      expect(localStorage.getItem('plugin-log')).toBe(['edited', 'arrived'].includes(mode) ? 'B' : 'A');
    },
  );
  it('导出只随动作返回，校验后导入仅写保险箱，再凭新 ID 恢复原位', async () => {
    const f = await setup(),
      id = await f.first();
    const ticket = await f.preview({ kind: 'export', ids: 'all' });
    const out = ok(await f.cleaner.confirmCleanup(ticket.token)).export!;
    expect(out.mime).toBe('application/octet-stream');
    expect(out.fileName).toMatch(/\.json$/);
    expect(JSON.stringify(f.cleaner.state)).not.toContain('SECRET');
    const del = await f.preview({ kind: 'purge', ids: [id] });
    ok(await f.cleaner.confirmCleanup(del.token));
    expect(f.map.size).toBe(0);
    for (const json of [
      'not-json',
      out.json.replace('SECRET-1', 'MUTATION'),
      out.json.replace('plugin-log', 'language'),
    ]) {
      await expect(f.preview({ kind: 'import', json })).rejects.toThrow();
    }
    f.user.id = 'bob';
    await expect(f.preview({ kind: 'import', json: out.json })).rejects.toThrow();
    f.user.id = 'alice';
    const input = await f.preview({ kind: 'import', json: out.json });
    ok(await f.cleaner.confirmCleanup(input.token));
    expect(localStorage.getItem('plugin-log')).toBeNull();
    ok(await f.cleaner.inspectDomain('vault'));
    const fresh = f.cleaner.state.vault[0]!;
    expect(fresh.id).not.toBe(id);
    expect(fresh.source).toBe('import');
    const restore = await f.preview({ kind: 'restore', id: fresh.id });
    ok(await f.cleaner.confirmCleanup(restore.token));
    expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
    await expect(
      verifyEntry(f.map.get(fresh.id), { account: 'bob', origin: location.origin }),
    ).rejects.toThrow();
  });
});

// 夹具手动分离 request 成功、事务完成与新连接的读事务，覆盖真实保险箱实现而非仅测替身。
interface Req<T> {
  result: T;
  onsuccess?: () => void;
  onerror?: () => void;
  onblocked?: () => void;
  onupgradeneeded?: (e: { oldVersion: number }) => void;
}
describe('v3 IndexedDB 事务时序和四域扫描', () => {
  it.each(['ok', 'abort', 'blocked', 'corrupt'])(
    '写事务 %s，必须等 oncomplete 后再开独立只读事务',
    async (mode) => {
      let saved: Entry | undefined;
      const wrote = deferred<void>(),
        finish = deferred<void>();
      const close = vi.fn(),
        abort = vi.fn();
      const store = {
        keyPath: 'id',
        autoIncrement: false,
        add(e: Entry) {
          saved = { ...e };
          wrote.resolve();
        },
        get(id: string) {
          const r: Req<unknown> = {
            result:
              saved?.id === id
                ? mode === 'corrupt'
                  ? { ...saved, rawValue: 'tampered' }
                  : saved
                : undefined,
          };
          queueMicrotask(() => r.onsuccess?.());
          return r;
        },
      };
      const transaction = vi.fn((_name: string, txMode: string) => {
        const tx: {
          objectStore: () => typeof store;
          oncomplete?: () => void;
          onabort?: () => void;
          abort: typeof abort;
        } = { objectStore: () => store, abort };
        if (txMode === 'readwrite')
          void finish.promise.then(() => (mode === 'abort' ? tx.onabort?.() : tx.oncomplete?.()));
        else queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.()));
        return tx;
      });
      const open = vi.fn(() => {
        const db = { close, transaction, createObjectStore: vi.fn() };
        const req: Req<typeof db> = { result: db };
        queueMicrotask(() => {
          if (mode === 'blocked') {
            req.onblocked?.();
            req.onsuccess?.();
            return;
          }
          if (!saved) req.onupgradeneeded?.({ oldVersion: 0 });
          req.onsuccess?.();
        });
        return req;
      });
      vi.stubGlobal('indexedDB', { open });
      const f = await setup(true),
        p = await f.recycle();
      const pending = f.cleaner.confirmCleanup(p.token);
      if (mode !== 'blocked') {
        await wrote.promise;
        expect(transaction).toHaveBeenCalledTimes(1);
        expect(localStorage.getItem('plugin-log')).toBe('SECRET-1');
        finish.resolve();
      }
      expect((await pending).ok).toBe(mode === 'ok');
      expect(open).toHaveBeenCalledWith('st_lightboat_safevault', 1);
      expect(close).toHaveBeenCalledTimes(open.mock.calls.length);
      if (mode === 'ok' || mode === 'corrupt')
        expect(transaction.mock.calls).toEqual([
          ['entries', 'readwrite'],
          ['entries', 'readonly'],
        ]);
      expect(localStorage.getItem('plugin-log')).toBe(mode === 'ok' ? null : 'SECRET-1');
    },
  );
  it('IDB 枚举超时 3s 后晚结果不得打开任何数据库', async () => {
    const f = await setup();
    vi.useFakeTimers();
    const gate = deferred<{ name: string }[]>(),
      open = vi.fn();
    vi.stubGlobal('indexedDB', { databases: () => gate.promise, open });
    const task = f.cleaner.inspectDomain('databases');
    await vi.advanceTimersByTimeAsync(3000);
    expect((await task).ok).toBe(false);
    gate.resolve([{ name: 'late' }]);
    await Promise.resolve();
    expect(f.cleaner.state.phases.databases).toBe('timeout');
    expect(open).not.toHaveBeenCalled();
  });
  it('字体库和保险箱不打开，第三方库只能 readonly，嵌套 Blob、循环结构抽样估算', async () => {
    const f = await setup();
    const value: Record<string, unknown> = { blob: new Blob(['a'.repeat(1000)]) };
    value['self'] = value;
    const openCursor = () => {
      const cursor: Req<{ key: number; value: unknown; continue: () => void } | null> = {
        result: {
          key: 1,
          value,
          continue: () => {
            cursor.result = null;
          },
        },
      };
      queueMicrotask(() => cursor.onsuccess?.());
      return cursor;
    };
    const count = () => {
      const r: Req<number> = { result: 10 };
      queueMicrotask(() => r.onsuccess?.());
      return r;
    };
    const transaction = vi.fn(() => {
      const tx: {
        oncomplete?: () => void;
        objectStore: () => { count: typeof count; openCursor: typeof openCursor };
      } = { objectStore: () => ({ count, openCursor }) };
      queueMicrotask(() => queueMicrotask(() => tx.oncomplete?.()));
      return tx;
    });
    const close = vi.fn();
    const open = vi.fn(() => {
      const db = { close, objectStoreNames: ['assets'], transaction };
      const req: Req<typeof db> = { result: db };
      queueMicrotask(() => req.onsuccess?.());
      return req;
    });
    vi.stubGlobal('indexedDB', {
      databases: async () =>
        ['st_lightboat_fonts', 'st_lightboat_safevault', 'extra'].map((name) => ({ name })),
      open,
    });
    ok(await f.cleaner.inspectDomain('databases'));
    expect(open).toHaveBeenCalledExactlyOnceWith('extra');
    expect(transaction).toHaveBeenCalledExactlyOnceWith(['assets'], 'readonly');
    expect(close).toHaveBeenCalledTimes(1);
    expect(f.cleaner.state.databases.map((r) => r.method)).toEqual(['protected', 'protected', 'sample']);
    expect(f.cleaner.state.databases[2]?.approximateBytes).toBeGreaterThanOrEqual(10000);
    expect(f.cleaner.state.databases[2]?.sampleCount).toBe(1);
  });
  it('仅统计真实聊天根直属楼、页面媒体和当前轻舟遮罩', async () => {
    const f = await setup();
    f.doc.body.innerHTML =
      '<div id="bg_tabs"><div id="chat"><div class="mes"></div></div></div><div id="sheld"><div id="chat"><div class="mes"><img><div data-st-lightboat-cover></div><iframe></iframe><div class="mes"></div></div></div></div>';
    ok(await f.cleaner.inspectDomain('dom'));
    expect(f.cleaner.state.dom).toEqual({ chatRows: 1, frames: 1, images: 1, covered: 1 });
  });
  it.each(['success', 'changed', 'opaque', 'protected', 'gone'])(
    '单桶串行估算，二次核对后仅删指定桶 %s',
    async (mode) => {
      const f = await setup();
      let body = 'abc',
        exists = true;
      const match = vi.fn(async () => (mode === 'opaque' ? { type: 'opaque' } : new Response(body)));
      const drop = vi.fn(async () => true),
        open = vi.fn(async () => ({ keys: async () => [new Request('https://example.org/secrets')], match }));
      vi.stubGlobal('caches', {
        keys: async () => ['plugin-cache', 'st_lightboat'],
        has: async () => exists,
        open,
        delete: drop,
      });
      ok(await f.cleaner.inspectDomain('buckets'));
      expect(open).not.toHaveBeenCalled();
      ok(await f.cleaner.measureBucket('plugin-cache'));
      expect(f.cleaner.state.buckets[0]).toMatchObject({
        knownBytes: mode === 'opaque' ? 0 : 3,
        unknownCount: mode === 'opaque' ? 1 : 0,
      });
      expect(JSON.stringify(f.cleaner.state)).not.toContain('secrets');
      const action = f.cleaner.previewCleanup({
        kind: 'clear_bucket',
        name: mode === 'protected' ? 'st_lightboat' : 'plugin-cache',
      });
      if (mode === 'opaque' || mode === 'protected') expect((await action).ok).toBe(false);
      else {
        const p = ok(await action);
        if (mode === 'changed') body = 'def';
        if (mode === 'gone') exists = false;
        expect((await f.cleaner.confirmCleanup(p.token)).ok).toBe(mode === 'success');
      }
      if (mode === 'success') expect(drop).toHaveBeenCalledExactlyOnceWith('plugin-cache');
      else expect(drop).not.toHaveBeenCalled();
    },
  );
});
