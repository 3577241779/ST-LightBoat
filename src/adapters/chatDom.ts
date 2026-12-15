import { SafeLayers, bodyStack } from '../engines/typography/safeLayers';
import { deleting, type StHost, type HostMessage } from './stHost';
import type {
  RenderState,
  LightBoatPreferences,
  TypographyState,
  LightBoatBusinessActions,
} from '../types/contract';
import { LIGHTBOAT_LIMITS as L, LIGHTBOAT_META as M } from '../types/contract';
import { HeightCache, inspectShell } from '../engines/fluidity/pureTextRenderReduce';
import { inspectMessage } from '../engines/context/messages';
import { attempt, disposeAll, error } from '../kernel/results';
import { chatRoot, scopedElement } from './st/roots';
import { ScrollViewportArbiter } from '../kernel/scrollViewportArbiter';
import { DomObserverHub } from '../kernel/domObserverHub';
import { Scheduler, frame } from '../kernel/scheduler';

const cv = 'st-lightboat-cv-skip',
  font = 'st-lightboat-body-font';
type Properties = Record<string, string>;
/** 独立记录改动过的属性；用户或主题后续改写的值不回滚。 */
class Styles {
  private owned = new Map<HTMLElement, Map<string, { before: string; priority: string; mine: string }>>();
  private createdStyle = new WeakSet<HTMLElement>();
  private createdClass = new WeakSet<HTMLElement>();
  private lastStyle = new WeakMap<Element, string | null>();
  ours(node: Element) {
    return this.lastStyle.has(node) && this.lastStyle.get(node) === node.getAttribute('style');
  }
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
    this.lastStyle.set(el, el.getAttribute('style'));
  }
  clear() {
    for (const el of this.owned.keys()) this.release(el);
  }

  update(el: HTMLElement, props: Properties | undefined) {
    if (!props) return this.release(el);
    const old = this.owned.get(el);
    if (old) {
      if ([...old].every(([name, s]) => props[name] === s.mine)) return;
      this.release(el);
    }
    if (!el.isConnected || el.classList.contains(this.marker)) return;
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
      this.lastStyle.set(el, el.getAttribute('style'));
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
type Layout = { prefs: LightBoatPreferences; typography: TypographyState };
type Counts = { fluid: RenderState; paragraphs: number; skipped: number };
type Locate = LightBoatBusinessActions['locateMountedMessage'];

type Reason = keyof RenderState['skipped'];
type Sample = {
  readonly reason?: Reason;
  readonly body?: HTMLElement;
  readonly paragraphs?: HTMLElement[];
  readonly target?: Properties;
  readonly font?: Properties;
  readonly heightSource?: 'measured' | 'estimated';
  readonly observe?: boolean;
};
type Binding = { sample: Sample; stop: (() => void) | undefined };
const budget = 48;
const marker = 'data-lb-height-src';

// contain-intrinsic-height 需要布局坐标中的内容高度。DOMRect 仅用于判断远近，
// 它带边框、内边距及祖先缩放，反复写回会使跳过的楼层随滚动增高。
function intrinsicHeight(node: HTMLElement, style: CSSStyleDeclaration | undefined, box: DOMRect) {
  const used = style?.height?.endsWith('px') ? Number.parseFloat(style.height) : null;
  if (used !== null && style?.boxSizing !== 'border-box') return used;
  const px = (value: string | undefined) => (value ? Number.parseFloat(value) : 0);
  // auto 未解析时首选未变换的布局盒，独立文档没有布局尺寸时才回退到所提供的矩形。
  const borderBox = used ?? (node.offsetHeight || box.height);
  return (
    borderBox -
    px(style?.paddingTop) -
    px(style?.paddingBottom) -
    px(style?.borderTopWidth) -
    px(style?.borderBottomWidth)
  );
}

export class ChatDom {
  private root: HTMLElement | null = null;
  private observingLayout = false;
  private offLayout: (() => void) | undefined;
  private offClassification: (() => void) | undefined;
  private offSize: (() => void) | undefined;
  private proximity: IntersectionObserver | undefined;
  private suspended = false;
  private disabled = false;
  private dead = false;
  private cancelJump: (() => void) | undefined;
  private cleanup: Array<() => void> = [];
  private ownedCv = new Styles(cv);
  private layers = new SafeLayers();
  private ownedFont = new Styles(font);
  private heights = new HeightCache();
  private version = 0;
  private fonts = 0;
  private theme = 0;
  private themeStamp = '';
  private customCss = '';
  private render = new WeakMap<HTMLElement, number>();
  private bindings = new Map<HTMLElement, Binding>();
  private skipped = 0;
  private eligible = 0;
  private reasons: Record<Reason, number> = {
    interactiveOrMedia: 0,
    tailProtected: 0,
    editingOrFocusedOrSelected: 0,
    foreignContainment: 0,
    unsupportedOrUnknown: 0,
  };

  // chat 的结构索引和视觉候选分开维护，滚动时只处理 IO/RO 命中的行。
  private rows = new Set<HTMLElement>();
  private byId = new Map<string, Set<HTMLElement>>();
  private indexed = new WeakMap<HTMLElement, string>();
  private tail = new Set<HTMLElement>();
  private dirty = new Set<HTMLElement>();
  private sweep: Iterator<HTMLElement> | undefined;
  private near = new WeakMap<HTMLElement, boolean>();
  private resized = new WeakSet<HTMLElement>();
  private layoutEpoch = 0;
  constructor(
    private host: StHost,
    private scheduler: Scheduler,
    private layout: () => Layout,
    private onStats: (stats: Counts) => void,
    private onClassification: (flagChanged: boolean) => void,
    private arbiter = new ScrollViewportArbiter(),
    private hub = new DomObserverHub(),
  ) {}
  initial(): RenderState {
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

  private index(row: HTMLElement) {
    const id = row.getAttribute('mesid');
    if (row.parentElement !== this.root || !row.matches('.mes') || id === null) return;
    this.rows.add(row);
    this.indexed.set(row, id);
    const hits = this.byId.get(id) ?? new Set<HTMLElement>();
    hits.add(row);
    this.byId.set(id, hits);
    for (const item of hits) {
      if (hits.size > 1) this.withdraw(item);
      this.dirty.add(item);
    }
  }
  private forget(row: HTMLElement) {
    this.withdraw(row);
    this.rows.delete(row);
    this.dirty.delete(row);
    const id = this.indexed.get(row);
    if (id === undefined) return;
    this.indexed.delete(row);
    const hits = this.byId.get(id);
    hits?.delete(row);
    if (!hits?.size) this.byId.delete(id);
    else if (hits.size === 1) for (const sibling of hits) this.dirty.add(sibling);
  }
  private refreshTail() {
    const next = new Set<HTMLElement>();
    let last = this.root?.lastElementChild;
    while (last && next.size < L.tailProtectedMountedCount) {
      if (last instanceof HTMLElement && this.rows.has(last)) next.add(last);
      last = last.previousElementSibling;
    }
    for (const row of this.tail) if (!next.has(row) && this.rows.has(row)) this.dirty.add(row);
    for (const row of next)
      if (!this.tail.has(row)) {
        this.withdraw(row);
        this.dirty.add(row);
      }
    this.tail = next;
  }
  node(id: number) {
    const hits = this.byId.get(String(id));
    if (hits?.size === 1)
      for (const hit of hits) {
        if (hit.parentElement === this.root && hit.isConnected && hit.getAttribute('mesid') === String(id))
          return hit;
      }
    return undefined;
  }
  start() {
    this.connect();
    const doc = this.host.doc;
    for (const name of ['focusin', 'focusout', 'selectionchange']) {
      const listener = (e: Event) => {
        if (this.suspended || !this.observingLayout) return;
        const row = e.target instanceof Element ? e.target.closest<HTMLElement>('.mes') : null;
        if (row && this.rows.has(row)) {
          this.withdraw(row);
          this.dirty.add(row);
        }
        if (name === 'selectionchange') {
          // 选区可以跨越多楼；立即撤权，恢复仍按帧限额。
          if (hasSelection(doc))
            for (const item of this.bindings.keys()) if (hasSelection(doc, item)) this.withdraw(item);
          this.sweep = this.rows.values();
        }
        this.enqueue();
      };
      doc.addEventListener(name, listener);
      this.cleanup.push(() => doc.removeEventListener(name, listener));
    }
    if (doc.fonts?.addEventListener) {
      const settled = () => {
        if (!this.observingLayout || this.dead) return;
        this.fonts++;
        this.arbiter.layout();
        this.schedule();
      };
      doc.fonts.addEventListener('loadingdone', settled);
      doc.fonts.addEventListener('loadingerror', settled);
      this.cleanup.push(() => {
        doc.fonts.removeEventListener('loadingdone', settled);
        doc.fonts.removeEventListener('loadingerror', settled);
      });
    }
    this.schedule();
  }

  private classify(records: readonly MutationRecord[]) {
    if (this.dead) return;
    let flags = false,
      children = false;
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.target instanceof HTMLElement) {
          if (r.attributeName === 'mesid') {
            this.forget(r.target);
            this.index(r.target);
            children = true;
            continue;
          }
          flags = true;
          this.withdraw(r.target);
          this.dirty.add(r.target);
        }
        continue;
      }
      children = true;
      for (const node of r.removedNodes) if (node instanceof HTMLElement) this.forget(node);
      for (const node of r.addedNodes) if (node instanceof HTMLElement) this.index(node);
    }
    if (children) this.refreshTail();
    this.onClassification(flags);
    if (this.observingLayout && !this.suspended) this.enqueue();
  }
  private updated(records: readonly MutationRecord[]) {
    if (this.dead || this.suspended) return;
    let reindex = false;
    for (const change of records) {
      if (this.layers.consumes(change)) continue;
      const element = change.target instanceof Element ? change.target : change.target.parentElement;
      if (
        !element ||
        element === this.root ||
        change.attributeName === 'is_system' ||
        change.attributeName === 'mesid'
      )
        continue;
      if (
        element instanceof HTMLElement &&
        element.parentElement === this.root &&
        change.attributeName === 'class' &&
        this.rows.has(element) !== element.matches('.mes[mesid]')
      ) {
        this.forget(element);
        this.index(element);
        reindex = true;
        continue;
      }
      if (change.attributeName === marker) continue;
      if (change.attributeName === 'style') {
        if (this.ownedFont.ours(element) || this.ownedCv.ours(element)) continue;
        if (!element.matches('.mes,.mes_text,.del_checkbox,.for_checkbox,p')) continue;
        if (
          element instanceof HTMLElement &&
          this.ownedCv.has(element) &&
          element.style.contentVisibility === 'auto' &&
          !element.style.contain
        )
          continue;
      }
      if (change.attributeName === 'class') {
        const strip = (v: string) =>
          v
            .split(/\s+/)
            .filter((t) => t && t !== cv && t !== font)
            .join(' ');
        if (strip(change.oldValue ?? '') === strip(element.getAttribute('class') ?? '')) continue;
      }
      let row: Element | null = element;
      while (row && row.parentElement !== this.root) row = row.parentElement;
      if (!(row instanceof HTMLElement) || !this.rows.has(row)) continue;
      this.withdraw(row);
      this.render.set(row, (this.render.get(row) ?? 0) + 1);
      this.dirty.add(row);
    }
    if (reindex) this.refreshTail();
    if (this.dirty.size || reindex) this.enqueue();
  }

  private disconnectLayout() {
    this.offLayout?.();
    this.offLayout = undefined;
    this.offSize?.();
    this.offSize = undefined;
    this.proximity?.disconnect();
    this.proximity = undefined;
  }
  private connect() {
    const next = chatRoot(this.host.doc);
    const { prefs } = this.layout();
    const active = prefs.typographyEnabled || prefs.fluidityEnabled;
    if (next === this.root && this.observingLayout === active) return;
    this.disconnectLayout();
    this.reset();
    if (next !== this.root) {
      this.offClassification?.();
      this.offClassification = undefined;
      this.root = next;
      this.rows.clear();
      this.byId.clear();
      this.tail.clear();
      if (next) {
        for (const row of next.children) if (row instanceof HTMLElement) this.index(row);
        this.refreshTail();
        this.offClassification = this.hub.watch(next, 'classification', (changes) => this.classify(changes));
      }
    }
    this.observingLayout = active;
    if (!next || !active) return;
    this.offLayout = this.hub.watch(next, 'layout', (changes) => this.updated(changes));
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          if (this.dead || this.suspended || io !== this.proximity) return;
          for (const { target, isIntersecting } of entries) {
            if (!(target instanceof HTMLElement)) continue;
            const row = target.closest<HTMLElement>('.mes');
            if (!row || this.bindings.get(row)?.sample.body !== target) continue;
            this.near.set(target, isIntersecting);
            this.dirty.add(row);
          }
          if (this.dirty.size) this.enqueue();
        },
        { root: next, rootMargin: '100% 0px' },
      );
      this.proximity = io;
    }
    let initialSize = true;
    this.offSize = this.hub.measure(next, () => {
      if (this.dead || this.root !== next) return;
      if (!initialSize) this.arbiter.layout();
      initialSize = false;
      this.layoutEpoch++;
      this.schedule();
    });
  }
  private count(sample: Sample, delta: number) {
    if (sample.reason) this.reasons[sample.reason] += delta;
    else this.eligible += delta;
    if (!sample.font) this.skipped += delta;
  }
  private withdraw(row: HTMLElement) {
    const b = this.bindings.get(row);
    if (!b) return;
    this.bindings.delete(row);
    this.layers.release(row);
    this.count(b.sample, -1);
    b.stop?.();
    const { body, paragraphs, heightSource } = b.sample;
    if (body) {
      this.proximity?.unobserve(body);
      this.near.delete(body);
      this.resized.delete(body);
      this.ownedCv.release(body);
      if (heightSource && body.getAttribute(marker) === heightSource) body.removeAttribute(marker);
    }
    for (const p of paragraphs ?? []) this.ownedFont.release(p);
  }
  reset() {
    this.cancelJump?.();
    this.scheduler.invalidate('node');
    this.layers.clear();
    for (const row of this.bindings.keys()) this.withdraw(row);
    this.heights.reset();
    this.dirty.clear();
    this.sweep = undefined;
    this.version++;
  }
  fluidityChanged() {
    this.arbiter.layout();
    this.connect();
    this.ownedCv.clear();
    this.heights.reset();
    this.schedule();
  }
  typographyChanged() {
    this.arbiter.layout();
    this.connect();
    this.version++;
    this.heights.reset();
    this.ownedFont.clear();
    this.layers.clear();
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
    this.connect();
    this.sweep = this.rows.values();
    const doc = this.host.doc;
    const stamp = [
      doc.documentElement.className,
      doc.body?.className,
      doc.documentElement.getAttribute('style'),
      doc.body?.getAttribute('style'),
    ].join('\u0000');
    const css = scopedElement(doc, 'custom-style')?.textContent ?? '';
    if (this.themeStamp !== stamp || this.customCss !== css) {
      if (this.themeStamp) this.arbiter.layout();
      this.customCss = css;
      this.themeStamp = stamp;
      this.theme++;
    }
    this.enqueue();
  }
  private enqueue() {
    if (this.dead || this.disabled) return;
    this.scheduler.schedule(
      { module: 'chatDom', phase: 'layout', resource: 'chat' },
      'node',
      () => attempt(() => this.read(), null),
      (commit) => commit,
      (commit) => {
        if (
          commit &&
          attempt(() => {
            commit();
            return true;
          }, false)
        )
          return;
        this.disabled = true;
        this.reset();
        this.onStats({
          fluid: { ...this.initial(), disabledReason: error('fluidity', 'unsupported') },
          paragraphs: 0,
          skipped: 0,
        });
      },
    );
  }
  private candidates() {
    const batch = new Set<HTMLElement>();
    for (const row of this.dirty) {
      this.dirty.delete(row);
      batch.add(row);
      if (batch.size === budget) break;
    }
    while (this.sweep && batch.size < budget) {
      const next = this.sweep.next();
      if (next.done) {
        this.sweep = undefined;
        break;
      }
      batch.add(next.value);
    }
    return batch;
  }
  private sample(
    row: HTMLElement,
    message: HostMessage | undefined,
    rect: DOMRect,
    prefs: LightBoatPreferences,
    props: Properties,
    supported: boolean,
  ): Sample {
    const id = Number(row.getAttribute('mesid'));
    if (!message || !inspectMessage(message).ordinary || this.node(id) !== row)
      return { reason: 'unsupportedOrUnknown' };
    const body = row.querySelector<HTMLElement>('.mes_text');
    const doc = this.host.doc;
    let bodyStyle: CSSStyleDeclaration | undefined;
    const foreign = [row, body].some((el) => {
      if (!el) return false;
      const style = doc.defaultView?.getComputedStyle(el);
      if (el === body) bodyStyle = style;
      return (
        !!(style?.contain && style.contain !== 'none') ||
        !!(style?.contentVisibility && style.contentVisibility !== 'visible' && !this.ownedCv.has(el)) ||
        (el.classList.contains(cv) && !this.ownedCv.has(el))
      );
    });
    const previous = this.bindings.get(row)?.sample;
    const check = inspectShell(
      row,
      row.contains(doc.activeElement) || hasSelection(doc, row),
      foreign,
      (node) => this.ownedFont.ownsOnly(node) || this.layers.owns(node),
      (node) => doc.defaultView?.getComputedStyle(node).display === 'none',
      (node) => node === previous?.body && node.getAttribute(marker) === previous.heightSource,
    );
    if ('reason' in check) return check;
    const base: Sample = {
      body: check.body,
      paragraphs: check.paragraphs,
      ...(prefs.typographyEnabled && Object.keys(props).length && check.paragraphs.length
        ? { font: props }
        : {}),
    };
    if (this.tail.has(row)) return { ...base, reason: 'tailProtected' };
    if (!prefs.fluidityEnabled || !supported) return base;
    const target = check.body;
    const box = target.getBoundingClientRect(),
      margin = Math.max(250, rect.height);
    const far =
      rect.height > 0 &&
      this.near.get(target) !== true &&
      (box.bottom < rect.top - margin || box.top > rect.bottom + margin);
    const revision = {
      render: this.render.get(row) ?? 0,
      fonts: this.fonts,
      theme: this.theme,
      layout: this.layoutEpoch,
    };
    // IO 只请求撤销。解除跳过并写回一帧后才接收该目标的 RO，不能把占位高度当作校准值。
    const measured = this.resized.delete(target);
    let value = this.heights.lookup(message, target, box.width, this.version, revision);
    const validBox =
      Number.isFinite(box.height) && box.height > 0 && Number.isFinite(box.width) && box.width > 0;
    const calibrate = measured && !far && !this.ownedCv.has(target);
    const height = validBox
      ? calibrate || value === null
        ? intrinsicHeight(target, bodyStyle, box)
        : value
      : 0;
    const usable = Number.isFinite(height) && height > 0;
    if (calibrate && usable) {
      value = height;
      this.heights.put(message, {
        node: target,
        swipeKey: message.swipe_id,
        contentVersion: message.mes,
        heightPx: value,
        containerWidthPx: box.width,
        typographyVersion: this.version,
        revision,
      });
    }
    const source = value !== null ? 'measured' : 'estimated';
    const reduce = far && usable;
    return {
      ...base,
      heightSource: source,
      observe: !value && (!far || !this.proximity),
      ...(reduce
        ? { target: { 'content-visibility': 'auto', 'contain-intrinsic-height': 'auto ' + height + 'px' } }
        : {}),
    };
  }
  private apply(row: HTMLElement, sample: Sample) {
    const { body, paragraphs = [], heightSource } = sample;
    let binding = this.bindings.get(row);
    if (binding && binding.sample.body !== body) {
      this.withdraw(row);
      binding = undefined;
    }
    if (binding) {
      this.count(binding.sample, -1);
      for (const p of binding.sample.paragraphs ?? []) if (!paragraphs.includes(p)) this.ownedFont.release(p);
      if (body && !heightSource && binding.sample.heightSource === body.getAttribute(marker))
        body.removeAttribute(marker);
      binding.sample = sample;
    } else {
      binding = { sample, stop: undefined };
      this.bindings.set(row, binding);
      if (body) this.proximity?.observe(body);
    }
    this.count(sample, 1);
    if (!body) return;
    for (const p of paragraphs) this.ownedFont.update(p, sample.font);
    this.layers.apply(row, paragraphs);
    this.ownedCv.update(body, sample.target);
    if (heightSource && body.getAttribute(marker) !== heightSource) body.setAttribute(marker, heightSource);
    if (sample.observe && !binding.stop) {
      binding.stop = this.hub.measure(body, () => {
        if (this.dead || this.suspended || this.bindings.get(row) !== binding) return;
        this.resized.add(body);
        this.dirty.add(row);
        this.enqueue();
      });
    } else if (!sample.observe && binding.stop) {
      binding.stop();
      binding.stop = undefined;
    }
  }
  private read() {
    const view = this.host.view(),
      fluid = this.initial();
    const { prefs, typography } = this.layout(),
      layoutVersion = this.version;
    const rect = this.root?.getBoundingClientRect();
    const active = !view.streaming && this.observingLayout && !!rect && !deleting(this.host.doc);
    const props: Properties = {};
    const stack = bodyStack(typography);
    if (stack) props['font-family'] = stack;
    if (typography.layers.body.enabled) {
      if (prefs.fontSizePx !== null) props['font-size'] = prefs.fontSizePx + 'px';
      if (prefs.lineHeight !== null) props['line-height'] = String(prefs.lineHeight);
    }
    const updates = new Map<HTMLElement, Sample>();
    if (active) {
      for (const row of this.candidates()) {
        if (row.parentElement !== this.root) continue;
        const id = Number(row.getAttribute('mesid'));
        updates.set(row, this.sample(row, view.messages[id], rect, prefs, props, fluid.browserSupported));
      }
    }
    return () => {
      this.suspended = view.streaming;
      if (layoutVersion !== this.version) return;
      if (!active) this.reset();
      else {
        const split =
          typography.userEnabled &&
          (typography.layers.dialogue.enabled || typography.layers.custom.enabled) &&
          this.host.canSplitText();
        this.layers.prepare(typography, this.host.doc, split);
        for (const [row, sample] of updates) {
          if (row.parentElement !== this.root || !row.isConnected) continue;
          if (hasSelection(this.host.doc, row) || row.contains(this.host.doc.activeElement))
            this.withdraw(row);
          else this.apply(row, sample);
        }
      }
      this.onStats({
        fluid: {
          ...fluid,
          skipped: { ...this.reasons },
          streamingDeferred: view.streaming,
          mountedEligibleCount: this.eligible,
          activelyManagedCount: this.ownedCv.size,
        },
        paragraphs: this.ownedFont.size,
        skipped: this.skipped,
      });
      if (active && (this.sweep || this.dirty.size)) this.enqueue();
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
          unmountedApproxGap: Math.max(
            0,
            Number(this.root?.querySelector(':scope > .mes[mesid]')?.getAttribute('mesid') ?? id) - id,
          ),
        },
      };
    if (hasSelection(doc)) return { ok: true, data: { located: false, reason: 'cancelled_by_user' } };
    return new Promise<Awaited<ReturnType<Locate>>>((resolve) => {
      const lease = this.arbiter.claim('locate');
      if (!lease) return resolve({ ok: true, data: { located: false, reason: 'stale' } });
      const off: Array<() => void> = [lease.release];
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
            !lease.current() ||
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
              return this.arbiter.write(() => row.scrollIntoView({ block: 'center', behavior: 'instant' }));
            }, false),
          );
        }),
      );
    });
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    this.offClassification?.();
    this.disconnectLayout();
    disposeAll(this.cleanup);
    this.reset();
    this.rows.clear();
    this.byId.clear();
    this.tail.clear();
    this.root = null;
  }
}
