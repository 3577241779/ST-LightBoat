import { expect, it, describe, vi } from 'vitest';
import { fixture, business, state, upload, deferred } from './helpers';
import { defaultLayers } from '../src/engines/typography/safeLayers';
import type { FaceHandle } from '../src/engines/typography/bodyTypography';
import type { TypographyLayers } from '../src/types/contract';

async function seed() {
  const f = fixture(),
    c = f.create(),
    a = business(c);
  await a.setTypographyEnabled(true);
  const id = await upload(c, 'A');
  const layers: TypographyLayers = {
    ...defaultLayers(),
    dialogue: { enabled: true, font: { kind: 'local', id }, bold: false },
  };
  expect((await a.setTypographyLayers(layers)).ok).toBe(true);
  a.setReadingPreset('novel');
  await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'), { timeout: 150 });
  c.destroy();
  return { f, layers, id };
}
describe('A4 按账户恢复排版', () => {
  it.each(['default', 'novel', 'soft_eye', 'compact_mobile'] as const)(
    '%s 五层与空值逐字段重载、不二次保存',
    async (preset) => {
      const f = fixture(),
        c = f.create(),
        a = business(c);
      await a.setTypographyEnabled(true);
      const l = defaultLayers();
      const layers: TypographyLayers = {
        global: { ...l.global, enabled: true },
        body: l.body,
        dialogue: { ...l.dialogue, enabled: true, bold: false },
        unicode: { ...l.unicode, enabled: true },
        custom: { ...l.custom, open: '〔', close: '〕', enabled: true },
      };
      await a.setTypographyLayers(layers);
      a.setReadingPreset(preset);
      a.setReadingOptions({ gapEm: null, maxWidthPx: null, indent: false, compactAvatar: false });
      const expected = state(c).typography.reading;
      await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'), { timeout: 200 });
      c.destroy();
      f.save.mockClear();
      const other = f.create();
      await vi.waitFor(() => expect(state(other).typography).toMatchObject({ reading: expected, layers }));
      expect(f.save).not.toHaveBeenCalled();
      other.destroy();
    },
  );
  it('缺文件不猜同名，改段距不吞绑定，原文件回来重挂再解码', async () => {
    const { f, layers, id } = await seed(),
      file = f.records.get(id)!;
    f.records.delete(id);
    const c = f.create();
    await vi.waitFor(() => expect(state(c).profileStatus.missingFont).toBe(true));
    expect(state(c).typography.layers.dialogue.font.kind).toBe('system');
    const other = await upload(c, 'A');
    expect(other).not.toBe(id);
    business(c).setReadingOptions({ gapEm: 1.4 });
    await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'));
    expect(state(c).profileStatus.reading.layers).toEqual(layers);
    c.destroy();
    f.records.set(id, file);
    const re = f.create();
    await vi.waitFor(() => expect(state(re).typography.layers).toEqual(layers));
    expect(state(re).typography.reading.gapEm).toBe(1.4);
    re.destroy();
  });
  it('字库晚到，手动换预设、改层都有优先权', async () => {
    const { f } = await seed(),
      gate = deferred<void>(),
      old = f.db.list;
    f.db.list = async (k) => {
      await gate.promise;
      return old(k);
    };
    const c = f.create(),
      a = business(c);
    a.setReadingPreset('soft_eye');
    await a.setTypographyLayers(defaultLayers());
    gate.resolve();
    await vi.waitFor(() => expect(state(c).typography.fonts.length).toBe(1));
    expect(state(c).typography.layers).toEqual(defaultLayers());
    expect(state(c).typography.reading.preset).toBe('soft_eye');
    c.destroy();
  });
  it('关总开关撤样式，重新开复用原绑定；解码拒绝仅回退', async () => {
    const { f, layers } = await seed();
    f.decodeFont.mockRejectedValueOnce(Error('decode'));
    const c = f.create();
    await vi.waitFor(() => expect(state(c).profileStatus.missingFont).toBe(true));
    expect(state(c).profileStatus.reading.layers).toEqual(layers);
    await business(c).setTypographyEnabled(false);
    expect(state(c).typography.layers).toEqual(defaultLayers());
    await business(c).setTypographyEnabled(true);
    await vi.waitFor(() => expect(state(c).typography.layers).toEqual(layers));
    expect(state(c).profileStatus.missingFont).toBe(false);
    c.destroy();
  });
  it('解码跨 A→B→A 的迟到结果不能注册', async () => {
    const { f } = await seed(),
      gate = deferred<FaceHandle>(),
      face = { add: vi.fn(), remove: vi.fn() };
    f.decodeFont.mockImplementationOnce(() => gate.promise);
    f.decodeFont.mockClear();
    const c = f.create();
    await vi.waitFor(() => expect(f.decodeFont).toHaveBeenCalledOnce());
    f.account.currentUser = { handle: 'bob' };
    f.emit('account');
    c.destroy();
    const b = f.create();
    expect(state(b).profileStatus.reading.layers).toEqual(defaultLayers());
    b.destroy();
    f.account.currentUser = { handle: 'alice' };
    gate.resolve(face);
    await gate.promise;
    await Promise.resolve();
    expect(face.add).not.toHaveBeenCalled();
  });
});

