import { describe, expect, it, vi } from 'vitest';
import { fixture, state, business, deferred } from './helpers';
import { mountColdSafeRecoveryCard } from '../src/ui/safeEntry';
import { recovery } from '../src/kernel/safeMode';

const tree =
  '<div id="extensions-settings-button"><div id="rm_extensions_block"><div id="extensions_settings"></div><div id="extensions_settings2"></div></div></div>';
const chat = '<div id="sheld"><div id="chat"></div></div>';
const fake = '<div id="bg_tabs">' + tree + chat + '</div>';

describe('M1a 根定位、回退与 v2 旁键', () => {
  it('冷壳跳过伪造的首列、旧清理不误删真列，真实抽屉可以没有宽度', () => {
    const doc = fixture().doc;
    doc.body.innerHTML = fake + tree;
    const unmount = mountColdSafeRecoveryCard(recovery, doc);
    const active = doc.body.lastElementChild!.querySelector('#extensions_settings2')!;
    expect(active.childElementCount).toBe(1);
    expect(doc.querySelector('#bg_tabs #extensions_settings2')?.childElementCount).toBe(0);
    unmount();
    expect(active.childElementCount).toBe(0);
  });
  it('未知旁键只读，已存在的 v1 持久安全优先且不改未知配置', () => {
    const f = fixture();
    const unknown = { schemaVersion: 9, data: 'private' };
    f.ctx.extensionSettings = { st_lightboat_next_v1: unknown };
    const c = f.create();
    expect(c.mode).toBe('config_safe');
    expect(f.openFonts).not.toHaveBeenCalled();
    c.destroy();
    f.ctx.extensionSettings['st_lightboat'] = { schemaVersion: 1, persistedSafeMode: true };
    const safe = f.create();
    expect(safe.mode).toBe('persisted_safe');
    expect(f.ctx.extensionSettings['st_lightboat_next_v1']).toBe(unknown);
    safe.destroy();
  });
  it('验证 root 身份，初始唯一、迟到第二树、模板和替换节点', async () => {
    const { chatRoot, uniqueChat, settingsRoot } = await import('../src/adapters/st/roots');
    const doc = fixture().doc;
    doc.body.innerHTML = chat + tree;
    const ref = doc.getElementById('chat')!;
    const jq = { 0: ref, length: 1 };
    expect(uniqueChat(doc, jq)).toBe(ref);
    const active = settingsRoot(doc);
    doc.body.insertAdjacentHTML('afterbegin', fake);
    expect(chatRoot(doc)).toBe(ref);
    expect(uniqueChat(doc, jq)).toBeNull();
    expect(settingsRoot(doc)).toBe(active);
    doc.querySelector('#bg_tabs')!.remove();
    doc.querySelector('#extensions_settings2')!.remove();
    expect(settingsRoot(doc)?.id).toBe('extensions_settings');
    ref.replaceWith(ref.cloneNode());
    expect(uniqueChat(doc, jq)).toBeNull();
    doc.body.innerHTML = '<div class="template_element">' + tree + '</div>' + tree + tree;
    expect(settingsRoot(doc)).toBeNull();
    doc.body.innerHTML = '<div id="extensions_settings2"></div>';
    expect(settingsRoot(doc)).toBeNull();
  });
  it('主题与独立开关不迁移 schema 1。拒绝后只撤本次写、页面保持请求态', async () => {
    const f = fixture(),
      old = { schemaVersion: 1, fluidityEnabled: true };
    f.ctx.extensionSettings = { st_lightboat: old };
    const c = f.create(),
      a = business(c);
    expect((await a.setThemeMode('warm')).ok).toBe(true);
    expect(f.ctx.extensionSettings['st_lightboat']).toBe(old);
    const saved = f.ctx.extensionSettings['st_lightboat_next_v1'];
    expect(saved).toMatchObject({ themeMode: 'warm', schemaVersion: 2 });
    f.save.mockImplementation(() => {
      throw Error('not allowed');
    });
    expect((await a.setPerfFeature('reduceBlur', true)).ok).toBe(false);
    expect(f.ctx.extensionSettings['st_lightboat_next_v1']).toBe(saved);
    expect(state(c).fluidity.perf.preferences.reduceBlur).toBe(true);
    expect(state(c).fluidity.perf.persistenceStatus).toBe('save_rejected_page_only');
    expect((await a.setCardKeep(6)).ok).toBe(false);
    expect((await a.setPerfPreset('aggressive')).ok).toBe(false);
    expect(state(c).fluidity.perf.preferences.releaseMedia).toBe(false);
    c.destroy();
    expect((await a.setThemeMode('dark')).ok).toBe(false);
    const d = f.create();
    expect(state(d).fluidity.perf.preferences.themeMode).toBe('warm');
    expect(state(d).fluidity.userEnabled).toBe(true);
    d.destroy();
  });
  it('慢保存被拒不能撤掉另一个写者的新对象，换账户后失权', async () => {
    const f = fixture(),
      wait = deferred<boolean>();
    f.ctx.saveSettingsDebounced = () => wait.promise;
    const c = f.create(),
      a = business(c);
    const call = a.setThemeMode('dark');
    const other = { schemaVersion: 2, themeMode: 'auto' };
    f.ctx.extensionSettings!['st_lightboat_next_v1'] = other;
    wait.resolve(false);
    expect((await call).ok).toBe(false);
    expect(f.ctx.extensionSettings!['st_lightboat_next_v1']).toBe(other);
    f.account.currentUser = { handle: 'bob' };
    expect((await a.setThemeMode('warm')).ok).toBe(false);
    expect(f.ctx.extensionSettings!['st_lightboat_next_v1']).toBe(other);
    c.destroy();
  });
  it('预检未核账户禁入，多账户 default-user 拒绝，坏字段不写回，旧退出回调失效', async () => {
    const { preflight } = await import('../src/adapters/st/preflight');
    const f = fixture();
    const read = () => f.ctx;
    const users = { accountsEnabled: true, currentUser: { handle: 'default-user' } };
    let current = true;
    const probe = () => preflight(() => current, { read, users: async () => users });
    expect((await probe()).kind).toBe('config_safe');
    users.currentUser.handle = 'alice';
    expect((await probe()).kind).toBe('normal');
    f.ctx.extensionSettings!['st_lightboat_next_v1'] = { schemaVersion: 2, keep: 99 };
    expect((await probe()).kind).toBe('config_safe');
    f.ctx.extensionSettings!['st_lightboat'] = { schemaVersion: 1, persistedSafeMode: true };
    const result = await probe();
    if (result.kind !== 'persisted_safe') throw Error('优先级错误');
    current = false;
    expect((await result.exitAndReloadRequired()).ok).toBe(false);
    expect(f.save).not.toHaveBeenCalled();
  });
});

