import { costlyShadow, costlyBlur } from '../../modules/perf/effects';
import type { EffectsPort, EffectsState } from '../../types/motionPorts';
import { disposeAll } from '../../kernel/results';
import { frame } from '../../kernel/scheduler';

interface EffectsPolicy {
  shadow(value: string): boolean;
  blur(value: string): boolean;
  fold(height: number, stable: boolean): boolean;
}
type Undo = () => void;
function override(el: HTMLElement, name: string, value: string): Undo {
  const before = el.hasAttribute('style');
  const original = el.style.getPropertyValue(name);
  const priority = el.style.getPropertyPriority(name);
  el.style.setProperty(name, value, 'important');
  return () => {
    if (el.style.getPropertyValue(name) === value && el.style.getPropertyPriority(name) === 'important')
      el.style.setProperty(name, original, priority);
    if (!before && !el.getAttribute('style')) el.removeAttribute('style');
  };
}
function safeCode(pre: HTMLPreElement, root: HTMLElement) {
  const body = pre.parentElement,
    row = body?.closest('.mes');
  if (
    !body?.classList.contains('mes_text') ||
    !row ||
    row.parentElement !== root ||
    !(
      body.parentElement === row ||
      (body.parentElement?.parentElement === row && body.parentElement.classList.contains('mes_block'))
    ) ||
    pre.closest('.TH-render,[data-st-lightboat-card],[contenteditable="true"]') ||
    row.querySelector('iframe,.edit_textarea,.reasoning_edit_textarea,.TH-render') ||
    pre.children.length !== 1 ||
    !pre.firstElementChild?.matches('code') ||
    pre.querySelector(
      'input,textarea,select,button,video,audio,img,details,canvas,svg,[contenteditable],a,object,embed,[tabindex]:not(.code-copy),[role=button]:not(.code-copy)',
    ) ||
    pre.contains(root.ownerDocument.activeElement)
  )
    return false;
  const sel = root.ownerDocument.getSelection();
  if (sel && !sel.isCollapsed) {
    for (let i = 0; i < sel.rangeCount; i++) if (sel.getRangeAt(i).intersectsNode(pre)) return false;
  }
  return true;
}
function foldCode(pre: HTMLPreElement, open: Undo): Undo {
  const button = pre.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = '展开代码';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('data-st-lightboat-code', '');
  button.style.minHeight = '44px';
  button.addEventListener('click', open);
  const restore: Undo[] = [];
  const undo = () => {
    button.removeEventListener('click', open);
    button.remove();
    disposeAll(restore);
  };
  try {
    pre.before(button);
    restore.push(override(pre, 'max-height', '260px'));
    restore.push(override(pre, 'overflow-y', 'auto'));
    return undo;
  } catch (error) {
    undo();
    throw error;
  }
}

