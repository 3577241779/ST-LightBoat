import type { MotionReason, StreamState } from '../../types/motionPorts';

import type { HostContext, HostMessage } from '../../adapters/stHost';

// ST 1.19.1 只传删除后的长度和 token 文本。仅重生成做两次 O(n) 身份核验，
// 不读取或复制正文。前缀证据在首 token/撤权时释放，不进入快照。
export class Regeneration {
  private readonly file: string | undefined;
  private readonly actor: HostContext['characterId'];
  private readonly group: HostContext['groupId'];
  private readonly chat: HostContext['chat'];
  private prefix: readonly HostMessage[];
  private tail: HostMessage | undefined;
  private readonly index: number;
  private deleted = false;
  private processor?: object;
  constructor(ctx: HostContext, private readonly epoch: number, private old: unknown) {
    this.file = ctx.chatId;
    this.actor = ctx.characterId;
    this.group = ctx.groupId;
    this.chat = ctx.chat;
    this.prefix = ctx.chat?.slice(0, -1) ?? [];
    this.index = this.prefix.length;
    this.tail = ctx.chat?.at(-1);
  }
  private ai(message?: HostMessage) {
    return message?.is_user === false && (message.is_system === false || message.is_system === undefined)
      && (message.is_hidden === false || message.is_hidden === undefined);
  }
  current(ctx: HostContext, epoch: number) {
    return epoch === this.epoch && !!this.file && this.file === ctx.chatId &&
      this.actor === ctx.characterId && this.group === ctx.groupId && this.chat === ctx.chat &&
      (!this.processor || (this.chat?.length === this.index + 1 && this.chat[this.index] === this.tail));
  }
  private intact() {
    const chat = this.chat;
    return !!chat && this.index > 0 && this.prefix.length === this.index &&
      !!this.prefix.at(-1) && this.prefix.every((m, i) => !!m && m === chat[i]);
  }
  remove(count: unknown) {
    if (this.deleted || this.processor || count !== this.index || this.chat?.length !== this.index ||
        !this.ai(this.tail) || !this.intact()) return false;
    this.deleted = true;
    return true;
  }
  accept(p: Record<string, unknown>, text: unknown) {
    if (!this.deleted || p === this.old || p['type'] !== 'regenerate' || p['messageId'] !== this.index ||
        typeof text !== 'string' || p['result'] !== text) return false;
    if (this.processor) return this.processor === p;
    const next = this.chat?.at(-1);
    if (!next || this.chat?.length !== this.index + 1 || !this.intact() || next === this.tail ||
        !this.ai(next) || this.prefix.includes(next)) return false;
    this.processor = p;
    this.old = undefined;
    this.prefix = [];
    this.tail = next;
    return true;
  }
}

/**
 * ST 的 scrollLock 是私有状态。这里只记录意图、每轮熔断与快照，不写宿主锁。
 * 三个独立时钟分别标识生成、真实处理器和手势，避免新一轮复用旧票据。
 */
export class StreamIntent {
  private armed = false;
  private processor: object | null = null;
  private oscillations = 0;
  private generation = 0;
  private gesture = 0;
  private displaced = false;
  private blocked = 0;
  private reading = false;
  private badge = false;
  private reason: MotionReason | null = null;
  private upFrom = 0;

  start() {
    this.end();
    this.armed = true;
    this.generation++;
    this.oscillations = this.blocked = 0;
    this.reason = null;
  }
  token(processor: object) {
    if (!this.armed || this.processor === processor) return false;
    this.cancelGesture();
    this.processor = processor;
    return true;
  }
  active(processor: unknown) {
    return this.armed && !!this.processor && this.processor === processor;
  }
  end() {
    this.armed = false;
    this.processor = null;
    this.cancelGesture();
    this.reading = this.badge = false;
  }
  trip(reason: MotionReason) {
    this.cancelGesture();
    this.reason ??= reason;
  }
  cancelGesture() {
    this.gesture++;
    this.displaced = false;
  }
  up(top: number) {
    this.cancelGesture();
    this.upFrom = top;
    const seq = this.gesture,
      round = this.generation;
    return () => seq === this.gesture && round === this.generation && this.reason === null;
  }
  observe(top: number, gap: number, recent: boolean) {
    if (Math.abs(gap) < 5) {
      if (recent && this.displaced && this.reading && ++this.oscillations >= 2) this.trip('oscillation');
      this.reading = this.badge = false;
      this.cancelGesture();
    } else if (gap > 0) {
      if (recent && top < this.upFrom) this.displaced = this.reading = true;
      if (this.reading && gap > 48) this.badge = true;
      if (gap <= 24) this.badge = false;
    }
  }
  intercept(top: number, gap: number) {
    if (!this.processor || this.reason || gap < 5 || top >= this.upFrom) return false;
    this.displaced = this.reading = true;
    this.badge ||= gap > 48;
    this.blocked++;
    return true;
  }
  state(leased: boolean): StreamState {
    return {
      active: this.processor !== null,
      reading: this.reading,
      showFollow: this.badge,
      leased,
      blockedWrites: this.blocked,
      reason: this.reason,
    };
  }
}
