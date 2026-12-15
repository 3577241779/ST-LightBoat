import { scopedElement } from '../adapters/st/roots';
import { h, render } from 'preact';
import type { LightBoatController } from '../types/contract';
import { LIGHTBOAT_META } from '../types/contract';
import { App } from './App';
import { LIGHTBOAT_SHADOW_CSS } from './styles';
import {
  measureViewport,
  resolveHostTheme,
  subscribeViewport,
  themeToCssVars,
  type ViewportMetrics,
} from './viewport';

const MODAL_HOST_ID = `${LIGHTBOAT_META.prefix}-modal-host`;
const OWNER_ATTR = `data-${LIGHTBOAT_META.prefix}-owner`;

export type RestoreFocusTarget = HTMLElement | (() => HTMLElement | null) | null;

export interface ShadowPanelHandle {
  open(restoreTarget?: RestoreFocusTarget): void;
  close(): void;
  isOpen(): boolean;
  destroy(): void;
}

function isFocusableVisible(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if (el.hidden || el.hasAttribute('disabled')) return false;
  if (typeof el.focus !== 'function') return false;
  const view = el.ownerDocument.defaultView;
  let cur: HTMLElement | null = el;
  while (cur) {
    if (cur.hidden || (cur as HTMLElement & { inert?: boolean }).inert) return false;
    const style = view?.getComputedStyle(cur);
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    cur = cur.parentElement;
  }
  const hasLayout =
    Boolean(view && view.innerWidth > 0) &&
    typeof el.getBoundingClientRect === 'function' &&
    el.ownerDocument.body.getBoundingClientRect().width > 0;
  if (hasLayout) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
  }
  return true;
}

