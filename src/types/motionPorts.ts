import type { HostContext, HostMessage } from '../adapters/stHost';
import type { ScrollViewportArbiter } from '../kernel/scrollViewportArbiter';
import type { DomObserverHub } from '../kernel/domObserverHub';
import type { Stamp } from './perfPorts';

export type MotionReason =
  | 'unsupported'
  | 'owner_conflict'
  | 'stale'
  | 'busy'
  | 'restore_failed'
  | 'protocol_failed'
  | 'oscillation'
  | 'background'
  | 'media_failed';

export interface StreamState {
  readonly active: boolean;
  readonly reading: boolean;
  readonly showFollow: boolean;
  readonly leased: boolean;
  readonly blockedWrites: number;
  readonly reason: MotionReason | null;
}
export interface CardState {
  /** 三个计数互斥，covered 仅统计视觉折叠。 */
  readonly covered: number;
  readonly suspended: number;
  readonly released: number;
  readonly waking: number;
  readonly thUnmanaged: number;
  readonly reason: MotionReason | null;
}
export interface EffectsState {
  readonly folded: number;
  readonly blur: boolean;
  readonly shadows: boolean;
  readonly reason: MotionReason | null;
}

/** 以下均为内部端口。快照只传上述只读状态。 */
export interface MotionPort {
  readonly document: Document;
  readonly root: () => HTMLElement | null;
  readonly valid: () => boolean;
  readonly hub: DomObserverHub;
  readonly generating: () => boolean;
}
export interface StreamPort extends MotionPort {
  readonly enhanced: boolean;
  readonly arbiter: ScrollViewportArbiter;
  readonly loadEpoch: () => number;
  readonly processor: () => unknown;
  readonly chatElement: () => unknown;
  readonly context: () => HostContext;
  readonly emit: (state: StreamState) => void;
}
export interface CardPort extends MotionPort {
  readonly stamp: Stamp;
  readonly chat: () => readonly HostMessage[];
  readonly keep: number;
  readonly cooperate: boolean;
  readonly releaseMedia: boolean;
  readonly emit: (state: CardState) => void;
}
export interface EffectsPort extends MotionPort {
  readonly foldCode: boolean;
  readonly reduceBlur: boolean;
  readonly reduceShadows: boolean;
  readonly emit: (state: EffectsState) => void;
}

/** 只向已接入的块自身传入标量身份，不传消息、节点、账户键或正文。 */
export interface CardTarget {
  readonly stamp: Stamp;
  readonly messageHandle: number;
  readonly sourceIndex: number;
  readonly swipeId: number;
  readonly contentRev: number;
  readonly nodeRev: number;
}

/** 协作卡在自己根元素上声明 Symbol.for('st-lightboat.card-owner.v1')。
 * signal 中止需要所有者撤消未移交的暂停。确认后由轻舟以独立 signal 归还票据。
 * prepare 的返回在信任边界视为 unknown，只有完整 PauseAck 才接管。 */
export interface CardOwner {
  prepare(target: CardTarget, signal: AbortSignal): Promise<unknown>;
  resume(ticket: string, target: CardTarget, signal: AbortSignal): Promise<boolean>;
}
export interface PauseAck {
  readonly ack: true;
  readonly stopped: readonly string[];
  readonly ticket: string;
}
