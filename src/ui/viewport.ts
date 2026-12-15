import { scopedElement } from '../adapters/st/roots';
import type { ThemeMode } from '../types/perfPorts';
import {
  contrastRatio,
  DARK_THEME,
  parseCssColor,
  resolveChameleonTheme,
  themeToCssVars,
  type ParsedRgba,
  type ResolvedThemeTokens,
} from './themeChameleon';
export { contrastRatio, parseCssColor, themeToCssVars, type ParsedRgba, type ResolvedThemeTokens };
/**
 * UI 独占视口、断点、全祖先链变换补偿与宿主主题 WCAG 对比度探测模块
 * （R6 契约：仅由 src/ui/* 使用，核心层绝不监听视口）。
 */

export type ViewportLayoutMode = 'desktop' | 'compact';

export interface ViewportMetrics {
  readonly width: number;
  readonly height: number;
  readonly offsetTop: number;
  readonly offsetLeft: number;
  readonly invScaleX: number;
  readonly invScaleY: number;
  readonly mode: ViewportLayoutMode;
  readonly narrow: boolean;
  readonly short: boolean;
  readonly commandPaletteEligible: boolean;
  readonly reducedMotion: boolean;
}

export interface CommandPalettePointerHints {
  readonly coarsePointer?: boolean;
  readonly canHover?: boolean;
  readonly anyFinePointer?: boolean;
}

/**
 * 唯一无断档断点（rev4 §2.2）：
 * 仅当 vw >= 820 && (vw / vh) >= 1.1 时为 desktop，其余一切（含 1.05 宽高比与竖屏）一律 compact。
 */
export function resolveLayoutMode(width: number, height: number): ViewportLayoutMode {
  if (width >= 820 && height > 0 && width / height >= 1.1) {
    return 'desktop';
  }
  return 'compact';
}

/**
 * 桌面快捷命令面板准入资格（独立于布局模式，P1-04）：
 * 必须同时满足桌面布局、短边 >= 500（排除 844×390 等横屏手机）、且非纯粗指针无悬停设备
 * （保留带鼠标/触控板或 fine 指针的桌面触屏笔记本）。
 */
export function resolveCommandPaletteEligible(
  width: number,
  height: number,
  hints?: CommandPalettePointerHints,
): boolean {
  if (resolveLayoutMode(width, height) !== 'desktop') return false;
  if (Math.min(width, height) < 500) return false;
  if (hints?.coarsePointer && !hints.canHover && !hints.anyFinePointer) return false;
  return true;
}

interface ParsedTransform {
  readonly hasTransform: boolean;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly tx: number;
  readonly ty: number;
}

function parseLengthPx(raw: string | undefined): number {
  if (!raw) return 0;
  const n = Number(raw.trim().replace(/px$/i, ''));
  return Number.isFinite(n) ? n : 0;
}

