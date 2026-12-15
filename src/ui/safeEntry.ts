import type { SafeModeRecoveryActions, ExitRecoveryResult } from '../types/contract';
import { settingsRoot } from '../adapters/st/roots';

type Guide =
  | SafeModeRecoveryActions
  | {
      kind: 'config_safe' | 'persisted_safe';
      getRecoveryInstructions(): string;
      exitAndReloadRequired?(): Promise<ExitRecoveryResult>;
    };

// 三种冷启动复用：采用 ST 原生 .inline-drawer 轻量骨架并默认展开，零 Preact、零业务依赖。
export function mountColdSafeRecoveryCard(actions: Guide, doc: Document = document): () => void {
  const column = settingsRoot(doc);
  const host = doc.createElement('div');
  host.id = 'st-lightboat-entry-card';
  if (column?.querySelector('#' + host.id)) return () => {};
  host.dataset['stLightboatOwner'] = '1';
  host.className = 'inline-drawer';

  const ac = new AbortController();
  const label =
    actions.kind === 'url_forced_safe_only'
      ? 'URL 强制安全直通'
      : actions.kind === 'persisted_safe'
        ? '持久安全直通'
        : '配置只读保护';

  // 异常/直通冷壳首次插入前即展开，绝不通过模拟 click 驱动宿主委托；标题保证 >=44px 触控区（P1-07）。
  const header = doc.createElement('div');
  header.className = 'inline-drawer-toggle inline-drawer-header';
  header.setAttribute('aria-expanded', 'true');
  header.setAttribute('aria-controls', 'st-lightboat-drawer-content');
  header.style.cssText =
    'min-block-size:44px;min-height:44px;display:flex;align-items:center;justify-content:space-between;box-sizing:border-box';

  const headLeft = doc.createElement('span');
  headLeft.style.cssText = 'display:inline-flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap';

  const title = doc.createElement('b');
  title.textContent = '⛵ 轻舟';

  const status = doc.createElement('span');
  status.className = 'st-lb-drawer-status';
  status.setAttribute('data-warn', '1');
  status.style.cssText = 'font-size:12px;opacity:.9';
  status.textContent = label;

  headLeft.append(title, status);

  const icon = doc.createElement('div');
  icon.className = 'inline-drawer-icon fa-solid fa-circle-chevron-up up';
  icon.style.cssText = 'min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center';

  header.append(headLeft, icon);

  const content = doc.createElement('div');
  content.id = 'st-lightboat-drawer-content';
  content.className = 'inline-drawer-content';
  content.style.cssText = 'display:block;padding:8px 4px';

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

  const guide = doc.createElement('p');
  guide.setAttribute('role', 'status');
  guide.style.cssText = 'margin:0 0 8px;font-size:12.5px;line-height:1.5';
  guide.textContent = actions.getRecoveryInstructions();
  content.append(guide);

  if (column && actions.kind === 'persisted_safe' && actions.exitAndReloadRequired) {
    const exit = actions.exitAndReloadRequired;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'menu_button';
    button.textContent = '退出直通（需重载）';
    button.style.cssText = 'min-height:44px;padding:0 12px';

    let busy = false;
    button.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.keyCode === 229) {
          e.stopPropagation();
          if (e.repeat && !e.isComposing && e.keyCode !== 229) e.preventDefault();
        }
      },
      { signal: ac.signal },
    );
    button.addEventListener(
      'click',
      async () => {
        if (busy || button.disabled || !host.isConnected || settingsRoot(doc) !== column) return;
        busy = true;
        button.disabled = true;
        try {
          const result = await exit();
          if (host.isConnected) {
            guide.textContent = result.ok ? '已请求宿主保存，重载核对。' : '未确认保存，请检查配置。';
          }
        } finally {
          busy = false;
        }
      },
      { signal: ac.signal },
    );
    content.append(button);
  }

  host.append(header, content);
  // 真实列缺失或多义时仅在 body 提供无写权限的只读恢复说明。
  if (!column) {
    host.style.cssText = 'margin:8px;padding:8px;border:1px solid currentColor;border-radius:8px';
  }
  (column ?? doc.body).append(host);
  return () => {
    ac.abort();
    if (host.dataset['stLightboatOwner'] === '1' && host.isConnected) host.remove();
  };
}
