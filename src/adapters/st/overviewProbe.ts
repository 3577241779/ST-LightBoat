import type { StHost } from '../stHost';
import { accountKey } from '../stHost';
import { attempt, record } from '../../kernel/results';
import { chatRoot, scopedElement } from './roots';

/** 从宿主读取的诊断载荷只在本轮短期分片中有效。不要持有聊天、规则或世界书的长期快照。 */
function value(source: unknown, field: string): unknown {
  return record(source) ? Object.getOwnPropertyDescriptor(source, field)?.value : undefined;
}

export function addressHint(hostname: string): 'local' | 'private_hint' | 'other_or_unknown' {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (host === 'localhost' || host === '[::1]' || host === '::1') return 'local';
  if (/^\[(?:f[cd][\da-f]{2}|fe[89ab][\da-f]):[\da-f:]+\]$/.test(host)) return 'private_hint';
  const ip = host.split('.');
  if (ip.length === 4 && ip.every((x) => /^\d{1,3}$/.test(x) && Number(x) <= 255)) {
    const [a = 0, b = 0] = ip.map(Number);
    if (a === 127) return 'local';
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254))
      return 'private_hint';
  }
  return 'other_or_unknown';
}

export function sessionCheck(host: StHost) {
  const account = accountKey(host.account()),
    epoch = host.loadEpoch;
  const { chatId, groupId, characterId } = host.context();
  return () => {
    const ctx = host.context();
    return (
      host.loadEpoch === epoch &&
      account === accountKey(host.account()) &&
      chatId === ctx.chatId &&
      groupId === ctx.groupId &&
      characterId === ctx.characterId
    );
  };
}

function validBody(body: Element | null, row: Element) {
  return (
    !!body?.classList.contains('mes_text') &&
    (body.parentElement === row ||
      (body.parentElement?.classList.contains('mes_block') === true &&
        body.parentElement.parentElement === row))
  );
}

/** 匹配 cardBridge 的 TH 证据。一般 iframe 只记规模，不能凭 iframe 取得试用资格。 */
function confirmedFrame(frame: Element, row: Element, verifyCount = true) {
  const parent = frame.parentElement;
  if (
    !parent?.matches('div.TH-render, section.TH-render, article.TH-render') ||
    !validBody(parent.parentElement, row) ||
    !frame.id.startsWith('TH-message--') ||
    (verifyCount && parent.getElementsByTagName('iframe').item(1))
  )
    return false;
  if (frame.hasAttribute('srcdoc')) return true;
  const origin = frame.ownerDocument.location?.origin;
  return (
    !!origin && origin !== 'null' && (frame.getAttribute('src') ?? '').startsWith('blob:' + origin + '/')
  );
}
const interactiveCode =
  'input,textarea,select,button,video,audio,img,details,canvas,svg,[contenteditable],a,object,embed,[tabindex]:not(.code-copy),[role=button]:not(.code-copy)';
function longBlock(block: Element, row: Element, verifyChildren = true) {
  const sel = block.ownerDocument.getSelection();
  return (
    (!sel || sel.isCollapsed) &&
    !block.contains(block.ownerDocument.activeElement) &&
    validBody(block.parentElement, row) &&
    block.childElementCount === 1 &&
    block.firstElementChild?.tagName === 'CODE' &&
    !block.closest('[contenteditable="true"],[data-st-lightboat-card],.TH-render') &&
    (!verifyChildren || !block.querySelector(interactiveCode)) &&
    block.getBoundingClientRect().height > 260
  );
}

function makeWitness(
  host: StHost,
  cap: 'coverCards' | 'foldCode',
  target: Element,
  row: Element,
  index: number,
  message: object,
) {
  const original = new WeakRef(message);
  const node = new WeakRef(target);
  const owner = new WeakRef(row);
  return () => {
    const el = node.deref(),
      shell = owner.deref();
    const message = original.deref();
    if (
      !message ||
      message !== host.context().chat?.[index] ||
      !el ||
      !shell ||
      !el.isConnected ||
      el.closest('.mes') !== shell ||
      shell.parentElement !== chatRoot(host.doc) ||
      shell.getAttribute('mesid') !== String(index)
    )
      return false;
    return cap === 'coverCards'
      ? confirmedFrame(el, shell)
      : !shell.querySelector('iframe,.TH-render,.edit_textarea,.reasoning_edit_textarea') &&
          longBlock(el, shell);
  };
}

function insideCandidate(candidate: Element | null, node: Element) {
  return candidate?.contains(node) === true;
}

