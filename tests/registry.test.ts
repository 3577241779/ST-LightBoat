import { describe, it, expect, vi } from 'vitest';
import { fixture, deferred } from './helpers';
import type { ModuleId, Stamp } from '../src/types/perfPorts';

const stamp: Stamp = { documentEpoch: 1, accountEpoch: 1, loadEpoch: 0, configRev: 0, moduleEpoch: 0 };
const defs = (id: ModuleId, deps: ModuleId[] = []) => ({
  id,
  dependencies: deps,
  load: async () => () => {},
});
describe('M1a 资源与模块图', () => {
  it('逆序释放、异常隔离、迟到登记及注销幂等', async () => {
    const { Scope } = await import('../src/kernel/disposables');
    const root = new Scope(stamp),
      log: number[] = [];
    root.defer(() => {
      log.push(1);
    });
    const child = root.child(stamp);
    child.defer(() => {
      log.push(2);
      throw Error('x');
    });
    child.defer(() => {
      log.push(3);
    });
    const done = root.close();
    expect(child.signal.aborted).toBe(true);
    root.defer(() => {
      log.push(4);
    });
    await done;
    await root.close();
    expect(log).toEqual([3, 2, 1, 4]);
  });
  it('拒绝缺失、重复、循环依赖，错误时不执行工厂', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    for (const specs of [
      [defs('stream', ['history'])],
      [defs('cards'), defs('cards')],
      [defs('cards', ['stream']), defs('stream', ['cards'])],
    ]) {
      expect(() => new ModuleRegistry(specs)).toThrow();
    }
  });
  it('新请求在 import 途中撤权，旧 loader 不得发布或挂载', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    const started = deferred<void>(),
      late = deferred<() => void>(),
      mount = vi.fn();
    const reg = new ModuleRegistry([
      {
        id: 'stream',
        load: () => {
          started.resolve();
          return late.promise;
        },
      },
    ]);
    const first = reg.reconcile(new Map([['stream', stamp]]));
    await started.promise;
    const second = reg.reconcile(new Map());
    late.resolve(mount);
    await Promise.all([first, second]);
    expect(mount).not.toHaveBeenCalled();
    expect(reg.phase('stream')).toBe('off');
    await reg.destroy();
  });
  it('挂载半途失败立即释放，依赖共用一次且先撤下游', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    const log: string[] = [];
    const reg = new ModuleRegistry([
      {
        id: 'history',
        load: async () => (s) => {
          log.push('base');
          s.defer(() => {
            log.push('base-');
          });
        },
      },
      {
        id: 'cards',
        dependencies: ['history'],
        load: async () => (s) => {
          s.defer(() => {
            log.push('cards-');
          });
          throw Error('x');
        },
      },
      {
        id: 'stream',
        dependencies: ['history'],
        load: async () => (s) => {
          s.defer(() => {
            log.push('stream-');
          });
        },
      },
    ]);
    await reg.reconcile(
      new Map([
        ['stream', stamp],
        ['cards', stamp],
      ]),
    );
    expect(reg.phase('cards')).toBe('faulted');
    expect(reg.phase('stream')).toBe('active');
    expect(log).toEqual(['base', 'cards-']);
    await reg.destroy();
    expect(log).toEqual(['base', 'cards-', 'stream-', 'base-']);
  });
  it('异步 mount 内已取得的写权必须在 destroy 返回前同步释放', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    const started = deferred<void>(),
      done = deferred<void>(),
      off = vi.fn();
    const reg = new ModuleRegistry([
      {
        id: 'cards',
        load: async () => async (s) => {
          s.defer(off);
          started.resolve();
          await done.promise;
        },
      },
    ]);
    const task = reg.reconcile(new Map([['cards', stamp]]));
    await started.promise;
    const close = reg.destroy();
    expect(off).toHaveBeenCalledTimes(1);
    done.resolve();
    await Promise.all([task, close]);
    expect(reg.phase('cards')).toBe('off');
  });
  it('首次打开动态载入合并，关窗令迟到的面板无效，旧入口不能跨安全直通', async () => {
    const { createEntryService } = await import('../src/core/entryService');
    const c = fixture().create();
    const pending = deferred<void>(),
      panel = { open: vi.fn(), close: vi.fn(), destroy: vi.fn() };
    const load = vi.fn(async () => {
      await pending.promise;
      return panel;
    });
    const service = createEntryService(c, load);
    expect(load).not.toHaveBeenCalled();
    const one = service.openPanel(),
      two = service.openPanel();
    service.closePanel();
    pending.resolve();
    expect(await Promise.all([one, two])).toEqual([false, false]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(panel.open).not.toHaveBeenCalled();
    expect(panel.destroy).toHaveBeenCalledTimes(1);
    await service.openPanel();
    expect(panel.open).toHaveBeenCalledTimes(1);
    await service.enterSafeMode();
    expect(await service.openPanel()).toBe(false);
    service.destroy();
    c.destroy();
  });
});

