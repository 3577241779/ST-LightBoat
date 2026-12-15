/**
 * 轻舟 (ST-LightBoat) Next 唯一入口。
 *
 * 硬规则：
 * 1. 顶层仅静态导入 safeMode.ts 与纯类型，严禁静态导入或顶层立即动态导入 Preact、createController 或业务引擎。
 * 2. URL 命中 ?qz_safe=1 时，冷启动仅动态加载极简恢复入口 safeEntry.ts，零业务模块评估。
 * 3. 单页严格单实例：在首次 await 之前同步注册 pagehide 失效与 BFCache 恢复，旧代次与旧清理句柄绝不干扰新实例（P1-11）。
 */
import { bootLightBoat, forced, recovery } from './kernel/safeMode';
import type { LightBoatController } from './types/contract';

interface BootRecord {
  readonly serial: number;
  readonly promise: Promise<() => void>;
  readonly abort: () => void;
}

const activeBoots = new WeakMap<Document, BootRecord>();
const pendingRestore = new WeakMap<Document, () => void>();
let globalBootSerial = 0;

function waitForDomReady(doc: Document): Promise<void> {
  if (doc.readyState !== 'loading' || !doc.defaultView) return Promise.resolve();
  return new Promise((resolve) => {
    doc.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
  });
}

function unwind(stack: Array<() => void>) {
  while (stack.length > 0) {
    try {
      stack.pop()?.();
    } catch {
      // 逆序回收过程中忽略单项清理异常，确保后续资源释放完成
    }
  }
}

export function startLightBoat(
  doc: Document = document,
  win: Window = window,
  search: string = win.location?.search ?? '',
): Promise<() => void> {
  const existing = activeBoots.get(doc);
  if (existing) return existing.promise;

  // 若先前有挂起的 pageshow 恢复监听，新的显式启动接管前先撤销旧监听
  pendingRestore.get(doc)?.();
  pendingRestore.delete(doc);

  const serial = ++globalBootSerial;
  let aborted = false;
  const resources: Array<() => void> = [];

  const isCurrent = () => !aborted && activeBoots.get(doc)?.serial === serial;

  const fullTeardown = () => {
    if (aborted) return;
    aborted = true;
    unwind(resources);
    if (activeBoots.get(doc)?.serial === serial) {
      activeBoots.delete(doc);
    }
  };

  // 在首次异步操作之前立即注册 pagehide：确保动态块加载挂起期间冻结也能即刻作废本代次（P1-11）
  const onPageHide = (e: PageTransitionEvent) => {
    if (!isCurrent()) return;
    if (e.persisted) {
      fullTeardown();
      const onPageShow = (ev: PageTransitionEvent) => {
        if (!ev.persisted) return;
        win.removeEventListener('pageshow', onPageShow);
        pendingRestore.delete(doc);
        void startLightBoat(doc, win, win.location?.search ?? '').catch(() => {});
      };
      win.addEventListener('pageshow', onPageShow);
      pendingRestore.set(doc, () => win.removeEventListener('pageshow', onPageShow));
    } else {
      pendingRestore.get(doc)?.();
      pendingRestore.delete(doc);
      fullTeardown();
    }
  };

  win.addEventListener('pagehide', onPageHide);
  resources.push(() => win.removeEventListener('pagehide', onPageHide));

  const boot = async (): Promise<() => void> => {
    try {
      // 路径 A：?qz_safe=1 冷启动强制安全直通（零 Preact、零业务块加载）
      if (forced(search) || forced(win.location?.search ?? '')) {
        await waitForDomReady(doc);
        if (!isCurrent()) return fullTeardown;
        const { mountColdSafeRecoveryCard } = await import('./ui/safeEntry');
        if (!isCurrent()) return fullTeardown;
        const unmountCard = mountColdSafeRecoveryCard(recovery, doc);
        resources.push(unmountCard);
        return fullTeardown;
      }

      // 路径 B：在业务块之前隔离持久直通与不可读配置。
      await waitForDomReady(doc);
      if (!isCurrent()) return fullTeardown;

      const { preflight } = await import('./adapters/st/preflight');
      if (!isCurrent()) return fullTeardown;
      const gate = await preflight(isCurrent);
      if (!isCurrent()) return fullTeardown;
      if (gate.kind !== 'normal') {
        const { mountColdSafeRecoveryCard } = await import('./ui/safeEntry');
        if (!isCurrent()) return fullTeardown;
        resources.push(mountColdSafeRecoveryCard(gate, doc));
        return fullTeardown;
      }

      const [{ createLiveHostBindings }, { mountLightBoatEntries, createEntryService }] =
        await Promise.all([import('./adapters/bootstrap1191'), import('./ui/mount')]);
      if (!isCurrent()) return fullTeardown;

      const booted = await bootLightBoat(
        async () => ({ host: await createLiveHostBindings(doc), document: doc }),
        search,
        () => isCurrent() && gate.current(),
      );

      if (!isCurrent()) {
        if ('destroy' in booted) booted.destroy();
        return fullTeardown;
      }

      if (!('subscribe' in booted)) {
        const { mountColdSafeRecoveryCard } = await import('./ui/safeEntry');
        if (!isCurrent()) return fullTeardown;
        const unmountCard = mountColdSafeRecoveryCard({
          kind: 'config_safe', getRecoveryInstructions: () => '启动期间配置或账户变动，请重载。',
        }, doc);
        resources.push(unmountCard);
        return fullTeardown;
      }

      const controller: LightBoatController = booted;
      resources.push(() => controller.destroy());

      const panel = createEntryService(controller, async () => {
        if (!isCurrent()) throw Error('stale');
        const { createShadowPanelHost } = await import('./ui/shadowHost');
        if (!isCurrent()) throw Error('stale');
        return createShadowPanelHost(controller, win, doc);
      });
      resources.push(() => panel.destroy());

      const entries = mountLightBoatEntries({ controller, panel, doc, win });
      resources.push(() => entries.unmount());

      return fullTeardown;
    } catch (err) {
      // 启动阶段任意步骤失败：逆序回收已创建资源，避免遗留半成品节点与监听（P1-11）
      fullTeardown();
      throw err;
    }
  };

  let bootPromise!: Promise<() => void>;
  const record: BootRecord = {
    serial,
    get promise() {
      return bootPromise;
    },
    abort: fullTeardown,
  };
  activeBoots.set(doc, record);
  bootPromise = boot();
  return bootPromise;
}

if (
  typeof window !== 'undefined' &&
  typeof document !== 'undefined' &&
  import.meta.env?.MODE !== 'test' &&
  !(globalThis as Record<string, unknown>)['__ST_LIGHTBOAT_DISABLE_AUTOBOOT__']
) {
  void startLightBoat(document, window).catch(() => {
    // 自动入口捕获异常，避免未处理 Promise 拒绝干扰宿主控制台
  });
}