function* readRows(host: StHost, root: HTMLElement, total: number) {
  let partial = false,
    iframeRows = 0,
    thRows = 0,
    longCodeRows = 0;
  const seen = new Set<number>();
  const witnesses: Partial<Record<'coverCards' | 'foldCode', () => boolean>> = {};
  const chat = host.context().chat;
  const remember = (cap: 'coverCards' | 'foldCode', target: Element, row: Element, index: number) => {
    if (witnesses[cap] || typeof WeakRef !== 'function') return;
    const message = chat?.[index];
    if (!message || typeof message !== 'object') return;
    witnesses[cap] = makeWitness(host, cap, target, row, index, message);
  };
  // 遍历真实直属子元素；不序列化正文、不读子窗口。超大树按节点分片并设总上限。
  let remaining = 100000;
  for (let row = root.firstElementChild; row; row = row.nextElementSibling) {
    if (--remaining < 0) {
      partial = true;
      break;
    }
    yield;
    if (!row.classList.contains('mes') || row.matches('template,.template_element,#bg_tabs')) continue;
    if (!row.isConnected || row.parentElement !== root) {
      partial = true;
      break;
    }
    const raw = row.getAttribute('mesid'),
      i = Number(raw);
    if (!Number.isSafeInteger(i) || i < 0 || i >= total || String(i) !== raw || seen.has(i) || !chat?.[i]) {
      partial = true;
      continue;
    }
    seen.add(i);
    let frames = 0,
      th: Element | null = null,
      block: Element | null = null,
      editor = false;
    // 每个候选容器只走一遍后代。扫描时不在大卡片或超长高亮代码上做无界 querySelectorAll。
    let card: Element | null = null,
      inside = 0;
    for (let el = row.firstElementChild; el; ) {
      if (--remaining < 0) {
        partial = true;
        break;
      }
      const skip =
        el.tagName === 'TEMPLATE' ||
        el.id === 'bg_tabs' ||
        el.classList.contains('mes') ||
        el.classList.contains('template_element');
      if (skip && insideCandidate(card, el)) {
        th = null;
        card = null;
      }
      if (skip && insideCandidate(block, el)) block = null;
      if (!skip) {
        if (card && !card.contains(el)) card = null;
        if (!th && el.classList.contains('TH-render') && validBody(el.parentElement, row)) {
          card = el;
          inside = 0;
        }
        if (el.tagName === 'IFRAME') {
          frames++;
          if (card) {
            inside++;
            if (inside === 1 && confirmedFrame(el, row, false)) th = el;
            else if (inside > 1) th = null;
          }
        }
        if (block && block.contains(el) && el.matches(interactiveCode)) block = null;
        if (!block && el.tagName === 'PRE' && longBlock(el, row, false)) block = el;
        if (
          !editor &&
          (el.classList.contains('TH-render') ||
            el.classList.contains('edit_textarea') ||
            el.classList.contains('reasoning_edit_textarea'))
        )
          editor = true;
      }
      if (!skip && el.firstElementChild) el = el.firstElementChild;
      else {
        while (el && el !== row && !el.nextElementSibling) {
          el = el.parentElement;
          if (el && el !== row) yield;
        }
        if (el && !row.contains(el)) {
          partial = true;
          break;
        }
        el = el === row ? null : (el?.nextElementSibling ?? null);
      }
      yield;
    }
    if (row.parentElement !== root || row.getAttribute('mesid') !== raw) {
      partial = true;
      break;
    }
    if (frames) iframeRows++;
    if (th) {
      thRows++;
      remember('coverCards', th, row, i);
    }
    if (block && !editor && !frames) {
      longCodeRows++;
      remember('foldCode', block, row, i);
    }
  }
  return { mounted: seen.size, partial, iframeRows, thRows, longCodeRows, witnesses };
}