/** 仅处理真实聊天根、直系楼层、确认稳定的原生正文 pre。 */
function bindEffects(port: EffectsPort, policy: EffectsPolicy) {
  const root = port.root(),
    doc = port.document,
    win = doc.defaultView;
  if (!root || !win || !port.valid()) {
    port.emit({ folded: 0, blur: false, shadows: false, reason: 'unsupported' });
    return { dispose: () => undefined, refresh: () => undefined };
  }
  const events = new AbortController();
  const touched = new Map<HTMLElement, Map<string, Undo>>();
  const code = new Map<HTMLPreElement, Undo>();
  const opened = new WeakSet<HTMLPreElement>();
  const waiting = new WeakMap<HTMLPreElement, number>();
  const dirty = new Set<HTMLElement>();
  const cleanup: Undo[] = [];
  let dead = false,
    pending: Undo | null = null,
    last: EffectsState | undefined;
  const live = () => !dead && port.valid() && root.isConnected && port.root() === root;

  function publish() {
    if (dead) return;
    let blur = false,
      shadows = false;
    for (const props of touched.values()) {
      blur ||= props.has('backdrop-filter') || props.has('-webkit-backdrop-filter');
      shadows ||= props.has('box-shadow');
    }
    if (last && last.folded === code.size && last.blur === blur && last.shadows === shadows) return;
    last = { folded: code.size, blur, shadows, reason: null };
    port.emit(last);
  }
  function restore(el: HTMLElement) {
    const props = touched.get(el);
    if (!props) return;
    touched.delete(el);
    disposeAll([...props.values()]);
  }
  function unfold(pre: HTMLPreElement) {
    const undo = code.get(pre);
    code.delete(pre);
    waiting.delete(pre);
    undo?.();
  }
  function apply(el: HTMLElement, key: string) {
    const current = touched.get(el) ?? new Map<string, Undo>();
    if (current.has(key) || !live() || !root?.contains(el)) return;
    current.set(key, override(el, key, 'none'));
    touched.set(el, current);
  }
  function run() {
    pending = null;
    if (!live() || !root || !win) return;
    const writes: Undo[] = [];
    const later: HTMLElement[] = [];
    const stable = port.foldCode && !port.generating();
    let budget = 24;
    for (const el of dirty) {
      if (!budget--) break;
      dirty.delete(el);
      if (el !== root && (el.parentElement !== root || !el.matches('.mes'))) continue;
      if (port.reduceBlur || port.reduceShadows) {
        const style = win.getComputedStyle(el);
        for (const key of ['backdrop-filter', '-webkit-backdrop-filter']) {
          if (policy.blur(style.getPropertyValue(key))) writes.push(() => apply(el, key));
        }
        if (policy.shadow(style.boxShadow)) writes.push(() => apply(el, 'box-shadow'));
      }
      if (!stable || el === root) continue;
      for (const pre of el.querySelectorAll<HTMLPreElement>('.mes_text > pre')) {
        if (code.has(pre) || opened.has(pre) || !safeCode(pre, root)) continue;
        const height = pre.getBoundingClientRect().height;
        if (!policy.fold(height, true)) {
          waiting.delete(pre);
          continue;
        }
        if (waiting.get(pre) !== height) {
          waiting.set(pre, height);
          later.push(el);
          continue;
        }
        writes.push(() => {
          if (!root || !live() || port.generating() || !safeCode(pre, root) || code.has(pre)) return;
          code.set(
            pre,
            foldCode(pre, () => {
              opened.add(pre);
              unfold(pre);
              publish();
            }),
          );
        });
      }
    }
    for (const write of writes) write();
    for (const el of later) dirty.add(el);
    if (dirty.size) schedule();
    publish();
  }
  function schedule() {
    if (!dead && !pending) pending = frame(run);
  }
  function all() {
    if (!root || !live()) return;
    dirty.add(root);
    for (const row of root.querySelectorAll<HTMLElement>(':scope > .mes')) dirty.add(row);
    schedule();
  }
  function dispose() {
    dead = true;
    events.abort();
    pending?.();
    pending = null;
    disposeAll(cleanup);
    for (const pre of code.keys()) unfold(pre);
    for (const el of touched.keys()) restore(el);
    dirty.clear();
  }
  try {
    cleanup.push(
      port.hub.watch(root, 'layout', (records) => {
        if (dead) return;
        let removed = false;
        for (const change of records) {
          if (change.type === 'attributes' && change.attributeName === 'style') continue;
          const el: Element | null =
            change.target instanceof Element ? change.target : change.target.parentElement;
          const pre = el?.closest('pre');
          if (pre instanceof HTMLPreElement) unfold(pre);
          const row = el?.closest<HTMLElement>('.mes');
          if (row?.parentElement === root) dirty.add(row);
          if (change.target === root) {
            if (change.type === 'attributes') dirty.add(root);
            for (const n of change.addedNodes)
              if (n instanceof HTMLElement && n.matches('.mes')) dirty.add(n);
          }
          removed ||= !!change.removedNodes.length;
        }
        if (removed) for (const el of touched.keys()) if (!root.contains(el)) restore(el);
        if (code.size) for (const block of code.keys()) if (!safeCode(block, root)) unfold(block);
        schedule();
      }),
    );
    cleanup.push(port.hub.measure(root, all));
    doc.addEventListener(
      'selectionchange',
      () => {
        for (const block of code.keys()) if (!safeCode(block, root)) unfold(block);
        all();
      },
      { signal: events.signal },
    );
    all();
    publish();
    return { dispose, refresh: all };
  } catch (error) {
    dispose();
    throw error;
  }
}

export function mountEffects(port: EffectsPort) {
  return bindEffects(port, {
    shadow: (value) => port.reduceShadows && costlyShadow(value),
    blur: (value) => port.reduceBlur && costlyBlur(value),
    fold: (height, stable) => port.foldCode && stable && Number.isFinite(height) && height > 260,
  });
}
