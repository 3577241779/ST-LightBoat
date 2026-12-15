import { afterEach, it, describe, vi, expect } from 'vitest';
import { business, fixture, state, upload, deferred } from './helpers';
import type { FaceHandle } from '../src/engines/typography/bodyTypography';
import type { LightBoatController, TypographyLayers, FontBinding } from '../src/types/contract';

const clients: LightBoatController[] = [];
const original = '左“你好” ‘x’ 「世界」 『書』 «Hi» 【旁白】 右 <b>';
const selector = '[data-lb-typo-layer]';
const sheet = () => document.head.querySelector('style[data-lb-typography]');
const serif = { kind: 'system', stack: 'serif' } as const;
function profile(font: FontBinding = serif): TypographyLayers {
  return {
    global: { enabled: true, font: serif },
    body: { enabled: true, font: null },
    unicode: { enabled: false, cjk: font, latin: serif, digits: serif },
    dialogue: { enabled: true, font, bold: true },
    custom: { enabled: true, font: serif, open: '【', close: '】' },
  };
}
async function setup() {
  const f = fixture();
  document.body.innerHTML =
    '<div id="sheld"><div id="chat"><div class="mes" mesid="1"><div class="mesAvatarWrapper"><div class="avatar"><img></div></div><div class="mes_block"><div class="ch_name"><span class="name_text">甲</span><small class="timestamp">time</small></div><div class="mes_text"><p></p></div></div></div></div></div>';
  const p = document.querySelector('p')!,
    row = document.querySelector<HTMLElement>('.mes')!,
    node = document.createTextNode(original);
  p.append(node);
  const c = f.create({ document });
  clients.push(c);
  const a = business(c);
  await a.setTypographyEnabled(true);
  const read = () => state(c).typography;
  const apply = async (l = profile()) => {
    expect((await a.setTypographyLayers(l)).ok).toBe(true);
    f.tick();
  };
  return { f, c, a, read, apply, p, row, node };
}
afterEach(() => {
  for (const c of clients.splice(0)) c.destroy();
  document.getSelection()?.removeAllRanges();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
describe('v4 纯文本终态安全分层', () => {
  it.each(['off', 'session', 'destroy', 'safe'] as const)(
    '五对引号与自定义界定符，重复帧无振荡且 %s 同步归还原节点',
    async (how) => {
      const { f, c, a, p, row, node, apply, read } = await setup();
      expect(read().layers.body.enabled).toBe(true);
      expect(read().layers.global.enabled).toBe(false);
      await apply();
      const first = p.querySelector(selector);
      expect(p.querySelectorAll('[data-lb-typo-layer=dialogue]')).toHaveLength(5);
      expect(p.querySelectorAll('[data-lb-typo-layer=custom]')).toHaveLength(1);
      expect(p.querySelector('b')).toBeNull();
      expect(p.textContent).toBe(original);
      expect(sheet()).toBeTruthy();
      for (let i = 0; i < 4; i++) {
        await Promise.resolve();
        f.tick();
        expect(p.querySelector(selector)).toBe(first);
      }
      if (how === 'off') await a.setTypographyEnabled(false);
      else if (how === 'session') f.emit('session');
      else if (how === 'safe') await a.setPersistedSafeMode(true);
      else c.destroy();
      expect(p.firstChild).toBe(node);
      expect(p.childNodes).toHaveLength(1);
      expect(p.textContent).toBe(original);
      expect(row.hasAttribute('data-lb-typo-scope')).toBe(false);
      expect(sheet()).toBeNull();
    },
  );
  it('正在流式及选区覆盖时不切，结束后重排，下一流开始立即撤回', async () => {
    const { f, p, node, apply } = await setup();
    f.emit('start');
    await apply();
    expect(p.firstChild).toBe(node);
    document.getSelection()!.setBaseAndExtent(node, 0, node, 2);
    f.emit('end');
    f.tick();
    expect(p.firstChild).toBe(node);
    document.getSelection()!.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
    f.tick();
    expect(p.querySelector(selector)).not.toBeNull();
    f.emit('start');
    expect(p.firstChild).toBe(node);
  });
  it('选中已切分字符时撤销不吞选区', async () => {
    const { p, apply } = await setup();
    await apply();
    const n = p.querySelector(selector)!.firstChild!;
    document.getSelection()!.setBaseAndExtent(n, 1, n, 3);
    document.dispatchEvent(new Event('selectionchange'));
    expect(p.querySelector(selector)).toBeNull();
    expect(document.getSelection()!.toString()).toBe('你好');
  });
  it.each([
    'button',
    'input',
    'select',
    'textarea',
    'svg',
    'pre',
    'table',
    'iframe',
    'code',
    'i class="fa-solid"',
    'span data-lb-typo-layer="dialogue"',
  ])('后插 %s 立即整楼撤回且不吞插件内容', async (tag) => {
    const { p, apply, row, f } = await setup();
    await apply();
    expect(p.querySelectorAll(selector)).toHaveLength(6);
    const extra = document.createElement('div');
    extra.innerHTML = '<' + tag + '>';
    const element = extra.firstElementChild!;
    p.append(element);
    await Promise.resolve();
    f.tick();
    expect(p.firstElementChild).toBe(element);
    expect(p.childElementCount).toBe(1);
    expect(p.textContent).toBe(original);
    expect(row.hasAttribute('data-lb-typo-scope')).toBe(false);
  });
  it('宿主改文或替换正文后不复活旧文本', async () => {
    const { f, p, apply, a } = await setup();
    await apply();
    p.querySelector(selector)!.textContent = '改文';
    await Promise.resolve();
    f.tick();
    expect(p.textContent).toBe(original.replace('“你好”', '改文'));
    p.textContent = '换文';
    await a.setTypographyEnabled(false);
    expect(p.textContent).toBe('换文');
  });
  it('TH-render 或假根整楼不接管', async () => {
    const { row, apply, p } = await setup();
    row.classList.add('TH-render');
    const bg = document.createElement('div');
    bg.id = 'bg_tabs';
    bg.append(document.querySelector('#sheld')!.cloneNode(true));
    document.body.prepend(bg);
    await apply();
    expect(bg.querySelector(selector)).toBeNull();
    expect(p.querySelector(selector)).toBeNull();
    expect(p.style.fontFamily).toBe('');
  });
  it.each(['', '\n', '<script', '12345678901234567', '\\1'])(
    '拒绝危险界定符 %s 并保留最后好配置',
    async (open) => {
      const { a, apply, p, read } = await setup();
      await apply();
      const first = p.firstChild;
      const l = profile();
      expect(await a.setTypographyLayers({ ...l, custom: { ...l.custom, open } })).toMatchObject({
        ok: false,
        error: { code: 'invalid_input' },
      });
      expect(read().layers.custom.open).toBe('【');
      expect(p.firstChild).toBe(first);
    },
  );
  it('同符号字面量，超长段落有限退让', async () => {
    const { apply, p, a, f } = await setup();
    p.textContent = '*心理*未闭合*';
    const l = profile();
    await apply({ ...l, custom: { ...l.custom, open: '*', close: '*' } });
    expect(p.querySelector(selector)?.textContent).toBe('*心理*');
    p.textContent = '“字”'.repeat(20000);
    await Promise.resolve();
    f.tick();
    expect(p.querySelector(selector)).toBeNull();
    await a.setTypographyEnabled(false);
    expect(p.textContent?.length).toBe(60000);
  });
  it('L4 仅 unicode-range，不拆段。L2 关闭不强加原字号', async () => {
    const { a, p, node, apply } = await setup();
    await a.setFontSizePx(23);
    const l = profile();
    await apply({
      ...l,
      body: { enabled: false, font: null },
      dialogue: { ...l.dialogue, enabled: false },
      custom: { ...l.custom, enabled: false },
      unicode: { ...l.unicode, enabled: true },
    });
    expect(sheet()?.textContent?.match(/unicode-range/g)).toHaveLength(3);
    expect(p.style.fontFamily).toContain('latin');
    expect(p.style.fontSize).toBe('');
    expect(p.firstChild).toBe(node);
  });
  it('阅读四预设与细项限幅，全撤回不删头像和时间', async () => {
    const { a, f, row, read } = await setup();
    for (const preset of ['novel', 'soft_eye', 'compact_mobile'] as const) {
      expect(a.setReadingPreset(preset).ok).toBe(true);
      f.tick();
      expect(read().reading.preset).toBe(preset);
      expect(sheet()).toBeTruthy();
    }
    expect(
      a.setReadingOptions({
        gapEm: 2,
        maxWidthPx: 560,
        indent: true,
        hideTimestamp: true,
        compactAvatar: true,
        softBorder: true,
      }).ok,
    ).toBe(true);
    f.tick();
    for (const part of ['2em', '560px', '.timestamp', '.avatar', 'border'])
      expect(sheet()?.textContent).toContain(part);
    for (const gapEm of [0.39, NaN, 2.01]) expect(a.setReadingOptions({ gapEm }).ok).toBe(false);
    expect(a.setReadingOptions({ maxWidthPx: 961 }).ok).toBe(false);
    expect(a.setReadingOptions({ maxWidthPx: 559 }).ok).toBe(false);
    expect(a.setReadingPreset('default').ok).toBe(true);
    f.tick();
    expect(sheet()).toBeNull();
    expect(row.querySelector('img')).not.toBeNull();
    expect(row.querySelector('.timestamp')?.textContent).toBe('time');
  });
  it.each(['verified_glyphs', 'registered_unverified', 'fallback_suspected'] as const)(
    '证据 %s，单宽差不确证',
    async (expected) => {
      const { c, a, read, f } = await setup();
      const id = await upload(c, 'ABC');
      const ctx = {
        font: '',
        measureText: (t: string) => ({
          width:
            ctx.font.includes('st-lightboat') && (expected === 'verified_glyphs' || t === 'iii') ? 30 : 24,
        }),
      };
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
        ctx as unknown as CanvasRenderingContext2D,
      );
      const check = vi.fn(() => expected !== 'fallback_suspected');
      Object.defineProperty(document, 'fonts', { value: { check }, configurable: true });
      try {
        await a.selectBodyFont(id);
        expect(read().glyphEvidence).toBe(expected);
        expect(check).toHaveBeenCalled();
        const l = profile({ kind: 'local', id });
        await a.setTypographyLayers({ ...l, unicode: { ...l.unicode, enabled: true } });
        expect(read().layerEvidence.dialogue).toBe(expected);
        expect(f.faces.size).toBe(3);
        expect(f.decodeFont.mock.calls.some((args) => String(Reflect.get(args, 2)).includes('U+'))).toBe(
          true,
        );
        await a.deleteLocalFont(id);
        expect(f.faces.size).toBe(0);
        expect(read().glyphEvidence).toBeNull();
        expect(read().layers.dialogue.enabled).toBe(false);
      } finally {
        Reflect.deleteProperty(document, 'fonts');
      }
    },
  );
  it('本地层解码在途被禁用或替换不会复活', async () => {
    const { c, a, f, read } = await setup();
    const id = await upload(c, 'local');
    const ready = deferred<void>(),
      task = deferred<FaceHandle>();
    f.decodeFont.mockImplementationOnce(() => {
      ready.resolve();
      return task.promise;
    });
    const pending = a.setTypographyLayers(profile({ kind: 'local', id }));
    await ready.promise;
    await a.setTypographyEnabled(false);
    task.resolve(f.handle('stale'));
    expect(await pending).toMatchObject({ ok: false, error: { code: 'stale_expired' } });
    expect(read().layers.dialogue.enabled).toBe(false);
    expect(f.faces.size).toBe(0);
  });
  it.each(['loading', 'switching', 'swiping', 'editing'] as const)(
    '未稳定 %s 只允许 CSS，不切分段落，明确稳定后才允许',
    async (phase) => {
      const { p, f, apply, node } = await setup();
      if (phase === 'loading') f.activity.loaded = false;
      else f.activity[phase] = true;
      await apply();
      expect(p.firstChild).toBe(node);
      expect(p.childNodes).toHaveLength(1);
      f.activity.loaded = true;
      f.activity.switching = false;
      f.activity.editing = false;
      f.activity.swiping = false;
      f.emit('layout');
      f.tick();
      expect(p.querySelectorAll(selector)).toHaveLength(6);
    },
  );
  it('L1 在空聊天界面仍可用，样式不以 body 或通配符覆盖宿主控件', async () => {
    const { row, a, apply, f } = await setup();
    row.remove();
    await Promise.resolve();
    await apply();
    expect(sheet()?.textContent).toContain('#top-settings-holder');
    expect(sheet()?.textContent).not.toMatch(/(?:^|\s)(?:body|\*)\s*\{/);
    await a.setTypographyEnabled(false);
    f.tick();
    expect(sheet()).toBeNull();
  });
  it('同字体相同范围复用解码，后续改界定符不重注册，关闭后释放', async () => {
    const { a, c, f } = await setup();
    const id = await upload(c, 'ABCDE');
    const local = { kind: 'local', id } as const;
    const l = profile(local);
    const merged = { ...l, global: { enabled: true, font: local }, custom: { ...l.custom, font: local } };
    f.decodeFont.mockClear();
    expect((await a.setTypographyLayers(merged)).ok).toBe(true);
    expect(
      (await a.setTypographyLayers({ ...merged, custom: { ...merged.custom, open: '##', close: '##' } })).ok,
    ).toBe(true);
    expect(f.decodeFont).toHaveBeenCalledTimes(1);
    expect(f.faces.size).toBe(1);
    await a.setTypographyEnabled(false);
    expect(f.faces.size).toBe(0);
  });
  it('多槽部分注册失败回滚本批并保留原字体与证据', async () => {
    const { c, f, a, read } = await setup();
    const id = await upload(c, 'A');
    const l = profile({ kind: 'local', id });
    await a.setTypographyLayers(l);
    const before = [...f.faces];
    f.decodeFont
      .mockImplementationOnce(async (family) => f.handle(family))
      .mockImplementationOnce(async () => ({
        add() {
          throw Error('bad');
        },
        remove: vi.fn(),
      }));
    const next = await a.setTypographyLayers({
      ...l,
      unicode: { ...l.unicode, enabled: true, latin: { kind: 'local', id } },
    });
    expect(next).toMatchObject({ ok: false, error: { code: 'decode_failed' } });
    expect([...f.faces]).toEqual(before);
    expect(read().layers).toEqual(l);
  });
  it('系统栈拒绝 CSS 走私；本地层不得跨账号读取', async () => {
    const { a, c, read, f } = await setup();
    const id = await upload(c, 'A');
    const entry = f.records.get(id)!;
    f.records.set(id, { ...entry, account: 'other' as typeof entry.account });
    const forged = profile({ kind: 'system', stack: 'serif;display:none' } as unknown as FontBinding);
    expect(await a.setTypographyLayers(forged)).toMatchObject({
      ok: false,
      error: { code: 'invalid_input' },
    });
    expect(await a.setTypographyLayers(profile({ kind: 'local', id }))).toMatchObject({
      ok: false,
      error: { code: 'file_missing' },
    });
    expect(read().layerEvidence).toEqual({});
    expect(f.faces.size).toBe(0);
  });
  it('仅 L1 时不内联写正文；宿主动态图标与时间戳子控件不被 CSS 选中', async () => {
    const { p, apply, a, f } = await setup();
    const l = profile();
    await apply({
      ...l,
      dialogue: { ...l.dialogue, enabled: false },
      custom: { ...l.custom, enabled: false },
      body: { enabled: false, font: null },
    });
    expect(p.hasAttribute('style')).toBe(false);
    expect(sheet()?.textContent).toContain('--lb-safe-font');
    a.setReadingOptions({ hideTimestamp: true });
    f.tick();
    expect(sheet()?.textContent).toContain('small[class="timestamp"]:not(:has(*))');
  });
  it('多楼跨段选区保持方向和正文，关闭前后不折叠', async () => {
    const { p, apply, a } = await setup();
    const second = p.cloneNode(true) as HTMLElement;
    p.after(second);
    await apply();
    const start = p.querySelector(selector)!.firstChild!,
      end = second.querySelector(selector)!.firstChild!;
    const sel = document.getSelection()!;
    sel.setBaseAndExtent(end, 3, start, 1);
    const before = sel.toString();
    await a.setTypographyEnabled(false);
    expect(sel.toString()).toBe(before);
    expect(sel.anchorNode).toBe(second.firstChild);
    expect(sel.focusNode).toBe(p.firstChild);
  });
});
