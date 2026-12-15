import { afterEach, describe, expect, it, vi } from 'vitest';
import { business, deferred, fixture, msg, ready, row, state } from './helpers';
import { verifyNative1191 } from '../src/adapters/stHost';
import type { LightBoatController } from '../src/types/contract';

const archive = (c: LightBoatController) => state(c).context.archive;
const item = (c: LightBoatController, id: number) =>
  state(c).context.navigator.items.find((x) => x.originalIndex === id);
function scope(c: LightBoatController) {
  const token = archive(c).scope;
  if (!token) throw Error('No chat');
  return token;
}
function restore(c: LightBoatController) {
  const p = state(c).context.unhidePreview;
  if (p.status !== 'ready') throw Error(p.status);
  return { previewRevision: p.previewRevision, confirmationToken: p.confirmationToken };
}
function native() {
  const f = fixture(),
    command = { ...f.command, name: 'unhide', callback: vi.fn() };
  Object.assign(f.registry, { unhide: command });
  const parser = Object.assign(class {}, { commands: f.registry });
  f.ctx.SlashCommandParser = parser;
  const slash = { executeSlashCommandsWithOptions: f.execute, parser: { commands: f.registry } };
  Object.assign(f.host, verifyNative1191(f.ctx, slash, { SlashCommandParser: parser }));
  f.execute.mockImplementation(async (text, opts) => {
    const m = /^\/unhide (\d+)-(\d+)$/.exec(text);
    if (!m) throw Error('illegal');
    for (let i = Number(m[1]); i <= Number(m[2]); i++) f.chat[i]!.is_system = false;
    opts.onProgress(1, 1);
    return { isError: false, isAborted: false, pipe: '' };
  });
  return { ...f, command, slash, parser };
}
afterEach(() => vi.useRealTimers());

describe('v3 Pin 与归档配置', () => {
  it('删除前楼后 Pin 跟随原消息，批量和单楼均不可穿过，重建不丢，旁键无正文', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    a.openBatchHidePreview();
    const old = ready(c);
    expect((await a.togglePinMessage(row(c, 2))).ok).toBe(true);
    expect(JSON.stringify(f.ctx.extensionSettings)).not.toContain('普通正文');
    await a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    expect(item(c, 2)).toMatchObject({ pinned: true, singleHideBlockedReason: 'pinned' });
    a.openBatchHidePreview();
    expect(state(c).context.preview).toMatchObject({ targetRange: { start: 1, end: 1 } });
    f.chat.splice(1, 1);
    f.emit('messages');
    expect(item(c, 1)).toMatchObject({ pinned: true });
    expect(a.requestSingleHidePreview(row(c, 1)).ok).toBe(false);
    a.openBatchHidePreview();
    expect(state(c).context.preview).toMatchObject({ targetRange: { start: 3, end: 4 } });
    c.destroy();
    const remount = f.create();
    expect(item(remount, 1)).toMatchObject({ pinned: true });
    await business(remount).clearChatPins(scope(remount));
    expect(item(remount, 1)).toMatchObject({ pinned: false });
    expect(f.saveChat).not.toHaveBeenCalled();
    remount.destroy();
  });
  it('重排、重复消息、相同长度首尾不同正文及不同作者的消歧', async () => {
    const f = fixture();
    const body = 'A'.repeat(120) + 'b' + 'Z'.repeat(120);
    f.chat[1]!.mes = body;
    const { a, c } = f.setup();
    await a.togglePinMessage(row(c, 1));
    const original = f.chat[1]!;
    f.chat[1] = { ...original, name: '别人' };
    f.chat[2] = { ...original, mes: body.replace('b', 'c') };
    f.chat[4] = { ...original };
    f.chat[5] = original;
    f.emit('messages');
    expect([1, 2, 4, 5].map((i) => item(c, i))).toMatchObject([
      { pinned: false },
      { pinned: false },
      { pinned: true },
      { pinned: true },
    ]);
    await a.togglePinMessage(row(c, 5));
    expect(archive(c).protectedCount).toBe(0);
    c.destroy();
  });
  it('跨聊/跨账户不会借 Pin、旧行或授权，默认只提醒，群聊不可写', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    await a.setArchiveDefaults({ keep: 3, threshold: 4 });
    expect(archive(c)).toMatchObject({ reminderCount: 4, archivableCount: 4 });
    await a.togglePinMessage(row(c, 1));
    expect(archive(c)).toMatchObject({ reminderCount: 0, archivableCount: 3 });
    const old = scope(c),
      oldRow = row(c, 2);
    f.ctx.chatId = 'B';
    f.emit('session');
    expect(archive(c)).toMatchObject({ pinCount: 0, profile: { keep: 3, mode: 'manual_remind' } });
    expect((await a.clearChatPins(old)).ok).toBe(false);
    expect((await a.togglePinMessage(oldRow)).ok).toBe(false);
    f.ctx.chatId = 'file A';
    f.emit('session');
    expect(archive(c).pinCount).toBe(1);
    f.ctx.groupId = '1';
    f.emit('session');
    expect(archive(c).scope).toBeNull();
    expect((await a.setArchiveDefaults({ keep: 4, threshold: 5 })).ok).toBe(false);
    c.destroy();
    delete f.ctx.groupId;
    f.account.currentUser = { handle: 'bob' };
    const b = f.create();
    expect(archive(b)).toMatchObject({ pinCount: 0, profile: { keep: 25, mode: 'manual_remind' } });
    b.destroy();
  });
  it('保存拒绝回滚；非本版本账本禁止写入或以空 Pin 继续藏楼', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    expect((await a.togglePinMessage(row(c, 1))).ok).toBe(false);
    expect(archive(c).pinCount).toBe(0);
    f.ctx.extensionSettings!['st_lightboat_archive_v1'] = { version: 2 };
    a.openBatchHidePreview();
    expect(state(c).context.preview.status).toBe('readonly_preview');
    expect((await a.togglePinMessage(row(c, 2))).ok).toBe(false);
    c.destroy();
  });
});

