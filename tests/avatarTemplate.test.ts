import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AvatarTemplate } from '../src/adapters/st/avatarTemplate';
import { watchPeerSignals } from '../src/adapters/st/coexistence';
import { watchRoots } from '../src/adapters/st/roots';
import { fixture, business, state } from './helpers';

const native =
  '<div id="character_template" class="template_element"><div class="character_select entity_block" chid=""><div class="avatar"><img src=""></div></div></div>';
const wrapper = '<div name="templatesAndPopupsWrapper">' + native + '</div>';
const card =
  '<div class="character_select" data-chid="2" id="CharID2"><div class="avatar"><img src="/thumbnail?type=avatar&amp;file=test.png" loading="lazy"></div></div>';
const shell = '<div id="rm_print_characters_block">' + card + '</div>';
const getImage = () =>
  document.querySelector<HTMLImageElement>('body > [name=templatesAndPopupsWrapper] img')!;
const getRoot = () => document.getElementById('rm_print_characters_block')!;
const tick = () => new Promise<void>((resolve) => queueMicrotask(resolve));
let lease: AvatarTemplate;
let stop: () => void;

beforeEach(() => {
  document.body.innerHTML = '<div id="bg_tabs">' + wrapper + '</div>' + wrapper + shell;
  // JSDOM has no native image lazy loader. Only supply the detached support probe.
  const create = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((name: string, opts?: ElementCreationOptions) => {
    const node = create(name, opts);
    return name === 'img' ? Object.assign(node, { loading: 'eager' }) : node;
  });
  lease = new AvatarTemplate(document, () => lease.refresh(true, false));
  stop = watchPeerSignals(document, () => lease.refresh(true, false));
});
afterEach(() => {
  stop();
  lease.destroy();
  document.head.querySelector('#bai_bai_toolkit_character_list_avatar_lazy_load_style')?.remove();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
describe('A3 scoped lazy avatar', () => {
  it('切聊间隙设置事件和手动刷新不得越过待完成状态抢回模板', async () => {
    stop();
    lease.destroy();
    const f = fixture(),
      c = f.create({ document }),
      a = business(c),
      img = getImage();
    try {
      await a.setAvatarPolicy('on');
      expect(img.getAttribute('loading')).toBe('lazy');
      f.emit('session');
      expect(img.hasAttribute('loading')).toBe(false);
      a.refreshContextSnapshot();
      expect(img.hasAttribute('loading')).toBe(false);
      expect(state(c).profileStatus.avatar.requested).toBe(true);
      f.emit('loaded');
      expect(img.getAttribute('loading')).toBe('lazy');
    } finally {
      c.destroy();
    }
    expect(img.hasAttribute('loading')).toBe(false);
  });
  it('requires browser support, the native shell and an empty loading slot', () => {
    const img = getImage();
    vi.mocked(document.createElement).mockReturnValueOnce(img);
    expect(lease.refresh(true, false).reason).toBe('unsupported');
    img.setAttribute('src', '/fake.png');
    expect(lease.refresh(true, false).effective).toBe(false);
    img.setAttribute('src', '');
    img.setAttribute('loading', 'eager');
    expect(lease.refresh(true, false).effective).toBe(false);
    lease.destroy();
    expect(img.getAttribute('loading')).toBe('eager');
  });
  it('rejects duplicate real roots and unknown template variants', () => {
    document.body.insertAdjacentHTML('beforeend', wrapper);
    expect(lease.refresh(true, false).effective).toBe(false);
    document.body.lastElementChild!.remove();
    getImage().parentElement!.insertAdjacentHTML('beforeend', '<img src="">');
    expect(lease.refresh(true, false).effective).toBe(false);
    expect(document.querySelector('[loading=lazy][src=""]:not(.character_select[data-chid] img)')).toBeNull();
  });
  it('does not mutate existing cards or fake roots, counts only new clones, destroys synchronously', async () => {
    const img = getImage(),
      initial = getRoot().firstElementChild;
    const before = getRoot().innerHTML;
    expect(lease.refresh(true, false)).toEqual({
      requested: true,
      effective: true,
      processedCount: 0,
      reason: 'not_yet_rendered',
    });
    expect(getRoot().firstElementChild).toBe(initial);
    expect(getRoot().innerHTML).toBe(before);
    expect(document.querySelector('#bg_tabs img')?.hasAttribute('loading')).toBe(false);
    getRoot().insertAdjacentHTML('beforeend', card);
    await tick();
    expect(lease.state.processedCount).toBe(1);
    getRoot().lastElementChild!.remove();
    await tick();
    expect(lease.state.processedCount).toBe(0);
    lease.release();
    expect(img.hasAttribute('loading')).toBe(false);
    expect(lease.refresh(true, false).effective).toBe(true);
    lease.destroy();
    await tick();
    expect(lease.refresh(true, false).effective).toBe(false);
    expect(img.hasAttribute('loading')).toBe(false);
  });
  it('withdraws old template on replacement and releases the new image on a late peer marker', async () => {
    const old = getImage();
    lease.refresh(true, false);
    old.closest('#character_template')!.outerHTML = native;
    await tick();
    expect(old.hasAttribute('loading')).toBe(false);
    expect(getImage().getAttribute('loading')).toBe('lazy');
    const peer = document.createElement('style');
    peer.id = 'bai_bai_toolkit_character_list_avatar_lazy_load_style';
    document.head.append(peer);
    await tick();
    expect(getImage().hasAttribute('loading')).toBe(false);
    expect(lease.state.reason).toBe('peer_active');
    peer.remove();
    await tick();
    expect(getImage().getAttribute('loading')).toBe('lazy');
    lease.refresh(true, true);
    expect(getImage().hasAttribute('loading')).toBe(false);
  });
  it('withdraws on late srcset and rebinds after whole native wrapper replacement', async () => {
    const old = getImage();
    const unregister = watchRoots(document, () => lease.refresh(true, false));
    try {
      expect(lease.refresh(true, false).effective).toBe(true);
      old.setAttribute('srcset', 'new.png 1x');
      await tick();
      expect(old.hasAttribute('loading')).toBe(false);
      expect(old.getAttribute('srcset')).toBe('new.png 1x');
      old.removeAttribute('srcset');
      await tick();
      expect(old.getAttribute('loading')).toBe('lazy');
      old.closest('div[name=templatesAndPopupsWrapper]')!.outerHTML = wrapper;
      await tick();
      expect(old.hasAttribute('loading')).toBe(false);
      expect(getImage().getAttribute('loading')).toBe('lazy');
    } finally {
      unregister();
    }
  });
  it('only new native lazy clones trip the failure latch, unregisters on release and explicit off resets it', async () => {
    const root = getRoot();
    const on = vi.spyOn(root, 'addEventListener');
    const off = vi.spyOn(root, 'removeEventListener');
    const old = root.firstElementChild!;
    expect(lease.refresh(true, false).effective).toBe(true);
    const handler = on.mock.calls.find(([event]) => event === 'error')![1];
    root.append(old);
    old.querySelector('img')!.dispatchEvent(new Event('error'));
    expect(lease.state.effective).toBe(true);
    root.insertAdjacentHTML('beforeend', card.replace('/thumbnail?', '/other?'));
    root.lastElementChild!.querySelector('img')!.dispatchEvent(new Event('error'));
    expect(lease.state.effective).toBe(true);
    root.insertAdjacentHTML('beforeend', card);
    const fresh = root.lastElementChild!.querySelector('img')!;
    await tick();
    expect(lease.state.processedCount).toBe(1);
    fresh.dispatchEvent(new Event('error'));
    expect(off).toHaveBeenCalledWith('error', handler, true);
    expect(lease.state).toEqual({
      requested: true,
      effective: false,
      processedCount: 0,
      reason: 'load_failed',
    });
    expect(getImage().hasAttribute('loading')).toBe(false);
    expect(fresh.getAttribute('loading')).toBe('lazy');
    expect(lease.refresh(true, false).effective).toBe(false);
    lease.refresh(false, false);
    expect(lease.refresh(true, false).effective).toBe(true);
    fresh.dispatchEvent(new Event('error'));
    expect(lease.state.effective).toBe(true);
    lease.destroy();
    expect(off.mock.calls.filter(([event]) => event === 'error')).toHaveLength(2);
  });
  it.each(['eager', 'lazy'])('external writes win before queued mutation delivery: %s', (value) => {
    const img = getImage();
    expect(lease.refresh(true, false).effective).toBe(true);
    img.setAttribute('loading', value);
    lease.release();
    expect(img.getAttribute('loading')).toBe(value);
  });
  it('does not reacquire after an external removal or observer setup failure', async () => {
    const img = getImage();
    lease.refresh(true, false);
    img.removeAttribute('loading');
    await tick();
    expect(lease.state.reason).toBe('ownership_lost');
    lease.release();
    img.closest('#character_template')!.outerHTML = native;
    vi.spyOn(MutationObserver.prototype, 'observe').mockImplementation(() => {
      throw Error('blocked');
    });
    expect(lease.refresh(true, false).reason).toBe('unsupported');
    expect(getImage().hasAttribute('loading')).toBe(false);
  });
});
