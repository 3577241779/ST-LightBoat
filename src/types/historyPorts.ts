import type { ScrollViewportArbiter } from '../kernel/scrollViewportArbiter';
import type { Frame } from '../kernel/scheduler';

export interface HistoryState {
  readonly phase: 'idle' | 'loading' | 'blocked' | 'faulted';
  readonly reason:
    | null
    | 'busy'
    | 'stale'
    | 'owner_conflict'
    | 'unsupported'
    | 'external'
    | 'user'
    | 'host_error'
    | 'exhausted';
  readonly loaded: number;
  readonly batch: number;
}
export interface TruncationState {
  readonly phase: 'idle' | 'owned' | 'released' | 'blocked';
  readonly reason:
    | null
    | 'owner_conflict'
    | 'invalid_count'
    | 'unsupported'
    | 'external'
    | 'host_error'
    | 'stale';
  readonly previous: number | null;
  readonly applied: number | null;
  readonly revision: number;
}
export interface HistoryPort {
  readonly competing?: () => boolean;
  readonly document: Document;
  readonly root: () => HTMLElement | null;
  readonly valid: () => boolean;
  readonly canLoad: () => boolean;
  readonly auto: boolean;
  readonly message?: (index: number) => unknown;
  readonly pageSize: () => number;
  readonly more: ((count: number) => Promise<void>) | undefined;
  readonly emit: (state: HistoryState) => void;
  readonly arbiter: ScrollViewportArbiter;
  readonly frame?: Frame;
  readonly now?: () => number;
}
export interface TruncationPort {
  readonly document: Document;
  readonly account: string;
  readonly valid: () => boolean;
  readonly read: () => unknown;
  readonly emit: (state: TruncationState) => void;
}
