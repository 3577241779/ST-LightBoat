import { afterEach, expect, it, vi } from 'vitest';
import { ScrollViewportArbiter } from '../src/kernel/scrollViewportArbiter';
import type { HistoryPort, HistoryState, TruncationState } from '../src/types/historyPorts';
import { mountHistory } from '../src/adapters/st/historyBridge';
import { mountTruncation } from '../src/adapters/st/truncationBridge';
import { chooseBatch } from '../src/modules/perf/longChatEngine';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function history(auto = false) {
  document.body.innerHTML = '<div id="sheld"><div id="chat"><div id="show_more_messages"></div></div></div>';
  const root = document.getElementById('chat')!;
  root.getBoundingClientRect = () => new DOMRect(0, 0, 400, 600);
  const button = root.firstElementChild!;
  let y = 10;
  const add = (id: number) => {
    const row = document.createElement('div');
    row.className = 'mes';
    row.setAttribute('mesid', String(id));
    row.getBoundingClientRect = () => new DOMRect(0, y, 400, 50);
    button.after(row);
  };
  add(100);
  const trace: HistoryState[] = [],
    calls: number[] = [];
  let end!: () => void;
  let enabled = true;
  const pending = new Set<() => void>();
  const frame = (cb: () => void) => {
    pending.add(cb);
    return () => pending.delete(cb);
  };
  const tick = async () => {
    for (const fn of [...pending]) {
      pending.delete(fn);
      fn();
    }
    for (let i = 0; i < 6; i++) await Promise.resolve();
  };
  const arbiter = new ScrollViewportArbiter(frame);
  const port: HistoryPort = {
    document,
    frame,
    arbiter,
    root: () => root,
    valid: () => enabled,
    canLoad: () => true,
    auto,
    pageSize: () => 6,
    emit: (s) => trace.push(s),
    more(count) {
      calls.push(count);
      const first = Number(root.querySelector('.mes')!.getAttribute('mesid'));
      for (let j = 1; j <= count; j++) add(first - j);
      root.scrollTop = 40; // ST 已补偿 40px
      y += 7; // 剩余 7px
      return new Promise<void>((done) => {
        end = done;
      });
    },
  };
  return {
    port,
    root,
    trace,
    calls,
    tick,
    pending,
    add,
    arbiter,
    invalidate: () => {
      enabled = false;
    },
    release: () => end(),
  };
}

it('单飞且只补原锚点残差，不重复滚动、不向 ST 重发 MORE', async () => {
  const h = history(),
    api = mountHistory(h.port);
  const promise = api.loadMore(6);
  expect(await api.loadMore(6)).toBe(false);
  expect(h.calls).toEqual([6]);
  expect(h.root.scrollTop).toBe(40);
  h.release();
  await h.tick();
  await h.tick();
  expect(await promise).toBe(true);
  expect(h.root.scrollTop).toBe(47);
  expect(h.trace.at(-1)).toMatchObject({ phase: 'idle', loaded: 6 });
  api.dispose();
  h.arbiter.destroy();
  expect(h.pending.size).toBe(0);
});

it.each(['user', 'foreign', 'changed', 'root', 'unmount', 'locate'])(
  '补楼中发生 %s 不补偿、不再发下一批',
  async (kind) => {
    const h = history(),
      api = mountHistory(h.port);
    const promise = api.loadMore(60);
    if (kind === 'user') h.root.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));
    if (kind === 'foreign') h.add(1);
    if (kind === 'changed') h.invalidate();
    if (kind === 'root') h.root.remove();
    if (kind === 'unmount') api.dispose();
    if (kind === 'locate') h.arbiter.claim('locate');
    h.release();
    await h.tick();
    await h.tick();
    expect(await promise).toBe(false);
    expect(h.root.scrollTop).toBe(40);
    expect(h.calls.length).toBe(1);
    api.dispose();
    h.arbiter.destroy();
  },
);

it('跨重挂仍受真实在途调用互斥，迟到结果不得归给新模块', async () => {
  const h = history(),
    api = mountHistory(h.port);
  const old = api.loadMore(4);
  api.dispose();
  const next = mountHistory(h.port);
  expect(await next.loadMore(4)).toBe(false);
  h.release();
  await h.tick();
  expect(await old).toBe(false);
  expect(h.calls).toEqual([4]);
  next.dispose();
  h.arbiter.destroy();
});

