import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type {
  CheckupDomain,
  CleanupReceipt,
  CleanupState,
  LightBoatBusinessActions,
  PortableBackup,
  ScanPhase,
  StorageCheckupState,
  VaultMeta,
} from '../../types/contract';
import {
  formatBytes,
  formatError,
  formatErrorCode,
  formatStorageCategory,
} from '../copy';

export interface CleanerTabProps {
  readonly state: StorageCheckupState & CleanupState;
  readonly getActions: () => LightBoatBusinessActions | null;
  readonly exportPayload: PortableBackup | null;
  readonly onClearExportPayload: () => void;
}

type CleanerSubView = 'localStorage' | 'databases' | 'buckets' | 'vault';

function formatClock(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatDateTime(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${formatClock(d)}`;
}

function formatPhase(phase: ScanPhase): string {
  switch (phase) {
    case 'idle':
      return '未扫描';
    case 'scanning':
      return '扫描中…';
    case 'ready':
      return '就绪';
    case 'blocked':
      return '受限';
    case 'timeout':
      return '超时熔断';
    case 'error':
      return '扫描失败';
  }
}

function formatVaultSource(source: VaultMeta['source']): string {
  if (source === 'overwrite') return '覆盖前备份';
  if (source === 'import') return '导入备份';
  return '清理备份';
}

function formatReceiptSummary(r: CleanupReceipt): string {
  const label: Record<CleanupReceipt['kind'], string> = {
    recycle: '移入回收站',
    restore: '从回收站还原',
    purge: '永久删除回收站记录',
    clear_bucket: '清理缓存桶',
    export: '准备导出',
    import: '导入回收站',
  };
  const parts = [`${label[r.kind]}：完成 ${r.completed}/${r.requested}`];
  if (r.backedUp > 0) parts.push(`已校验备份 ${r.backedUp} 条`);
  if (r.skipped) parts.push('冲突项已跳过');
  if (r.failed) parts.push(`失败原因：${formatErrorCode(r.failed)}`);
  return parts.join(' · ');
}

export function CleanerTab(props: CleanerTabProps) {
  const { state, getActions, exportPayload, onClearExportPayload } = props;
  const [subView, setSubView] = useState<CleanerSubView>('localStorage');
  const [draft, setDraft] = useState(state.searchQuery);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedVaultIds, setSelectedVaultIds] = useState<string[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [showExportText, setShowExportText] = useState(false);
  const [opNotice, setOpNotice] = useState<{ readonly tone: 'info' | 'warn' | 'danger'; readonly text: string } | null>(
    null,
  );

  const compCleanupRef = useRef<(() => void) | null>(null);
  const composingRef = useRef(false);
  const scannedOnMountRef = useRef(false);
  const getActionsRef = useRef(getActions);
  const prevQueryRef = useRef(state.searchQuery);
  const prevScanGenRef = useRef(state.scanGeneration);
  const clearExportRef = useRef(onClearExportPayload);
  const mountedRef = useRef(true);

  getActionsRef.current = getActions;
  clearExportRef.current = onClearExportPayload;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      setImportDraft('');
      clearExportRef.current();
    };
  }, []);

  // 换代自动清选，防对旧快照键误发起预览
  useEffect(() => {
    if (prevScanGenRef.current !== state.scanGeneration) {
      prevScanGenRef.current = state.scanGeneration;
      setSelectedKeys([]);
    }
  }, [state.scanGeneration]);

  // 保险箱列表更新时剔除已不存在的勾选 ID
  useEffect(() => {
    const valid = new Set(state.vault.map((v) => v.id));
    setSelectedVaultIds((prev) => prev.filter((id) => valid.has(id)));
  }, [state.vault]);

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
      getActionsRef.current()?.setStorageSearchQuery(val);
    };
    el.addEventListener('compositionstart', onStart);
    el.addEventListener('compositionend', onEnd);
    compCleanupRef.current = () => {
      el.removeEventListener('compositionstart', onStart);
      el.removeEventListener('compositionend', onEnd);
    };
  }, []);

  // 打开本页时若尚未扫描则按需触发一次；已存在快照时保留并允许手动重新扫描
  useEffect(() => {
    if (!scannedOnMountRef.current && state.scanStatus === 'idle') {
      scannedOnMountRef.current = true;
      void getActionsRef.current()?.rescanStorageCheckup();
    }
  }, [state.scanStatus]);

  const inspect = async (domain: CheckupDomain) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setOpNotice(null);
    const res = await acts.inspectDomain(domain);
    if (!mountedRef.current) return;
    if (!res.ok) setOpNotice({ tone: 'warn', text: formatError(res.error) });
  };

  const switchSubView = (next: CleanerSubView) => {
    setSubView(next);
    setOpNotice(null);
    if (next === 'databases' && state.phases.databases === 'idle') void inspect('databases');
    if (next === 'buckets' && state.phases.buckets === 'idle') void inspect('buckets');
    if (next === 'vault' && state.phases.vault === 'idle') void inspect('vault');
  };

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const toggleVaultId = (id: string) => {
    setSelectedVaultIds((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]));
  };

  const requestPreview = async (
    req: Parameters<LightBoatBusinessActions['previewCleanup']>[0],
  ) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setOpNotice(null);
    const res = await acts.previewCleanup(req);
    if (!mountedRef.current) return;
    if (!res.ok) {
      setOpNotice({ tone: 'danger', text: formatError(res.error) });
    } else if (req.kind === 'import') {
      setImportDraft('');
      setImportOpen(false);
    }
  };

  // 手机端 4 通道站外导出（用户显式点击触发，不宣称仅生成即已保存到站外）
  const handleDownloadBlob = () => {
    if (!exportPayload) return;
    try {
      const blob = new Blob([exportPayload.json], { type: exportPayload.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportPayload.fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setOpNotice({ tone: 'info', text: `已发起文件下载（${exportPayload.fileName}），请在浏览器下载记录确认。` });
    } catch {
      setOpNotice({ tone: 'warn', text: '浏览器拦截了下载，请改用「系统分享」「复制 JSON」或「纯文本预览」。' });
    }
  };

  const handleShareBackup = async () => {
    if (!exportPayload) return;
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    if (!nav || typeof nav.share !== 'function') {
      setOpNotice({ tone: 'warn', text: '当前浏览器不支持系统分享，请改用文件下载或复制 JSON。' });
      return;
    }
    try {
      const file = new File([exportPayload.json], exportPayload.fileName, { type: exportPayload.mime });
      if (typeof nav.canShare === 'function' && nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: exportPayload.fileName });
      } else {
        await nav.share({ title: exportPayload.fileName, text: exportPayload.json });
      }
      if (mountedRef.current) {
        setOpNotice({ tone: 'info', text: '系统分享面板已完成交接，请核对目标应用是否已保存文件。' });
      }
    } catch (err) {
      if (!mountedRef.current) return;
      const aborted = err instanceof Error && err.name === 'AbortError';
      setOpNotice({
        tone: 'warn',
        text: aborted ? '已取消系统分享（未保存至站外）。' : '系统分享失败，请改用文件下载或复制 JSON。',
      });
    }
  };

  const handleCopyBackup = async () => {
    if (!exportPayload) return;
    try {
      await navigator.clipboard.writeText(exportPayload.json);
      if (mountedRef.current) {
        setOpNotice({ tone: 'info', text: '已复制备份 JSON 到剪贴板，请自行粘贴保存至备忘录或文件。' });
      }
    } catch {
      if (mountedRef.current) {
        setOpNotice({ tone: 'warn', text: '剪贴板写入受限，请点「展开纯文本」手动全选复制。' });
      }
    }
  };

  const selectableFilteredKeys = state.filteredItems.filter((i) => !i.protected).map((i) => i.key);
  const selectedKeySet = new Set(selectedKeys);
  const selectedVaultSet = new Set(selectedVaultIds);

  return (
    <>
      {/* 1. 顶栏双口径估值 + 页面 DOM 统计 + SafeVault 常显提示 */}
      <section class="lb-card" aria-label="站点存储体检与安全大扫除">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">存储体检与安全大扫除</h2>
            <p class="lb-card-desc">
              扫描只读、清理经二次确认与 SafeVault 往返校验；分类仅为启发式参考，不作垃圾证明。
            </p>
          </div>
          <div class="lb-row-actions">
            <button
              type="button"
              class="lb-btn"
              disabled={state.scanStatus === 'scanning'}
              onClick={() => void getActionsRef.current()?.rescanStorageCheckup()}
            >
              {state.scanStatus === 'scanning' ? '扫描中…' : '重新扫描'}
            </button>
            <button
              type="button"
              class="lb-btn"
              disabled={state.phases.dom === 'scanning'}
              onClick={() => void inspect('dom')}
            >
              {state.phases.dom === 'scanning' ? '统计中…' : '页面 DOM 统计'}
            </button>
          </div>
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

          {state.dom ? (
            <div class="lb-metric">
              <span class="lb-metric-label">页面 DOM 统计（非内存计量）</span>
              <span class="lb-metric-val lb-num">
                楼层 {state.dom.chatRows ?? '—'} · 遮罩 {state.dom.covered ?? '—'}
              </span>
              <span class="lb-metric-sub lb-num">
                图片 {state.dom.images} · iframe {state.dom.frames}
              </span>
            </div>
          ) : null}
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

        <div class="lb-banner" data-tone="warn" role="note">
          <span class="lb-banner-title">安全回收站（SafeVault）边界提示</span>
          <span>
            回收站位于同站 IndexedDB。清空浏览器站点数据会连同保险箱一起删除，重要数据请导出并妥善保管。
          </span>
        </div>

        {state.lastError ? (
          <div class="lb-banner" data-tone="danger">
            {formatError(state.lastError)}
          </div>
        ) : null}

        {state.lastReceipt ? (
          <div
            class="lb-banner"
            data-tone={state.lastReceipt.failed ? 'warn' : 'success'}
            role="status"
          >
            <span class="lb-banner-title">最近一次操作回执</span>
            <span>
              {formatReceiptSummary(state.lastReceipt)}（请按需手动刷新受影响域以核对最新状态）。
            </span>
          </div>
        ) : null}

        {opNotice ? (
          <div class="lb-banner" data-tone={opNotice.tone} role="status">
            {opNotice.text}
          </div>
        ) : null}
      </section>

      {/* 2. 手机端 4 通道导出载荷区（仅在导出确认成功后瞬态显示，关闭即销毁） */}
      {exportPayload ? (
        <section class="lb-card" aria-label="站外备份导出通道">
          <div class="lb-card-head">
            <div>
              <h2 class="lb-card-title">导出载荷已就绪（{exportPayload.fileName}）</h2>
              <p class="lb-card-desc">
                载荷仅暂存于当前视图内存，尚未保存到站外；请通过下方任一方式另存，用完点击「释放载荷」。
              </p>
            </div>
            <button
              type="button"
              class="lb-btn"
              onClick={() => {
                setShowExportText(false);
                onClearExportPayload();
              }}
            >
              释放导出载荷
            </button>
          </div>
          <div class="lb-toolbar">
            <button type="button" class="lb-btn" data-variant="primary" onClick={handleDownloadBlob}>
              下载备份文件
            </button>
            <button type="button" class="lb-btn" onClick={() => void handleShareBackup()}>
              系统分享
            </button>
            <button type="button" class="lb-btn" onClick={() => void handleCopyBackup()}>
              复制 JSON
            </button>
            <button
              type="button"
              class="lb-btn"
              onClick={() => setShowExportText((v) => !v)}
            >
              {showExportText ? '收起纯文本' : '展开纯文本预览'}
            </button>
          </div>
          {showExportText ? (
            <textarea
              readOnly
              class="lb-input"
              style={{ minHeight: '140px', padding: '10px', fontFamily: 'ui-monospace, monospace', fontSize: '12px' }}
              aria-label="导出备份纯文本预览"
              value={exportPayload.json}
            />
          ) : null}
        </section>
      ) : null}

      {/* 3. 四域子视图切换 */}
      <section class="lb-card" aria-label="四域存储视图">
        <div class="lb-seg" role="tablist" aria-label="存储域切换">
          {(
            [
              { id: 'localStorage', label: 'LocalStorage' },
              { id: 'databases', label: 'IndexedDB' },
              { id: 'buckets', label: 'CacheStorage' },
              { id: 'vault', label: `回收站 (${state.vault.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subView === tab.id}
              aria-pressed={subView === tab.id}
              class="lb-seg-btn"
              onClick={() => switchSubView(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 子视图 A：LocalStorage */}
        {subView === 'localStorage' ? (
          <>
            <div class="lb-field">
              <label class="lb-label" for="lb-storage-search">
                <span>按键名筛选 LocalStorage（勾选非保护项可备份后移入回收站）</span>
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
                  placeholder="输入键名片段筛选…"
                  value={draft}
                  onInput={(e) => {
                    const val = (e.currentTarget as HTMLInputElement).value;
                    setDraft(val);
                    if (!composingRef.current && !(e as InputEvent).isComposing) {
                      getActionsRef.current()?.setStorageSearchQuery(val);
                    }
                  }}
                />
              </div>
            </div>

            {selectableFilteredKeys.length > 0 ? (
              <div class="lb-toolbar">
                <button
                  type="button"
                  class="lb-btn"
                  onClick={() => setSelectedKeys(selectableFilteredKeys.slice(0, 1000))}
                >
                  全选当前可删项（{selectableFilteredKeys.length}）
                </button>
                <button
                  type="button"
                  class="lb-btn"
                  disabled={selectedKeys.length === 0}
                  onClick={() => setSelectedKeys([])}
                >
                  清空勾选
                </button>
                <button
                  type="button"
                  class="lb-btn"
                  data-variant="danger"
                  disabled={selectedKeys.length === 0 || state.busy || state.scanStatus !== 'ready'}
                  onClick={() =>
                    void requestPreview({
                      kind: 'recycle',
                      keys: selectedKeys,
                      scanGeneration: state.scanGeneration,
                    })
                  }
                >
                  备份并移入回收站（已选 {selectedKeys.length}）
                </button>
              </div>
            ) : null}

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
                      <div class="lb-row-top">
                        {!item.protected ? (
                          <input
                            type="checkbox"
                            aria-label={`选择键 ${item.key}`}
                            checked={selectedKeySet.has(item.key)}
                            onChange={() => toggleKey(item.key)}
                          />
                        ) : (
                          <span class="lb-badge" data-tone="warn">
                            受保护
                          </span>
                        )}
                        <span class="lb-row-key">{item.key}</span>
                      </div>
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
          </>
        ) : null}

        {/* 子视图 B：IndexedDB（只读抽样，3s 熔断，保护字体库与回收站） */}
        {subView === 'databases' ? (
          <>
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                disabled={state.phases.databases === 'scanning'}
                onClick={() => void inspect('databases')}
              >
                {state.phases.databases === 'scanning' ? '扫描中…' : '扫描 IndexedDB（3 秒超时保护）'}
              </button>
              <span class="lb-badge">状态：{formatPhase(state.phases.databases)}</span>
            </div>
            <p class="lb-hint" style={{ margin: 0 }}>
              IndexedDB 仅做只读抽样估算（每表最多前 8 条外推），轻舟字体库与 SafeVault 保险箱受保护不抽样，不提供删库操作。
            </p>
            {state.databases.length === 0 ? (
              <div class="lb-empty">
                {state.phases.databases === 'idle' ? '点击上方按钮开始抽样扫描。' : '未列出可读 IndexedDB 数据库。'}
              </div>
            ) : (
              <div class="lb-list" role="list">
                {state.databases.map((db) => (
                  <div key={db.name} class="lb-row" role="listitem">
                    <div class="lb-row-main">
                      <span class="lb-row-key">{db.name}</span>
                      <span class="lb-hint">
                        {db.method === 'protected'
                          ? '受轻舟保护（未抽样，不可删除）'
                          : db.method === 'unavailable'
                            ? '当前浏览器不可读取（非 0 字节）'
                            : `抽样估算（样本 ${db.sampleCount} 条外推）`}
                      </span>
                    </div>
                    <div class="lb-row-actions">
                      {db.method === 'sample' && db.approximateBytes !== null ? (
                        <span class="lb-badge lb-num" data-tone="accent">
                          抽样约 {formatBytes(db.approximateBytes)}
                        </span>
                      ) : (
                        <span class="lb-badge" data-tone={db.protected ? 'warn' : 'default'}>
                          {db.protected ? '受保护' : '不可读'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}

        {/* 子视图 C：CacheStorage（按需逐桶测量，清理不可逆） */}
        {subView === 'buckets' ? (
          <>
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                disabled={state.phases.buckets === 'scanning'}
                onClick={() => void inspect('buckets')}
              >
                {state.phases.buckets === 'scanning' ? '列出中…' : '列出 CacheStorage 缓存桶'}
              </button>
              <span class="lb-badge">状态：{formatPhase(state.phases.buckets)}</span>
            </div>
            <p class="lb-hint" style={{ margin: 0 }}>
              缓存桶清理不进入回收站且不可逆；仅测量完成且未知项（opaque/超大/不可读）为 0 的桶允许发起清理预览。
            </p>
            {state.buckets.length === 0 ? (
              <div class="lb-empty">
                {state.phases.buckets === 'idle' ? '点击上方按钮列出缓存桶。' : '当前站点没有 CacheStorage 缓存桶。'}
              </div>
            ) : (
              <div class="lb-list" role="list">
                {state.buckets.map((b) => (
                  <div key={b.name} class="lb-row" role="listitem">
                    <div class="lb-row-main">
                      <span class="lb-row-key">{b.name}</span>
                      <span class="lb-hint lb-num">
                        状态：{formatPhase(b.phase)}
                        {b.entries !== null ? ` · 条目 ${b.entries}` : ''}
                        {b.knownBytes !== null ? ` · 已知约 ${formatBytes(b.knownBytes)}` : ''}
                        {b.unknownCount > 0 ? ` · 未知/不可读 ${b.unknownCount} 项` : ''}
                      </span>
                    </div>
                    <div class="lb-row-actions">
                      <button
                        type="button"
                        class="lb-btn"
                        disabled={b.phase === 'scanning' || state.busy}
                        onClick={() => void getActionsRef.current()?.measureBucket(b.name)}
                      >
                        {b.phase === 'scanning' ? '测量中…' : '测量体积'}
                      </button>
                      <button
                        type="button"
                        class="lb-btn"
                        data-variant="danger"
                        disabled={state.busy || b.phase !== 'ready' || b.unknownCount > 0}
                        onClick={() => void requestPreview({ kind: 'clear_bucket', name: b.name })}
                      >
                        清理该桶（不可逆）
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}

        {/* 子视图 D：SafeVault 回收站 */}
        {subView === 'vault' ? (
          <>
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                disabled={state.phases.vault === 'scanning'}
                onClick={() => void inspect('vault')}
              >
                {state.phases.vault === 'scanning' ? '加载中…' : '刷新回收站'}
              </button>
              <button
                type="button"
                class="lb-btn"
                disabled={state.busy || state.vault.length === 0}
                onClick={() => void requestPreview({ kind: 'export', ids: 'all' })}
              >
                导出全部
              </button>
              <button
                type="button"
                class="lb-btn"
                disabled={state.busy || selectedVaultIds.length === 0}
                onClick={() => void requestPreview({ kind: 'export', ids: selectedVaultIds })}
              >
                导出已选（{selectedVaultIds.length}）
              </button>
              <button
                type="button"
                class="lb-btn"
                disabled={state.busy}
                onClick={() => setImportOpen((v) => !v)}
              >
                {importOpen ? '收起导入' : '导入备份 JSON'}
              </button>
              <button
                type="button"
                class="lb-btn"
                data-variant="danger"
                disabled={state.busy || selectedVaultIds.length === 0}
                onClick={() => void requestPreview({ kind: 'purge', ids: selectedVaultIds })}
              >
                永久删除已选（{selectedVaultIds.length}）
              </button>
            </div>

            {importOpen ? (
              <div class="lb-field">
                <label class="lb-label" for="lb-vault-import">
                  <span>粘贴轻舟导出的备份 JSON（校验后仅写入回收站，不直接改写 LocalStorage）</span>
                </label>
                <textarea
                  id="lb-vault-import"
                  class="lb-input"
                  style={{ minHeight: '110px', padding: '10px', fontFamily: 'ui-monospace, monospace', fontSize: '12px' }}
                  placeholder="粘贴备份 JSON…"
                  value={importDraft}
                  onInput={(e) => setImportDraft((e.currentTarget as HTMLTextAreaElement).value)}
                />
                <div class="lb-toolbar">
                  <button
                    type="button"
                    class="lb-btn"
                    data-variant="primary"
                    disabled={state.busy || importDraft.trim().length === 0}
                    onClick={() => void requestPreview({ kind: 'import', json: importDraft })}
                  >
                    校验并预览导入
                  </button>
                </div>
              </div>
            ) : null}

            {state.vault.length === 0 ? (
              <div class="lb-empty">
                {state.phases.vault === 'scanning' ? '正在读取回收站…' : '回收站为空。'}
              </div>
            ) : (
              <div class="lb-list" role="list">
                {state.vault.map((entry) => (
                  <div key={entry.id} class="lb-row" role="listitem">
                    <div class="lb-row-main">
                      <div class="lb-row-top">
                        <input
                          type="checkbox"
                          aria-label={`选择回收站记录 ${entry.key}`}
                          checked={selectedVaultSet.has(entry.id)}
                          onChange={() => toggleVaultId(entry.id)}
                        />
                        <span class="lb-row-key">{entry.key}</span>
                      </div>
                      <span class="lb-hint lb-num">
                        {formatVaultSource(entry.source)} · {formatDateTime(entry.deletedAtMs)} · 约{' '}
                        {formatBytes(entry.approxTextBytes)}
                      </span>
                    </div>
                    <div class="lb-row-actions">
                      <button
                        type="button"
                        class="lb-btn"
                        disabled={state.busy}
                        onClick={() => void requestPreview({ kind: 'restore', id: entry.id })}
                      >
                        还原
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}
      </section>
    </>
  );
}