export type RuleDomain = 'global' | 'scoped' | 'preset';
export interface RuleStats {
  readonly configured: number;
  readonly enabled: number;
  readonly markdownOnly: number;
  readonly fenced: number;
}
function* readDomain(engine: unknown, domain: RuleDomain) {
  // 1.19.1 extensions/regex/engine.js:11-15,108-129，仅读取原生允许域。绝不调用任何规则。
  const kind = value(value(engine, 'SCRIPT_TYPES'), domain.toUpperCase()),
    get = value(engine, 'getScriptsByType');
  if (typeof get !== 'function' || kind !== { global: 0, scoped: 1, preset: 2 }[domain]) return null;
  const raw: unknown = get(kind, { allowedOnly: false });
  yield;
  const allowed: unknown = get(kind, { allowedOnly: true });
  if (!Array.isArray(raw) || !Array.isArray(allowed) || allowed.length > raw.length || allowed.length > 10000)
    return null;
  let enabled = 0,
    markdownOnly = 0,
    fenced = 0,
    remaining = 8 * 1024 * 1024;
  for (let i = 0; i < allowed.length; i++) {
    yield;
    const script: unknown = Object.getOwnPropertyDescriptor(allowed, String(i))?.value;
    if (!record(script)) return null;
    const off = value(script, 'disabled');
    if (off === true) continue;
    if (off !== false && Object.hasOwn(script, 'disabled')) return null;
    enabled++;
    const markdown = value(script, 'markdownOnly');
    if (typeof markdown !== 'boolean' && Object.hasOwn(script, 'markdownOnly')) return null;
    if (markdown === true) markdownOnly++;
    const text = value(script, 'replaceString');
    if (typeof text !== 'string') {
      if (Object.hasOwn(script, 'replaceString')) return null;
      continue;
    }
    remaining -= text.length;
    if (remaining < 0 || text.length > 1024 * 1024) return null;
    for (let j = 0; j < text.length; j += 4096) {
      const block = text.slice(j, j + 4098);
      if (block.includes('```') || block.includes('~~~')) {
        fenced++;
        break;
      }
      yield;
    }
  }
  return { configured: raw.length, enabled, markdownOnly, fenced };
}

function* readCss(source: string) {
  const encoder = new TextEncoder();
  let bytes = 0;
  for (let start = 0; start < source.length; ) {
    let end = Math.min(start + 1024, source.length);
    const ch = source.charCodeAt(end - 1);
    if (end < source.length && ch >= 0xd800 && ch <= 0xdbff) end--;
    bytes += encoder.encode(source.slice(start, end)).byteLength;
    start = end;
    yield;
  }
  return bytes;
}

export function* probe(host: StHost) {
  const doc = host.doc,
    root = chatRoot(doc);
  const ctx = host.context();
  const source = value(ctx.powerUserSettings, 'custom_css');
  const dataCount = Array.isArray(ctx.chat) ? ctx.chat.length : null;
  const shellCount = root?.childElementCount;
  yield;
  const rows = root && dataCount !== null ? yield* readRows(host, root, dataCount) : null;
  const domains: Record<RuleDomain, RuleStats | null> = { global: null, scoped: null, preset: null };
  yield;
  const engine = host.overviewRegex();
  for (const domain of ['global', 'scoped', 'preset'] as const) {
    yield;
    try {
      domains[domain] = yield* readDomain(engine, domain);
    } catch {
      domains[domain] = null;
    }
  }
  yield;
  const bytes =
    typeof source === 'string' && source.length <= 16 * 1024 * 1024 ? yield* readCss(source) : null;
  yield;
  const editing = attempt(() => {
    const node = scopedElement(doc, 'customCSS');
    if (node?.tagName !== 'TEXTAREA' || typeof source !== 'string' || Object.hasOwn(node, 'value'))
      return null;
    return (node as HTMLTextAreaElement).value !== source;
  }, null);
  yield;
  const category = attempt(() => addressHint(doc.location?.hostname ?? ''), 'other_or_unknown' as const);
  const latest = host.context();
  if (
    root !== chatRoot(doc) ||
    shellCount !== root?.childElementCount ||
    ctx.chat !== latest.chat ||
    dataCount !== (latest.chat?.length ?? null) ||
    value(latest.powerUserSettings, 'custom_css') !== source
  )
    return null;
  return { rows, dataCount, domains, bytes, editing, category };
}

// 只在本次真实生成期间观察可信的阅读手势。必须另有真实 scroll 位移，合成事件、跟底、水平滚动无效。
export function listenForReading(host: StHost, recordIntent: () => void) {
  const root = chatRoot(host.doc);
  if (!root) return null;
  let start: number | null = null,
    until = 0;
  const pointer = (event: WheelEvent) => {
    if (
      !event.isTrusted ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    )
      return;
    if (
      event.target instanceof Element &&
      event.target.closest('input,textarea,select,[contenteditable],.TH-render')
    )
      return;
    start = event.deltaY < 0 ? root.scrollTop : null;
    until = performance.now() + 300;
  };
  const scroll = (event: Event) => {
    if (!event.isTrusted || start === null || root.scrollTop >= start || performance.now() > until) return;
    start = null;
    const processor = host.processor;
    if (
      !root.isConnected ||
      value(processor, 'isStopped') !== false ||
      value(processor, 'isFinished') !== false
    )
      return;
    recordIntent();
  };
  root.addEventListener('wheel', pointer, { passive: true });
  root.addEventListener('scroll', scroll, { passive: true });
  return () => {
    root.removeEventListener('wheel', pointer);
    root.removeEventListener('scroll', scroll);
  };
}