function streaming() {
  vi.useFakeTimers();
  const f = fixture();
  const callbacks = new Map<string, (...a: unknown[]) => void>();
  f.ctx.eventTypes = {
    MESSAGE_RECEIVED: 'received',
    CHARACTER_MESSAGE_RENDERED: 'render',
    GENERATION_STARTED: 'start',
    GENERATION_ENDED: 'end',
    GENERATION_STOPPED: 'abort',
    MESSAGE_SWIPED: 'swipe',
  };
  f.ctx.eventSource = { on: (k, cb) => callbacks.set(k, cb), removeListener: (k) => callbacks.delete(k) };
  const fire = (key: string, ...args: unknown[]) => callbacks.get(key)?.(...args);
  const { a, c } = f.setup();
  const grant = () =>
    a.setChatArchive({ scope: scope(c), mode: 'auto_step', keep: 3, threshold: 10, authorized: true });
  const push = (render = true, type = 'normal') => {
    const i = f.chat.length;
    f.chat.push({ ...msg(i), is_user: false });
    fire('received', i, type);
    if (render) fire('render', i, type);
  };
  return { ...f, fire, a, c, grant, push };
}
describe('v3 自动单步 · 真事件签名、空闲窗与整页熔断', () => {
  it('默认不写，显式授权仅对当前会话生效，不能偷设自动模板', async () => {
    const f = streaming();
    const bad = { scope: scope(f.c), keep: 3, threshold: 1, mode: 'auto_step' as const };
    expect((await Reflect.apply(f.a.setChatArchive, undefined, [bad])).ok).toBe(false);
    expect((await f.a.setArchiveDefaults(bad)).ok).toBe(false);
    f.push();
    await vi.advanceTimersByTimeAsync(900);
    expect((await f.grant()).ok).toBe(true);
    f.ctx.chatId = 'B';
    f.emit('session');
    f.push();
    await vi.advanceTimersByTimeAsync(900);
    expect(f.execute).not.toHaveBeenCalled();
    expect(archive(f.c).profile.mode).toBe('manual_remind');
    f.c.destroy();
  });
  it('流式期间禁止提交；结束后满 800ms 只走最早连续段，Pin、#0 及后段不动', async () => {
    const f = streaming();
    await f.a.togglePinMessage(row(f.c, 1));
    await f.grant();
    f.fire('start', 'normal', {}, false);
    f.push();
    await vi.advanceTimersByTimeAsync(1000);
    f.fire('end');
    await vi.advanceTimersByTimeAsync(799);
    expect(f.execute).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(f.execute).toHaveBeenCalledExactlyOnceWith('/hide 2-2', expect.anything());
    expect(archive(f.c)).toMatchObject({ autoFuse: null, lastAutoStage: 'submitted' });
    f.fire('render', 9, 'normal');
    await vi.advanceTimersByTimeAsync(3000);
    expect(f.execute).toHaveBeenCalledTimes(1);
    expect(f.saveChat).not.toHaveBeenCalled();
    f.c.destroy();
  });
  it('编辑中仍能撤销自动授权，保存失败也必须熔断而不能静默恢复', async () => {
    const f = streaming();
    await f.grant();
    f.push();
    f.activity.editing = true;
    f.save.mockImplementationOnce(() => {
      throw Error();
    });
    const result = await f.a.setChatArchive({ mode: 'inherit', scope: scope(f.c) });
    f.activity.editing = false;
    expect(result.ok).toBe(false);
    expect(archive(f.c).autoFuse).toBe('access_denied');
    f.push();
    await vi.advanceTimersByTimeAsync(900);
    expect(f.execute).not.toHaveBeenCalled();
    f.c.destroy();
  });
  it('同源另一标签在步进中，不能排队等待或绕过锁', async () => {
    const f = streaming();
    const request = vi.fn(async (_id: string, _options: unknown, cb: (lock: null) => Promise<void>) =>
      cb(null),
    );
    const spy = vi
      .spyOn(window, 'navigator', 'get')
      .mockReturnValue(Object.assign(Object.create(window.navigator), { locks: { request } }));
    try {
      await f.grant();
      f.push();
      await vi.advanceTimersByTimeAsync(900);
      expect(request).toHaveBeenCalledWith(
        'st_lightboat_archive:v1',
        { mode: 'exclusive', ifAvailable: true },
        expect.anything(),
      );
      expect(archive(f.c).autoFuse).toBe('busy');
      expect(f.execute).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
      f.c.destroy();
    }
  });
  it.each(['stopped', 'aborted', 'unfinished', 'otherId'])(
    '报错也发双事件，处理器 %s 必须熔断',
    async (mode) => {
      const f = streaming();
      f.host.processor = () => ({
        messageId: mode === 'otherId' ? 4 : 9,
        type: 'normal',
        isStopped: mode === 'stopped',
        isFinished: mode !== 'unfinished',
        abortController: { signal: { aborted: mode === 'aborted' } },
      });
      await f.grant();
      f.push();
      await vi.advanceTimersByTimeAsync(900);
      expect(f.execute).not.toHaveBeenCalled();
      expect(archive(f.c).autoFuse).toBeTruthy();
      f.c.destroy();
    },
  );
  it.each(['no_render', 'switch', 'edit', 'reorder', 'swipe', 'abort', 'wrong_type', 'destroy', 'preview'])(
    '退让 %s',
    async (kind) => {
      const f = streaming();
      await f.grant();
      f.push(kind !== 'no_render', kind === 'wrong_type' ? 'regenerate' : 'normal');
      if (kind === 'switch') {
        f.ctx.chatId = 'B';
        f.emit('session');
        f.ctx.chatId = 'file A';
        f.emit('session');
      }
      if (kind === 'edit') f.chat[1]!.mes = 'silently changed';
      if (kind === 'reorder') f.chat.splice(1, 2, f.chat[2]!, f.chat[1]!);
      if (kind === 'swipe' || kind === 'abort') f.fire(kind);
      if (kind === 'preview') f.a.openBatchHidePreview();
      const manual = kind === 'preview' ? ready(f.c) : null;
      if (kind === 'destroy') f.c.destroy();
      await vi.advanceTimersByTimeAsync(1800);
      expect(f.execute).not.toHaveBeenCalled();
      if (manual) expect(ready(f.c)).toEqual(manual);
      f.c.destroy();
    },
  );
  it('面板主动打开再取消，自动步进不能在用户撤销后追发', async () => {
    const f = streaming();
    await f.grant();
    f.push();
    f.a.openBatchHidePreview();
    f.a.cancelHidePreview(ready(f.c).previewRevision);
    await vi.advanceTimersByTimeAsync(900);
    expect(f.execute).not.toHaveBeenCalled();
    f.c.destroy();
  });
  it('后台被冻结的迟到防抖不提交旧回复', async () => {
    const f = streaming();
    await f.grant();
    f.push();
    vi.setSystemTime(Date.now() + 31000);
    await vi.advanceTimersByTimeAsync(900);
    expect(f.execute).not.toHaveBeenCalled();
    f.c.destroy();
  });
  it.each(['conflict', 'otherWriter', 'throw', 'unknown'])(
    '故障 %s 锁定同 Document 重挂和新回复',
    async (kind) => {
      const f = streaming();
      await f.grant();
      f.push();
      if (kind === 'conflict') f.command.callback = vi.fn();
      if (kind === 'otherWriter') f.activity.otherWriter = true;
      if (kind === 'throw') f.execute.mockRejectedValueOnce(Error('fault'));
      if (kind === 'unknown') f.execute.mockResolvedValueOnce({});
      await vi.advanceTimersByTimeAsync(900);
      expect(archive(f.c).autoFuse).toBeTruthy();
      if (kind === 'unknown') expect(state(f.c).context.submission.status).toBe('locked_unknown');
      f.c.destroy();
      f.activity.otherWriter = false;
      const next = f.create();
      expect(archive(next).autoFuse).toBeTruthy();
      f.push();
      await vi.advanceTimersByTimeAsync(900);
      expect(f.execute).toHaveBeenCalledTimes(['throw', 'unknown'].includes(kind) ? 1 : 0);
      next.destroy();
    },
  );
});

