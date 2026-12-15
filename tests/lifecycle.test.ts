import { describe, it, expect, vi } from 'vitest';
import { fixture, ready, state, business, upload, deferred } from './helpers';
import { bootLightBoat } from '../src/kernel/safeMode';
import { createController } from '../src/core/createController';
import { Scheduler } from '../src/kernel/scheduler';
import type { FontConnection } from '../src/engines/typography/fontStore';

describe('01 冷启/直通与分域取消', () => {
  it('URL 覆盖持久配置，工厂、宿主、观察器、库均不访问', async () => {
    const deps = vi.fn(() => {
      throw Error('called');
    });
    const spy = vi.spyOn(MutationObserver.prototype, 'observe');
    const mode = await bootLightBoat(deps, '?qz_safe=0&qz_safe=1');
    expect(deps).not.toHaveBeenCalled();
    const c = createController({ search: '?qz_safe=1', host: { getContext: deps }, openFonts: deps });
    expect(c.actions).toBe(mode);
    expect(Object.keys(c.actions).sort()).toEqual(['getRecoveryInstructions', 'kind']);
    expect(c.getState()).not.toHaveProperty('context');
    expect(deps).not.toHaveBeenCalled();
    expect(spy).not.toHaveBeenCalled();
    c.destroy();
  });
  it.each(['unknown', 'unreadable', 'persisted'])('配置 %s 不能启动业务或覆盖设置', (kind) => {
    const f = fixture();
    const config = { schemaVersion: kind === 'unknown' ? 2 : 1, persistedSafeMode: true };
    f.ctx.extensionSettings = { st_lightboat: config };
    if (kind === 'unreadable')
      f.host.getContext = () => {
        throw Error('confidential');
      };
    const c = f.create();
    expect(c.mode).toBe(kind === 'persisted' ? 'persisted_safe' : 'config_safe');
    expect(c.actions).not.toHaveProperty('confirmHide');
    expect(f.ctx.extensionSettings['st_lightboat']).toEqual(config);
    expect(f.openFonts).not.toHaveBeenCalled();
    expect(f.save).not.toHaveBeenCalled();
    expect(f.callbacks.size).toBe(0);
    expect(JSON.stringify(c.getState())).not.toContain('confidential');
    c.destroy();
  });
  it('10 次启停清空字体、观察、监听和待执行帧，历史方法失效', async () => {
    const f = fixture();
    f.doc.body.innerHTML = '<div id="chat"></div>';
    const observe = vi.spyOn(MutationObserver.prototype, 'observe');
    const spy = vi.spyOn(MutationObserver.prototype, 'disconnect');
    for (let i = 0; i < 10; i++) {
      const { a, c } = f.setup();
      await a.setTypographyEnabled(true);
      const id = await upload(c, 'font');
      await a.selectBodyFont(id);
      expect(f.faces.size).toBe(1);
      expect(f.callbacks.size).toBe(1);
      c.destroy();
      c.destroy();
      expect(f.doc.getElementById('chat')?.childElementCount).toBe(0);
      expect(f.queue.size + f.callbacks.size + f.faces.size).toBe(0);
      expect((await a.setFluidityEnabled(true)).ok).toBe(false);
    }
    // 分类与正文是两个独立通道，不能用总次数掩盖同一实例重复清理。
    const mounted = new Set(observe.mock.contexts);
    expect(mounted.size).toBeGreaterThanOrEqual(20);
    expect(spy).toHaveBeenCalledTimes(mounted.size);
    for (const instance of mounted) expect(spy.mock.contexts.filter(x => x === instance)).toHaveLength(1);
    expect(f.db.close).toHaveBeenCalledTimes(10);
  });
  it('未打开的连接晚到仅关闭', async () => {
    const f = fixture(),
      pending = deferred<FontConnection>();
    const c = f.create({ openFonts: () => pending.promise });
    await business(c).setPersistedSafeMode(true);
    pending.resolve(f.db);
    await vi.waitFor(() => expect(f.db.close).toHaveBeenCalledTimes(1));
    expect(f.db.list).not.toHaveBeenCalled();
    expect(c.getState()).not.toHaveProperty('typography');
    c.destroy();
  });
  it('在途隐藏切直通并重挂，原所有者结束后才放开且不污染界面', async () => {
    const f = fixture(),
      { a, c } = f.setup(),
      pending = deferred<unknown>();
    f.execute.mockImplementationOnce((_s, o) => {
      o.onProgress(1, 1);
      return pending.promise;
    });
    a.openBatchHidePreview();
    const old = ready(c),
      call = a.confirmHide(old);
    await a.setPersistedSafeMode(true);
    expect(c.mode).toBe('persisted_safe');
    if (c.actions.kind !== 'persisted_recovery') throw Error();
    await c.actions.exitAndReloadRequired();
    const next = f.setup();
    expect(state(next.c).context.submission.status).toBe('in_flight');
    expect(next.a.openBatchHidePreview().ok).toBe(false);
    await next.a.confirmHide(old);
    expect(f.execute).toHaveBeenCalledTimes(1);
    f.chat[1]!.is_system = true;
    f.chat[2]!.is_system = true;
    pending.resolve({ isError: false, isAborted: false });
    await call;
    expect(state(next.c).context.submission).toEqual({ status: 'idle', lastOutcome: null });
    expect(next.a.openBatchHidePreview().ok).toBe(true);
    c.destroy();
    next.c.destroy();
  });
  it('无聊天可用且非法字段回退、N 不持久化、复位不删库', async () => {
    const f = fixture();
    delete f.ctx.chatId;
    f.ctx.extensionSettings = {
      st_lightboat: { schemaVersion: 1, fontSizePx: 99, lineHeight: -1, keepRecentN: 3 },
    };
    const c = f.create(),
      a = business(c);
    expect(state(c).preferences.preferences.fontSizePx).toBeNull();
    expect(state(c).context.session.kind).toBe('none');
    a.setKeepRecentInput('2');
    await a.setFontSizePx(22);
    const id = await upload(c, 'test');
    await a.resetOwnPreferences();
    expect(f.records.has(id)).toBe(true);
    expect(f.ctx.extensionSettings['st_lightboat']).not.toHaveProperty('keepRecentN');
    expect((await a.rescanStorageCheckup()).ok).toBe(true);
    await a.setPersistedSafeMode(true);
    expect(c.actions.kind).toBe('persisted_recovery');
    c.destroy();
  });
  it('宿主保存请求失败时仅本页生效；未知版本不允许旧恢复动作覆盖', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    f.save.mockImplementationOnce(() => {
      throw Error('sensitive');
    });
    expect((await a.setLineHeight(2.1)).ok).toBe(false);
    expect(state(c).preferences).toMatchObject({ pageOnlyFallback: true, preferences: { lineHeight: 2.1 } });
    await a.setPersistedSafeMode(true);
    const safe = c.actions;
    if (safe.kind !== 'persisted_recovery') throw Error();
    f.ctx.extensionSettings = { st_lightboat: { schemaVersion: 2 } };
    expect((await safe.exitAndReloadRequired()).ok).toBe(false);
    expect(f.ctx.extensionSettings['st_lightboat']).toEqual({ schemaVersion: 2 });
    c.destroy();
  });
  it('读算写按阶段合帧；切聊不取消账号或存储任务', () => {
    const f = fixture(),
      s = new Scheduler((fn) => {
        f.queue.add(fn);
        return () => f.queue.delete(fn);
      }),
      trace: string[] = [];
    for (const name of ['node', 'account', 'scan', 'chat', 'chat'] as const) {
      s.schedule(
        name,
        name,
        () => trace.push('r' + name),
        () => trace.push('c' + name),
        () => trace.push('w' + name),
      );
    }
    s.invalidate('chat');
    f.tick();
    expect(trace).toEqual(['raccount', 'rscan', 'caccount', 'cscan', 'waccount', 'wscan']);
    s.destroy();
  });
});
describe('09 订阅、不可变快照与重入', () => {
  it('立即吐出快照，旧快照深冻结，重挂后只有一个订阅者', () => {
    const f = fixture(),
      { a, c } = f.setup(),
      spy = vi.fn();
    const s = state(c);
    expect(Object.isFrozen(s.context.navigator.items[0])).toBe(true);
    expect(Reflect.set(s.context.navigator.items[0]!, 'snippet', 'leak')).toBe(false);
    for (let i = 0; i < 10; i++) {
      const off = c.subscribe(spy);
      off();
      off();
    }
    expect(spy).toHaveBeenCalledTimes(10);
    c.subscribe(spy);
    spy.mockClear();
    a.setKeepRecentInput('4');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(s.context.validKeepRecentN).toBe(3);
    expect(state(c).revision).toBeGreaterThan(s.revision);
    c.destroy();
    f.emit('messages');
    a.setKeepRecentInput('1');
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('同一快照同步重入提交和再次订阅不双发', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    let count = 0;
    c.subscribe((s) => {
      count++;
      if (s.mode === 'normal' && s.context.preview.status === 'ready_batch') {
        const token = ready(c);
        void a.confirmHide(token);
        void a.confirmHide(token);
      }
    });
    a.openBatchHidePreview();
    await vi.waitFor(() => expect(state(c).context.submission.status).toBe('idle'));
    expect(f.execute).toHaveBeenCalledTimes(1);
    expect(count).toBeLessThan(20);
    c.destroy();
  });
});
