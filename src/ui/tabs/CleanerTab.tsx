import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type {
  LightBoatBusinessActions,
  StorageCheckupState,
} from '../../types/contract';
import {
  formatBytes,
  formatError,
  formatStorageCategory,
} from '../copy';

export interface CleanerTabProps {
  readonly state: StorageCheckupState;
  readonly actions: LightBoatBusinessActions;
}

function formatClock(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function CleanerTab(props: CleanerTabProps) {
  const { state, actions } = props;
  const [draft, setDraft] = useState(state.searchQuery);
  const compCleanupRef = useRef<(() => void) | null>(null);
  const composingRef = useRef(false);
  const scannedOnMountRef = useRef(false);
  const actionsRef = useRef(actions);
  const prevQueryRef = useRef(state.searchQuery);

  actionsRef.current = actions;

  useEffect(() => {
    if (prevQueryRef.current !== state.searchQuery) {
      prevQueryRef.current = state.searchQuery;
      if (!composingRef.current) {
        setDraft(state.searchQuery);
      }
    }
  }, [state.searchQuery]);

  const bindInput = useCallback((el: HTMLInputElement | null) => {
    compCleanupRef.current?.();
    compCleanupRef.current = null;
    if (!el) return;
    const onStart = () => {
      composingRef.current = true;
    };
    const onEnd = () => {
      composingRef.current = false;
      const val = el.value;
      setDraft(val);
      actionsRef.current.setStorageSearchQuery(val);
    };
    el.addEventListener('compositionstart', onStart);
    el.addEventListener('compositionend', onEnd);
    compCleanupRef.current = () => {
      el.removeEventListener('compositionstart', onStart);
      el.removeEventListener('compositionend', onEnd);
    };
  }, []);

  // 打开本页时若尚未扫描则按需触发一次；已存在快照时提示快照时间并允许手动点击「重新扫描」
  useEffect(() => {
    if (!scannedOnMountRef.current && state.scanStatus === 'idle') {
      scannedOnMountRef.current = true;
      void actions.rescanStorageCheckup();
    }
  }, [actions, state.scanStatus]);

  return (
    <>
      <section class="lb-card" aria-label="站点存储估值（只读）">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">存储体检（只读）</h2>
            <p class="lb-card-desc">
              v0.1 固定纯只读体检：扫描时仅临时读取键值以估算文本长度，绝不展示、保存或外发键值原文，不提供删除、导出或恢复写入。
            </p>
          </div>
          <button
            type="button"
            class="lb-btn"
            disabled={state.scanStatus === 'scanning'}
            onClick={() => void actions.rescanStorageCheckup()}
          >
            {state.scanStatus === 'scanning' ? '扫描中…' : '重新扫描'}
          </button>
        </div>

        <div class="lb-metrics">
          <div class="lb-metric">
            <span class="lb-metric-label">LocalStorage（键数与文本估值）</span>
            {state.localStorageMetric.status === 'ready' ? (
              <>
                <span class="lb-metric-val lb-num">
                  约 {formatBytes(state.localStorageMetric.approxTextBytes)}
                </span>
                <span class="lb-metric-sub lb-num">共 {state.localStorageMetric.keyCount} 个键</span>
              </>
            ) : (
              <>
                <span class="lb-metric-val" style={{ color: 'var(--lb-danger)' }}>
                  读取受限
                </span>
                <span class="lb-metric-sub">{formatError(state.localStorageMetric.error)}</span>
              </>
            )}
          </div>

          <div class="lb-metric">
            <span class="lb-metric-label">站点总存储估算（浏览器 StorageManager）</span>
            {state.siteEstimateMetric.status === 'ready' ? (
              <>
                <span class="lb-metric-val lb-num">
                  {formatBytes(state.siteEstimateMetric.usageBytes)}
                </span>
                <span class="lb-metric-sub lb-num">
                  {state.siteEstimateMetric.quotaBytes !== null
                    ? `配额估算 ${formatBytes(state.siteEstimateMetric.quotaBytes)}`
                    : '浏览器未提供总配额'}
                </span>
              </>
            ) : (
              <>
                <span class="lb-metric-val">不可用</span>
                <span class="lb-metric-sub">
                  {state.siteEstimateMetric.error ? formatError(state.siteEstimateMetric.error) : '当前环境未开放接口'}
                </span>
              </>
            )}
          </div>
        </div>

        <div class="lb-banner" data-tone="info">
          <span>
            {state.origin ? `当前站点：${state.origin} · ` : ''}
            {state.scannedAtMs !== null
              ? state.scanStatus === 'error' || state.lastError !== null
                ? `上次成功扫描：${formatClock(new Date(state.scannedAtMs))} · `
                : `快照时间：${formatClock(new Date(state.scannedAtMs))}（点「重新扫描」更新） · `
              : ''}
            {state.scopeNote}
          </span>
        </div>

        {state.lastError ? (
          <div class="lb-banner" data-tone="danger">
            {formatError(state.lastError)}
          </div>
        ) : null}
      </section>

      <section class="lb-card" aria-label="LocalStorage 键名只读清单">
        <div class="lb-field">
          <label class="lb-label" for="lb-storage-search">
            <span>按键名筛选 LocalStorage（仅过滤已读快照）</span>
            {state.totalItemsCount !== null ? (
              <span class="lb-badge lb-num">
                显示 {state.filteredItems.length} / {state.totalItemsCount}
              </span>
            ) : null}
          </label>
          <div class="lb-toolbar">
            <input
              ref={bindInput}
              id="lb-storage-search"
              type="search"
              class="lb-input"
              placeholder="输入键名片段进行只读筛选…"
              value={draft}
              onInput={(e) => {
                const val = (e.currentTarget as HTMLInputElement).value;
                setDraft(val);
                if (!composingRef.current && !(e as InputEvent).isComposing) {
                  actions.setStorageSearchQuery(val);
                }
              }}
            />
          </div>
        </div>

        {state.scanStatus === 'scanning' ? (
          <div class="lb-empty">正在读取站点键名快照…</div>
        ) : state.filteredItems.length === 0 ? (
          <div class="lb-empty">
            {state.localStorageMetric.status !== 'ready'
              ? '当前无法读取 LocalStorage。'
              : '没有匹配的键名记录。'}
          </div>
        ) : (
          <div class="lb-list" role="list">
            {state.filteredItems.map((item) => (
              <div key={item.key} class="lb-row" role="listitem">
                <div class="lb-row-main">
                  <span class="lb-row-key">{item.key}</span>
                </div>
                <div class="lb-row-actions">
                  <span class="lb-badge">{formatStorageCategory(item.suspectedCategory)}</span>
                  <span class="lb-badge lb-num" data-tone="accent">
                    约 {formatBytes(item.approxTextBytes)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
