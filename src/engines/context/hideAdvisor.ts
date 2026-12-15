import type { DataView, PageChannel, StHost } from '../../adapters/stHost';
import type {
  ActionResult,
  HideEligibilityStats,
  HidePreviewState,
  HideSubmissionOutcome,
  HideSubmissionState,
  InstanceGeneration,
  PreviewRevision,
  HideConfirmationToken,
  SingleHideBlockedReason,
  SingleHideRange,
  UnhidePreview,
  UnhideToken,
  LightBoatBusinessActions as Actions,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS as L, LIGHTBOAT_META as M } from '../../types/contract';
import { error, fail } from '../../kernel/results';
import { Archive } from './archive';
import { restorable, classify, eligible, sameSession, sameStamp, snippet, stamp } from './messages';

function readonlyCode(v: DataView) {
  switch (v.command.status) {
    case 'unavailable':
      return 'command_unavailable';
    case 'unverified':
      return 'command_unverified';
    case 'ownership_conflict':
      return 'command_ownership_conflict';
    case 'verified_native':
      return 'busy';
  }
}
export function plan(
  v: DataView,
  n: number | null,
  excluded: ReadonlySet<number>,
  pins: ReadonlySet<number> = new Set(),
) {
  const older = new Set<number>(),
    first: number[] = [];
  let stats: HideEligibilityStats | null = null;
  if (v.session.kind === 'single' && n !== null) {
    const ids: number[] = [];
    for (let i = 1; i < v.messages.length; i++) if (eligible(v.messages, i)) ids.push(i);
    const total = Math.max(0, ids.length - n);
    for (const i of ids.slice(0, total)) {
      if (pins.has(i)) continue;
      older.add(i);
      if (!excluded.has(i) && (!first.length || first.at(-1) === i - 1)) first.push(i);
    }
    const count = [...excluded].filter((i) => older.has(i)).length;
    stats = {
      eligibleCountM: ids.length,
      keepRecentN: n,
      olderTotalCount: older.size,
      excludedCount: count,
      firstSegmentCountC: first.length,
      unshownOlderCount: older.size - count - first.length,
      indexZeroPresent: v.messages.length > 0,
    };
  }
  return { older, first, stats };
}
// 适配器只接受本模块签发的一次性目标。仅凭结构相同的对象不能越过最后一道检查。
const permits = new WeakSet<DispatchPermit>();
export interface DispatchPermit {
  readonly command: 'hide' | 'unhide';
  readonly host: StHost;
  readonly validAtDispatch: (view: DataView) => boolean;
  readonly view: DataView;
  readonly id: import('../../types/contract').HideSubmissionId;
  readonly start: number;
  readonly end: number;
}
export function consumePermit(permit: DispatchPermit, host: StHost) {
  return permits.delete(permit) && permit.host === host;
}
// 面板实例更换后，旧的取消/排除事件也不得命中新实例的预览修订号。
let previewSerial = 0;
type Intent = { view: DataView; stamps: unknown[][]; indices: number[]; excluded: Set<number>; n: number };
type Confirm = Parameters<Actions['confirmHide']>[0];
const notInvoked = (
  code: 'busy' | 'stale_expired' | 'confirmation_consumed' | 'command_ownership_conflict',
): HideSubmissionOutcome => ({ stage: 'not_invoked', executorInvoked: false, error: error('context', code) });
const result = (data: HideSubmissionOutcome) => ({ ok: true as const, data });