describe('v3 /unhide 受控复用唯一通道', () => {
  it('同一解析器独立核验，单楼仅发 i-i，同凭据二次消费必拒且不泄露摘要', async () => {
    const f = native(),
      { a, c } = f.setup();
    a.setNavigatorFilter('hidden_or_system');
    const r = item(c, 3),
      s = state(c).context.session;
    if (s.kind !== 'single' || r?.kind !== 'non_eligible_or_hidden' || !r.restoreRowToken) throw Error();
    expect(
      a.requestSingleUnhidePreview({
        originalIndex: 3,
        chatLoadEpoch: s.loadEpoch,
        rowToken: r.restoreRowToken,
      }).ok,
    ).toBe(true);
    expect(JSON.stringify(state(c).context)).not.toContain('普通正文 3');
    const t = restore(c);
    expect(await a.confirmUnhide(t)).toMatchObject({ data: { stage: 'submitted' } });
    expect(await a.confirmUnhide(t)).toMatchObject({ data: { stage: 'not_invoked' } });
    expect(f.execute).toHaveBeenCalledExactlyOnceWith('/unhide 3-3', expect.anything());
    expect(f.saveChat).not.toHaveBeenCalled();
    c.destroy();
  });
  it('最早连续段避开 #0 和系统项，hide 与 unhide 互废票且共享单飞', async () => {
    const f = native();
    f.chat[0]!.is_system = true;
    f.chat[4]!.is_system = true;
    Object.assign(f.chat[5]!, { is_system: true, extra: { type: 'system' } });
    const { a, c } = f.setup();
    a.openBatchHidePreview();
    const old = ready(c);
    a.openBatchUnhidePreview(scope(c));
    const t = restore(c);
    expect(state(c).context.unhidePreview).toMatchObject({ targetRange: { start: 3, end: 4 } });
    await a.confirmHide(old);
    const wait = deferred<void>();
    f.execute.mockImplementationOnce(async (text, opts) => {
      await wait.promise;
      f.chat[3]!.is_system = false;
      f.chat[4]!.is_system = false;
      opts.onProgress(1, 1);
      return { isError: false, isAborted: false, pipe: text };
    });
    const future = a.confirmUnhide(t);
    expect(a.openBatchHidePreview().ok).toBe(false);
    wait.resolve();
    await future;
    expect(f.execute).toHaveBeenCalledExactlyOnceWith('/unhide 3-4', expect.anything());
    c.destroy();
  });
  it.each(['registry', 'module', 'old', 'silent', 'file', 'writer'])(
    '已发票后 %s 漂移不得执行',
    async (kind) => {
      const f = native(),
        { a, c } = f.setup();
      a.openBatchUnhidePreview(scope(c));
      const old = restore(c);
      if (kind === 'registry') f.command.callback = vi.fn();
      if (kind === 'module') f.slash.parser = { commands: f.registry };
      if (kind === 'old') a.openBatchUnhidePreview(scope(c));
      if (kind === 'silent') f.chat[3]!.mes = 'changed';
      if (kind === 'file') f.ctx.chatId = 'B';
      if (kind === 'writer') f.activity.otherWriter = true;
      await a.confirmUnhide(old);
      expect(f.execute).not.toHaveBeenCalled();
      if (kind === 'registry' || kind === 'module')
        expect(state(c).context.unhideCommandStatus.status).toBe('ownership_conflict');
      c.destroy();
    },
  );
  it('原生系统消息无 extra.type 时仍拒绝解藏，运行中属性变更必须废票', async () => {
    const f = native();
    const { a, c } = f.setup();
    a.openBatchUnhidePreview(scope(c));
    const old = restore(c);
    Object.assign(f.chat[3]!.extra!, { swipeable: false });
    await a.confirmUnhide(old);
    expect(a.openBatchUnhidePreview(scope(c)).ok).toBe(false);
    Object.assign(f.chat[3]!, { name: 'SillyTavern System', extra: {} });
    expect(a.openBatchUnhidePreview(scope(c)).ok).toBe(false);
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('仅缺少解藏命令仍可手动藏楼，已证实的冲突则封闭两种提交', async () => {
    const f = native();
    const { a, c } = f.setup();
    a.openBatchHidePreview();
    const t = ready(c);
    f.command.callback = vi.fn();
    await a.confirmHide(t);
    expect(f.execute).not.toHaveBeenCalled();
    a.openBatchHidePreview();
    expect(state(c).context.preview.status).toBe('readonly_preview');
    a.openBatchUnhidePreview(scope(c));
    expect(state(c).context.unhidePreview.status).toBe('readonly');
    c.destroy();
    const noRestore = fixture().setup();
    noRestore.a.openBatchHidePreview();
    expect(ready(noRestore.c)).toHaveProperty('confirmationToken');
    noRestore.c.destroy();
  });
  it('缺失或伪扩展只读，不能借用 hide 基线', () => {
    const f = native();
    f.command.isThirdParty = true;
    const evidence = verifyNative1191(f.ctx, f.slash, { SlashCommandParser: f.parser });
    expect(evidence.unhideConflict).toBe(true);
    expect(evidence.native).toBeTruthy();
    const { a, c } = f.setup();
    a.openBatchUnhidePreview(scope(c));
    expect(state(c).context.unhidePreview.status).toBe('readonly');
    expect(state(c).context.unhidePreview).not.toHaveProperty('confirmationToken');
    c.destroy();
  });
});
