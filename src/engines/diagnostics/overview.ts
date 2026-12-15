import type { StHost } from '../../adapters/stHost';
import { accountKey } from '../../adapters/stHost';
import {
  listenForReading,
  probe,
  sessionCheck,
  type RuleDomain,
  type RuleStats,
} from '../../adapters/st/overviewProbe';
import { attempt, done, fail, immutable, record } from '../../kernel/results';
import { frame, type Frame } from '../../kernel/scheduler';
import type { ActionResult, StorageCheckupState } from '../../types/contract';

type Source =
  | 'mounted'
  | 'frames'
  | 'regex'
  | 'lore_candidates'
  | 'lore_activated'
  | 'custom_css'
  | 'last_scan'
  | 'address'
  | 'coexistence';
type Reason =
  | 'not_sampled'
  | 'unavailable'
  | 'ambiguous'
  | 'scope_changed'
  | 'missing_event'
  | 'partial_evidence'
  | 'editing'
  | 'previous_scan'
  | 'guidance_only';
export interface OverviewMetric {
  readonly status: 'measured' | 'partial' | 'unknown' | 'stale';
  readonly value: number | null;
  readonly unit: 'rows' | 'rules' | 'entries' | 'bytes' | 'category' | 'plugins';
  readonly source: Source;
  readonly measuredAtMs: number | null;
  readonly reason: Reason | null;
}
export type Recommendation = 'coverCards' | 'streamGuard' | 'foldCode';
export type Prescription =
  | {
      readonly page: 'fluidity';
      readonly target: Recommendation;
      readonly action: 'trial';
      readonly reason: 'verified_card' | 'observed_reading' | 'long_code';
    }
  | {
      readonly page: 'cleaner';
      readonly target: 'scan';
      readonly action: 'navigate';
      readonly reason: 'check_storage';
    }
  | {
      readonly page: 'overview';
      readonly target: 'requestCompression' | 'coexistence';
      readonly action: 'details';
      readonly reason: 'inspect_conflict' | 'guidance_only';
    };
export interface OverviewState {
  readonly status: 'idle' | 'scanning' | 'ready' | 'stale' | 'error';
  readonly health: 'insufficient_data';
  readonly mountedRows: OverviewMetric & {
    readonly dataCount: number | null;
    readonly longCodeRows: number | null;
  };
  readonly cards: OverviewMetric & { readonly iframeRows: number | null; readonly thRows: number | null };
  readonly regex: OverviewMetric & {
    readonly domains: Readonly<Record<RuleDomain, RuleStats | null>>;
    readonly markdownOnly: number | null;
    readonly fenced: number | null;
  };
  readonly worldInfo: OverviewMetric & { readonly activated: OverviewMetric };
  readonly css: OverviewMetric & { readonly editing: boolean | null };
  readonly storage: OverviewMetric & {
    readonly siteUsageBytes: number | null;
    readonly siteQuotaBytes: number | null;
  };
  readonly connection: OverviewMetric & {
    readonly category: 'local' | 'private_hint' | 'other_or_unknown';
    readonly compression: 'unknown';
  };
  readonly plugins: OverviewMetric & { readonly enabled: number | null; readonly yielded: number | null };
  readonly recommendations: readonly Recommendation[];
  readonly prescriptions: readonly Prescription[];
}
type Peers = { detected: number; enabled: number; yielded: number };
type Sample = NonNullable<ReturnType<typeof probe> extends Generator<void, infer V, unknown> ? V : never>;

function metric(
  source: Source,
  unit: OverviewMetric['unit'],
  value: number | null = null,
  reason: OverviewMetric['reason'] = value === null ? 'not_sampled' : null,
  at = Date.now(),
): OverviewMetric {
  const status =
    value === null ? 'unknown' : reason === 'previous_scan' ? 'stale' : reason ? 'partial' : 'measured';
  return { status, value, source, unit, reason, measuredAtMs: value === null ? null : at };
}
const noEvent = (reason: Reason = 'missing_event') => ({
  ...metric('lore_candidates', 'entries', null, reason),
  activated: metric('lore_activated', 'entries', null, reason),
});
export function emptyOverview(): OverviewState {
  return immutable<OverviewState>({
    status: 'idle',
    health: 'insufficient_data',
    mountedRows: { ...metric('mounted', 'rows'), dataCount: null, longCodeRows: null },
    cards: { ...metric('frames', 'rows'), iframeRows: null, thRows: null },
    regex: {
      ...metric('regex', 'rules'),
      domains: { global: null, scoped: null, preset: null },
      markdownOnly: null,
      fenced: null,
    },
    worldInfo: noEvent(),
    css: { ...metric('custom_css', 'bytes'), editing: null },
    storage: { ...metric('last_scan', 'bytes'), siteUsageBytes: null, siteQuotaBytes: null },
    connection: { ...metric('address', 'category'), category: 'other_or_unknown', compression: 'unknown' },
    plugins: { ...metric('coexistence', 'plugins'), enabled: null, yielded: null },
    recommendations: [],
    prescriptions: [],
  });
}

