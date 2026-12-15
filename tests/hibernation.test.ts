import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountCards } from '../src/adapters/st/cardBridge';
import { mountEffects } from '../src/adapters/st/effectsBridge';
import type { CardOwner, CardPort, CardState, CardTarget, EffectsState } from '../src/types/motionPorts';
import { DomObserverHub } from '../src/kernel/domObserverHub';
import { deferred } from './helpers';

const cleanup: Array<() => void> = [];
afterEach(() => {
  while (cleanup.length) cleanup.pop()?.();
  document.getSelection()?.removeAllRanges();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});
const symbol = Symbol.for('st-lightboat.card-owner.v1');
const ack = { ack: true, ticket: 'local-13', stopped: ['timer'] };
function fixture(index = 2) {
  const hub = new DomObserverHub();
  cleanup.push(() => hub.destroy());
  document.body.innerHTML = '<div id="sheld"><div id="chat"></div></div>';
  const root = document.querySelector<HTMLElement>('#chat')!;
  const chat = Array.from({ length: 8 }, (_, i) => ({
    mes: 'row' + i,
    swipe_id: 0,
    extra: { media: [{ url: '/user/images/card/photo.jpg' }] },
  }));
  const rows = chat.map((_, i) => {
    const el = document.createElement('div');
    el.className = 'mes';
    el.setAttribute('mesid', String(i));
    el.innerHTML = '<div class="mes_text"></div><div class="mes_media_wrapper"></div>';
    root.append(el);
    return el;
  });
  const row = rows[index]!,
    body = row.querySelector<HTMLElement>('.mes_text')!;
  body.innerHTML = '<div class="TH-render"><iframe id="TH-message--old"></iframe></div>';
  const card = body.firstElementChild as HTMLElement;
  const frame = card.querySelector('iframe')!;
  frame.srcdoc = '<input name="value">';
  const data = { y: -2200, valid: true, height: 200, stream: false };
  root.getBoundingClientRect = () => new DOMRect(0, 0, 600, 500);
  Object.defineProperty(root, 'clientHeight', { value: 500 });
  card.getBoundingClientRect = row.getBoundingClientRect = () => new DOMRect(0, data.y, 400, data.height);
  let clock = 1000,
    id = 0;
  vi.spyOn(Date, 'now').mockImplementation(() => clock);
  const frames = new Map<number, FrameRequestCallback>();
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(++id, cb);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
  const tick = async (n = 5) => {
    for (let i = 0; i < n; i++) {
      clock += 90;
      const work = Array.from(frames.values());
      frames.clear();
      work.forEach((f) => f(clock));
      for (let m = 0; m < 12; m++) await Promise.resolve();
    }
  };
  const states: CardState[] = [];
  const port: CardPort = {
    document,
    root: () => root,
    valid: () => data.valid,
    hub,
    generating: () => data.stream,
    stamp: { documentEpoch: 1, accountEpoch: 2, loadEpoch: 3, moduleEpoch: 4, configRev: 5 },
    chat: () => chat,
    keep: 2,
    cooperate: true,
    releaseMedia: true,
    emit: (s) => states.push(s),
  };
  function mount() {
    const handle = mountCards(port);
    cleanup.push(handle.dispose);
    return handle;
  }
  function owner(adapter: CardOwner) {
    Object.defineProperty(card, symbol, { value: adapter, configurable: true });
  }
  function photo(url = '/user/images/card/photo.jpg') {
    body.replaceChildren();
    const wrapper = row.querySelector<HTMLElement>('.mes_media_wrapper')!;
    wrapper.innerHTML =
      '<div class="mes_media_container mes_img_container" data-index="0">' +
      '<div class="mes_img_controls"><div class="mes_media_enlarge"></div><div class="mes_img_caption"></div><div class="mes_media_delete"></div></div>' +
      '<img class="mes_img"></div>';
    const div = wrapper.firstElementChild as HTMLElement;
    div.getBoundingClientRect = wrapper.getBoundingClientRect = card.getBoundingClientRect;
    const img = div.querySelector('img')!;
    img.src = url;
    Object.defineProperties(img, {
      naturalWidth: { value: 1200 },
      naturalHeight: { value: 900 },
      complete: { value: true },
      currentSrc: { value: img.src },
    });
    img.getBoundingClientRect = card.getBoundingClientRect;
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 1200;
        naturalHeight = 900;
        decode() {
          return Promise.resolve();
        }
      },
    );
    return img;
  }
  return {
    chat,
    rows,
    row,
    body,
    root,
    card,
    frame,
    port,
    mount,
    owner,
    photo,
    data,
    tick,
    states,
    state: () => states.at(-1)!,
  };
}