describe('M1a 控制器真实装配', () => {
  it('初挂后背景容器才出现，复制树撤下单例、移除后重新核验', async () => {
    const f = fixture();
    f.doc.body.innerHTML = chat;
    const jq = { 0: f.doc.querySelector('#chat'), length: 1 };
    f.host.chatElement = () => jq;
    f.host.more = vi.fn(async () => {});
    const c = f.create();
    try {
      const a = business(c);
      await a.setPerfFeature('autoHistory', true);
      const history = () => state(c).fluidity.perf.modules.history;
      expect(history().phase).toBe('active');
      f.doc.body.insertAdjacentHTML('beforeend', fake);
      await vi.waitFor(() => expect(history()).toMatchObject({ reason: 'ambiguous_root', phase: 'off' }));
      expect((await a.loadMoreHistory(5)).ok).toBe(false);
      expect(f.host.more).not.toHaveBeenCalled();
      f.doc.querySelector('#bg_tabs')!.remove();
      await vi.waitFor(() => expect(history().phase).toBe('active'));
      f.activity.loaded = false;
      f.emit('session');
      await vi.waitFor(() => expect(history()).toMatchObject({ reason: 'loading_chat', phase: 'off' }));
      f.activity.loaded = true;
      f.emit('loaded');
      await vi.waitFor(() => expect(history().phase).toBe('active'));
    } finally {
      c.destroy();
    }
  });
  it('按真实 input 核验托管，换主题不重挂，销毁只归还同一账户的写值', async () => {
    const f = fixture();
    f.doc.body.innerHTML =
      chat +
      '<input id="chat_truncation" type="range" min="0" max="1000" step="5" value="30"><input type="number" min="0" max="1000" step="5" id="chat_truncation_counter" value="30">';
    const [slider, counter] = Array.from(f.doc.querySelectorAll('input'));
    f.ctx.powerUserSettings = { chat_truncation: 30 };
    const write = vi.fn(() => {
      counter!.value = slider!.value;
      f.ctx.powerUserSettings = { chat_truncation: slider!.valueAsNumber };
    });
    slider!.addEventListener('input', write);
    const c = f.create(),
      a = business(c);
    try {
      expect((await a.applyHostTruncation(42)).ok).toBe(false);
      expect(write).not.toHaveBeenCalled();
      expect((await a.applyHostTruncation(45)).ok).toBe(true);
      await a.setThemeMode('dark');
      expect(state(c).fluidity.perf.truncation).toMatchObject({ phase: 'owned', previous: 30, applied: 45 });
      expect(state(c).fluidity.hostTruncation).toMatchObject({ count: 45 });
      expect(write).toHaveBeenCalledTimes(1);
    } finally {
      c.destroy();
    }
    expect(write).toHaveBeenCalledTimes(2);
    expect(slider!.value).toBe('30');
    expect((await a.applyHostTruncation(50)).ok).toBe(false);
  });
  it('并发两次保存均拒绝，迟到的回滚不复活先前被拒绝的对象', async () => {
    for (const firstEarly of [true, false]) {
      const f = fixture(),
        one = deferred<boolean>(),
        two = deferred<boolean>();
      f.ctx.saveSettingsDebounced = vi.fn().mockReturnValueOnce(one.promise).mockReturnValueOnce(two.promise);
      const c = f.create(),
        a = business(c);
      const seen = [a.setThemeMode('dark'), a.setThemeMode('warm')];
      (firstEarly ? one : two).resolve(false);
      await seen[firstEarly ? 0 : 1];
      (firstEarly ? two : one).resolve(false);
      await Promise.all(seen);
      expect(f.ctx.extensionSettings).not.toHaveProperty('st_lightboat_next_v1');
      expect(state(c).fluidity.perf.preferences.themeMode).toBe('warm');
      c.destroy();
    }
  });
  it('损坏的字号、越权的媒体释放与无折叠的协作均拦在预检', async () => {
    const { preflight } = await import('../src/adapters/st/preflight');
    const f = fixture();
    const probe = () => preflight(() => true, { read: () => f.ctx, users: async () => f.account });
    f.ctx.extensionSettings = { st_lightboat: { schemaVersion: 1, fontSizePx: 99 } };
    expect((await probe()).kind).toBe('config_safe');
    for (const next of [
      { releaseMedia: true, coverCards: true },
      { perfPreset: 'aggressive', cooperate: true },
      { coverCards: true },
    ]) {
      f.ctx.extensionSettings = { st_lightboat_next_v1: { schemaVersion: 2, ...next } };
      expect((await probe()).kind).toBe('config_safe');
    }
    f.ctx.extensionSettings = {};
    const c = f.create(),
      a = business(c);
    expect((await a.setPerfFeature('coverCards', true)).ok).toBe(false);
    expect((await a.setPerfFeature('releaseMedia', true)).ok).toBe(false);
    c.destroy();
  });
});

