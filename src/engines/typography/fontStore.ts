import { LIGHTBOAT_META as M, LIGHTBOAT_LIMITS as L } from '../../types/contract';
import type { FontId, LocalFontSummary, VerifiedAccountKey, AllowedFontFormat } from '../../types/contract';
import { validId } from '../../kernel/config';
import { record } from '../../kernel/results';

export interface FontRecord extends LocalFontSummary {
  readonly blob: Blob;
  readonly account: VerifiedAccountKey;
}
export interface FontConnection {
  list(account: VerifiedAccountKey): Promise<LocalFontSummary[]>;
  get(account: VerifiedAccountKey, id: FontId): Promise<FontRecord | undefined>;
  add(font: FontRecord): Promise<void>;
  remove(account: VerifiedAccountKey, id: FontId): Promise<void>;
  close(): void;
}
export type OpenFonts = () => Promise<FontConnection>;
export function summary(f: FontRecord): LocalFontSummary {
  return {
    id: f.id,
    displayName: f.displayName,
    format: f.format,
    sizeBytes: f.sizeBytes,
    createdAtMs: f.createdAtMs,
    internalFamily: 'st-lightboat-font-' + f.id,
  };
}
const storeName = 'fonts';
function connect(db: IDBDatabase): FontConnection {
  function run<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      tx.onabort = () => reject(tx.error ?? new Error('tx_aborted'));
      const req = request(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(req.result);
    });
  }
  return {
    close: () => db.close(),
    async list(account) {
      // 只按本账户游标遍历，逐条提取元数据，不对所有账户或所有字体做 getAll。
      return new Promise((resolve, reject) => {
        const rows: LocalFontSummary[] = [];
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).index('account').openCursor(account);
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) return;
          const f: FontRecord = cursor.value;
          if (f.account === account && validId(f.id) && typeof f.displayName === 'string')
            rows.push(summary(f));
          cursor.continue();
        };
        tx.onabort = () => reject(tx.error);
        tx.oncomplete = () => resolve(rows);
      });
    },
    async get(account, id) {
      const f: FontRecord | undefined = await run('readonly', (s) => s.get([account, id]));
      return f?.account === account && f.id === id ? f : undefined;
    },
    async add(font) {
      await run('readwrite', (s) => s.add(font));
    },
    async remove(account, id) {
      await run('readwrite', (s) => s.delete([account, id]));
    },
  };
}
export function openFontDb(factory: IDBFactory = indexedDB): Promise<FontConnection> {
  return new Promise((resolve, reject) => {
    const req = factory.open(M.fontDbName, M.fontDbVersion);
    let cancelled = false;
    req.onupgradeneeded = () => {
      if (cancelled) {
        req.transaction?.abort();
        return;
      }
      const s = req.result.createObjectStore(storeName, { keyPath: ['account', 'id'] });
      s.createIndex('account', 'account');
    };
    req.onblocked = () => {
      cancelled = true;
      reject(new Error('blocked'));
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      if (cancelled || !db.objectStoreNames.contains(storeName)) {
        db.close();
        reject(new Error('ownership_conflict'));
        return;
      }
      db.onversionchange = () => db.close();
      resolve(connect(db));
    };
  });
}
export class FontStore {
  private pending?: Promise<FontConnection>;
  private db: FontConnection | undefined;
  private dead = false;
  constructor(
    private open: OpenFonts,
    private account: () => VerifiedAccountKey | null,
  ) {}
  async connection(expected: VerifiedAccountKey) {
    if (this.dead || this.account() !== expected) throw Error('access_denied');
    if (!this.db) {
      this.pending ??= this.open().then((connection) => {
        if (this.dead || this.account() !== expected) {
          connection.close();
          throw Error('stale_expired');
        }
        this.db = connection;
        return connection;
      });
      try {
        await this.pending;
      } finally {
        delete this.pending;
      }
    }
    if (this.dead || !this.db || this.account() !== expected) throw Error('stale_expired');
    return this.db;
  }
  destroy() {
    this.dead = true;
    this.db?.close();
    this.db = undefined;
  }
}
export function formatOf(file: File) {
  const ext = file.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  if (
    !ext ||
    !L.fontAllowedExtensions.some((x) => x === '.' + ext) ||
    !Number.isSafeInteger(file.size) ||
    file.size < 4 ||
    file.size > L.fontFileMaxBytes
  )
    return null;
  return ext as AllowedFontFormat;
}
export function txError(e: unknown) {
  return record(e) && e['name'] === 'QuotaExceededError' ? 'quota_exceeded' : 'tx_aborted';
}