export class HideAdvisor {
  readonly archive: Archive;
  restore: UnhidePreview = { status: 'idle' };
  private stamps: unknown[][] = [];
  private automatic = false;
  private intent: Intent | null = null;
  private excluded = new Set<number>();
  private last: Extract<HideSubmissionState, { status: 'idle' }>['lastOutcome'] = null;
  private live = true;
  private operation = 0;
  private snapshot!: DataView;
  private classes: ReturnType<typeof classify>[] = [];
  fresh(v: DataView) {
    if (
      !this.archive.current(v) ||
      !sameSession(this.snapshot, v) ||
      (v.session.kind !== 'none' && this.snapshot.messages !== v.messages) ||
      this.classes.length !== v.messages.length
    )
      return false;
    if (this.intent) return this.current(this.intent, v);
    return (
      this.classes.every((flag, i) => flag === classify(v.messages, i)) &&
      (!this.stamps.length || this.stamps.every((prev, i) => sameStamp(prev, stamp(v.messages[i]!))))
    );
  }
  downgrade(v: DataView) {
    if (this.restore.status === 'ready' && (!v.idle || v.unhide.status !== 'verified_native')) {
      const { confirmationToken: _, ...rest } = this.restore;
      this.restore = {
        ...rest,
        status: 'readonly',
        previewRevision: ++previewSerial as PreviewRevision,
        error: error('context', readonlyCode({ ...v, command: v.unhide })),
      };
      return true;
    }
    const p = this.preview;
    if (
      (p.status !== 'ready_single' && p.status !== 'ready_batch') ||
      (v.command.status === 'verified_native' && v.idle && this.archive.writable)
    )
      return false;
    this.preview = {
      status: 'readonly_preview',
      mode: p.mode,
      previewRevision: ++previewSerial as PreviewRevision,
      stats: p.stats,
      items: p.mode === 'batch' ? p.items : [p.item],
      targetRange: p.targetRange,
      error: error('context', readonlyCode(v)),
    };
    return true;
  }
  private data!: ReturnType<typeof plan>;
  raw = String(L.defaultKeepRecentN);
  n: number | null = L.defaultKeepRecentN;
  preview: HidePreviewState = { status: 'idle' };
  constructor(
    private host: StHost,
    private channel: PageChannel,
    private owner: InstanceGeneration,
    private publish: () => void,
  ) {
    this.archive = new Archive(
      host,
      channel,
      (settingsChanged) => {
        if (this.live) {
          if (settingsChanged || !this.fresh(this.host.view())) this.invalidate();
          this.publish();
        }
      },
      () => this.autoStep(),
      () => !!this.intent || this.automatic,
    );
    this.invalidate();
  }
  get awaitingResume() {
    return this.snapshot.streaming;
  }
  get stats() {
    return this.data.stats;
  }
  get submission(): HideSubmissionState {
    const s = this.channel.state;
    return s.status === 'idle' ? { status: 'idle', lastOutcome: this.last } : s;
  }
  invalidate(preserveReceipt = false) {
    if (!preserveReceipt) this.operation++;
    const view = this.host.view();
    this.intent = null;
    this.last = null;
    this.excluded.clear();
    if (this.archive.sync(view)) {
      this.n = this.archive.settings.keep;
      this.raw = String(this.n);
    }
    this.restore = { status: 'idle' };
    this.stamps =
      this.archive.protected.size || this.archive.state(view).pinCount ? view.messages.map(stamp) : [];
    this.snapshot = view;
    this.classes = Array.from(view.messages, (_, i) => classify(view.messages, i));
    this.data = plan(view, this.n, this.excluded, this.archive.protected);
    this.preview =
      view.session.kind === 'none'
        ? { status: 'no_chat' }
        : view.session.kind === 'group'
          ? { status: 'group_readonly' }
          : !this.n
            ? { status: 'invalid_n', reason: 'invalid_input' }
            : 'previewRevision' in this.preview
              ? { status: 'expired', expiredRevision: this.preview.previewRevision, reason: 'stale_expired' }
              : { status: 'idle' };
  }
  input(value: string) {
    if (value === this.raw) return;
    this.archive.cancel();
    this.raw = value;
    const n = Number(value);
    this.n = /^\d+$/.test(value) && Number.isSafeInteger(n) && n >= 1 && n <= L.maxKeepRecentN ? n : null;
    this.invalidate();
    this.publish();
  }
  blocked(i: number, v = this.host.view()): SingleHideBlockedReason | null {
    if (v.session.kind === 'group') return 'group_readonly';
    if (this.archive.protected.has(i)) return 'pinned';
    if (!this.n) return 'invalid_n';
    if (!eligible(v.messages, i)) return 'ineligible';
    if (!this.data.older.has(i)) return 'in_keep_set';
    if (this.excluded.has(i)) return 'excluded_in_batch';
    if (this.channel.state.status !== 'idle') return 'submission_busy';
    if (v.command.status === 'unverified') return 'command_unverified';
    if (v.command.status === 'unavailable') return 'command_unavailable';
    if (v.command.status === 'ownership_conflict') return 'command_ownership_conflict';
    return v.idle && this.archive.writable ? null : 'host_not_idle';
  }
  open(index?: number): ActionResult<PreviewRevision> {
    if (!this.live || this.channel.state.status !== 'idle') return fail('context', 'busy');
    const v = this.host.view(),
      s = v.session;
    if (!this.automatic) this.archive.cancel();
    if (!this.fresh(v) || this.restore.status !== 'idle') this.invalidate();
    this.data = plan(v, this.n, this.excluded, this.archive.protected);
    const { first, older, stats } = this.data;
    const single = index !== undefined;
    if (
      s.kind !== 'single' ||
      !this.n ||
      !stats ||
      (single && (!older.has(index) || this.excluded.has(index)))
    ) {
      const reason = single ? this.blocked(index, v) : null;
      if (this.intent && !this.current(this.intent, v)) this.invalidate();
      this.publish();
      return fail(
        'context',
        reason === 'in_keep_set' || reason === 'excluded_in_batch' ? reason : 'invalid_input',
      );
    }
    this.operation++;
    this.intent = null;
    const indices = single ? [index] : first;
    if (!indices.length) {
      this.preview = {
        status: 'no_candidates',
        previewRevision: ++previewSerial as PreviewRevision,
        stats,
        reason: 'no_candidates',
      };
      this.publish();
      return fail('context', 'invalid_input');
    }
    const previewRevision = ++previewSerial as PreviewRevision;
    const items = indices.map((i) => {
      const m = v.messages[i]!;
      return {
        originalIndex: i,
        authorName: typeof m.name === 'string' ? snippet(m.name) : '',
        snippet: snippet(String(m.mes)),
      };
    });
    const targetRange = { start: indices[0]!, end: indices.at(-1)! };
    // 同一对象绑定多个楼号时，隐藏其中一楼可能连带保留集。
    const unique = new Set(v.messages).size === v.messages.length;
    if (v.command.status !== 'verified_native' || !v.idle || !unique || !this.archive.writable) {
      const code = unique ? readonlyCode(v) : 'ownership_conflict';
      this.preview = {
        status: 'readonly_preview',
        mode: single ? 'single' : 'batch',
        stats,
        previewRevision,
        items,
        targetRange,
        error: error('context', code),
      };
    } else {
      const base = {
        stats,
        previewRevision,
        confirmationToken: Symbol() as HideConfirmationToken,
        sessionSummary: {
          kind: 'single' as const,
          entityLabel: s.entityId,
          chatFile: s.chatFile,
          loadEpoch: s.loadEpoch,
        },
        disclaimerText: M.hideConfirmDisclaimer,
      };
      this.preview = single
        ? {
            ...base,
            status: 'ready_single',
            mode: 'single',
            targetIndex: index,
            targetRange: targetRange as SingleHideRange,
            targetCount: 1,
            item: items[0]!,
          }
        : {
            ...base,
            status: 'ready_batch',
            mode: 'batch',
            targetRange,
            targetCount: items.length,
            items,
            excludedOriginalIndices: [...this.excluded],
          };
    }
    this.intent = {
      view: v,
      indices,
      stamps: v.messages.map(stamp),
      n: this.n,
      excluded: new Set(this.excluded),
    };
    this.last = null;
    if (!this.automatic) this.publish();
    return { ok: true, data: previewRevision };
  }
  private current(intent: Intent, v: DataView) {
    return (
      this.archive.current(v) &&
      sameSession(intent.view, v) &&
      intent.view.messages === v.messages &&
      intent.n === (this.n ?? 0) &&
      intent.excluded.size === this.excluded.size &&
      [...this.excluded].every((i) => intent.excluded.has(i)) &&
      intent.stamps.length === v.messages.length &&
      intent.stamps.every((x, i) => sameStamp(x, stamp(v.messages[i]!)))
    );
  }
  exclude(rev: PreviewRevision, i: number): ActionResult<PreviewRevision> {
    const p = this.preview;
    if (
      !this.intent ||
      !('previewRevision' in p) ||
      p.previewRevision !== rev ||
      !('mode' in p) ||
      p.mode !== 'batch' ||
      !this.data.older.has(i) ||
      this.channel.state.status !== 'idle'
    )
      return fail('context', 'stale_expired');
    if (!this.current(this.intent, this.host.view())) {
      this.invalidate();
      this.publish();
      return fail('context', 'stale_expired');
    }
    if (this.excluded.has(i)) this.excluded.delete(i);
    else if (this.intent.indices.includes(i)) this.excluded.add(i);
    else return fail('context', 'invalid_input');
    this.intent = null; // 已校验旧快照，下一版排除集必须重新绑定。
    return this.open();
  }
  cancel(rev: PreviewRevision) {
    if ('previewRevision' in this.preview && this.preview.previewRevision === rev) {
      this.invalidate();
      this.publish();
    }
  }
  private async autoStep(): Promise<ActionResult<HideSubmissionOutcome>> {
    if (this.intent || this.automatic || !this.live) return fail('context', 'busy');
    this.automatic = true;
    try {
      this.invalidate();
      this.n = this.archive.settings.keep;
      this.raw = String(this.n);
      const open = this.open();
      const p = this.preview;
      if (!open.ok || p.status !== 'ready_batch') return fail('context', 'access_denied');
      return await this.submit({
        confirmationToken: p.confirmationToken,
        previewRevision: p.previewRevision,
      });
    } finally {
      this.automatic = false;
    }
  }
  openRestore(index?: number): ActionResult<PreviewRevision> {
    if (!this.live || this.channel.state.status !== 'idle') return fail('context', 'busy');
    this.archive.cancel();
    this.invalidate();
    const v = this.host.view(),
      s = v.session;
    if (s.kind !== 'single') return fail('context', 'access_denied');
    const indices: number[] = [];
    for (let i = 1; i < v.messages.length; i++) {
      if ((index === undefined || index === i) && restorable(v.messages, i)) indices.push(i);
      else if (indices.length) break;
    }
    if (!indices.length) {
      this.publish();
      return fail('context', 'invalid_input');
    }
    const previewRevision = ++previewSerial as PreviewRevision;
    const base = {
      previewRevision,
      mode: index === undefined ? ('batch' as const) : ('single' as const),
      targetRange: { start: indices[0]!, end: indices.at(-1)! },
      targetCount: indices.length,
      chatFile: s.chatFile,
      loadEpoch: s.loadEpoch,
    };
    this.restore =
      v.idle && v.unhide.status === 'verified_native' && new Set(v.messages).size === v.messages.length
        ? { ...base, status: 'ready', confirmationToken: Symbol() as UnhideToken }
        : { ...base, status: 'readonly', error: error('context', readonlyCode({ ...v, command: v.unhide })) };
    this.intent = { view: v, indices, stamps: v.messages.map(stamp), n: this.n ?? 0, excluded: new Set() };
    this.publish();
    return { ok: true, data: previewRevision };
  }
  async submit(
    input: Confirm | Parameters<Actions['confirmUnhide']>[0],
    command: 'hide' | 'unhide' = 'hide',
  ): Promise<ActionResult<HideSubmissionOutcome>> {
    if (!input || typeof input !== 'object') return fail('context', 'invalid_input');
    const malformed = Reflect.ownKeys(input).some(
      (k) => k !== 'confirmationToken' && k !== 'previewRevision',
    );
    const token = input.confirmationToken,
      rev = input.previewRevision;
    const p = command === 'hide' ? this.preview : this.restore,
      intent = this.intent;
    if (
      !this.live ||
      !intent ||
      (p.status !== 'ready_single' && p.status !== 'ready_batch' && p.status !== 'ready') ||
      token !== p.confirmationToken ||
      rev !== p.previewRevision
    )
      return result(notInvoked('confirmation_consumed'));
    if (malformed) {
      this.invalidate();
      this.publish();
      return fail('context', 'invalid_input');
    }
    const id = this.channel.claim(this.owner);
    if (!id) return result(notInvoked('busy'));
    this.intent = null;
    if (command === 'hide')
      this.preview = { status: 'expired', expiredRevision: rev, reason: 'confirmation_consumed' };
    this.restore = { status: 'idle' };
    this.last = null;
    const { start, end } = p.targetRange;
    let outcome: HideSubmissionOutcome = notInvoked('stale_expired');
    let invoked = false;
    let completion = this.operation;
    try {
      // No observer, promise, or UI callback between the final comparison and dispatch.
      const v = this.host.view();
      const fresh = plan(v, this.n, this.excluded, this.archive.protected);
      const valid =
        p.status === 'ready'
          ? intent.indices.every((i, n) => i === start + n && restorable(v.messages, i))
          : this.archive.writable &&
            (p.mode === 'batch'
              ? fresh.first.length === p.targetCount && fresh.first.every((x, i) => x === start + i)
              : fresh.older.has(start) &&
                !this.excluded.has(start) &&
                start === end &&
                start === p.targetIndex);
      if ((command === 'hide' ? v.command : v.unhide).status !== 'verified_native')
        outcome = notInvoked('command_ownership_conflict');
      else if (this.live && v.idle && this.current(intent, v) && valid && p.targetCount === end - start + 1) {
        const permit = Object.freeze({
          command,
          host: this.host,
          view: v,
          id,
          start,
          end,
          validAtDispatch: (now: DataView) =>
            this.live &&
            now.idle &&
            (command === 'unhide' || this.archive.writable) &&
            this.current(intent, now),
        });
        permits.add(permit);
        const call = this.host.dispatch(permit);
        if (call.invoked) {
          invoked = true;
          const target =
            p.mode === 'single'
              ? ({ mode: p.mode, targetRange: p.targetRange as SingleHideRange, targetCount: 1 } as const)
              : ({ mode: p.mode, targetRange: p.targetRange, targetCount: p.targetCount } as const);
          this.channel.sent(id, target);
          completion = this.operation;
          const stage = await call.result;
          if (stage === 'submitted')
            outcome = {
              stage,
              executorInvoked: true,
              ...target,
              message:
                command === 'hide'
                  ? '已提交原生 /hide，保存状态以宿主为准'
                  : '已提交原生 /unhide，保存状态以宿主为准',
            };
          else if (stage === 'parse_rejected' || stage === 'aborted' || stage === 'thrown') {
            outcome = {
              stage,
              executorInvoked: true,
              error: error(
                'context',
                stage === 'parse_rejected'
                  ? 'parse_rejected'
                  : stage === 'aborted'
                    ? 'user_cancelled'
                    : 'unknown_error',
              ),
            };
          } else
            outcome = {
              stage: 'outcome_unknown',
              executorInvoked: true,
              error: error('context', 'dispatched_outcome_unknown'),
              message: '结果未知，请核对当前聊天',
            };
        }
      }
    } catch {
      if (invoked)
        outcome = {
          stage: 'outcome_unknown',
          executorInvoked: true,
          error: error('context', 'dispatched_outcome_unknown'),
          message: '结果未知，请核对当前聊天',
        };
    } finally {
      this.channel.finish(id, outcome);
    }
    if (this.live && completion === this.operation && sameSession(intent.view, this.host.view())) {
      const fresh = this.host.view();
      if (
        p.status !== 'ready' &&
        !invoked &&
        fresh.command.status !== 'verified_native' &&
        this.current(intent, fresh)
      ) {
        this.preview = {
          status: 'readonly_preview',
          mode: p.mode,
          previewRevision: ++previewSerial as PreviewRevision,
          stats: p.stats,
          items: p.mode === 'batch' ? p.items : [p.item],
          targetRange: p.targetRange,
          error: error('context', 'command_ownership_conflict'),
        };
        this.intent = intent;
      } else this.invalidate();
      if (outcome.stage !== 'outcome_unknown') this.last = outcome;
      this.publish();
    }
    return result(outcome);
  }
  destroy() {
    this.archive.destroy();
    this.live = false;
    this.intent = null;
    this.excluded.clear();
  }
}