function parseElementTransform(style: CSSStyleDeclaration | null): ParsedTransform {
  if (!style) return { hasTransform: false, scaleX: 1, scaleY: 1, tx: 0, ty: 0 };

  let hasTransform = false;
  let scaleX = 1;
  let scaleY = 1;
  let tx = 0;
  let ty = 0;

  // 1. 独立 CSS translate 属性（如 translate: 8px 32px）
  const rawTranslate = (style as unknown as { translate?: string }).translate?.trim();
  if (rawTranslate && rawTranslate !== 'none') {
    const parts = rawTranslate.split(/\s+/);
    tx += parseLengthPx(parts[0]);
    ty += parseLengthPx(parts[1]);
    hasTransform = true;
  }

  // 2. 独立 CSS scale 属性（如 scale: 0.85）
  const rawScale = (style as unknown as { scale?: string }).scale?.trim();
  if (rawScale && rawScale !== 'none') {
    const parts = rawScale.split(/\s+/).map(Number);
    const sx = parts[0];
    const sy = parts[1] ?? sx;
    if (sx && Number.isFinite(sx) && sx > 0.01) scaleX *= sx;
    if (sy && Number.isFinite(sy) && sy > 0.01) scaleY *= sy;
    hasTransform = true;
  }

  // 3. 标准 transform 属性
  const raw = style.transform?.trim();
  if (raw && raw !== 'none') {
    hasTransform = true;
    const m2d = /^matrix\(\s*([^)]+)\s*\)$/.exec(raw);
    if (m2d) {
      const nums = m2d[1]!.split(',').map((v) => Number(v.trim()));
      if (nums.length === 6 && nums.every(Number.isFinite)) {
        const sx = Math.hypot(nums[0]!, nums[1]!);
        const sy = Math.hypot(nums[2]!, nums[3]!);
        if (sx > 0.01) scaleX *= sx;
        if (sy > 0.01) scaleY *= sy;
        tx += nums[4]!;
        ty += nums[5]!;
      }
    } else {
      const m3d = /^matrix3d\(\s*([^)]+)\s*\)$/.exec(raw);
      if (m3d) {
        const nums = m3d[1]!.split(',').map((v) => Number(v.trim()));
        if (nums.length === 16 && nums.every(Number.isFinite)) {
          const sx = Math.hypot(nums[0]!, nums[1]!, nums[2]!);
          const sy = Math.hypot(nums[4]!, nums[5]!, nums[6]!);
          if (sx > 0.01) scaleX *= sx;
          if (sy > 0.01) scaleY *= sy;
          tx += nums[12]!;
          ty += nums[13]!;
        }
      } else {
        const scaleMatch = /scale\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(raw);
        if (scaleMatch) {
          const sx = Number(scaleMatch[1]);
          const sy = scaleMatch[2] !== undefined ? Number(scaleMatch[2]) : sx;
          if (Number.isFinite(sx) && sx > 0.01) scaleX *= sx;
          if (Number.isFinite(sy) && sy > 0.01) scaleY *= sy;
        }
        const txMatch = /translate\(\s*([^,)]+)(?:\s*,\s*([^)]+))?\s*\)/.exec(raw);
        if (txMatch) {
          tx += parseLengthPx(txMatch[1]);
          ty += parseLengthPx(txMatch[2]);
        }
      }
    }
  }

  return { hasTransform, scaleX, scaleY, tx, ty };
}

function roundCoord(v: number): number {
  return Math.round(v * 100) / 100;
}

function roundScale(v: number): number {
  return Math.round(v * 10000) / 10000;
}

function safeScale(raw: number): number {
  if (!Number.isFinite(raw) || raw < 0.05 || raw > 20) return 1;
  return Math.abs(raw - 1) < 0.0005 ? 1 : raw;
}

/**
 * 测量当前可视区尺寸与全祖先包含块逆补偿坐标（P1-06）：
 * 1. 真实浏览器优先读取同包含块的无交互 100×100 fixed 探针 getBoundingClientRect()，
 *    一次性精确捕获 html+body 叠加变换、独立 translate/scale 属性、filter/perspective 等任意祖先变换。
 * 2. 合成无排版 DOM（如 jsdom，probe 宽高为 0）退回解析 html 与 body 叠加样式。
 */
