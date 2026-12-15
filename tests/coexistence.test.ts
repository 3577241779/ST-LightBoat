import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { detectCoexistence, watchPeerSignals, type PeerId } from '../src/adapters/st/coexistence';
import type { HostContext } from '../src/adapters/stHost';
import { fixture, business, state as liveState } from './helpers';

const scripts = {
  baibai: { display_name: '柏宝箱', author: '柏柏', version: '1.2.1', js: 'dist/index.js?ver=1.2.1' },
  cocktail: { display_name: '鸡尾酒', author: 'Limerence', version: '0.1.17', js: 'index.js' },
  cocktailPlus: { display_name: '鸡尾酒+', author: 'Limerence', version: '0.1.24', js: 'dist/index.js' },
  hide: {
    display_name: '隐藏助手',
    author: 'uhhhh15',
    version: '4.5.2',
    js: 'index.js',
    generate_interceptor: 'HideHelper_interceptGeneration',
  },
  ny: { display_name: 'Ny字体管理器', author: 'Ny', version: '1.2.0', js: 'index.js' },
  traffic: {
    display_name: '请求透视镜 (Traffic Inspector)',
    author: 'NorocosA',
    version: '1.1.11',
    js: 'index.js',
  },
};
const keys = Object.keys(scripts) as PeerId[];
const registry = (enabled = true) => ({
  extensionNames: keys.map((k) => 'third-party/renamed-' + k),
  findExtension: (name: string) => ({ name, enabled }),
  getExtensionManifest: (name: string) => scripts[name.slice(20) as PeerId],
});
function style(id: string, css: string) {
  const tag = document.createElement('style');
  tag.id = id;
  tag.textContent = css;
  document.head.append(tag);
  return tag;
}
const next = () => new Promise<void>((resolve) => queueMicrotask(resolve));
const sample = () => ({
  baiBaiToolkit: { characterListAvatarLazyLoadEnabled: true, longChatDomRenderOptimizationEnabled: true },
  'st-regex-refresh-optimizer': { enabled: true },
  'st-chat-render-optimizer': {
    enabled: true,
    enablePagedRender: true,
    autoLoadMore: false,
    hideCodeBlocks: true,
  },
  'cocktail-plus': { autoWarm: true },
  hide: {
    enabled: true,
    useGlobalSettings: true,
    globalHideSettings: { userConfigured: true, hideLastN: 10 },
  },
  'Ny-font-manager': {},
  st_traffic_inspector: { enabled: true },
});
let settings: ReturnType<typeof sample>;
let ctx: HostContext;
let privateFn: ReturnType<typeof vi.fn>;
function activate() {
  const patched = Object.assign(privateFn, { __baiBaiToolkitCharacterListAvatarLazyLoadPatched: true });
  vi.stubGlobal('__baiBaiToolkitExtensionInstalled', {
    __baiBaiToolkitCharacterListAvatarLazyLoad: { enabled: true, patchedAppend: patched },
    __baiBaiToolkitWorldInfoLazySelect2Patched: true,
  });
  vi.stubGlobal('jQuery', {
    fn: {
      append: patched,
      select2: Object.assign(vi.fn(), { __baiBaiToolkitWorldInfoLazySelect2Patched: true }),
    },
  });
  vi.stubGlobal('__cocktailPanelLoaded', true);
  vi.stubGlobal('__stChatRenderOptimizerLoaded', true);
  vi.stubGlobal('__stRegexRefreshOptimizerLoaded', true);
  vi.stubGlobal('__cocktailPlusLoaded', true);
  vi.stubGlobal('__cocktailPlusFetchObserverInstalled', true);
  vi.stubGlobal('__cocktailPlusEarlyBridge', { patchedFetch: true });
  vi.stubGlobal('HideHelper_interceptGeneration', privateFn);
  style('nytw-reading-style', '#chat .mes_text p{margin-top:5px}');
}
beforeEach(() => {
  settings = sample();
  ctx = { extensionSettings: settings };
  privateFn = vi.fn(() => {
    throw Error('private method');
  });
  document.body.innerHTML =
    '<div id="sheld"><div id="chat"><div class="mes"><div class="mes_text"><p>privateText</p></div></div></div></div>';
});
afterEach(() => {
  expect(privateFn).not.toHaveBeenCalled();
  document.head.querySelectorAll('[id^=nytw-]').forEach((node) => node.remove());
  document.body.replaceChildren();
  document.body.removeAttribute('class');
  vi.unstubAllGlobals();
});
describe('A2 capability-scoped peer evidence', () => {
  it('原地延迟接管和撤回只暂停减绘，不改愿望和其他功能，销毁后不回调', async () => {
    activate();
    const f = fixture(),
      api = registry();
    f.ctx.extensionSettings = settings;
    const find = vi.fn(api.findExtension);
    const c = f.create({ document, host: { ...f.host, extensions: { ...api, findExtension: find } } });
    try {
      await business(c).setFluidityEnabled(true);
      const calls = f.save.mock.calls.length;
      const root = document.querySelector('#chat')!,
        row = document.querySelector('.mes')!;
      root.classList.add('bai-bai-toolkit-long-chat-render-optimized');
      await next();
      expect(liveState(c).coexistence.blocked.fluidity).toBeUndefined();
      row.classList.add('bai-bai-toolkit-long-chat-contained');
      await next();
      expect(liveState(c).trials.fluidity).toMatchObject({
        requested: true,
        effective: false,
        reason: 'peer_active',
      });
      row.classList.remove('bai-bai-toolkit-long-chat-contained');
      await next();
      expect(liveState(c).coexistence.blocked.fluidity).toBeUndefined();
      expect(liveState(c).coexistence.blocked.autoHistory).toBe('cocktail');
      expect(f.save).toHaveBeenCalledTimes(calls);
      c.destroy();
      find.mockClear();
      row.classList.add('bai-bai-toolkit-long-chat-contained');
      await next();
      expect(find).not.toHaveBeenCalled();
    } finally {
      c.destroy();
    }
  });
  it('recognizes six renamed identities, exact capabilities only; disabled manifests do not claim any', () => {
    activate();
    const state = detectCoexistence(document, ctx, registry(), true);
    expect(state.blocked).toEqual({
      avatar: 'baibai',
      regexRefresh: 'cocktail',
      autoHistory: 'cocktail',
      foldCode: 'cocktail',
      characterPrefetch: 'cocktailPlus',
      autoHide: 'hide',
      sendWindow: 'hide',
      reading: 'ny',
      traffic: 'traffic',
    });
    expect(keys.map((k) => state.peers[k].status)).toEqual(Array(6).fill('active'));
    expect(JSON.stringify(state)).not.toMatch(/privateText|hideLastN|renamed-|script|avatarUrl/);
    const disabled = detectCoexistence(document, ctx, registry(false), true);
    expect(disabled.blocked).toEqual({});
    expect(keys.map((k) => disabled.peers[k].status)).toEqual(Array(6).fill('disabled'));
  });
  it.each(keys)(
    '%s — no identity, wrong author, future version, copied manifest and disabled remnants',
    (key) => {
      activate();
      const r = registry();
      const test = (overrides: object) =>
        detectCoexistence(document, ctx, { ...r, ...overrides }, true).peers[key];
      expect(test({ extensionNames: [] })).toEqual({ status: 'unknown', active: [] });
      for (const invalid of [{ author: 'fake' }, { version: '10.0.0' }, { js: 'other' }]) {
        expect(test({ getExtensionManifest: () => ({ ...scripts[key], ...invalid }) }).status).toBe(
          'unknown',
        );
      }
      expect(test({ extensionNames: [...r.extensionNames, ...r.extensionNames] }).status).toBe('unknown');
      expect(test({ findExtension: () => ({ name: 'third-party/fake', enabled: true }) }).status).toBe(
        'unknown',
      );
      expect(test({ findExtension: registry(false).findExtension }).active).toEqual([]);
    },
  );
  it('requires current jQuery methods; absent bindings and an outer wrapper do not prove ownership', () => {
    activate();
    Object.assign(settings.baiBaiToolkit, { worldInfoDrawerOptimizationEnabled: true });
    const read = () => detectCoexistence(document, ctx, registry()).peers.baibai.active;
    expect(read()).toEqual(['avatar', 'worldSelect']);
    vi.stubGlobal('jQuery', { fn: { append: vi.fn(), select2: vi.fn() } });
    expect(read()).toEqual([]);
    vi.stubGlobal('jQuery', undefined);
    expect(read()).toEqual([]);
  });
  it('no wrapper access, no private methods or inherited/accessor settings and no subframe inspection', () => {
    activate();
    const previous = Object.getOwnPropertyDescriptor(window, 'fetch');
    const fail = vi.fn(() => {
      throw Error('unexpected getter');
    });
    Object.defineProperty(window, 'fetch', { configurable: true, get: fail });
    try {
      Object.defineProperty(settings, 'hide', { get: fail });
      const current = detectCoexistence(document, ctx, registry());
      expect(current.peers.hide.status).toBe('unknown');
      expect(current.peers.traffic.status).toBe('enabled');
      expect(current.blocked.traffic).toBeUndefined();
      expect(
        detectCoexistence(document.implementation.createHTMLDocument(''), ctx, registry(), true).blocked,
      ).toEqual({});
      expect(
        detectCoexistence(document, { extensionSettings: Object.create(settings) }, registry(), true).blocked,
      ).toEqual({});
      expect(fail).not.toHaveBeenCalled();
    } finally {
      if (previous) Object.defineProperty(window, 'fetch', previous);
      else Reflect.deleteProperty(window, 'fetch');
    }
  });
  it('revalidates global/character/group hide and current config, master switch dominates', () => {
    activate();
    const config = {
      enabled: true,
      autoHideEnabled: true,
      useGlobalSettings: false,
      settings_by_entity: {
        'character-npc.png': { userConfigured: true, hideLastN: 4 },
        'group-32': { userConfigured: true, hideLastN: 0 },
      },
    };
    const local = {
      extensionSettings: { hide: config },
      characters: [{ avatar: 'npc.png' }],
      characterId: 0,
      groupId: null as string | null,
    };
    const read = () => detectCoexistence(document, local, registry()).peers.hide.active;
    expect(read()).toContain('sendWindow');
    config.enabled = false;
    expect(read()).toEqual([]);
    config.enabled = true;
    config.autoHideEnabled = false;
    expect(read()).toEqual([]);
    config.autoHideEnabled = true;
    local.groupId = '32';
    expect(read()).toEqual([]);
    config.settings_by_entity['group-32'].hideLastN = 1;
    expect(read()).toContain('autoHide');
  });
  it('unverified flags with no manifest stay unknown, late flags cause scoped re-evaluation', () => {
    expect(detectCoexistence(document, ctx, registry()).blocked).toEqual({});
    activate();
    expect(detectCoexistence(document, ctx, undefined, true).blocked).toEqual({});
    settings['st-chat-render-optimizer'].hideCodeBlocks = false;
    settings['st-chat-render-optimizer'].enablePagedRender = false;
    const current = detectCoexistence(document, ctx, registry());
    expect(current.blocked.autoHistory).toBeUndefined();
    expect(current.blocked.foldCode).toBeUndefined();
    expect(current.blocked.regexRefresh).toBe('cocktail');
    expect(current.blocked.compression).toBeUndefined();
    expect(current.blocked.fluidity).toBeUndefined();
    document.querySelector('#chat')!.classList.add('bai-bai-toolkit-long-chat-render-optimized');
    document.querySelector('.mes')!.classList.add('bai-bai-toolkit-long-chat-contained');
    expect(detectCoexistence(document, ctx, registry()).blocked.fluidity).toBe('baibai');
  });
  it('limits NY to active declarations and watches late style changes until teardown', async () => {
    const hit = vi.fn();
    const stop = watchPeerSignals(document, hit);
    const ny = () => detectCoexistence(document, ctx, registry()).peers.ny.active;
    const tag = style('nytw-font-style', '@font-face {font-family:body}');
    await next();
    expect(ny()).toEqual([]);
    expect(hit).toHaveBeenCalledTimes(1);
    tag.textContent = '#chat .mes_text{font-family:test} #chat .mes_text q{font-size:20px}';
    await next();
    expect(hit).toHaveBeenCalledTimes(2);
    expect(ny()).toEqual(['typography']);
    document.querySelector('.mes_text')!.append(document.createElement('q'));
    expect(ny()).toEqual(['typography', 'dialogue']);
    stop();
    tag.remove();
    await next();
    expect(hit).toHaveBeenCalledTimes(2);
    expect(ny()).toEqual([]);
  });
});