describe('A4 · 卡片状态与撤销', () => {
  it('跨屏跳回时 scroll 回调在下一帧前优先撤罩；不恢复外来样式', async () => {
    const f = fixture();
    f.mount();
    await f.tick();
    expect(f.card.hasAttribute('inert')).toBe(true);
    f.card.style.setProperty('width', '333px', 'important');
    f.data.y = 20;
    f.root.dispatchEvent(new Event('scroll'));
    expect(f.card.hasAttribute('inert')).toBe(false);
    expect(f.card.hasAttribute('data-st-lightboat-cover')).toBe(false);
    expect(f.card.style.visibility).not.toBe('hidden');
    expect(f.card.style.width).toBe('333px');
    expect(f.frame.isConnected).toBe(true);
  });
  it('超两屏停留后视觉折叠，保留原 iframe、表单和焦点出口，一屏内无条件恢复', async () => {
    const f = fixture(),
      doc = f.frame.contentDocument!;
    const input = doc.createElement('input');
    doc.body.append(input);
    input.value = 'keep';
    f.mount();
    await f.tick(1);
    expect(f.card.hasAttribute('inert')).toBe(false);
    await f.tick();
    expect(f.state()).toMatchObject({ covered: 1, released: 0, suspended: 0, thUnmanaged: 1 });
    expect(f.card.hasAttribute('inert')).toBe(true);
    expect(f.body.querySelector('button')?.tabIndex).toBe(0);
    expect(f.frame.contentDocument).toBe(doc);
    f.data.y = -800;
    f.root.dispatchEvent(new Event('scroll'));
    await f.tick();
    expect(f.card.hasAttribute('inert')).toBe(true);
    f.data.y = -400;
    f.root.dispatchEvent(new Event('scroll'));
    await f.tick();
    expect(f.card.hasAttribute('inert')).toBe(false);
    expect(f.body.querySelector('button')).toBeNull();
    expect(input.value).toBe('keep');
    expect(f.frame.contentDocument).toBe(doc);
  });
  it.each([0, 6, 7])('硬保护原聊天索引 %i', async (index) => {
    const f = fixture(index);
    f.mount();
    await f.tick();
    expect(f.card.hasAttribute('inert')).toBe(false);
    expect(f.state().covered).toBe(0);
  });
  it.each([
    'focus',
    'zero',
    'editing',
    'composing',
    'dragging',
    'selected',
    'other',
    'playing',
    'generation',
  ])('硬保护 %s', async (kind) => {
    const f = fixture();
    f.mount();
    if (kind === 'focus') f.frame.focus();
    if (kind === 'zero') f.data.height = 0;
    if (kind === 'editing')
      f.row.insertAdjacentHTML('beforeend', '<textarea class="reasoning_edit_textarea"></textarea>');
    if (kind === 'composing') f.card.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    if (kind === 'dragging') f.card.dispatchEvent(new Event('dragstart', { bubbles: true }));
    if (kind === 'selected') document.getSelection()?.selectAllChildren(f.body);
    if (kind === 'other') f.card.className = 'unknown-card';
    if (kind === 'generation') f.data.stream = true;
    if (kind === 'playing') {
      const video = document.createElement('video');
      f.body.append(video);
      Object.defineProperty(video, 'paused', { value: false });
    }
    await f.tick();
    expect(f.state().covered).toBe(0);
    expect(f.body.querySelector('button')).toBeNull();
  });
  it('ACK 票据必须完整，点击后立即撤视觉并锁开，恢复只执行一次', async () => {
    const f = fixture(),
      seen: CardTarget[] = [],
      recovered: string[] = [];
    f.owner({
      prepare: async (target) => {
        seen.push(target);
        return ack;
      },
      resume: async (ticket) => {
        recovered.push(ticket);
        return true;
      },
    });
    const handle = f.mount();
    await f.tick();
    expect(f.state()).toMatchObject({ suspended: 1, covered: 0, released: 0 });
    expect(seen[0]).toMatchObject({ sourceIndex: 2, swipeId: 0 });
    expect(JSON.stringify(seen)).not.toContain('row2');
    f.body.querySelector('button')!.click();
    expect(f.card.hasAttribute('inert')).toBe(false);
    await f.tick(10);
    handle.dispose();
    expect(recovered).toEqual(['local-13']);
    expect(seen).toHaveLength(1);
  });
  it.each([{}, { ...ack, ack: false }, { ...ack, ticket: '<script>' }, { ...ack, stopped: [] }])(
    '不接受伪 ACK %#',
    async (payload) => {
      const f = fixture();
      f.owner({ prepare: async () => payload, resume: async () => true });
      f.mount();
      await f.tick();
      expect(f.state().suspended).toBe(0);
      expect(f.frame.isConnected).toBe(true);
    },
  );
  it.each(['dispose', 'epoch', 'swipe', 'replace', 'content', 'node'])(
    'prepare 在途遇 %s，只归还旧票据',
    async (kind) => {
      const f = fixture(),
        p = deferred<unknown>(),
        back: string[] = [];
      f.owner({
        prepare: () => p.promise,
        resume: async (t) => {
          back.push(t);
          return true;
        },
      });
      const h = f.mount();
      await f.tick();
      if (kind === 'dispose') h.dispose();
      if (kind === 'epoch') f.data.valid = false;
      if (kind === 'swipe') f.chat[2]!.swipe_id = 1;
      if (kind === 'replace') f.chat[2] = { ...f.chat[2]! };
      if (kind === 'content') f.chat[2]!.mes = 'edit';
      if (kind === 'node') f.row.replaceChildren();
      p.resolve(ack);
      await f.tick(2);
      expect(back).toEqual(['local-13']);
      expect(f.states.every((s) => !s.suspended)).toBe(true);
      expect(f.card.hasAttribute('inert')).toBe(false);
    },
  );
  it('ACK 已解析且 bounded 尚未完成时卸载，也要归还且仅归还一次', async () => {
    const f = fixture(),
      p = deferred<unknown>(),
      back: string[] = [];
    f.owner({
      prepare: () => p.promise,
      resume: async (t) => {
        back.push(t);
        return true;
      },
    });
    const h = f.mount();
    await f.tick();
    p.resolve(ack);
    await Promise.resolve();
    await h.dispose();
    await f.tick();
    expect(back).toEqual(['local-13']);
    expect(f.states.every((s) => !s.suspended)).toBe(true);
  });
  it('合作方在 ACK 前被替换，只恢复最初所有者，绝不转交给新实例', async () => {
    const f = fixture(),
      p = deferred<unknown>(),
      back: string[] = [];
    f.owner({
      prepare: async () => p.promise,
      resume: async (t) => {
        back.push(t);
        return true;
      },
    });
    f.mount();
    await f.tick();
    f.owner({
      prepare: async () => ({}),
      resume: async () => {
        throw Error('wrong owner');
      },
    });
    p.resolve(ack);
    await f.tick();
    expect(back).toEqual(['local-13']);
    expect(f.state().suspended).toBe(0);
  });
  it('拒绝恢复时视觉已还原，诊断必须记录，不循环重试', async () => {
    const f = fixture();
    f.owner({ prepare: async () => ack, resume: async () => false });
    f.mount();
    await f.tick();
    f.body.querySelector('button')!.click();
    await f.tick();
    expect(f.state()).toMatchObject({ reason: 'restore_failed', suspended: 0, covered: 0, waking: 0 });
    expect(f.card.hasAttribute('inert')).toBe(false);
  });
  it('已离开折叠区的 ACK 必须归还，不能靠下一轮滚动事件修正', async () => {
    const f = fixture(),
      p = deferred<unknown>(),
      back: string[] = [];
    f.owner({
      prepare: () => p.promise,
      resume: async (t) => {
        back.push(t);
        return true;
      },
    });
    f.mount();
    await f.tick();
    f.data.y = -200;
    p.resolve(ack);
    await f.tick();
    expect(back).toEqual(['local-13']);
    expect(f.states.every((s) => !s.suspended)).toBe(true);
    expect(f.card.hasAttribute('inert')).toBe(false);
  });
  it('同一外框被 TH 替换内部 iframe 后，原所有者迟到票据不得交给新节点', async () => {
    const f = fixture(),
      p = deferred<unknown>(),
      back: string[] = [];
    f.owner({
      prepare: () => p.promise,
      resume: async (t) => {
        back.push(t);
        return true;
      },
    });
    f.mount();
    await f.tick();
    const next = f.frame.cloneNode(false);
    f.frame.replaceWith(next);
    p.resolve(ack);
    await f.tick(2);
    expect(back).toEqual(['local-13']);
    expect(f.states.every((s) => !s.suspended)).toBe(true);
  });
  it('TH 延后 Teleport 到已存在的空 TH-render 中也能识别，保持同一 iframe', async () => {
    const f = fixture();
    f.frame.remove();
    f.mount();
    await f.tick();
    expect(f.state().covered).toBe(0);
    f.card.append(f.frame);
    await f.tick(6);
    expect(f.state().covered).toBe(1);
    expect(f.card.querySelector('iframe')).toBe(f.frame);
  });
  it('ST 的媒体容器使用 fit-content，释放前必须锁定原宽高，停用时撤回', async () => {
    const f = fixture();
    const image = f.photo(),
      box = image.parentElement!;
    box.style.width = 'fit-content';
    const handle = f.mount();
    await f.tick();
    expect(f.state().released).toBe(1);
    expect(box.style.width).toBe('400px');
    expect(box.style.height).toBe('200px');
    handle.dispose();
    expect(box.style.width).toBe('fit-content');
    expect(box.style.height).toBe('');
  });
  it('合作限并发两个，停止期间不向排队候选发新请求', async () => {
    const f = fixture(),
      p = deferred<unknown>(),
      calls: number[] = [],
      back: string[] = [];
    for (let i = 1; i <= 5; i++) {
      const card = i === 2 ? f.card : document.createElement('div');
      card.setAttribute('data-st-lightboat-card', '');
      if (i !== 2) f.rows[i]!.querySelector('.mes_text')!.append(card);
      card.getBoundingClientRect = f.card.getBoundingClientRect;
      Object.defineProperty(card, symbol, {
        value: {
          prepare: async () => {
            calls.push(i);
            return p.promise;
          },
          resume: async (t: string) => {
            back.push(t);
            return true;
          },
        },
      });
    }
    const handle = f.mount();
    await f.tick();
    expect(calls).toHaveLength(2);
    const draining = handle.dispose();
    p.resolve(ack);
    await f.tick();
    await draining;
    expect(calls).toHaveLength(2);
    expect(back).toHaveLength(2);
  });
  it('资源解码完成前 swipe 已变，不能释放原始图片', async () => {
    const f = fixture(),
      img = f.photo(),
      p = deferred<void>();
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 1200;
        naturalHeight = 900;
        decode() {
          return p.promise;
        }
      },
    );
    f.mount();
    await f.tick();
    f.chat[2]!.swipe_id = 3;
    p.resolve();
    await f.tick(2);
    expect(f.state().released).toBe(0);
    expect(img.getAttribute('src')).toBe('/user/images/card/photo.jpg');
  });
  it.each(['url', 'message', 'index', 'swipe'] as const)(
    '媒体离屏释放后同节点换 %s，撤权绝不注回前一个目标的图',
    async (kind) => {
      const f = fixture(),
        img = f.photo(),
        handle = f.mount();
      await f.tick();
      expect(f.state().released).toBe(1);
      const previous = f.chat[2]!;
      if (kind === 'url') previous.extra.media = [{ url: '/user/images/card/next.jpg' }];
      if (kind === 'message') f.chat[2] = { ...previous };
      if (kind === 'index') f.row.setAttribute('mesid', '4');
      if (kind === 'swipe') previous.swipe_id = 1;
      await handle.dispose();
      expect(img.hasAttribute('src')).toBe(false);
      expect(f.row.querySelector('[data-st-lightboat-cover]')).toBeNull();
    },
  );
  it('只释放可重取同源 JPEG，点击恢复原资源，不覆盖外部新值', async () => {
    const f = fixture(),
      img = f.photo(),
      initial = img.getAttribute('src');
    const h = f.mount();
    await f.tick();
    expect(f.state().released).toBe(1);
    expect(img.hasAttribute('src')).toBe(false);
    f.row.querySelector('button')!.click();
    expect(img.getAttribute('src')).toBe(initial);
    h.dispose();
    const h2 = f.mount();
    await f.tick();
    expect(img.hasAttribute('src')).toBe(false);
    img.src = '/user/images/replacement.jpg';
    h2.dispose();
    expect(img.getAttribute('src')).toBe('/user/images/replacement.jpg');
  });
  it.each([
    'blob:old',
    'https://foreign.test/user/images/photo.jpg',
    '/user/images/other.jpg',
    '/user/images/a.gif',
  ])('拒绝不可信静态资源 %s', async (url) => {
    const f = fixture(),
      img = f.photo(url);
    f.mount();
    await f.tick();
    expect(f.state().released).toBe(0);
    expect(img.getAttribute('src')).toBe(url);
  });
});
describe('A4 · 代码与样式', () => {
  it('折叠稳定大代码，保留复制交互，撤销只撤己方样式', async () => {
    const f = fixture(),
      states: EffectsState[] = [];
    f.body.innerHTML = '<pre><code>abc<i class="code-copy"></i></code></pre>';
    const pre = f.body.querySelector('pre')!,
      copy = pre.querySelector('.code-copy');
    pre.getBoundingClientRect = () => new DOMRect(0, 0, 500, 360);
    f.root.style.boxShadow = '0 1px 30px #ccc';
    const handle = mountEffects({
      ...f.port,
      foldCode: true,
      reduceBlur: true,
      reduceShadows: true,
      emit: (s) => states.push(s),
    });
    cleanup.push(handle.dispose);
    await f.tick();
    expect(states.at(-1)?.folded).toBe(1);
    expect(pre.style.maxHeight).toBe('260px');
    expect(pre.querySelector('.code-copy')).toBe(copy);
    f.body.querySelector('button')!.click();
    await f.tick();
    expect(pre.style.maxHeight).toBe('');
    f.root.style.boxShadow = '0 0 2px black';
    handle.dispose();
    expect(f.root.style.boxShadow).toBe('0 0 2px black');
  });
  it.each(['short', 'TH', 'selection', 'generating', 'widget'])('不触碰 %s 代码', async (kind) => {
    const f = fixture();
    f.body.innerHTML = '<pre><code>code</code></pre>';
    const pre = f.body.querySelector('pre')!;
    pre.getBoundingClientRect = () => new DOMRect(0, 0, 240, kind === 'short' ? 260 : 550);
    if (kind === 'TH') f.body.classList.add('TH-render');
    if (kind === 'widget') pre.firstElementChild!.insertAdjacentHTML('beforeend', '<a href="#">link</a>');
    if (kind === 'selection') document.getSelection()?.selectAllChildren(pre);
    if (kind === 'generating') f.data.stream = true;
    const h = mountEffects({
      ...f.port,
      foldCode: true,
      reduceBlur: false,
      reduceShadows: false,
      emit: () => {},
    });
    cleanup.push(h.dispose);
    await f.tick();
    expect(f.body.querySelector('button')).toBeNull();
  });
});
