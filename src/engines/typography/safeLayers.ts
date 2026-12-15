import type {
  FontBinding,
  FontId,
  GlyphEvidence,
  LayerSlot,
  ReadingOptions,
  ReadingPatch,
  ReadingPreset,
  TypographyLayers,
  TypographyState,
} from '../../types/contract';
import { validId, validNumber } from '../../kernel/config';
import { attempt, record } from '../../kernel/results';

const sans = { kind: 'system', stack: 'sans' } as const;
const serif = { kind: 'system', stack: 'serif' } as const;
// A missing font only changes the applied view. Preserve the durable binding by id.
export function availableLayers(l: TypographyLayers, ids: ReadonlySet<FontId>) {
  let missing = false;
  const apply = (b: FontBinding) => {
    if (b.kind !== 'local' || ids.has(b.id)) return b;
    missing = true;
    return sans;
  };
  const layers: TypographyLayers = {
    global: { ...l.global, font: apply(l.global.font) },
    body: { ...l.body, font: l.body.font && apply(l.body.font) },
    dialogue: { ...l.dialogue, font: apply(l.dialogue.font) },
    unicode: {
      ...l.unicode,
      cjk: apply(l.unicode.cjk),
      latin: apply(l.unicode.latin),
      digits: apply(l.unicode.digits),
    },
    custom: { ...l.custom, font: apply(l.custom.font) },
  };
  return { layers, missing };
}
// A legacy missing id is grandfathered only in its original slot, including
// disabled slots. Moving it to a different layer counts as a new binding.
export function projectLayerEdit(target: TypographyLayers, previous: TypographyLayers, ids: ReadonlySet<FontId>) {
  const prior = new Map(localLayers(previous, true).map(({ slot, id }) => [slot, id]));
  if (localLayers(target, true).some(({ slot, id }) => !ids.has(id) && prior.get(slot) !== id))
    return null;
  return availableLayers(target, ids);
}
export function defaultLayers(): TypographyLayers {
  return {
    global: { enabled: false, font: sans },
    body: { enabled: true, font: null },
    dialogue: { enabled: false, font: serif, bold: true },
    unicode: { enabled: false, cjk: sans, latin: sans, digits: sans },
    custom: { enabled: false, font: serif, open: '【', close: '】' },
  };
}
export function readingPreset(preset: ReadingPreset): ReadingOptions | null {
  const base = {
    preset,
    gapEm: null,
    indent: false,
    maxWidthPx: null,
    compactAvatar: false,
    hideTimestamp: false,
    softBorder: false,
  };
  switch (preset) {
    case 'default':
      return base;
    case 'novel':
      return {
        ...base,
        gapEm: 1.2,
        indent: true,
        maxWidthPx: 720,
        compactAvatar: true,
        hideTimestamp: true,
        softBorder: true,
      };
    case 'soft_eye':
      return { ...base, gapEm: 1.45, maxWidthPx: 680, softBorder: true };
    case 'compact_mobile':
      return { ...base, gapEm: 0.55, compactAvatar: true, hideTimestamp: true };
    default:
      return null;
  }
}
export function readingPatch(current: ReadingOptions, patch: ReadingPatch): ReadingOptions | null {
  if (!record(patch) || Object.keys(patch).some((k) => k === 'preset' || !Object.hasOwn(current, k)))
    return null;
  const { preset, gapEm, maxWidthPx, indent, compactAvatar, hideTimestamp, softBorder } = {
    ...current,
    ...patch,
  };
  if (
    (gapEm !== null && !validNumber(gapEm, 0.4, 2)) ||
    (maxWidthPx !== null && !validNumber(maxWidthPx, 560, 960)) ||
    ![indent, compactAvatar, hideTimestamp, softBorder].every((x) => typeof x === 'boolean')
  )
    return null;
  return { preset, gapEm, maxWidthPx, indent, compactAvatar, hideTimestamp, softBorder };
}

