import { LIGHTBOAT_META } from '../types/contract';
import type { EntryService, EntrySummary, PerfPreset } from '../types/perfPorts';
import type { LightBoatController, LightBoatState } from '../types/contract';

export const DRAWER_ENTRY_ID = `${LIGHTBOAT_META.prefix}-entry-card`;
export const DRAWER_CONTENT_ID = `${LIGHTBOAT_META.prefix}-drawer-content`;
export const DRAWER_OWNER_ATTR = `data-${LIGHTBOAT_META.prefix}-owner`;

export interface DrawerEntryOptions {
  readonly container: HTMLElement;
  readonly controller: LightBoatController;
  readonly doc: Document;
  readonly entryService: EntryService | null;
  readonly onOpenPanel: (trigger: HTMLElement) => void;
  readonly formatPersistence: (
    status: Extract<LightBoatState, { mode: 'persisted_safe' }>['persistenceStatus'],
  ) => { readonly title: string; readonly detail: string };
  readonly formatErrorText: (err: { readonly code: string } | null | undefined) => string;
  readonly styleElement?: HTMLStyleElement | null;
}

export interface DrawerEntryHandle {
  readonly element: HTMLDivElement;
  unmount(): void;
}

function presetLabel(preset: PerfPreset | null): string {
  if (preset === 'balanced') return '均衡';
  if (preset === 'aggressive') return '极速';
  return '保守';
}

function isStateDegraded(state: LightBoatState, summary: EntrySummary | null): boolean {
  if (summary) return summary.degraded;
  if (state.mode !== 'normal') return true;
  const mods = state.fluidity.perf.modules;
  return Object.values(mods).some((m) => m.phase === 'faulted' || m.reason !== null);
}

function statusText(
  state: LightBoatState,
  summary: EntrySummary | null,
): { readonly text: string; readonly warn: boolean } {
  if (state.mode === 'normal') {
    const p = presetLabel(summary?.preset ?? state.fluidity.perf.preferences.perfPreset);
    return isStateDegraded(state, summary)
      ? { text: `${p} · 部分退让`, warn: true }
      : { text: `运行中 · ${p}`, warn: false };
  }
  if (state.mode === 'persisted_safe') {
    return {
      text: state.persistenceStatus === 'save_rejected_page_only' ? '安全直通（仅本页）' : '安全直通',
      warn: true,
    };
  }
  if (state.mode === 'url_forced_safe') return { text: 'URL 强制直通', warn: true };
  if (state.mode === 'config_safe') return { text: '配置只读保护', warn: true };
  return { text: '已停止', warn: true };
}

/**
 * ST 原生 .inline-drawer 单行折叠入口：
 * - 正常启动默认折叠，外观与柏宝箱/酒馆助手/隐藏助手完全一致，标题满足 >=44px 触控区（P1-07）；
 * - 严禁注册第二个 header click 开关监听，开合完全交由 ST 全局委托处理，仅在自有图标压制 repeat/IME 并被动同步 ARIA（P1-03）；
 * - 页内进入安全直通后立即撤除无效的打开面板按钮并转焦恢复控件（P1-05）；
 * - 全部 DOM 字段按值比对，折叠期零冗余重绘（P2-01）。
 */
