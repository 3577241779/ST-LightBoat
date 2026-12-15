import type { HostMessage } from '../stHost';
import type { CardOwner, CardPort, CardState, CardTarget, MotionReason } from '../../types/motionPorts';
import { attempt, disposeAll, record } from '../../kernel/results';
import { frame } from '../../kernel/scheduler';
import { CardSession, WakeQueue, sameTarget, type Retrievable } from '../../modules/perf/cardHibernation';

const cooperative = Symbol.for('st-lightboat.card-owner.v1');
const marker = 'data-st-lightboat-cover';
const cardSelector =
  '.mes_text > .TH-render,.mes_text > [data-st-lightboat-card],.mes_media_wrapper > .mes_img_container';

function ownerFor(el: HTMLElement): CardOwner | null {
  const owner: unknown = Object.getOwnPropertyDescriptor(el, cooperative)?.value;
  if (!record(owner) || typeof owner['prepare'] !== 'function' || typeof owner['resume'] !== 'function')
    return null;
  return owner as unknown as CardOwner;
}

function eligibleBlock(node: HTMLElement, root: HTMLElement) {
  const row = node.closest<HTMLElement>('.mes');
  const parent = node.parentElement;
  if (
    !row ||
    row.parentElement !== root ||
    !parent ||
    !node.matches(cardSelector) ||
    (parent.parentElement !== row &&
      !(parent.parentElement?.classList.contains('mes_block') && parent.parentElement.parentElement === row))
  )
    return null;
  if (parent.matches('.mes_media_wrapper')) {
    if (
      parent.querySelectorAll(':scope > .mes_media_container').length !== 1 ||
      !node.querySelector(':scope > img.mes_img:only-of-type') ||
      node.matches('.img_swipes') ||
      node.querySelector('video,audio,iframe,.mes_img_swipes')
    )
      return null;
  } else if (!node.matches('div,section,article')) return null;
  else if (!ownerFor(node)) {
    const frames = node.querySelectorAll('iframe'),
      f = frames[0];
    if (
      !node.classList.contains('TH-render') ||
      frames.length !== 1 ||
      !f ||
      !f.id.startsWith('TH-message--') ||
      f.parentElement !== node ||
      !(f.hasAttribute('srcdoc') || f.src.startsWith('blob:' + root.ownerDocument.location?.origin + '/'))
    )
      return null;
  }
  return row;
}

/** 只验证 ST 单张、同源、无查询参数、非动画 JPEG。验证失败继续保留视觉折叠。 */
function staticImage(
  block: HTMLElement,
  message: HostMessage,
  valid: () => boolean,
  sameResource: (raw: string) => boolean,
): Retrievable | null {
  if (!block.parentElement?.matches('.mes_media_wrapper') || !record(message.extra)) return null;
  const list = message.extra['media'];
  const image = block.querySelector<HTMLImageElement>(':scope > img.mes_img');
  if (
    !image ||
    !image.complete ||
    image.naturalWidth * image.naturalHeight < 512 * 512 ||
    image.hasAttribute('srcset') ||
    image.hasAttribute('onload') ||
    image.hasAttribute('onerror') ||
    !Array.isArray(list) ||
    list.length !== 1 ||
    !record(list[0])
  )
    return null;
  const raw = image.getAttribute('src'),
    doc = block.ownerDocument;
  if (!raw || raw.length > 1024 || raw !== list[0]['url']) return null;
  const url = attempt(() => new URL(raw, doc.baseURI), null);
  if (
    !url ||
    !/^https?:$/.test(url.protocol) ||
    url.origin !== doc.location?.origin ||
    url.search ||
    url.hash ||
    url.username ||
    url.password ||
    !/^\/user\/images\/.+\.jpe?g$/i.test(url.pathname) ||
    /%2f|%5c/i.test(url.pathname) ||
    image.currentSrc !== url.href
  )
    return null;
  const width = image.naturalWidth,
    height = image.naturalHeight;
  return {
    async prepare(target, signal) {
      const check = new Image();
      if (typeof check.decode !== 'function' || !valid()) return null;
      check.src = url.href;
      await check.decode();
      if (signal.aborted || !valid() || check.naturalWidth !== width || check.naturalHeight !== height)
        return null;
      let mine = false;
      return {
        resourceKey: url.href,
        width,
        height,
        commitRelease(stamp) {
          if (
            signal.aborted ||
            !sameTarget(target, stamp) ||
            !valid() ||
            image.parentElement !== block ||
            image.currentSrc !== url.href ||
            image.getAttribute('src') !== raw ||
            image.hasAttribute('srcset') ||
            !sameResource(raw) ||
            !block.hasAttribute(marker)
          )
            return false;
          image.removeAttribute('src');
          mine = true;
          return true;
        },
        resume() {
          if (!mine) return true;
          mine = false;
          if (
            !sameResource(raw) ||
            image.parentElement !== block ||
            !block.hasAttribute(marker) ||
            image.hasAttribute('src') ||
            image.hasAttribute('srcset')
          )
            return false;
          image.setAttribute('src', raw);
          return true;
        },
      };
    },
  };
}

