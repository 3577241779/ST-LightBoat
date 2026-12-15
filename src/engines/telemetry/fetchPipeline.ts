import type { TrafficSample } from '../../types/contract';
import { attempt } from '../../kernel/results';

const slot = Symbol.for('st-lightboat.fetchPipeline.v1');
type Sink = (record: TrafficSample) => void;
type Client = { write: Sink; from: number };
type Transport = Window['fetch'];
// The public symbol proves occupancy only. Capabilities and callbacks never leave this module.
const owned = new WeakMap<Window, Pipeline>();
interface Pipeline {
  readonly tag: object;
  base: Transport;
  wrapper: Transport;
  clients: Set<Client>;
  serial: number;
  inflight: number;
}
export interface TrafficLease {
  clear(): void;
  release(): void;
}
type Start = Pick<TrafficSample, 'method' | 'pathname' | 'reqBytesApprox' | 'startedAtMs' | 'id'>;

// Only inspect a plain data property, never iterate request headers or replay getters.
function field(obj: unknown, name: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined;
  return Object.getOwnPropertyDescriptor(obj, name)?.value;
}
function verb(raw: unknown): TrafficSample['method'] {
  const value = typeof raw === 'string' && raw.length <= 9 ? raw.toUpperCase() : '';
  switch (value) {
    case 'POST':
    case 'GET':
    case 'HEAD':
    case 'PATCH':
    case 'PUT':
    case 'DELETE':
    case 'OPTIONS':
      return value;
    default:
      return 'OTHER';
  }
}
// Never publish host/userinfo, query, hash or arbitrary path components (e.g. keys or chat names).
const routes = new Set(
  'api backends chat-completions text-completions generate status models settings chats get save delete search rename export import group groups characters all worldinfo stats extensions tokenizers count images files assets secrets ping csrf-token users list thumbnails thumbnail proxy openai anthropic google v1 chat completions messages embeddings test'.split(
    ' ',
  ),
);
function path(input: unknown) {
  const text =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : typeof Request !== 'undefined' && input instanceof Request
          ? input.url
          : '';
  if (!text || text.length > 8192) return '/…';
  const url = new URL(text, window.location.href);
  if (!['http:', 'https:'].includes(url.protocol)) return '/…';
  return (
    url.pathname
      .split('/')
      .slice(0, 12)
      .map((s) => (!s || routes.has(s) ? s : '…'))
      .join('/') || '/'
  );
}
function size(body: unknown) {
  if (typeof body === 'string' && body.length <= 262144) return new TextEncoder().encode(body).byteLength;
  if (body instanceof Blob) return body.size;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return body.byteLength;
  return null;
}
function details(args: readonly unknown[], id: number, startedAtMs: number): Start {
  const [input, init] = args;
  const method =
    field(init, 'method') ??
    (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
  const bytes = size(field(init, 'body'));
  return {
    id,
    startedAtMs,
    method: verb(method),
    pathname: path(input),
    reqBytesApprox: typeof bytes === 'number' && Number.isSafeInteger(bytes) && bytes >= 0 ? bytes : null,
  };
}
function publish(pipe: Pipeline, info: Start, durationMs: number, response?: Response) {
  if (durationMs > 120_000 || ![...pipe.clients].some((client) => info.id >= client.from)) return;
  const length = attempt(() => response?.headers.get('content-length'), null);
  const type = attempt(() => response?.headers.get('content-type'), null);
  const bytes = typeof length === 'string' && /^\d{1,15}$/.test(length) ? Number(length) : null;
  const status = attempt(() => response?.status, null);
  const sample: TrafficSample = Object.freeze({
    ...info,
    status:
      typeof status === 'number' && Number.isInteger(status) && status >= 0 && status <= 599 ? status : null,
    ok: attempt(() => response?.ok === true, false),
    durationMs,
    resBytesApprox: bytes,
    isStream: typeof type === 'string' && /^(?:text\/event-stream|application\/(?:x-)?ndjson)\b/i.test(type),
  });
  for (const client of [...pipe.clients])
    if (pipe.clients.has(client) && info.id >= client.from) attempt(() => client.write(sample), undefined);
}
// Never retain input/init in a settlement callback. No body clone, retry, SSE reader or await on the main path.
function tap(pipe: Pipeline, info: Start, time: number, result: Promise<Response>) {
  pipe.inflight++;
  const settle = (r?: Response) => {
    pipe.inflight--;
    attempt(() => {
      const elapsed = Math.max(0, performance.now() - time);
      queueMicrotask(() => attempt(() => publish(pipe, info, elapsed, r), undefined));
    }, undefined);
  };
  try {
    void result.then(settle, () => settle());
  } catch {
    pipe.inflight--;
  }
}
function create(base: Transport): Pipeline {
  const pipe: Pipeline = {
    tag: Object.freeze({}),
    base,
    wrapper: base,
    clients: new Set(),
    serial: 0,
    inflight: 0,
  };
  pipe.wrapper = new Proxy(base, {
    apply(target, self, args: unknown[]) {
      if (!pipe.clients.size || pipe.inflight >= 32) return Reflect.apply(target, self, args);
      const clock = attempt(() => ({ time: performance.now(), start: Date.now() }), null);
      if (!clock) return Reflect.apply(target, self, args);
      const { time, start } = clock,
        id = ++pipe.serial;
      let result: Promise<Response>;
      try {
        result = Reflect.apply(target, self, args);
      } catch (e) {
        attempt(() => {
          const info = details(args, id, start),
            elapsed = Math.max(0, performance.now() - time);
          queueMicrotask(() => attempt(() => publish(pipe, info, elapsed), undefined));
        }, undefined);
        throw e;
      }
      attempt(() => tap(pipe, details(args, id, start), time, result), undefined);
      return result;
    },
  });
  return pipe;
}
function registry(): Pipeline | undefined {
  const existing = Object.getOwnPropertyDescriptor(window, slot);
  if (!existing) return undefined;
  const known = owned.get(window);
  if (!known || known.tag !== existing.value) throw Error();
  return known;
}
function release(pipe: Pipeline, client: Client) {
  if (!pipe.clients.delete(client) || pipe.clients.size) return;
  // An outside wrapper may still call us. Leave an inert pass-through and never pull it out.
  if (window.fetch !== pipe.wrapper) return;
  window.fetch = pipe.base;
  try {
    if (registry() === pipe) Reflect.deleteProperty(window, slot);
  } finally {
    owned.delete(window);
  }
}
/** Called only after explicit opt-in. No side effects at module load. */
export function installTraffic(write: Sink, occupied?: (marked: boolean) => boolean): TrafficLease | null {
  if (typeof window === 'undefined' || window.top !== window) return null;
  try {
    const current = window.fetch;
    if (typeof current !== 'function') return null;
    if (occupied) {
      const tag = Object.getOwnPropertyDescriptor(
        current,
        Symbol.for('norocos.st-traffic-inspector.fetch-wrapper'),
      )?.value;
      const marked = !!tag && typeof Object.getOwnPropertyDescriptor(tag, 'original')?.value === 'function';
      if (occupied(marked)) return null;
    }
    const prior = registry();
    if (!prior && owned.has(window)) return null;
    if (prior && current !== prior.wrapper && (prior.clients.size || current !== prior.base)) return null;
    const pipe = prior ?? create(current);
    if (!prior) {
      Object.defineProperty(window, slot, { value: pipe.tag, configurable: true });
      owned.set(window, pipe);
    }
    if (current !== pipe.wrapper) {
      try {
        if (window.fetch !== pipe.base) throw Error();
        window.fetch = pipe.wrapper;
        if (window.fetch !== pipe.wrapper) throw Error();
      } catch {
        if (!prior && registry() === pipe) {
          Reflect.deleteProperty(window, slot);
          owned.delete(window);
        }
        return null;
      }
    }
    const client = { write, from: pipe.serial + 1 };
    pipe.clients.add(client);
    return {
      clear() {
        client.from = pipe.serial + 1;
      },
      release() {
        attempt(() => release(pipe, client), undefined);
      },
    };
  } catch {
    return null;
  }
}
