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
  if (el.hasAttribute('disabled')) return false;
  if (typeof el.focus !== 'function') return false;
  const style = el.ownerDocument.defaultView?.getComputedStyle(el);
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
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
  let restoreSpec: RestoreFocusTarget = null;
  let layerHandlers: {
    readonly focusActiveLayer: () => void;
    readonly handleExternalEscape: () => void;
    readonly enforceTopmostFocus: (target: Node | null) => void;
  } | null = null;

  const applyThemeAndViewport = (metrics: ViewportMetrics) => {
    if (!hostEl) return;
    const themeVars = themeToCssVars(resolveHostTheme(win, doc));
    for (const [k, v] of Object.entries(themeVars)) {
      hostEl.style.setProperty(k, v);
    }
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

    const existing = doc.getElementById(MODAL_HOST_ID);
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
