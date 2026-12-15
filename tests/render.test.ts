import { describe, it, expect, vi, afterEach } from 'vitest';
import { HeightCache } from '../src/engines/fluidity/pureTextRenderReduce';
import { fixture, business, state, msg } from './helpers';
import type { LightBoatController } from '../src/types/contract';

const cleanup: LightBoatController[] = [];
afterEach(() => {
  for (const c of cleanup.splice(0)) c.destroy();
  document.getSelection()?.removeAllRanges();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});
async function mounted(native = false) {
  const f = fixture();
  let resize: ResizeObserverCallback | undefined;
  const observed = new Set<Element>();
  vi.stubGlobal('CSS', { supports: () => true });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: ResizeObserverCallback) {
        resize = cb;
      }
      observe(el: Element) {
        observed.add(el);
      }
      unobserve(el: Element) {
        observed.delete(el);
      }
      disconnect() {
        observed.clear();
      }
    },
  );
  const root = document.createElement('div');
  root.id = 'chat';
  root.getBoundingClientRect = () => new DOMRect(0, 0, 500, 600);
  const sheld = document.createElement('div');
  sheld.id = 'sheld';
  sheld.append(root);
  document.body.append(sheld);
  if (native) f.chat.splice(0, f.chat.length, ...Array.from({ length: 40 }, (_, i) => msg(i)));
  const rows = f.chat.map((_, i) => {
    const el = document.createElement('div');
    el.className = 'mes';
    el.setAttribute('mesid', String(i));
    el.innerHTML =
      '<div class="mesAvatarWrapper"><div class="avatar"><img></div></div><div class="mes_block"><div class="ch_name"><div class="mes_buttons"><button>Edit</button></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary">折叠</summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>plain text</p></div><div class="mes_media_wrapper"></div></div>';
    if (native) {
      // 省略重复工具按钮，保留真实父子关系、原生隐藏样式和 a11y.js 附加属性。
      el.innerHTML = `
        <div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" style="display:none">
        <div class="mesAvatarWrapper"><div class="avatar"><img></div><div class="mesIDDisplay"></div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div>
        <div class="swipe_left fa-solid fa-chevron-left" role="button" tabindex="0"></div>
        <div class="mes_block">
          <div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><span class="name_text">AI</span></div>
          <div class="mes_buttons"><div class="mes_button mes_edit" role="button" tabindex="0"></div></div><div class="mes_edit_buttons"></div></div>
          <details class="mes_reasoning_details"><summary class="mes_reasoning_summary"><div class="mes_reasoning_actions"><div class="mes_reasoning_edit" role="button"></div></div></summary><div class="mes_reasoning"></div></details>
          <div class="mes_text"><p>ordinary text</p></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div>
        </div>
        <div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right" role="button" tabindex="0"></div><div class="swipes-counter"></div></div>`;
    }
    root.append(el);
    const body = el.querySelector<HTMLElement>('.mes_text')!;
    body.getBoundingClientRect = () => new DOMRect(0, -1600, 500, 80);
    return el;
  });
  const c = f.create({ document });
  cleanup.push(c);
  const a = business(c);
  await a.setFluidityEnabled(true);
  await a.setTypographyEnabled(true);
  await a.setFontSizePx(22);
  f.tick();
  const row = rows[1]!,
    body = row.querySelector<HTMLElement>('.mes_text')!,
    p = body.querySelector('p')!;
  return { f, c, a, rows, root, row, body, p, observed, resize };
}
describe('06 合格壳、动态退出与渲染归属', () => {
  it.each([
    ['border-box', '80px', 80, 1, 'auto 67px'],
    ['content-box', '67px', 80, 1, 'auto 67px'],
    ['border-box', '80.5px', 81, 0.85, 'auto 67.5px'],
    ['content-box', 'auto', 80, 1.5, 'auto 67px'],
    ['border-box', '11px', 11, 1, ''],
  ] as const)(
    'A0 %s %s：只将未缩放内容高度交给占位，不累计边框和内边距',
    async (sizing, height, layout, scale, expected) => {
      const { f, root, body } = await mounted();
      root.style.transform = 'scale(' + scale + ')';
      body.style.cssText = `box-sizing:${sizing};height:${height};padding:5px 0;border-top:1px solid;border-bottom:2px solid;`;
      Object.defineProperty(body, 'offsetHeight', { value: layout });
      body.getBoundingClientRect = () => new DOMRect(0, -1600, 500 * scale, layout * scale);
      await Promise.resolve();
      f.emit('layout');
      f.tick();
      expect(body.style.getPropertyValue('contain-intrinsic-height')).toBe(expected);
      expect(body.style.contentVisibility).toBe(expected ? 'auto' : '');
      f.emit('layout');
      f.tick();
      expect(body.style.getPropertyValue('contain-intrinsic-height')).toBe(expected);
    },
  );
  it('A0 近场校准缓存内容高度，离屏复用不会再扣一次内边距', async () => {
    const { f, body, resize } = await mounted();
    body.style.cssText = 'box-sizing:border-box;padding:5px 0;height:80px';
    body.getBoundingClientRect = () => new DOMRect(0, 10, 500, 80);
    await Promise.resolve();
    f.emit('layout');
    f.tick();
    expect(body.style.contentVisibility).toBe('');
    resize?.(
      [
        {
          target: body,
          contentBoxSize: [],
          borderBoxSize: [],
          devicePixelContentBoxSize: [],
          contentRect: new DOMRect(0, 0, 500, 70),
        },
      ],
      {} as ResizeObserver,
    );
    f.tick();
    expect(body.dataset['lbHeightSrc']).toBe('measured');
    body.getBoundingClientRect = () => new DOMRect(0, -1600, 500, 80);
    f.emit('layout');
    f.tick();
    expect(body.dataset['lbHeightSrc']).toBe('measured');
    expect(body.style.getPropertyValue('contain-intrinsic-height')).toBe('auto 70px');
  });
  it('真实嵌套原生壳保留正样本，尾四条无减绘，关闭字体不误撤减绘', async () => {
    const { c, a, body, p, rows, observed } = await mounted();
    expect(state(c).fluidity.activelyManagedCount).toBeGreaterThanOrEqual(1);
    expect(body.classList.contains('st-lightboat-cv-skip')).toBe(true);
    expect(p.style.fontSize).toBe('22px');
    for (const row of rows.slice(-4)) expect(row.querySelector('.st-lightboat-cv-skip')).toBeNull();
    await a.setTypographyEnabled(false);
    expect(p.style.fontSize).toBe('');
    expect(body.classList.contains('st-lightboat-cv-skip')).toBe(true);
    await a.setPersistedSafeMode(true);
    expect(body.classList.contains('st-lightboat-cv-skip')).toBe(false);
    expect(observed.size).toBe(0);
  });
  it.each([
    'frame',
    'button',
    'reasoning',
    'media',
    'edit',
    'selection',
    'contain',
    'custom',
    'focus',
    'link',
    'table',
    'code',
    'reuse',
  ])('变化 %s 整楼退让', async (what) => {
    const { f, row, body, p } = await mounted();
    expect(body.classList.contains('st-lightboat-cv-skip')).toBe(true);
    if (what === 'frame') body.append(document.createElement('iframe'));
    if (what === 'button') p.append(document.createElement('button'));
    if (what === 'reasoning') row.querySelector('.mes_reasoning')!.textContent = 'reasoning';
    if (what === 'media') row.querySelector('.mes_media_wrapper')!.append(document.createElement('img'));
    if (what === 'edit') row.classList.add('editing');
    if (what === 'selection') {
      const range = document.createRange();
      range.selectNodeContents(p);
      document.getSelection()?.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
    }
    if (what === 'contain') {
      row.style.contain = 'paint';
      f.emit('layout');
    }
    if (what === 'custom') row.append(document.createElement('unknown-widget'));
    if (what === 'focus') row.querySelector('button')!.focus();
    if (what === 'link') body.append(document.createElement('a'));
    if (what === 'table') body.append(document.createElement('table'));
    if (what === 'code') p.append(document.createElement('code'));
    if (what === 'reuse') row.setAttribute('mesid', '3');
    await Promise.resolve();
    f.tick();
    expect(body.classList.contains('st-lightboat-cv-skip')).toBe(false);
    expect(p.style.fontSize).toBe('');
  });
  it('流式事件缺结束通知绝不定时恢复，明确稳定后重新复核', async () => {
    const { f, body, p } = await mounted();
    f.emit('start');
    await Promise.resolve();
    f.tick();
    f.emit('layout');
    f.tick();
    expect(body.style.contentVisibility).toBe('');
    expect(p.style.fontSize).toBe('');
    f.emit('end');
    f.tick();
    expect(body.style.contentVisibility).toBe('auto');
    expect(p.style.fontSize).toBe('22px');
  });
  it('连续复核不得误判自己的标记；原生样式和第三方新值不回滚', async () => {
    const { f, body, p, c } = await mounted();
    f.emit('layout');
    f.tick();
    expect(body.style.contentVisibility).toBe('auto');
    expect(p.style.fontSize).toBe('22px');
    p.style.fontSize = '31px';
    c.destroy();
    expect(p.style.fontSize).toBe('31px');
    expect(body.hasAttribute('class')).toBe(true);
  });
  it('ResizeObserver 不同步改尺寸，无效高度下帧退出', async () => {
    const { f, body, resize } = await mounted();
    body.getBoundingClientRect = () => new DOMRect();
    resize?.(
      [
        {
          target: body,
          contentBoxSize: [],
          borderBoxSize: [],
          devicePixelContentBoxSize: [],
          contentRect: body.getBoundingClientRect(),
        },
      ],
      {} as ResizeObserver,
    );
    expect(body.style.contentVisibility).toBe('auto');
    f.tick();
    expect(body.style.contentVisibility).toBe('');
  });
  it('缓存只认最新候选、内容、节点、宽度及排版代次', () => {
    const cache = new HeightCache(),
      m = msg(1),
      body = document.createElement('div');
    const put = (v: number) =>
      cache.put(m, {
        node: body,
        swipeKey: m.swipe_id,
        contentVersion: m.mes,
        containerWidthPx: 400,
        typographyVersion: v,
        heightPx: 80,
      });
    put(1);
    put(2);
    expect(cache.lookup(m, body, 400, 2)).toBe(80);
    expect(cache.lookup(m, body, 400, 1)).toBeNull();
    put(2);
    expect(cache.lookup(m, body, 401, 2)).toBeNull();
    put(2);
    expect(cache.lookup(m, document.createElement('div'), 400, 2)).toBeNull();
    put(2);
    m.swipe_id = 1;
    expect(cache.lookup(m, body, 400, 2)).toBeNull();
    put(2);
    m.mes = 'edited';
    expect(cache.lookup(m, body, 400, 2)).toBeNull();
  });
  it('定位只滚一次，手势能取消未执行的滚动', async () => {
    const { c, a, row } = await mounted();
    const ctx = state(c).context;
    if (ctx.session.kind !== 'single') throw Error();
    const request = {
      originalIndex: 1,
      chatLoadEpoch: ctx.session.loadEpoch,
      queryGeneration: ctx.navigator.queryGeneration,
    };
    row.scrollIntoView = vi.fn();
    const move = a.locateMountedMessage(request);
    document.dispatchEvent(new Event('wheel'));
    expect(await move).toMatchObject({ data: { located: false, reason: 'cancelled_by_user' } });
    await a.locateMountedMessage(request);
    expect(row.scrollIntoView).toHaveBeenCalledTimes(1);
  });
});

