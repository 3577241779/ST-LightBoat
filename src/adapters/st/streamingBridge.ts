import type { MotionReason, StreamPort, StreamState } from '../../types/motionPorts';
import { StreamIntent, Regeneration } from '../../modules/perf/streamSmooth';
import { attempt, disposeAll, record } from '../../kernel/results';
import { frame } from '../../kernel/scheduler';
import { deleting } from '../stHost';
import { uniqueChat } from './roots';

type Method = (this: unknown, ...args: unknown[]) => unknown;
interface ChatSingleton {
  readonly 0: HTMLElement;
  readonly length: 1;
  readonly scrollTop: Method;
}
const leaseMs = 80;
const ownerSelector = '.bai-bai-toolkit-long-chat-bottom-anchor';

function verified(port: StreamPort, root: HTMLElement): ChatSingleton | null {
  const instance = port.chatElement(),
    win = port.document.defaultView;
  const jq: unknown = win && Reflect.get(win, 'jQuery');
  const fn: unknown = typeof jq === 'function' && Reflect.get(jq, 'fn');
  if (
    !record(instance) ||
    instance['length'] !== 1 ||
    instance['0'] !== root ||
    !record(fn) ||
    typeof fn['jquery'] !== 'string' ||
    !fn['jquery'].startsWith('3.') ||
    Object.getPrototypeOf(instance) !== fn ||
    typeof fn['scrollTop'] !== 'function' ||
    Object.hasOwn(instance, 'scrollTop') ||
    !Object.isExtensible(instance) ||
    instance['scrollTop'] !== fn['scrollTop'] ||
    uniqueChat(port.document, instance) !== root
  )
    return null;
  return instance as unknown as ChatSingleton;
}

/** 脱离外包链后，旧函数只保留原方法，不强持 chat、控制器或闭包。 */
function redirect(original: Method) {
  const slot: { guard?: (self: unknown, args: unknown[]) => boolean } = {};
  function wrapper(this: unknown, ...args: unknown[]) {
    return slot.guard?.(this, args) ? this : Reflect.apply(original, this, args);
  }
  return { wrapper, slot };
}

export function installScrollLease(
  receiver: ChatSingleton,
  valid: () => boolean,
  block: () => boolean,
  conflict: () => void,
) {
  if (!valid()) return null;
  const { wrapper, slot } = redirect(receiver.scrollTop);
  if (Object.hasOwn(receiver, 'scrollTop')) return null;
  const owned = () => {
    const d = Object.getOwnPropertyDescriptor(receiver, 'scrollTop');
    return d?.value === wrapper && d.configurable && d.writable && !d.enumerable;
  };
  slot.guard = (self, args) => {
    if (!attempt(() => !!owned() && valid(), false)) {
      attempt(conflict, undefined);
      return false;
    }
    return (
      self === receiver &&
      args.length === 1 &&
      typeof args[0] === 'number' &&
      args[0] === receiver[0].scrollHeight &&
      attempt(block, false)
    );
  };
  if (!valid()) return null;
  Object.defineProperty(receiver, 'scrollTop', { value: wrapper, configurable: true, writable: true });
  return () => {
    delete slot.guard;
    return !!owned() && Reflect.deleteProperty(receiver, 'scrollTop');
  };
}

