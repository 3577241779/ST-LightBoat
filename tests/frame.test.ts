import { expect, it, vi, afterEach } from 'vitest';
import { Scheduler, type Frame } from '../src/kernel/scheduler';
import { HeightCache } from '../src/engines/fluidity/pureTextRenderReduce';

const frames = () => {
  const queue = new Set<() => void>();
  const request: Frame = (fn) => {
    queue.add(fn);
    return () => queue.delete(fn);
  };
  return {
    request,
    tick: () => {
      for (const fn of [...queue]) {
        queue.delete(fn);
        fn();
      }
    },
  };
};
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it('同批读中切聊或计算中失效，后续旧任务连读/计算都不能执行', () => {
  const f = frames(),
    s = new Scheduler(f.request),
    trace: string[] = [];
  s.schedule(
    'r',
    'account',
    () => {
      s.invalidate('chat');
    },
    () => {
      s.invalidate('scan');
    },
    () => trace.push('kept'),
  );
  s.schedule(
    'c',
    'scan',
    () => trace.push('read'),
    () => trace.push('stale compute'),
    () => trace.push('bad'),
  );
  s.schedule(
    'n',
    'node',
    () => trace.push('stale read'),
    () => 0,
    () => trace.push('bad'),
  );
  f.tick();
  expect(trace).toEqual(['read', 'kept']);
});

it('三阶段局部异常不阻断其他模块，读中新增工作留到下一帧', () => {
  const f = frames(),
    s = new Scheduler(f.request),
    trace: string[] = [];
  const fail = () => {
    throw Error('broken');
  };
  s.schedule(
    'a',
    'chat',
    fail,
    () => 0,
    () => trace.push('bad'),
  );
  s.schedule(
    'b',
    'chat',
    () => 0,
    fail,
    () => trace.push('bad'),
  );
  s.schedule(
    'c',
    'chat',
    () => 0,
    () => 0,
    fail,
  );
  s.schedule(
    'd',
    'chat',
    () =>
      s.schedule(
        'e',
        'chat',
        () => true,
        () => true,
        () => trace.push('later'),
      ),
    () => 1,
    () => trace.push('ok'),
  );
  f.tick();
  expect(trace).toEqual(['ok']);
  f.tick();
  expect(trace).toEqual(['ok', 'later']);
});

it('同一消息仅切换 display_text 也不得复用旧排版', () => {
  const cache = new HeightCache(),
    node = document.createElement('div');
  const m = { mes: 'A', swipe_id: 0, extra: { display_text: 'x' } };
  cache.put(m, {
    node,
    swipeKey: 0,
    contentVersion: 'A',
    containerWidthPx: 100,
    typographyVersion: 1,
    heightPx: 30,
  });
  m.extra.display_text = 'long text';
  expect(cache.lookup(m, node, 100, 1)).toBeNull();
});

it('资源同名跨模块/阶段隔离，重复排队仅保留最新的整组读算写', () => {
  const f = frames(),
    s = new Scheduler(f.request),
    trace: string[] = [];
  for (const [module, phase, id] of [
    ['one', 'layout', 'old'],
    ['two', 'layout', 'two'],
    ['one', 'font', 'font'],
    ['one', 'layout', 'new'],
  ] as const) {
    s.schedule(
      { module, phase, resource: 'body' },
      'node',
      () => trace.push(id),
      () => 0,
      () => trace.push('w' + id),
    );
  }
  f.tick();
  expect(trace).toEqual(['new', 'two', 'font', 'wnew', 'wtwo', 'wfont']);
});
it('高度回用最多两种宽度，脱离同一渲染、字体、主题和布局代次均不可复用', () => {
  const cache = new HeightCache(),
    node = document.createElement('div'),
    m = { mes: 'A' };
  const revision = { render: 3, fonts: 4, theme: 5, layout: 6 };
  for (const w of [100, 200, 300]) {
    cache.put(m, {
      node,
      swipeKey: undefined,
      contentVersion: 'A',
      containerWidthPx: w,
      typographyVersion: 1,
      heightPx: w / 2,
      revision,
    });
  }
  expect(cache.lookup(m, node, 200, 1, revision)).toBe(100);
  expect(cache.lookup(m, node, 100, 1, revision)).toBeNull();
  for (const k of Object.keys(revision))
    expect(cache.lookup(m, node, 300, 1, { ...revision, [k]: 8 })).toBeNull();
});