/** 世界书事件没有轮次标识。只在已确认的真实单轮内当场消去正文；不把整个事件载荷排进下一帧。 */
function lore(data: unknown, activated: boolean) {
  const source = activated ? 'lore_activated' : 'lore_candidates';
  const read = (o: unknown, k: string): unknown =>
    record(o) ? Object.getOwnPropertyDescriptor(o, k)?.value : undefined;
  const groups = activated
    ? [data]
    : ['globalLore', 'characterLore', 'chatLore', 'personaLore'].map((k) => read(data, k));
  const keys = new Set<string>();
  let partial = false;
  const end = performance.now() + 1;
  let budget = 4096;
  scan: for (const list of groups) {
    if (!Array.isArray(list)) {
      partial = true;
      continue;
    }
    for (let i = 0; i < list.length; i++) {
      if (--budget < 0 || performance.now() >= end) {
        partial = true;
        break scan;
      }
      const row = Object.getOwnPropertyDescriptor(list, String(i))?.value;
      const world = read(row, 'world'),
        id = read(row, 'uid');
      if (
        typeof world !== 'string' ||
        !world ||
        world.length > 256 ||
        !(typeof id === 'number' || (typeof id === 'string' && /^\d{1,16}$/.test(id))) ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) < 0
      ) {
        partial = true;
        continue;
      }
      keys.add(world + '\u0000' + Number(id));
    }
  }
  if (!keys.size && (activated || partial)) return metric(source, 'entries', null, 'ambiguous');
  return metric(source, 'entries', keys.size, partial ? 'partial_evidence' : null);
}

function rules(domains: Sample['domains']): OverviewState['regex'] {
  const valid = Object.values(domains).filter((x): x is RuleStats => x !== null);
  const total = (key: keyof RuleStats) => (valid.length ? valid.reduce((n, v) => n + v[key], 0) : null);
  const reason = valid.length === 3 ? null : valid.length ? 'partial_evidence' : 'unavailable';
  return {
    ...metric('regex', 'rules', total('enabled'), reason),
    domains,
    markdownOnly: total('markdownOnly'),
    fenced: total('fenced'),
  };
}
function storage(input: StorageCheckupState, previous: OverviewState['storage']): OverviewState['storage'] {
  const { scannedAtMs, localStorageMetric: local, siteEstimateMetric: site } = input;
  if (input.scanStatus !== 'ready' || local.status !== 'ready' || scannedAtMs === null) {
    return previous.value !== null && scannedAtMs === previous.measuredAtMs
      ? { ...previous, status: 'stale', reason: 'previous_scan' }
      : {
          ...metric('last_scan', 'bytes', null, input.scanStatus === 'error' ? 'unavailable' : 'not_sampled'),
          siteUsageBytes: null,
          siteQuotaBytes: null,
        };
  }
  return {
    ...metric('last_scan', 'bytes', local.approxTextBytes, null, scannedAtMs),
    siteUsageBytes: site.status === 'ready' ? site.usageBytes : null,
    siteQuotaBytes: site.status === 'ready' ? site.quotaBytes : null,
  };
}
function peers(count: Peers | null): OverviewState['plugins'] {
  if (
    !count ||
    ![count.detected, count.enabled, count.yielded].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    count.detected > 6 ||
    count.enabled > count.detected
  )
    return { ...metric('coexistence', 'plugins', null, 'unavailable'), enabled: null, yielded: null };
  return {
    ...metric('coexistence', 'plugins', count.detected, count.detected < 6 ? 'partial_evidence' : null),
    enabled: count.enabled,
    yielded: count.yielded,
  };
}