export function acceptsInput(root: HTMLElement, target: EventTarget | null) {
  const doc = root.ownerDocument;
  if (
    !(target instanceof Element) ||
    !root.contains(target) ||
    doc.getSelection()?.isCollapsed === false ||
    doc.querySelector('dialog[open],[aria-modal="true"]:not([hidden])') ||
    target.closest(
      'input,textarea,button,select,[contenteditable="true"],[role="dialog"],[role="slider"],.swipe_left,.swipe_right',
    )
  )
    return false;
  for (let n: Element | null = target; n && n !== root; n = n.parentElement) {
    if (
      n.scrollHeight > n.clientHeight &&
      /auto|scroll|overlay/.test(doc.defaultView?.getComputedStyle(n).overflowY ?? '')
    )
      return false;
  }
  return true;
}
function blocked(port: StreamPort, root: HTMLElement): MotionReason | null {
  const doc = port.document;
  if (
    !port.valid() ||
    root !== port.root() ||
    !root.isConnected ||
    uniqueChat(doc, port.chatElement()) !== root
  )
    return 'stale';
  if (doc.visibilityState === 'hidden') return 'background';
  const settings: unknown = port.context().powerUserSettings;
  if (!record(settings) || settings['waifuMode'] !== false || settings['auto_scroll_chat_to_bottom'] !== true)
    return 'unsupported';
  if (
    root.querySelector(ownerSelector) ||
    (doc.defaultView && Reflect.get(doc.defaultView, '__stChatRenderOptimizerLoaded'))
  )
    return 'owner_conflict';
  if (
    root.clientHeight <= 0 ||
    port.arbiter.op !== 'idle' ||
    deleting(doc) ||
    root.querySelector('.edit_textarea,.reasoning_edit_textarea') ||
    !acceptsInput(root, root)
  )
    return 'busy';
  return null;
}
function liveProcessor(port: StreamPort) {
  const p = port.processor();
  if (!record(p) || p['isStopped'] !== false || p['isFinished'] !== false) return null;
  const abort = p['abortController'];
  const signal = record(abort) ? abort['signal'] : undefined;
  return record(signal) && signal['aborted'] === true ? null : p;
}