export function createShadowPanelHost(
  controller: LightBoatController,
  win: Window = window,
  doc: Document = document,
): ShadowPanelHandle {
  let opened = false;
  let destroyed = false;
  let hostEl: HTMLDivElement | null = null;
  let shadowRoot: ShadowRoot | null = null;
  let mountRoot: HTMLDivElement | null = null;
  let probeEl: HTMLDivElement | null = null;
  let unsubscribeViewport: (() => void) | null = null;
  let unsubscribeController: (() => void) | null = null;
  let lastMetrics: ViewportMetrics | null = null;
  let restoreSpec: RestoreFocusTarget = null;
  let layerHandlers: {
    readonly focusActiveLayer: () => void;
    readonly handleExternalEscape: () => void;
    readonly enforceTopmostFocus: (target: Node | null) => void;
  } | null = null;

  const currentThemeMode = () => {
    const st = controller.getState();
    return st.mode === 'normal' ? st.fluidity.perf.preferences.themeMode : 'auto';
  };

  const applyThemeAndViewport = (metrics: ViewportMetrics) => {
    if (!hostEl) return;
    lastMetrics = metrics;
    const mode = currentThemeMode();
    const resolved = resolveHostTheme(win, doc, mode);
    const themeVars = themeToCssVars(resolved);
    for (const [k, v] of Object.entries(themeVars)) {
      hostEl.style.setProperty(k, v);
    }
    hostEl.setAttribute('data-theme-mode', resolved.mode);
    hostEl.setAttribute('data-theme-tone', resolved.tone);
    hostEl.style.setProperty('--lb-vw', `${metrics.width}px`);
    hostEl.style.setProperty('--lb-vh', `${metrics.height}px`);
    hostEl.style.setProperty('--lb-top', `${metrics.offsetTop}px`);
    hostEl.style.setProperty('--lb-left', `${metrics.offsetLeft}px`);
    hostEl.style.setProperty('--lb-inv-sx', String(metrics.invScaleX));
    hostEl.style.setProperty('--lb-inv-sy', String(metrics.invScaleY));
    if (metrics.reducedMotion) {
      hostEl.setAttribute('data-reduced-motion', '1');
    } else {
      hostEl.removeAttribute('data-reduced-motion');
    }
  };

  // 面板打开期护栏：拦截逃逸到宿主的焦点，并在同根内强制焦点停留在最顶层弹层（P1-04）
  let redirectingFocus = false;
  const guardFocus = (fn: () => void) => {
    if (redirectingFocus) return;
    redirectingFocus = true;
    try {
      fn();
    } finally {
      redirectingFocus = false;
    }
  };

  const onDocFocusIn = (e: FocusEvent) => {
    if (!opened || !hostEl) return;
    const target = e.target as Node | null;
    if (target && (target === hostEl || hostEl.contains(target))) return;
    guardFocus(() => layerHandlers?.focusActiveLayer());
  };

  const onShadowFocusIn = (e: FocusEvent) => {
    if (!opened) return;
    guardFocus(() => layerHandlers?.enforceTopmostFocus(e.target as Node | null));
  };

  // 面板打开期兜底：当焦点短暂跌落至宿主 BODY/HTML/null 时，
  // 拦截 Esc、Tab 及宿主生成快捷键（Ctrl/Meta/Alt+Enter），保留真实上层宿主弹窗与 IME 处理权（P1-04）
  const onExternalKeyDown = (e: KeyboardEvent) => {
    if (!opened || !hostEl) return;
    if (e.isComposing || e.keyCode === 229) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    const insidePanel = path.includes(hostEl) || e.target === hostEl;
    if (insidePanel) return;

    const active = doc.activeElement;
    const lostToBody =
      !active ||
      active === doc.body ||
      active === doc.documentElement ||
      (active === hostEl && !shadowRoot?.activeElement);

    if (e.key === 'Escape' && lostToBody) {
      e.preventDefault();
      e.stopImmediatePropagation();
      layerHandlers?.handleExternalEscape();
      return;
    }

    if (lostToBody && (e.key === 'Tab' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.altKey)))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      guardFocus(() => layerHandlers?.focusActiveLayer());
    }
  };

  const renderApp = (metrics: ViewportMetrics) => {
    if (!mountRoot || !shadowRoot || !opened) return;
    applyThemeAndViewport(metrics);
    render(
      h(App, {
        controller,
        viewport: metrics,
        shadowRoot,
        onClose: close,
        registerLayerHandlers: (handlers) => {
          layerHandlers = handlers;
        },
      }),
      mountRoot,
    );
  };

  const open = (explicitRestore?: RestoreFocusTarget) => {
    if (destroyed || opened) return;

    const existing = scopedElement(doc, MODAL_HOST_ID);
    if (existing && existing.getAttribute(OWNER_ATTR) !== '1') {
      // 撞名非轻舟节点：拒绝接管，不改动外部 DOM（R6）
      return;
    }
    if (existing) existing.remove();

    if (explicitRestore !== undefined) {
      restoreSpec = explicitRestore;
    } else {
      let active: Element | null = doc.activeElement;
      while (active && active.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
      }
      restoreSpec =
        active && typeof (active as HTMLElement).focus === 'function' ? (active as HTMLElement) : null;
    }

    const host = doc.createElement('div');
    host.id = MODAL_HOST_ID;
    host.setAttribute(OWNER_ATTR, '1');

    const shadow = host.attachShadow({ mode: 'open' });
    const style = doc.createElement('style');
    style.textContent = LIGHTBOAT_SHADOW_CSS;

    // 同包含块无交互测量探针，一次性精确捕获任意祖先叠加变换与独立 translate/scale（P1-06）
    const probe = doc.createElement('div');
    probe.className = 'lb-vp-probe';
    probe.setAttribute('aria-hidden', 'true');

    const root = doc.createElement('div');
    root.className = 'lb-mount-root';

    shadow.appendChild(style);
    shadow.appendChild(probe);
    shadow.appendChild(root);

    const targetParent = doc.body ?? doc.documentElement;
    if (!targetParent) return;
    targetParent.appendChild(host);

    hostEl = host;
    shadowRoot = shadow;
    mountRoot = root;
    probeEl = probe;
    opened = true;

    doc.addEventListener('focusin', onDocFocusIn, true);
    shadow.addEventListener('focusin', onShadowFocusIn as EventListener, true);
    win.addEventListener('keydown', onExternalKeyDown, true);

    const initial = measureViewport(win, doc, probe);
    renderApp(initial);
    unsubscribeViewport = subscribeViewport((metrics) => renderApp(metrics), win, doc, probe);
    let lastAppliedTheme = currentThemeMode();
    unsubscribeController = controller.subscribe((next) => {
      const nextTheme = next.mode === 'normal' ? next.fluidity.perf.preferences.themeMode : 'auto';
      if (nextTheme !== lastAppliedTheme && lastMetrics) {
        lastAppliedTheme = nextTheme;
        applyThemeAndViewport(lastMetrics);
      }
    });
  };

  const close = () => {
    if (!opened) return;
    opened = false;

    doc.removeEventListener('focusin', onDocFocusIn, true);
    shadowRoot?.removeEventListener('focusin', onShadowFocusIn as EventListener, true);
    win.removeEventListener('keydown', onExternalKeyDown, true);

    if (unsubscribeViewport) {
      unsubscribeViewport();
      unsubscribeViewport = null;
    }
    if (unsubscribeController) {
      unsubscribeController();
      unsubscribeController = null;
    }
    lastMetrics = null;

    if (mountRoot) {
      render(null, mountRoot);
    }

    if (hostEl && hostEl.getAttribute(OWNER_ATTR) === '1' && hostEl.isConnected) {
      hostEl.remove();
    }

    hostEl = null;
    shadowRoot = null;
    mountRoot = null;
    probeEl = null;
    layerHandlers = null;

    const spec = restoreSpec;
    restoreSpec = null;
    const candidate = typeof spec === 'function' ? spec() : spec;
    if (isFocusableVisible(candidate)) {
      candidate.focus();
      if (doc.activeElement === candidate) return;
    }
    // 触发源因宿主收起扩展抽屉而不可见时，回退至真实扩展顶栏或魔棒按钮，杜绝掉回 BODY（P1-04）
    const extBtn = scopedElement(doc, 'extensions-settings-button');
    if (extBtn instanceof HTMLElement) {
      // ST 的 .drawer-toggle 只是外层 div，a11y.js 给内部图标设置 tabindex。
      for (const toggle of [
        extBtn.querySelector<HTMLElement>(':scope > .drawer-toggle > .drawer-icon'),
        extBtn.querySelector<HTMLElement>(':scope > .drawer-toggle, :scope > button'),
        extBtn,
      ]) {
        if (!isFocusableVisible(toggle)) continue;
        toggle.focus();
        if (doc.activeElement === toggle) return;
      }
    }
    const wandBtn = scopedElement(doc, 'extensionsMenuButton');
    if (wandBtn instanceof HTMLElement && isFocusableVisible(wandBtn)) {
      wandBtn.focus();
    }
  };

  const destroy = () => {
    if (destroyed) return;
    close();
    destroyed = true;
  };

  return {
    open,
    close,
    isOpen: () => opened,
    destroy,
  };
}