it('精确观察合并同根同策略，解除某项订阅不误伤其他通道', async () => {
  const api = await import('../src/kernel/domObserverHub');
  const hub = new api.DomObserverHub();
  document.body.innerHTML = '<div id="chat"><div class="mes"><p></p></div></div>';
  const root = document.getElementById('chat')!,
    row = root.firstElementChild!;
  const first = vi.fn(),
    second = vi.fn(),
    layout = vi.fn();
  const release = hub.watch(root, 'classification', first);
  hub.watch(root, 'classification', second);
  hub.watch(root, 'layout', layout);
  row.setAttribute('is_system', 'true');
  release();
  await Promise.resolve();
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledTimes(1);
  row.firstElementChild!.append(document.createElement('button'));
  await Promise.resolve();
  expect(second).toHaveBeenCalledTimes(1);
  expect(layout).toHaveBeenCalledTimes(2);
  hub.destroy();
  row.setAttribute('is_system', 'false');
  await Promise.resolve();
  expect(second).toHaveBeenCalledTimes(1);
});

it('共享 RO 只取消已校准的目标，最后一个目标释放时才断开', async () => {
  const { DomObserverHub } = await import('../src/kernel/domObserverHub');
  let cb!: ResizeObserverCallback;
  const observed = new Set<Element>(),
    stopped = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(fn: ResizeObserverCallback) {
        cb = fn;
      }
      observe(el: Element) {
        observed.add(el);
      }
      unobserve(el: Element) {
        observed.delete(el);
      }
      disconnect() {
        stopped();
        observed.clear();
      }
    },
  );
  const hub = new DomObserverHub();
  document.body.innerHTML =
    '<div id="chat"><div class="mes"><div class="mes_text"></div><div class="mes_text"></div></div></div>';
  const [a, b] = document.querySelectorAll('.mes_text');
  const l1 = vi.fn(),
    l2 = vi.fn();
  const off = hub.measure(a!, l1);
  hub.measure(b!, l2);
  off();
  expect([...observed]).toEqual([b]);
  expect(stopped).not.toHaveBeenCalled();
  cb([{ target: a } as ResizeObserverEntry, { target: b } as ResizeObserverEntry], {} as ResizeObserver);
  expect(l1).not.toHaveBeenCalled();
  expect(l2).toHaveBeenCalledOnce();
  hub.destroy();
  expect(stopped).toHaveBeenCalledOnce();
});

it('定位抢占补楼，用户操作撤销过时期望，单帧只允许一次己方滚动', async () => {
  const { ScrollViewportArbiter } = await import('../src/kernel/scrollViewportArbiter');
  const f = frames(),
    s = new ScrollViewportArbiter(f.request),
    fn = vi.fn();
  const prepend = s.claim('prepend')!;
  expect(s.claim('prepend')).toBeNull();
  const locate = s.claim('locate')!;
  expect(prepend.current()).toBe(false);
  prepend.release();
  expect(locate.current()).toBe(true);
  expect(s.op).toBe('locate');
  s.user('reading');
  expect(locate.current()).toBe(false);
  expect(s.write(fn)).toBe(true);
  expect(s.write(fn)).toBe(false);
  f.tick();
  expect(s.write(fn)).toBe(true);
  expect(fn).toHaveBeenCalledTimes(2);
  s.destroy();
  expect(s.write(fn)).toBe(false);
});

import { fixture, business, state, msg } from './helpers';