it('高耗时或丢帧时减批，超总预算或最小批无改善回原生剩余单批', () => {
  const decide = (ms: number, gap: number, total: number, size: number = 12) =>
    chooseBatch(40, { ms, gap, total, size, budget: 300 });
  expect(decide(60, 30, 80)).toBe(6);
  expect(decide(7, 67, 130, 6)).toBe(3);
  expect(decide(2, 16, 320, 3)).toBe(40);
  expect(decide(45, 68, 160, 3)).toBe(40);
  expect(decide(2, 16, 20, 6)).toBe(12);
});
it('竞争者、重复 show_more 或未知能力均不调用宿主', async () => {
  const h = history(),
    api = mountHistory(h.port);
  vi.stubGlobal('__stChatRenderOptimizerLoaded', true);
  expect(await api.loadMore(5)).toBe(false);
  vi.unstubAllGlobals();
  document.body.insertAdjacentHTML('beforeend', '<div id="show_more_messages"></div>');
  expect(await api.loadMore(5)).toBe(false);
  document.body.lastElementChild!.remove();
  const bad = mountHistory({ ...h.port, more: undefined });
  expect(await bad.loadMore(5)).toBe(false);
  expect(h.calls).toEqual([]);
  api.dispose();
  bad.dispose();
  h.arbiter.destroy();
});
it('正式仲裁已确认当前模块未占用，不访问同名弱标志 getter', async () => {
  const h = history(),
    get = vi.fn(() => true);
  Object.defineProperty(document.defaultView!, '__stChatRenderOptimizerLoaded', { get, configurable: true });
  try {
    const api = mountHistory({ ...h.port, competing: () => false });
    expect(get).not.toHaveBeenCalled();
    api.dispose();
  } finally {
    Reflect.deleteProperty(document.defaultView!, '__stChatRenderOptimizerLoaded');
    h.arbiter.destroy();
  }
});

it('向上进入触发带仅预载一页，仍留在带内不连发，正常按钮点击不劫持', async () => {
  const h = history(true);
  h.root.scrollTop = 600;
  const api = mountHistory(h.port);
  const go = (y: number) => {
    h.root.scrollTop = y;
    h.root.dispatchEvent(new Event('scroll'));
  };
  h.root.firstElementChild!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(h.calls).toEqual([]);
  go(350);
  await h.tick();
  expect(h.calls).toEqual([6]);
  h.release();
  await h.tick();
  await h.tick();
  go(15);
  await h.tick();
  expect(h.calls).toEqual([6]);
  api.dispose();
  h.arbiter.destroy();
});

function controls() {
  document.body.innerHTML =
    '<input type="range" id="chat_truncation" min="0" max="1000" step="5" value="100"><input type="number" id="chat_truncation_counter" min="0" max="1000" step="5" value="100">';
  const slider = document.querySelector('input')!,
    counter = document.querySelectorAll('input')[1]!;
  const trace: TruncationState[] = [],
    writes: number[] = [];
  let count = 100,
    current = true;
  slider.addEventListener('input', () => {
    count = Number(slider.value);
    counter.value = slider.value;
    writes.push(count);
  });
  const api = mountTruncation({
    document,
    account: 'alice',
    read: () => count,
    valid: () => current,
    emit: (s) => trace.push(s),
  });
  return {
    api,
    trace,
    writes,
    slider,
    counter,
    drift: () => {
      count = 30;
    },
    stale: () => {
      current = false;
    },
  };
}
it('首屏只在明确请求时走一次原生 input，卸载只还自己的值', () => {
  const h = controls();
  for (const n of [-1, NaN, Infinity, 0, 43, 1005]) expect(h.api.apply(n)).toBe(false);
  expect(h.writes).toEqual([]);
  expect(h.api.apply(35)).toBe(true);
  expect(h.trace.at(-1)).toMatchObject({ phase: 'owned', previous: 100, applied: 35 });
  expect(h.api.apply(35)).toBe(true);
  expect(h.writes).toEqual([35]);
  expect(h.api.release()).toBe(true);
  h.api.dispose();
  expect(h.writes).toEqual([35, 100]);
});
it.each(['slider', 'counter', 'same', 'model', 'account', 'duplicate'])(
  '出现 %s 改动后关闭绝不覆盖新值',
  (kind) => {
    const h = controls();
    expect(h.api.apply(40)).toBe(true);
    if (kind === 'slider') h.slider.value = '25';
    if (kind === 'counter') h.counter.value = '25';
    if (kind === 'same') h.counter.dispatchEvent(new Event('input', { bubbles: true }));
    if (kind === 'model') h.drift();
    if (kind === 'account') h.stale();
    if (kind === 'duplicate') document.body.append(h.slider.cloneNode());
    expect(h.api.release()).toBe(false);
    h.api.dispose();
    expect(h.writes).toEqual([40]);
  },
);

