import type {
  ActionResult,
  BucketEstimate,
  DatabaseEstimate,
  CheckupDomain,
  CleanupActions,
  CleanupPreview,
  CleanupReceipt,
  CleanupRequest,
  CleanupState,
  CleanupToken,
  LightBoatErrorCode,
  PortableBackup,
} from '../../types/contract';
import { LIGHTBOAT_META } from '../../types/contract';
import { done, fail, record } from '../../kernel/results';
import { chatRoot } from '../../adapters/st/roots';
import { protectedKey, type Inspector, type StorageAccess } from './lsInspector';
import {
  digest,
  sha256,
  makeEntry,
  pack,
  safeVault,
  sameEntry,
  unpack,
  vaultName,
  verifyEntry,
  type Entry,
  type Scope,
  type Vault,
} from './safeVault';

const databasesProtected = (name: string) => name === vaultName || name === LIGHTBOAT_META.fontDbName;
const timedOut = Symbol();
const expired = Symbol();
const unavailable = Symbol();
const contended = Symbol();
const maxItems = 1000;
const owners = new WeakSet<Document>();
// IndexedDB 回读凭据绑定本次私有 Entry 对象，不接受裸键或可序列化的授权。
const verifiedBackups = new WeakSet<Entry>();
const verifiedRestores = new WeakSet<Entry>();
type Alive = () => boolean;
function requireLive(current: Alive) {
  if (!current()) throw expired;
}
function deadline<T>(ms: number, body: (signal: AbortSignal) => Promise<T>) {
  const controller = new AbortController();
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(timedOut);
      controller.abort();
    }, ms);
    body(controller.signal)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer));
  });
}

// 只作取样，循环引用去重，嵌套二进制按字节计，未知形状不伪报 0。
function bytes(value: unknown, seen = new WeakSet<object>(), depth = 0): number {
  if (depth > 16) throw Error();
  if (typeof value === 'string') return value.length * 2;
  if (typeof value === 'number' || value instanceof Date) return 8;
  if (value == null || typeof value === 'boolean') return 1;
  if (typeof value !== 'object') throw Error();
  if (seen.has(value)) return 0;
  seen.add(value);
  if (value instanceof Blob) return value.size;
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return value.byteLength;
  let size = 0;
  const add = (v: unknown) => {
    size += bytes(v, seen, depth + 1);
  };
  if ((value instanceof Map || value instanceof Set) && value.size > 10000) throw Error();
  if (value instanceof Map) {
    for (const [k, v] of value) {
      add(k);
      add(v);
    }
  } else if (value instanceof Set) {
    for (const v of value) add(v);
  } else if (
    Array.isArray(value) ||
    Object.getPrototypeOf(value) === Object.getPrototypeOf({}) ||
    Object.getPrototypeOf(value) === null
  ) {
    let count = 0;
    for (const k in value)
      if (Object.hasOwn(value, k)) {
        if (++count > 10000) throw Error();
        add(k);
        add(Reflect.get(value, k));
      }
  } else throw Error();
  return size;
}

