import { LIGHTBOAT_META as M } from '../../types/contract';
import type {
  StorageCheckupState,
  StorageScanGeneration,
  StorageSuspectedCategory,
  StorageCheckupItem,
  SiteStorageEstimateMetric,
  LocalStorageMetric,
} from '../../types/contract';
import { error, fail, done } from '../../kernel/results';

export interface StorageAccess {
  origin: () => string;
  storage: () => Pick<Storage, 'length' | 'key' | 'getItem'>;
  estimate?: () => Promise<StorageEstimate>;
}
export function browserStorage(): StorageAccess {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate(),
  };
}
function category(key: string): StorageSuspectedCategory {
  if (/backup|snapshot/i.test(key)) return 'suspected_snapshot_or_backup';
  if (/draft|temp/i.test(key)) return 'suspected_draft_or_temp';
  if (/theme|css/i.test(key)) return 'suspected_theme_or_style';
  if (/debug|log/i.test(key)) return 'suspected_log_or_debug';
  if (/extension|plugin/i.test(key)) return 'suspected_extension_data';
  if (/^sillytavern/i.test(key)) return 'suspected_native_core';
  return 'suspected_unknown';
}
export class Inspector {
  private serial = 0;
  private items: StorageCheckupItem[] = [];
  state: StorageCheckupState = {
    origin: null,
    scopeKnown: false,
    scopeNote: M.storageScopeNote,
    searchQuery: '',
    scanStatus: 'idle',
    scanGeneration: 0 as StorageScanGeneration,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: 'unavailable', error: error('cleaner', 'unsupported') },
    siteEstimateMetric: { status: 'unavailable' },
  };
  constructor(
    private access: StorageAccess,
    private publish: () => void,
  ) {}
  search(query: string) {
    if (typeof query !== 'string') return;
    const key = query.toLowerCase();
    this.state = {
      ...this.state,
      searchQuery: query,
      filteredItems: this.items.filter((i) => i.key.toLowerCase().includes(key)),
    };
    this.publish();
  }
  async scan() {
    const id = ++this.serial;
    this.items = [];
    this.state = {
      ...this.state,
      scanGeneration: id as StorageScanGeneration,
      scanStatus: 'scanning',
      filteredItems: [],
      totalItemsCount: null,
      lastError: null,
    };
    this.publish();
    if (id !== this.serial) return fail('cleaner', 'stale_expired');
    const rows: StorageCheckupItem[] = [];
    let origin: string | null = null,
      local: LocalStorageMetric,
      site: SiteStorageEstimateMetric = { status: 'unavailable' };
    try {
      origin = this.access.origin();
      const storage = this.access.storage(),
        count = storage.length;
      let total = 0;
      for (let i = 0; i < count; i++) {
        if (i > 0 && i % 100 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
        if (id !== this.serial) return fail('cleaner', 'stale_expired');
        const key = storage.key(i);
        if (key === null) throw Error();
        const value = storage.getItem(key);
        if (value === null) throw Error();
        const bytes = 2 * (key.length + value.length);
        total += bytes;
        rows.push({ key, approxTextBytes: bytes, suspectedCategory: category(key) });
      }
      local = { status: 'ready', keyCount: count, approxTextBytes: total };
    } catch {
      local = { status: 'error', error: error('cleaner', 'access_denied') };
    }
    try {
      const estimate = await this.access.estimate?.();
      if (
        estimate &&
        typeof estimate.usage === 'number' &&
        Number.isFinite(estimate.usage) &&
        estimate.usage >= 0
      )
        site = {
          status: 'ready',
          usageBytes: estimate.usage,
          quotaBytes: typeof estimate.quota === 'number' ? estimate.quota : null,
        };
      if (this.access.origin() !== origin) {
        local = { status: 'error', error: error('cleaner', 'stale_expired') };
        site = { status: 'unavailable' };
        origin = null;
      }
    } catch {
      site = { status: 'unavailable' };
    }
    if (this.serial !== id) return fail('cleaner', 'stale_expired');
    if (local.status === 'ready') this.items = rows;
    this.state = {
      ...this.state,
      origin,
      scopeKnown: !!origin && origin !== 'null',
      scanStatus: local.status === 'ready' ? 'ready' : 'error',
      scannedAtMs: local.status === 'ready' ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: local,
      siteEstimateMetric: site,
      lastError: local.status === 'ready' ? null : local.error,
      totalItemsCount: local.status === 'ready' ? rows.length : null,
    };
    this.search(this.state.searchQuery);
    return local.status === 'ready' ? done : fail('cleaner', 'access_denied');
  }
  destroy() {
    this.serial++;
    this.items = [];
  }
}