function selected(doc: Document, row: HTMLElement) {
  const sel = doc.getSelection();
  if (!sel || sel.isCollapsed) return false;
  for (let i = 0; i < sel.rangeCount; i++) if (sel.getRangeAt(i).intersectsNode(row)) return true;
  return false;
}

function unsafe(row: HTMLElement, doc: Document) {
  const pip = doc.pictureInPictureElement;
  if (
    row.contains(doc.activeElement) ||
    (pip && row.contains(pip)) ||
    selected(doc, row) ||
    row.matches('.last_mes,.editing,.is_editing') ||
    row.querySelector(
      '.edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable="true"],input.del_checkbox:checked',
    )
  )
    return true;
  return Array.from(row.querySelectorAll<HTMLMediaElement>('audio,video')).some((m) => !m.paused && !m.ended);
}

/** 仅给可独立布局的块加隐藏属性，保持原位，绝不移动 iframe 或接管正文。 */
function cover(el: HTMLElement, box: DOMRect, open: () => void) {
  if (el.hasAttribute(marker) || el.hasAttribute('inert') || box.height < 44 || box.width < 84) return null;
  const doc = el.ownerDocument;
  const style = doc.defaultView?.getComputedStyle(el);
  if (
    !style ||
    ['absolute', 'fixed', 'sticky'].includes(style.position) ||
    ['none', 'contents', 'inline'].includes(style.display) ||
    style.visibility === 'hidden'
  )
    return null;
  const height = el.offsetHeight || box.height;
  // ST style.css:5184 下媒体容器 width:fit-content。隐藏/释放子图会让外框宽度归零。
  const width = el.offsetWidth || box.width;
  const button = doc.createElement('button');
  button.type = 'button';
  button.setAttribute('data-st-lightboat-wake', '');
  button.style.cssText = 'position:absolute;z-index:1;min-height:44px;max-width:100%;overflow-wrap:anywhere';
  button.textContent = '展开历史内容';
  button.addEventListener('click', open);
  const values = [
    ['width', width + 'px'],
    ['height', height + 'px'],
    ['box-sizing', 'border-box'],
    ['visibility', 'hidden'],
    ['content-visibility', 'hidden'],
  ] as const;
  const before = el.hasAttribute('style');
  const restore: Array<() => void> = [];
  const uncover = () => {
    button.removeEventListener('click', open);
    button.remove();
    disposeAll(restore);
    if (!before && el.getAttribute('style') === '') el.removeAttribute('style');
    if (el.getAttribute('inert') === '') el.removeAttribute('inert');
    if (el.getAttribute(marker) === 'v1') el.removeAttribute(marker);
  };
  try {
    el.before(button);
    el.setAttribute(marker, 'v1');
    el.setAttribute('inert', '');
    for (const [key, value] of values) {
      const old = el.style.getPropertyValue(key),
        priority = el.style.getPropertyPriority(key);
      el.style.setProperty(key, value, 'important');
      restore.push(() => {
        if (el.style.getPropertyValue(key) === value && el.style.getPropertyPriority(key) === 'important')
          el.style.setProperty(key, old, priority);
      });
    }
    return uncover;
  } catch {
    uncover();
    return null;
  }
}

