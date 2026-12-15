import type { VaultMeta } from '../../types/contract';
import { record } from '../../kernel/results';
import { category, protectedKey } from './lsInspector';

export const vaultName = 'st_lightboat_safevault';
const storeName = 'entries';
const limit = 16 * 1024 * 1024;
export interface Scope {
  readonly origin: string;
  readonly account: string;
}
export interface Entry extends Omit<VaultMeta, 'rawValue' | 'digest'>, Scope {
  readonly rawValue: string;
  readonly digest: string;
}
export interface Vault {
  list(): Promise<VaultMeta[]>;
  read(id: string): Promise<Entry>;
  append(entries: readonly Entry[], current: () => boolean): Promise<void>;
  purge(entries: readonly Entry[], current: () => boolean): Promise<void>;
}
export function metadata(e: Entry): VaultMeta {
  const { id, key, category, origin, deletedAtMs, approxTextBytes, source } = e;
  return { id, key, category, origin, deletedAtMs, approxTextBytes, source };
}
function canonical(e: Omit<Entry, 'digest'>) {
  return JSON.stringify([
    e.id,
    e.key,
    e.rawValue,
    e.category,
    e.origin,
    e.account,
    e.deletedAtMs,
    e.source,
    e.approxTextBytes,
  ]);
}
export function digest(text: string) {
  return sha256(new TextEncoder().encode(text));
}
export async function sha256(value: Uint8Array<ArrayBuffer>) {
  const buf = await crypto.subtle.digest('SHA-256', value);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
export async function makeEntry(
  scope: Scope,
  key: string,
  rawValue: string,
  source: Entry['source'],
  time = Date.now(),
): Promise<Entry> {
  if (protectedKey(key) || typeof rawValue !== 'string') throw Error();
  const entry = {
    account: scope.account,
    origin: scope.origin,
    id: crypto.randomUUID(),
    key,
    rawValue,
    category: category(key),
    source,
    deletedAtMs: time,
    approxTextBytes: (key.length + rawValue.length) * 2,
  };
  return { ...entry, digest: await digest(canonical(entry)) };
}
export function sameEntry(a: Entry, b: Entry) {
  return a.digest === b.digest && canonical(a) === canonical(b);
}
function valid(e: unknown, scope: Scope): e is Entry {
  if (!record(e) || Object.keys(e).length !== 10) return false;
  const { account, origin, id, key, rawValue, source, deletedAtMs, approxTextBytes, digest: sum } = e;
  return (
    account === scope.account &&
    origin === scope.origin &&
    typeof id === 'string' &&
    /^[0-9a-f-]{36}$/i.test(id) &&
    typeof key === 'string' &&
    !protectedKey(key) &&
    typeof rawValue === 'string' &&
    e['category'] === category(key) &&
    typeof deletedAtMs === 'number' &&
    Number.isSafeInteger(deletedAtMs) &&
    deletedAtMs > 0 &&
    approxTextBytes === (key.length + rawValue.length) * 2 &&
    typeof sum === 'string' &&
    /^[a-f0-9]{64}$/.test(sum) &&
    (source === 'cleanup' || source === 'overwrite' || source === 'import')
  );
}
export async function verifyEntry(e: unknown, scope: Scope): Promise<Entry> {
  if (!valid(e, scope) || e.digest !== (await digest(canonical(e)))) throw Error();
  return e;
}
export async function pack(entries: readonly Entry[], scope: Scope) {
  if (!entries.length || entries.length > 1000) throw Error();
  const data = {
    format: 'st-lightboat-safevault',
    version: 1,
    origin: scope.origin,
    account: scope.account,
    entries,
  };
  const body = JSON.stringify(data);
  if (body.length > limit) throw Error();
  const json = JSON.stringify({ ...data, checksum: await digest(body) });
  if (json.length > limit) throw Error();
  return {
    json,
    fileName: 'lightboat-vault-' + Date.now() + '.json',
    mime: 'application/octet-stream' as const,
  };
}
export async function unpack(json: string, scope: Scope) {
  if (typeof json !== 'string' || json.length > limit) throw Error();
  const data: unknown = JSON.parse(json);
  if (!record(data) || Object.keys(data).length !== 6) throw Error();
  const { format, version, origin, account, entries, checksum } = data;
  if (
    format !== 'st-lightboat-safevault' ||
    version !== 1 ||
    origin !== scope.origin ||
    account !== scope.account ||
    !Array.isArray(entries) ||
    !entries.length ||
    entries.length > 1000 ||
    (await digest(JSON.stringify({ format, version, origin, account, entries }))) !== checksum
  )
    throw Error();
  const ids = new Set<string>(),
    out: Entry[] = [];
  for (const item of entries) {
    const e = await verifyEntry(item, scope);
    if (ids.has(e.id)) throw Error();
    ids.add(e.id);
    out.push(await makeEntry(scope, e.key, e.rawValue, 'import', e.deletedAtMs));
  }
  return out;
}

// 每次事务独立开关连接。readwrite 必须等 oncomplete，再另开只读事务做往返核对。
function run<T>(mode: IDBTransactionMode, body: (store: IDBObjectStore, set: (v: T) => void) => void) {
  return new Promise<T>((resolve, reject) => {
    const req = indexedDB.open('st_lightboat_safevault', 1);
    let tx: IDBTransaction | undefined,
      db: IDBDatabase | undefined,
      finished = false,
      value: T;
    const timer = setTimeout(() => stop(false), 3000);
    function stop(ok: boolean, problem?: DOMException | null) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (!ok)
        try {
          tx?.abort();
        } catch {
          /* 已结束 */
        }
      db?.close();
      if (ok) resolve(value);
      else reject(problem ?? Error());
    }
    req.onblocked = () => stop(false);
    req.onerror = () => stop(false, req.error);
    req.onupgradeneeded = (event) => {
      if (finished || event.oldVersion !== 0) {
        req.transaction?.abort();
        return;
      }
      req.result.createObjectStore(storeName, { keyPath: 'id' });
    };
    req.onsuccess = () => {
      db = req.result;
      if (finished) {
        db.close();
        return;
      }
      db.onversionchange = () => {
        db?.close();
        stop(false);
      };
      try {
        tx = db.transaction(storeName, mode);
        tx.onabort = () => stop(false, tx?.error);
        tx.onerror = (event) => stop(false, (event.target as IDBRequest<unknown> | null)?.error);
        tx.oncomplete = () => stop(true);
        const store = tx.objectStore(storeName);
        if (store.keyPath !== 'id' || store.autoIncrement) throw Error();
        body(store, (v) => {
          value = v;
        });
      } catch {
        stop(false);
      }
    };
  });
}
export function safeVault(scope: Scope): Vault {
  return {
    list() {
      return run<VaultMeta[]>('readonly', (store, set) => {
        const rows: VaultMeta[] = [];
        const cursor = store.openCursor();
        cursor.onsuccess = () => {
          const c = cursor.result;
          if (!c) {
            set(rows.sort((a, b) => b.deletedAtMs - a.deletedAtMs));
            return;
          }
          if (valid(c.value, scope)) rows.push(metadata(c.value));
          c.continue();
        };
      });
    },
    async read(id) {
      const raw = await run<unknown>('readonly', (store, set) => {
        const req = store.get(id);
        req.onsuccess = () => set(req.result);
      });
      const e = await verifyEntry(raw, scope);
      if (e.id !== id) throw Error();
      return e;
    },
    append(entries, current) {
      return run<void>('readwrite', (store) => {
        if (!current()) throw Error();
        for (const e of entries) {
          if (!valid(e, scope)) throw Error();
          store.add(e);
        }
      });
    },
    purge(entries, current) {
      return run<void>('readwrite', (store) => {
        if (!current()) throw Error();
        for (const e of entries) {
          const req = store.get(e.id);
          req.onsuccess = () => {
            if (!current() || !valid(req.result, scope) || !sameEntry(e, req.result))
              store.transaction.abort();
            else store.delete(e.id);
          };
        }
      });
    },
  };
}