describe('Round 3 阅读目标和生效投影', () => {
  it('字库延迟期间先改一项，再改第二项，保存和重新加载均精确保留其余字段', async () => {
    const { f } = await seed();
    const saved = f.db.list, gate = deferred<void>();
    f.db.list = async (key) => { await gate.promise; return saved(key); };
    const c = f.create(), a = business(c);
    const initial = state(c).profileStatus.reading.options;
    expect(initial).toMatchObject({ preset: 'novel', gapEm: 1.2, hideTimestamp: true, maxWidthPx: 720 });
    expect(state(c).typography.reading).toEqual(initial);
    expect(a.setReadingOptions({ hideTimestamp: false }).ok).toBe(true);
    expect(state(c).profileStatus.reading.options).toEqual({ ...initial, hideTimestamp: false });
    expect(a.setReadingOptions({ maxWidthPx: 900 }).ok).toBe(true);
    const target = { ...initial, hideTimestamp: false, maxWidthPx: 900 };
    gate.resolve();
    await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'));
    expect(state(c).typography.reading).toEqual(target);
    c.destroy();
    const next = f.create();
    expect(state(next).profileStatus.reading.options).toEqual(target);
    await vi.waitFor(() => expect(state(next).typography.reading).toEqual(target));
    next.destroy();
  });
  it('列表迟到 A→B→A 不能覆盖新实例目标或重新激活旧动作', async () => {
    const { f } = await seed();
    const gate = deferred<void>(), original = f.db.list;
    f.db.list = async (key) => { await gate.promise; return original(key); };
    const old = f.create(), stale = business(old);
    await Promise.resolve();
    f.account.currentUser = { handle: 'bob' };
    f.emit('account');
    f.db.list = original;
    const b = f.create();
    expect(state(b).profileStatus.reading.options.preset).toBe('default');
    b.destroy();
    f.account.currentUser = { handle: 'alice' };
    const active = f.create();
    const before = state(active).profileStatus.reading.options;
    expect(business(active).setReadingOptions({ indent: false }).ok).toBe(true);
    gate.resolve();
    expect(stale.setReadingPreset('soft_eye').ok).toBe(false);
    await vi.waitFor(() => expect(state(active).profileStatus.persistence).toBe('requested'));
    const expected = { ...before, indent: false };
    expect(state(active).typography.reading).toEqual(expected);
    active.destroy(); old.destroy();
    const again = f.create();
    expect(state(again).profileStatus.reading.options).toEqual(expected);
    again.destroy();
  });
  it.each(['missing', 'delete'])('多槽共用字体 %s 后逐项修复，禁止转移历史缺失 ID', async (kind) => {
    const { f, id, layers } = await seed();
    const local = { kind: 'local', id } as const;
    const both = { ...layers, global: { enabled: true, font: local } };
    let c = f.create();
    await vi.waitFor(() => expect(state(c).typography.fonts).toHaveLength(1));
    expect((await business(c).setTypographyLayers(both)).ok).toBe(true);
    await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'));
    if (kind === 'missing') {
      c.destroy();
      f.records.delete(id);
      c = f.create();
    } else expect((await business(c).deleteLocalFont(id)).ok).toBe(true);
    await vi.waitFor(() => expect(state(c).profileStatus.missingFont).toBe(true));
    const a = business(c);
    f.decodeFont.mockClear();
    expect(await a.setTypographyLayers({ ...both, custom: { ...both.custom, font: local } }))
      .toMatchObject({ok:false,error:{code:'file_missing'}});
    const partial = { ...both, global: defaultLayers().global };
    expect((await a.setTypographyLayers(partial)).ok).toBe(true);
    expect(state(c).profileStatus.reading.layers).toEqual(partial);
    expect(state(c).profileStatus.missingFont).toBe(true);
    expect(state(c).typography.layers.dialogue.font.kind).toBe('system');
    expect((await a.setTypographyLayers(both)).ok).toBe(false);
    expect((await a.setTypographyLayers(defaultLayers())).ok).toBe(true);
    expect(state(c).profileStatus.missingFont).toBe(false);
    expect(f.decodeFont).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'));
    c.destroy();
    const other = f.create();
    expect(state(other).profileStatus.reading.layers).toEqual(defaultLayers());
    other.destroy();
  });
  it.each(['readonly','conflict'])('%s 内核拒绝分层、预设和单项调用，零附带写入', async (status) => {
    const f = fixture();
    const key = 'st_lightboat_profile_v3';
    if(status === 'readonly') f.ctx.extensionSettings![key] = {schemaVersion: 99};
    const c = f.create(), a = business(c);
    await a.setTypographyEnabled(true);
    if(status === 'conflict'){
      f.ctx.extensionSettings![key] = {schemaVersion:99};
      expect((await a.setAvatarPolicy('on')).ok).toBe(false);
    }
    expect(state(c).profileStatus.persistence).toBe(status);
    const before = state(c);
    f.save.mockClear();
    expect(a.setReadingPreset('novel').ok).toBe(false);
    expect(a.setReadingOptions({ indent: true }).ok).toBe(false);
    const defaults = defaultLayers();
    expect((await a.setTypographyLayers({ ...defaults, global: {...defaults.global, enabled:true} })).ok).toBe(false);
    f.tick();
    expect(state(c).typography.reading).toEqual(before.typography.reading);
    expect(state(c).typography.layers).toEqual(before.typography.layers);
    expect(state(c).profileStatus.reading).toEqual(before.profileStatus.reading);
    expect(f.save).not.toHaveBeenCalled();
    expect(f.doc.querySelector('style[data-lb-typography]')).toBeNull();
    c.destroy();
  });
  it('保存尚未返回时外部原地改写，下一次编辑不能抢先改投影', async () => {
    const f = fixture(), gate = deferred<void>();
    const key = 'st_lightboat_profile_v3';
    const c = f.create(), a = business(c);
    await a.setTypographyEnabled(true);
    f.ctx.saveSettingsDebounced = () => gate.promise;
    expect(a.setReadingPreset('novel').ok).toBe(true);
    await vi.waitFor(() => expect(f.ctx.extensionSettings![key]).toBeTruthy());
    expect(a.setReadingOptions({ indent: false }).ok).toBe(true);
    const previous = state(c);
    const external = f.ctx.extensionSettings![key] as { revision: number };
    external.revision++;
    expect(a.setReadingOptions({ maxWidthPx: 800 })).toMatchObject({
      ok: false, error: { code: 'ownership_conflict' },
    });
    expect(state(c).typography.reading).toEqual(previous.typography.reading);
    expect(state(c).profileStatus.reading).toEqual(previous.profileStatus.reading);
    gate.resolve();
    await gate.promise;
    await Promise.resolve();
    expect(state(c).profileStatus.persistence).toBe('conflict');
    expect(f.ctx.extensionSettings![key]).toBe(external);
    c.destroy();
  });
  it('延迟列表完成后再投影未改动的有效本地槽，保留用户同时编辑的全局设置', async () => {
    const { f, layers } = await seed();
    const list = f.db.list, gate = deferred<void>();
    f.db.list = async (key) => { await gate.promise; return list(key); };
    const c = f.create();
    const target = { ...layers, global: { ...layers.global, enabled: true } };
    const change = business(c).setTypographyLayers(target);
    gate.resolve();
    expect((await change).ok).toBe(true);
    await vi.waitFor(() => expect(state(c).typography.fonts).toHaveLength(1));
    expect(state(c).typography.layers).toEqual(target);
    expect(state(c).profileStatus.missingFont).toBe(false);
    c.destroy();
  });
  it.each(['deleted', 'corrupted'])('列表仍有摘要但字体已 %s，保留旧槽并允许逐项解除', async (fault) => {
    const { f, layers, id } = await seed();
    const both = { ...layers, global: { enabled: true, font: layers.dialogue.font } };
    const c = f.create();
    await vi.waitFor(() => expect(state(c).typography.fonts).toHaveLength(1));
    expect((await business(c).setTypographyLayers(both)).ok).toBe(true);
    await vi.waitFor(() => expect(state(c).profileStatus.persistence).toBe('requested'));
    c.destroy();
    if (fault === 'deleted') f.db.get = async () => undefined;
    else f.decodeFont.mockRejectedValue(Error('bad font'));
    const next = f.create(), a = business(next);
    await vi.waitFor(() => expect(state(next).profileStatus.missingFont).toBe(true));
    expect(state(next).typography.fonts[0]?.id).toBe(id);
    const half = { ...both, global: defaultLayers().global };
    expect((await a.setTypographyLayers(half)).ok).toBe(true);
    expect(state(next).profileStatus.reading.layers).toEqual(half);
    expect(state(next).typography.layers.dialogue.font.kind).toBe('system');
    expect(state(next).profileStatus.missingFont).toBe(true);
    expect((await a.setTypographyLayers(both)).ok).toBe(false);
    expect((await a.setTypographyLayers(defaultLayers())).ok).toBe(true);
    expect(state(next).profileStatus.missingFont).toBe(false);
    next.destroy();
  });
});
