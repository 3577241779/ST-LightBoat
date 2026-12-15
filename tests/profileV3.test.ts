import { describe, it, expect, vi } from 'vitest';
import { business, deferred, fixture, state, upload } from './helpers';
import { defaultLayers, readingPreset } from '../src/engines/typography/safeLayers';
const key = 'st_lightboat_profile_v3';
function profile() {
  return {
    schemaVersion: 3,
    revision: 4,
    accounts: [
      {
        accountKey: 'multi:alice',
        onboardingVersion: 1,
        defaultsRevision: 1,
        avatarPolicy: 'off',
        reading: { layers: defaultLayers(), options: readingPreset('novel')! },
      },
    ],
  };
}
describe('A1 旁键授权和回执', () => {
  it('旧用户无三键时仅靠账户字库也能确认，不写首次记录', async () => {
    const f = fixture();
    const first = f.create();
    await upload(first, 'existing');
    first.destroy();
    f.ctx.extensionSettings = {};
    f.save.mockClear();
    const c = f.create();
    await vi.waitFor(() => expect(state(c).profileStatus.installation).toBe('existing'));
    expect(f.ctx.extensionSettings).toEqual({});
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('BFCache 同文档重挂，旧失败不能反向覆盖新控制器的头像策略', async () => {
    const f = fixture(),
      gate = deferred<boolean>();
    f.ctx.saveSettingsDebounced = () => gate.promise;
    const c = f.create(),
      pending = business(c).setAvatarPolicy('on');
    await vi.waitFor(() => expect(f.ctx.extensionSettings![key]).toBeDefined());
    c.destroy();
    expect(f.ctx.extensionSettings).toEqual({});
    f.ctx.saveSettingsDebounced = f.save;
    const re = f.create();
    await business(re).setAvatarPolicy('off');
    const last = f.ctx.extensionSettings![key];
    gate.reject(Error('old'));
    expect((await pending).ok).toBe(false);
    expect(f.ctx.extensionSettings![key]).toBe(last);
    expect(state(re).profileStatus.persistence).toBe('requested');
    re.destroy();
  });
  it('不执行 saveSettingsDebounced 访问器，保存异常不悬挂', async () => {
    const f = fixture(),
      c = f.create(),
      get = vi.fn(() => {
        throw Error('late');
      });
    Object.defineProperty(f.ctx, 'saveSettingsDebounced', { get, configurable: true });
    const result = await business(c).setAvatarPolicy('on');
    expect(get).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(state(c).profileStatus.persistence).toBe('page_only');
    expect(f.ctx.extensionSettings).toEqual({});
    c.destroy();
  });
  it.each([
    ['st_lightboat', { schemaVersion: 1, fluidityEnabled: false }],
    ['st_lightboat_next_v1', { schemaVersion: 2 }],
    ['st_lightboat_archive_v1', {}],
  ] as const)('仅 %s 存在也不得自动安装或改旧值', async (name, prior) => {
    const f = fixture();
    f.ctx.extensionSettings = { [name]: prior };
    const c = f.create();
    expect(state(c).profileStatus.installation).toBe('existing');
    expect(state(c).profileStatus.avatar.requested).toBe(false);
    expect(f.save).not.toHaveBeenCalled();
    expect((await business(c).setAvatarPolicy('off')).ok).toBe(true);
    expect(f.ctx.extensionSettings[name]).toBe(prior);
    expect(f.ctx.extensionSettings[key]).toMatchObject({
      schemaVersion: 3,
      revision: 1,
      accounts: [{ accountKey: 'multi:alice', avatarPolicy: 'off' }],
    });
    c.destroy();
  });
  it('缺键不能证明首装，按用户选择关闭的默认项不会随重挂复活', async () => {
    const f = fixture(),
      c = f.create();
    expect(state(c).profileStatus.installation).toBe('unconfirmed');
    expect(f.ctx.extensionSettings).toEqual({});
    await business(c).disableFirstRunDefaults();
    c.destroy();
    const c2 = f.create();
    expect(state(c2).profileStatus.avatarPolicy).toBe('off');
    await business(c2).setAvatarPolicy('on');
    await business(c2).disableFirstRunDefaults();
    expect(state(c2).profileStatus.avatarPolicy).toBe('on');
    c2.destroy();
  });
  it.each([
    null,
    {},
    { schemaVersion: 9 },
    { ...profile(), extra: 1 },
    { ...profile(), accounts: [...profile().accounts, ...profile().accounts] },
  ])('未知或损坏配置零改写 %#', async (raw) => {
    const f = fixture();
    f.ctx.extensionSettings = { [key]: raw };
    const c = f.create();
    expect(state(c).profileStatus.persistence).toBe('readonly');
    expect((await business(c).setAvatarPolicy('on')).ok).toBe(false);
    expect(f.ctx.extensionSettings[key]).toBe(raw);
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('嵌套访问器不执行，不把 null 和未知键当缺失配置', () => {
    const f = fixture(),
      spy = vi.fn(),
      p = profile();
    Object.defineProperty(p.accounts[0]!.reading, 'layers', { get: spy, enumerable: true });
    f.ctx.extensionSettings = { [key]: p };
    const c = f.create();
    expect(spy).not.toHaveBeenCalled();
    expect(state(c).profileStatus.persistence).toBe('readonly');
    c.destroy();
  });
  it('保存拒绝撤回本次旁键，明确重试才写回', async () => {
    const f = fixture();
    f.ctx.saveSettingsDebounced = () => Promise.reject(Error('private'));
    const c = f.create(),
      a = business(c);
    expect((await a.setAvatarPolicy('on')).ok).toBe(false);
    expect(state(c).profileStatus.persistence).toBe('page_only');
    expect(f.ctx.extensionSettings).toEqual({});
    f.ctx.saveSettingsDebounced = f.save;
    expect((await a.retryProfileSave()).ok).toBe(true);
    expect(state(c).profileStatus.persistence).toBe('requested');
    expect(f.save).toHaveBeenCalledTimes(1);
    c.destroy();
  });
  it('保存期间原地外改，拒绝回滚和后续覆盖', async () => {
    const f = fixture(),
      gate = deferred<boolean>();
    f.ctx.saveSettingsDebounced = () => gate.promise;
    const c = f.create(),
      a = business(c),
      first = a.setAvatarPolicy('on');
    await vi.waitFor(() => expect(f.ctx.extensionSettings![key]).toBeDefined());
    const mine = f.ctx.extensionSettings![key] as ReturnType<typeof profile>;
    mine.accounts[0]!.onboardingVersion = 0;
    mine.revision = 81;
    gate.resolve(false);
    expect((await first).ok).toBe(false);
    expect(mine).toBe(f.ctx.extensionSettings![key]);
    expect(state(c).profileStatus.persistence).toBe('conflict');
    expect((await a.retryProfileSave()).ok).toBe(false);
    expect(mine.revision).toBe(81);
    c.destroy();
  });
  it('旧失败晚到与串行后继分账，不把失败值留为后继基线', async () => {
    const f = fixture(),
      gate = deferred<boolean>();
    const save = vi.fn<() => unknown>().mockReturnValueOnce(gate.promise).mockReturnValue(false);
    f.ctx.saveSettingsDebounced = save;
    const c = f.create(),
      a = business(c);
    const one = a.setAvatarPolicy('on');
    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const two = a.setAvatarPolicy('off');
    expect(save).toHaveBeenCalledTimes(1);
    gate.resolve(false);
    await Promise.all([one, two]);
    expect(save).toHaveBeenCalledTimes(2);
    expect(f.ctx.extensionSettings).toEqual({});
    expect(state(c).profileStatus.avatarPolicy).toBe('off');
    c.destroy();
  });
  it('default-user 占位不允许开库、写 v3 或手动开启', async () => {
    const f = fixture();
    f.account.currentUser = { handle: 'default-user' };
    const c = f.create();
    expect((await business(c).setAvatarPolicy('on')).ok).toBe(false);
    expect(f.openFonts).not.toHaveBeenCalled();
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
  it('换户 A→B→A 废除旧动作，过期保存不覆盖新快照', async () => {
    const f = fixture(),
      gate = deferred<boolean>();
    f.ctx.saveSettingsDebounced = () => gate.promise;
    const c = f.create(),
      a = business(c),
      p = a.setAvatarPolicy('on');
    await Promise.resolve();
    f.account.currentUser = { handle: 'bob' };
    f.emit('account');
    f.ctx.extensionSettings = {};
    f.account.currentUser = { handle: 'alice' };
    const next = profile();
    f.ctx.extensionSettings[key] = next;
    gate.reject(Error());
    expect((await p).ok).toBe(false);
    expect((await a.retryProfileSave()).ok).toBe(false);
    expect(f.ctx.extensionSettings[key]).toBe(next);
    expect(c.mode).toBe('config_safe');
    c.destroy();
  });
});