export function measureViewport(
  win: Window = window,
  doc: Document = document,
  probeEl?: HTMLElement | null,
): ViewportMetrics {
  const vv = win.visualViewport;
  const docEl = doc.documentElement;
  const candidatesW = [win.innerWidth, docEl?.clientWidth, vv?.width].filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
  );
  const width = candidatesW.length > 0 ? Math.min(...candidatesW) : 360;
  const height =
    vv && Number.isFinite(vv.height) && vv.height > 0
      ? vv.height
      : win.innerHeight > 0
        ? win.innerHeight
        : docEl?.clientHeight > 0
          ? docEl.clientHeight
          : 640;

  const vvTop = vv && Number.isFinite(vv.offsetTop) ? vv.offsetTop : 0;
  const vvLeft = vv && Number.isFinite(vv.offsetLeft) ? vv.offsetLeft : 0;

  let offsetTop = vvTop;
  let offsetLeft = vvLeft;
  let invScaleX = 1;
  let invScaleY = 1;
  let measuredByProbe = false;

  if (probeEl && probeEl.isConnected) {
    try {
      const pr = probeEl.getBoundingClientRect();
      if (Number.isFinite(pr.width) && pr.width > 1 && Number.isFinite(pr.height) && pr.height > 1) {
        const sx = safeScale(pr.width / 100);
        const sy = safeScale(pr.height / 100);
        offsetLeft = (vvLeft - pr.left) / sx;
        offsetTop = (vvTop - pr.top) / sy;
        invScaleX = 1 / sx;
        invScaleY = 1 / sy;
        measuredByProbe = true;
      }
    } catch {
      // 探针读取失败退回样式解析
    }
  }

  if (!measuredByProbe) {
    try {
      const htmlTx = parseElementTransform(docEl ? win.getComputedStyle(docEl) : null);
      const bodyTx = parseElementTransform(doc.body ? win.getComputedStyle(doc.body) : null);

      if (htmlTx.hasTransform || bodyTx.hasTransform) {
        const sx = safeScale(htmlTx.scaleX * bodyTx.scaleX);
        const sy = safeScale(htmlTx.scaleY * bodyTx.scaleY);

        let originLeft = 0;
        let originTop = 0;
        if (htmlTx.hasTransform && !bodyTx.hasTransform && docEl) {
          const rect = docEl.getBoundingClientRect();
          originLeft = rect.left;
          originTop = rect.top;
        } else if (!htmlTx.hasTransform && bodyTx.hasTransform && doc.body) {
          const rect = doc.body.getBoundingClientRect();
          originLeft = rect.left;
          originTop = rect.top;
        } else {
          // 双祖先叠加在无排版合成 DOM 中按叠加平移估值
          originLeft = htmlTx.tx + bodyTx.tx * htmlTx.scaleX;
          originTop = htmlTx.ty + bodyTx.ty * htmlTx.scaleY;
        }

        offsetLeft = (vvLeft - originLeft) / sx;
        offsetTop = (vvTop - originTop) / sy;
        invScaleX = 1 / sx;
        invScaleY = 1 / sy;
      }
    } catch {
      // 合成 DOM 测算失败时退回安全视口坐标
    }
  }

  const matchQuery = (q: string): boolean => {
    try {
      return Boolean(win.matchMedia?.(q)?.matches);
    } catch {
      return false;
    }
  };
  const reducedMotion = matchQuery('(prefers-reduced-motion: reduce)');
  const roundedW = Math.round(width);
  const roundedH = Math.round(height);
  const commandPaletteEligible = resolveCommandPaletteEligible(roundedW, roundedH, {
    coarsePointer: matchQuery('(pointer: coarse)'),
    canHover: matchQuery('(hover: hover)') || matchQuery('(any-hover: hover)'),
    anyFinePointer: matchQuery('(pointer: fine)') || matchQuery('(any-pointer: fine)'),
  });

  return {
    width: roundedW,
    height: roundedH,
    offsetTop: roundCoord(offsetTop),
    offsetLeft: roundCoord(offsetLeft),
    invScaleX: roundScale(invScaleX),
    invScaleY: roundScale(invScaleY),
    mode: resolveLayoutMode(roundedW, roundedH),
    narrow: roundedW < 420,
    short: roundedH <= 440,
    commandPaletteEligible,
    reducedMotion,
  };
}

