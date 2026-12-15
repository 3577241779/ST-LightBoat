import type { Stamp } from '../types/perfPorts';

export type Release = () => void | Promise<unknown>;
/** 同步撤权和发起清理，不让慢清理阻塞下一项。close 可等待回执。 */
export class Scope {
  private controller = new AbortController();
  readonly signal = this.controller.signal;
  private stack = new Set<Release>();
  private closing?: Promise<boolean>;
  private unlink?: () => void;
  readonly stamp: Stamp;
  constructor(stamp: Stamp) {
    this.stamp = Object.freeze({ ...stamp });
  }
  child(stamp: Stamp) {
    const child = new Scope(stamp);
    child.unlink = this.defer(() => child.close());
    return child;
  }
  defer(fn: Release) {
    if (this.signal.aborted) {
      try {
        void Promise.resolve(fn()).catch(() => {});
      } catch {
        /* 已失效，不能再接纳资源 */
      }
    } else this.stack.add(fn);
    return () => {
      this.stack.delete(fn);
    };
  }
  close(): Promise<boolean> {
    if (this.closing) return this.closing;
    let finish!: (ok: boolean) => void;
    this.closing = new Promise((done) => {
      finish = done;
    });
    this.unlink?.();
    this.controller.abort();
    const stack = [...this.stack].reverse();
    this.stack.clear();
    const settled = stack.map(async (fn) => {
      try {
        return (await fn()) !== false;
      } catch {
        return false;
      }
    });
    void Promise.all(settled).then((ok) => finish(ok.every(Boolean)));
    return this.closing;
  }
}
