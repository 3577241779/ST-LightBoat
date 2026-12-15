import { describe, it, expect, vi } from 'vitest';
import { fixture, state, ready, deferred, row } from './helpers';
import { StHost, bind1191 } from '../src/adapters/stHost';
import { openFontDb } from '../src/engines/typography/fontStore';
import type { VerifiedAccountKey, FontId } from '../src/types/contract';

describe('补充回归：接口与真实事务语义', () => {
  it('直接向适配层提交伪造的目标无效', () => {
    const f = fixture(),
      host = new StHost(f.host, f.doc);
    host.start();
    const forged = { host, view: host.view(), start: 1, end: 1, id: 'fake' };
    expect(Reflect.apply(host.dispatch, host, [forged]).invoked).toBe(false);
    expect(f.execute).not.toHaveBeenCalled();
  });
  it('1.19.1 宿主模块读取实时身份和候选过渡；缺信号不猜稳定', () => {
    const f = fixture();
    const users = { accountsEnabled: true, currentUser: { handle: 'alice' } };
    const host = new StHost(
      bind1191(
        { users, script: { isGenerating: () => false }, swipeNone: 0, evidence: () => f.activity },
        () => f.ctx,
      ),
      f.doc,
    );
    expect(host.view().idle).toBe(false);
    f.ctx.swipe = { state: () => 0 };
    expect(host.view().idle).toBe(true);
    users.currentUser.handle = 'default-user';
    expect(host.view().idle).toBe(false);
  });
  it('授权不能附带另一组目标；重复提交也不能扩大范围', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    a.requestSingleHidePreview(row(c, 5));
    const token = ready(c);
    const wrong = { ...token, start: 1, end: 5 };
    await Reflect.apply(a.confirmHide, null, [wrong]);
    await a.confirmHide(token);
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('校验失败时已滞后的目标立即失去确认权，保留只读解释', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    a.openBatchHidePreview();
    const token = ready(c);
    f.registry.hide = { ...f.command, source: 'other' };
    await a.confirmHide(token);
    expect(state(c).context.preview.status).toBe('readonly_preview');
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('仅末楼改为隐藏使 M 从 N+1 降至 N，首楼引用未变也禁止提交', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    a.setKeepRecentInput('6');
    a.openBatchHidePreview();
    const token = ready(c);
    f.chat[8]!.is_system = true;
    await a.confirmHide(token);
    expect(f.execute).not.toHaveBeenCalled();
    expect(state(c).context.eligibilityStats).toMatchObject({ eligibleCountM: 6, firstSegmentCountC: 0 });
    c.destroy();
  });
  it('排除后重选和切单楼都不复活旧版本', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    a.openBatchHidePreview();
    const old = ready(c);
    a.toggleBatchExcludeIndex({ ...old, originalIndex: 1 });
    expect(a.requestSingleHidePreview(row(c, 1)).ok).toBe(false);
    expect(a.requestSingleHidePreview(row(c, 1)).ok).toBe(false);
    const current = ready(c);
    a.toggleBatchExcludeIndex({ ...current, originalIndex: 1 });
    await a.confirmHide(old);
    expect(f.execute).toHaveBeenCalledTimes(0);
    expect(state(c).context.preview).toMatchObject({ targetRange: { start: 1, end: 2 } });
    c.destroy();
  });
  it('旧面板取消和排除事件不得命中新实例首个预览版本', async () => {
    const f = fixture(),
      old = f.setup();
    old.a.openBatchHidePreview();
    const stale = ready(old.c);
    old.c.destroy();
    const next = f.setup();
    next.a.openBatchHidePreview();
    const current = ready(next.c);
    next.a.cancelHidePreview(stale.previewRevision);
    expect(next.a.toggleBatchExcludeIndex({ ...stale, originalIndex: 1 }).ok).toBe(false);
    expect(ready(next.c)).toEqual(current);
    await next.a.confirmHide(stale);
    expect(f.execute).not.toHaveBeenCalled();
    next.c.destroy();
  });
  it.each([true, false])('单聊切群聊不发布旧成功，明确中止才释放，aborted=%s', async (aborted) => {
    const f = fixture(),
      { a, c } = f.setup(),
      p = deferred<unknown>();
    f.execute.mockImplementationOnce((_s, o) => {
      o.onProgress(1, 1);
      return p.promise;
    });
    a.openBatchHidePreview();
    const call = a.confirmHide(ready(c));
    f.ctx.groupId = 'g';
    f.emit('session');
    p.resolve({ isError: false, isAborted: aborted });
    await call;
    expect(state(c).context.submission).toMatchObject(
      aborted
        ? { status: 'idle', lastOutcome: null }
        : { status: 'locked_unknown', lastOutcome: { stage: 'outcome_unknown' } },
    );
    expect(f.execute).toHaveBeenCalledOnce();
    expect(f.saveChat).not.toHaveBeenCalled();
    c.destroy();
  });
  it('持久直通首个通知就只暴露恢复动作', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    const kinds: string[] = [];
    c.subscribe((s) => {
      if (s.mode === 'persisted_safe') kinds.push(c.actions.kind);
    });
    await a.setPersistedSafeMode(true);
    expect(kinds).toEqual(['persisted_recovery']);
    c.destroy();
  });
  it('保存失败不能伪报持久化，外部升级的偏好不覆盖', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    f.ctx.extensionSettings = { st_lightboat: { schemaVersion: 99, secret: 'do not touch' } };
    const result = await a.setLineHeight(2);
    expect(result.ok).toBe(false);
    expect(f.save).not.toHaveBeenCalled();
    expect(f.ctx.extensionSettings['st_lightboat']).toEqual({ schemaVersion: 99, secret: 'do not touch' });
    expect(state(c).preferences).toMatchObject({ pageOnlyFallback: true });
    c.destroy();
  });
  it('全页占位在两个控制器之间互斥，重复确认不能借用另一个实例', async () => {
    const f = fixture(),
      one = f.setup(),
      two = f.setup(),
      late = deferred<unknown>();
    one.a.openBatchHidePreview();
    two.a.openBatchHidePreview();
    const first = ready(one.c),
      second = ready(two.c);
    f.execute.mockImplementationOnce((_s, o) => {
      o.onProgress(1, 1);
      return late.promise;
    });
    await two.a.confirmHide(first);
    expect(f.execute).not.toHaveBeenCalled();
    const task = one.a.confirmHide(first);
    await two.a.confirmHide(second);
    expect(f.execute).toHaveBeenCalledTimes(1);
    late.resolve({ isAborted: false, isError: false });
    await task;
    await two.a.confirmHide(second);
    expect(f.execute).toHaveBeenCalledTimes(1);
    one.c.destroy();
    two.c.destroy();
  });
  it('IDB request 成功后仍可能 abort，真实连接封装只等 tx 完成', async () => {
    const request = { result: undefined };
    const tx = {
      objectStore: () => ({ delete: () => request }),
      error: new DOMException('aborted', 'AbortError'),
      oncomplete: null as null | (() => void),
      onabort: null as null | (() => void),
    };
    const opening = {
      result: {
        objectStoreNames: { contains: (s: string) => s === 'fonts' },
        transaction: () => tx,
        close: vi.fn(),
      },
      onsuccess: null as null | (() => void),
    };
    const openingDb = openFontDb({ open: () => opening } as unknown as IDBFactory);
    opening.onsuccess?.();
    const db = await openingDb;
    const remove = () => db.remove('single' as VerifiedAccountKey, 'f' as FontId);
    const success = vi.fn(),
      aborted = vi.fn();
    const first = remove().then(success, aborted);
    await Promise.resolve();
    expect(success).not.toHaveBeenCalled();
    tx.onabort?.();
    await first;
    expect(aborted).toHaveBeenCalledTimes(1);
    const second = remove().then(success);
    tx.oncomplete?.();
    await second;
    expect(success).toHaveBeenCalledTimes(1);
    db.close();
    expect(opening.result.close).toHaveBeenCalledOnce();
  });
});
