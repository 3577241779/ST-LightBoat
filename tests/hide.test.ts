import { describe, expect, it, vi } from 'vitest';
import { fixture, ready, row, state } from './helpers';

describe('02 P0-α 单楼和首段', () => {
  it('点 5 只写 5，不借首段、不改 C，不动 0 与 3', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    expect(state(c).context.eligibilityStats).toMatchObject({
      eligibleCountM: 7,
      olderTotalCount: 4,
      firstSegmentCountC: 2,
    });
    expect(a.requestSingleHidePreview(row(c, 5)).ok).toBe(true);
    expect(state(c).context.preview).toMatchObject({
      status: 'ready_single',
      targetIndex: 5,
      targetCount: 1,
      targetRange: { start: 5, end: 5 },
      stats: { firstSegmentCountC: 2 },
    });
    await a.confirmHide(ready(c));
    expect(f.execute.mock.calls.map((x) => x[0])).toEqual(['/hide 5-5']);
    expect(f.chat.filter((x) => x.is_system)).toEqual([f.chat[3], f.chat[5]]);
    c.destroy();
  });
  it('硬保护保留集，阻断无效 N 和裸范围', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    expect(state(c).context.navigator.items.find((x) => x.originalIndex === 8)).toMatchObject({
      singleHideBlockedReason: 'in_keep_set',
    });
    expect(a.requestSingleHidePreview(row(c, 8)).ok).toBe(false);
    for (const n of ['', '0', '-1', '3.0', '100001', '1e3']) {
      a.setKeepRecentInput(n);
      expect(a.openBatchHidePreview().ok).toBe(false);
      expect(state(c).context.validKeepRecentN).toBeNull();
    }
    for (const invalid of [true, '/hide 1-8', { start: 1, end: 8 }, null])
      await Reflect.apply(a.confirmHide, null, [invalid]);
    expect(f.execute).not.toHaveBeenCalled();
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('勾除首段换版，只能新确认 4–5', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    a.openBatchHidePreview();
    const one = ready(c);
    expect(state(c).context.preview).toMatchObject({ targetRange: { start: 1, end: 2 } });
    a.toggleBatchExcludeIndex({ ...one, originalIndex: 1 });
    const two = ready(c);
    a.toggleBatchExcludeIndex({ ...two, originalIndex: 2 });
    const three = ready(c);
    expect(state(c).context.preview).toMatchObject({
      targetRange: { start: 4, end: 5 },
      excludedOriginalIndices: [1, 2],
    });
    a.cancelHidePreview(one.previewRevision);
    await a.confirmHide(one);
    await a.confirmHide(two);
    expect(f.execute).toHaveBeenCalledTimes(0);
    await a.confirmHide(three);
    expect(f.execute.mock.calls.map((x) => x[0])).toEqual(['/hide 4-5']);
    expect(f.chat.filter((x) => x.is_system)).toEqual([f.chat[3], f.chat[4], f.chat[5]]);
    c.destroy();
  });
});
describe('03 P0-β 一次性确认', () => {
  it('执行器同步重入、键盘连按、其他入口不能双发', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    a.openBatchHidePreview();
    const token = ready(c),
      single = row(c, 5);
    const spy = vi.fn();
    f.execute.mockImplementationOnce(async (_text, o) => {
      spy(a.openBatchHidePreview().ok);
      void a.confirmHide(token);
      o.onProgress(1, 1);
      return { isError: false, isAborted: false };
    });
    const first = a.confirmHide(token);
    expect(a.requestSingleHidePreview(single).ok).toBe(false);
    expect(state(c).context.submission.status).toBe('in_flight');
    await Promise.all([first, a.confirmHide(token)]);
    expect(spy).toHaveBeenCalledWith(false);
    expect(f.execute).toHaveBeenCalledTimes(1);
    c.destroy();
  });
  it.each(['editing', 'generating', 'switching', 'swiping', 'otherWriter'] as const)(
    '静止复核失败 %s 释放占位且令牌销毁',
    async (flag) => {
      const f = fixture(),
        { a, c } = f.setup();
      a.openBatchHidePreview();
      const token = ready(c);
      f.activity[flag] = true;
      const blocked = a.confirmHide(token);
      expect(state(c).context.submission.status).toBe('idle');
      expect(await blocked).toMatchObject({ data: { stage: 'not_invoked', executorInvoked: false } });
      f.activity[flag] = false;
      await a.confirmHide(token);
      expect(f.execute).not.toHaveBeenCalled();
      a.openBatchHidePreview();
      await a.confirmHide(ready(c));
      expect(f.execute).toHaveBeenCalledTimes(1);
      c.destroy();
    },
  );
  it('未知结果跨重挂锁定，不允许下一次消费或自动重试', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    f.execute.mockResolvedValueOnce({ kind: 'outcome_unknown' });
    a.openBatchHidePreview();
    const token = ready(c);
    expect(await a.confirmHide(token)).toMatchObject({
      data: { stage: 'outcome_unknown', executorInvoked: true },
    });
    expect(state(c).context.submission.status).toBe('locked_unknown');
    c.destroy();
    const next = f.setup();
    expect(next.a.openBatchHidePreview().ok).toBe(false);
    await next.a.confirmHide(token);
    expect(state(next.c).context.submission.status).toBe('locked_unknown');
    expect(f.execute).toHaveBeenCalledTimes(1);
    next.c.destroy();
  });
});
describe('04 命令归属和四阶段', () => {
  it.each(['startup', 'alias', 'callback', 'missing', 'entry', 'unverified'])(
    '冲突 %s 保留预览与查询，拒绝派发',
    async (kind) => {
      const f = fixture();
      if (kind === 'startup') f.registry.hide = { ...f.command, isThirdParty: true };
      if (kind === 'unverified') delete f.host.native;
      const { a, c } = f.setup();
      a.openBatchHidePreview();
      const prev = state(c).context.preview;
      if (kind === 'alias') f.registry.hide = { ...f.command, name: 'other' };
      if (kind === 'callback') f.command.callback = vi.fn();
      if (kind === 'missing') delete f.ctx.executeSlashCommandsWithOptions;
      const other = vi.fn();
      if (kind === 'entry') f.ctx.executeSlashCommandsWithOptions = other;
      if (prev.status === 'ready_batch') await a.confirmHide(prev);
      expect(a.openBatchHidePreview().ok).toBe(true);
      expect(state(c).context.preview).toMatchObject({
        status: 'readonly_preview',
        targetRange: { start: 1, end: 2 },
      });
      expect(state(c).context.preview).not.toHaveProperty('confirmationToken');
      a.setNavigatorQuery('正文');
      expect(state(c).context.navigator.totalMatched).toBeGreaterThan(1);
      expect(f.execute).not.toHaveBeenCalled();
      expect(other).not.toHaveBeenCalled();
      c.destroy();
    },
  );
  it.each(['parse_rejected', 'aborted', 'thrown', 'empty', 'submitted'] as const)(
    '已调用后 %s 不推断已保存',
    async (stage) => {
      const f = fixture(),
        { a, c } = f.setup();
      if (stage === 'parse_rejected') f.execute.mockRejectedValueOnce(new SyntaxError('private'));
      if (stage === 'aborted') f.execute.mockResolvedValueOnce({ isAborted: true });
      if (stage === 'thrown')
        f.execute.mockImplementationOnce(() => {
          throw Error('private');
        });
      if (stage === 'empty') f.execute.mockResolvedValueOnce('');
      a.openBatchHidePreview();
      const result = await a.confirmHide(ready(c));
      expect(result).toMatchObject({
        data: { stage: stage === 'empty' ? 'outcome_unknown' : stage, executorInvoked: true },
      });
      expect(JSON.stringify([result, c.getState()])).not.toMatch(/private|已落盘|savedToDisk/);
      expect(f.execute).toHaveBeenCalledTimes(1);
      expect(f.saveChat).not.toHaveBeenCalled();
      expect(f.save).not.toHaveBeenCalled();
      c.destroy();
    },
  );
});
