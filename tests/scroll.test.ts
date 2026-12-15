import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountStream, streamGuard, acceptsInput } from '../src/adapters/st/streamingBridge';
import type { HostContext } from '../src/adapters/stHost';
import type { StreamPort, StreamState } from '../src/types/motionPorts';
import { ScrollViewportArbiter } from '../src/kernel/scrollViewportArbiter';
import { DomObserverHub } from '../src/kernel/domObserverHub';

const cleanup: Array<() => void> = [];
afterEach(() => {
  while (cleanup.length) cleanup.pop()?.();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
function setup() {
  document.body.innerHTML = '<div id="sheld"><div id="chat"><div class="mes"></div></div></div>';
  const root = document.querySelector<HTMLElement>('#chat')!;
  Object.defineProperties(root, { scrollHeight: { value: 1200 }, clientHeight: { value: 400 } });
  root.scrollTop = 800;
  const chat = [{ mes: 'a' }, { mes: 'b' }];
  const settings = { auto_scroll_chat_to_bottom: true, waifuMode: false };
  const calls: unknown[][] = [];
  const fn = {
    jquery: '3.5.1',
    scrollTop(this: unknown, ...args: unknown[]) {
      calls.push([this, ...args]);
      if (!args.length) return root.scrollTop;
      if (typeof args[0] === 'number') root.scrollTop = Math.min(args[0], 800);
      return this;
    },
  };
  const jq: typeof fn & { 0: HTMLElement; length: number } = Object.assign(Object.create(fn) as typeof fn, {
    0: root,
    length: 1,
  });
  vi.stubGlobal(
    'jQuery',
    Object.assign(() => jq, { fn }),
  );
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(++frameId, cb);
    return frameId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const tick = () => {
    const list = [...frames.values()];
    frames.clear();
    list.forEach((cb) => cb(performance.now()));
  };
  const listeners = new Map<string, (...args: unknown[]) => void>();
  const keys = [
    'GENERATION_STARTED',
    'GENERATION_ENDED',
    'GENERATION_STOPPED',
    'STREAM_TOKEN_RECEIVED',
    'CHAT_CHANGED',
    'MESSAGE_DELETED',
  ];
  const context: HostContext = {
    chat,
    powerUserSettings: { chat_truncation: 100, ...settings },
    eventTypes: Object.fromEntries(keys.map((k) => [k, k])),
    eventSource: {
      on: (name, fn) => listeners.set(name, fn),
      removeListener: (name) => listeners.delete(name),
    },
  };
  const data = {
    valid: true,
    processor: { isFinished: false, isStopped: false } as object | null,
    generating: true,
    epoch: 1,
  };
  const states: StreamState[] = [];
  const port: StreamPort = {
    document,
    root: () => root,
    valid: () => data.valid,
    loadEpoch: () => data.epoch,
    processor: () => data.processor,
    generating: () => data.generating,
    chatElement: () => jq,
    context: () => context,
    emit: (s) => states.push(s),
    enhanced: true,
    hub: new DomObserverHub(),
    arbiter: new ScrollViewportArbiter(),
  };
  const guard = streamGuard(port, root);
  const start = () => {
    guard.start(false);
    guard.token();
  };
  const intent = () => {
    guard.up();
    root.scrollTop = 720;
    guard.scroll();
  };
  const own = () => Object.hasOwn(jq, 'scrollTop');
  const state = () => states.at(-1)!;
  cleanup.push(() => {
    guard.dispose();
    port.hub.destroy();
    port.arbiter.destroy();
  });
  return {
    root,
    chat,
    data,
    port,
    state,
    calls,
    context,
    guard,
    jq,
    fn,
    tick,
    listeners,
    start,
    intent,
    own,
  };
}

describe('A4 · 流式短租', () => {
  it('拒绝 dryRun、无 token、无处理器与合成滚轮，真实流不被内部 dryRun 清空', () => {
    const f = setup();
    f.guard.start(true);
    f.guard.token();
    f.intent();
    expect(f.own()).toBe(false);
    f.guard.start(false);
    f.intent();
    expect(f.own()).toBe(false);
    f.data.processor = null;
    f.guard.token();
    f.intent();
    expect(f.own()).toBe(false);
    f.data.processor = { isFinished: false, isStopped: false };
    f.guard.token();
    f.guard.start(true);
    f.tick();
    expect(f.state().active).toBe(true);
    const live = mountStream(f.port);
    f.listeners.get('GENERATION_STARTED')?.('normal', {}, true);
    expect(f.listeners.get('STREAM_TOKEN_RECEIVED')?.('token')).toBeUndefined();
    expect(f.state().active).toBe(false);
    f.listeners.get('GENERATION_STARTED')?.('normal', {}, false);
    f.listeners.get('STREAM_TOKEN_RECEIVED')?.('token');
    f.tick();
    expect(f.state().active).toBe(true);
    f.root.dispatchEvent(new WheelEvent('wheel', { deltaY: -80, bubbles: true }));
    expect(f.own()).toBe(false);
    live.dispose();
    expect(f.listeners.size).toBe(0);
  });
  it.each([
    {},
    { isFinished: true, isStopped: false },
    { isFinished: false, isStopped: false, abortController: { signal: { aborted: true } } },
  ])('不接受缺失 ST 处理器证据、已完成或已中断的流 %#', (processor) => {
    const f = setup();
    f.data.processor = processor;
    f.start();
    f.intent();
    f.tick();
    expect(f.state().active).toBe(false);
    expect(f.own()).toBe(false);
  });
  it('同 generation 切换真实处理器，旧槽失效，不能误熔断后续新票据', () => {
    const f = setup();
    f.start();
    f.intent();
    const next = { isFinished: false, isStopped: false };
    f.data.processor = next;
    f.guard.token();
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
    expect(f.own()).toBe(false);
    f.tick();
    f.intent();
    expect(f.own()).toBe(true);
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
  });
  it('只挡精确数字尾写，保留读、接收者、媒介高度补偿、函数参数与多参返回，两个帧后还原', () => {
    const f = setup();
    f.start();
    f.intent();
    expect(f.own()).toBe(true);
    expect(f.jq.scrollTop(1200)).toBe(f.jq);
    expect(f.calls).toHaveLength(0);
    expect(f.jq.scrollTop()).toBe(720);
    f.jq.scrollTop(721);
    expect(f.root.scrollTop).toBe(721);
    const caller = {};
    expect(f.jq.scrollTop.call(caller, 1200)).toBe(caller);
    f.jq.scrollTop(() => 1200);
    f.jq.scrollTop(1200, 2);
    f.jq.scrollTop('1200');
    expect(f.calls).toHaveLength(6);
    f.tick();
    expect(f.own()).toBe(true);
    f.tick();
    expect(f.own()).toBe(false);
    expect(f.jq.scrollTop).toBe(f.fn.scrollTop);
  });
  it.each([
    'stale',
    'processor',
    'tail',
    'delete',
    'waifu',
    'duplicate',
    'competitor',
    'generation',
    'expired',
  ])('同步拒绝 %s 后已排队的旧流尾写，不等 ST 事件', (kind) => {
    const f = setup();
    f.start();
    f.intent();
    expect(f.own()).toBe(true);
    if (kind === 'stale') f.data.valid = false;
    if (kind === 'processor') f.data.processor = {};
    if (kind === 'tail') f.chat[1] = { mes: 'c' };
    if (kind === 'delete') f.chat.pop();
    if (kind === 'waifu') Object.assign(f.context.powerUserSettings!, { waifuMode: true });
    if (kind === 'duplicate') document.body.insertAdjacentHTML('beforeend', '<div id="chat"></div>');
    if (kind === 'competitor')
      f.root.insertAdjacentHTML('beforeend', '<span class="bai-bai-toolkit-long-chat-bottom-anchor"></span>');
    if (kind === 'generation') f.guard.start(false);
    if (kind === 'expired') vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
    expect(f.own()).toBe(false);
  });
  it('只允许有实际上滑证据的操作；24px 只收徽标，5px 以内才恢复', () => {
    const f = setup();
    f.start();
    f.guard.up();
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
    f.intent();
    expect(f.state().showFollow).toBe(true);
    f.root.scrollTop = 785;
    f.guard.scroll();
    expect(f.state()).toMatchObject({ showFollow: false, reading: true });
    f.root.scrollTop = 797;
    f.guard.scroll();
    expect(f.state().reading).toBe(false);
  });
  it('外包后旧方法退为透传，清理不抹掉外部新描述符', () => {
    const f = setup();
    f.start();
    f.intent();
    const saved = f.jq.scrollTop;
    const replacement = (value: number) => saved.call(f.jq, value);
    Object.defineProperty(f.jq, 'scrollTop', { value: replacement, configurable: true });
    f.guard.dispose();
    expect(f.jq.scrollTop).toBe(replacement);
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
  });
  it('两次抢滚振荡后本轮退让，用户回底不被自己的写保护阻止', () => {
    const f = setup();
    f.start();
    for (let i = 0; i < 2; i++) {
      f.intent();
      f.root.scrollTop = 800;
      f.guard.scroll();
    }
    f.intent();
    expect(f.own()).toBe(false);
    expect(f.state().reason).toBe('oscillation');
    // 新一轮必须使用新的处理器，已退休的实例不得借重启复活。
    f.data.processor = { isFinished: false, isStopped: false };
    f.start();
    f.intent();
    expect(f.own()).toBe(true);
    expect(f.guard.follow()).toBe(true);
    expect(f.root.scrollTop).toBe(800);
    expect(f.own()).toBe(false);
  });
  it('令牌回调不得同步触发读取布局的订阅者，旧事件快照在销毁后不可复活', () => {
    const f = setup();
    let processorReads = 0,
      emits = 0;
    const h = mountStream({
      ...f.port,
      processor: () => {
        processorReads++;
        return f.data.processor;
      },
      emit: () => {
        emits++;
      },
    });
    const start = f.listeners.get('GENERATION_STARTED')!,
      token = f.listeners.get('STREAM_TOKEN_RECEIVED')!,
      end = f.listeners.get('GENERATION_ENDED')!;
    start('normal', {}, false);
    const previous = emits;
    expect(token('content')).toBeUndefined();
    expect(emits).toBe(previous);
    f.tick();
    expect(emits).toBe(previous + 1);
    h.dispose();
    const reads = processorReads;
    start('retry', {}, false);
    token('late');
    end();
    f.tick();
    expect(emits).toBe(previous + 1);
    expect(processorReads).toBe(reads);
  });
  it('更换 jQuery 原始方法后不可安装或夺回新的包装', () => {
    const f = setup();
    f.start();
    const external = () => false;
    f.fn.scrollTop = external;
    f.intent();
    expect(f.own()).toBe(false);
    expect(f.jq.scrollTop).toBe(external);
  });
  it('原生媒体加载中的同值尾写一律透传', () => {
    const f = setup();
    f.start();
    f.root.insertAdjacentHTML('beforeend', '<div class="mes_media_wrapper"><img src="/waiting"></div>');
    f.intent();
    f.jq.scrollTop(1200);
    expect(f.calls).toHaveLength(1);
  });
  it('弹层、文本选择及独立可滚区拒绝意图', () => {
    const f = setup(),
      el = document.createElement('div');
    f.root.append(el);
    expect(acceptsInput(f.root, el)).toBe(true);
    el.style.overflowY = 'auto';
    Object.defineProperty(el, 'scrollHeight', { value: 300 });
    expect(acceptsInput(f.root, el)).toBe(false);
    el.style.overflowY = 'visible';
    el.textContent = 'select';
    document.getSelection()?.selectAllChildren(el);
    expect(acceptsInput(f.root, el)).toBe(false);
    document.getSelection()?.removeAllRanges();
    el.setAttribute('role', 'dialog');
    expect(acceptsInput(f.root, el)).toBe(false);
  });
});

describe('重生成只允许同轮精确删除原尾', () => {
  function start(type = 'regenerate') {
    const f = setup();
    Object.assign(f.context, { chatId: 'A', characterId: '0' });
    const ai = { mes: 'old AI', is_user: false };
    f.chat.push(ai);
    const old = f.data.processor;
    f.guard.start(false, type);
    const token = () => {
      f.data.processor = { type, messageId: 2, isStopped: false, isFinished: false, result: 'new' };
      f.guard.token('new');
    };
    return { ...f, old, ai, token };
  }
  it('删尾但还未收到新处理器时不租；新 token 后仅拦底写并两帧释放', () => {
    const f = start();
    f.chat.pop();
    f.guard.deleted(2);
    f.guard.up();
    expect(f.own()).toBe(false);
    f.chat.push({ mes: 'new AI' });
    Object.assign(f.chat[2]!, { is_user: false });
    f.token();
    f.intent();
    expect(f.own()).toBe(true);
    f.jq.scrollTop(1200);
    expect(f.root.scrollTop).toBe(720);
    f.jq.scrollTop(708);
    expect(f.root.scrollTop).toBe(708);
    f.tick();
    f.tick();
    expect(f.own()).toBe(false);
    expect(f.state()).toMatchObject({ reason: null, blockedWrites: 1 });
  });
  it.each(['normal','two','mismatch','prefix','after-prefix','chat','epoch','duplicate','reused','late',
    'processor','wrong-index','earlier-token','late-token','no-delete','inactive','after-reload','drift-after-token',
    'double-start','wrong-role','wrong-type','new-tail-drift'])('拒绝 %s，后续 token 不得洗掉熔断', kind => {
    const f = start(kind === 'normal' ? 'normal' : 'regenerate');
    if (kind === 'prefix') f.chat[0] = { mes: 'a' };
    if (kind === 'chat') f.context.chatId = 'B';
    if (kind === 'epoch') f.data.epoch++;
    if (kind === 'wrong-role') f.ai.is_user = true;
    if (kind === 'earlier-token') f.guard.token('late');
    if (kind === 'double-start') f.guard.start(false, 'regenerate');
    if (kind === 'inactive') f.data.valid = false;
    f.chat.pop();
    if (kind === 'two') f.chat.pop();
    if (kind !== 'no-delete') f.guard.deleted(kind === 'mismatch' ? 1 : f.chat.length);
    f.data.valid = true;
    if (kind === 'duplicate') f.guard.deleted(2);
    if (kind === 'after-prefix') f.chat[0] = { mes: 'a' };
    if (kind === 'after-reload') f.data.epoch++;
    f.chat.push(kind === 'reused' ? f.ai : { mes: 'new AI', ...{ is_user: false } });
    if (kind === 'late') f.guard.token('late');
    if (['processor','wrong-index','wrong-type','late-token'].includes(kind)) {
      const p = { type: kind === 'wrong-type' ? 'normal' : 'regenerate',
        messageId: kind === 'wrong-index' ? 1 : 2, isStopped: false, isFinished: false, result: 'new' };
      f.data.processor = kind === 'processor' ? Object.assign(f.old!, p) : p;
      f.guard.token(kind === 'late-token' ? 'obsolete' : 'new');
    }
    f.token();
    if (kind === 'new-tail-drift') f.chat[2] = {...f.chat[2]!,mes:'other'};
    if (kind === 'drift-after-token') f.data.epoch++;
    f.intent();
    f.tick();
    expect(f.own()).toBe(false);
    expect(f.state().reason).toBe('stale');
  });
});
