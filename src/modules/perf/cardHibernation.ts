import type { CardOwner, CardTarget, MotionReason, PauseAck } from '../../types/motionPorts';
import { record } from '../../kernel/results';

type Phase = 'active' | 'eligible' | 'covered' | 'suspended' | 'released' | 'waking';
export interface PreparedLease {
  readonly resourceKey: string;
  readonly width: number;
  readonly height: number;
  commitRelease(target: CardTarget): boolean;
  resume(): boolean;
}
export interface Retrievable {
  prepare(target: CardTarget, signal: AbortSignal): Promise<PreparedLease | null>;
}
export function sameTarget(a: CardTarget, b: CardTarget | null): boolean {
  return (
    !!b &&
    a.stamp.documentEpoch === b.stamp.documentEpoch &&
    a.stamp.accountEpoch === b.stamp.accountEpoch &&
    a.stamp.loadEpoch === b.stamp.loadEpoch &&
    a.stamp.configRev === b.stamp.configRev &&
    a.stamp.moduleEpoch === b.stamp.moduleEpoch &&
    a.messageHandle === b.messageHandle &&
    a.sourceIndex === b.sourceIndex &&
    a.swipeId === b.swipeId &&
    a.contentRev === b.contentRev &&
    a.nodeRev === b.nodeRev
  );
}
const token = /^[a-zA-Z0-9_.:-]{1,96}$/;
function acknowledge(value: unknown): value is PauseAck {
  if (!record(value)) return false;
  const jobs = value['stopped'];
  return (
    value['ack'] === true &&
    typeof value['ticket'] === 'string' &&
    token.test(value['ticket']) &&
    Array.isArray(jobs) &&
    jobs.length > 0 &&
    jobs.length <= 16 &&
    Array.from(jobs).every((x) => typeof x === 'string' && token.test(x))
  );
}

/** 取消和超时都能释放调用方，不能等待失联的所有者。 */
function bounded<T>(work: Promise<T>, signal: AbortSignal, limit = 750): Promise<T | null> {
  return new Promise((resolve) => {
    const finish = (out: T | null) => {
      signal.removeEventListener('abort', cancel);
      clearTimeout(timer);
      resolve(out);
    };
    const cancel = () => finish(null);
    const timer = setTimeout(cancel, limit);
    signal.addEventListener('abort', cancel, { once: true });
    work.then(finish, cancel);
    if (signal.aborted) cancel();
  });
}

async function restore(owner: CardOwner, ticket: string, target: CardTarget): Promise<boolean> {
  const cleanup = new AbortController();
  try {
    return (await bounded(owner.resume(ticket, target, cleanup.signal), cleanup.signal)) === true;
  } catch {
    return false;
  } finally {
    cleanup.abort();
  }
}

/** 只保留旧所有者及原标量目标。迟到的 ACK 不能借助新楼层或新配置恢复。 */
function request(owner: CardOwner, target: CardTarget, signal: AbortSignal) {
  let ticket: string | null = null;
  let returning: Promise<boolean> | null = null;
  let discarded = false;
  const back = () => {
    discarded = true;
    if (!ticket) return Promise.resolve(true);
    return (returning ??= restore(owner, ticket, target));
  };
  const reply = owner.prepare(target, signal).then((value) => {
    if (!acknowledge(value)) return null;
    ticket = value.ticket;
    if (signal.aborted || discarded) {
      void back();
      return null;
    }
    return back;
  });
  // ACK 的 .then 与 bounded 的 .then 之间也可能同步撤权，不能只依赖竞速的返回值。
  return { reply, discard: back };
}

/** 每个实例对应一份 Target。媒体释放的唯一提交路径不接收 DOM 或作者提供的 HTML。 */
export class CardSession {
  phase: Phase = 'active';
  private since = 0;
  private controller: AbortController | null = null;
  private returnTicket: (() => Promise<boolean>) | null = null;
  private media: PreparedLease | null = null;
  private uncover: (() => void) | null = null;

  constructor(readonly target: CardTarget) {}
  eligible(now: number, far: boolean) {
    if (this.phase === 'active' && far) {
      this.phase = 'eligible';
      this.since = now;
    }
    if (this.phase === 'eligible' && !far) this.phase = 'active';
    return this.phase === 'eligible' && now - this.since >= 150;
  }
  cover(uncover: () => void) {
    this.uncover = uncover;
    this.phase = 'covered';
  }

  async deepen(
    owner: CardOwner | null,
    media: Retrievable | null,
    current: () => boolean,
    fault: (reason: MotionReason) => void,
  ) {
    if (this.phase !== 'covered' || !current() || this.controller) return;
    const controller = new AbortController();
    this.controller = controller;
    const valid = () => !controller.signal.aborted && current();
    try {
      if (owner) {
        const { reply, discard } = request(owner, this.target, controller.signal);
        let transferred = false;
        try {
          const ticket = await bounded(reply, controller.signal);
          if (!valid()) return;
          if (!ticket) {
            fault('protocol_failed');
            return;
          }
          this.returnTicket = ticket;
          this.phase = 'suspended';
          transferred = true;
        } finally {
          if (!transferred && !(await discard())) fault('restore_failed');
        }
      } else if (media) {
        const lease = await bounded(media.prepare(this.target, controller.signal), controller.signal);
        if (!valid()) return;
        if (!lease) {
          fault('media_failed');
          return;
        }
        this.phase = 'suspended';
        this.media = lease;
        if (!lease.commitRelease(this.target)) {
          this.media = null;
          this.phase = 'covered';
          fault('media_failed');
          return;
        }
        this.phase = 'released';
      }
    } catch {
      if (valid()) fault(owner ? 'protocol_failed' : 'media_failed');
    } finally {
      controller.abort();
    }
  }

  /** 视觉还原和同节点静态 src 交还必须同步，恢复协议可随后排队。 */
  reveal(): (() => Promise<boolean>) | null {
    if (this.phase === 'waking') return null;
    this.phase = 'waking';
    this.controller?.abort();
    this.controller = null;
    let ok = true;
    try {
      if (this.media) ok = this.media.resume();
    } catch {
      ok = false;
    }
    this.media = null;
    try {
      this.uncover?.();
    } catch {
      ok = false;
    }
    this.uncover = null;
    const ticket = this.returnTicket;
    this.returnTicket = null;
    if (ok && !ticket) {
      this.phase = 'active';
      return null;
    }
    return async () => {
      const restored = ticket ? await ticket() : true;
      this.phase = 'active';
      return restored && ok;
    };
  }
}

interface Pending {
  action: () => Promise<boolean>;
  distance: number;
}
/** 不让慢卡阻塞可见恢复。队列仅携带票据回调，不携带节点。 */
export class WakeQueue {
  private pending: Pending[] = [];
  private running = 0;
  private waiting: Array<() => void> = [];

  constructor(private readonly done: (ok: boolean) => void) {}
  get size() {
    return this.running + this.pending.length;
  }
  enqueue(action: Pending['action'], distance: number) {
    this.pending.push({ action, distance });
    this.pending.sort((a, b) => a.distance - b.distance);
    this.pump();
  }
  drain() {
    return this.size ? new Promise<void>((resolve) => this.waiting.push(resolve)) : Promise.resolve();
  }
  private pump() {
    while (this.running < 2 && this.pending.length) {
      const { action } = this.pending.shift()!;
      this.running++;
      void action()
        .catch(() => false)
        .then((ok) => {
          this.running--;
          this.done(ok);
          this.pump();
          if (!this.size) this.waiting.splice(0).forEach((resolve) => resolve());
        });
    }
  }
}
