import type { LightBoatController, LightBoatState } from '../types/contract';
import { LIGHTBOAT_META } from '../types/contract';
import { formatError, formatPersistenceStatus } from './copy';
import type { ShadowPanelHandle } from './shadowHost';
import { resolveHostTheme, themeToCssVars } from './viewport';

export const ENTRY_CARD_ID = `${LIGHTBOAT_META.prefix}-entry-card`;
export const WAND_ITEM_ID = `${LIGHTBOAT_META.prefix}-wand-item`;
export const OWNER_ATTR = `data-${LIGHTBOAT_META.prefix}-owner`;

export interface MountEntriesOptions {
  readonly controller: LightBoatController;
  readonly panel: ShadowPanelHandle;
  readonly doc?: Document;
  readonly win?: Window;
}

export interface MountedEntriesHandle {
  readonly settingsCardMounted: boolean;
  readonly wandItemMounted: boolean;
  unmount(): void;
}

function modeBadgeInfo(state: LightBoatState): { readonly label: string; readonly warn: boolean } {
  switch (state.mode) {
    case 'normal':
      return { label: '运行中', warn: false };
    case 'persisted_safe':
      return {
        label: state.persistenceStatus === 'save_rejected_page_only' ? '安全直通（仅本页）' : '安全直通',
        warn: true,
      };
    case 'url_forced_safe':
      return { label: 'URL 强制直通', warn: true };
    case 'config_safe':
      return { label: '配置只读保护', warn: true };
    case 'destroyed':
      return { label: '已停止', warn: true };
  }
}

