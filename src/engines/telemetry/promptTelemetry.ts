import type { StHost, TelemetryEvent } from '../../adapters/stHost';
import type {
  GenerationSample,
  PromptBucket,
  PromptBuckets,
  TelemetryState,
  TrafficSample,
} from '../../types/contract';
import { done, fail } from '../../kernel/results';
import { installTraffic, type TrafficLease } from './fetchPipeline';

const keys = ['system', 'worldInfo', 'character', 'history', 'lastInput', 'residual'] as const;
const estimate = (chars: number) => Math.ceil(chars / 2);
const count = (chars: number) => ({ chars, estimatedTokens: estimate(chars) });
type Counts = Record<PromptBucket, number>;
interface Input {
  source: 'text' | 'chat';
  counts: Counts;
  partial: boolean;
  actual?: number;
}
interface Round {
  id: number;
  startedAtMs: number;
  start: number;
  first: number | null;
  chars: number | null;
  input: Input | null;
  dry: boolean;
}
function value(o: unknown, k: string): unknown {
  return typeof o === 'object' && o !== null ? Object.getOwnPropertyDescriptor(o, k)?.value : undefined;
}
function empty(): Counts {
  return { system: 0, worldInfo: 0, character: 0, history: 0, lastInput: 0, residual: 0 };
}
function attribute(input: Input, key: PromptBucket, text: unknown) {
  if (typeof text === 'string') input.counts[key] += text.length;
  else if (text != null) input.partial = true;
}
function bucket(item: unknown, index: number, last: number): PromptBucket {
  switch (value(item, 'identifier')) {
    case 'worldInfoBefore':
    case 'worldInfoAfter':
      return 'worldInfo';
    case 'charDescription':
    case 'charPersonality':
    case 'scenario':
    case 'personaDescription':
      return 'character';
  }
  switch (value(item, 'role')) {
    case 'system':
      return 'system';
    case 'user':
      return index === last ? 'lastInput' : 'history';
    case 'assistant':
      return 'history';
    default:
      return 'residual';
  }
}
function captureChat(data: unknown): Input | null {
  const rows = value(data, 'chat');
  if (!Array.isArray(rows) || rows.length > 4096) return null;
  const input: Input = { source: 'chat', counts: empty(), partial: false };
  let last = -1;
  for (let i = rows.length - 1; i >= 0; i--)
    if (value(value(rows, String(i)), 'role') === 'user') {
      last = i;
      break;
    }
  let budget = 4096;
  for (let i = 0; i < rows.length; i++) {
    const item = value(rows, String(i)),
      key = bucket(item, i, last),
      content = value(item, 'content');
    // A generic system message can already contain merged WI and character material.
    if (key === 'residual' || key === 'system' || value(item, 'tool_calls') != null) input.partial = true;
    if (Array.isArray(content)) {
      if (content.length > budget) {
        input.partial = true;
        continue;
      }
      budget -= content.length;
      for (let j = 0; j < content.length; j++) {
        const part = value(content, String(j));
        if (value(part, 'type') === 'text' && typeof value(part, 'text') === 'string')
          attribute(input, key, value(part, 'text'));
        else input.partial = true;
      }
    } else if (typeof content === 'string') attribute(input, key, content);
    else input.partial = true;
  }
  return input;
}
function captureText(data: unknown): Input {
  const input: Input = { source: 'text', counts: empty(), partial: true };
  // storyString / mesSendString already include parts of these fields. Never add both representations.
  for (const k of ['main', 'jailbreak']) attribute(input, 'system', value(data, k));
  for (const k of ['description', 'personality', 'scenario', 'persona'])
    attribute(input, 'character', value(data, k));
  for (const k of ['worldInfoBefore', 'worldInfoAfter']) attribute(input, 'worldInfo', value(data, k));
  const rows = value(data, 'finalMesSend');
  if (Array.isArray(rows) && rows.length <= 4096) {
    for (let i = 0; i < rows.length; i++) {
      const item = value(rows, String(i));
      attribute(input, value(item, 'injected') === true ? 'residual' : 'history', value(item, 'message'));
    }
  }
  return input;
}
function summarize(input: Input | null, previous?: GenerationSample) {
  if (!input) return { source: 'unknown' as const, total: null, buckets: null, diff: null, partial: true };
  const { source, counts } = input;
  const total = count(input.actual ?? keys.reduce((sum, k) => sum + counts[k], 0));
  const buckets: Record<PromptBucket, ReturnType<typeof count>> = {
    system: count(counts.system),
    character: count(counts.character),
    worldInfo: count(counts.worldInfo),
    history: count(counts.history),
    lastInput: count(counts.lastInput),
    residual: { ...total },
  };
  for (const k of keys)
    if (k !== 'residual') {
      buckets.residual.chars -= buckets[k].chars;
      buckets.residual.estimatedTokens -= buckets[k].estimatedTokens;
    }
  let diff: PromptBuckets | null = null;
  if (previous?.source === source && previous.buckets) {
    const delta = { ...buckets };
    for (const k of keys)
      delta[k] = {
        chars: buckets[k].chars - previous.buckets[k].chars,
        estimatedTokens: buckets[k].estimatedTokens - previous.buckets[k].estimatedTokens,
      };
    diff = delta;
  }
  return { source, total, buckets, diff, partial: input.partial };
}
const initial = (): TelemetryState => ({
  enabled: false,
  trafficEnabled: false,
  traffic: [],
  rounds: [],
  active: null,
});
export class PromptTelemetry {
  state = initial();
  private current: Round | null = null;
  private prior: GenerationSample | undefined;
  private serial = 0;
  private stopping: number | null = null;
  private unsubscribe: (() => void) | null = null;
  private lease: TrafficLease | null = null;
  private dead = false;
  constructor(
    private host: StHost,
    private update: () => void,
    private live: () => boolean,
  ) {}
  private publish(part: Partial<TelemetryState>) {
    if (this.dead) return;
    this.state = { ...this.state, ...part };
    this.update();
  }
  enable(on: boolean) {
    if (typeof on !== 'boolean') return fail('telemetry', 'invalid_input');
    if (this.dead) return fail('telemetry', 'stale_expired');
    if (!!this.unsubscribe === on) return done;
    if (on) {
      this.unsubscribe = this.host.observeTelemetry((event, args) => {
        if (this.unsubscribe && !this.dead && this.live()) this.event(event, args);
      });
      if (!this.unsubscribe) return fail('telemetry', 'unsupported');
      this.publish({ enabled: true });
    } else {
      this.unsubscribe?.();
      this.unsubscribe = null;
      this.current = null;
      this.prior = undefined;
      this.stopping = null;
      this.publish({ enabled: false, active: null, rounds: [] });
    }
    return done;
  }
  traffic(on: boolean, occupied?: (marked: boolean) => boolean) {
    if (typeof on !== 'boolean') return fail('telemetry', 'invalid_input');
    if (this.dead) return fail('telemetry', 'stale_expired');
    if (!!this.lease === on) return done;
    if (on) {
      const lease = installTraffic((record: TrafficSample) => {
        if (this.lease === lease && !this.dead && this.live())
          this.publish({ traffic: [record, ...this.state.traffic.slice(0, 49)] });
      }, occupied);
      if (!lease) {
        this.publish({ trafficEnabled: false, traffic: [] });
        return fail('telemetry', 'ownership_conflict');
      }
      this.lease = lease;
    } else {
      this.lease?.release();
      this.lease = null;
    }
    this.publish({ trafficEnabled: on, traffic: [] });
    return done;
  }
  private finish(status: GenerationSample['status']) {
    const r = this.current;
    if (!r) return;
    this.current = null;
    const durationMs = Math.max(0, performance.now() - r.start);
    const speed = (n: number) => (durationMs > 0 ? Math.round((n * 100000) / durationMs) / 100 : null);
    const row: GenerationSample = {
      id: r.id,
      status,
      startedAtMs: r.startedAtMs,
      durationMs,
      ttftMs: r.first,
      chars: r.chars,
      charsPerSecond: r.chars === null ? null : speed(r.chars),
      estimatedTokensPerSecond: r.chars === null ? null : speed(estimate(r.chars)),
      usage: null,
      ...summarize(r.input, this.prior),
    };
    this.prior = row;
    if (status === 'ended') {
      this.stopping = r.id;
      // stopGeneration() can emit ENDED and then STOPPED in the same call stack.
      queueMicrotask(() => {
        if (this.stopping === row.id) this.stopping = null;
      });
    }
    this.publish({ active: null, rounds: [row, ...this.state.rounds.slice(0, 19)] });
  }
  private event(event: TelemetryEvent, args: readonly unknown[]) {
    const data = args[0];
    if (event === 'GENERATION_STARTED') {
      if (args[2] === true) {
        if (this.current) this.current.dry = true;
        return;
      }
      this.finish('interrupted');
      if (this.dead || !this.unsubscribe) return;
      this.stopping = null;
      const id = ++this.serial,
        startedAtMs = Date.now();
      this.current = {
        id,
        startedAtMs,
        start: performance.now(),
        first: null,
        chars: null,
        input: null,
        dry: false,
      };
      this.publish({ active: { id, startedAtMs, ttftMs: null } });
      return;
    }
    const r = this.current;
    if (event === 'GENERATION_STOPPED') {
      const last = this.state.rounds[0];
      if (r) this.finish('stopped');
      else if (last && this.stopping === last.id) {
        this.stopping = null;
        this.publish({ rounds: [{ ...last, status: 'stopped' }, ...this.state.rounds.slice(1)] });
      }
      return;
    }
    if (!r) return;
    if (event === 'GENERATION_ENDED') {
      this.finish('ended');
      return;
    }
    if (event === 'STREAM_TOKEN_RECEIVED') {
      // 1.19.1 script.js:3886/3895 emits cumulative text, including revisions.
      if (typeof data !== 'string') return;
      r.chars = data.length;
      if (r.first === null && data.length) {
        r.first = Math.max(0, performance.now() - r.start);
        this.publish({ active: { id: r.id, startedAtMs: r.startedAtMs, ttftMs: r.first } });
      }
      return;
    }
    if (value(data, 'dryRun') === true) {
      r.dry = false;
      return;
    }
    if (event === 'CHAT_COMPLETION_PROMPT_READY') {
      r.input = captureChat(data);
      r.dry = false;
    } else if (event === 'GENERATE_BEFORE_COMBINE_PROMPTS') {
      if (!r.dry && !r.input) r.input = captureText(data);
    } else if (event === 'GENERATE_AFTER_COMBINE_PROMPTS') {
      const full = value(data, 'prompt');
      if (r.input?.source === 'text' && typeof full === 'string') r.input.actual = full.length;
    }
  }
  session() {
    this.finish('interrupted');
    this.prior = undefined;
    this.stopping = null;
  }
  clear() {
    this.lease?.clear();
    this.current = null;
    this.prior = undefined;
    this.stopping = null;
    this.publish({ rounds: [], traffic: [], active: null });
  }
  destroy() {
    this.dead = true;
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.lease?.release();
    this.lease = null;
    this.prior = undefined;
    this.current = null;
    this.stopping = null;
    this.state = initial();
  }
}
