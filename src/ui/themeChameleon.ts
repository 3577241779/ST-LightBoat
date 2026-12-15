import type { ThemeMode } from '../types/perfPorts';

export interface ParsedRgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export interface ResolvedThemeTokens {
  readonly tone: 'dark' | 'light';
  readonly mode: ThemeMode;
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
  readonly switchTrackOff: string;
  readonly switchThumbOff: string;
  readonly switchThumbOn: string;
  readonly fallbackApplied: boolean;
}

export interface HostThemeSample {
  readonly blurTint: ParsedRgba | null;
  readonly bodyBg: ParsedRgba | null;
  readonly bodyText: ParsedRgba | null;
  readonly border: ParsedRgba | null;
  readonly quote: ParsedRgba | null;
  readonly em: ParsedRgba | null;
  readonly shadow: ParsedRgba | null;
  readonly hasBgLayerImage: boolean;
}

function clampByte(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)));
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hh = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hh < 60) {
    r1 = c;
    g1 = x;
  } else if (hh < 120) {
    r1 = x;
    g1 = c;
  } else if (hh < 180) {
    g1 = c;
    b1 = x;
  } else if (hh < 240) {
    g1 = x;
    b1 = c;
  } else if (hh < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }
  return {
    r: clampByte((r1 + m) * 255),
    g: clampByte((g1 + m) * 255),
    b: clampByte((b1 + m) * 255),
  };
}

function rgbToHsl(c: ParsedRgba): { h: number; s: number; l: number } {
  const r = c.r / 255;
  const g = c.g / 255;
  const b = c.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === r) h = 60 * (((g - b) / d) % 6);
  else if (max === g) h = 60 * ((b - r) / d + 2);
  else h = 60 * ((r - g) / d + 4);
  if (h < 0) h += 360;
  return { h, s, l };
}

function mixOpaque(base: ParsedRgba, tint: ParsedRgba, weight: number): ParsedRgba {
  const w = Math.min(1, Math.max(0, weight));
  return {
    r: clampByte(base.r * (1 - w) + tint.r * w),
    g: clampByte(base.g * (1 - w) + tint.g * w),
    b: clampByte(base.b * (1 - w) + tint.b * w),
    a: 1,
  };
}

