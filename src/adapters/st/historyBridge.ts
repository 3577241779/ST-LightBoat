import type { HistoryPort, HistoryState } from '../../types/historyPorts';
import { chooseBatch, type BatchSample } from '../../modules/perf/longChatEngine';
import { frame } from '../../kernel/scheduler';
import { disposeAll } from '../../kernel/results';
import { uniqueElement } from './roots';

// 已派发的宿主调用无法被 AbortController 取消，重挂时也不能启动第二路。
type Flight = { waiting: boolean; finished: boolean };
const flights = new WeakMap<Document, Flight>();

// 宿主挂起时只保留文档级互斥标识。调用方可立即撤销，不把消息、面板或锚点交给宿主 Promise 长期持有。
function gate(doc: Document, key: Flight, result: Promise<void>) {
  key.waiting = true;
  const settled = () => {
    key.waiting = false;
    if (key.finished && flights.get(doc) === key) flights.delete(doc);
  };
  return result.then(settled, (err) => {
    settled();
    throw err;
  });
}
const first = (root: HTMLElement) => root.querySelector<HTMLElement>(':scope > .mes');
function index(el: Element | null) {
  const raw = el?.getAttribute('mesid');
  const n = Number(raw);
  return n >= 0 && Number.isSafeInteger(n) && raw === String(n) ? n : -1;
}

function visible(root: HTMLElement) {
  const box = root.getBoundingClientRect();
  if (!(box.height > 0)) return null;
  const rows = root.querySelectorAll<HTMLElement>(':scope > .mes');
  let lo = 0,
    hi = rows.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (rows[mid]!.getBoundingClientRect().bottom > box.top) hi = mid;
    else lo = mid + 1;
  }
  const node = rows[lo];
  if (!node) return null;
  const rect = node.getBoundingClientRect();
  if (rect.top >= box.bottom || !rect.height || index(node) < 0) return null;
  return { node, id: index(node), y: rect.top - box.top };
}

function contiguous(root: HTMLElement, oldFirst: HTMLElement, amount: number, oldId: number) {
  let row: Element | null = first(root);
  for (let i = 0; i < amount; i++) {
    if (!row || index(row) !== oldId - amount + i) return false;
    row = row.nextElementSibling;
  }
  return row === oldFirst && index(row) === oldId;
}