function summary(
  input: Sample,
  readDuringStream: boolean,
  old: OverviewState,
  scan: StorageCheckupState,
  coexistence: Peers | null,
): OverviewState {
  const { dataCount, rows, domains, bytes, editing, category } = input;
  const cause = !rows ? 'unavailable' : rows.partial ? 'ambiguous' : null;
  const recommendations: Recommendation[] = [];
  if (rows && !rows.partial) {
    if (rows.witnesses.coverCards) recommendations.push('coverCards');
    if (rows.witnesses.foldCode) recommendations.push('foldCode');
    if (readDuringStream) recommendations.push('streamGuard');
  }
  const prescriptions: Prescription[] = recommendations.map((target) => ({
    page: 'fluidity',
    target,
    action: 'trial',
    reason:
      target === 'streamGuard' ? 'observed_reading' : target === 'coverCards' ? 'verified_card' : 'long_code',
  }));
  prescriptions.push(
    { page: 'cleaner', target: 'scan', action: 'navigate', reason: 'check_storage' },
    { page: 'overview', target: 'requestCompression', action: 'details', reason: 'guidance_only' },
  );
  if (coexistence?.yielded)
    prescriptions.unshift({
      page: 'overview',
      target: 'coexistence',
      action: 'details',
      reason: 'inspect_conflict',
    });
  else
    prescriptions.push({
      page: 'overview',
      target: 'coexistence',
      action: 'details',
      reason: 'guidance_only',
    });
  return immutable<OverviewState>({
    status: 'ready',
    health: 'insufficient_data',
    mountedRows: {
      ...metric('mounted', 'rows', rows?.mounted ?? null, cause),
      dataCount,
      longCodeRows: rows?.longCodeRows ?? null,
    },
    cards: {
      ...metric('frames', 'rows', rows?.iframeRows ?? null, cause),
      iframeRows: rows?.iframeRows ?? null,
      thRows: rows?.thRows ?? null,
    },
    regex: rules(domains),
    worldInfo: old.worldInfo,
    css: {
      ...metric('custom_css', 'bytes', bytes, bytes === null ? 'unavailable' : editing ? 'editing' : null),
      editing,
    },
    storage: storage(scan, old.storage),
    // 连接只提供类别。宿主没有公开当前 requestCompression，未读到不等于关闭。
    connection: {
      ...metric('address', 'category', null, 'guidance_only'),
      category,
      compression: 'unknown',
      measuredAtMs: Date.now(),
      status: category === 'other_or_unknown' ? 'unknown' : 'partial',
    },
    plugins: peers(coexistence),
    recommendations,
    prescriptions,
  });
}

interface Scan {
  promise: Promise<ActionResult>;
  finish: (r: ActionResult) => void;
  unschedule?: () => void;
}

export class Overview {
  private snapshot = emptyOverview();
  private running: Scan | null = null;
  private dead = false;
  private dispose: (() => void) | null;
  private unwatch: (() => void) | null = null;
  private round: 'idle' | 'real' | 'dry' | 'blocked' = 'idle';
  private reading = false;
  private validRound: (() => boolean) | null = null;
  private validSample: (() => boolean) | null = null;
  private witnesses: NonNullable<Sample['rows']>['witnesses'] = {};