it('无增强模块时替换真根仍要重绑分类观察，原生静默隐藏不得留旧摘要', async () => {
  const f = fixture();
  const markup = '<div class="mes" mesid="2" is_system="false"><div class="mes_text">plain</div></div>';
  f.doc.body.innerHTML = chat;
  const old = f.doc.querySelector('#chat')!;
  old.innerHTML = markup;
  const c = f.create();
  try {
    const visible = () =>
      state(c).context.navigator.items.some((x) => x.originalIndex === 2 && x.kind === 'eligible_visible');
    await vi.waitFor(() => expect(visible()).toBe(true));
    const next = old.cloneNode(true) as HTMLElement;
    old.replaceWith(next);
    await Promise.resolve();
    f.tick();
    f.chat[2]!.is_system = true;
    next.firstElementChild!.setAttribute('is_system', 'true');
    await vi.waitFor(() => expect(visible()).toBe(false));
  } finally {
    c.destroy();
  }
});

it('无首屏控件、无原生补楼导出时保留可读的退让原因，绝不谎报已托管', async () => {
  const f = fixture();
  f.doc.body.innerHTML = chat;
  const root = f.doc.querySelector('#chat');
  f.host.chatElement = () => ({ 0: root, length: 1 });
  const c = f.create(),
    a = business(c);
  try {
    expect((await a.applyHostTruncation(45)).ok).toBe(false);
    expect(state(c).fluidity.perf.truncation).toMatchObject({ phase: 'blocked', reason: 'unsupported' });
    expect((await a.loadMoreHistory(12)).ok).toBe(false);
    expect(state(c).fluidity.perf.history).toMatchObject({ phase: 'blocked', reason: 'unsupported' });
    expect(f.save).not.toHaveBeenCalled();
    expect(f.ctx.powerUserSettings?.chat_truncation).toBe(0);
  } finally {
    c.destroy();
  }
});
it('运行时基础键升级或切入安全直通时禁止新模块申请和旁键落位', async () => {
  for (const future of [{ schemaVersion: 7 }, { schemaVersion: 1, persistedSafeMode: true }]) {
    const f = fixture(),
      c = f.create(),
      a = business(c);
    try {
      f.ctx.extensionSettings!['st_lightboat'] = future;
      expect((await a.setPerfPreset('aggressive')).ok).toBe(false);
      expect(f.ctx.extensionSettings).not.toHaveProperty('st_lightboat_next_v1');
      expect(f.save).not.toHaveBeenCalled();
      expect(state(c).fluidity.perf.preferences.perfPreset).toBe('conservative');
    } finally {
      c.destroy();
    }
  }
});
it('性能档切换只能申请本档权限，独立关闭时不再保有静态释放授权', async () => {
  const f = fixture(),
    c = f.create(),
    a = business(c);
  const perf = () => state(c).fluidity.perf;
  try {
    await a.setCardKeep(5);
    await a.setPerfPreset('balanced');
    expect(perf().preferences).toMatchObject({
      streamGuard: true,
      coverCards: true,
      keep: 5,
      cooperate: false,
      releaseMedia: false,
    });
    expect(perf().modules.cards).toMatchObject({ requested: true, phase: 'off', reason: 'ambiguous_root' });
    expect((await a.setPerfFeature('releaseMedia', true)).ok).toBe(false);
    await a.setPerfPreset('aggressive');
    expect(perf().preferences).toMatchObject({ cooperate: true, releaseMedia: false, autoHistory: true });
    expect((await a.setPerfFeature('releaseMedia', true)).ok).toBe(true);
    expect(perf().preferences.releaseMedia).toBe(true);
    await a.setPerfFeature('coverCards', false);
    expect(perf().preferences).toMatchObject({ coverCards: false, cooperate: false, releaseMedia: false });
    await a.setPerfPreset('conservative');
    expect(Object.values(perf().modules).every((m) => !m.requested)).toBe(true);
    expect(f.execute).not.toHaveBeenCalled();
    expect(f.saveChat).not.toHaveBeenCalled();
  } finally {
    c.destroy();
  }
});