async function sampleDatabase(name: string, signal: AbortSignal): Promise<DatabaseEstimate> {
  const unknown: DatabaseEstimate = {
    name,
    protected: false,
    method: 'unavailable',
    sampleCount: 0,
    approximateBytes: null,
  };
  if (databasesProtected(name)) return { ...unknown, protected: true, method: 'protected' };
  if (signal.aborted) throw timedOut;
  return new Promise((resolve) => {
    const req = indexedDB.open(name);
    let db: IDBDatabase | undefined,
      tx: IDBTransaction | undefined,
      ended = false;
    function finish(r: DatabaseEstimate = unknown) {
      if (ended) return;
      ended = true;
      signal.removeEventListener('abort', abort);
      db?.close();
      resolve(r);
    }
    function abort() {
      try {
        tx?.abort();
      } catch {
        /* 已完成 */
      }
      finish();
    }
    signal.addEventListener('abort', abort, { once: true });
    req.onblocked = req.onerror = abort;
    // 枚举后被删的库不能重建，任何 upgrade 都回滚。
    req.onupgradeneeded = () => req.transaction?.abort();
    req.onsuccess = () => {
      db = req.result;
      if (ended) {
        db.close();
        return;
      }
      db.onversionchange = abort;
      try {
        const names = Array.from(db.objectStoreNames);
        if (!names.length || names.length > 64) return finish();
        tx = db.transaction(names, 'readonly');
        const sums = names.map(() => ({ n: 0, size: 0, total: 0 }));
        tx.onabort = tx.onerror = () => finish();
        tx.oncomplete = () =>
          finish({
            name,
            protected: false,
            method: 'sample',
            sampleCount: sums.reduce((n, x) => n + x.n, 0),
            approximateBytes: sums.reduce((n, x) => n + Math.round((x.size * x.total) / Math.max(x.n, 1)), 0),
          });
        for (const [i, storeName] of names.entries()) {
          const store = tx.objectStore(storeName),
            stats = sums[i]!,
            count = store.count(),
            cursor = store.openCursor();
          count.onsuccess = () => {
            stats.total = count.result;
          };
          cursor.onsuccess = () => {
            const c = cursor.result;
            if (!c || ended) return;
            try {
              stats.size += bytes(c.key) + bytes(c.value);
              if (++stats.n < 8) c.continue();
            } catch {
              abort();
            }
          };
        }
      } catch {
        abort();
      }
    };
  });
}
async function databaseList(signal: AbortSignal) {
  const result: DatabaseEstimate[] = [];
  for (const { name } of await indexedDB.databases()) {
    if (signal.aborted) throw timedOut;
    if (name !== undefined) result.push(await sampleDatabase(name, signal));
  }
  return result;
}
function bucket(name: string): BucketEstimate {
  return { name, phase: 'idle', entries: null, knownBytes: null, unknownCount: 0 };
}
// 串行读取响应流；不保存 URL、响应体或 Header 到公开状态。不可读/过大桶不能签发删除票。
async function measure(name: string, signal: AbortSignal) {
  if (signal.aborted || !(await caches.has(name)) || signal.aborted) throw expired;
  const cache = await caches.open(name);
  const requests = await cache.keys();
  const block = new Uint8Array(256 * 1024);
  const marks: string[] = [];
  let knownBytes = 0,
    unknownCount = 0;
  for (const req of requests) {
    if (signal.aborted) throw timedOut;
    const response = await cache.match(req);
    if (!response || response.type === 'opaque' || response.type === 'opaqueredirect') {
      unknownCount++;
      continue;
    }
    let size = 0,
      used = 0;
    const sums: string[] = [];
    const reader = response.body?.getReader();
    if (reader) {
      const stop = () => {
        void reader.cancel().catch(() => undefined);
      };
      signal.addEventListener('abort', stop, { once: true });
      try {
        for (;;) {
          const part = await reader.read();
          if (part.done) break;
          size += part.value.length;
          if (signal.aborted || size > 64 * 1024 * 1024) {
            stop();
            throw Error();
          }
          // 固定切片，不依赖浏览器将同一响应拆成哪些流块。
          for (let offset = 0; offset < part.value.length;) {
            const count = Math.min(part.value.length - offset, block.length - used);
            block.set(part.value.subarray(offset, offset + count), used);
            offset += count;
            used += count;
            if (used === block.length) {
              sums.push(await sha256(block));
              used = 0;
              if (signal.aborted) throw timedOut;
            }
          }
        }
      } catch {
        unknownCount++;
        continue;
      } finally {
        signal.removeEventListener('abort', stop);
        reader.releaseLock();
      }
    }
    if (used) sums.push(await sha256(block.subarray(0, used)));
    knownBytes += size;
    marks.push(
      await digest(
        JSON.stringify([
          req.url,
          req.method,
          [...req.headers],
          response.status,
          [...response.headers],
          size,
          sums,
        ]),
      ),
    );
  }
  if (signal.aborted || !(await caches.has(name))) throw expired;
  return {
    summary: { name, phase: 'ready' as const, entries: requests.length, knownBytes, unknownCount },
    mark: await digest(JSON.stringify(marks)),
  };
}