// Copy only typed leaves. No external CSS fragments, raw family names, regex or caller-owned objects.
function binding(b: FontBinding): FontBinding {
  const { kind } = b;
  if (kind === 'local') {
    const id = b.id;
    if (validId(id)) return { kind, id };
  }
  if (kind === 'system') {
    const stack = b.stack;
    if (stack === 'serif' || stack === 'sans' || stack === 'mono') return { kind, stack };
  }
  throw Error();
}
function flag(x: boolean) {
  if (typeof x !== 'boolean') throw Error();
  return x;
}
function delimiter(s: string) {
  if (typeof s !== 'string' || !s || s.length > 16 || !/^[\p{P}\p{S}]+$/u.test(s) || /[<>\\]/.test(s))
    throw Error();
  return s;
}
export function parseLayers(x: TypographyLayers): TypographyLayers | null {
  return attempt(() => {
    const { global, body, dialogue, unicode, custom } = x;
    return {
      global: { enabled: flag(global.enabled), font: binding(global.font) },
      body: { enabled: flag(body.enabled), font: body.font === null ? null : binding(body.font) },
      dialogue: { enabled: flag(dialogue.enabled), font: binding(dialogue.font), bold: flag(dialogue.bold) },
      unicode: {
        enabled: flag(unicode.enabled),
        cjk: binding(unicode.cjk),
        latin: binding(unicode.latin),
        digits: binding(unicode.digits),
      },
      custom: {
        enabled: flag(custom.enabled),
        font: binding(custom.font),
        open: delimiter(custom.open),
        close: delimiter(custom.close),
      },
    };
  }, null);
}
const ranges = {
  cjk: 'U+2E80-2FFF,U+3040-30FF,U+3100-312F,U+3400-4DBF,U+4E00-9FFF,U+AC00-D7AF,U+F900-FAFF,U+20000-323AF',
  latin: 'U+0041-005A,U+0061-007A,U+00C0-024F,U+1E00-1EFF,U+FF21-FF3A,U+FF41-FF5A',
  digits: 'U+0021-0040,U+005B-0060,U+007B-007E,U+2000-206F,U+3000-303F,U+FF01-FF20,U+FF3B-FF40,U+FF5B-FF65',
};
const stacks = { sans: 'system-ui,sans-serif', serif: 'Georgia,serif', mono: 'ui-monospace,monospace' };
const systemSources = {
  sans: 'local("Arial"),local("Microsoft YaHei"),local("PingFang SC"),local("Noto Sans CJK SC")',
  serif: 'local("Georgia"),local("SimSun"),local("Songti SC"),local("Noto Serif CJK SC")',
  mono: 'local("Consolas"),local("Menlo"),local("Noto Sans Mono CJK SC")',
};
const scripts = ['cjk', 'latin', 'digits'] as const;
export function localLayers(l: TypographyLayers, includeDisabled = false) {
  const list: { slot: LayerSlot; id: FontId; family: string; range?: string }[] = [];
  for (const slot of ['global', 'body', 'dialogue', 'custom', ...scripts] as const) {
    const script = slot === 'cjk' || slot === 'digits' || slot === 'latin';
    const b = script ? l.unicode[slot] : l[slot].font;
    if (b?.kind === 'local' && (includeDisabled || (script ? l.unicode.enabled : l[slot].enabled)))
      list.push({ slot, id: b.id, family: family(slot, b), ...(script ? { range: ranges[slot] } : {}) });
  }
  return list;
}
function family(slot: LayerSlot, b: FontBinding) {
  return b.kind === 'local'
    ? 'st-lightboat-layer-' + (slot in ranges ? slot : 'full') + '-' + b.id
    : stacks[b.stack];
}
function alias(slot: (typeof scripts)[number], b: FontBinding) {
  return b.kind === 'local' ? family(slot, b) : 'st-lightboat-' + slot + '-' + b.stack;
}
export function bodyStack(s: TypographyState) {
  const { unicode, body, global } = s.layers;
  const stack = unicode.enabled ? scripts.map((slot) => alias(slot, unicode[slot])) : [];
  if (body.enabled) {
    if (body.font) stack.push(family('body', body.font));
    else if (s.appliedFontId) stack.push('st-lightboat-font-' + s.appliedFontId);
  }
  if (global.enabled && stack.length) stack.push('var(--lb-safe-font)');
  if (unicode.enabled && !global.enabled && (!body.enabled || (!body.font && !s.appliedFontId)))
    stack.push('sans-serif');
  return stack.join(',');
}

export function glyphEvidence(doc: Document, name: string): GlyphEvidence {
  try {
    const font = '32px "' + name + '"';
    if (!doc.fonts?.check) return 'registered_unverified';
    if (!doc.fonts.check(font, '汉字Aa中iiiWWW09')) return 'fallback_suspected';
    const ctx = doc.createElement('canvas').getContext('2d');
    if (!ctx) return 'registered_unverified';
    let evidence = 0;
    for (const sample of ['汉字', '中文', 'Aa', 'iii', 'WWW', '012', '789']) {
      ctx.font = '32px sans-serif';
      const baseline = ctx.measureText(sample).width;
      ctx.font = font + ', sans-serif';
      const measured = ctx.measureText(sample).width;
      if (!Number.isFinite(measured) || measured <= 0 || !(baseline > 0)) return 'registered_unverified';
      if (Math.abs(measured - baseline) > 0.1) evidence++;
    }
    return evidence >= 2 ? 'verified_glyphs' : 'registered_unverified';
  } catch {
    return 'registered_unverified';
  }
}

const marker = 'data-lb-typo-scope',
  layer = 'data-lb-typo-layer';
