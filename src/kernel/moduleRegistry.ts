import { Scope } from './disposables';
import type { ModuleId, ModulePhase, ModuleReason, Stamp } from '../types/perfPorts';

type Mount = (scope: Scope) => void | Promise<void>;
export interface ModuleDefinition {
  readonly id: ModuleId;
  readonly dependencies?: readonly ModuleId[];
  /** 加载器只返回挂载函数。导入代码顶层没有订阅或写入。 */
  load(): Promise<Mount>;
}
type Listener = (id: ModuleId, phase: ModulePhase, reason: ModuleReason | null) => void;
type Slot = { scope: Scope; request: Stamp };

export class ModuleRegistry {
  private defs = new Map<ModuleId, ModuleDefinition>();
  private order: ModuleId[] = [];
  private slots = new Map<ModuleId, Slot>();
  private phases = new Map<ModuleId, ModulePhase>();
  private target = new Map<ModuleId, Stamp>();
  private chain = Promise.resolve();
  private draining = new Set<Promise<void>>();
  // 同一失败请求不随无关 DOM 变化重试；归还失败时本实例放弃该能力。
  private failed = new Map<ModuleId, Stamp>();
  private unsafe = new Set<ModuleId>();
  private dead = false;
  private serial = 0;
  constructor(
    definitions: readonly ModuleDefinition[],
    private notify: Listener = () => {},
  ) {
    for (const def of definitions) {
      if (this.defs.has(def.id)) throw Error('duplicate module');
      this.defs.set(def.id, { ...def, dependencies: [...(def.dependencies ?? [])] });
    }
    const stack = new Set<ModuleId>();
    const visit = (id: ModuleId) => {
      if (this.order.includes(id)) return;
      if (stack.has(id)) throw Error('cyclic dependency');
      const spec = this.defs.get(id);
      if (!spec) throw Error('missing dependency');
      stack.add(id);
      spec.dependencies?.forEach(visit);
      stack.delete(id);
      this.order.push(id);
    };
    this.defs.forEach((spec) => visit(spec.id));
  }
  phase(id: ModuleId): ModulePhase {
    return this.phases.get(id) ?? 'off';
  }
  private set(id: ModuleId, phase: ModulePhase, reason: ModuleReason | null = null) {
    this.phases.set(id, phase);
    try {
      this.notify(id, phase, reason);
    } catch {
      /* 消费者不能阻断撤权 */
    }
  }
  private drain(id: ModuleId, fault = false) {
    const slot = this.slots.get(id);
    if (!slot) return;
    this.slots.delete(id);
    const result = slot.scope.close();
    const wait = result.then((ok) => {
      this.draining.delete(wait);
      if (!ok) this.unsafe.add(id);
      if (fault) this.failed.set(id, slot.request);
      if (!this.slots.has(id)) {
        if (!ok || fault) this.set(id, 'faulted', !ok ? 'cleanup_failed' : 'mount_failed');
        else this.set(id, 'off');
      }
    });
    this.draining.add(wait);
    this.set(id, 'draining');
  }
  /** 同一请求复用同一不可变 stamp。替换只撤失效子图，不把主题更新变成整页重挂。 */
  reconcile(requests: ReadonlyMap<ModuleId, Stamp>): Promise<void> {
    if (this.dead) return this.chain;
    const next = new Map(requests);
    for (const [id, request] of next) {
      const spec = this.defs.get(id);
      if (!spec) throw Error('unknown module');
      for (const dep of spec.dependencies ?? [])
        if (!next.has(dep)) next.set(dep, this.target.get(dep) ?? request);
    }
    this.target = next;
    const changed = new Set<ModuleId>();
    for (const id of this.order) {
      if (
        this.slots.get(id)?.request !== next.get(id) ||
        this.defs.get(id)?.dependencies?.some((dep) => changed.has(dep))
      )
        changed.add(id);
    }
    for (const id of [...this.order].reverse()) {
      if (changed.has(id)) this.drain(id);
      if (!next.has(id)) this.failed.delete(id);
      if (!next.has(id) && this.phase(id) === 'faulted') this.set(id, 'off');
    }
    const run = async () => {
      await Promise.all(this.draining);
      for (const id of this.order) {
        if (this.dead || next !== this.target) return;
        const request = next.get(id);
        if (!request || this.slots.has(id)) continue;
        if (this.unsafe.has(id)) {
          this.set(id, 'faulted', 'cleanup_failed');
          continue;
        }
        if (this.failed.get(id) === request) {
          this.set(id, 'faulted', 'mount_failed');
          continue;
        }
        this.failed.delete(id);
        const def = this.defs.get(id)!;
        if (def.dependencies?.some((dep) => this.phase(dep) !== 'active')) {
          this.set(id, 'faulted', 'dependency');
          continue;
        }
        const scope = new Scope({ ...request, moduleEpoch: ++this.serial });
        const slot = { scope, request };
        this.slots.set(id, slot);
        const valid = () =>
          !this.dead &&
          !scope.signal.aborted &&
          this.slots.get(id) === slot &&
          this.target.get(id) === request;
        try {
          this.set(id, 'loading');
          if (!valid()) continue;
          const mount = await def.load();
          if (!valid()) continue;
          this.set(id, 'mounting');
          if (!valid()) continue;
          await mount(scope);
          if (valid()) this.set(id, 'active');
        } catch {
          if (valid()) this.drain(id, true);
        }
      }
      await Promise.all(this.draining);
    };
    this.chain = this.chain.then(run, run);
    return this.chain;
  }
  destroy() {
    this.dead = true;
    this.target.clear();
    for (const id of [...this.order].reverse()) this.drain(id);
    return Promise.all(this.draining).then(() => {});
  }
}