interface Operation {
  preview: CleanupPreview;
  expires: number;
  scope: Scope;
  entries: Entry[];
  prior: string | null;
  mark: string;
  scan: number;
}
function classifyFailure(e: unknown): LightBoatErrorCode {
  if (e === expired) return 'stale_expired';
  if (e === unavailable) return 'unsupported';
  if (e === contended || e === timedOut) return 'busy';
  if (record(e) && e['name'] === 'QuotaExceededError') return 'quota_exceeded';
  return 'tx_aborted';
}
const ok = <T>(data: T) => ({ ok: true as const, data });
export class StorageCleaner implements CleanupActions {
  state: CleanupState = {
    phases: { databases: 'idle', buckets: 'idle', vault: 'idle', dom: 'idle' },
    databases: [],
    buckets: [],
    vault: [],
    dom: null,
    busy: false,
    preview: null,
    lastReceipt: null,
  };
  private active = true;
  private pending: Operation | null = null;
  private ticket = 0;
  private working = false;
  private expiry: ReturnType<typeof setTimeout> | undefined;
  private forget() {
    clearTimeout(this.expiry);
    this.expiry = undefined;
    this.pending = null;
  }
  private measuring = false;
  private scans = { databases: 0, buckets: 0, vault: 0, dom: 0 };
  constructor(
    private doc: Document,
    private access: StorageAccess,
    private inspector: Inspector,
    private account: () => string | null,
    private publish: () => void,
    private vault: (scope: Scope) => Vault = safeVault,
  ) {}
  private scope() {
    const account = this.account(),
      origin = this.access.origin();
    if (!this.active || !account || !origin || origin === 'null' || origin !== location.origin) throw expired;
    return { account, origin };
  }
  private matches(s: Scope) {
    return (
      this.active &&
      s.account === this.account() &&
      s.origin === this.access.origin() &&
      s.origin === location.origin
    );
  }
  private patch(next: Partial<CleanupState>) {
    if (!this.active) return;
    this.state = { ...this.state, ...next };
    this.publish();
  }
  async inspectDomain(domain: CheckupDomain): Promise<ActionResult> {
    if (!this.active || typeof domain !== 'string' || !Object.hasOwn(this.scans, domain))
      return fail('cleaner', 'invalid_input');
    if (this.working || this.measuring || owners.has(this.doc)) return fail('cleaner', 'busy');
    const id = ++this.scans[domain];
    const current = () => this.active && this.scans[domain] === id;
    this.patch({ phases: { ...this.state.phases, [domain]: 'scanning' } });
    try {
      let result: Partial<CleanupState>;
      if (domain === 'dom') {
        const root = chatRoot(this.doc);
        result = {
          dom: {
            chatRows: root?.querySelectorAll(':scope > .mes').length ?? null,
            images: this.doc.images.length,
            frames: this.doc.querySelectorAll('iframe').length,
            covered: root?.querySelectorAll('[data-st-lightboat-cover]').length ?? null,
          },
        };
      } else if (domain === 'databases') {
        result = { databases: await deadline(3000, databaseList) };
      } else if (domain === 'buckets') {
        result = { buckets: (await deadline(3000, () => caches.keys())).map(bucket) };
      } else {
        const scope = this.scope();
        result = { vault: await this.vault(scope).list() };
        if (!this.matches(scope)) throw expired;
      }
      requireLive(current);
      this.patch({ ...result, phases: { ...this.state.phases, [domain]: 'ready' } });
      return done;
    } catch (e) {
      if (current())
        this.patch({ phases: { ...this.state.phases, [domain]: e === timedOut ? 'timeout' : 'error' } });
      return fail('cleaner', classifyFailure(e));
    }
  }
  async measureBucket(name: string): Promise<ActionResult> {
    if (
      !this.active ||
      this.state.phases.buckets !== 'ready' ||
      !this.state.buckets.some((b) => b.name === name)
    )
      return fail('cleaner', 'invalid_input');
    if (this.working || this.measuring) return fail('cleaner', 'busy');
    this.measuring = true;
    const update = (row: BucketEstimate) =>
      this.patch({ buckets: this.state.buckets.map((b) => (b.name === name ? row : b)) });
    update({ ...bucket(name), phase: 'scanning' });
    try {
      if (!globalThis.crypto?.subtle) throw unavailable;
      const { summary } = await deadline(15000, (signal) => measure(name, signal));
      if (!this.active) throw expired;
      update(summary);
      return done;
    } catch (e) {
      update({ ...bucket(name), phase: e === timedOut ? 'timeout' : 'error' });
      return fail('cleaner', classifyFailure(e));
    } finally {
      this.measuring = false;
    }
  }
  private async load(db: Vault, scope: Scope, ids: readonly string[]) {
    const entries: Entry[] = [];
    if (!ids.length || ids.length > maxItems || new Set(ids).size !== ids.length) throw Error();
    let bytes = 0;
    for (const id of ids) {
      if (typeof id !== 'string' || !this.state.vault.some((row) => row.id === id)) throw expired;
      const entry = await verifyEntry(await db.read(id), scope);
      if (entry.id !== id) throw expired;
      bytes += entry.approxTextBytes;
      if (bytes > 32 * 1024 * 1024) throw Error();
      entries.push(entry);
    }
    return entries;
  }
  async previewCleanup(input: CleanupRequest): Promise<ActionResult<CleanupPreview>> {
    if (!this.active) return fail('cleaner', 'stale_expired');
    if (this.working || this.measuring || owners.has(this.doc)) return fail('cleaner', 'busy');
    this.forget();
    const ticket = ++this.ticket;
    this.working = true;
    this.patch({ busy: true, preview: null, lastReceipt: null });
    try {
      const scope = this.scope();
      input = { ...input };
      const kind = input.kind;
      if (!globalThis.crypto?.subtle || !crypto.randomUUID) throw unavailable;
      const db = this.vault(scope);
      let prior: string | null = null,
        mark = '',
        names: string[] = [],
        entries: Entry[] = [],
        count = 0;
      const scan = this.inspector.state.scanGeneration;
      if (input.kind === 'recycle') {
        const keys = [...input.keys];
        if (
          !Array.isArray(input.keys) ||
          !keys.length ||
          keys.length > maxItems ||
          new Set(keys).size !== keys.length ||
          scan !== input.scanGeneration ||
          this.inspector.state.origin !== scope.origin ||
          this.access.storage() !== localStorage
        )
          throw expired;
        for (const key of keys) {
          if (typeof key !== 'string' || protectedKey(key)) throw Error();
          const value = localStorage.getItem(key);
          if (value === null || !this.inspector.scanned(key, value, scan)) throw expired;
          entries.push(await makeEntry(scope, key, value, 'cleanup'));
        }
      } else if (input.kind === 'clear_bucket') {
        const name = input.name;
        if (
          this.state.phases.buckets !== 'ready' ||
          !this.state.buckets.some((b) => b.name === name) ||
          !name ||
          /lightboat|sillytavern/i.test(name)
        )
          throw Error();
        const checked = await deadline(15000, (signal) => measure(name, signal));
        if (checked.summary.unknownCount) throw Error();
        count = checked.summary.entries;
        mark = checked.mark;
        names = [name];
      } else if (input.kind === 'import') {
        entries = await unpack(input.json, scope);
      } else if (input.kind === 'export' || input.kind === 'purge' || input.kind === 'restore') {
        const ids =
          input.kind === 'restore'
            ? [input.id]
            : input.kind === 'export' && input.ids === 'all'
              ? this.state.vault.map((x) => x.id)
              : input.ids;
        if (this.state.phases.vault !== 'ready' || !Array.isArray(ids)) throw expired;
        entries = await this.load(db, scope, [...ids]);
        if (kind === 'restore') prior = localStorage.getItem(entries[0]!.key);
      } else throw Error();
      if (!this.matches(scope) || ticket !== this.ticket) throw expired;
      const preview: CleanupPreview = Object.freeze({
        kind,
        token: Symbol() as CleanupToken,
        names: Object.freeze(names.length ? names : entries.map((e) => e.key)),
        origin: scope.origin,
        entries: kind === 'clear_bucket' ? count : entries.length,
        conflict: prior !== null,
      });
      this.pending = { preview, entries, scope, mark, prior, scan, expires: Date.now() + 120000 };
      this.expiry = setTimeout(() => this.cancelCleanup(preview.token), 120000);
      this.patch({ preview });
      return ok(preview);
    } catch (e) {
      return fail(
        'cleaner',
        e === expired || e === unavailable || e === timedOut ? classifyFailure(e) : 'invalid_input',
      );
    } finally {
      this.working = false;
      this.patch({ busy: false });
    }
  }
  cancelCleanup(token: CleanupToken) {
    if (this.pending?.preview.token === token) {
      this.forget();
      ++this.ticket;
      this.patch({ preview: null });
    }
  }
  async confirmCleanup(
    token: CleanupToken,
    conflict?: 'skip' | 'overwrite',
  ): ReturnType<CleanupActions['confirmCleanup']> {
    const op = this.pending;
    if (!op || token !== op.preview.token) return fail('cleaner', 'confirmation_consumed');
    if (Date.now() >= op.expires) {
      this.cancelCleanup(token);
      return fail('cleaner', 'stale_expired');
    }
    if (this.working || this.measuring || owners.has(this.doc)) return fail('cleaner', 'busy');
    this.forget();
    this.working = true;
    owners.add(this.doc);
    const { scope, entries, preview, prior } = op;
    const kind = preview.kind;
    const current = () =>
      Date.now() < op.expires &&
      this.matches(scope) &&
      (kind !== 'recycle' ||
        (this.inspector.state.scanGeneration === op.scan && this.inspector.state.scanStatus === 'ready'));
    let completed = 0,
      backedUp = 0,
      skipped = false,
      output: PortableBackup | undefined;
    let failed: LightBoatErrorCode | null = null;
    this.patch({ busy: true, preview: null, lastReceipt: null });
    const execute = async () => {
      requireLive(current);
      const db = this.vault(scope);
      if (preview.conflict && conflict !== 'overwrite') {
        skipped = true;
      } else if (kind === 'recycle' || kind === 'import') {
        await verifyBackup(db, entries, scope, current);
        backedUp = entries.length;
        if (kind === 'import') completed = entries.length;
        else {
          for (const e of entries) {
            requireLive(current);
            if (localStorage.getItem(e.key) !== e.rawValue) throw expired;
          }
          for (const entry of entries) {
            removeVerified(entry, current);
            completed++;
          }
        }
      } else if (kind === 'restore') {
        const entry = entries[0]!;
        if (!sameEntry(entry, await verifyEntry(await db.read(entry.id), scope))) throw expired;
        requireLive(current);
        if (this.access.storage() !== localStorage) throw expired;
        if (localStorage.getItem(entry.key) !== prior) throw expired;
        if (prior !== null) {
          const displaced = await makeEntry(scope, entry.key, prior, 'overwrite');
          requireLive(current);
          await verifyBackup(db, [displaced], scope, current);
          backedUp++;
        }
        verifiedRestores.add(entry);
        restoreVerified(entry, prior, current);
        completed = 1;
      } else if (kind === 'purge') {
        await db.purge(entries, current);
        completed = entries.length;
      } else if (kind === 'export') {
        output = await pack(entries, scope);
        requireLive(current);
        completed = entries.length;
      } else if (kind === 'clear_bucket') {
        await deleteMeasuredBucket(preview.names[0]!, op.mark, current);
        completed = 1;
      }
    };
    try {
      if (navigator.locks) {
        await navigator.locks.request(
          'st_lightboat_safevault:v1',
          { mode: 'exclusive', ifAvailable: true },
          async (lock) => {
            if (!lock) throw contended;
            await execute();
          },
        );
      } else await execute();
      if (!this.matches(scope)) throw expired;
    } catch (e) {
      failed = classifyFailure(e);
    } finally {
      this.working = false;
      owners.delete(this.doc);
    }
    const receipt: CleanupReceipt = {
      kind,
      completed,
      requested: kind === 'clear_bucket' ? 1 : entries.length,
      backedUp,
      failed,
      skipped,
    };
    const invalidateBucket = kind === 'clear_bucket' && !failed;
    const invalidateVault =
      kind === 'purge' ||
      kind === 'import' ||
      kind === 'recycle' ||
      (kind === 'restore' && prior !== null && !skipped);
    if (invalidateBucket) ++this.scans.buckets;
    if (invalidateVault) ++this.scans.vault;
    this.patch({
      lastReceipt: receipt,
      busy: false,
      ...(invalidateBucket ? { buckets: this.state.buckets.filter((b) => b.name !== preview.names[0]) } : {}),
      ...(invalidateVault ? { vault: [], phases: { ...this.state.phases, vault: 'idle' } } : {}),
    });
    if (!this.active) return fail('cleaner', 'stale_expired');
    if (failed) return fail('cleaner', failed);
    return ok(output ? { ...receipt, export: output } : receipt);
  }
  destroy() {
    this.active = false;
    this.forget();
    this.ticket++;
  }
}

