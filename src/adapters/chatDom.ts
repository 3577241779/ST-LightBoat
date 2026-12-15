import { deleting, type StHost, type HostMessage } from './stHost';
import type {
  FluidityState,
  LightBoatPreferences,
  FontId,
  LightBoatBusinessActions,
} from '../types/contract';
import { LIGHTBOAT_LIMITS as L, LIGHTBOAT_META as M } from '../types/contract';
import { HeightCache, inspectShell, reduceEligible } from '../engines/fluidity/pureTextRenderReduce';
import { inspectMessage } from '../engines/context/messages';
import { attempt, disposeAll, error } from '../kernel/results';
import { Scheduler, frame } from '../kernel/scheduler';

const cv = 'st-lightboat-cv-skip',
  font = 'st-lightboat-body-font';
type Properties = Record<string, string>;
/** 独立记录改动过的属性；用户或主题后续改写的值不回滚。 */
class Styles {
  private owned = new Map<HTMLElement, Map<string, { before: string; priority: string; mine: string }>>();
  private createdStyle = new WeakSet<HTMLElement>();
  private createdClass = new WeakSet<HTMLElement>();
  constructor(private marker: string) {}
  has(el: HTMLElement) {
    return this.owned.has(el);
  }
  ownsOnly(node: Element) {
    if (!(node instanceof HTMLElement)) return false;
    const props = this.owned.get(node);
    return (
      !!props &&
      node.className === this.marker &&
      Array.from(node.attributes).every((a) => a.name === 'style' || a.name === 'class') &&
      props.size === node.style.length &&
      [...props].every(([name, v]) => node.style.getPropertyValue(name) === v.mine)
    );
  }
  release(el: HTMLElement) {
    const values = this.owned.get(el);
    if (!values) return;
    this.owned.delete(el);
    for (const [name, v] of values) {
      if (el.style.getPropertyValue(name) === v.mine && !el.style.getPropertyPriority(name))
        el.style.setProperty(name, v.before, v.priority);
    }
    el.classList.remove(this.marker);
    if (this.createdClass.delete(el) && !el.getAttribute('class')) el.removeAttribute('class');
    if (this.createdStyle.delete(el) && !el.getAttribute('style')) el.removeAttribute('style');
  }
  clear() {
    for (const el of this.owned.keys()) this.release(el);
  }
  prune() {
    for (const el of this.owned.keys()) if (!el.isConnected) this.release(el);
  }
  reconcile(next: Map<HTMLElement, Properties>) {
    for (const el of this.owned.keys()) if (!next.has(el)) this.release(el);
    for (const [el, props] of next) {
      if (this.has(el)) {
        const old = this.owned.get(el)!;
        if ([...old].every(([name, s]) => props[name] === s.mine)) continue;
        this.release(el);
      }
      if (!el.isConnected || el.classList.contains(this.marker)) continue;
      if (!el.hasAttribute('style')) this.createdStyle.add(el);
      if (!el.hasAttribute('class')) this.createdClass.add(el);
      const values = new Map<string, { before: string; priority: string; mine: string }>();
      for (const [name, value] of Object.entries(props)) {
        const before = el.style.getPropertyValue(name),
          priority = el.style.getPropertyPriority(name);
        if (priority) continue;
        el.style.setProperty(name, value);
        values.set(name, { before, priority, mine: el.style.getPropertyValue(name) });
      }
      if (values.size) {
        this.owned.set(el, values);
        el.classList.add(this.marker);
      }
    }
  }
  get size() {
    return this.owned.size;
  }
}
function hasSelection(doc: Document, row?: HTMLElement) {
  const sel = doc.getSelection();
  if (!sel || sel.isCollapsed) return false;
  if (!row) return true;
  for (let i = 0; i < sel.rangeCount; i++) if (sel.getRangeAt(i).intersectsNode(row)) return true;
  return false;
}
type Layout = { prefs: LightBoatPreferences; applied: FontId | null };
type Counts = { fluid: FluidityState; paragraphs: number; skipped: number };
type Locate = LightBoatBusinessActions['locateMountedMessage'];
export class ChatDom {
  private root: HTMLElement | null = null;
  private observer: MutationObserver | undefined;
  private observingLayout = false;
  private ro: ResizeObserver | undefined;
  private proximity: IntersectionObserver | undefined;
  private suspended = false;
  private observed = new Set<Element>();
  private heights = new HeightCache();
  private version = 0;
  private ownedCv = new Styles(cv);
  private ownedFont = new Styles(font);
  private cleanup: Array<() => void> = [];
  private cancelJump: (() => void) | undefined;
  private dead = false;
  private disabled = false;
  private pending = new Set<Element>();
  private bindings = new Map<
    HTMLElement,
    { body: HTMLElement; paragraphs: HTMLElement[]; message: HostMessage }
  >();
  constructor(
    private host: StHost,
    private scheduler: Scheduler,
    private layout: () => Layout,
    private onStats: (stats: Counts) => void,
    private onClassification: (flagChanged: boolean) => void,
  ) {}
  initial(): FluidityState {
    return {
      userEnabled: this.layout().prefs.fluidityEnabled,
      hostTruncation: this.host.truncation(),
      hostTruncationGuide: M.hostTruncationGuidePath,
      browserSupported: this.supported(),
      streamingDeferred: false,
      mountedEligibleCount: 0,
      activelyManagedCount: 0,
      skipped: {
        interactiveOrMedia: 0,
        tailProtected: 0,
        editingOrFocusedOrSelected: 0,
        foreignContainment: 0,
        unsupportedOrUnknown: 0,
      },
      disabledReason: null,
    };
  }
  private supported() {
    return (
      typeof CSS !== 'undefined' &&
      CSS.supports('content-visibility', 'auto') &&
      typeof ResizeObserver === 'function'
    );
  }
  private rows() {
    return Array.from(this.root?.querySelectorAll<HTMLElement>(':scope > .mes[mesid]') ?? []);
  }
  node(id: number) {
    const hits = this.root?.querySelectorAll<HTMLElement>(':scope > .mes[mesid="' + id + '"]');
    return hits?.length === 1 ? hits[0] : undefined;
  }
  start() {
    this.connect();
    const doc = this.host.doc;
    for (const name of ['focusin', 'focusout', 'selectionchange']) {
      const listener = () => {
        if (!this.suspended && this.bindings.size) this.schedule();
      };
      doc.addEventListener(name, listener);
      this.cleanup.push(() => doc.removeEventListener(name, listener));
    }
    this.schedule();
  }
  private connect() {
    const next = this.host.doc.getElementById('chat');
    const { prefs } = this.layout();
    const active = prefs.typographyEnabled || prefs.fluidityEnabled;
    if (next === this.root && this.observingLayout === active) return;
    if (next !== this.root) {
      this.observer?.disconnect();
      this.observer = undefined;
    }
    this.observingLayout = active;
    this.ro?.disconnect();
    this.proximity?.disconnect();
    this.ro = undefined;
    this.proximity = undefined;
    this.observed.clear();
    this.reset();
    this.root = next;
    if (!next || typeof MutationObserver === 'undefined') return;
    this.observer ??= new MutationObserver((records) => {
      if (this.dead) return;
      const flagChanged = records.some(
        (r) =>
          r.attributeName === 'is_system' &&
          r.target.parentNode === this.root &&
          r.target instanceof Element &&
          r.target.matches('.mes') &&
          r.oldValue !== r.target.getAttribute('is_system'),
      );
      const children = records.some(
        (r) =>
          r.type === 'childList' &&
          r.target === this.root &&
          [...r.addedNodes, ...r.removedNodes].some(
            (node) => node instanceof Element && node.matches('.mes'),
          ),
      );
      if (flagChanged || children) this.onClassification(flagChanged);
      if (this.dead || this.suspended || !this.observingLayout) return;
      let dirty = false;
      for (const change of records) {
        const element = change.target instanceof Element ? change.target : change.target.parentElement;
        if (change.attributeName === 'style' && !element?.matches('.del_checkbox,.for_checkbox')) continue;
        if (change.attributeName === 'class' && element) {
          const strip = (v: string) =>
            v
              .split(/\s+/)
              .filter((t) => t && t !== cv && t !== font)
              .join(' ');
          if (strip(change.oldValue ?? '') === strip(element.getAttribute('class') ?? '')) continue;
        }
        dirty = true;
        const row = element?.closest<HTMLElement>('.mes');
        if (row) this.withdraw(row);
      }
      if (!dirty) return;
      for (const row of this.bindings.keys()) if (row.parentElement !== this.root) this.withdraw(row);
      this.ownedCv.prune();
      this.ownedFont.prune();
      this.schedule();
    });
    this.observer.observe(next, {
      childList: true,
      subtree: true,
      characterData: active,
      attributes: true,
      ...(active ? {} : { attributeFilter: ['is_system'] }),
      attributeOldValue: true,
    });
    if (!active) return;
    if (typeof IntersectionObserver === 'function') {
      this.proximity = new IntersectionObserver(
        () => {
          if (!this.suspended) this.schedule();
        },
        { root: next, rootMargin: '100% 0px' },
      );
    }
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver((entries) => {
        if (this.suspended || this.dead) return;
        for (const e of entries) this.pending.add(e.target);
        this.schedule();
      });
      this.ro.observe(next);
    }
  }
  private withdraw(row: HTMLElement) {
    const b = this.bindings.get(row);
    if (!b) return;
    this.ownedCv.release(b.body);
    for (const p of b.paragraphs) this.ownedFont.release(p);
    this.bindings.delete(row);
  }
  reset() {
    this.cancelJump?.();
    this.scheduler.invalidate('node');
    this.ownedCv.clear();
    this.ownedFont.clear();
    this.bindings.clear();
    this.heights.reset();
    this.pending.clear();
    this.version++;
  }
  fluidityChanged() {
    this.connect();
    this.ownedCv.clear();
    this.heights.reset();
    this.schedule();
  }
  typographyChanged() {
    this.connect();
    this.version++;
    this.heights.reset();
    this.ownedFont.clear();
    this.schedule();
  }
  changed() {
    this.suspended = this.host.view().streaming;
    this.connect();
    this.reset();
    this.schedule();
  }
  schedule() {
    if (this.dead || this.disabled) return;
    this.scheduler.schedule(
      'layout',
      'node',
      () => attempt(() => this.read(), null),
      (commit) => commit,
      (commit) => {
        if (commit) commit();
        else {
          this.disabled = true;
          this.reset();
          this.onStats({
            fluid: { ...this.initial(), disabledReason: error('fluidity', 'unsupported') },
            paragraphs: 0,
            skipped: 0,
          });
        }
      },
    );
  }
  private read() {
    const v = this.host.view(),
      fluid = this.initial();
    const { prefs, applied } = this.layout();
    const rows = !v.streaming && (prefs.fluidityEnabled || prefs.typographyEnabled) ? this.rows() : [],
      target = new Map<HTMLElement, Properties>(),
      text = new Map<HTMLElement, Properties>();
    const bindings = new Map<
      HTMLElement,
      { body: HTMLElement; paragraphs: HTMLElement[]; message: HostMessage }
    >();
    const rect = this.root?.getBoundingClientRect();
    const props: Properties = {};
    if (applied) props['font-family'] = 'st-lightboat-font-' + applied;
    if (prefs.fontSizePx !== null) props['font-size'] = prefs.fontSizePx + 'px';
    if (prefs.lineHeight !== null) props['line-height'] = String(prefs.lineHeight);
    const skip = { ...fluid.skipped };
    let eligible = 0,
      skipped = 0;
    if (this.root && this.pending.has(this.root)) this.heights.reset();
    if (
      !v.streaming &&
      rect &&
      (prefs.typographyEnabled || prefs.fluidityEnabled) &&
      !deleting(this.host.doc)
    ) {
      for (const [i, row] of rows.entries()) {
        const id = Number(row.getAttribute('mesid')),
          message = v.messages[id];
        if (
          !message ||
          !inspectMessage(message).ordinary ||
          !row.isConnected ||
          String(id) !== row.getAttribute('mesid')
        ) {
          skip.unsupportedOrUnknown++;
          skipped++;
          continue;
        }
        const body = row.querySelector<HTMLElement>('.mes_text');
        const foreign = [row, body].some((el) => {
          if (!el) return false;
          const style = this.host.doc.defaultView?.getComputedStyle(el);
          return (
            !!(style?.contain && style.contain !== 'none') ||
            !!(style?.contentVisibility && style.contentVisibility !== 'visible' && !this.ownedCv.has(el)) ||
            (el.classList.contains(cv) && !this.ownedCv.has(el))
          );
        });
        const check = inspectShell(
          row,
          row.contains(this.host.doc.activeElement) || hasSelection(this.host.doc, row),
          foreign,
          (node) => this.ownedFont.ownsOnly(node),
          (node) => this.host.doc.defaultView?.getComputedStyle(node).display === 'none',
        );
        if ('reason' in check) {
          skip[check.reason]++;
          skipped++;
          continue;
        }
        bindings.set(row, { ...check, message });
        if (prefs.typographyEnabled && Object.keys(props).length && check.paragraphs.length) {
          for (const p of check.paragraphs) text.set(p, props);
        } else skipped++;
        if (i >= rows.length - L.tailProtectedMountedCount) {
          skip.tailProtected++;
          continue;
        }
        eligible++;
        if (!prefs.fluidityEnabled || !fluid.browserSupported) continue;
        const box = check.body.getBoundingClientRect(),
          margin = Math.max(250, rect.height);
        const far = rect.height > 0 && (box.bottom < rect.top - margin || box.top > rect.bottom + margin);
        let height = this.heights.lookup(message, check.body, box.width, this.version);
        if (!height || this.pending.has(check.body) || !this.ownedCv.has(check.body)) {
          height = box.height > 0 && box.width > 0 && Number.isFinite(box.height) ? box.height : null;
          if (height)
            this.heights.put(message, {
              swipeKey: message.swipe_id,
              contentVersion: message.mes,
              node: check.body,
              containerWidthPx: box.width,
              typographyVersion: this.version,
              heightPx: height,
            });
        }
        if (height && reduceEligible(i, rows.length, far, height))
          target.set(check.body, {
            'content-visibility': 'auto',
            'contain-intrinsic-height': 'auto ' + height + 'px',
          });
      }
    }
    this.pending.clear();
    return () => {
      this.suspended = v.streaming;
      this.bindings = bindings;
      this.ownedFont.reconcile(text);
      this.ownedCv.reconcile(target);
      const next = new Set<Element>([...bindings.values()].map((b) => b.body));
      for (const node of this.observed)
        if (!next.has(node)) {
          this.ro?.unobserve(node);
          this.proximity?.unobserve(node);
        }
      for (const node of next)
        if (!this.observed.has(node)) {
          this.ro?.observe(node);
          this.proximity?.observe(node);
        }
      this.observed = next;
      this.onStats({
        fluid: {
          ...fluid,
          skipped: skip,
          streamingDeferred: v.streaming,
          mountedEligibleCount: eligible,
          activelyManagedCount: this.ownedCv.size,
        },
        paragraphs: this.ownedFont.size,
        skipped,
      });
    };
  }
  async locate(input: Parameters<Locate>[0], current: () => boolean): ReturnType<Locate> {
    this.cancelJump?.();
    const doc = this.host.doc,
      id = input.originalIndex,
      row = this.node(id),
      v = this.host.view(),
      m = v.messages[id];
    if (!m || v.session.kind === 'none' || input.chatLoadEpoch !== v.session.loadEpoch)
      return { ok: true, data: { located: false, reason: 'stale' } };
    if (!row)
      return {
        ok: true,
        data: {
          located: false,
          reason: 'unmounted',
          unmountedApproxGap: Math.max(0, Number(this.rows()[0]?.getAttribute('mesid') ?? id) - id),
        },
      };
    if (hasSelection(doc)) return { ok: true, data: { located: false, reason: 'cancelled_by_user' } };
    return new Promise<Awaited<ReturnType<Locate>>>((resolve) => {
      const off: Array<() => void> = [];
      const finish = (located: boolean, reason: 'stale' | 'cancelled_by_user' = 'stale') => {
        disposeAll(off);
        this.cancelJump = undefined;
        resolve({ ok: true, data: located ? { located } : { located, reason } });
      };
      const cancel = () => finish(false);
      this.cancelJump = cancel;
      for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'selectionchange']) {
        const stop = () => {
          if (e !== 'selectionchange' || hasSelection(doc)) finish(false, 'cancelled_by_user');
        };
        doc.addEventListener(e, stop, true);
        off.push(() => doc.removeEventListener(e, stop, true));
      }
      off.push(
        frame(() => {
          if (hasSelection(doc)) return finish(false, 'cancelled_by_user');
          const view = this.host.view();
          if (
            !current() ||
            view.session.kind === 'none' ||
            view.session.loadEpoch !== input.chatLoadEpoch ||
            view.messages[id] !== m ||
            !row.isConnected ||
            this.node(id) !== row ||
            hasSelection(doc)
          )
            return cancel();
          finish(
            attempt(() => {
              row.scrollIntoView({ block: 'center', behavior: 'instant' });
              return true;
            }, false),
          );
        }),
      );
    });
  }
  destroy() {
    this.dead = true;
    this.observer?.disconnect();
    this.ro?.disconnect();
    this.proximity?.disconnect();
    this.observed.clear();
    disposeAll(this.cleanup);
    this.reset();
  }
}