export function streamGuard(port: StreamPort, root: HTMLElement) {
  const intent = new StreamIntent();
  const baseline = attempt(() => verified(port, root), null);
  const baselineMethod = baseline?.scrollTop;
  let regen: Regeneration | undefined;
  const retired = new WeakSet<object>();
  let bound: object | undefined;
  const sameRound = () => !regen || (port.valid() && regen.current(port.context(), port.loadEpoch()));
  let last: StreamState | undefined;
  let tokenFrame: (() => void) | undefined;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  let active = true,
    recent = 0,
    leaseEpoch = -1;
  let release: (() => boolean) | null = null;
  let cancelFrame: (() => void) | undefined;
  let expire: ReturnType<typeof setTimeout> | undefined;
  const gap = () => root.scrollHeight - root.clientHeight - root.scrollTop;
  function publish() {
    const state = intent.state(!!release);
    if (
      active &&
      (!last || (Object.keys(state) as (keyof StreamState)[]).some((k) => state[k] !== last?.[k]))
    ) {
      last = state;
      port.emit(state);
    }
  }
  function revoke() {
    cancelFrame?.();
    cancelFrame = undefined;
    clearTimeout(expire);
    expire = undefined;
    const undo = release;
    release = null;
    if (undo && !attempt(undo, false)) intent.trip('owner_conflict');
  }
  function cancel() {
    recent = 0;
    intent.cancelGesture();
    revoke();
  }
  function trip(reason: MotionReason) {
    cancel();
    intent.trip(reason);
    publish();
  }
  function up() {
    if (!active || !intent.active(liveProcessor(port)) || !port.generating()) return;
    if (!sameRound()) return trip('stale');
    cancel();
    const risk = blocked(port, root);
    if (risk === 'busy') return;
    if (risk) return trip(risk);
    const current = intent.up(root.scrollTop);
    recent = Date.now() + 180;
    if (!port.enhanced || !current()) return;
    const receiver = verified(port, root),
      chat = port.context().chat;
    if (
      !receiver ||
      receiver !== baseline ||
      receiver.scrollTop !== baselineMethod ||
      !chat?.length ||
      !chat.at(-1)
    )
      return trip('owner_conflict');
    const method = receiver.scrollTop,
      count = chat.length,
      tail = chat.at(-1);
    const epoch = port.arbiter.streamEpoch,
      deadline = Date.now() + leaseMs;
    const valid = () => {
      if (
        !active ||
        !current() ||
        !sameRound() ||
        Date.now() >= deadline ||
        epoch !== port.arbiter.streamEpoch ||
        !intent.active(liveProcessor(port)) ||
        !port.generating() ||
        blocked(port, root) ||
        port.chatElement() !== receiver ||
        Object.getPrototypeOf(receiver)?.scrollTop !== method
      )
        return false;
      const next = port.context().chat;
      return next === chat && next.length === count && next.at(-1) === tail;
    };
    leaseEpoch = epoch;
    const invalidate = () => {
      if (epoch !== port.arbiter.streamEpoch) {
        cancel();
        publish();
      } else trip('owner_conflict');
    };
    release = attempt(
      () =>
        installScrollLease(
          receiver,
          valid,
          () => {
            // S2231 媒体补偿必须透传。普通补偿是增量写，另避开媒体未就绪的同值歧义窗。
            if (
              Array.from(root.querySelectorAll<HTMLImageElement>('.mes_media_wrapper img')).some(
                (img) => !img.complete,
              ) ||
              Array.from(
                root.querySelectorAll<HTMLMediaElement>('.mes_media_wrapper video,.mes_media_wrapper audio'),
              ).some((m) => m.readyState < 2)
            )
              return false;
            if (!intent.intercept(root.scrollTop, gap())) return false;
            port.arbiter.user('reading');
            queueMicrotask(publish);
            return true;
          },
          invalidate,
        ),
      null,
    );
    if (!release) return trip('owner_conflict');
    const finish = () => {
      revoke();
      publish();
    };
    cancelFrame = frame(() => {
      if (!attempt(valid, false)) {
        invalidate();
        return;
      }
      cancelFrame = frame(finish);
    });
    expire = setTimeout(finish, leaseMs);
    publish();
  }
  function scroll() {
    if (!active || !intent.active(liveProcessor(port))) return;
    intent.observe(root.scrollTop, gap(), Date.now() < recent);
    const state = intent.state(!!release);
    if (Math.abs(gap()) < 5) {
      cancel();
      if (port.arbiter.op === 'idle' && port.arbiter.intent === 'reading') port.arbiter.user('follow');
    } else if (state.reading && port.arbiter.op === 'idle' && port.arbiter.intent !== 'reading')
      port.arbiter.user('reading');
    publish();
  }
  function retire() {
    if (bound) retired.add(bound);
    bound = undefined;
    regen = undefined;
  }
  function end() {
    retire();
    clearTimeout(watchdog);
    tokenFrame?.();
    tokenFrame = undefined;
    cancel();
    intent.end();
    publish();
  }
  // 宿主可能在无后端时提前返回，无 ENDED。只在生成期间低频看真实处理器。
  function checkStream() {
    if (!active || !port.valid() || !port.generating()) {
      end();
      return;
    }
    if (intent.state(false).active && !liveProcessor(port)) {
      end();
      return;
    }
    watchdog = setTimeout(checkStream, 1000);
  }
  publish();
  return {
    up,
    cancel() {
      cancel();
      publish();
    },
    scroll,
    end,
    trip,
    start(dryRun: boolean, type?: unknown) {
      if (dryRun || !active) return;
      cancel();
      clearTimeout(watchdog);
      watchdog = setTimeout(checkStream, 1000);
      const overlap = !!regen && !bound;
      retire();
      intent.start();
      if (type === 'regenerate') {
        if (overlap || !port.valid()) intent.trip('stale');
        else regen = new Regeneration(port.context(), port.loadEpoch(), port.processor());
      }
      port.arbiter.stream();
      publish();
    },
    deleted(count: unknown) {
      if (!active) return;
      if (!regen || bound || !sameRound() || !regen.remove(count)) return trip('stale');
      cancel();
      publish();
    },
    token(text?: unknown) {
      if (!active) return;
      const processor = liveProcessor(port);
      if ((processor && retired.has(processor)) ||
          (regen && (!processor || !sameRound() || !regen.accept(processor, text)))) {
        // 旧令牌立即使租约失效，不能在宿主 await 的回调里同步触发布局。
        cancel();
        intent.trip('stale');
        tokenFrame ??= frame(() => { tokenFrame = undefined; publish(); });
        return;
      }
      if (!processor || !intent.token(processor)) return;
      if (bound) retired.add(bound);
      bound = processor;
      // STREAM_TOKEN_RECEIVED 由 ST await。处理器切换时也只推进内存代次，
      // 失效的旧票据由同步 guard 拒绝，通知和 DOM 恢复留在下一帧。
      port.arbiter.stream();
      tokenFrame ??= frame(() => {
        tokenFrame = undefined;
        if (!active) return;
        if (release && leaseEpoch !== port.arbiter.streamEpoch) cancel();
        publish();
      });
    },
    follow() {
      if (!active) return false;
      cancel();
      if (blocked(port, root)) return false;
      const receiver = verified(port, root);
      if (!receiver || receiver !== baseline || receiver.scrollTop !== baselineMethod) return false;
      port.arbiter.user('follow');
      const written = port.arbiter.write(() => receiver.scrollTop(root.scrollHeight));
      if (written) cancelFrame = frame(scroll);
      publish();
      return written;
    },
    dispose() {
      active = false;
      end();
    },
  };
}