export function mountNativeDrawerEntry(options: DrawerEntryOptions): DrawerEntryHandle {
  const { container, controller, doc, entryService, onOpenPanel, formatPersistence, formatErrorText, styleElement } =
    options;
  const ac = new AbortController();

  // ST keyboard.js 对 .menu_button 监听 document Enter 并调 click：
  // 无论普通态还是 IME 组合态均阻断 Enter 冒泡防二次激活/误开确认栏；仅对非组合态长按 repeat 阻止默认激活（P1-03）。
  const guardEnter = (btn: HTMLButtonElement) => {
    btn.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.keyCode === 229) {
          e.stopPropagation();
          if (e.repeat && !e.isComposing && e.keyCode !== 229) {
            e.preventDefault();
          }
        }
      },
      { signal: ac.signal },
    );
  };

  const host = doc.createElement('div');
  host.id = DRAWER_ENTRY_ID;
  host.setAttribute(DRAWER_OWNER_ATTR, '1');
  host.className = 'inline-drawer';

  const initialState = controller.getState();
  const autoExpand = initialState.mode !== 'normal';

  const header = doc.createElement('div');
  header.className = 'inline-drawer-toggle inline-drawer-header';
  header.setAttribute('aria-expanded', autoExpand ? 'true' : 'false');
  header.setAttribute('aria-controls', DRAWER_CONTENT_ID);

  const titleWrap = doc.createElement('span');
  titleWrap.className = 'st-lb-drawer-head-main';

  const title = doc.createElement('b');
  title.textContent = `⛵ ${LIGHTBOAT_META.displayName}`;

  const statusBadge = doc.createElement('span');
  statusBadge.className = 'st-lb-drawer-status';

  titleWrap.append(title, statusBadge);

  const icon = doc.createElement('div');
  icon.className = autoExpand
    ? 'inline-drawer-icon fa-solid fa-circle-chevron-up up'
    : 'inline-drawer-icon fa-solid fa-circle-chevron-down down';

  header.append(titleWrap, icon);

  const content = doc.createElement('div');
  content.id = DRAWER_CONTENT_ID;
  content.className = 'inline-drawer-content';
  if (autoExpand) {
    content.style.display = 'block';
  }

  // 可信点击可在 header 与 document 委托之间执行微任务。下一任务才读宿主最终图标。
  icon.setAttribute('aria-controls', content.id);
  const syncAria = () => {
    const value = icon.classList.contains('up') ? 'true' : 'false';
    for (const node of [header, icon]) {
      if (node.getAttribute('aria-expanded') !== value) node.setAttribute('aria-expanded', value);
    }
  };
  syncAria();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const syncAriaLater = () => {
    clearTimeout(timer);
    timer = setTimeout(syncAria, 0);
  };
  ac.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  header.addEventListener('click', syncAriaLater, { signal: ac.signal });
  icon.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 229) {
        if (e.isComposing || e.keyCode === 229 || e.repeat) {
          e.stopPropagation();
          if (e.repeat && !e.isComposing && e.keyCode !== 229) e.preventDefault();
          return;
        }
        syncAriaLater();
      }
    },
    { signal: ac.signal },
  );

  const inner = doc.createElement('div');
  inner.className = 'st-lb-drawer-body';
  inner.setAttribute('role', 'region');
  inner.setAttribute('aria-label', `${LIGHTBOAT_META.displayName}扩展入口`);

  const summaryLine = doc.createElement('div');
  summaryLine.className = 'st-lb-drawer-summary';

  const actionsRow = doc.createElement('div');
  actionsRow.className = 'st-lb-drawer-actions';

  const openBtn = doc.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'menu_button st-lb-drawer-btn';
  openBtn.textContent = '打开轻舟面板';
  guardEnter(openBtn);

  let openBusy = false;
  openBtn.addEventListener(
    'click',
    () => {
      if (openBusy || openBtn.hidden || openBtn.disabled) return;
      openBusy = true;
      try {
        onOpenPanel(openBtn);
      } finally {
        queueMicrotask(() => {
          openBusy = false;
        });
      }
    },
    { signal: ac.signal },
  );

  const safeBtn = doc.createElement('button');
  safeBtn.type = 'button';
  safeBtn.className = 'menu_button st-lb-drawer-btn';
  guardEnter(safeBtn);

  const confirmBar = doc.createElement('div');
  confirmBar.className = 'st-lb-drawer-confirm';
  confirmBar.setAttribute('role', 'region');
  confirmBar.setAttribute('aria-label', '安全直通确认');

  const confirmMsg = doc.createElement('span');
  confirmMsg.className = 'st-lb-drawer-confirm-text';
  confirmMsg.textContent = '确认立即停用本页全部轻舟业务功能，并尝试向宿主请求保存安全直通标记？';

  const confirmBtns = doc.createElement('div');
  confirmBtns.className = 'st-lb-drawer-actions';

  const confirmCancelBtn = doc.createElement('button');
  confirmCancelBtn.type = 'button';
  confirmCancelBtn.className = 'menu_button st-lb-drawer-btn';
  confirmCancelBtn.textContent = '取消';
  guardEnter(confirmCancelBtn);

  const confirmOkBtn = doc.createElement('button');
  confirmOkBtn.type = 'button';
  confirmOkBtn.className = 'menu_button st-lb-drawer-btn st-lb-drawer-btn-danger';
  confirmOkBtn.textContent = '确认进入安全直通';
  guardEnter(confirmOkBtn);

  confirmBtns.append(confirmCancelBtn, confirmOkBtn);
  confirmBar.append(confirmMsg, confirmBtns);

  const notice = doc.createElement('div');
  notice.className = 'st-lb-drawer-notice';
  notice.setAttribute('role', 'status');
  notice.tabIndex = -1;

  let prevNoticeText: string | null = null;
  let prevNoticeTone: 'info' | 'danger' | null = null;
  const setNotice = (text: string | null, tone: 'info' | 'danger' = 'info') => {
    if (text === prevNoticeText && (text === null || tone === prevNoticeTone)) return;
    prevNoticeText = text;
    prevNoticeTone = text === null ? null : tone;
    if (!text) {
      notice.removeAttribute('data-show');
      notice.textContent = '';
      return;
    }
    notice.textContent = text;
    notice.setAttribute('data-tone', tone);
    notice.setAttribute('data-show', '1');
  };

  let safeBusy = false;
  confirmCancelBtn.addEventListener(
    'click',
    () => {
      confirmBar.removeAttribute('data-open');
      safeBtn.focus();
    },
    { signal: ac.signal },
  );

  confirmOkBtn.addEventListener(
    'click',
    async () => {
      if (safeBusy || controller.actions.kind !== 'business') return;
      safeBusy = true;
      confirmOkBtn.disabled = true;
      confirmCancelBtn.disabled = true;
      setNotice(null);
      try {
        if (entryService) await entryService.enterSafeMode();
        else await controller.actions.setPersistedSafeMode(true);
      } finally {
        safeBusy = false;
        confirmOkBtn.disabled = false;
        confirmCancelBtn.disabled = false;
        confirmBar.removeAttribute('data-open');
      }
    },
    { signal: ac.signal },
  );

  safeBtn.addEventListener(
    'click',
    async () => {
      if (safeBusy) return;
      const acts = controller.actions;
      if (acts.kind === 'business') {
        const isOpen = confirmBar.getAttribute('data-open') === '1';
        if (isOpen) confirmBar.removeAttribute('data-open');
        else confirmBar.setAttribute('data-open', '1');
        return;
      }
      if (acts.kind === 'persisted_recovery') {
        safeBusy = true;
        safeBtn.disabled = true;
        setNotice(null);
        try {
          const res = await acts.exitAndReloadRequired();
          if (res.ok && res.persistenceStatus === 'save_requested_debounced') {
            setNotice('已清除本页直通标记并请求宿主防抖保存，请手动刷新页面核对。', 'info');
          } else if (!res.ok) {
            setNotice(`退出安全直通失败（宿主保存被拒）：${formatErrorText(res.error)}`, 'danger');
          }
        } finally {
          safeBusy = false;
          safeBtn.disabled = false;
        }
      }
    },
    { signal: ac.signal },
  );

  let latestSummary: EntrySummary | null = null;
  let prevMode: LightBoatState['mode'] | null = null;
  let prevStatusText = '';
  let prevStatusWarn: boolean | null = null;
  let prevSummaryText = '';
  let prevOpenVisible: boolean | null = null;
  let prevSafeText = '';
  let prevSafeDisabled: boolean | null = null;

  const ensureExpandedForRecovery = () => {
    if (!icon.classList.contains('up')) {
      icon.classList.remove('fa-circle-chevron-down', 'down');
      icon.classList.add('fa-circle-chevron-up', 'up');
    }
    if (content.style.display !== 'block') {
      content.style.display = 'block';
    }
    syncAria();
  };

  const renderState = (st: LightBoatState) => {
    const enteredNonNormal = prevMode === 'normal' && st.mode !== 'normal';
    prevMode = st.mode;

    const info = statusText(st, latestSummary);
    if (info.text !== prevStatusText) {
      prevStatusText = info.text;
      statusBadge.textContent = info.text;
    }
    if (info.warn !== prevStatusWarn) {
      prevStatusWarn = info.warn;
      if (info.warn) statusBadge.setAttribute('data-warn', '1');
      else statusBadge.removeAttribute('data-warn');
    }

    const showOpen = st.mode === 'normal';
    if (showOpen !== prevOpenVisible) {
      prevOpenVisible = showOpen;
      openBtn.hidden = !showOpen;
      openBtn.disabled = !showOpen;
      openBtn.style.display = showOpen ? '' : 'none';
    }

    let nextSummary = '';
    let nextSafeText = '';
    let nextSafeDisabled = false;

    if (st.mode === 'normal') {
      const p = st.fluidity.perf;
      const remind = latestSummary?.archiveReminderCount ?? st.context.archive.reminderCount;
      const remindPart = remind > 0 ? ` · 可归档 ${remind} 条` : '';
      nextSummary = `v${LIGHTBOAT_META.version} · 性能档位：${presetLabel(p.preferences.perfPreset)}${remindPart} · 流畅性能 / 藏楼 / 字体 / 存储清理`;
      nextSafeText = '安全直通';
      nextSafeDisabled = false;
    } else if (st.mode === 'persisted_safe') {
      ensureExpandedForRecovery();
      confirmBar.removeAttribute('data-open');
      nextSummary = `v${LIGHTBOAT_META.version} · 已进入安全直通，全部业务模块已停用`;
      nextSafeText = '退出直通（需重载）';
      nextSafeDisabled = false;
      const pInfo = formatPersistence(st.persistenceStatus);
      setNotice(
        `${pInfo.title}：${pInfo.detail}`,
        st.persistenceStatus === 'save_rejected_page_only' ? 'danger' : 'info',
      );
    } else {
      ensureExpandedForRecovery();
      confirmBar.removeAttribute('data-open');
      nextSummary = `v${LIGHTBOAT_META.version} · 安全只读保护态`;
      nextSafeText = '安全直通已锁定';
      nextSafeDisabled = true;
    }

    if (nextSummary !== prevSummaryText) {
      prevSummaryText = nextSummary;
      summaryLine.textContent = nextSummary;
    }
    if (nextSafeText !== prevSafeText) {
      prevSafeText = nextSafeText;
      safeBtn.textContent = nextSafeText;
    }
    if (nextSafeDisabled !== prevSafeDisabled) {
      prevSafeDisabled = nextSafeDisabled;
      safeBtn.disabled = nextSafeDisabled;
    }

    // 页内切入安全直通后将焦点移交至可操作的恢复入口（防焦点滞留已撤入口或跌落 BODY，P1-05）
    if (enteredNonNormal && host.isConnected) {
      if (!safeBtn.disabled) safeBtn.focus();
      else notice.focus();
    }
  };

  const unsubSummary = entryService
    ? entryService.subscribeEntrySummary((summary) => {
        latestSummary = summary;
        renderState(controller.getState());
      })
    : () => {};

  renderState(controller.getState());
  const unsubState = controller.subscribe(renderState);

  actionsRow.append(openBtn, safeBtn);
  inner.append(summaryLine, actionsRow, confirmBar, notice);
  content.append(inner);
  if (styleElement) host.append(styleElement);
  host.append(header, content);
  container.appendChild(host);

  return {
    element: host,
    unmount() {
      ac.abort();
      unsubSummary();
      unsubState();
      if (host.getAttribute(DRAWER_OWNER_ATTR) === '1' && host.isConnected) {
        host.remove();
      }
    },
  };
}
