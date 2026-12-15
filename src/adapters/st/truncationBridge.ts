import type { TruncationPort, TruncationState } from '../../types/historyPorts';
import { validLimit } from '../../modules/perf/longChatEngine';
import { uniqueElement } from './roots';

type Lease = {
  account: string;
  revision: number;
  previous: number;
  applied: number;
  slider: HTMLInputElement;
  counter: HTMLInputElement;
};

const tokens = new WeakMap<Document, symbol>();

/** 只在同一文档、同一账户、相同控件与确定归属期间可还原；绝不跨重载猜测。 */
export function mountTruncation(port: TruncationPort) {
  const doc = port.document;
  const token = Symbol();
  let revision = 0,
    dead = false,
    writing: Event | null = null;
  let lease: Lease | undefined;
  let watch: ReturnType<typeof setTimeout> | undefined;

  function controls() {
    const slider = uniqueElement(doc, 'chat_truncation'),
      counter = uniqueElement(doc, 'chat_truncation_counter');
    if (
      !(slider instanceof HTMLInputElement) ||
      slider.type !== 'range' ||
      slider.disabled ||
      !(counter instanceof HTMLInputElement) ||
      counter.type !== 'number' ||
      counter.disabled
    )
      return null;
    return { slider, counter };
  }
  function report(phase: TruncationState['phase'], reason: TruncationState['reason'] = null) {
    if (!dead)
      port.emit({
        phase,
        reason,
        revision,
        previous: lease?.previous ?? null,
        applied: lease?.applied ?? null,
      });
    return false;
  }
  function off() {
    if (watch !== undefined) clearTimeout(watch);
    watch = undefined;
    for (const event of ['input', 'change', 'beforeinput', 'pointerdown', 'keydown'])
      doc.removeEventListener(event, intent, true);
    if (tokens.get(doc) === token) tokens.delete(doc);
    lease = undefined;
  }
  function lose(reason: TruncationState['reason']) {
    off();
    return report('released', reason);
  }
  function intent(ev: Event) {
    if (!lease || ev === writing) return;
    if (ev.target === lease.slider || ev.target === lease.counter) lose('external');
  }
  function matches(owned: Lease) {
    const current = controls();
    return (
      !dead &&
      port.valid() &&
      lease === owned &&
      tokens.get(doc) === token &&
      owned.account === port.account &&
      current?.slider === owned.slider &&
      current.counter === owned.counter &&
      owned.slider.valueAsNumber === owned.applied &&
      owned.counter.valueAsNumber === owned.applied &&
      port.read() === owned.applied
    );
  }
  function guard() {
    if (!lease) return false;
    try {
      return matches(lease) || lose('external');
    } catch {
      return lose('host_error');
    }
  }
  function observeDrift() {
    if (!guard()) return;
    // 直接改 power_user 不派发事件。低频复核只释放，永不补写。
    watch = setTimeout(observeDrift, 500);
  }
  function setOnce(slider: HTMLInputElement, count: number) {
    if (
      !port.valid() ||
      dead ||
      !lease ||
      tokens.get(doc) !== token ||
      slider !== lease.slider ||
      controls()?.slider !== slider ||
      writing ||
      !validLimit(slider, count) ||
      !validLimit(lease.counter, count)
    )
      return false;
    const oldValue = slider.value;
    const owned = lease;
    slider.value = String(count);
    if (!port.valid() || !lease || slider.valueAsNumber !== count) return false;
    writing = new Event('input', { bubbles: true });
    try {
      slider.dispatchEvent(writing);
    } finally {
      writing = null;
    }
    // 委托缺失或被拦截，模型和计数器仍一致时仅撤销己方滑条赋值，不重发 input。
    if (!port.valid() || dead || lease !== owned || tokens.get(doc) !== token) return false;
    const current = controls();
    if (
      current?.slider === slider &&
      current.counter === owned.counter &&
      slider.valueAsNumber === count &&
      owned.counter.valueAsNumber === Number(oldValue) &&
      port.read() === Number(oldValue)
    ) {
      slider.value = oldValue;
      return false;
    }
    return guard();
  }
  function apply(count: number) {
    if (dead || writing) return false;
    try {
      const c = controls();
      if (!port.account || !port.valid()) return lose('stale');
      if (lease && !guard()) return false;
      if (!c) return report('blocked', 'unsupported');
      if (count < 1 || !validLimit(c.slider, count) || !validLimit(c.counter, count))
        return report(lease ? 'owned' : 'blocked', 'invalid_count');
      if (lease?.applied === count) return true;
      const before = port.read();
      if (
        typeof before !== 'number' ||
        !validLimit(c.slider, before) ||
        !validLimit(c.counter, before) ||
        before !== c.slider.valueAsNumber ||
        before !== c.counter.valueAsNumber ||
        (tokens.has(doc) && tokens.get(doc) !== token)
      )
        return report('blocked', 'owner_conflict');
      const first = !lease;
      tokens.set(doc, token);
      lease = {
        ...c,
        previous: lease?.previous ?? before,
        applied: count,
        account: port.account,
        revision: ++revision,
      };
      if (first)
        for (const event of ['input', 'change', 'beforeinput', 'pointerdown', 'keydown'])
          doc.addEventListener(event, intent, true);
      if (count !== before && !setOnce(c.slider, count)) return lose('host_error');
      if (first) observeDrift();
      if (!lease) return false;
      report('owned');
      return true;
    } catch {
      return lose('host_error');
    }
  }
  function release() {
    if (dead || writing || !guard() || !lease) return false;
    try {
      const { slider, previous, applied } = lease;
      lease.applied = previous;
      if (previous !== applied && !setOnce(slider, previous)) {
        // 同步 input 委托可重入并已让权，不能用 host_error 覆盖该回执。
        return lease ? lose('host_error') : false;
      }
      off();
      report('released');
      return true;
    } catch {
      return lose('host_error');
    }
  }
  function dispose() {
    if (dead) return;
    release();
    dead = true;
    off();
  }
  return { apply, release, dispose };
}
