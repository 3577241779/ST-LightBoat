import { describe, expect, it, vi } from 'vitest';
import { createLiveHostBindings } from '../src/adapters/bootstrap1191';
import { HideAdvisor } from '../src/engines/context/hideAdvisor';
import { StHost, pageChannel } from '../src/adapters/stHost';
import { business, deferred, fixture, msg, ready, row, state } from './helpers';

function environment() {
  const f = fixture();
  const listeners = new Map<string, (...args: unknown[]) => void>();
  const names = [
    'CHAT_CHANGED',
    'CHAT_LOADED',
    'GENERATION_STARTED',
    'GENERATION_ENDED',
    'MESSAGE_RECEIVED',
    'MORE_MESSAGES_LOADED',
    'USER_MESSAGE_RENDERED',
    'CHARACTER_MESSAGE_RENDERED',
  ];
  f.ctx.eventTypes = Object.fromEntries(names.map((n) => [n, n]));
  f.ctx.eventSource = { on: (k, fn) => listeners.set(k, fn), removeListener: (k) => listeners.delete(k) };
  const emit = (k: string, ...args: unknown[]) => listeners.get(k)?.(...args);
  class Parser {
    static commands = f.registry;
    get commands() {
      return Parser.commands;
    }
  }
  f.ctx.SlashCommandParser = Parser;
  f.ctx.swipe = { state: () => 'none' };
  const user: { accountsEnabled?: unknown; currentUser: typeof f.account.currentUser } = { ...f.account };
  const character = { chat: f.ctx.chatId };
  const script = {
    online_status: 'no_connection',
    chat: f.chat,
    this_chid: 0,
    characters: [character],
    isGenerating: vi.fn(() => false),
  };
  const slash = { executeSlashCommandsWithOptions: f.execute, parser: new Parser() };
  const modules: Record<string, unknown> = {
    'scripts/user.js': user,
    'scripts/extensions.js': { extensionNames: [], findExtension: () => null },
    'script.js': script,
    'scripts/constants.js': { SWIPE_STATE: { NONE: 'none' } },
    'scripts/slash-commands.js': slash,
    'scripts/slash-commands/SlashCommandParser.js': { SlashCommandParser: Parser },
    'scripts/slash-commands/SlashCommandParserError.js': { SlashCommandParserError: SyntaxError },
  };
  const root = 'https://example.test/prefix/';
  const load = vi.fn(async (url: string) => {
    const key = url.slice(root.length);
    if (!(key in modules)) throw Error('missing');
    return modules[key];
  });
  const bind = () =>
    createLiveHostBindings(f.doc, {
      read: () => f.ctx,
      load,
      url: root + 'scripts/extensions/third-party/ST-LightBoat/dist/chunks/bootstrap-abcd.js?v=1',
    });
  async function start() {
    const c = f.create({ host: await bind() }),
      a = business(c);
    a.setKeepRecentInput('3');
    return { a, c };
  }
  return {
    ...f,
    fire: emit,
    listeners,
    script,
    user,
    slash,
    Parser,
    modules,
    root,
    load,
    bind,
    start,
    character,
  };
}