describe('Round 4 · 重置不吞首屏释放回执', () => {
  it.each(['ok','refused','model','input','rejected','both','base','changed-again'])('reset %s', async kind => {
    const f = fixture();
    f.doc.body.innerHTML = chat +
      '<input id="chat_truncation" type="range" min="0" max="1000" step="5" value="30">' +
      '<input type="number" min="0" max="1000" step="5" id="chat_truncation_counter" value="30">';
    const slider = f.doc.querySelector<HTMLInputElement>('#chat_truncation')!;
    const counter = f.doc.querySelector<HTMLInputElement>('#chat_truncation_counter')!;
    const model = f.ctx.powerUserSettings = { chat_truncation: 30 };
    const events: number[] = [];
    slider.addEventListener('input', () => {
      events.push(slider.valueAsNumber);
      if (kind === 'refused' && slider.valueAsNumber === 30) return;
      counter.value = slider.value;
      model.chat_truncation = slider.valueAsNumber;
    });
    const c = f.create(), a = business(c);
    try {
      expect((await a.applyHostTruncation(45)).ok).toBe(true);
      await a.setThemeMode('dark');
      if (kind === 'base') await a.setFluidityEnabled(!state(c).fluidity.userEnabled);
      if (kind === 'input' || kind === 'changed-again') {
        slider.value = '65';
        slider.dispatchEvent(new Event('input', { bubbles:true }));
        if (kind === 'changed-again') {
          slider.value = '45';
          slider.dispatchEvent(new Event('input', { bubbles:true }));
        }
      }
      if (kind === 'model' || kind === 'both') model.chat_truncation = 75;
      const drift = ['model','input','both','changed-again'].includes(kind);
      const rejected = ['rejected','both','base'].includes(kind);
      if (rejected) f.ctx.saveSettingsDebounced = () => false;
      const r = await a.resetOwnPreferences();
      const perf = state(c).fluidity.perf;
      expect(perf.preferences.themeMode).toBe('auto');
      if (rejected) expect(perf.persistenceStatus).toBe('save_rejected_page_only');
      expect(r.ok).toBe(kind === 'ok');
      if (!r.ok) expect(r.error.code).toBe(drift ? 'ownership_conflict' :
        kind === 'refused' ? 'restore_failed' : 'access_denied');
      expect(perf.truncation).toMatchObject({ phase:'released', reason: drift ? 'external' :
        kind === 'refused' ? 'host_error' : null });
      expect(model.chat_truncation).toBe(kind === 'input' ? 65 : kind === 'changed-again' ||
        kind === 'refused' ? 45 : drift ? 75 : 30);
      expect(events.filter(x => x === 30)).toHaveLength(drift ? 0 : 1);
    } finally { c.destroy(); }
  });
});