async function indexed(n = 10) {
  const f = fixture();
  f.chat.splice(0, f.chat.length, ...Array.from({ length: n }, (_, i) => msg(i)));
  document.body.innerHTML = '<div id="sheld"><div id="chat"></div></div>';
  const root = document.getElementById('chat')!;
  root.getBoundingClientRect = () => new DOMRect(0, 0, 400, 500);
  let reads = 0,
    y = -1300,
    h = 80,
    io!: IntersectionObserverCallback,
    ro!: ResizeObserverCallback;
  const bodies = Array.from({ length: n }, (_, i) => {
    const row = document.createElement('div');
    row.className = 'mes';
    row.setAttribute('mesid', String(i));
    row.innerHTML = '<div class="mes_block"><div class="mes_text"><p>text</p></div></div>';
    root.append(row);
    const b = row.querySelector<HTMLElement>('.mes_text')!;
    b.getBoundingClientRect = () => {
      reads++;
      return new DOMRect(0, y, 400, h);
    };
    return b;
  });
  const sized = new Set<Element>();
  vi.stubGlobal('CSS', { supports: () => true });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(fn: ResizeObserverCallback) {
        ro = fn;
      }
      observe(node: Element) {
        sized.add(node);
      }
      unobserve(node: Element) {
        sized.delete(node);
      }
      disconnect() {
        sized.clear();
      }
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(fn: IntersectionObserverCallback) {
        io = fn;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const c = f.create({ document });
  await business(c).setFluidityEnabled(true);
  f.tick();
  const body = bodies[0]!;
  return {
    f,
    c,
    body,
    bodies,
    root,
    sized,
    reads: () => reads,
    move: (isIntersecting: boolean) => {
      y = isIntersecting ? 4 : -1300;
      const rect = body.getBoundingClientRect();
      io(
        [
          {
            target: body,
            isIntersecting,
            boundingClientRect: rect,
            intersectionRatio: Number(isIntersecting),
            rootBounds: root.getBoundingClientRect(),
            intersectionRect: rect,
            time: 0,
          },
        ],
        {} as IntersectionObserver,
      );
    },
    measure: (height: number) => {
      h = height;
      ro(
        [
          {
            target: body,
            contentRect: body.getBoundingClientRect(),
            borderBoxSize: [],
            contentBoxSize: [],
            devicePixelContentBoxSize: [],
          },
        ],
        {} as ResizeObserver,
      );
    },
  };
}
it('近屏先解除跳过再测量，拒绝零高，真实高度回填后只解除本项 RO', async () => {
  const s = await indexed();
  try {
    expect(s.body.style.contentVisibility).toBe('auto');
    expect(s.body.dataset['lbHeightSrc']).toBe('estimated');
    s.move(true);
    s.f.tick();
    await Promise.resolve();
    s.f.tick();
    expect(s.body.style.contentVisibility).toBe('');
    expect(s.sized.has(s.body)).toBe(true);
    s.measure(0);
    s.f.tick();
    expect(s.body.dataset['lbHeightSrc']).not.toBe('measured');
    s.measure(140);
    s.f.tick();
    expect(s.sized.has(s.body)).toBe(false);
    expect(s.sized.has(s.root)).toBe(true);
    expect(s.body.dataset['lbHeightSrc']).toBe('measured');
    s.move(false);
    s.f.tick();
    expect(s.body.style.containIntrinsicHeight).toContain('140px');
  } finally {
    s.c.destroy();
  }
  expect(s.body.dataset['lbHeightSrc']).toBeUndefined();
});
it('大页测量分帧限额，单楼改动只重算候选，删除后及时保护新尾部', async () => {
  const s = await indexed(120);
  try {
    expect(s.reads()).toBeLessThanOrEqual(48);
    for (let j = 0; j < 8; j++) s.f.tick();
    expect(state(s.c).fluidity.activelyManagedCount).toBe(116);
    await Promise.resolve();
    const before = s.reads();
    s.body.querySelector('p')!.textContent = 'changed';
    await Promise.resolve();
    s.f.tick();
    expect(s.reads() - before).toBeLessThan(10);
    s.root.lastElementChild!.remove();
    await Promise.resolve();
    expect(s.bodies[115]!.style.contentVisibility).toBe('');
    s.f.tick();
    expect(state(s.c).fluidity.activelyManagedCount).toBe(115);
  } finally {
    s.c.destroy();
  }
});

it('关闭减绘和字体后，挂载节点的 mesid 原位变化仍需立即更新导航索引', async () => {
  const f = fixture();
  document.body.innerHTML = '<div id="sheld"><div id="chat"><div class="mes" mesid="0"></div></div></div>';
  const c = f.create({ document });
  try {
    const cell = (id: number) => state(c).context.navigator.items.find((r) => r.originalIndex === id);
    expect(cell(0)).toMatchObject({ isMounted: true });
    document.querySelector('.mes')!.setAttribute('mesid', '1');
    await Promise.resolve();
    f.tick();
    expect(cell(0)).toMatchObject({ isMounted: false });
    expect(cell(1)).toMatchObject({ isMounted: true });
  } finally {
    c.destroy();
  }
});

it('卸载后同一目标被新 RO 订阅，已撤销观察器的排队回调不触发新订阅', async () => {
  const { DomObserverHub } = await import('../src/kernel/domObserverHub');
  const cbs: ResizeObserverCallback[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(fn: ResizeObserverCallback) {
        cbs.push(fn);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const hub = new DomObserverHub();
  document.body.innerHTML = '<div id="chat"></div>';
  const node = document.getElementById('chat')!;
  const fn = vi.fn();
  hub.measure(node, fn)();
  hub.measure(node, fn);
  cbs[0]!(
    [
      {
        target: node,
        contentRect: node.getBoundingClientRect(),
        contentBoxSize: [],
        borderBoxSize: [],
        devicePixelContentBoxSize: [],
      },
    ],
    {} as ResizeObserver,
  );
  expect(fn).not.toHaveBeenCalled();
  hub.destroy();
});
it('断连前同一批中移除 class 不得令旧消息逃脱解绑', async () => {
  const s = await indexed();
  try {
    const row = s.body.closest('.mes')!;
    row.remove();
    row.className = '';
    await Promise.resolve();
    expect(s.body.style.contentVisibility).toBe('');
  } finally {
    s.c.destroy();
  }
});

it('主动修改正文排版立即撤销旧的补楼锚点代次', async () => {
  const { ScrollViewportArbiter } = await import('../src/kernel/scrollViewportArbiter');
  const layout = vi.spyOn(ScrollViewportArbiter.prototype, 'layout');
  const s = await indexed();
  try {
    layout.mockClear();
    await business(s.c).setFluidityEnabled(false);
    expect(layout).toHaveBeenCalledOnce();
  } finally {
    s.c.destroy();
    layout.mockRestore();
  }
});