describe('rev4.1 · 1.19.1 规范模块、身份与宿主时序', () => {
  it.each(['scripts/slash-commands.js', 'SlashCommandParser.js'])(
    '七个规范模块各解析一次，未启用 regex 不加载其引擎，source=%s 不误封',
    async (source) => {
      const f = environment();
      f.command.source = source;
      const { a, c } = await f.start();
      expect(f.load.mock.calls.map(([url]) => url).sort()).toEqual(
        Object.keys(f.modules)
          .map((k) => f.root + k)
          .sort(),
      );
      expect(state(c).context.commandStatus.status).toBe('verified_native');
      a.openBatchHidePreview();
      expect(state(c).context.preview).toMatchObject({
        status: 'ready_batch',
        disclaimerText: expect.stringContaining('执行期间请勿切聊或使用其他自动改写聊天的扩展'),
      });
      expect(await a.confirmHide(ready(c))).toMatchObject({ data: { stage: 'submitted' } });
      expect(f.execute).toHaveBeenCalledExactlyOnceWith('/hide 1-2', expect.anything());
      c.destroy();
      expect(f.listeners.size).toBe(0);
    },
  );
  it.each(['execute', 'parser', 'extension', 'thirdParty', 'lookup', 'callback', 'name'])(
    '启动时 %s 证据矛盾，两入口只读',
    async (what) => {
      const f = environment();
      if (what === 'execute') f.ctx.executeSlashCommandsWithOptions = vi.fn();
      if (what === 'parser') f.ctx.SlashCommandParser = { commands: f.registry };
      if (what === 'extension') f.command.isExtension = true;
      if (what === 'thirdParty') f.command.isThirdParty = true;
      if (what === 'name') f.command.name = 'other';
      if (what === 'lookup') Object.defineProperty(f.slash.parser, 'commands', { value: { ...f.registry } });
      if (what === 'callback') Reflect.deleteProperty(f.command, 'callback');
      const { c, a } = await f.start();
      expect(state(c).context.commandStatus.status).not.toBe('verified_native');
      expect(state(c).context.navigator.items.find((r) => r.originalIndex === 5)?.canRequestSingleHide).toBe(
        true,
      );
      for (const open of [() => a.openBatchHidePreview(), () => a.requestSingleHidePreview(row(c, 5))]) {
        expect(open().ok).toBe(true);
        expect(state(c).context.preview.status).toBe('readonly_preview');
        expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
      }
      expect(f.execute).not.toHaveBeenCalled();
      c.destroy();
    },
  );
  it.each(['parser', 'command', 'missing', 'callback', 'table', 'execute'])(
    '运行期 %s 被替换，即便还原或重挂也废票',
    async (what) => {
      const f = environment();
      const { a, c } = await f.start();
      a.openBatchHidePreview();
      const old = ready(c);
      if (what === 'parser') f.ctx.SlashCommandParser = { commands: f.registry };
      if (what === 'command') f.registry.hide = { ...f.command };
      if (what === 'missing') Reflect.deleteProperty(f.registry, 'hide');
      if (what === 'callback') f.command.callback = vi.fn();
      if (what === 'table') f.Parser.commands = { ...f.registry };
      if (what === 'execute') delete f.ctx.executeSlashCommandsWithOptions;
      a.refreshContextSnapshot();
      expect(state(c).context.commandStatus.status).toBe('ownership_conflict');
      expect(state(c).context.preview.status).toBe('readonly_preview');
      expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
      f.ctx.SlashCommandParser = f.Parser;
      f.Parser.commands = f.registry;
      f.registry.hide = f.command;
      f.command.callback = f.callback;
      f.ctx.executeSlashCommandsWithOptions = f.execute;
      await a.confirmHide(old);
      c.destroy();
      const next = await f.start();
      next.a.requestSingleHidePreview(row(next.c, 5));
      expect(state(next.c).context.preview.status).toBe('readonly_preview');
      expect(f.execute).not.toHaveBeenCalled();
      next.c.destroy();
    },
  );
  it.each([
    'script.js',
    'scripts/constants.js',
    'scripts/slash-commands.js',
    'scripts/slash-commands/SlashCommandParser.js',
    'scripts/slash-commands/SlashCommandParserError.js',
  ])('缺 %s 不连坐账户与查询', async (key) => {
    const f = environment();
    delete f.modules[key];
    const { a, c } = await f.start();
    expect(state(c).account.status).toBe('multi_user_verified');
    expect(row(c, 5).originalIndex).toBe(5);
    a.openBatchHidePreview();
    if (key.endsWith('ParserError.js')) expect(state(c).context.preview.status).toBe('ready_batch');
    else expect(state(c).context.preview.status).toBe('readonly_preview');
    if (key.endsWith('slash-commands.js'))
      expect(state(c).context.navigator.items.find((r) => r.originalIndex === 5)).toMatchObject({
        canRequestSingleHide: true,
        singleHideBlockedReason: 'command_unverified',
      });
    c.destroy();
  });
  it.each([undefined, 0, 'false', null])('账户证据 %s 不得回落为单账户', async (value) => {
    const f = environment();
    f.user.accountsEnabled = value;
    const host = new StHost(await f.bind(), f.doc);
    host.start();
    expect(host.account().status).toBe('unknown');
    expect(host.view().idle).toBe(false);
    f.user.accountsEnabled = false;
    expect(host.account().status).toBe('single_user_verified');
    f.user.accountsEnabled = value;
    expect(host.account().status).toBe('unknown');
  });
  it('隐藏助手弱信号为访问器时不执行外部代码也不签发写权限', async () => {
    const f = environment(),
      h = new StHost(await f.bind(), f.doc);
    h.start();
    const get = vi.fn(() => ({ enabled: false }));
    f.ctx.extensionSettings = Object.defineProperty({}, 'hide', { get });
    expect(h.view().idle).toBe(false);
    expect(get).not.toHaveBeenCalled();
    const enabled = vi.fn(() => false);
    f.ctx.extensionSettings = { hide: Object.defineProperty({}, 'enabled', { get: enabled }) };
    expect(h.view().idle).toBe(false);
    expect(enabled).not.toHaveBeenCalled();
  });
  it('静止证据含推理编辑、删除、Swipe 及自动写者总开关，不采信弹窗', async () => {
    const f = environment();
    const h = new StHost(await f.bind(), f.doc);
    h.start();
    f.doc.body.innerHTML = '<div id="chat"><textarea class="reasoning_edit_textarea"></textarea></div>';
    expect(h.view().idle).toBe(false);
    f.doc.body.innerHTML = '<div id="dialogue_del_mes" style="display:block"></div>';
    expect(h.view().idle).toBe(false);
    f.doc.body.innerHTML = '<div id="hide-helper-popup" style="display: block"></div>';
    for (const [hide, idle] of [
      [{ enabled: false, autoHideEnabled: true }, true],
      [{ enabled: true }, false],
      [{ enabled: true, autoHideEnabled: false }, true],
      [{}, false],
      [null, false],
    ] as const) {
      f.ctx.extensionSettings = { hide };
      expect(h.view().idle).toBe(idle);
    }
    f.ctx.extensionSettings = {};
    expect(h.view().idle).toBe(false);
    f.ctx.swipe = { state: () => 'swiping' };
    f.ctx.extensionSettings = { hide: { enabled: false } };
    expect(h.view().idle).toBe(false);
  });
  it('CHANGED 先废票，跨微任务和迟到 LOADED 不可写，匹配的单次加载只加一代', async () => {
    const f = environment();
    const { a, c } = await f.start();
    a.openBatchHidePreview();
    const old = ready(c),
      epoch = row(c, 5).chatLoadEpoch;
    f.fire('CHAT_CHANGED', f.ctx.chatId);
    await Promise.resolve();
    await Promise.resolve();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    await a.confirmHide(old);
    a.openBatchHidePreview();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    f.fire('CHAT_LOADED', { detail: { id: 1, character: { chat: 'other' } } });
    a.openBatchHidePreview();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    f.fire('CHAT_LOADED', { detail: { id: 0, character: f.character } });
    expect(row(c, 5).chatLoadEpoch).toBe(epoch + 1);
    a.openBatchHidePreview();
    ready(c);
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('dryRun 既不丢页也不结束真实流，无后端早退依赖真实生成状态复核', async () => {
    const f = environment();
    const { c, a } = await f.start();
    a.setNavigatorQuery('正文');
    a.openBatchHidePreview();
    const token = ready(c),
      nav = state(c).context.navigator;
    f.fire('GENERATION_STARTED', 'normal', {}, true);
    f.tick();
    expect(state(c).context.navigator).toEqual(nav);
    expect(ready(c)).toEqual(token);
    f.script.isGenerating.mockReturnValue(true);
    f.fire('GENERATION_STARTED', 'normal', {}, false);
    f.fire('GENERATION_STARTED', 'normal', {}, true);
    a.refreshContextSnapshot();
    f.tick();
    expect(state(c).fluidity.streamingDeferred).toBe(true);
    expect(state(c).context.navigator.items).toHaveLength(0);
    f.script.isGenerating.mockImplementation(() => {
      throw Error();
    });
    a.refreshContextSnapshot();
    f.tick();
    expect(state(c).fluidity.streamingDeferred).toBe(true);
    f.script.isGenerating.mockReturnValue(false);
    a.refreshContextSnapshot();
    f.tick();
    expect(state(c).fluidity.streamingDeferred).toBe(false);
    expect(row(c, 5).originalIndex).toBe(5);
    f.fire('GENERATION_STARTED', 'normal', {}, false);
    f.tick();
    expect(state(c).context.navigator.items).toHaveLength(0);
    await Promise.resolve();
    const off = c.subscribe(() => undefined);
    f.tick();
    expect(row(c, 5).originalIndex).toBe(5);
    off();
    c.destroy();
  });
});

describe('rev4.1 · 原生变更、只读重验及提交账本', () => {
  it('双关时无消息事件的 /hide 在属性变化后立即销毁摘要、行和授权', async () => {
    const f = fixture();
    f.doc.body.innerHTML = '<div id="chat"><div class="mes" mesid="1" is_system="false"></div></div>';
    f.chat[1]!.mes = 'first private';
    const { a, c } = f.setup();
    a.setNavigatorQuery('private');
    a.openBatchHidePreview();
    const token = ready(c),
      previous = row(c, 1);
    f.chat[1]!.is_system = true;
    f.doc.querySelector('.mes')!.setAttribute('is_system', 'true');
    await Promise.resolve();
    expect(JSON.stringify(state(c).context)).not.toContain('first private');
    expect(state(c).context.navigator.totalMatched).toBe(0);
    expect(a.requestSingleHidePreview(previous).ok).toBe(false);
    await a.confirmHide(token);
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it.each(['manual', 'subscribe', 'page', 'preview', 'confirm', 'child'])(
    '未挂载楼变化由 %s 触发重新分类',
    async (origin) => {
      const f = fixture();
      f.doc.body.innerHTML = '<div id="chat"></div>';
      f.chat[2]!.mes = 'no longer public';
      const { a, c } = f.setup();
      a.openBatchHidePreview();
      const old = ready(c);
      f.chat[2]!.is_system = true;
      if (origin === 'manual') a.refreshContextSnapshot();
      if (origin === 'subscribe') c.subscribe(() => undefined)();
      if (origin === 'page') a.setNavigatorPage(1);
      if (origin === 'preview') a.openBatchHidePreview();
      if (origin === 'confirm') await a.confirmHide(old);
      if (origin === 'child') {
        f.doc.querySelector('#chat')!.innerHTML = '<div class="mes" mesid="2"></div>';
        await Promise.resolve();
      }
      expect(JSON.stringify(state(c).context)).not.toContain('no longer public');
      expect(state(c).context.eligibilityStats?.eligibleCountM).toBe(6);
      await a.confirmHide(old);
      expect(f.execute).not.toHaveBeenCalled();
      c.destroy();
    },
  );
  it('saveReply 无 is_system 可命中，畸形值与特殊项均无正文，0 号永不进目标', async () => {
    const f = environment();
    const { c, a } = await f.start();
    f.chat.push({
      mes: 'valid reply',
      is_user: false,
      swipe_id: 0,
      swipes: ['valid reply'],
      extra: { api: 'test' },
    });
    for (const is_system of ['false', 1, true, null])
      f.chat.push({ ...msg(9), mes: 'invalid hidden', is_system });
    for (const patch of [{ is_hidden: true }, { extra: { type: 'COMMENT' } }, { extra: { tool_calls: [] } }])
      f.chat.push({ ...msg(9), mes: 'invalid hidden', ...patch });
    f.fire('MESSAGE_RECEIVED', 9);
    a.setNavigatorQuery('valid');
    expect(state(c).context.navigator.totalMatched).toBe(1);
    expect(row(c, 9).originalIndex).toBe(9);
    expect(state(c).context.eligibilityStats?.eligibleCountM).toBe(8);
    a.openBatchHidePreview();
    expect(state(c).context.preview).toMatchObject({ targetRange: { start: 1, end: 2 } });
    c.destroy();
  });
  it.each(['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MORE_MESSAGES_LOADED'])(
    '%s 原地更新挂载，不改查找代次、行标识、页码或预览',
    async (event) => {
      const f = environment();
      f.chat.push(...Array.from({ length: 31 }, (_, i) => msg(9 + i)));
      f.doc.body.innerHTML = '<div id="chat"></div>';
      const { c, a } = await f.start();
      a.setNavigatorQuery('正文');
      a.setNavigatorPage(2);
      a.openBatchHidePreview();
      const old = ready(c),
        prev = row(c, 5),
        nav = state(c).context.navigator;
      f.doc.querySelector('#chat')!.innerHTML = '<div class="mes" mesid="5"></div>';
      f.fire(event, 5);
      await Promise.resolve();
      expect(state(c).context.navigator.items.find((x) => x.originalIndex === 5)?.isMounted).toBe(true);
      expect(state(c).context.navigator).toMatchObject({
        page: 2,
        query: '正文',
        queryGeneration: nav.queryGeneration,
      });
      expect(row(c, 5)).toEqual(prev);
      expect(ready(c)).toEqual(old);
      c.destroy();
    },
  );
  it.each(['unmodified', 'removed', 'reorder', 'copy', 'partial'])(
    '成功回执但 %s 必须锁定，不反写、不补存、不重试',
    async (what) => {
      const f = fixture(),
        { a, c } = f.setup();
      f.execute.mockImplementationOnce(async (_, o) => {
        await Promise.resolve();
        if (what === 'removed') f.chat.splice(1, 1);
        if (what !== 'unmodified') f.chat[1]!.is_system = true;
        if (what !== 'partial' && what !== 'unmodified') f.chat[2]!.is_system = true;
        if (what === 'reorder') f.chat.splice(1, 2, f.chat[2]!, f.chat[1]!);
        if (what === 'copy') f.chat[1] = { ...f.chat[1] };
        o.onProgress(1, 1);
        return { isError: false, isAborted: false };
      });
      a.openBatchHidePreview();
      const token = ready(c);
      expect(await a.confirmHide(token)).toMatchObject({
        data: { stage: 'outcome_unknown', executorInvoked: true },
      });
      expect(state(c).context.submission.status).toBe('locked_unknown');
      expect(a.openBatchHidePreview().ok).toBe(false);
      await a.confirmHide(token);
      expect(f.execute).toHaveBeenCalledOnce();
      expect(f.saveChat).not.toHaveBeenCalled();
      c.destroy();
    },
  );
  it('原生标记观察先于执行器完成，提交回执仍归属当前会话', async () => {
    const f = fixture();
    f.doc.body.innerHTML = '<div id="chat"><div class="mes" mesid="5"></div></div>';
    const { a, c } = f.setup();
    f.execute.mockImplementationOnce(async (_, o) => {
      await Promise.resolve();
      f.chat[5]!.is_system = true;
      f.doc.querySelector('.mes')!.setAttribute('is_system', 'true');
      await Promise.resolve();
      o.onProgress(1, 1);
      return { isError: false, isAborted: false };
    });
    a.requestSingleHidePreview(row(c, 5));
    await a.confirmHide(ready(c));
    expect(state(c).context.submission).toMatchObject({
      status: 'idle',
      lastOutcome: { stage: 'submitted', mode: 'single' },
    });
    expect(JSON.stringify(state(c).context)).not.toContain('普通正文 5');
    c.destroy();
  });
  it('区分宿主加载、请求防抖和当页保护，退出失败明确返回', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    expect((await a.setPersistedSafeMode(true)).ok).toBe(false);
    expect(c.getState()).toMatchObject({
      mode: 'persisted_safe',
      persistenceStatus: 'save_rejected_page_only',
    });
    if (c.actions.kind !== 'persisted_recovery') throw Error();
    expect(await c.actions.exitAndReloadRequired()).toMatchObject({
      ok: true,
      persistenceStatus: 'save_requested_debounced',
    });
    c.destroy();
    const n = f.setup();
    await n.a.setPersistedSafeMode(true);
    expect(n.c.getState()).toMatchObject({ persistenceStatus: 'save_requested_debounced' });
    n.c.destroy();
    const r = f.create();
    expect(r.getState()).toMatchObject({ persistenceStatus: 'loaded_from_host' });
    if (r.actions.kind !== 'persisted_recovery') throw Error();
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    expect(await r.actions.exitAndReloadRequired()).toMatchObject({
      ok: false,
      persistenceStatus: 'save_rejected_page_only',
    });
    r.destroy();
  });
});

describe('rev4.1 · 二次复查的竞态', () => {
  it('第一次发现冲突的入口就是单楼按钮，原行仍能直接进入只读弹层', () => {
    const f = fixture(),
      { c, a } = f.setup(),
      request = row(c, 5);
    f.registry.hide = { ...f.command };
    expect(a.requestSingleHidePreview(request).ok).toBe(true);
    expect(state(c).context.preview).toMatchObject({
      status: 'readonly_preview',
      mode: 'single',
      targetRange: { start: 5, end: 5 },
    });
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    c.destroy();
  });
  it('最后一道派发检查前发生顺序变化，不调用执行器', async () => {
    const f = fixture();
    class ChangingHost extends StHost {
      override dispatch(permit: import('../src/engines/context/hideAdvisor').DispatchPermit) {
        f.chat.splice(1, 2, f.chat[2]!, f.chat[1]!);
        return super.dispatch(permit);
      }
    }
    const host = new ChangingHost(f.host, f.doc);
    host.start();
    const c = f.create();
    const advisor = new HideAdvisor(host, pageChannel(f.doc), state(c).instanceGeneration, () => undefined);
    advisor.input('3');
    advisor.open();
    const p = advisor.preview;
    if (p.status !== 'ready_batch') throw Error();
    expect(
      await advisor.submit({ confirmationToken: p.confirmationToken, previewRevision: p.previewRevision }),
    ).toMatchObject({ data: { stage: 'not_invoked', executorInvoked: false } });
    expect(f.execute).not.toHaveBeenCalled();
    advisor.destroy();
    c.destroy();
  });
  it('目标索引与其他楼复用同一消息对象，不得连带隐藏保留楼', () => {
    const f = fixture();
    f.chat[8] = f.chat[1]!;
    const { a, c } = f.setup();
    a.openBatchHidePreview();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    c.destroy();
  });
  it('挂载标记先变后还原，也要作废原来已展示的授权', async () => {
    const f = fixture();
    f.doc.body.innerHTML = '<div id="chat"><div class="mes" mesid="5" is_system="false"></div></div>';
    const { a, c } = f.setup();
    a.openBatchHidePreview();
    const old = ready(c);
    f.doc.querySelector('.mes')!.setAttribute('is_system', 'true');
    f.doc.querySelector('.mes')!.setAttribute('is_system', 'false');
    await Promise.resolve();
    await a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('真实生成结束通知早于标志复位，后续主动复核可恢复', async () => {
    const f = environment();
    const { a, c } = await f.start();
    f.script.isGenerating.mockReturnValue(true);
    f.fire('GENERATION_STARTED', 'normal', {}, false);
    f.fire('GENERATION_ENDED');
    expect(state(c).context.navigator.items).toHaveLength(0);
    f.script.isGenerating.mockReturnValue(false);
    a.refreshContextSnapshot();
    expect(row(c, 5).originalIndex).toBe(5);
    c.destroy();
  });
  it('加载缺少有效身份或重复通知不得重新签发另一代', async () => {
    const f = environment();
    const { a, c } = await f.start();
    const epoch = row(c, 5).chatLoadEpoch;
    f.fire('CHAT_CHANGED', f.ctx.chatId);
    f.fire('CHAT_LOADED', {});
    a.openBatchHidePreview();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    f.fire('CHAT_LOADED', { detail: { id: 0, character: f.character } });
    f.fire('CHAT_LOADED', { detail: { id: 0, character: f.character } });
    expect(row(c, 5).chatLoadEpoch).toBe(epoch + 1);
    c.destroy();
  });
});

describe('最终边界 · 非写入动作也必须守住身份', () => {
  it('同步拒绝保存的第一条通知就应是当页状态，不把失败的偏好留给下一次挂载', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    const statuses: string[] = [];
    c.subscribe((s) => {
      if (s.mode === 'persisted_safe') statuses.push(s.persistenceStatus);
    });
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    await a.setPersistedSafeMode(true);
    expect(statuses).toEqual(['save_rejected_page_only']);
    c.destroy();
    const next = f.create();
    expect(next.mode).toBe('normal');
    next.destroy();
  });
  it('宿主明确退回退出请求后，重新挂载仍是持久直通', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    await a.setPersistedSafeMode(true);
    if (c.actions.kind !== 'persisted_recovery') throw Error();
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    expect(await c.actions.exitAndReloadRequired()).toMatchObject({
      ok: false,
      persistenceStatus: 'save_rejected_page_only',
    });
    c.destroy();
    const next = f.create();
    expect(next.mode).toBe('persisted_safe');
    next.destroy();
  });
  it('等待真实生成启动期间，后端仍连接且标志尚未置位的刷新不能开放提交', async () => {
    const f = environment();
    Object.assign(f.script, { online_status: 'connected' });
    const { a, c } = await f.start();
    f.fire('GENERATION_STARTED', 'normal', {}, false);
    a.refreshContextSnapshot();
    a.openBatchHidePreview();
    expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
    f.fire('GENERATION_ENDED');
    a.openBatchHidePreview();
    ready(c);
    c.destroy();
  });
  it('删除复选框已经显示时即使没有删除栏也不得发放授权', () => {
    const f = fixture();
    f.doc.body.innerHTML =
      '<div id="chat"><div class="mes"><input class="del_checkbox" type="checkbox" style="display:block"></div></div>';
    const { a, c } = f.setup();
    a.openBatchHidePreview();
    expect(state(c).context.preview.status).toBe('readonly_preview');
    c.destroy();
  });
});

describe('Document 加载闸门 · 控制器重建不丢失未完成证据', () => {
  type Page = Awaited<ReturnType<ReturnType<typeof environment>['start']>>;
  type Env = ReturnType<typeof environment>;
  const loaded = (f: Env) => ({ detail: { id: 0, character: f.character } });
  function changed(f: Env, file = 'file A') {
    f.character.chat = f.ctx.chatId = file;
    f.fire('CHAT_CHANGED', file);
  }
  function readonly(page: Page) {
    for (const mode of ['batch', 'single'] as const) {
      const r =
        mode === 'batch' ? page.a.openBatchHidePreview() : page.a.requestSingleHidePreview(row(page.c, 5));
      expect(r.ok).toBe(true);
      const preview = state(page.c).context.preview;
      expect(preview).toMatchObject({ status: 'readonly_preview', mode });
      expect(preview).not.toHaveProperty('confirmationToken');
    }
  }

  it('gapwrite：重挂时仍只读，匹配完成只废预览，用户重开后才能提交一次', async () => {
    const f = environment();
    const first = await f.start();
    first.a.openBatchHidePreview();
    const old = ready(first.c);
    const epoch = row(first.c, 5).chatLoadEpoch;
    changed(f);
    first.c.destroy();
    const second = await f.start();
    expect(row(second.c, 5).chatLoadEpoch).toBe(epoch + 1);
    readonly(second);
    await second.a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    const staleRow = row(second.c, 5);
    f.fire('CHAT_LOADED', loaded(f));
    expect(state(second.c).context.preview.status).toBe('expired');
    expect(row(second.c, 5).chatLoadEpoch).toBe(epoch + 1);
    expect(second.a.requestSingleHidePreview(staleRow).ok).toBe(false);
    await second.a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    second.a.openBatchHidePreview();
    expect(await second.a.confirmHide(ready(second.c))).toMatchObject({ data: { stage: 'submitted' } });
    expect(f.execute).toHaveBeenCalledExactlyOnceWith('/hide 1-2', expect.anything());
    second.c.destroy();
  });

  it.each(['503', '漏掉完成'])('%s：非空旧数组、刷新与反复重挂不能开闸，文档之间隔离', async (kind) => {
    const f = environment();
    const start = await f.start();
    changed(f);
    const late = f.listeners.get('CHAT_LOADED')!;
    start.c.destroy();
    expect(f.listeners.size).toBe(0);
    if (kind === '漏掉完成') f.fire('CHAT_LOADED', loaded(f));
    for (let i = 0; i < 3; i++) {
      const page = await f.start();
      if (kind === '漏掉完成') late(loaded(f));
      page.a.refreshContextSnapshot();
      readonly(page);
      page.c.destroy();
      expect(f.listeners.size).toBe(0);
    }
    const separate = await environment().start();
    separate.a.openBatchHidePreview();
    ready(separate.c);
    separate.c.destroy();
    expect(f.execute).not.toHaveBeenCalled();
  });

  it('同文件新一轮拒绝上轮快照回调、重复事件对象和同名伪角色', async () => {
    const f = environment(),
      page = await f.start();
    changed(f);
    const replay = loaded(f);
    const oldCallback = f.listeners.get('CHAT_LOADED')!;
    f.fire('CHAT_LOADED', replay);
    page.a.openBatchHidePreview();
    const old = ready(page.c);
    changed(f);
    oldCallback(loaded(f));
    readonly(page);
    f.fire('CHAT_LOADED', replay);
    f.fire('CHAT_LOADED', { detail: { id: 0, character: { chat: 'file A' } } });
    readonly(page);
    f.fire('CHAT_LOADED', loaded(f));
    await page.a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    page.a.openBatchHidePreview();
    ready(page.c);
    page.c.destroy();
  });

  it.each([false, true])('未决同名或 A→B→A 交叠（经 B=%s）不能凭一次无代次完成放行', async (viaB) => {
    const f = environment(),
      first = await f.start();
    changed(f);
    const late = loaded(f);
    if (viaB) changed(f, 'file B');
    first.c.destroy();
    const next = await f.start();
    changed(f);
    f.fire('CHAT_LOADED', late);
    readonly(next);
    f.fire('CHAT_LOADED', loaded(f));
    readonly(next);
    changed(f);
    f.fire('CHAT_LOADED', loaded(f));
    next.a.openBatchHidePreview();
    ready(next.c);
    expect(f.execute).not.toHaveBeenCalled();
    next.c.destroy();
  });

  it('账户不同或文件不同的完成不解锁，恢复原名也必须重新完整加载', async () => {
    const f = environment(),
      first = await f.start();
    changed(f);
    first.c.destroy();
    f.user.currentUser = { handle: 'bob' };
    const second = await f.start();
    f.fire('CHAT_LOADED', loaded(f));
    second.a.openBatchHidePreview();
    expect(state(second.c).context.preview).not.toHaveProperty('confirmationToken');
    second.c.destroy();
    f.user.currentUser = { handle: 'alice' };
    const third = await f.start();
    f.ctx.chatId = f.character.chat = 'file B';
    f.fire('CHAT_LOADED', loaded(f));
    f.ctx.chatId = f.character.chat = 'file A';
    f.fire('CHAT_LOADED', loaded(f));
    readonly(third);
    changed(f);
    f.fire('CHAT_LOADED', loaded(f));
    third.a.openBatchHidePreview();
    ready(third.c);
    third.c.destroy();
  });

  it('群聊可搜索且不等待单聊完成，回到原文件时旧完成不能复用', async () => {
    const f = environment(),
      page = await f.start();
    changed(f);
    f.ctx.groupId = 'g';
    f.fire('CHAT_CHANGED', 'group');
    page.a.setNavigatorQuery('正文');
    expect(state(page.c).context.session.kind).toBe('group');
    expect(state(page.c).context.navigator.items.length).toBeGreaterThan(0);
    expect(page.a.openBatchHidePreview().ok).toBe(false);
    f.ctx.groupId = null;
    f.fire('CHAT_LOADED', loaded(f));
    page.a.refreshContextSnapshot();
    expect(state(page.c).context.preview).not.toHaveProperty('confirmationToken');
    page.a.openBatchHidePreview();
    expect(state(page.c).context.preview).not.toHaveProperty('confirmationToken');
    page.c.destroy();
  });

  it('同文档两个控制器共享一次变更和一次完成，解除一个订阅不会丢桥', async () => {
    const f = environment(),
      a = await f.start(),
      b = await f.start();
    const epoch = row(a.c, 5).chatLoadEpoch;
    a.a.openBatchHidePreview();
    const old = ready(a.c);
    changed(f);
    for (const page of [a, b]) {
      expect(state(page.c).context.preview).not.toHaveProperty('confirmationToken');
      expect(row(page.c, 5).chatLoadEpoch).toBe(epoch + 1);
      readonly(page);
    }
    await a.a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    a.c.destroy();
    f.fire('CHAT_LOADED', loaded(f));
    b.a.openBatchHidePreview();
    ready(b.c);
    expect(row(b.c, 5).chatLoadEpoch).toBe(epoch + 1);
    b.c.destroy();
    expect(f.listeners.size).toBe(0);
  });

  it('派发前另一实例收到 CHANGED，即使旧适配器未订阅也必须拒绝调用', async () => {
    const f = environment(),
      page = await f.start();
    class LastCheck extends StHost {
      override dispatch(permit: import('../src/engines/context/hideAdvisor').DispatchPermit) {
        changed(f);
        return super.dispatch(permit);
      }
    }
    const h = new LastCheck(await f.bind(), f.doc);
    h.start();
    const advisor = new HideAdvisor(h, pageChannel(f.doc), state(page.c).instanceGeneration, () => undefined);
    advisor.input('3');
    advisor.open();
    const p = advisor.preview;
    if (p.status !== 'ready_batch') throw Error('expected eligible batch');
    expect(
      await advisor.submit({ confirmationToken: p.confirmationToken, previewRevision: p.previewRevision }),
    ).toMatchObject({
      data: { stage: 'not_invoked', executorInvoked: false },
    });
    expect(f.execute).not.toHaveBeenCalled();
    advisor.destroy();
    page.c.destroy();
  });

  it('在途跨重挂并开始同名重载，旧回执不得释放未知锁或复发命令', async () => {
    const f = environment(),
      page = await f.start();
    const hold = deferred<void>();
    f.execute.mockImplementationOnce(async (_, options) => {
      await hold.promise;
      f.chat[5]!.is_system = true;
      options.onProgress(1, 1);
      return { isError: false, isAborted: false };
    });
    page.a.requestSingleHidePreview(row(page.c, 5));
    const submission = page.a.confirmHide(ready(page.c));
    changed(f);
    page.c.destroy();
    const next = await f.start();
    expect(state(next.c).context.submission.status).toBe('in_flight');
    f.fire('CHAT_LOADED', loaded(f));
    expect(next.a.openBatchHidePreview().ok).toBe(false);
    hold.resolve();
    await submission;
    expect(state(next.c).context.submission.status).toBe('locked_unknown');
    expect(next.a.openBatchHidePreview().ok).toBe(false);
    expect(f.execute).toHaveBeenCalledTimes(1);
    expect(f.saveChat).not.toHaveBeenCalled();
    next.c.destroy();
  });

  it('CHANGED 可用但 LOADED 名缺失，恢复事件表再挂不能把已观测的失败抹掉', async () => {
    const f = environment();
    delete f.ctx.eventTypes!['CHAT_LOADED'];
    const first = await f.start();
    changed(f);
    first.c.destroy();
    f.ctx.eventTypes!['CHAT_LOADED'] = 'CHAT_LOADED';
    const second = await f.start();
    readonly(second);
    second.c.destroy();
  });
  it('同索引角色对象在 CHANGED 后被替换，替身的同名 LOADED 不能配对', async () => {
    const f = environment(),
      page = await f.start();
    changed(f);
    const replacement = { chat: 'file A' };
    f.script.characters[0] = replacement;
    f.fire('CHAT_LOADED', { detail: { id: 0, character: replacement } });
    readonly(page);
    page.c.destroy();
  });
  it('单聊等待期转到群聊，无连接早退仍可恢复群聊导航', async () => {
    const f = environment(),
      page = await f.start();
    changed(f);
    f.ctx.groupId = 'group-7';
    f.fire('CHAT_CHANGED', 'group');
    f.fire('GENERATION_STARTED', 'normal', {}, false);
    page.a.refreshContextSnapshot();
    f.tick();
    expect(state(page.c).context.navigator.items.length).toBeGreaterThan(0);
    expect(page.a.openBatchHidePreview().ok).toBe(false);
    expect(f.execute).not.toHaveBeenCalled();
    page.c.destroy();
  });

  it('宿主先注册的异步监听挂起时重挂，同名 CHANGED 不能在旧事件快照中丢失', async () => {
    const f = environment();
    type Callback = (...args: unknown[]) => unknown;
    const listeners = new Map<string, Callback[]>();
    const source = {
      on(name: string, fn: Callback) {
        listeners.set(name, [...(listeners.get(name) ?? []), fn]);
      },
      makeFirst(name: string, fn: Callback) {
        listeners.set(name, [fn, ...(listeners.get(name) ?? [])]);
      },
      removeListener(name: string, fn: Callback) {
        listeners.set(
          name,
          (listeners.get(name) ?? []).filter((f) => f !== fn),
        );
      },
      async emit(name: string, value: unknown) {
        for (const fn of [...(listeners.get(name) ?? [])]) await fn(value);
      },
    };
    f.ctx.eventSource = source;
    const pause = deferred<void>(),
      entered = deferred<void>();
    source.on('CHAT_CHANGED', async () => {
      entered.resolve();
      await pause.promise;
    });
    const first = await f.start();
    const held = source.emit('CHAT_CHANGED', 'file A');
    await entered.promise;
    first.c.destroy();
    const next = await f.start();
    try {
      readonly(next);
      expect(f.execute).not.toHaveBeenCalled();
    } finally {
      pause.resolve();
      await held;
    }
    await source.emit('CHAT_LOADED', loaded(f));
    next.a.openBatchHidePreview();
    ready(next.c);
    next.c.destroy();
  });

  it('未完成的 A、B 连续被 C 覆盖，回到 B 时不能把迟到 B 当作最新代完成', async () => {
    const f = environment(),
      page = await f.start();
    changed(f);
    changed(f, 'B');
    const lateB = loaded(f);
    changed(f, 'C');
    f.fire('CHAT_LOADED', loaded(f));
    changed(f, 'B');
    f.fire('CHAT_LOADED', lateB);
    readonly(page);
    f.fire('CHAT_LOADED', loaded(f));
    readonly(page);
    changed(f, 'B');
    f.fire('CHAT_LOADED', loaded(f));
    page.a.openBatchHidePreview();
    ready(page.c);
    page.c.destroy();
  });

  it('大量不同未决文件不得挤掉早期证据而使迟到事件开闸', async () => {
    const f = environment(),
      page = await f.start();
    for (let i = 0; i < 48; i++) changed(f, 'chat-' + i);
    f.fire('CHAT_LOADED', loaded(f));
    changed(f, 'chat-2');
    f.fire('CHAT_LOADED', loaded(f));
    readonly(page);
    page.c.destroy();
  });
});