export function mountHistory(port: HistoryPort) {
  const { document: doc, arbiter, more } = port;
  const request = port.frame ?? frame;
  const now = port.now ?? (() => performance.now());
  const root = port.root();
  const cleanup: Array<() => void> = [];
  let dead = false,
    active = false,
    interrupted = false,
    loaded = 0,
    batch = 0;
  let dropFrame: (() => void) | undefined;
  let cancelHost: (() => void) | undefined;
  let releaseAnchor: (() => void) | undefined;
  let nativeRate: number | undefined;
  const competing = () =>
    (port.competing?.() ??
      !!(
        doc.defaultView &&
        Object.getOwnPropertyDescriptor(doc.defaultView, '__stChatRenderOptimizerLoaded')?.value
      )) ||
    !!root?.querySelector('.bai-bai-toolkit-long-chat-bottom-anchor');
  function report(phase: HistoryState['phase'], reason: HistoryState['reason'] = null) {
    if (!dead && port.valid()) port.emit({ phase, reason, loaded, batch });
    return false;
  }
  function pause() {
    return new Promise<void>((resolve) => {
      const cancel = request(() => {
        dropFrame = undefined;
        resolve();
      });
      dropFrame = () => {
        cancel();
        dropFrame = undefined;
        resolve();
      };
    });
  }
  function protectAnchor(node: HTMLElement) {
    const value = node.style.getPropertyValue('overflow-anchor');
    const priority = node.style.getPropertyPriority('overflow-anchor');
    if (priority) return;
    node.style.setProperty('overflow-anchor', 'none');
    releaseAnchor = () => {
      releaseAnchor = undefined;
      if (
        node.style.getPropertyValue('overflow-anchor') === 'none' &&
        !node.style.getPropertyPriority('overflow-anchor')
      )
        node.style.setProperty('overflow-anchor', value, priority);
    };
  }
  const ready = () =>
    !dead &&
    port.valid() &&
    !!root?.isConnected &&
    port.root() === root &&
    !doc.hidden &&
    port.canLoad() &&
    !competing();
  const hasButton = () => uniqueElement(doc, 'show_more_messages')?.parentElement === root;
  const abort = () => {
    if (!active) return;
    interrupted = true;
    releaseAnchor?.();
    dropFrame?.();
    cancelHost?.();
  };
  async function loadMore(count: number): Promise<boolean> {
    if (dead || active) return false;
    if (flights.has(doc)) return report('blocked', 'busy');
    if (!root || !more || !Number.isSafeInteger(count) || count < 1 || count > 1000)
      return report('blocked', 'unsupported');
    if (competing()) return report('blocked', 'owner_conflict');
    if (!ready()) return report('blocked', 'stale');
    const initial = index(first(root));
    if (initial < 1 || !hasButton()) return report('blocked', 'exhausted');
    const lease = arbiter.claim('prepend');
    if (!lease) return report('blocked', 'busy');
    const key: Flight = { waiting: false, finished: false };
    flights.set(doc, key);
    active = true;
    interrupted = false;
    loaded = 0;
    const limit = Math.min(count, initial);
    const current = () => !interrupted && lease.current() && ready();
    const stopped = () => report('blocked', interrupted ? 'user' : competing() ? 'owner_conflict' : 'stale');
    let sample: BatchSample | undefined;
    const start = now();
    const budget = nativeRate === undefined ? 240 : Math.max(50, nativeRate * limit * 1.2);
    try {
      protectAnchor(root);
      while (loaded < limit) {
        if (!current()) return stopped();
        const oldFirst = first(root),
          id = initial - loaded;
        if (!oldFirst || index(oldFirst) !== id || !hasButton()) return report('blocked', 'external');
        const anchor = visible(root);
        if (!anchor) return report('blocked', 'unsupported');
        const message = port.message?.(anchor.id);
        if (port.message && !message) return report('blocked', 'stale');
        batch = chooseBatch(limit - loaded, sample);
        report('loading');
        if (!current() || first(root) !== oldFirst || index(oldFirst) !== id || !hasButton())
          return stopped();
        const from = now();
        const exit = new Promise<void>((resolve) => {
          cancelHost = resolve;
        });
        const inFlight = gate(doc, key, more(batch));
        await Promise.race([inFlight, exit]);
        cancelHost = undefined;
        const ms = now() - from;
        if (!current()) return stopped();
        if (!contiguous(root, oldFirst, batch, id)) return report('blocked', 'external');
        loaded += batch;
        await pause();
        if (!current()) return stopped();
        if (
          !contiguous(root, oldFirst, batch, id) ||
          anchor.node.parentElement !== root ||
          index(anchor.node) !== anchor.id ||
          port.message?.(anchor.id) !== message
        )
          return report('blocked', 'external');
        // 宿主可能已经补偿了全部或部分，避免二次叠加 scrollHeight 差值。
        const residual =
          anchor.node.getBoundingClientRect().top - root.getBoundingClientRect().top - anchor.y;
        if (Number.isFinite(residual) && Math.abs(residual) > 0.5) {
          const ok = arbiter.write(() => {
            if (!port.valid() || port.root() !== root || !current()) return;
            root.scrollTop += residual;
          });
          if (!ok) return report('blocked', 'busy');
        }
        const end = now();
        if (batch === limit) nativeRate = (end - from) / limit;
        const previousCost: number | undefined = sample ? Math.max(sample.ms, sample.gap) : undefined;
        sample = {
          ms,
          gap: end - from,
          total: end - start,
          budget,
          size: batch,
          ...(previousCost !== undefined && batch < (sample?.size ?? 0) ? { previousCost } : {}),
        };
      }
      if (!current()) return stopped();
      report('idle');
      return true;
    } catch {
      return report('faulted', 'host_error');
    } finally {
      active = false;
      releaseAnchor?.();
      lease.release();
      cancelHost = undefined;
      key.finished = true;
      if (!key.waiting && flights.get(doc) === key) flights.delete(doc);
    }
  }
  if (root) {
    const listen = (target: EventTarget, type: string, fn: EventListener) => {
      target.addEventListener(type, fn, { passive: true, capture: true });
      cleanup.push(() => target.removeEventListener(type, fn, true));
    };
    for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) listen(root, name, abort);
    listen(doc, 'visibilitychange', abort);
    if (port.auto) {
      let previous = root.scrollTop,
        armed = true;
      listen(root, 'scroll', () => {
        const y = root.scrollTop,
          up = y < previous;
        previous = y;
        if (active || dead) return;
        if (y > 400) armed = true;
        if (!armed || y > 400 || !up || arbiter.op !== 'idle' || !ready()) return;
        armed = false;
        void loadMore(port.pageSize());
      });
    }
  }
  if (!root || !more) report('blocked', 'unsupported');
  else if (competing()) report('blocked', 'owner_conflict');
  else report('idle');
  return {
    loadMore,
    dispose() {
      if (dead) return;
      dead = true;
      abort();
      disposeAll(cleanup);
    },
  };
}