describe('ST 1.19.1 public/index.html:7392–7469 原生壳和 a11y 增强', () => {
  it('40 楼均可排版，前 36 楼远离视口，插入互动卡片后在下一帧前全部撤销', async () => {
    const { rows, root, c, f } = await mounted(true);
    expect(state(c).fluidity.activelyManagedCount).toBe(36);
    expect(state(c).typography.appliedParagraphCount).toBe(40);
    rows.forEach((el) => el.querySelector('.mes_text')!.append(document.createElement('iframe')));
    await Promise.resolve();
    expect(root.querySelectorAll('.st-lightboat-body-font,.st-lightboat-cv-skip')).toHaveLength(0);
    f.tick();
    expect(state(c).typography.appliedParagraphCount).toBe(0);
  });
  it('删除态、非空附件、错位控件与非原生正文均不得借壳', async () => {
    const { rows, f } = await mounted(true);
    const changes = [
      ['.del_checkbox', 'checked'],
      ['.del_checkbox', 'shown'],
      ['.mes_file_wrapper', 'file'],
      ['.mes_file_wrapper', '<span></span>'],
      ['.mes_text', '<input type="checkbox" class="del_checkbox" style="display:none">'],
      ['.mes_text', '<div class="swipe_left" role="button"></div>'],
      ['.mes_text', '<audio></audio>'],
      ['.mes_text', '<div class="card"></div>'],
      ['.mes_text', '<textarea class="reasoning_edit_textarea"></textarea>'],
      ['.mes_text', '<svg></svg>'],
      ['.mes_text', '<button>push</button>'],
      ['.mes_text', '<canvas></canvas>'],
      ['.mes_block', '<div class="swipe_left"></div>'],
      ['.mes_text', '<img>'],
      ['.mes_text', '<video></video>'],
      ['.mes_text', '<strong contenteditable="true">edit</strong>'],
      ['.mes_text', '<p data-mount>mount</p>'],
    ] as const;
    for (const [i, [selector, change]] of changes.entries()) {
      const node = rows[i]!.querySelector<HTMLElement>(selector)!;
      if (change === 'checked') (node as HTMLInputElement).checked = true;
      else if (change === 'shown') node.style.display = 'grid';
      else node.insertAdjacentHTML('beforeend', change);
    }
    f.emit('layout');
    await Promise.resolve();
    f.tick();
    for (const row of rows.slice(0, changes.length))
      expect(row.querySelector('.st-lightboat-body-font,.st-lightboat-cv-skip')).toBeNull();
    rows[0]!.querySelector<HTMLInputElement>('.del_checkbox')!.checked = false;
    rows[1]!.querySelector<HTMLElement>('.del_checkbox')!.style.display = 'none';
    f.emit('layout');
    await Promise.resolve();
    f.tick();
    expect(rows.at(-1)!.querySelector('.st-lightboat-body-font')).not.toBeNull();
    document.body.insertAdjacentHTML('beforeend', '<div id="dialogue_del_mes" style="display:block"></div>');
    f.emit('layout');
    f.tick();
    expect(document.querySelector('.st-lightboat-body-font,.st-lightboat-cv-skip')).toBeNull();
  });
  it('定位点未挂载与请求过期分别提供原因', async () => {
    const { c, a, row } = await mounted();
    const ctx = state(c).context;
    if (ctx.session.kind !== 'single') throw Error();
    const req = {
      originalIndex: 1,
      chatLoadEpoch: ctx.session.loadEpoch,
      queryGeneration: ctx.navigator.queryGeneration,
    };
    row.remove();
    expect(await a.locateMountedMessage(req)).toMatchObject({
      data: { located: false, reason: 'unmounted' },
    });
    a.setNavigatorQuery('new');
    expect(await a.locateMountedMessage(req)).toMatchObject({ data: { located: false, reason: 'stale' } });
  });
});
it('定位未执行前切换查询，旧帧不得继续滚动', async () => {
  const { c, a, row } = await mounted();
  const ctx = state(c).context;
  if (ctx.session.kind !== 'single') throw Error();
  row.scrollIntoView = vi.fn();
  const move = a.locateMountedMessage({
    originalIndex: 1,
    chatLoadEpoch: ctx.session.loadEpoch,
    queryGeneration: ctx.navigator.queryGeneration,
  });
  a.setNavigatorQuery('not matched');
  expect(await move).toMatchObject({ data: { located: false, reason: 'stale' } });
  expect(row.scrollIntoView).not.toHaveBeenCalled();
});
it('正文根节点被挂上交互或非原生属性时也要退出', async () => {
  const { body, p, f } = await mounted();
  body.setAttribute('data-card-mount', 'active');
  await Promise.resolve();
  f.tick();
  expect(p.style.fontSize).toBe('');
  expect(body.style.contentVisibility).toBe('');
});
