import { settingsRoot, scopedElement } from '../adapters/st/roots';
import type { EntryService } from '../types/perfPorts';
export { createEntryService } from '../core/entryService';
import type { LightBoatController, LightBoatState } from '../types/contract';
import { LIGHTBOAT_META } from '../types/contract';
import { formatError, formatPersistenceStatus } from './copy';
import { DRAWER_ENTRY_ID, DRAWER_OWNER_ATTR, mountNativeDrawerEntry } from './drawerEntry';
import type { ShadowPanelHandle } from './shadowHost';

export const ENTRY_CARD_ID = DRAWER_ENTRY_ID;
export const WAND_ITEM_ID = `${LIGHTBOAT_META.prefix}-wand-item`;
export const OWNER_ATTR = DRAWER_OWNER_ATTR;

export interface MountEntriesOptions {
  readonly controller: LightBoatController;
  readonly panel: ShadowPanelHandle | EntryService;
  readonly doc?: Document;
  readonly win?: Window;
}

export interface MountedEntriesHandle {
  readonly settingsCardMounted: boolean;
  readonly wandItemMounted: boolean;
  unmount(): void;
}

const DRAWER_SCOPED_CSS = `
#${DRAWER_ENTRY_ID} > .inline-drawer-toggle.inline-drawer-header {
  min-block-size: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}
#${DRAWER_ENTRY_ID} > .inline-drawer-toggle.inline-drawer-header > .inline-drawer-icon {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-head-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-status {
  font-size: 11.5px;
  font-weight: 500;
  opacity: 0.85;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-status[data-warn="1"] {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 6px 2px 4px;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-summary {
  font-size: 12px;
  opacity: 0.85;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-btn {
  flex: 1 1 120px;
  min-height: 44px;
  padding: 0 12px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-btn:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-confirm {
  display: none;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-confirm[data-open="1"] {
  display: flex;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-notice {
  display: none;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid currentColor;
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
#${DRAWER_ENTRY_ID} .st-lb-drawer-notice[data-show="1"] {
  display: block;
}
`;

function isAncestorChainVisible(el: HTMLElement, win: Window): boolean {
  if (!el.isConnected || el.hidden || el.hasAttribute('disabled')) return false;
  let cur: HTMLElement | null = el;
  while (cur) {
    if (cur.hidden || (cur as HTMLElement & { inert?: boolean }).inert) return false;
    const st = win.getComputedStyle(cur);
    if (st.display === 'none' || st.visibility === 'hidden') return false;
    cur = cur.parentElement;
  }
  const hasLayout =
    typeof win.innerWidth === 'number' &&
    win.innerWidth > 0 &&
    typeof el.getClientRects === 'function' &&
    el.ownerDocument.body.getBoundingClientRect().width > 0;
  if (hasLayout) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
  }
  return true;
}

export function mountLightBoatEntries(options: MountEntriesOptions): MountedEntriesHandle {
  const { controller, panel, doc = document, win = window } = options;
  const entryService = 'openPanel' in panel ? panel : null;
  const open = (target: Parameters<ShadowPanelHandle['open']>[0]) => {
    if (entryService) void entryService.openPanel(target);
    else (panel as ShadowPanelHandle).open(target);
  };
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

  // 1. 扩展设置页原生 .inline-drawer 折叠入口（主锚点 #extensions_settings2，回退 #extensions_settings）
  const settingsContainer = settingsRoot(doc);
  if (settingsContainer && settingsContainer.isConnected) {
    const existing = settingsContainer.querySelector('#' + ENTRY_CARD_ID);
    if (!existing || existing.getAttribute(OWNER_ATTR) === '1') {
      try {
        if (existing) existing.remove();
        const styleEl = doc.createElement('style');
        styleEl.textContent = DRAWER_SCOPED_CSS;

        const resolveDrawerRestore = (trigger: HTMLElement): HTMLElement | null => {
          if (isAncestorChainVisible(trigger, win)) return trigger;
          // ST 在鼠标点击页面其他区域时可能已折叠扩展抽屉：回退至真实扩展页顶栏开关（P1-04）
          const extBtn = scopedElement(doc, 'extensions-settings-button');
          if (extBtn instanceof HTMLElement) {
            const toggle =
              extBtn.querySelector<HTMLElement>(':scope > .drawer-toggle > .drawer-icon') ??
              extBtn.querySelector<HTMLElement>(':scope > .drawer-toggle, :scope > button') ?? extBtn;
            if (isAncestorChainVisible(toggle, win)) return toggle;
          }
          return null;
        };

        const drawer = mountNativeDrawerEntry({
          container: settingsContainer,
          controller,
          doc,
          entryService,
          onOpenPanel: (btn) => open(() => resolveDrawerRestore(btn)),
          formatPersistence: formatPersistenceStatus,
          formatErrorText: (err) => formatError(err as Parameters<typeof formatError>[0]),
          styleElement: styleEl,
        });
        cleanups.push(() => drawer.unmount());
        settingsCardMounted = true;
      } catch (err) {
        rollback();
        throw err;
      }
    }
  }

  // 2. 扩展魔棒菜单项（#extensionsMenu；失败静默降级；页内进入安全直通时自动撤除防死入口，P1-05/P1-11）
  const wandMenu = scopedElement(doc, 'extensionsMenu');
  if (wandMenu && wandMenu.isConnected && controller.getState().mode === 'normal') {
    const existingWand = wandMenu.querySelector('#' + WAND_ITEM_ID);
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
          if (isAncestorChainVisible(item, win)) return item;
          const wandBtn = scopedElement(doc, 'extensionsMenuButton');
          return wandBtn instanceof HTMLElement && isAncestorChainVisible(wandBtn, win) ? wandBtn : null;
        };

        const trigger = () => {
          if (controller.getState().mode !== 'normal') return;
          open(resolveWandRestore);
        };
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 229) {
            if (e.isComposing || e.keyCode === 229) {
              e.stopPropagation();
              return;
            }
            e.preventDefault();
            e.stopPropagation();
            if (!e.repeat) trigger();
          }
        };

        item.addEventListener('click', trigger);
        item.addEventListener('keydown', onKeyDown);

        wandMenu.appendChild(item);
        wandItemMounted = true;

        let wandRemoved = false;
        const removeWand = () => {
          if (wandRemoved) return;
          wandRemoved = true;
          item.removeEventListener('click', trigger);
          item.removeEventListener('keydown', onKeyDown);
          if (item.getAttribute(OWNER_ATTR) === '1' && item.isConnected) {
            item.remove();
          }
        };

        const unsubWand = controller.subscribe((st: LightBoatState) => {
          if (st.mode !== 'normal') {
            removeWand();
          }
        });

        cleanups.push(() => {
          unsubWand();
          removeWand();
        });
      } catch {
        // 魔棒菜单挂载受阻时静默降级，保留设置页入口正常工作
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
