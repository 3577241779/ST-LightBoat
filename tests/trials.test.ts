import { afterEach, describe, expect, it, vi } from 'vitest';
import { business, fixture, state, deferred } from './helpers';

function setup() {
  const f = fixture();
  document.body.innerHTML = '<div id="sheld"><div id="chat"></div></div>';
  const root = document.querySelector('#chat')!;
  const card = '<div class="TH-render"><iframe srcdoc="" id="TH-message--demo"></iframe></div>';
  root.innerHTML = [1, 2, 4, 5]
    .map(
      (i) =>
        '<div class="mes" mesid="' +
        i +
        '"><div class="mes_block"><div class="mes_text">' +
        card +
        '</div></div></div>',
    )
    .join('');
  const c = f.create({ document }),
    a = business(c);
  async function scan() {
    const p = a.refreshOverview();
    for (let i = 0; i < 100 && f.queue.size; i++) f.tick();
    expect((await p).ok).toBe(true);
  }
  return { ...f, c, a, scan, root };
}
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
describe('试用和保留只在当前授权域', () => {
  it('无插件清单证据时保留未知，不声称精确零', async () => {
    const { c, scan } = setup();
    await scan();
    expect(state(c).overview.plugins).toMatchObject({ status: 'unknown', value: null });
    c.destroy();
  });
  it('未来 v3 允许读诊断但不给试用授权，不借 v2 写回', async () => {
    const f = setup();
    f.c.destroy();
    f.ctx.extensionSettings = { st_lightboat_profile_v3: { schemaVersion: 9 } };
    const c = f.create({ document }),
      a = business(c);
    const scan = a.refreshOverview();
    for (let i = 0; i < 100 && f.queue.size; i++) f.tick();
    expect((await scan).ok).toBe(true);
    expect(state(c).overview.recommendations).toContain('coverCards');
    expect(state(c).trials.coverCards.offered).toBe(false);
    expect((await a.startTrial('coverCards')).ok).toBe(false);
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('试用未点保留时同名功能开关不能暗中写盘', async () => {
    const { c, a, scan, save } = setup();
    await scan();
    await a.startTrial('coverCards');
    expect((await a.setPerfPreset('balanced')).ok).toBe(false);
    expect(state(c).trials.coverCards.phase).toBe('trying');
    expect(save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('保留期间静默换聊，撤销本次写入并拒绝并发保留', async () => {
    const { c, a, ctx, scan } = setup();
    await scan();
    await a.startTrial('coverCards');
    const pending = deferred<boolean>();
    ctx.saveSettingsDebounced = () => pending.promise;
    const saving = a.keepTrial('coverCards');
    expect((await a.keepTrial('coverCards')).ok).toBe(false);
    ctx.chatId = 'B';
    pending.resolve(true);
    expect((await saving).ok).toBe(false);
    expect(ctx.extensionSettings!['st_lightboat_next_v1']).toBeUndefined();
    c.destroy();
  });
  it('保留时 v2 冻结防原地写，即使保存失败也不能回滚外部替换的新对象', async () => {
    const { c, a, ctx, scan } = setup();
    await scan();
    await a.startTrial('coverCards');
    const pending = deferred<boolean>();
    ctx.saveSettingsDebounced = () => pending.promise;
    const attempt = a.keepTrial('coverCards');
    const mine = ctx.extensionSettings!['st_lightboat_next_v1'] as object;
    expect(Object.isFrozen(mine)).toBe(true);
    expect(Reflect.set(mine, 'themeMode', 'warm')).toBe(false);
    ctx.extensionSettings!['st_lightboat_next_v1'] = { ...mine, themeMode: 'warm', coverCards: false };
    pending.resolve(false);
    expect((await attempt).ok).toBe(false);
    expect(ctx.extensionSettings!['st_lightboat_next_v1']).toMatchObject({
      themeMode: 'warm',
      coverCards: false,
    });
    c.destroy();
  });
  it('屏蔽负收益和越权能力，禁止无诊断直接启用', async () => {
    const { c, a, save } = setup();
    for (const key of [
      'fluidity',
      'traffic',
      'hide',
      'autoHistory',
      'cleanup',
      'compression',
      'streamGuard',
      'coverCards',
      'foldCode',
    ]) {
      expect((await a.startTrial(key as 'coverCards')).ok).toBe(false);
    }
    expect(save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('试用即时挂载，普通设置保存不夹带，撤销保留其他选择', async () => {
    const { c, a, ctx, save, scan } = setup();
    await scan();
    expect((await a.startTrial('coverCards')).ok).toBe(true);
    expect(state(c).trials.coverCards).toMatchObject({ phase: 'trying', requested: true, effective: true });
    expect(save).not.toHaveBeenCalled();
    await a.setThemeMode('warm');
    expect(ctx.extensionSettings!['st_lightboat_next_v1']).toMatchObject({
      coverCards: false,
      themeMode: 'warm',
    });
    expect((await a.revertTrial('coverCards')).ok).toBe(true);
    expect(state(c).trials.coverCards.requested).toBe(false);
    expect(save).toHaveBeenCalledTimes(1);
    c.destroy();
  });
  it('只有点保留才写目标开关，不附带其他均衡能力', async () => {
    const { c, a, ctx, scan } = setup();
    await scan();
    await a.startTrial('coverCards');
    expect((await a.keepTrial('coverCards')).ok).toBe(true);
    expect(ctx.extensionSettings!['st_lightboat_next_v1']).toMatchObject({
      coverCards: true,
      releaseMedia: false,
      streamGuard: false,
      cooperate: false,
    });
    expect((await a.keepTrial('coverCards')).ok).toBe(false);
    c.destroy();
  });
  it('静默切源后旧试用和保留均不得落入新会话', async () => {
    const { c, a, ctx, scan, save } = setup();
    await scan();
    await a.startTrial('coverCards');
    ctx.chatId = 'B';
    expect((await a.keepTrial('coverCards')).ok).toBe(false);
    expect(state(c).trials.coverCards.requested).toBe(false);
    expect(save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('切聊、同名重载和重挂均不传播试用', async () => {
    const f = setup();
    await f.scan();
    await f.a.startTrial('coverCards');
    f.emit('session');
    expect(state(f.c).trials.coverCards.requested).toBe(false);
    f.c.destroy();
    const c = f.create({ document });
    expect(state(c).trials.coverCards.requested).toBe(false);
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('保留遭拒后仍可撤销，重试前不得借道其他设置保存', async () => {
    const f = setup();
    await f.scan();
    await f.a.startTrial('coverCards');
    f.ctx.saveSettingsDebounced = () => false;
    expect((await f.a.keepTrial('coverCards')).ok).toBe(false);
    expect(state(f.c).trials.coverCards.phase).toBe('trying');
    f.ctx.saveSettingsDebounced = f.save;
    await f.a.setThemeMode('warm');
    expect(f.ctx.extensionSettings!['st_lightboat_next_v1']).toMatchObject({ coverCards: false });
    expect((await f.a.revertTrial('coverCards')).ok).toBe(true);
    f.c.destroy();
  });
});