it('卸载立即撤权，宿主 Promise 悬挂不拖住 UI 且重挂继续拒绝重发，迟到结果只开闸', async () => {
  const h = history(),
    api = mountHistory(h.port),
    pending = api.loadMore(10);
  api.dispose();
  await h.tick();
  const done = await Promise.race([pending, Promise.resolve('hanging')]);
  expect(done).toBe(false);
  expect(h.arbiter.op).toBe('idle');
  const another = mountHistory(h.port);
  expect(await another.loadMore(10)).toBe(false);
  h.release();
  await h.tick();
  const second = another.loadMore(6);
  h.release();
  await h.tick();
  await h.tick();
  expect(await second).toBe(true);
  another.dispose();
  h.arbiter.destroy();
});
it('宿主拒绝不重试、还原滚动样式、可重新手动操作', async () => {
  const h = history();
  h.root.style.setProperty('overflow-anchor', 'auto');
  const api = mountHistory({ ...h.port, more: () => Promise.reject(Error('host')) });
  expect(await api.loadMore(6)).toBe(false);
  expect(h.trace.at(-1)).toMatchObject({ phase: 'faulted', reason: 'host_error' });
  expect(h.root.style.getPropertyValue('overflow-anchor')).toBe('auto');
  api.dispose();
  const second = mountHistory(h.port),
    next = second.loadMore(5);
  h.release();
  await h.tick();
  await h.tick();
  expect(await next).toBe(true);
  second.dispose();
  h.arbiter.destroy();
});
it('同索引节点未动但消息对象被换，绝不强写残差', async () => {
  const h = history();
  let token = {};
  const api = mountHistory({ ...h.port, message: () => token });
  const pending = api.loadMore(6);
  token = {};
  h.release();
  await h.tick();
  await h.tick();
  expect(await pending).toBe(false);
  expect(h.root.scrollTop).toBe(40);
  api.dispose();
  h.arbiter.destroy();
});
it('首屏漂移无原生事件时只放权，用户 ABA 恢复相同数值后也不再拥有', () => {
  vi.useFakeTimers();
  const h = controls();
  h.api.apply(35);
  h.drift();
  vi.advanceTimersByTime(501);
  expect(h.trace.at(-1)).toMatchObject({ phase: 'released', reason: 'external' });
  h.slider.dispatchEvent(new Event('input', { bubbles: true }));
  expect(h.api.release()).toBe(false);
  expect(h.writes).toEqual([35, 35]);
  h.api.dispose();
  expect(vi.getTimerCount()).toBe(0);
});

it('首屏设置未获原生 input 接管时，撤回己方滑块上的孤立修改', () => {
  const { api, slider } = (() => {
    const h = controls();
    h.api.dispose();
    const fresh = h.slider.cloneNode() as HTMLInputElement;
    h.slider.replaceWith(fresh);
    const api = mountTruncation({
      document,
      account: 'alice',
      valid: () => true,
      read: () => 100,
      emit: () => {},
    });
    return { api, slider: fresh };
  })();
  expect(api.apply(55)).toBe(false);
  expect(slider.value).toBe('100');
  api.dispose();
});

it('移动端短首屏一开始即位于 400px 内，首个上滑仍可触发一次', async () => {
  const h = history(true);
  h.root.scrollTop = 300;
  const api = mountHistory(h.port);
  h.root.scrollTop = 225;
  h.root.dispatchEvent(new Event('scroll'));
  expect(h.calls).toEqual([6]);
  h.release();
  await h.tick();
  await h.tick();
  api.dispose();
  h.arbiter.destroy();
});

it('根重挂后延迟的宿主失败不污染新实例和样式', async () => {
  const h = history();
  let reject!: () => void;
  const task = new Promise<void>((_, bad) => {
    reject = () => bad(Error('late'));
  });
  const api = mountHistory({ ...h.port, more: () => task });
  const work = api.loadMore(9);
  h.root.style.setProperty('overflow-anchor', 'auto', 'important');
  api.dispose();
  await h.tick();
  const n = h.trace.length;
  reject();
  await h.tick();
  expect(await work).toBe(false);
  expect(h.trace).toHaveLength(n);
  expect(h.root.style.getPropertyValue('overflow-anchor')).toBe('auto');
  expect(h.root.style.getPropertyPriority('overflow-anchor')).toBe('important');
  h.arbiter.destroy();
});