describe('故障隔离与重入', () => {
  it('相同 stamp 的失败不因不相关配置/页面变化自动重试，新代次可恢复', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    let count = 0;
    const reg = new ModuleRegistry([
      {
        id: 'history',
        load: async () => {
          if (++count === 1) throw Error('chunk missing');
          return () => {};
        },
      },
    ]);
    const first = new Map<ModuleId, Stamp>([['history', stamp]]);
    await reg.reconcile(first);
    expect(reg.phase('history')).toBe('faulted');
    await reg.reconcile(first);
    expect(count).toBe(1);
    expect(reg.phase('history')).toBe('faulted');
    await reg.reconcile(new Map([['history', { ...stamp, loadEpoch: 2 }]]));
    expect(count).toBe(2);
    expect(reg.phase('history')).toBe('active');
    await reg.destroy();
  });
  it('旧代次释放失败拒绝同页面再取得相同能力，不连带熔断独立模块', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    const mount = vi.fn();
    const reg = new ModuleRegistry([
      {
        id: 'cards',
        load: async () => (scope) => {
          mount();
          scope.defer(async () => {
            throw Error('release');
          });
        },
      },
      defs('history'),
    ]);
    await reg.reconcile(new Map([['cards', stamp]]));
    await reg.reconcile(
      new Map([
        ['cards', { ...stamp, configRev: 1 }],
        ['history', stamp],
      ]),
    );
    expect(mount).toHaveBeenCalledTimes(1);
    expect(reg.phase('cards')).toBe('faulted');
    expect(reg.phase('history')).toBe('active');
    await reg.destroy();
  });
  it('上游替换时下游必须先断开并换代，失效的 scope 不能复用', async () => {
    const { ModuleRegistry } = await import('../src/kernel/moduleRegistry');
    const log: string[] = [];
    const reg = new ModuleRegistry(
      (['history', 'effects'] as const).map((id) => ({
        id,
        dependencies: id === 'history' ? [] : ['history' as const],
        load: async () => (scope) => {
          log.push(id + scope.stamp.moduleEpoch);
          scope.defer(() => {
            log.push('-' + id);
          });
        },
      })),
    );
    await reg.reconcile(new Map([['effects', stamp]]));
    await reg.reconcile(
      new Map([
        ['effects', stamp],
        ['history', { ...stamp, configRev: 1 }],
      ]),
    );
    expect(log).toEqual(['history1', 'effects2', '-effects', '-history', 'history3', 'effects4']);
    await reg.destroy();
  });
});

it('入口如实报告 panel 拒绝打开，销毁后摘要停止分发', async () => {
  const { createEntryService } = await import('../src/core/entryService');
  const c = fixture().create(),
    summary = vi.fn();
  const service = createEntryService(c, async () => ({
    open: vi.fn(),
    close: vi.fn(),
    destroy: vi.fn(),
    isOpen: () => false,
  }));
  const off = service.subscribeEntrySummary(summary);
  expect(await service.openPanel()).toBe(false);
  const n = summary.mock.calls.length;
  service.destroy();
  if (c.mode === 'normal') await c.actions.setThemeMode('warm');
  expect(summary).toHaveBeenCalledTimes(n);
  off();
  c.destroy();
});
