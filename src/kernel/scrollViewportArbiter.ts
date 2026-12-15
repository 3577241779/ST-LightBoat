import { frame, type Frame } from './scheduler';

type Intent = 'follow' | 'reading';
type Operation = 'idle' | 'prepend' | 'locate';
export interface ScrollLease {
  current(): boolean;
  release(): void;
}

/** 仅管理己方写权，不探测视口，也不设置宿主私有 scrollLock。 */
export class ScrollViewportArbiter {
  private serial = 0;
  private active: Operation = 'idle';
  private mode: Intent = 'follow';
  private layoutId = 0;
  private streamId = 0;
  private resetWrite?: () => void;
  private dead = false;
  constructor(private readonly request: Frame = frame) {}
  get intent() {
    return this.mode;
  }
  get op() {
    return this.active;
  }
  get layoutEpoch() {
    return this.layoutId;
  }
  get streamEpoch() {
    return this.streamId;
  }
  private revoke() {
    this.serial++;
    this.active = 'idle';
  }
  user(intent: Intent) {
    this.mode = intent;
    this.revoke();
  }
  stream() {
    if (this.active === 'prepend') this.revoke();
    return ++this.streamId;
  }
  layout() {
    if (this.active === 'prepend') this.revoke();
    return ++this.layoutId;
  }
  claim(op: Exclude<Operation, 'idle'>): ScrollLease | null {
    if (this.dead || (op === 'prepend' && this.active !== 'idle')) return null;
    this.active = op;
    if (op === 'locate') this.mode = 'reading';
    const stamp = ++this.serial;
    const current = () => !this.dead && stamp === this.serial;
    return {
      current,
      release: () => {
        if (current()) this.revoke();
      },
    };
  }
  write(fn: () => void) {
    if (this.dead || this.resetWrite) return false;
    this.resetWrite = this.request(() => {
      delete this.resetWrite;
    });
    fn();
    return true;
  }
  invalidate() {
    this.revoke();
    this.mode = 'follow';
    this.layoutId++;
    this.streamId++;
  }
  destroy() {
    this.dead = true;
    this.invalidate();
    this.resetWrite?.();
    delete this.resetWrite;
  }
}
