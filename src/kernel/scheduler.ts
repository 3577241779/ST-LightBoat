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
  schedule<T, U>(key: string, domain: Domain, read: () => T, compute: (t: T) => U, write: (u: U) => void) {
    if (this.dead) return;
    this.jobs.set(key, {
      valid: this.current(domain),
      read: () => {
        const input = read();
        return () => {
          const output = compute(input);
          return () => write(output);
        };
      },
    });
    this.cancel ??= this.request(() => {
      this.cancel = undefined;
      const jobs = [...this.jobs.values()];
      this.jobs.clear();
      const reads = jobs.filter((j) => j.valid()).map((j) => ({ valid: j.valid, compute: j.read() }));
      const writes = reads.filter((j) => j.valid()).map((j) => ({ valid: j.valid, write: j.compute() }));
      for (const job of writes) if (job.valid()) job.write();
    });
  }
  destroy() {
    this.dead = true;
    this.cancel?.();
    this.jobs.clear();
  }
}