export function mountLightBoatEntries(options: MountEntriesOptions): MountedEntriesHandle {
  const { controller, panel, doc = document, win = window } = options;
  const cleanups: Array<() => void> = [];

  let settingsCardMounted = false;
  let wandItemMounted = false;

  const rollback = () => {
    while (cleanups.length > 0) {
      try {
        cleanups.pop()?.();
      } catch {
        // 忽略单项清理异常，确保全部已挂载资源释放
      }
    }
  };

  // 1. 扩展设置页入口卡（主锚点 #extensions_settings2，回退 #extensions_settings）
  const settingsContainer =
    doc.getElementById('extensions_settings2') ?? doc.getElementById('extensions_settings');

  if (settingsContainer && settingsContainer.isConnected) {
    const existing = doc.getElementById(ENTRY_CARD_ID);
    if (!existing || existing.getAttribute(OWNER_ATTR) === '1') {
      try {
        if (existing) existing.remove();

        const host = doc.createElement('div');
      host.id = ENTRY_CARD_ID;
      host.setAttribute(OWNER_ATTR, '1');

      const syncTheme = () => {
        const theme = themeToCssVars(resolveHostTheme(win, doc));
        for (const [k, v] of Object.entries(theme)) {
          host.style.setProperty(k, v);
        }
      };
      syncTheme();

      const shadow = host.attachShadow({ mode: 'open' });
      const style = doc.createElement('style');
      style.textContent = `
        :host {
          display: block;
          margin: 8px 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
        }
        * { box-sizing: border-box; }
        .card {
          background: var(--lb-surface, #111622);
          color: var(--lb-text, #f1f5f9);
          border: 1px solid var(--lb-border, #334155);
          border-radius: 12px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .title {
          font-size: 14px;
          font-weight: 700;
          color: var(--lb-text, #f1f5f9);
        }
        .badge {
          font-size: 11.5px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: var(--lb-accent-soft, #102a43);
          color: var(--lb-accent, #38bdf8);
        }
        .badge[data-warn="1"] {
          background: var(--lb-warn-soft, #332508);
          color: var(--lb-warn, #fcd34d);
        }
        .desc {
          margin: 0;
          font-size: 12px;
          color: var(--lb-muted, #9fb0c7);
          line-height: 1.5;
        }
        .actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .btn {
          appearance: none;
          flex: 1 1 130px;
          min-height: 44px;
          padding: 0 12px;
          border-radius: 10px;
          border: 1px solid var(--lb-border, #334155);
          background: var(--lb-card-alt, #0f1522);
          color: var(--lb-text, #f1f5f9);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .btn.primary {
          border-color: var(--lb-accent, #38bdf8);
          background: var(--lb-accent, #38bdf8);
          color: var(--lb-accent-text, #062033);
          font-weight: 700;
        }
        .btn.danger {
          border-color: var(--lb-danger, #fda4af);
          background: var(--lb-danger-soft, #3b101b);
          color: var(--lb-danger, #fda4af);
        }
        .btn:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }
        .btn:focus-visible {
          outline: 2px solid var(--lb-accent, #38bdf8);
          outline-offset: 2px;
        }
        .confirm-bar {
          display: none;
          flex-direction: column;
          gap: 8px;
          padding: 10px;
          border-radius: 10px;
          border: 1px solid var(--lb-warn, #fcd34d);
          background: var(--lb-warn-soft, #332508);
          color: var(--lb-text, #f1f5f9);
          font-size: 12px;
          line-height: 1.5;
        }
        .confirm-bar[data-open="1"] {
          display: flex;
        }
        .notice {
          display: none;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.5;
          border: 1px solid var(--lb-border, #334155);
          background: var(--lb-card-alt, #0f1522);
          color: var(--lb-text, #f1f5f9);
        }
        .notice[data-show="1"] {
          display: block;
        }
        .notice[data-tone="danger"] {
          border-color: var(--lb-danger, #fda4af);
          background: var(--lb-danger-soft, #3b101b);
        }
      `;

      const card = doc.createElement('div');
      card.className = 'card';
      card.setAttribute('role', 'region');
      card.setAttribute('aria-label', `${LIGHTBOAT_META.displayName}扩展入口`);

      const head = doc.createElement('div');
      head.className = 'head';

      const title = doc.createElement('span');
      title.className = 'title';
      title.textContent = `⛵ ${LIGHTBOAT_META.displayName} v${LIGHTBOAT_META.version}`;

      const badge = doc.createElement('span');
      badge.className = 'badge';

      const desc = doc.createElement('p');
      desc.className = 'desc';
      desc.textContent = '流畅减绘 · 藏楼整理 · 安心字体 · 存储体检（纯前端只读体检与零宿主改写）';

      const actionsRow = doc.createElement('div');
      actionsRow.className = 'actions';

      const openBtn = doc.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn primary';
      openBtn.textContent = '打开轻舟面板';
      openBtn.addEventListener('click', () => {
        syncTheme();
        panel.open(openBtn);
      });

      // rev4 双控件要求：独立于主面板的安全直通入口（P1-10）
      const safeBtn = doc.createElement('button');
      safeBtn.type = 'button';
      safeBtn.className = 'btn';

      const confirmBar = doc.createElement('div');
      confirmBar.className = 'confirm-bar';
      confirmBar.setAttribute('role', 'region');
      confirmBar.setAttribute('aria-label', '安全直通确认');

      const confirmMsg = doc.createElement('span');
      confirmMsg.textContent = '确认立即停用本页全部轻舟业务功能，并尝试向宿主请求保存安全直通标记？';

      const confirmBtns = doc.createElement('div');
      confirmBtns.className = 'actions';

      const confirmCancelBtn = doc.createElement('button');
      confirmCancelBtn.type = 'button';
      confirmCancelBtn.className = 'btn';
      confirmCancelBtn.textContent = '取消';

      const confirmOkBtn = doc.createElement('button');
      confirmOkBtn.type = 'button';
      confirmOkBtn.className = 'btn danger';
      confirmOkBtn.textContent = '确认进入安全直通';

      confirmBtns.appendChild(confirmCancelBtn);
      confirmBtns.appendChild(confirmOkBtn);
      confirmBar.appendChild(confirmMsg);
      confirmBar.appendChild(confirmBtns);

      const notice = doc.createElement('div');
      notice.className = 'notice';
      notice.setAttribute('role', 'status');

      let safeBusy = false;

      const setNotice = (text: string | null, tone: 'info' | 'danger' = 'info') => {
        if (!text) {
          notice.removeAttribute('data-show');
          notice.textContent = '';
          return;
        }
        notice.textContent = text;
        notice.setAttribute('data-tone', tone);
        notice.setAttribute('data-show', '1');
      };

      confirmCancelBtn.addEventListener('click', () => {
        confirmBar.removeAttribute('data-open');
        safeBtn.focus();
      });

      confirmOkBtn.addEventListener('click', async () => {
        if (safeBusy || controller.actions.kind !== 'business') return;
        safeBusy = true;
        confirmOkBtn.disabled = true;
        confirmCancelBtn.disabled = true;
        setNotice(null);
        try {
          await controller.actions.setPersistedSafeMode(true);
        } finally {
          safeBusy = false;
          confirmOkBtn.disabled = false;
          confirmCancelBtn.disabled = false;
          confirmBar.removeAttribute('data-open');
        }
      });

      safeBtn.addEventListener('click', async () => {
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
              setNotice(`退出安全直通失败（宿主保存被拒）：${formatError(res.error)}`, 'danger');
            }
          } finally {
            safeBusy = false;
            safeBtn.disabled = false;
          }
        }
      });

      const syncState = (st: LightBoatState) => {
        syncTheme();
        const info = modeBadgeInfo(st);
        badge.textContent = info.label;
        if (info.warn) badge.setAttribute('data-warn', '1');
        else badge.removeAttribute('data-warn');

        if (st.mode === 'normal') {
          safeBtn.textContent = '安全直通';
          safeBtn.disabled = false;
        } else if (st.mode === 'persisted_safe') {
          confirmBar.removeAttribute('data-open');
          safeBtn.textContent = '退出直通（需重载）';
          safeBtn.disabled = false;
          const pInfo = formatPersistenceStatus(st.persistenceStatus);
          setNotice(
            `${pInfo.title}：${pInfo.detail}`,
            st.persistenceStatus === 'save_rejected_page_only' ? 'danger' : 'info',
          );
        } else {
          confirmBar.removeAttribute('data-open');
          safeBtn.textContent = '安全直通已锁定';
          safeBtn.disabled = true;
        }
      };

      syncState(controller.getState());
      const unsub = controller.subscribe(syncState);
      cleanups.push(() => {
        unsub();
        if (host.getAttribute(OWNER_ATTR) === '1' && host.isConnected) {
          host.remove();
        }
      });

      actionsRow.appendChild(openBtn);
      actionsRow.appendChild(safeBtn);
      head.appendChild(title);
      head.appendChild(badge);
      card.appendChild(head);
      card.appendChild(desc);
      card.appendChild(actionsRow);
      card.appendChild(confirmBar);
      card.appendChild(notice);
      shadow.appendChild(style);
      shadow.appendChild(card);

      settingsContainer.appendChild(host);
      settingsCardMounted = true;
      } catch (err) {
        rollback();
        throw err;
      }
    }
  }

  // 2. 扩展魔棒菜单项（#extensionsMenu；失败静默降级，绝不影响设置卡与活动控制器，P1-11）
  const wandMenu = doc.getElementById('extensionsMenu');
  if (wandMenu && wandMenu.isConnected) {
    const existingWand = doc.getElementById(WAND_ITEM_ID);
    if (!existingWand || existingWand.getAttribute(OWNER_ATTR) === '1') {
      try {
        if (existingWand) existingWand.remove();

        const item = doc.createElement('div');
        item.id = WAND_ITEM_ID;
        item.setAttribute(OWNER_ATTR, '1');
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.setAttribute('role', 'button');
        item.tabIndex = 0;
        item.style.minHeight = '44px';
        item.style.display = 'flex';
        item.style.alignItems = 'center';

        const label = doc.createElement('span');
        label.textContent = `⛵ ${LIGHTBOAT_META.displayName}`;
        item.appendChild(label);

        const resolveWandRestore = (): HTMLElement | null => {
          const st = win.getComputedStyle(item);
          const menuSt = wandMenu.isConnected ? win.getComputedStyle(wandMenu) : null;
          const visible =
            item.isConnected &&
            st.display !== 'none' &&
            st.visibility !== 'hidden' &&
            (!menuSt || (menuSt.display !== 'none' && menuSt.visibility !== 'hidden'));
          if (visible) return item;
          const wandBtn = doc.getElementById('extensionsMenuButton');
          return wandBtn instanceof HTMLElement ? wandBtn : null;
        };

        const trigger = () => panel.open(resolveWandRestore);
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            panel.open(resolveWandRestore);
          }
        };

        item.addEventListener('click', trigger);
        item.addEventListener('keydown', onKeyDown);

        wandMenu.appendChild(item);
        wandItemMounted = true;

        cleanups.push(() => {
          item.removeEventListener('click', trigger);
          item.removeEventListener('keydown', onKeyDown);
          if (item.getAttribute(OWNER_ATTR) === '1' && item.isConnected) {
            item.remove();
          }
        });
      } catch {
        // 魔棒菜单挂载受阻时静默降级，保留设置页入口卡正常工作
        wandItemMounted = false;
      }
    }
  }

  return {
    settingsCardMounted,
    wandItemMounted,
    unmount: rollback,
  };
}