async function verifyBackup(db: Vault, entries: readonly Entry[], scope: Scope, current: Alive) {
  requireLive(current);
  await db.append(entries, current);
  for (const entry of entries) {
    requireLive(current);
    const stored = await verifyEntry(await db.read(entry.id), scope);
    if (!sameEntry(stored, entry)) throw Error();
  }
  requireLive(current);
  for (const e of entries) verifiedBackups.add(e);
}
function removeVerified(entry: Entry, current: Alive) {
  const key = entry.key;
  if (
    !current() ||
    !verifiedBackups.delete(entry) ||
    protectedKey(key) ||
    localStorage.getItem(key) !== entry.rawValue
  )
    throw expired;
  localStorage.removeItem(key);
  if (localStorage.getItem(key) !== null) throw Error();
}
function restoreVerified(entry: Entry, prior: string | null, current: Alive) {
  const key = entry.key;
  if (
    !current() ||
    !verifiedRestores.delete(entry) ||
    protectedKey(key) ||
    localStorage.getItem(key) !== prior
  )
    throw expired;
  localStorage.setItem(key, entry.rawValue);
  if (localStorage.getItem(key) !== entry.rawValue) throw Error();
}
async function deleteMeasuredBucket(name: string, mark: string, current: Alive) {
  const checked = await deadline(15000, (signal) => measure(name, signal));
  if (!current() || checked.mark !== mark || checked.summary.unknownCount) throw expired;
  if (!(await caches.delete(name))) throw Error();
}
