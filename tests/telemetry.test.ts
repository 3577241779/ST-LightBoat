import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture, business, state } from './helpers';
const start = 'GENERATION_STARTED',
  token = 'STREAM_TOKEN_RECEIVED',
  end = 'GENERATION_ENDED',
  stop = 'GENERATION_STOPPED';
const chat = 'CHAT_COMPLETION_PROMPT_READY',
  before = 'GENERATE_BEFORE_COMBINE_PROMPTS',
  after = 'GENERATE_AFTER_COMBINE_PROMPTS';
function events() {
  const f = fixture(),
    bus = new Map<string, Set<(...xs: unknown[]) => void>>();
  f.ctx.eventTypes = Object.fromEntries([start, token, end, stop, chat, before, after].map((k) => [k, k]));
  f.ctx.eventSource = {
    on(k, cb) {
      if (!bus.has(k)) bus.set(k, new Set());
      bus.get(k)!.add(cb);
    },
    removeListener(k, cb) {
      bus.get(k)?.delete(cb);
    },
  };
  const c = f.create(),
    a = business(c);
  const emit = (k: string, ...args: unknown[]) => {
    for (const cb of [...(bus.get(k) ?? [])]) cb(...args);
  };
  const read = () => state(c).telemetry;
  return { ...f, c, a, bus, emit, read, run: () => emit(start, 'normal', {}, false) };
}
afterEach(() => vi.restoreAllMocks());
describe('v4 原生只读遥测', () => {
  it('未开启不订阅流；累计文本覆盖，TTFT 忽略空首包，停止覆盖同栈 ENDED', () => {
    const f = events();
    expect(f.bus.get(token)?.size ?? 0).toBe(0);
    expect(f.a.setTelemetryEnabled).toBeTypeOf('function');
    expect(f.a.setTelemetryEnabled(true).ok).toBe(true);
    let time = 100;
    vi.spyOn(performance, 'now').mockImplementation(() => time);
    f.run();
    time = 120;
    f.emit(token, '');
    time = 250;
    f.emit(token, '甲');
    time = 800;
    f.emit(token, '甲乙丙丁');
    time = 1100;
    f.emit(end, 7);
    f.emit(stop);
    expect(f.read().rounds).toMatchObject([
      {
        status: 'stopped',
        ttftMs: 150,
        durationMs: 1000,
        chars: 4,
        charsPerSecond: 4,
        estimatedTokensPerSecond: 2,
      },
    ]);
    expect(f.read().active).toBeNull();
    f.c.destroy();
    expect(f.bus.get(token)?.size).toBe(0);
  });
  it('非流式不虚构字数；模拟请求不建样本，重复 START 记中断，切聊断代', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    f.emit(start, 'normal', {}, true);
    f.emit(token, 'private');
    f.emit(end);
    expect(f.read().rounds).toHaveLength(0);
    f.run();
    f.run();
    expect(f.read().rounds[0]).toMatchObject({ status: 'interrupted', ttftMs: null, chars: null });
    f.emit(end);
    expect(f.read().rounds[0]).toMatchObject({ status: 'ended', estimatedTokensPerSecond: null });
    f.run();
    f.emit(token, 'old');
    f.ctx.chatId = 'other';
    for (const cb of f.callbacks) cb('session');
    f.emit(end);
    expect(f.read().active).toBeNull();
    expect(f.read().rounds[0]!.status).toBe('interrupted');
    f.c.destroy();
  });
  it('只对可识别的 chat 消息归因，末个用户、未知内容、边界分词与有符号 Diff 不串桶', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    for (const word of ['abc', 'abcdef']) {
      f.run();
      f.emit(before, { description: 'discarded' });
      const packet = Object.freeze({
        chat: Object.freeze([
          { role: 'system', content: word },
          { role: 'system', identifier: 'worldInfoBefore', content: 'XY' },
          { role: 'system', identifier: 'charDescription', content: 'K' },
          { role: 'user', content: '123' },
          { role: 'assistant', content: '45' },
          { role: 'user', content: 'mn' },
          { role: 'tool', content: '?' },
        ]),
        dryRun: false,
      });
      f.emit(chat, packet);
      f.emit(end);
    }
    const [last, first] = f.read().rounds;
    expect(first!.buckets).toMatchObject({
      system: { chars: 3, estimatedTokens: 2 },
      worldInfo: { chars: 2 },
      character: { chars: 1 },
      history: { chars: 5 },
      lastInput: { chars: 2 },
      residual: { chars: 1, estimatedTokens: -1 },
    });
    expect(first!.diff).toBeNull();
    expect(last!.diff!.system).toEqual({ chars: 3, estimatedTokens: 1 });
    expect(last!.total).toEqual({ chars: 17, estimatedTokens: 9 });
    expect(last!.usage).toBeNull();
    expect(f.save).not.toHaveBeenCalled();
    expect(f.execute).not.toHaveBeenCalled();
    f.c.destroy();
  });
  it('真实合并前结构不重复相加 storyString，不把缺失角色的历史末项谎报为用户', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    f.run();
    f.emit(before, {
      main: 'sys',
      storyString: 'sys-C-WI',
      worldInfoBefore: 'WI',
      description: 'C',
      finalMesSend: [
        { message: 'hello', extensionPrompts: ['xx'] },
        { message: 'inject', injected: true },
      ],
    });
    f.emit(after, { prompt: '12345678901234567890', dryRun: false });
    f.emit(before, { description: 'CFG negative must not overwrite' });
    f.emit(end);
    expect(f.read().rounds[0]).toMatchObject({
      source: 'text',
      total: { chars: 20 },
      buckets: {
        system: { chars: 3 },
        character: { chars: 1 },
        worldInfo: { chars: 2 },
        history: { chars: 5 },
        lastInput: { chars: 0 },
        residual: { chars: 9 },
      },
    });
    f.c.destroy();
  });
  it('恶意 getter、未知 role 与宏原样不执行，20 轮上界、清空后迟到事件不能复活', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    const getter = vi.fn(() => {
      throw Error('PRIVATE');
    });
    for (let i = 0; i < 24; i++) {
      f.run();
      f.emit(chat, {
        chat: [
          { role: 'PRIVATE_ROLE', content: '<%=PRIVATE%>' },
          {
            role: 'system',
            content: [
              { type: 'text', text: 'PRIVATE_KEY' },
              { type: 'image_url', image_url: 'PRIVATE_URL' },
            ],
          },
          Object.defineProperty({}, 'content', { get: getter }),
        ],
      });
      f.emit(token, 'PRIVATE');
      f.emit(end);
    }
    expect(getter).not.toHaveBeenCalled();
    expect(f.read().rounds).toHaveLength(20);
    expect(f.read().rounds[0]!.partial).toBe(true);
    expect(JSON.stringify(f.read())).not.toContain('PRIVATE');
    f.run();
    f.a.clearTelemetry();
    f.emit(token, 'late');
    f.emit(end);
    expect(f.read().rounds).toHaveLength(0);
    f.a.setTelemetryEnabled(false);
    expect(f.bus.get(chat)?.size).toBe(0);
    f.c.destroy();
  });
  it('缺少事件总线拒绝开启，不降级为模拟生成', () => {
    const f = fixture(),
      c = f.create();
    expect(business(c).setTelemetryEnabled(true)).toMatchObject({ error: { code: 'unsupported' } });
    expect(state(c).telemetry.enabled).toBe(false);
    c.destroy();
  });
  it('真实轮嵌套 dry run 不写入模拟提示词，连续累计流分片不逐字发布', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    f.run();
    f.emit(start, 'normal', {}, true);
    f.emit(before, { description: 'SIMULATED' });
    f.emit(after, { prompt: 'SIMULATED', dryRun: true });
    f.emit(chat, { chat: [{ role: 'system', content: 'abc' }], dryRun: false });
    f.emit(token, 'a');
    const listener = vi.fn();
    const off = f.c.subscribe(listener);
    listener.mockClear();
    for (let i = 0; i < 100; i++) f.emit(token, 'abc');
    expect(listener).not.toHaveBeenCalled();
    f.emit(end);
    expect(f.read().rounds).toHaveLength(1);
    expect(f.read().rounds[0]).toMatchObject({ source: 'chat', chars: 3, total: { chars: 3 } });
    off();
    f.c.destroy();
  });
  it('超预算的 prompt 不留下早期文本桶或错误 Diff', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    f.run();
    f.emit(before, { description: 'old' });
    f.emit(chat, { chat: Array(4097) });
    f.emit(end);
    expect(f.read().rounds[0]).toMatchObject({ source: 'unknown', partial: true, diff: null, buckets: null });
    f.c.destroy();
  });
  it('注册中途抛错回滚已认领监听器，不删除原宿主订阅', () => {
    const f = events();
    const bus = f.ctx.eventSource!,
      original = bus.on;
    const count = f.bus.get(start)!.size;
    bus.on = (name, cb) => {
      original(name, cb);
      if (name === chat) throw Error('registration');
    };
    expect(f.a.setTelemetryEnabled(true).ok).toBe(false);
    expect(f.bus.get(start)?.size).toBe(count);
    expect(f.bus.get(token)?.size).toBe(0);
    f.c.destroy();
  });
  it('只有系统角色没有标识时标记归因不完整，不猜测世界书和角色卡', () => {
    const f = events();
    f.a.setTelemetryEnabled(true);
    f.run();
    f.emit(chat, {
      chat: [
        { role: 'system', content: 'mixed' },
        { role: 'user', content: 'x' },
      ],
    });
    f.emit(end);
    expect(f.read().rounds[0]).toMatchObject({
      partial: true,
      buckets: { system: { chars: 5 }, worldInfo: { chars: 0 }, character: { chars: 0 } },
    });
    f.c.destroy();
  });
});