  constructor(
    private host: StHost,
    private cleaner: () => StorageCheckupState,
    private coexistence: () => Peers | null,
    private publish: () => void,
    private request: Frame = frame,
  ) {
    this.dispose = host.observeOverview((event, args) => {
      if (this.dead) return;
      if (event === 'GENERATION_STARTED') {
        const nested = this.round !== 'idle';
        this.stopRound();
        if (nested) this.round = 'blocked';
        else if (args[2] !== false) this.round = 'dry';
        else if (this.host.context().chatId && accountKey(host.account())) {
          this.round = 'real';
          this.validRound = sessionCheck(host);
          this.unwatch = listenForReading(host, () => {
            if (this.validRound?.()) this.reading = true;
          });
        }
        if (this.snapshot.worldInfo.value !== null || this.snapshot.worldInfo.activated.value !== null)
          this.world(noEvent('scope_changed'));
        return;
      }
      if (event === 'GENERATION_STOPPED' || event === 'GENERATION_ENDED') {
        this.stopRound();
        return;
      }
      // ST 预演可能没有 ENDED；收到仅属于该次预演的候选信号即丢弃并解除占用。
      if (this.round === 'dry' && event === 'WORLDINFO_ENTRIES_LOADED') {
        this.stopRound();
        return;
      }
      if (this.round !== 'real' || !this.validRound?.()) return;
      if (event === 'WORLDINFO_ENTRIES_LOADED') {
        this.world({ ...lore(args[0], false), activated: noEvent().activated });
      } else if (event === 'WORLD_INFO_ACTIVATED') {
        this.world({ ...this.snapshot.worldInfo, activated: lore(args[0], true) });
      }
    });
  }
  get state() {
    // 面板首开直接复用体检成功时的数字和时间；避免读取、保留或复制 storage 的条目和原值。
    if (!this.dead) {
      const scan = this.cleaner(),
        prev = this.snapshot.storage;
      if (
        scan.scannedAtMs !== null &&
        (scan.scannedAtMs !== prev.measuredAtMs ||
          (scan.scanStatus === 'ready' && prev.status !== 'measured') ||
          (scan.scanStatus !== 'ready' && prev.status === 'measured'))
      ) {
        this.snapshot = immutable({ ...this.snapshot, storage: storage(scan, prev) });
      }
    }
    return this.snapshot;
  }
  private world(worldInfo: OverviewState['worldInfo']) {
    this.snapshot = immutable({ ...this.snapshot, worldInfo });
    this.publish();
  }
  private stopRound() {
    this.unwatch?.();
    this.unwatch = null;
    this.round = 'idle';
    this.validRound = null;
  }
  eligible(key: string) {
    if (
      this.dead ||
      this.snapshot.status !== 'ready' ||
      !this.host.loaded() ||
      !this.validSample?.() ||
      !accountKey(this.host.account())
    )
      return false;
    if (key !== 'coverCards' && key !== 'foldCode' && key !== 'streamGuard') return false;
    if (!this.snapshot.recommendations.includes(key)) return false;
    return key === 'streamGuard' ? this.reading : attempt(() => this.witnesses[key]?.() === true, false);
  }
  refresh(): Promise<ActionResult> {
    if (this.dead) return Promise.resolve(fail('runtime', 'stale_expired'));
    if (this.running) return this.running.promise;
    let finish!: (result: ActionResult) => void;
    const promise = new Promise<ActionResult>((resolve) => {
      finish = resolve;
    });
    const scan: Scan = { promise, finish };
    this.running = scan;
    const valid = sessionCheck(this.host);
    this.snapshot = immutable<OverviewState>({
      ...this.snapshot,
      status: 'scanning',
      recommendations: [],
      prescriptions: [],
    });
    const source = probe(this.host);
    const failure = () => {
      if (this.running !== scan) return;
      this.running = null;
      this.snapshot = immutable<OverviewState>({ ...emptyOverview(), status: 'error' });
      finish(fail('runtime', 'unknown_error'));
      this.publish();
    };
    const advance = () => {
      if (this.running !== scan) return;
      try {
        // 给 DOM 原语和最终发布预留余量，WebKit 毫秒粒度时仍按步数硬限流。
        const end = performance.now() + 0.9;
        if (!valid()) {
          this.session();
          return;
        }
        let limit = 384;
        do {
          const item = source.next();
          if (item.done) {
            if (this.running !== scan) return;
            if (!item.value || !valid()) {
              this.session();
              return;
            }
            const next = summary(
              item.value,
              this.reading,
              this.snapshot,
              this.cleaner(),
              attempt(this.coexistence, null),
            );
            if (this.running !== scan) return;
            if (!valid()) {
              this.session();
              return;
            }
            this.witnesses = item.value.rows?.witnesses ?? {};
            this.validSample = valid;
            this.snapshot = next;
            this.running = null;
            finish(done);
            this.publish();
            return;
          }
        } while (this.running === scan && --limit > 0 && performance.now() < end);
        if (this.running === scan) scan.unschedule = this.request(advance);
      } catch {
        failure();
      }
    };
    this.publish();
    if (this.running === scan) {
      try {
        scan.unschedule = this.request(advance);
      } catch {
        failure();
      }
    }
    return promise;
  }
  private abort() {
    const scan = this.running;
    this.running = null;
    this.witnesses = {};
    this.validSample = null;
    if (scan) {
      if (scan.unschedule) attempt(scan.unschedule, undefined);
      scan.finish(fail('runtime', 'stale_expired'));
    }
  }
  cancel() {
    if (this.dead || !this.running) return;
    this.abort();
    this.snapshot = immutable<OverviewState>({
      ...this.snapshot,
      status: 'stale',
      recommendations: [],
      prescriptions: [],
    });
    this.publish();
  }
  session() {
    if (this.dead) return;
    this.abort();
    this.stopRound();
    this.reading = false;
    this.snapshot = emptyOverview();
    this.publish();
  }
  destroy() {
    this.dead = true;
    this.abort();
    this.stopRound();
    this.dispose?.();
    this.dispose = null;
    this.snapshot = emptyOverview();
  }
}