export function mountStream(port: StreamPort) {
  const root = port.root(),
    { eventSource: bus, eventTypes: types } = port.context();
  const win = port.document.defaultView;
  if (!root || !bus || !types || !types['GENERATION_STARTED'] || !types['STREAM_TOKEN_RECEIVED'] || !win) {
    port.emit({ ...new StreamIntent().state(false), reason: 'unsupported' });
    return { follow: () => false, dispose: () => undefined };
  }
  const guard = streamGuard(port, root);
  const cleanup: Array<() => void> = [];
  let disposed = false;
  const subscribe = (key: string, fn: (...args: unknown[]) => void) => {
    const name = types[key];
    if (name) {
      const safe = (...args: unknown[]) => {
        if (!disposed) attempt(() => fn(...args), undefined);
      };
      cleanup.push(() => bus.removeListener(name, safe));
      bus.on(name, safe);
    }
  };
  const events = new AbortController();
  const opts = { signal: events.signal, passive: true };
  const dispose = () => {
    disposed = true;
    events.abort();
    guard.dispose();
    disposeAll(cleanup);
  };
  try {
    subscribe('GENERATION_STARTED', (_type, _options, dryRun) => guard.start(dryRun === true, _type));
    subscribe('STREAM_TOKEN_RECEIVED', guard.token);
    subscribe('GENERATION_STOPPED', guard.end);
    subscribe('GENERATION_ENDED', () => {
      if (!liveProcessor(port) || !port.generating()) guard.end();
    });
    subscribe('CHAT_CHANGED', guard.end);
    subscribe('MESSAGE_DELETED', guard.deleted);
    root.addEventListener('scroll', guard.scroll, opts);
    root.addEventListener(
      'wheel',
      (e) => {
        if (
          !e.isTrusted ||
          e.ctrlKey ||
          e.metaKey ||
          e.defaultPrevented ||
          Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
          !acceptsInput(root, e.target)
        )
          return;
        if (e.deltaY < 0) guard.up();
        else guard.cancel();
      },
      opts,
    );
    root.addEventListener(
      'keydown',
      (e) => {
        if (
          !e.isTrusted ||
          e.defaultPrevented ||
          e.isComposing ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          !acceptsInput(root, e.target)
        )
          return;
        if (['Home', 'PageUp', 'ArrowUp'].includes(e.key)) guard.up();
        else if (['End', 'PageDown', 'ArrowDown'].includes(e.key)) guard.cancel();
      },
      opts,
    );
    let drag: { x: number; y: number; id: number; bar: boolean } | null = null;
    root.addEventListener(
      'pointerdown',
      (e) => {
        drag = null;
        guard.cancel();
        if (!e.isTrusted || !e.isPrimary || !acceptsInput(root, e.target)) return;
        const bar = e.pointerType === 'mouse' && e.target === root && e.offsetX >= root.clientWidth;
        if (bar || e.pointerType === 'touch') drag = { x: e.clientX, y: e.clientY, id: e.pointerId, bar };
      },
      opts,
    );
    root.addEventListener(
      'pointermove',
      (e) => {
        if (!drag || !e.isTrusted || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 3) {
          drag = null;
          guard.cancel();
          return;
        }
        if (Math.abs(dy) < 3) return;
        if ((drag.bar ? -dy : dy) > 0) guard.up();
        else guard.cancel();
        drag.x = e.clientX;
        drag.y = e.clientY;
      },
      opts,
    );
    for (const name of ['pointerup', 'pointercancel'])
      root.addEventListener(
        name,
        () => {
          drag = null;
        },
        opts,
      );
    win.addEventListener('blur', () => guard.trip('background'), opts);
    port.document.addEventListener(
      'visibilitychange',
      () => {
        if (port.document.hidden) guard.trip('background');
      },
      opts,
    );
    return { follow: guard.follow, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
