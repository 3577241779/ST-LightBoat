export type Domain = 'account' | 'chat' | 'node' | 'scan';
type Job = { valid: () => boolean; read: () => () => () => void };
export type Frame = (fn: () => void) => () => void;
export const frame: Frame = (fn) => {
  if (typeof requestAnimationFrame === 'function') {
    const id = requestAnimationFrame(fn);
    return () => cancelAnimationFrame(id);
  }
  const id = setTimeout(fn, 16);
  return () => clearTimeout(id);
};

export interface FrameKey {
  readonly module: string;
  readonly phase: string;
  readonly resource: string;
}

type Step<T> = { valid: () => boolean; run: () => T };

// 每次执行前检查，上一项可能同步切聊、改配置或销毁整个控制器。
function advance<T>(steps: Step<() => T>[]): Step<T>[] {
  const next: Step<T>[] = [];
  for (const step of steps) {
    try {
      if (step.valid()) next.push({ valid: step.valid, run: step.run() });
    } catch {
      // 单项失败只丢弃自身后续阶段。
    }
  }
  return next;
}

export class Scheduler {
  private versions = { account: 0, chat: 0, node: 0, scan: 0 };
  private jobs = new Map<string, Job>();
  private cancel: (() => void) | undefined;
  private dead = false;
  constructor(private request: Frame = frame) {}
  current(domain: Domain) {
    const version = this.versions[domain];
    return () => !this.dead && version === this.versions[domain];
  }
  invalidate(domain: Domain) {
    this.versions[domain]++;
    if (domain === 'chat') this.versions.node++;
  }
  schedule<T, U, W>(
    key: string | FrameKey,
    domain: Domain,
    read: () => T,
    compute: (t: T) => U,
    write: ((u: U) => W) & ([W] extends [never] ? unknown : W extends PromiseLike<unknown> ? never : unknown),
  ) {
    if (this.dead) return;
    const { module, phase, resource } =
      typeof key === 'string' ? { module: 'v1', phase: 'frame', resource: key } : key;
    const id = JSON.stringify([module, phase, resource, domain, this.versions[domain]]);
    this.jobs.set(id, {
      valid: this.current(domain),
      read: () => {
        const input = read();
        return () => {
          const output = compute(input);
          return () => {
            write(output);
          };
        };
      },
    });
    this.cancel ??= this.request(() => {
      this.cancel = undefined;
      const jobs = Array.from(this.jobs.values(), ({ valid, read }) => ({ valid, run: read }));
      this.jobs.clear();
      for (const write of advance(advance(jobs))) {
        try {
          if (write.valid()) write.run();
        } catch {
          // 写入失败不能阻塞同帧其他模块的清理。
        }
      }
    });
  }
  destroy() {
    this.dead = true;
    this.cancel?.();
    this.jobs.clear();
  }
}