export function subscribeViewport(
  onChange: (metrics: ViewportMetrics) => void,
  win: Window = window,
  doc: Document = document,
  probeEl?: HTMLElement | null,
): () => void {
  let rafId: number | null = null;
  let pending = false;
  let disposed = false;

  const emit = () => {
    pending = false;
    rafId = null;
    if (!disposed) onChange(measureViewport(win, doc, probeEl));
  };

  const schedule = () => {
    if (disposed || pending) return;
    pending = true;
    if (typeof win.requestAnimationFrame === 'function') {
      const id = win.requestAnimationFrame(emit);
      if (pending) rafId = id;
    } else {
      emit();
    }
  };

  const mql = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMediaChange = () => schedule();

  win.addEventListener('resize', schedule, { passive: true });
  win.addEventListener('orientationchange', schedule, { passive: true });
  win.addEventListener('scroll', schedule, { passive: true });
  win.visualViewport?.addEventListener('resize', schedule, { passive: true });
  win.visualViewport?.addEventListener('scroll', schedule, { passive: true });
  mql?.addEventListener?.('change', onMediaChange);

  // 面板打开期监听 html / body 的 style 与 class 动态变更、过渡结束，
  // 以及 ST 自定义样式表 #custom-style（含 head 直属子节点增删替换）的动态更新，
  // 即使外部不触发 resize 也能实时补偿动态变换（严禁监听 document.body 的 characterData 或 subtree，P1-06）。
  let attrObserver: MutationObserver | null = null;
  let headObserver: MutationObserver | null = null;
  let customStyleObserver: MutationObserver | null = null;
  let observedCustomStyle: Element | null = null;

  const bindCustomStyle = () => {
    if (typeof MutationObserver === 'undefined') return;
    const el = scopedElement(doc, 'custom-style');
    if (el === observedCustomStyle) return;
    customStyleObserver?.disconnect();
    customStyleObserver = null;
    observedCustomStyle = el;
    if (el) {
      customStyleObserver = new MutationObserver(() => schedule());
      customStyleObserver.observe(el, {
        childList: true,
        characterData: true,
        subtree: true,
        attributes: true,
      });
    }
  };

  if (typeof MutationObserver !== 'undefined') {
    attrObserver = new MutationObserver(() => schedule());
    if (doc.documentElement) {
      attrObserver.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
    }
    if (doc.body) {
      attrObserver.observe(doc.body, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
    }
    bindCustomStyle();
    if (doc.head) {
      headObserver = new MutationObserver(() => {
        bindCustomStyle();
        schedule();
      });
      headObserver.observe(doc.head, { childList: true });
    }
  }
  doc.documentElement?.addEventListener('transitionend', schedule, { passive: true });
  doc.body?.addEventListener('transitionend', schedule, { passive: true });

  onChange(measureViewport(win, doc, probeEl));

  return () => {
    disposed = true;
    if (rafId !== null && typeof win.cancelAnimationFrame === 'function') {
      win.cancelAnimationFrame(rafId);
    }
    attrObserver?.disconnect();
    headObserver?.disconnect();
    customStyleObserver?.disconnect();
    observedCustomStyle = null;
    doc.documentElement?.removeEventListener('transitionend', schedule);
    doc.body?.removeEventListener('transitionend', schedule);
    win.removeEventListener('resize', schedule);
    win.removeEventListener('orientationchange', schedule);
    win.removeEventListener('scroll', schedule);
    win.visualViewport?.removeEventListener('resize', schedule);
    win.visualViewport?.removeEventListener('scroll', schedule);
    mql?.removeEventListener?.('change', onMediaChange);
  };
}

function hasVisibleBackgroundImage(el: Element | null, win: Window): boolean {
  if (!el) return false;
  try {
    const style = win.getComputedStyle(el);
    const img = style.backgroundImage?.trim() ?? '';
    return img !== '' && img !== 'none';
  } catch {
    return false;
  }
}

/**
 * 探测宿主酒馆主题变量与背景层（含 ST 原生 #bg1 / #bg_custom / body），
 * 经变色龙主题引擎产出 100% 不透明且通过 WCAG 2.1（正文 >=4.5:1，非文本边界 >=3:1）校验的调色板。
 */
export function resolveHostTheme(
  win: Window = window,
  doc: Document = document,
  mode: ThemeMode = 'auto',
): ResolvedThemeTokens {
  try {
    const rootStyle = win.getComputedStyle(doc.documentElement);
    const bodyStyle = doc.body ? win.getComputedStyle(doc.body) : null;

    const readVar = (name: string): string => {
      const fromRoot = rootStyle.getPropertyValue(name)?.trim() ?? '';
      if (fromRoot) return fromRoot;
      return bodyStyle?.getPropertyValue?.(name)?.trim() ?? '';
    };

    const hasBgLayerImage =
      hasVisibleBackgroundImage(doc.body, win) ||
      hasVisibleBackgroundImage(scopedElement(doc, 'bg1'), win) ||
      hasVisibleBackgroundImage(scopedElement(doc, 'bg_custom'), win);

    return resolveChameleonTheme(
      {
        blurTint: parseCssColor(readVar('--SmartThemeBlurTintColor')),
        bodyBg: parseCssColor(bodyStyle?.backgroundColor ?? ''),
        bodyText: parseCssColor(readVar('--SmartThemeBodyColor')),
        border: parseCssColor(readVar('--SmartThemeBorderColor')),
        quote: parseCssColor(readVar('--SmartThemeQuoteColor')),
        em: parseCssColor(readVar('--SmartThemeEmColor')),
        shadow: parseCssColor(readVar('--SmartThemeShadowColor')),
        hasBgLayerImage,
      },
      mode,
    );
  } catch {
    return DARK_THEME;
  }
}
