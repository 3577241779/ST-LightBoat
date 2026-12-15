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
  readonly reducedMotion: boolean;
}

export interface ResolvedThemeTokens {
  readonly tone: 'dark' | 'light';
  readonly surfaceBg: string;
  readonly cardBg: string;
  readonly cardAltBg: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly accentHover: string;
  readonly accentSoft: string;
  readonly accentText: string;
  readonly success: string;
  readonly successSoft: string;
  readonly warn: string;
  readonly warnSoft: string;
  readonly danger: string;
  readonly dangerSoft: string;
  readonly backdrop: string;
  readonly inputBg: string;
  readonly fallbackApplied: boolean;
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

  const reducedMotion = Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const roundedW = Math.round(width);
  const roundedH = Math.round(height);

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
    const el = doc.getElementById('custom-style');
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

export interface ParsedRgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export function parseCssColor(raw: string | null | undefined): ParsedRgba | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (!s || s === 'transparent' || s === 'none') return null;

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
  if (hex) {
    const h = hex[1]!;
    if (h.length === 3 || h.length === 4) {
      const r = parseInt(h[0]! + h[0]!, 16);
      const g = parseInt(h[1]! + h[1]!, 16);
      const b = parseInt(h[2]! + h[2]!, 16);
      const a = h.length === 4 ? parseInt(h[3]! + h[3]!, 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const fn = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    s,
  );
  if (fn) {
    const r = Math.min(255, Math.max(0, Number(fn[1])));
    const g = Math.min(255, Math.max(0, Number(fn[2])));
    const b = Math.min(255, Math.max(0, Number(fn[3])));
    let a = 1;
    if (fn[4]) {
      a = fn[4].endsWith('%') ? Number(fn[4].slice(0, -1)) / 100 : Number(fn[4]);
    }
    if ([r, g, b, a].every(Number.isFinite)) {
      return { r, g, b, a: Math.min(1, Math.max(0, a)) };
    }
  }
  return null;
}

function relativeLuminance(c: ParsedRgba): number {
  const lin = (ch: number) => {
    const v = ch / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

/** WCAG 2.1 相对对比度（1.0 – 21.0） */
export function contrastRatio(fg: ParsedRgba, bg: ParsedRgba): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** 100% 不透明高对比暗色兜底（全组文字/标签/主按钮默认与悬停对比度均 >= 7:1） */
const DARK_FALLBACK: ResolvedThemeTokens = {
  tone: 'dark',
  surfaceBg: '#111622',
  cardBg: '#1a2234',
  cardAltBg: '#0f1522',
  border: '#334155',
  textPrimary: '#f1f5f9',
  textSecondary: '#cbd5e1',
  textMuted: '#9fb0c7',
  accent: '#38bdf8',
  accentHover: '#7dd3fc',
  accentSoft: '#102a43',
  accentText: '#062033',
  success: '#6ee7b7',
  successSoft: '#0b2e26',
  warn: '#fcd34d',
  warnSoft: '#332508',
  danger: '#fda4af',
  dangerSoft: '#3b101b',
  backdrop: 'rgba(5, 9, 18, 0.72)',
  inputBg: '#0b101c',
  fallbackApplied: true,
};

/** 100% 不透明高对比亮色兜底（全组文字/标签/主按钮默认与悬停对比度均 >= 4.5:1） */
const LIGHT_FALLBACK: ResolvedThemeTokens = {
  tone: 'light',
  surfaceBg: '#f8fafc',
  cardBg: '#ffffff',
  cardAltBg: '#f1f5f9',
  border: '#cbd5e1',
  textPrimary: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#475569',
  accent: '#0369a1',
  accentHover: '#075985',
  accentSoft: '#e0f2fe',
  accentText: '#ffffff',
  success: '#047857',
  successSoft: '#d1fae5',
  warn: '#92400e',
  warnSoft: '#fef3c7',
  danger: '#be123c',
  dangerSoft: '#ffe4e6',
  backdrop: 'rgba(15, 23, 42, 0.52)',
  inputBg: '#ffffff',
  fallbackApplied: true,
};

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

function passesPaletteContrast(bg: ParsedRgba, palette: ResolvedThemeTokens): boolean {
  const fgPrimary = parseCssColor(palette.textPrimary);
  const fgMuted = parseCssColor(palette.textMuted);
  const fgAccent = parseCssColor(palette.accent);
  const fgDanger = parseCssColor(palette.danger);
  if (!fgPrimary || !fgMuted || !fgAccent || !fgDanger) return false;
  return (
    contrastRatio(fgPrimary, bg) >= 7.0 &&
    contrastRatio(fgMuted, bg) >= 4.5 &&
    contrastRatio(fgAccent, bg) >= 4.5 &&
    contrastRatio(fgDanger, bg) >= 4.5
  );
}

/**
 * 探测宿主酒馆主题变量与背景层（含 ST 原生 #bg1 / #bg_custom / body）；
 * 若为空、半透明（alpha < 0.95）、存在图片/渐变背景，或与文字/主色对比度不足 4.5:1，
 * 强制启用 100% 不透明高对比固定底板。
 */
export function resolveHostTheme(win: Window = window, doc: Document = document): ResolvedThemeTokens {
  try {
    const rootStyle = win.getComputedStyle(doc.documentElement);
    const bodyStyle = doc.body ? win.getComputedStyle(doc.body) : null;

    const rawBlurTint = rootStyle.getPropertyValue('--SmartThemeBlurTintColor').trim();
    const rawBodyColor = rootStyle.getPropertyValue('--SmartThemeBodyColor').trim();
    const rawBg = bodyStyle?.backgroundColor ?? '';

    const bgColor = parseCssColor(rawBlurTint) ?? parseCssColor(rawBg);
    const textColor = parseCssColor(rawBodyColor);

    let tone: 'dark' | 'light' = 'dark';
    if (bgColor && bgColor.a >= 0.3) {
      tone = relativeLuminance(bgColor) > 0.45 ? 'light' : 'dark';
    } else if (textColor) {
      tone = relativeLuminance(textColor) < 0.35 ? 'light' : 'dark';
    }

    const base = tone === 'light' ? LIGHT_FALLBACK : DARK_FALLBACK;
    const hasBgLayerImage =
      hasVisibleBackgroundImage(doc.body, win) ||
      hasVisibleBackgroundImage(doc.getElementById('bg1'), win) ||
      hasVisibleBackgroundImage(doc.getElementById('bg_custom'), win);

    if (!bgColor || bgColor.a < 0.95 || hasBgLayerImage) {
      return base;
    }

    const solidCandidate: ParsedRgba = { r: bgColor.r, g: bgColor.g, b: bgColor.b, a: 1 };
    if (!passesPaletteContrast(solidCandidate, base)) {
      return base;
    }

    return {
      ...base,
      surfaceBg: `rgb(${Math.round(bgColor.r)}, ${Math.round(bgColor.g)}, ${Math.round(bgColor.b)})`,
      fallbackApplied: false,
    };
  } catch {
    return DARK_FALLBACK;
  }
}

export function themeToCssVars(t: ResolvedThemeTokens): Record<string, string> {
  return {
    '--lb-surface': t.surfaceBg,
    '--lb-card': t.cardBg,
    '--lb-card-alt': t.cardAltBg,
    '--lb-border': t.border,
    '--lb-text': t.textPrimary,
    '--lb-text-2': t.textSecondary,
    '--lb-muted': t.textMuted,
    '--lb-accent': t.accent,
    '--lb-accent-hover': t.accentHover,
    '--lb-accent-soft': t.accentSoft,
    '--lb-accent-text': t.accentText,
    '--lb-success': t.success,
    '--lb-success-soft': t.successSoft,
    '--lb-warn': t.warn,
    '--lb-warn-soft': t.warnSoft,
    '--lb-danger': t.danger,
    '--lb-danger-soft': t.dangerSoft,
    '--lb-backdrop': t.backdrop,
    '--lb-input': t.inputBg,
  };
}