function styleRules(s: TypographyState, token: string) {
  const { global, dialogue, unicode, custom } = s.layers,
    r = s.reading;
  const row = '#chat > .mes[' + marker + '="' + token + '"]:not(#bg_tabs *)';
  const body = row + ' > .mes_block > .mes_text',
    p = body + ' > p';
  const css: string[] = [];
  if (global.enabled) {
    // Only bare text leaves. Do not cascade a font down through toolbars, controls or card ancestors.
    const name = row + ' > .mes_block > .ch_name .name_text[class="name_text"]';
    const heading =
      '#top-settings-holder .inline-drawer-header > b[data-i18n]:not([class]):not(#bg_tabs *):not(#chat *)';
    const leaf =
      ':not(:has(*)):not([role],[contenteditable],[tabindex],button *,a *,[class*="fa-"] *,[class*="material-icons"] *,.TH-render *,[data-th-render] *)';
    css.push(
      name +
        leaf +
        ',' +
        heading +
        leaf +
        ',' +
        p +
        '{--lb-safe-font:' +
        family('global', global.font) +
        ';font-family:var(--lb-safe-font)}',
    );
  }
  if (unicode.enabled)
    for (const slot of scripts) {
      const b = unicode[slot];
      if (b.kind === 'system')
        css.push(
          '@font-face{font-family:' +
            alias(slot, b) +
            ';src:' +
            systemSources[b.stack] +
            ';unicode-range:' +
            ranges[slot] +
            ';font-display:swap}',
        );
    }
  if (dialogue.enabled)
    css.push(
      p +
        ' > span[' +
        layer +
        '="dialogue"]{font-family:' +
        family('dialogue', dialogue.font) +
        (dialogue.bold ? ';font-weight:600' : '') +
        '}',
    );
  if (custom.enabled)
    css.push(p + ' > span[' + layer + '="custom"]{font-family:' + family('custom', custom.font) + '}');
  if (r.maxWidthPx !== null) css.push(body + '{max-width:' + r.maxWidthPx + 'px;margin-inline:auto}');
  if (r.gapEm !== null) css.push(p + '{margin-block:' + r.gapEm + 'em}');
  if (r.indent) css.push(p + '{text-indent:2em}');
  if (r.compactAvatar) css.push(row + ' > .mesAvatarWrapper > .avatar{max-width:32px;max-height:32px}');
  if (r.hideTimestamp)
    css.push(
      row +
        ' > .mes_block > .ch_name .timestamp:is(small[class="timestamp"]:not(:has(*))):not([role],[tabindex],[contenteditable]){display:none}',
    );
  if (r.softBorder) css.push(row + '{border-color:transparent}');
  return css.join('\n');
}
type Cut = { from: number; to: number; kind: 'dialogue' | 'custom' };
const quotes = [
  ['“', '”'],
  ['‘', '’'],
  ['「', '」'],
  ['『', '』'],
  ['«', '»'],
] as const;
// Each pair advances monotonically. Bound work, allocations and mutations even on malformed input.
function cuts(text: string, l: TypographyLayers) {
  const found: Cut[] = [];
  if (text.length > 16384) return found;
  const scan = (open: string, close: string, kind: Cut['kind']) => {
    let cursor = 0;
    while (cursor < text.length && found.length <= 96) {
      const from = text.indexOf(open, cursor);
      if (from < 0) break;
      const stop = text.indexOf(close, from + open.length);
      if (stop < 0) break;
      cursor = stop + close.length;
      if (stop > from + open.length) found.push({ from, to: cursor, kind });
    }
  };
  if (l.custom.enabled) scan(l.custom.open, l.custom.close, 'custom');
  if (l.dialogue.enabled) for (const [open, close] of quotes) scan(open, close, 'dialogue');
  if (found.length > 96) return [];
  return found.sort((a, b) => a.from - b.from);
}
interface Split {
  p: HTMLElement;
  original: Text;
  nodes: Node[];
  wraps: HTMLElement[];
}
function split(p: HTMLElement, l: TypographyLayers): Split | undefined {
  const original = p.firstChild;
  if (!(original instanceof Text) || original.nextSibling) return;
  const text = original.data,
    parts = cuts(text, l);
  if (!parts.length) return;
  const doc = p.ownerDocument,
    wraps: HTMLElement[] = [],
    frag = doc.createDocumentFragment();
  let cursor = 0;
  for (const { from, to, kind } of parts) {
    if (from < cursor) continue;
    if (from > cursor) frag.append(text.slice(cursor, from));
    const span = doc.createElement('span');
    span.setAttribute(layer, kind);
    span.textContent = text.slice(from, to);
    wraps.push(span);
    frag.append(span);
    cursor = to;
  }
  if (cursor < text.length) frag.append(text.slice(cursor));
  const nodes = Array.from(frag.childNodes);
  p.replaceChild(frag, original);
  return { p, original, nodes, wraps };
}
function exact(a: NodeList, b: Node[]) {
  return a.length === b.length && b.every((v, i) => a[i] === v);
}
function restore({ p, original, nodes, wraps }: Split) {
  if (
    !original.parentNode &&
    exact(p.childNodes, nodes) &&
    p.textContent === original.data &&
    wraps.every((w) => w.childNodes.length === 1 && w.firstChild instanceof Text)
  ) {
    const sel = p.ownerDocument.getSelection();
    // Preserve selection direction and endpoints, including a selection spanning two rows.
    function endpoint(node: Node | null, offset: number): [Node, number] | null {
      if (!node) return null;
      if (!p.contains(node)) return [node, offset];
      const range = p.ownerDocument.createRange();
      range.selectNodeContents(p);
      range.setEnd(node, offset);
      return [original, range.toString().length];
    }
    const keep = sel && !sel.isCollapsed && (p.contains(sel.anchorNode) || p.contains(sel.focusNode));
    const start = keep && endpoint(sel.anchorNode, sel.anchorOffset),
      end = keep && endpoint(sel.focusNode, sel.focusOffset);
    p.replaceChildren(original);
    p.normalize();
    if (start && end) attempt(() => sel?.setBaseAndExtent(...start, ...end), undefined);
  } else {
    // Host re-render, edits or a newly inserted control win. Never replay the old snapshot.
    for (const w of wraps) if (w.parentNode) w.replaceWith(...Array.from(w.childNodes));
    if (!p.childElementCount) p.normalize();
  }
}
export class SafeLayers {
  private rows = new Map<HTMLElement, Split[]>();
  private owned = new WeakSet<Element>();
  private pending = new WeakMap<Node, Split>();
  private sheet?: HTMLStyleElement | undefined;
  private token = 'lb-' + Math.random().toString(36).slice(2);
  private css = '';
  private profile: TypographyLayers | null = null;
  private splitting = false;
  owns(node: Element) {
    return (
      this.owned.has(node) &&
      node.localName === 'span' &&
      node.attributes.length === 1 &&
      node.hasAttribute(layer) &&
      !node.childElementCount
    );
  }
  consumes(change: MutationRecord) {
    if (change.attributeName === marker && change.target instanceof HTMLElement)
      return change.target.getAttribute(marker) === (this.rows.has(change.target) ? this.token : null);
    if (change.type !== 'childList') return false;
    const added = this.pending.get(change.target);
    if (
      !added ||
      change.removedNodes.length !== 1 ||
      change.removedNodes[0] !== added.original ||
      !exact(change.addedNodes, added.nodes)
    )
      return false;
    this.pending.delete(change.target);
    return true;
  }
  prepare(s: TypographyState, doc: Document, split: boolean) {
    if (!s.userEnabled) return;
    if (this.splitting !== split) {
      this.clear();
      this.splitting = split;
    }
    if (this.profile !== s.layers) {
      this.css = styleRules(s, this.token);
      this.profile = s.layers;
    }
    if (s.layers.global.enabled) this.attach(doc);
  }
  private attach(doc: Document) {
    if (this.sheet) return;
    const style = doc.createElement('style');
    style.setAttribute('data-lb-typography', this.token);
    style.textContent = this.css;
    this.sheet = style;
    doc.head.append(style);
  }
  apply(row: HTMLElement, paragraphs: readonly HTMLElement[]) {
    const l = this.profile;
    if (!paragraphs.length || !this.css || !l) {
      this.release(row);
      return;
    }
    if (this.rows.has(row) || row.hasAttribute(marker)) return;
    const splits: Split[] = [];
    this.rows.set(row, splits);
    this.attach(row.ownerDocument);
    row.setAttribute(marker, this.token);
    if (!this.splitting) return;
    let budget = 256,
      chars = 32768;
    for (const p of paragraphs) {
      chars -= p.textContent?.length ?? 0;
      if (chars < 0 || budget < 96) break;
      const part = split(p, l);
      if (!part) continue;
      budget -= part.wraps.length;
      this.pending.set(p, part);
      splits.push(part);
      for (const span of part.wraps) this.owned.add(span);
    }
  }
  release(row: HTMLElement) {
    const splits = this.rows.get(row);
    if (!splits) return;
    this.rows.delete(row);
    if (row.getAttribute(marker) === this.token) row.removeAttribute(marker);
    for (const part of splits) {
      this.pending.delete(part.p);
      for (const span of part.wraps) this.owned.delete(span);
      restore(part);
    }
    if (!this.rows.size && !this.profile?.global.enabled) {
      this.sheet?.remove();
      this.sheet = undefined;
    }
  }
  clear() {
    for (const row of this.rows.keys()) this.release(row);
    this.profile = null;
    this.css = '';
    this.sheet?.remove();
    this.sheet = undefined;
  }
}