function toHex(c: ParsedRgba): string {
  const hex = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;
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

  const hsl = /^hsla?\(\s*([-\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    s,
  );
  if (hsl) {
    const h = Number(hsl[1]);
    const sat = Math.min(100, Math.max(0, Number(hsl[2]))) / 100;
    const lig = Math.min(100, Math.max(0, Number(hsl[3]))) / 100;
    let a = 1;
    if (hsl[4]) {
      a = hsl[4].endsWith('%') ? Number(hsl[4].slice(0, -1)) / 100 : Number(hsl[4]);
    }
    if ([h, sat, lig, a].every(Number.isFinite)) {
      const rgb = hslToRgb(h, sat, lig);
      return { ...rgb, a: Math.min(1, Math.max(0, a)) };
    }
  }

  return null;
}

export function relativeLuminance(c: ParsedRgba): number {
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

/** 100% 不透明高对比暗色基线（全组文字/标签/主按钮默认与悬停均 >= 4.5:1，正文 >= 7:1） */
export const DARK_THEME: ResolvedThemeTokens = {
  tone: 'dark',
  mode: 'dark',
  surfaceBg: '#111622',
  cardBg: '#1a2234',
  cardAltBg: '#0f1522',
  border: '#607089',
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
  switchTrackOff: '#607089',
  switchThumbOff: '#ffffff',
  switchThumbOn: '#062033',
  fallbackApplied: true,
};

/** 100% 不透明温润羊皮纸主题（契合暖棕/咖啡/羊皮纸酒馆皮肤，全组严格通过 WCAG 4.5:1 / 3:1） */
export const WARM_THEME: ResolvedThemeTokens = {
  tone: 'light',
  mode: 'warm',
  surfaceBg: '#f4ece0',
  cardBg: '#fcf8f1',
  cardAltBg: '#eae0d0',
  border: '#856e57',
  textPrimary: '#241a10',
  textSecondary: '#3d2e1e',
  textMuted: '#574430',
  accent: '#7c471b',
  accentHover: '#5e3412',
  accentSoft: '#e8d7c0',
  accentText: '#fffdf9',
  success: '#176643',
  successSoft: '#d5eadc',
  warn: '#7c4a08',
  warnSoft: '#f4e2bc',
  danger: '#a61b29',
  dangerSoft: '#f6d5d9',
  backdrop: 'rgba(28, 20, 12, 0.56)',
  inputBg: '#fffdf9',
  switchTrackOff: '#856e57',
  switchThumbOff: '#fffdf9',
  switchThumbOn: '#fffdf9',
  fallbackApplied: false,
};

/** 100% 不透明高对比亮色兜底（用于中性冷白宿主） */
export const LIGHT_THEME: ResolvedThemeTokens = {
  tone: 'light',
  mode: 'auto',
  surfaceBg: '#f8fafc',
  cardBg: '#ffffff',
  cardAltBg: '#f1f5f9',
  border: '#64748b',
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
  switchTrackOff: '#64748b',
  switchThumbOff: '#ffffff',
  switchThumbOn: '#ffffff',
  fallbackApplied: true,
};

/** 100% 不透明无障碍高对比主题（正文 > 14:1，边框与焦点 > 7:1） */
export const HIGH_CONTRAST_THEME: ResolvedThemeTokens = {
  tone: 'dark',
  mode: 'high-contrast',
  surfaceBg: '#000000',
  cardBg: '#0d0f14',
  cardAltBg: '#050608',
  border: '#c4cdd9',
  textPrimary: '#ffffff',
  textSecondary: '#eef2f6',
  textMuted: '#cfd8e3',
  accent: '#ffda44',
  accentHover: '#ffe885',
  accentSoft: '#2b2300',
  accentText: '#000000',
  success: '#5ef2a5',
  successSoft: '#002e17',
  warn: '#ffd24d',
  warnSoft: '#332400',
  danger: '#ff8da1',
  dangerSoft: '#3d0011',
  backdrop: 'rgba(0, 0, 0, 0.84)',
  inputBg: '#000000',
  switchTrackOff: '#c4cdd9',
  switchThumbOff: '#000000',
  switchThumbOn: '#000000',
  fallbackApplied: false,
};

/** 严格校验全组文字 (>=4.5:1 / 主文 >=7:1)、按钮状态 (>=4.5:1) 与非文本边界 (>=3:1) */
export function verifyThemeContrast(palette: ResolvedThemeTokens): boolean {
  const surface = parseCssColor(palette.surfaceBg);
  const card = parseCssColor(palette.cardBg);
  const cardAlt = parseCssColor(palette.cardAltBg);
  const border = parseCssColor(palette.border);
  const primary = parseCssColor(palette.textPrimary);
  const secondary = parseCssColor(palette.textSecondary);
  const muted = parseCssColor(palette.textMuted);
  const accent = parseCssColor(palette.accent);
  const accentHover = parseCssColor(palette.accentHover);
  const accentSoft = parseCssColor(palette.accentSoft);
  const accentText = parseCssColor(palette.accentText);
  const success = parseCssColor(palette.success);
  const successSoft = parseCssColor(palette.successSoft);
  const warn = parseCssColor(palette.warn);
  const warnSoft = parseCssColor(palette.warnSoft);
  const danger = parseCssColor(palette.danger);
  const dangerSoft = parseCssColor(palette.dangerSoft);
  const switchTrackOff = parseCssColor(palette.switchTrackOff);
  const switchThumbOff = parseCssColor(palette.switchThumbOff);
  const switchThumbOn = parseCssColor(palette.switchThumbOn);

  if (
    !surface ||
    !card ||
    !cardAlt ||
    !border ||
    !primary ||
    !secondary ||
    !muted ||
    !accent ||
    !accentHover ||
    !accentSoft ||
    !accentText ||
    !success ||
    !successSoft ||
    !warn ||
    !warnSoft ||
    !danger ||
    !dangerSoft ||
    !switchTrackOff ||
    !switchThumbOff ||
    !switchThumbOn
  ) {
    return false;
  }

  // 所有底板必须为 100% 不透明，防止任意 #bg1 图片穿透破坏可读性
  if (
    surface.a < 1 ||
    card.a < 1 ||
    cardAlt.a < 1 ||
    accent.a < 1 ||
    accentHover.a < 1 ||
    switchTrackOff.a < 1 ||
    switchThumbOff.a < 1 ||
    switchThumbOn.a < 1
  ) {
    return false;
  }

  const backgrounds = [surface, card, cardAlt];
  for (const bg of backgrounds) {
    if (contrastRatio(primary, bg) < 7.0) return false;
    if (contrastRatio(secondary, bg) < 4.5) return false;
    if (contrastRatio(muted, bg) < 4.5) return false;
  }

  // 主按钮默认与悬停文字、已选 Tab（accent on surface / cardAlt）、行内详情标题（accent on cardAlt）、徽标/横幅语义文字、开关圆点对轨道及非文本边界（P1-06 / P1-10）
  return (
    contrastRatio(accentText, accent) >= 4.5 &&
    contrastRatio(accentText, accentHover) >= 4.5 &&
    contrastRatio(accent, surface) >= 4.5 &&
    contrastRatio(accent, card) >= 4.5 &&
    contrastRatio(accent, cardAlt) >= 4.5 &&
    contrastRatio(accent, accentSoft) >= 4.5 &&
    contrastRatio(primary, accentSoft) >= 4.5 &&
    contrastRatio(success, successSoft) >= 4.5 &&
    contrastRatio(warn, warnSoft) >= 4.5 &&
    contrastRatio(danger, dangerSoft) >= 4.5 &&
    contrastRatio(danger, card) >= 4.5 &&
    contrastRatio(danger, cardAlt) >= 4.5 &&
    contrastRatio(border, card) >= 3.0 &&
    contrastRatio(border, surface) >= 3.0 &&
    contrastRatio(switchTrackOff, card) >= 3.0 &&
    contrastRatio(switchThumbOff, switchTrackOff) >= 3.0 &&
    contrastRatio(switchThumbOn, accent) >= 3.0
  );
}

function buildChameleonPalette(
  tone: 'dark' | 'light',
  hue: number,
  saturation: number,
  accentHint: ParsedRgba | null,
): ResolvedThemeTokens | null {
  const isWarmHue = hue >= 15 && hue <= 65;
  const base = tone === 'light' ? (isWarmHue ? WARM_THEME : LIGHT_THEME) : DARK_THEME;
  const tintStrength = tone === 'light' ? Math.min(0.24, saturation * 0.45) : Math.min(0.28, saturation * 0.5);

  const surfaceBase = parseCssColor(base.surfaceBg)!;
  const cardBase = parseCssColor(base.cardBg)!;
  const cardAltBase = parseCssColor(base.cardAltBg)!;
  const borderBase = parseCssColor(base.border)!;
  const inputBase = parseCssColor(base.inputBg)!;

  const tintSeed: ParsedRgba = {
    ...hslToRgb(hue, Math.min(0.45, Math.max(0.18, saturation)), tone === 'light' ? 0.88 : 0.16),
    a: 1,
  };
  const borderSeed: ParsedRgba = {
    ...hslToRgb(hue, Math.min(0.32, Math.max(0.14, saturation * 0.7)), tone === 'light' ? 0.46 : 0.46),
    a: 1,
  };

  const mixedBorder = mixOpaque(borderBase, borderSeed, 0.45);
  const borderHex = toHex(mixedBorder);
  const switchThumbOffHex = relativeLuminance(mixedBorder) > 0.35 ? '#000000' : '#ffffff';

  const makeCandidate = (
    accentHex: string,
    accentHoverHex: string,
    accentSoftHex: string,
    accentTextHex: string,
  ): ResolvedThemeTokens => ({
    ...base,
    mode: 'auto',
    surfaceBg: toHex(mixOpaque(surfaceBase, tintSeed, tintStrength)),
    cardBg: toHex(mixOpaque(cardBase, tintSeed, tintStrength * 0.75)),
    cardAltBg: toHex(mixOpaque(cardAltBase, tintSeed, tintStrength)),
    border: borderHex,
    inputBg: toHex(mixOpaque(inputBase, tintSeed, tintStrength * 0.5)),
    accent: accentHex,
    accentHover: accentHoverHex,
    accentSoft: accentSoftHex,
    accentText: accentTextHex,
    switchTrackOff: borderHex,
    switchThumbOff: switchThumbOffHex,
    switchThumbOn: accentTextHex,
    fallbackApplied: false,
  });

  if (accentHint) {
    const ah = rgbToHsl(accentHint);
    if (ah.s >= 0.16) {
      const accentSat = Math.min(0.75, Math.max(0.42, ah.s));
      const hoverSat = Math.min(0.78, Math.max(0.45, ah.s));
      const softSat = Math.min(0.45, Math.max(0.20, ah.s * 0.65));
      const aSoft: ParsedRgba = {
        ...hslToRgb(ah.h, softSat, tone === 'light' ? 0.86 : 0.17),
        a: 1,
      };
      const accentTextHex = tone === 'light' ? '#ffffff' : '#08121f';
      const lightnessSteps = tone === 'light' ? [0.30, 0.27, 0.24, 0.21, 0.18] : [0.68, 0.72, 0.76, 0.80];

      for (const l of lightnessSteps) {
        const aCol: ParsedRgba = { ...hslToRgb(ah.h, accentSat, l), a: 1 };
        const hoverL = tone === 'light' ? Math.max(0.14, l - 0.06) : Math.min(0.86, l + 0.08);
        const aHover: ParsedRgba = { ...hslToRgb(ah.h, hoverSat, hoverL), a: 1 };
        const candidate = makeCandidate(toHex(aCol), toHex(aHover), toHex(aSoft), accentTextHex);
        if (verifyThemeContrast(candidate)) {
          return candidate;
        }
      }
    }
  }

  const fallbackAccentCandidate = makeCandidate(base.accent, base.accentHover, base.accentSoft, base.accentText);
  return verifyThemeContrast(fallbackAccentCandidate) ? fallbackAccentCandidate : null;
}

/**
 * 变色龙四态主题解析器：
 * - dark / warm / high-contrast：直接输出经过 WCAG 校验的 100% 不透明调色板；
 * - auto：采样宿主 SmartTheme 变量，提取色相与明暗并混入不透明底板（杜绝半透明透图失 contrast）；
 *   若宿主为中性低饱和灰底叠加图片背景，回退至精确高对比兜底（DARK_THEME / LIGHT_THEME）。
 */
export function resolveChameleonTheme(sample: HostThemeSample, mode: ThemeMode = 'auto'): ResolvedThemeTokens {
  if (mode === 'dark') return { ...DARK_THEME, mode: 'dark', fallbackApplied: false };
  if (mode === 'warm') return { ...WARM_THEME, mode: 'warm', fallbackApplied: false };
  if (mode === 'high-contrast') return { ...HIGH_CONTRAST_THEME, mode: 'high-contrast', fallbackApplied: false };

  const bgColor = sample.blurTint ?? sample.bodyBg;
  const textColor = sample.bodyText;

  let tone: 'dark' | 'light' = 'dark';
  if (bgColor && bgColor.a >= 0.3) {
    tone = relativeLuminance(bgColor) > 0.45 ? 'light' : 'dark';
  } else if (textColor) {
    tone = relativeLuminance(textColor) < 0.35 ? 'light' : 'dark';
  }

  const hueSource = bgColor ?? sample.border ?? sample.quote ?? sample.em;
  const hsl = hueSource ? rgbToHsl(hueSource) : null;
  const accentHint = sample.quote ?? sample.em ?? (hsl && hsl.s >= 0.18 ? hueSource : null);

  // 宿主具备明确色相（如暖棕羊皮纸、深靛蓝、墨绿）时，混入 100% 不透明同色系实底
  if (hsl && hsl.s >= 0.12) {
    const tinted = buildChameleonPalette(tone, hsl.h, hsl.s, accentHint);
    if (tinted) return tinted;
  }

  const base = tone === 'light' ? LIGHT_THEME : DARK_THEME;
  if (!bgColor || bgColor.a < 0.95 || sample.hasBgLayerImage) {
    return { ...base, mode: 'auto', fallbackApplied: true };
  }

  const solidCandidate: ResolvedThemeTokens = {
    ...base,
    mode: 'auto',
    surfaceBg: `rgb(${Math.round(bgColor.r)}, ${Math.round(bgColor.g)}, ${Math.round(bgColor.b)})`,
    fallbackApplied: false,
  };
  return verifyThemeContrast(solidCandidate)
    ? solidCandidate
    : { ...base, mode: 'auto', fallbackApplied: true };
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
    '--lb-switch-track-off': t.switchTrackOff,
    '--lb-switch-thumb-off': t.switchThumbOff,
    '--lb-switch-thumb-on': t.switchThumbOn,
  };
}