type Entry = {
  row: HTMLElement;
  card: HTMLElement;
  session: CardSession;
  owner: CardOwner | null;
  distance: number;
};
function revision(message: HostMessage) {
  let value = 2166136261;
  // 只在目标候选复核时取样，不复制原文或向卡片传正文摘要。
  for (const source of [message.mes, record(message.extra) ? message.extra['display_text'] : null]) {
    if (typeof source === 'string') {
      for (let i = 0; i < source.length; i++) value = Math.imul(value ^ source.charCodeAt(i), 16777619);
    }
    value = Math.imul(value ^ 0x10000, 16777619);
  }
  return value;
}
export function mountCards(port: CardPort) {
  const root = port.root(),
    doc = port.document;
  const empty = { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0 };
  if (!root || !port.valid() || !Number.isInteger(port.keep) || port.keep < 1 || port.keep > 5) {
    port.emit({ ...empty, reason: 'unsupported' });
    return { dispose: () => Promise.resolve(), refresh: () => undefined };
  }
  let alive = true;
  let failure: MotionReason | null = null;
  let previous: CardState | undefined;
  const candidates = new Set<HTMLElement>();
  const manual = new WeakSet<HTMLElement>();
  const entries = new Map<HTMLElement, Entry>();
  const dirty = new Set<HTMLElement>();
  const serials = new WeakMap<object, number>();
  let serial = 0,
    composing: Element | null = null,
    dragging: Element | null = null;
  const events = new AbortController();
  const opts = { capture: true, passive: true, signal: events.signal };
  const jobs = new WakeQueue(() => undefined);
  const queue = new WakeQueue((ok) => {
    if (!ok) failure = 'restore_failed';
    publish();
  });
  const report = (reason: MotionReason) => {
    if (alive) failure = reason;
  };
  const live = () => alive && root.isConnected && port.valid() && port.root() === root;
  function id(obj: object) {
    if (!serials.has(obj)) serials.set(obj, ++serial);
    return serials.get(obj)!;
  }
  const target = (card: HTMLElement, row: HTMLElement): CardTarget | null => {
    if (
      !live() ||
      manual.has(card) ||
      row.contains(composing) ||
      row.contains(dragging) ||
      eligibleBlock(card, root) !== row ||
      unsafe(row, doc) ||
      port.generating()
    )
      return null;
    const raw = row.getAttribute('mesid'),
      chat = port.chat();
    if (!raw || !/^[1-9]\d*$/.test(raw)) return null;
    const i = Number(raw),
      msg = chat[i];
    if (
      !msg ||
      i >= chat.length - port.keep ||
      (msg.is_system !== undefined && msg.is_system !== false) ||
      (msg.is_hidden !== undefined && msg.is_hidden !== false)
    )
      return null;
    const swipe = msg.swipe_id ?? 0;
    if (typeof swipe !== 'number' || !Number.isSafeInteger(swipe) || swipe < 0) return null;
    // Vue Teleport 可重用同一个 div，实际 iframe 或媒体节点更换即换代。
    const content = card.querySelector(':scope > iframe,:scope > img.mes_img') ?? card;
    return {
      stamp: Object.freeze({ ...port.stamp }),
      messageHandle: id(msg),
      sourceIndex: i,
      swipeId: swipe,
      contentRev: revision(msg),
      nodeRev: id(content),
    };
  };
  const valid = (e: Entry) =>
    entries.get(e.card) === e &&
    e.owner === ownerFor(e.card) &&
    sameTarget(e.session.target, target(e.card, e.row));

  // 恢复在 scope 撤权后也必须可用。只核对资源自身，不以可见性/代次失效为由误伤原图。
  function sameResource(e: Entry, raw: string) {
    const t = e.session.target,
      msg = port.chat()[t.sourceIndex];
    if (
      !msg ||
      id(msg) !== t.messageHandle ||
      (msg.swipe_id ?? 0) !== t.swipeId ||
      e.card.closest('.mes') !== e.row ||
      e.row.getAttribute('mesid') !== String(t.sourceIndex)
    )
      return false;
    const media = record(msg.extra) ? msg.extra['media'] : null;
    return Array.isArray(media) && media.length === 1 && record(media[0]) && media[0]['url'] === raw;
  }
  function publish() {
    if (!alive) return;
    const counts = { ...empty, waking: queue.size };
    for (const card of candidates)
      if (card.classList.contains('TH-render') && !ownerFor(card)) counts.thUnmanaged++;
    for (const { session } of entries.values()) {
      if (session.phase === 'suspended' || session.phase === 'covered' || session.phase === 'released')
        counts[session.phase]++;
    }
    const next = { ...counts, reason: failure };
    if (
      !previous ||
      (Object.keys(next) as (keyof CardState)[]).some((key) => previous?.[key] !== next[key])
    ) {
      previous = next;
      port.emit(next);
    }
  }
  function wake(e: Entry, click = false) {
    if (entries.get(e.card) !== e) return;
    entries.delete(e.card);
    if (click) manual.add(e.card);
    const ticket = e.session.reveal();
    if (ticket) queue.enqueue(ticket, click ? -1 : e.distance);
  }

  let cancel: (() => void) | undefined;
  function schedule() {
    if (alive && !cancel) cancel = frame(run);
  }
  function reconsider(node: HTMLElement) {
    dirty.add(node);
    schedule();
  }
  function all() {
    for (const card of candidates) dirty.add(card);
    schedule();
  }
  let near: IntersectionObserver | undefined, far: IntersectionObserver | undefined;
  let previousTop = root.scrollTop;
  let observedHeight = 0;
  function resetIntersections() {
    if (
      typeof IntersectionObserver === 'undefined' ||
      !root ||
      !alive ||
      observedHeight === root.clientHeight
    )
      return;
    observedHeight = root.clientHeight;
    near?.disconnect();
    far?.disconnect();
    const onCross = (changes: IntersectionObserverEntry[]) => {
      for (const entry of changes)
        if (entry.target instanceof HTMLElement && candidates.has(entry.target)) reconsider(entry.target);
    };
    near = new IntersectionObserver((changes) => {
      if (!alive) return;
      // 近场撤销先于远场 24 张预算；不能把解遮等到下一次全量整理。
      for (const change of changes) {
        if (!change.isIntersecting || !(change.target instanceof HTMLElement)) continue;
        const entry = entries.get(change.target);
        if (entry) wake(entry);
      }
      onCross(changes);
    }, { root, rootMargin: observedHeight + 'px 0px' });
    far = new IntersectionObserver(onCross, { root, rootMargin: observedHeight * 2 + 'px 0px' });
    for (const card of candidates) {
      near.observe(card);
      far.observe(card);
    }
  }
  function scan(parent: Element) {
    const add = (node: HTMLElement) => {
      if (!root || !eligibleBlock(node, root) || candidates.has(node)) return;
      candidates.add(node);
      near?.observe(node);
      far?.observe(node);
      reconsider(node);
    };
    if (parent instanceof HTMLElement && parent.matches(cardSelector)) add(parent);
    for (const card of parent.querySelectorAll<HTMLElement>(cardSelector)) add(card);
  }
  function forget(card: HTMLElement) {
    candidates.delete(card);
    dirty.delete(card);
    near?.unobserve(card);
    far?.unobserve(card);
    const e = entries.get(card);
    if (e) wake(e);
  }
  function coveredAndFar(e: Entry) {
    if (!root || !valid(e) || e.card.getAttribute(marker) !== 'v1' || !e.card.hasAttribute('inert'))
      return false;
    const view = root.getBoundingClientRect(),
      box = e.card.getBoundingClientRect();
    return (
      view.height > 0 &&
      box.width >= 84 &&
      box.height >= 44 &&
      Math.max(view.top - box.bottom, box.top - view.bottom) > view.height
    );
  }
  function run() {
    cancel = undefined;
    if (!live() || !root) {
      for (const e of entries.values()) wake(e);
      report('stale');
      publish();
      return;
    }
    const rect = root.getBoundingClientRect(),
      h = rect.height;
    const covers: Array<{ e: Entry; box: DOMRect }> = [];
    const wakes: Entry[] = [];
    const later: HTMLElement[] = [];
    // 读写分离，每次最多校验 24 张。始终按真实原消息索引判断 K。
    let budget = 24;
    for (const card of dirty) {
      if (!budget--) break;
      dirty.delete(card);
      const row = eligibleBlock(card, root);
      if (!row) {
        forget(card);
        continue;
      }
      const key = target(card, row),
        box = card.getBoundingClientRect();
      let e = entries.get(card);
      const distance = Math.max(0, rect.top - box.bottom, box.top - rect.bottom);
      if (
        !key ||
        h <= 0 ||
        box.width < 84 ||
        box.height < 44 ||
        distance <= h ||
        (e && (!sameTarget(e.session.target, key) || e.row !== row))
      ) {
        if (e) {
          e.distance = distance;
          wakes.push(e);
        }
        continue;
      }
      if (!e && distance > h * 2) {
        e = { card, row, owner: ownerFor(card), session: new CardSession(Object.freeze(key)), distance };
        entries.set(card, e);
      }
      if (!e) continue;
      e.distance = distance;
      if (e.session.eligible(Date.now(), distance > h * 2)) covers.push({ e, box });
      else if (e.session.phase === 'eligible') later.push(card);
      else if (e.session.phase === 'active' || !card.hasAttribute(marker) || !card.hasAttribute('inert'))
        wakes.push(e);
    }
    for (const e of wakes.sort((a, b) => a.distance - b.distance)) wake(e);
    for (const { e, box } of covers) {
      if (!valid(e)) {
        wake(e);
        continue;
      }
      const remove = cover(e.card, box, () => {
        wake(e, true);
        publish();
      });
      if (!remove) {
        wake(e);
        continue;
      }
      e.session.cover(remove);
      const current = () => coveredAndFar(e);
      const owner = port.cooperate && !failure ? e.owner : null;
      const media =
        !owner && !failure && port.releaseMedia
          ? staticImage(e.card, port.chat()[e.session.target.sourceIndex]!, current, (raw) =>
              sameResource(e, raw),
            )
          : null;
      if (owner || media) {
        // 最多两个协作请求/图片验证在途。排队期间身份可变，绝不复用旧的许可。
        jobs.enqueue(async () => {
          try {
            if (!failure && current()) await e.session.deepen(owner, media, current, report);
          } catch {
            report('protocol_failed');
          } finally {
            if (!attempt(current, false)) wake(e);
            publish();
          }
          return true;
        }, e.distance);
      }
    }
    for (const card of later) dirty.add(card);
    if (dirty.size) schedule();
    publish();
  }

  const cleanup: Array<() => void> = [];
  async function drain() {
    await jobs.drain();
    await queue.drain();
  }
  function dispose() {
    if (!alive) return drain();
    alive = false;
    events.abort();
    cancel?.();
    near?.disconnect();
    far?.disconnect();
    disposeAll(cleanup);
    for (const e of entries.values()) wake(e);
    composing = dragging = null;
    dirty.clear();
    candidates.clear();
    return drain();
  }

  try {
    resetIntersections();
    scan(root);
    cleanup.push(
      port.hub.measure(root, () => {
        resetIntersections();
        all();
      }),
    );
    cleanup.push(
      port.hub.watch(root, 'layout', (records) => {
        if (!alive) return;
        let structural = false;
        const changed = new Set<Element>();
        for (const m of records) {
          if (m.type === 'childList') {
            if (m.target instanceof HTMLElement && m.target.matches(cardSelector)) scan(m.target);
            for (const n of m.addedNodes) if (n instanceof Element) scan(n);
            if (m.target === root) structural = true;
          }
          const el: Element | null = m.target instanceof Element ? m.target : m.target.parentElement;
          const row: Element | null | undefined = el?.closest('.mes');
          if (row && row.parentElement === root) changed.add(row);
        }
        for (const card of candidates) {
          if (!card.isConnected || !root.contains(card)) {
            forget(card);
            continue;
          }
          const row = card.closest('.mes');
          if (!structural && (!row || !changed.has(row))) continue;
          const e = entries.get(card);
          if (e && !valid(e)) wake(e);
          reconsider(card);
        }
        if (structural) publish();
      }),
    );
    root.addEventListener(
      'scroll',
      () => {
        if (!alive) return;
        // 大跨度跳楼时 IO 通知可能晚两帧。scroll 在绘制前同步撤销近场自有遮罩。
        const top = root.scrollTop;
        const jump = Math.abs(top - previousTop) >= root.clientHeight;
        previousTop = top;
        if (entries.size && (jump || !near || !far)) {
          const view = root.getBoundingClientRect();
          const close: Entry[] = [];
          for (const entry of entries.values()) {
            const box = entry.card.getBoundingClientRect();
            if (box.bottom >= view.top - view.height && box.top <= view.bottom + view.height)
              close.push(entry);
          }
          for (const entry of close) wake(entry);
          if (close.length) schedule();
        }
        if (!near || !far) all();
      },
      opts,
    );
    root.addEventListener(
      'compositionstart',
      (ev) => {
        composing = ev.target instanceof Element ? ev.target : null;
        all();
      },
      opts,
    );
    root.addEventListener(
      'dragstart',
      (ev) => {
        dragging = ev.target instanceof Element ? ev.target : null;
        all();
      },
      opts,
    );
    root.addEventListener(
      'compositionend',
      () => {
        composing = null;
        all();
      },
      opts,
    );
    doc.addEventListener(
      'dragend',
      () => {
        dragging = null;
        all();
      },
      opts,
    );
    for (const event of [
      'focusin',
      'focusout',
      'play',
      'pause',
      'enterpictureinpicture',
      'leavepictureinpicture',
      'load',
    ])
      root.addEventListener(event, all, opts);
    doc.addEventListener('selectionchange', all, opts);
    publish();
    return { dispose, refresh: all };
  } catch (error) {
    void dispose();
    throw error;
  }
}
