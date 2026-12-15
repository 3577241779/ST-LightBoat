import type {
  ChatNavigatorState,
  NavigatorMessageRow,
  QueryGeneration,
  MessageRowToken,
  NavigatorFilter,
  SingleHideBlockedReason,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS as L } from '../../types/contract';
import type { DataView } from '../../adapters/stHost';
import { restorable, inspectMessage, sameSession, sameStamp, snippet, stamp } from './messages';

let querySerial = 0;
export class Navigator {
  private serial = 0;
  private ids: number[] = [];
  private rows = new Map<MessageRowToken, { id: number; data: unknown[]; view: DataView }>();
  private active = true;
  state: ChatNavigatorState = {
    query: '',
    queryGeneration: 0 as QueryGeneration,
    filter: 'all',
    page: 1,
    pageSize: L.navigatorPageSize,
    totalMatched: 0,
    truncated: false,
    busy: false,
    items: [],
    error: null,
  };
  constructor(
    private view: () => DataView,
    private block: (i: number, v: DataView) => SingleHideBlockedReason | null,
    private notify: () => void,
    private mounted: (id: number) => boolean,
    private canPin: () => boolean,
  ) {}
  resolve(token: MessageRowToken, id: number, v: DataView) {
    const row = this.rows.get(token),
      m = v.messages[id];
    return !!row && row.id === id && !!m && sameSession(row.view, v) && sameStamp(row.data, stamp(m));
  }
  clear() {
    this.serial = ++querySerial;
    this.ids = [];
    this.rows.clear();
    this.state = {
      ...this.state,
      items: [],
      totalMatched: 0,
      busy: false,
      truncated: false,
      queryGeneration: this.serial as QueryGeneration,
    };
  }
  private permission(id: number, v: DataView) {
    const reason = this.block(id, v);
    return {
      pinned: reason === 'pinned',
      canPin: this.canPin() && v.idle && id > 0 && reason !== 'ineligible' && reason !== 'submission_busy',
      canRequestSingleHide:
        !reason ||
        reason === 'command_unavailable' ||
        reason === 'command_unverified' ||
        reason === 'command_ownership_conflict' ||
        reason === 'host_not_idle',
      singleHideBlockedReason: reason,
    };
  }
  refreshPermissions(v: DataView) {
    const items = this.state.items.map((row) =>
      row.kind === 'eligible_visible' ? { ...row, ...this.permission(row.originalIndex, v) } : row,
    );
    this.state = { ...this.state, items };
    this.notify();
  }
  // 纯挂载变化不重建行、令牌、查询代次或预览。
  refreshMounted() {
    let changed = false;
    const items = this.state.items.map((row) => {
      const isMounted = this.mounted(row.originalIndex);
      if (row.isMounted === isMounted) return row;
      changed = true;
      return { ...row, isMounted };
    });
    if (changed) {
      this.state = { ...this.state, items };
      this.notify();
    }
  }
  fresh(v: DataView) {
    for (const [token, row] of this.rows) if (!this.resolve(token, row.id, v)) return false;
    return true;
  }
  async search(query = this.state.query, filter: NavigatorFilter = this.state.filter, page = 1) {
    this.clear();
    const generation = this.serial,
      v = this.view(),
      needle = query.trim().toLowerCase();
    if (v.streaming) {
      this.state = { ...this.state, query, filter, page: 1 };
      this.notify();
      return;
    }
    const numeric = /^\d+$/.test(needle);
    this.state = { ...this.state, query, filter, page: 1, busy: true };
    this.notify();
    const hits: number[] = [];
    for (let i = v.messages.length - 1, n = 0; i >= 0; i--, n++) {
      if (n && n % L.searchChunkSize === 0) await new Promise((resolve) => setTimeout(resolve, 0));
      if (!this.active || generation !== this.serial) return;
      const m = v.messages[i];
      if (!m) continue;
      const { ordinary, hidden } = inspectMessage(m);
      if (filter === 'hidden_or_system' && !hidden) continue;
      if (
        needle &&
        (numeric ? i !== Number(needle) : !ordinary || !String(m.mes).toLowerCase().includes(needle))
      )
        continue;
      hits.push(i);
      if (hits.length > L.searchMaxResults) break;
    }
    if (!this.active || generation !== this.serial) return;
    if (!sameSession(v, this.view())) {
      this.clear();
      this.notify();
      return;
    }
    this.ids = hits.slice(0, L.searchMaxResults);
    this.state = {
      ...this.state,
      busy: false,
      totalMatched: this.ids.length,
      truncated: hits.length > this.ids.length,
    };
    this.page(Math.min(page, Math.max(1, Math.ceil(this.ids.length / L.navigatorPageSize))));
  }
  page(page: number) {
    if (
      !this.active ||
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > Math.max(1, Math.ceil(this.ids.length / L.navigatorPageSize))
    )
      return;
    this.rows.clear();
    const v = this.view(),
      items: NavigatorMessageRow[] = [];
    for (const id of this.ids.slice((page - 1) * L.navigatorPageSize, page * L.navigatorPageSize)) {
      const m = v.messages[id];
      if (!m) continue;
      const { ordinary, hidden } = inspectMessage(m);
      const isMounted = this.mounted(id);
      if (ordinary) {
        const token = Symbol() as MessageRowToken;
        this.rows.set(token, { id, data: stamp(m), view: v });
        items.push({
          kind: 'eligible_visible',
          originalIndex: id,
          rowToken: token,
          isMounted,
          authorName: typeof m.name === 'string' ? snippet(m.name) : '',
          snippet: snippet(String(m.mes)),
          ...this.permission(id, v),
        });
      } else if (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) {
        const restoreRowToken =
          v.session.kind === 'single' && restorable(v.messages, id) ? (Symbol() as MessageRowToken) : null;
        if (restoreRowToken) this.rows.set(restoreRowToken, { id, data: stamp(m), view: v });
        items.push({
          ...(restoreRowToken ? { restoreRowToken } : {}),
          kind: 'non_eligible_or_hidden',
          originalIndex: id,
          statusLabel: hidden ? '隐藏或系统' : '特殊或未知',
          isMounted,
          isIndexZero: id === 0,
          canRequestSingleHide: false,
        });
      }
    }
    this.state = { ...this.state, page, items };
    this.notify();
  }
  destroy() {
    this.active = false;
    this.clear();
  }
}
