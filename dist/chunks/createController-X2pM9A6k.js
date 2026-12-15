import { a as P, f as w, d as O, r as ke, e as V, b as tt, i as Yt } from "./results-Dtife7gz.js";
import { c as ee, e as De, f as Ce, i as st, g as Zt, s as yt, h as Xt, j as Ge, k as bt, r as es, S as ts, d as ss, p as is, H as rs, l as ns } from "./stHost-8mBbKUjq.js";
import { b as wt, c as Pe, u as as, a as os, w as vt } from "./roots-sY3G9w5n.js";
import { a as kt, k as cs, f as ls, b as us, t as ds } from "./nextPreferences-ukoG65SH.js";
import { L as Fe, a as D } from "./contract-Chm80AUm.js";
import { f as _t, r as St } from "./index-WQDfPU_E.js";
const He = Symbol.for("st-lightboat.fetchPipeline.v1"), Ie = /* @__PURE__ */ new WeakMap();
function Et(i, e) {
  if (!(!i || typeof i != "object"))
    return Object.getOwnPropertyDescriptor(i, e)?.value;
}
function hs(i) {
  const e = typeof i == "string" && i.length <= 9 ? i.toUpperCase() : "";
  switch (e) {
    case "POST":
    case "GET":
    case "HEAD":
    case "PATCH":
    case "PUT":
    case "DELETE":
    case "OPTIONS":
      return e;
    default:
      return "OTHER";
  }
}
const fs = new Set(
  "api backends chat-completions text-completions generate status models settings chats get save delete search rename export import group groups characters all worldinfo stats extensions tokenizers count images files assets secrets ping csrf-token users list thumbnails thumbnail proxy openai anthropic google v1 chat completions messages embeddings test".split(
    " "
  )
);
function ps(i) {
  const e = typeof i == "string" ? i : i instanceof URL ? i.href : typeof Request < "u" && i instanceof Request ? i.url : "";
  if (!e || e.length > 8192) return "/…";
  const s = new URL(e, window.location.href);
  return ["http:", "https:"].includes(s.protocol) ? s.pathname.split("/").slice(0, 12).map((t) => !t || fs.has(t) ? t : "…").join("/") || "/" : "/…";
}
function gs(i) {
  return typeof i == "string" && i.length <= 262144 ? new TextEncoder().encode(i).byteLength : i instanceof Blob ? i.size : i instanceof ArrayBuffer || ArrayBuffer.isView(i) ? i.byteLength : null;
}
function xt(i, e, s) {
  const [t, r] = i, n = Et(r, "method") ?? (typeof Request < "u" && t instanceof Request ? t.method : "GET"), a = gs(Et(r, "body"));
  return {
    id: e,
    startedAtMs: s,
    method: hs(n),
    pathname: ps(t),
    reqBytesApprox: typeof a == "number" && Number.isSafeInteger(a) && a >= 0 ? a : null
  };
}
function Dt(i, e, s, t) {
  if (s > 12e4 || ![...i.clients].some((l) => e.id >= l.from)) return;
  const r = P(() => t?.headers.get("content-length"), null), n = P(() => t?.headers.get("content-type"), null), a = typeof r == "string" && /^\d{1,15}$/.test(r) ? Number(r) : null, o = P(() => t?.status, null), c = Object.freeze({
    ...e,
    status: typeof o == "number" && Number.isInteger(o) && o >= 0 && o <= 599 ? o : null,
    ok: P(() => t?.ok === !0, !1),
    durationMs: s,
    resBytesApprox: a,
    isStream: typeof n == "string" && /^(?:text\/event-stream|application\/(?:x-)?ndjson)\b/i.test(n)
  });
  for (const l of [...i.clients])
    i.clients.has(l) && e.id >= l.from && P(() => l.write(c), void 0);
}
function ms(i, e, s, t) {
  i.inflight++;
  const r = (n) => {
    i.inflight--, P(() => {
      const a = Math.max(0, performance.now() - s);
      queueMicrotask(() => P(() => Dt(i, e, a, n), void 0));
    }, void 0);
  };
  try {
    t.then(r, () => r());
  } catch {
    i.inflight--;
  }
}
function ys(i) {
  const e = {
    tag: Object.freeze({}),
    base: i,
    wrapper: i,
    clients: /* @__PURE__ */ new Set(),
    serial: 0,
    inflight: 0
  };
  return e.wrapper = new Proxy(i, {
    apply(s, t, r) {
      if (!e.clients.size || e.inflight >= 32) return Reflect.apply(s, t, r);
      const n = P(() => ({ time: performance.now(), start: Date.now() }), null);
      if (!n) return Reflect.apply(s, t, r);
      const { time: a, start: o } = n, c = ++e.serial;
      let l;
      try {
        l = Reflect.apply(s, t, r);
      } catch (d) {
        throw P(() => {
          const f = xt(r, c, o), h = Math.max(0, performance.now() - a);
          queueMicrotask(() => P(() => Dt(e, f, h), void 0));
        }, void 0), d;
      }
      return P(() => ms(e, xt(r, c, o), a, l), void 0), l;
    }
  }), e;
}
function it() {
  const i = Object.getOwnPropertyDescriptor(window, He);
  if (!i) return;
  const e = Ie.get(window);
  if (!e || e.tag !== i.value) throw Error();
  return e;
}
function bs(i, e) {
  if (!(!i.clients.delete(e) || i.clients.size) && window.fetch === i.wrapper) {
    window.fetch = i.base;
    try {
      it() === i && Reflect.deleteProperty(window, He);
    } finally {
      Ie.delete(window);
    }
  }
}
function ws(i) {
  if (typeof window > "u" || window.top !== window) return null;
  try {
    const e = window.fetch;
    if (typeof e != "function") return null;
    const s = it();
    if (!s && Ie.has(window) || s && e !== s.wrapper && (s.clients.size || e !== s.base)) return null;
    const t = s ?? ys(e);
    if (s || (Object.defineProperty(window, He, { value: t.tag, configurable: !0 }), Ie.set(window, t)), e !== t.wrapper)
      try {
        if (window.fetch !== t.base || (window.fetch = t.wrapper, window.fetch !== t.wrapper)) throw Error();
      } catch {
        return !s && it() === t && (Reflect.deleteProperty(window, He), Ie.delete(window)), null;
      }
    const r = { write: i, from: t.serial + 1 };
    return t.clients.add(r), {
      clear() {
        r.from = t.serial + 1;
      },
      release() {
        P(() => bs(t, r), void 0);
      }
    };
  } catch {
    return null;
  }
}
const Je = ["system", "worldInfo", "character", "history", "lastInput", "residual"], Ht = (i) => Math.ceil(i / 2), ge = (i) => ({ chars: i, estimatedTokens: Ht(i) });
function j(i, e) {
  return typeof i == "object" && i !== null ? Object.getOwnPropertyDescriptor(i, e)?.value : void 0;
}
function Ut() {
  return { system: 0, worldInfo: 0, character: 0, history: 0, lastInput: 0, residual: 0 };
}
function ye(i, e, s) {
  typeof s == "string" ? i.counts[e] += s.length : s != null && (i.partial = !0);
}
function vs(i, e, s) {
  switch (j(i, "identifier")) {
    case "worldInfoBefore":
    case "worldInfoAfter":
      return "worldInfo";
    case "charDescription":
    case "charPersonality":
    case "scenario":
    case "personaDescription":
      return "character";
  }
  switch (j(i, "role")) {
    case "system":
      return "system";
    case "user":
      return e === s ? "lastInput" : "history";
    case "assistant":
      return "history";
    default:
      return "residual";
  }
}
function ks(i) {
  const e = j(i, "chat");
  if (!Array.isArray(e) || e.length > 4096) return null;
  const s = { source: "chat", counts: Ut(), partial: !1 };
  let t = -1;
  for (let n = e.length - 1; n >= 0; n--)
    if (j(j(e, String(n)), "role") === "user") {
      t = n;
      break;
    }
  let r = 4096;
  for (let n = 0; n < e.length; n++) {
    const a = j(e, String(n)), o = vs(a, n, t), c = j(a, "content");
    if ((o === "residual" || o === "system" || j(a, "tool_calls") != null) && (s.partial = !0), Array.isArray(c)) {
      if (c.length > r) {
        s.partial = !0;
        continue;
      }
      r -= c.length;
      for (let l = 0; l < c.length; l++) {
        const d = j(c, String(l));
        j(d, "type") === "text" && typeof j(d, "text") == "string" ? ye(s, o, j(d, "text")) : s.partial = !0;
      }
    } else typeof c == "string" ? ye(s, o, c) : s.partial = !0;
  }
  return s;
}
function _s(i) {
  const e = { source: "text", counts: Ut(), partial: !0 };
  for (const t of ["main", "jailbreak"]) ye(e, "system", j(i, t));
  for (const t of ["description", "personality", "scenario", "persona"])
    ye(e, "character", j(i, t));
  for (const t of ["worldInfoBefore", "worldInfoAfter"]) ye(e, "worldInfo", j(i, t));
  const s = j(i, "finalMesSend");
  if (Array.isArray(s) && s.length <= 4096)
    for (let t = 0; t < s.length; t++) {
      const r = j(s, String(t));
      ye(e, j(r, "injected") === !0 ? "residual" : "history", j(r, "message"));
    }
  return e;
}
function Ss(i, e) {
  if (!i) return { source: "unknown", total: null, buckets: null, diff: null, partial: !0 };
  const { source: s, counts: t } = i, r = ge(i.actual ?? Je.reduce((o, c) => o + t[c], 0)), n = {
    system: ge(t.system),
    character: ge(t.character),
    worldInfo: ge(t.worldInfo),
    history: ge(t.history),
    lastInput: ge(t.lastInput),
    residual: { ...r }
  };
  for (const o of Je)
    o !== "residual" && (n.residual.chars -= n[o].chars, n.residual.estimatedTokens -= n[o].estimatedTokens);
  let a = null;
  if (e?.source === s && e.buckets) {
    const o = { ...n };
    for (const c of Je)
      o[c] = {
        chars: n[c].chars - e.buckets[c].chars,
        estimatedTokens: n[c].estimatedTokens - e.buckets[c].estimatedTokens
      };
    a = o;
  }
  return { source: s, total: r, buckets: n, diff: a, partial: i.partial };
}
const Mt = () => ({
  enabled: !1,
  trafficEnabled: !1,
  traffic: [],
  rounds: [],
  active: null
});
class Es {
  constructor(e, s, t) {
    this.host = e, this.update = s, this.live = t;
  }
  state = Mt();
  current = null;
  prior;
  serial = 0;
  stopping = null;
  unsubscribe = null;
  lease = null;
  dead = !1;
  publish(e) {
    this.dead || (this.state = { ...this.state, ...e }, this.update());
  }
  enable(e) {
    if (typeof e != "boolean") return w("telemetry", "invalid_input");
    if (this.dead) return w("telemetry", "stale_expired");
    if (!!this.unsubscribe === e) return O;
    if (e) {
      if (this.unsubscribe = this.host.observeTelemetry((s, t) => {
        this.unsubscribe && !this.dead && this.live() && this.event(s, t);
      }), !this.unsubscribe) return w("telemetry", "unsupported");
      this.publish({ enabled: !0 });
    } else
      this.unsubscribe?.(), this.unsubscribe = null, this.current = null, this.prior = void 0, this.stopping = null, this.publish({ enabled: !1, active: null, rounds: [] });
    return O;
  }
  traffic(e) {
    if (typeof e != "boolean") return w("telemetry", "invalid_input");
    if (this.dead) return w("telemetry", "stale_expired");
    if (!!this.lease === e) return O;
    if (e) {
      const s = ws((t) => {
        this.lease === s && !this.dead && this.live() && this.publish({ traffic: [t, ...this.state.traffic.slice(0, 49)] });
      });
      if (!s) return w("telemetry", "ownership_conflict");
      this.lease = s;
    } else
      this.lease?.release(), this.lease = null;
    return this.publish({ trafficEnabled: e, traffic: [] }), O;
  }
  finish(e) {
    const s = this.current;
    if (!s) return;
    this.current = null;
    const t = Math.max(0, performance.now() - s.start), r = (a) => t > 0 ? Math.round(a * 1e5 / t) / 100 : null, n = {
      id: s.id,
      status: e,
      startedAtMs: s.startedAtMs,
      durationMs: t,
      ttftMs: s.first,
      chars: s.chars,
      charsPerSecond: s.chars === null ? null : r(s.chars),
      estimatedTokensPerSecond: s.chars === null ? null : r(Ht(s.chars)),
      usage: null,
      ...Ss(s.input, this.prior)
    };
    this.prior = n, e === "ended" && (this.stopping = s.id, queueMicrotask(() => {
      this.stopping === n.id && (this.stopping = null);
    })), this.publish({ active: null, rounds: [n, ...this.state.rounds.slice(0, 19)] });
  }
  event(e, s) {
    const t = s[0];
    if (e === "GENERATION_STARTED") {
      if (s[2] === !0) {
        this.current && (this.current.dry = !0);
        return;
      }
      if (this.finish("interrupted"), this.dead || !this.unsubscribe) return;
      this.stopping = null;
      const n = ++this.serial, a = Date.now();
      this.current = {
        id: n,
        startedAtMs: a,
        start: performance.now(),
        first: null,
        chars: null,
        input: null,
        dry: !1
      }, this.publish({ active: { id: n, startedAtMs: a, ttftMs: null } });
      return;
    }
    const r = this.current;
    if (e === "GENERATION_STOPPED") {
      const n = this.state.rounds[0];
      r ? this.finish("stopped") : n && this.stopping === n.id && (this.stopping = null, this.publish({ rounds: [{ ...n, status: "stopped" }, ...this.state.rounds.slice(1)] }));
      return;
    }
    if (r) {
      if (e === "GENERATION_ENDED") {
        this.finish("ended");
        return;
      }
      if (e === "STREAM_TOKEN_RECEIVED") {
        if (typeof t != "string") return;
        r.chars = t.length, r.first === null && t.length && (r.first = Math.max(0, performance.now() - r.start), this.publish({ active: { id: r.id, startedAtMs: r.startedAtMs, ttftMs: r.first } }));
        return;
      }
      if (j(t, "dryRun") === !0) {
        r.dry = !1;
        return;
      }
      if (e === "CHAT_COMPLETION_PROMPT_READY")
        r.input = ks(t), r.dry = !1;
      else if (e === "GENERATE_BEFORE_COMBINE_PROMPTS")
        !r.dry && !r.input && (r.input = _s(t));
      else if (e === "GENERATE_AFTER_COMBINE_PROMPTS") {
        const n = j(t, "prompt");
        r.input?.source === "text" && typeof n == "string" && (r.input.actual = n.length);
      }
    }
  }
  session() {
    this.finish("interrupted"), this.prior = void 0, this.stopping = null;
  }
  clear() {
    this.lease?.clear(), this.current = null, this.prior = void 0, this.stopping = null, this.publish({ rounds: [], traffic: [], active: null });
  }
  destroy() {
    this.dead = !0, this.unsubscribe?.(), this.unsubscribe = null, this.lease?.release(), this.lease = null, this.prior = void 0, this.current = null, this.stopping = null, this.state = Mt();
  }
}
const At = [
  "history",
  "truncation",
  "stream",
  "cards",
  "effects"
];
function xs(i, e) {
  if (!e.account) return "unverified_account";
  if (i === "truncation") return e.controls ? null : "unsupported";
  if (!e.loaded) return "loading_chat";
  if (!e.mounted) return "ambiguous_root";
  if (i === "stream" || i === "history") {
    if (!e.unique) return "ambiguous_root";
    if (e.competing) return "owner_conflict";
    if (!e[i]) return "unsupported";
  }
  return null;
}
function Ms(i, e, s) {
  return {
    history: e || i.autoHistory,
    truncation: s,
    stream: i.streamGuard,
    cards: i.coverCards,
    effects: i.foldCode || i.reduceBlur || i.reduceShadows
  };
}
class lt {
  controller = new AbortController();
  signal = this.controller.signal;
  stack = /* @__PURE__ */ new Set();
  closing;
  unlink;
  stamp;
  constructor(e) {
    this.stamp = Object.freeze({ ...e });
  }
  child(e) {
    const s = new lt(e);
    return s.unlink = this.defer(() => s.close()), s;
  }
  defer(e) {
    if (this.signal.aborted)
      try {
        Promise.resolve(e()).catch(() => {
        });
      } catch {
      }
    else this.stack.add(e);
    return () => {
      this.stack.delete(e);
    };
  }
  close() {
    if (this.closing) return this.closing;
    let e;
    this.closing = new Promise((r) => {
      e = r;
    }), this.unlink?.(), this.controller.abort();
    const s = [...this.stack].reverse();
    this.stack.clear();
    const t = s.map(async (r) => {
      try {
        return await r() !== !1;
      } catch {
        return !1;
      }
    });
    return Promise.all(t).then((r) => e(r.every(Boolean))), this.closing;
  }
}
class As {
  constructor(e, s = () => {
  }) {
    this.notify = s;
    for (const n of e) {
      if (this.defs.has(n.id)) throw Error("duplicate module");
      this.defs.set(n.id, { ...n, dependencies: [...n.dependencies ?? []] });
    }
    const t = /* @__PURE__ */ new Set(), r = (n) => {
      if (this.order.includes(n)) return;
      if (t.has(n)) throw Error("cyclic dependency");
      const a = this.defs.get(n);
      if (!a) throw Error("missing dependency");
      t.add(n), a.dependencies?.forEach(r), t.delete(n), this.order.push(n);
    };
    this.defs.forEach((n) => r(n.id));
  }
  defs = /* @__PURE__ */ new Map();
  order = [];
  slots = /* @__PURE__ */ new Map();
  phases = /* @__PURE__ */ new Map();
  target = /* @__PURE__ */ new Map();
  chain = Promise.resolve();
  draining = /* @__PURE__ */ new Set();
  // 同一失败请求不随无关 DOM 变化重试；归还失败时本实例放弃该能力。
  failed = /* @__PURE__ */ new Map();
  unsafe = /* @__PURE__ */ new Set();
  dead = !1;
  serial = 0;
  phase(e) {
    return this.phases.get(e) ?? "off";
  }
  set(e, s, t = null) {
    this.phases.set(e, s);
    try {
      this.notify(e, s, t);
    } catch {
    }
  }
  drain(e, s = !1) {
    const t = this.slots.get(e);
    if (!t) return;
    this.slots.delete(e);
    const n = t.scope.close().then((a) => {
      this.draining.delete(n), a || this.unsafe.add(e), s && this.failed.set(e, t.request), this.slots.has(e) || (!a || s ? this.set(e, "faulted", a ? "mount_failed" : "cleanup_failed") : this.set(e, "off"));
    });
    this.draining.add(n), this.set(e, "draining");
  }
  /** 同一请求复用同一不可变 stamp。替换只撤失效子图，不把主题更新变成整页重挂。 */
  reconcile(e) {
    if (this.dead) return this.chain;
    const s = new Map(e);
    for (const [n, a] of s) {
      const o = this.defs.get(n);
      if (!o) throw Error("unknown module");
      for (const c of o.dependencies ?? [])
        s.has(c) || s.set(c, this.target.get(c) ?? a);
    }
    this.target = s;
    const t = /* @__PURE__ */ new Set();
    for (const n of this.order)
      (this.slots.get(n)?.request !== s.get(n) || this.defs.get(n)?.dependencies?.some((a) => t.has(a))) && t.add(n);
    for (const n of [...this.order].reverse())
      t.has(n) && this.drain(n), s.has(n) || this.failed.delete(n), !s.has(n) && this.phase(n) === "faulted" && this.set(n, "off");
    const r = async () => {
      await Promise.all(this.draining);
      for (const n of this.order) {
        if (this.dead || s !== this.target) return;
        const a = s.get(n);
        if (!a || this.slots.has(n)) continue;
        if (this.unsafe.has(n)) {
          this.set(n, "faulted", "cleanup_failed");
          continue;
        }
        if (this.failed.get(n) === a) {
          this.set(n, "faulted", "mount_failed");
          continue;
        }
        this.failed.delete(n);
        const o = this.defs.get(n);
        if (o.dependencies?.some((f) => this.phase(f) !== "active")) {
          this.set(n, "faulted", "dependency");
          continue;
        }
        const c = new lt({ ...a, moduleEpoch: ++this.serial }), l = { scope: c, request: a };
        this.slots.set(n, l);
        const d = () => !this.dead && !c.signal.aborted && this.slots.get(n) === l && this.target.get(n) === a;
        try {
          if (this.set(n, "loading"), !d()) continue;
          const f = await o.load();
          if (!d() || (this.set(n, "mounting"), !d())) continue;
          await f(c), d() && this.set(n, "active");
        } catch {
          d() && this.drain(n, !0);
        }
      }
      await Promise.all(this.draining);
    };
    return this.chain = this.chain.then(r, r), this.chain;
  }
  destroy() {
    this.dead = !0, this.target.clear();
    for (const e of [...this.order].reverse()) this.drain(e);
    return Promise.all(this.draining).then(() => {
    });
  }
}
const Ee = { requested: !1, phase: "off", reason: null }, xe = {
  history: { phase: "idle", reason: null, loaded: 0, batch: 0 },
  truncation: { phase: "idle", reason: null, previous: null, applied: null, revision: 0 },
  stream: { active: !1, reading: !1, showFollow: !1, leased: !1, blockedWrites: 0, reason: null },
  cards: { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0, reason: null },
  effects: { folded: 0, blur: !1, shadows: !1, reason: null }
};
function Cs(i, e, s, t, r, n, a) {
  const o = i.doc, c = ee(i.account());
  let l = s, d = 0, f = 0, h = !1, y = !1, S = !1, b = !1, C = !1, g = "loaded_from_host", M = {
    history: Ee,
    truncation: Ee,
    stream: Ee,
    cards: Ee,
    effects: Ee
  }, A = xe;
  const x = {}, R = /* @__PURE__ */ new Map();
  let te = null;
  const N = () => !h && n() && !!c && c === ee(i.account()), Z = () => ({ preferences: l, persistenceStatus: g, modules: M, ...A });
  function H(m, p) {
    const v = M[m];
    v.phase === p.phase && v.requested === p.requested && v.reason === p.reason || (M = { ...M, [m]: p });
  }
  function k(m, p, v) {
    return {
      id: m,
      load: async () => {
        const T = i.sessionGuard(), I = await p();
        return (E) => {
          const { stamp: q } = E, W = () => !E.signal.aborted && N() && (m === "truncation" || i.loadEpoch === q.loadEpoch && T());
          if (!W()) throw Error("stale");
          const ce = I(
            v({
              stamp: q,
              valid: W,
              emit: (pe) => {
                W() && (A = { ...A, [m]: { ...pe } }, a());
              }
            })
          );
          E.defer(() => (x[m] === ce && delete x[m], ce.dispose())), W() && (x[m] = ce);
        };
      }
    };
  }
  const re = () => as(o, i.chatElement), ne = () => Pe(o), G = () => i.generating(), ae = new As(
    [
      k(
        "history",
        async () => (await import("./historyBridge-DumCMIzA.js")).mountHistory,
        (m) => ({
          ...m,
          document: o,
          root: re,
          canLoad: () => i.canPrepend(),
          auto: l.autoHistory,
          pageSize: () => {
            const p = i.truncation();
            return p.status === "paginated" ? Math.min(p.count, 1e3) : 30;
          },
          message: (p) => i.context().chat?.[p],
          more: i.more,
          arbiter: r
        })
      ),
      k(
        "truncation",
        async () => (await import("./truncationBridge-ppLNexzv.js")).mountTruncation,
        (m) => ({
          ...m,
          document: o,
          account: c ?? "",
          read: () => i.context().powerUserSettings?.chat_truncation,
          // dispose 在 Scope 先行撤权后仍可归还同账户、同实例、归属明确的写值。
          valid: () => !!c && c === ee(i.account())
        })
      ),
      k(
        "stream",
        async () => (await import("./streamingBridge-DVUCF_RV.js")).mountStream,
        (m) => ({
          ...m,
          document: o,
          root: re,
          hub: t,
          arbiter: r,
          generating: G,
          enhanced: !0,
          context: () => i.context(),
          loadEpoch: () => i.loadEpoch,
          processor: () => i.processor,
          chatElement: () => i.chatElement
        })
      ),
      k(
        "cards",
        async () => (await import("./cardBridge-DtKQjYk0.js")).mountCards,
        (m) => ({
          ...m,
          document: o,
          root: ne,
          hub: t,
          generating: G,
          chat: () => i.context().chat ?? [],
          keep: l.keep,
          cooperate: l.cooperate,
          releaseMedia: l.releaseMedia
        })
      ),
      k(
        "effects",
        async () => (await import("./effectsBridge-CpVN7_W1.js")).mountEffects,
        (m) => ({
          ...m,
          document: o,
          root: ne,
          hub: t,
          generating: G,
          foldCode: l.foldCode,
          reduceBlur: l.reduceBlur,
          reduceShadows: l.reduceShadows
        })
      )
    ],
    (m, p, v) => {
      if (h) return;
      const T = M[m];
      H(m, { ...T, phase: p, reason: v ?? (p === "active" ? null : T.reason) }), (p === "draining" || p === "off" || p === "faulted") && (m === "history" && !l.autoHistory && A.history.phase !== "loading" || m === "truncation" && A.truncation.phase === "released" || (A = { ...A, [m]: xe[m] })), a();
    }
  );
  function de() {
    const m = i.context(), p = ne();
    return {
      account: !!c && c === ee(i.account()),
      loaded: i.loaded(),
      mounted: !!p,
      unique: !!re(),
      competing: !!p?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor") || !!(o.defaultView && Reflect.get(o.defaultView, "__stChatRenderOptimizerLoaded")),
      history: !!i.more,
      stream: !!m.eventSource && !!m.eventTypes?.STREAM_TOKEN_RECEIVED && !!m.eventTypes.GENERATION_STARTED,
      controls: !!wt(o, "chat_truncation") && !!wt(o, "chat_truncation_counter")
    };
  }
  function Y(m = []) {
    if (h || !n()) return Promise.resolve();
    const p = Ms(l, y, S), v = At.some((q) => p[q]), T = v ? de() : null, I = v ? ne() : null, E = I !== te;
    te = I;
    for (const q of At) {
      const W = ae.phase(q) === "faulted" ? M[q].reason : null, ce = p[q] && T ? xs(q, T) : null;
      if (H(q, {
        requested: p[q],
        phase: ae.phase(q),
        reason: ce ?? (p[q] ? W : null)
      }), !p[q] || ce) {
        R.delete(q);
        continue;
      }
      const pe = q === "truncation" ? 0 : i.loadEpoch;
      (m.includes(q) || R.get(q)?.loadEpoch !== pe || q !== "truncation" && E) && R.set(
        q,
        Object.freeze({
          documentEpoch: e,
          accountEpoch: e,
          loadEpoch: pe,
          moduleEpoch: 0,
          configRev: d
        })
      );
    }
    return ae.reconcile(R);
  }
  function J() {
    const m = i.settings();
    return N() && m.status === "known_writable" && !m.preferences.persistedSafeMode && !!i.nextSettings();
  }
  const z = () => w("runtime", "stale_expired"), $ = () => w("fluidity", "invalid_input"), F = () => w("fluidity", "unsupported");
  async function U(m) {
    if (!n() || h) return z();
    if (!J()) return w("config", "access_denied");
    const p = l, v = [];
    if (p.autoHistory !== m.autoHistory && v.push("history"), (p.keep !== m.keep || p.cooperate !== m.cooperate || p.releaseMedia !== m.releaseMedia) && v.push("cards"), (p.foldCode !== m.foldCode || p.reduceBlur !== m.reduceBlur || p.reduceShadows !== m.reduceShadows) && v.push("effects"), Object.keys(m).every((W) => Reflect.get(p, W) === Reflect.get(m, W)) && g !== "save_rejected_page_only")
      return O;
    l = Object.freeze(m);
    const T = ++d, I = i.saveNext(m);
    g = "save_requested_debounced";
    const E = Y(v);
    a();
    const [q] = await Promise.all([I, E]);
    return !N() || T !== d ? z() : q ? O : (g = "save_rejected_page_only", a(), w("config", "access_denied"));
  }
  const X = {
    async setThemeMode(m) {
      return ds(m) ? U({ ...l, themeMode: m }) : $();
    },
    async setPerfPreset(m) {
      if (!us(m)) return $();
      const p = m !== "conservative", v = m === "aggressive";
      return U({
        ...kt,
        keep: l.keep,
        themeMode: l.themeMode,
        perfPreset: m,
        streamGuard: p,
        coverCards: p,
        cooperate: v,
        autoHistory: v,
        foldCode: v,
        reduceBlur: v,
        reduceShadows: v
      });
    },
    async setPerfFeature(m, p) {
      if (!ls(m) || typeof p != "boolean") return $();
      if (m === "coverCards" && p && l.perfPreset === "conservative" || (m === "cooperate" || m === "releaseMedia") && p && (!l.coverCards || l.perfPreset !== "aggressive"))
        return F();
      const v = { ...l, [m]: p };
      return U(v.coverCards ? v : { ...v, cooperate: !1, releaseMedia: !1 });
    },
    async setCardKeep(m) {
      return cs(m) ? U({ ...l, keep: m }) : $();
    },
    async loadMoreHistory(m) {
      if (!N()) return z();
      if (!Number.isSafeInteger(m) || m < 1 || m > 1e3) return $();
      if (!J()) return w("config", "access_denied");
      if (b) return w("fluidity", "busy");
      b = !0;
      const p = i.loadEpoch, v = ++f;
      y = !0;
      try {
        if (await Y(), !N() || v !== f || p !== i.loadEpoch || !J()) return z();
        if (!x.history) {
          const I = M.history.reason, E = I === "owner_conflict" ? "owner_conflict" : I === "loading_chat" ? "stale" : "unsupported";
          return A = { ...A, history: { ...xe.history, phase: "blocked", reason: E } }, F();
        }
        const T = await x.history.loadMore(m);
        return !N() || v !== f || p !== i.loadEpoch ? z() : T ? O : F();
      } finally {
        b = !1, y = !1, h || (Y(), a());
      }
    },
    async applyHostTruncation(m) {
      if (!N()) return z();
      if (!Number.isSafeInteger(m) || m < 1 || m > 1e3) return $();
      if (!J()) return w("config", "access_denied");
      if (C) return w("fluidity", "busy");
      const p = ++oe;
      C = !0;
      try {
        if (S = !0, await Y(), !N() || p !== oe) return z();
        if (!J())
          return S = A.truncation.phase === "owned", z();
        if (!x.truncation)
          return S = !1, A = {
            ...A,
            truncation: { ...xe.truncation, phase: "blocked", reason: "unsupported" }
          }, Y(), a(), F();
        const v = x.truncation.apply(m);
        return !v && A.truncation.phase === "blocked" && (S = !1), !N() || p !== oe ? z() : v ? O : F();
      } finally {
        C = !1;
      }
    },
    async releaseHostTruncation() {
      if (!N()) return z();
      if (C) return w("fluidity", "busy");
      const m = ++oe, p = x.truncation?.release(), v = A.truncation.reason;
      return S = !1, await Y(), !N() || m !== oe ? z() : (a(), p ? O : v === "external" || v === "owner_conflict" ? w("fluidity", "ownership_conflict") : v === "host_error" ? w("fluidity", "restore_failed") : F());
    },
    followChat() {
      return !N() || !J() ? z() : P(() => x.stream?.follow(), !1) ? O : F();
    }
  };
  let oe = 0;
  return {
    snapshot: Z,
    actions: X,
    refresh: Y,
    refreshRendering() {
      N() && (P(() => x.cards?.refresh(), void 0), P(() => x.effects?.refresh(), void 0));
    },
    onSession() {
      ++f, A = { ...A, history: xe.history }, r.invalidate(), Y(["history", "cards", "effects", "stream"]);
    },
    async reset() {
      if (!N()) return z();
      if (C) return w("fluidity", "busy");
      const m = S ? await X.releaseHostTruncation() : O;
      if (!N() || S || !m.ok && m.error.code === "stale_expired") return z();
      const p = await U({ ...kt });
      return m.ok ? p : m;
    },
    destroy() {
      h = !0, R.clear(), ae.destroy();
    }
  };
}
const Ct = () => {
};
function Is(i, e) {
  if (i.type === "attributes") {
    const s = i.target;
    return (i.attributeName === "is_system" || i.attributeName === "mesid") && s instanceof Element && s.parentNode === e && s.matches(".mes") && i.oldValue !== s.getAttribute(i.attributeName);
  }
  return i.target === e && ([...i.removedNodes].some((s) => s instanceof Element) || [...i.addedNodes].some((s) => s instanceof Element && s.matches(".mes")));
}
class Wt {
  groups = /* @__PURE__ */ new Map();
  sizes = /* @__PURE__ */ new Map();
  ro;
  dead = !1;
  watch(e, s, t) {
    if (this.dead || e.id !== "chat" || !e.isConnected || e.closest("#bg_tabs,template") || e === e.ownerDocument.body || e === e.ownerDocument.documentElement || typeof MutationObserver > "u")
      return Ct;
    const r = this.groups.get(e) ?? /* @__PURE__ */ new Map();
    let n = r.get(s);
    if (!n) {
      const o = /* @__PURE__ */ new Set(), c = new MutationObserver((d) => {
        if (this.dead) return;
        const f = s === "classification" ? d.filter((h) => Is(h, e)) : d;
        if (f.length)
          for (const h of [...o]) o.has(h) && P(() => h(f), void 0);
      }), l = s === "classification" ? {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeOldValue: !0,
        attributeFilter: ["is_system", "mesid"]
      } : {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeOldValue: !0,
        characterData: !0
      };
      c.observe(e, l), n = { observer: c, listeners: o }, r.set(s, n), this.groups.set(e, r);
    }
    const a = (o) => t(o);
    return n.listeners.add(a), () => {
      !n.listeners.delete(a) || n.listeners.size || (n.observer.disconnect(), r.delete(s), r.size || this.groups.delete(e));
    };
  }
  measure(e, s) {
    if (this.dead || typeof ResizeObserver > "u" || !e.isConnected || e.closest("#bg_tabs,template") || !e.closest("#chat"))
      return Ct;
    if (!this.ro) {
      const n = new ResizeObserver((a) => {
        if (!(this.dead || this.ro !== n))
          for (const o of a) {
            const c = this.sizes.get(o.target);
            if (c)
              for (const l of [...c]) c.has(l) && P(() => l(o), void 0);
          }
      });
      this.ro = n;
    }
    let t = this.sizes.get(e);
    t || (this.ro.observe(e, { box: "border-box" }), t = /* @__PURE__ */ new Set(), this.sizes.set(e, t));
    const r = (n) => s(n);
    return t.add(r), () => {
      this.dead || !t.delete(r) || t.size || (this.ro?.unobserve(e), this.sizes.delete(e), this.sizes.size || (this.ro?.disconnect(), this.ro = void 0));
    };
  }
  destroy() {
    this.dead = !0;
    for (const e of this.groups.values())
      for (const s of e.values())
        s.listeners.clear(), s.observer.disconnect();
    this.groups.clear(), this.sizes.clear(), this.ro?.disconnect(), this.ro = void 0;
  }
}
const ut = (i) => {
  if (typeof requestAnimationFrame == "function") {
    const s = requestAnimationFrame(i);
    return () => cancelAnimationFrame(s);
  }
  const e = setTimeout(i, 16);
  return () => clearTimeout(e);
};
function It(i) {
  const e = [];
  for (const s of i)
    try {
      s.valid() && e.push({ valid: s.valid, run: s.run() });
    } catch {
    }
  return e;
}
class Ps {
  constructor(e = ut) {
    this.request = e;
  }
  versions = { account: 0, chat: 0, node: 0, scan: 0 };
  jobs = /* @__PURE__ */ new Map();
  cancel;
  dead = !1;
  current(e) {
    const s = this.versions[e];
    return () => !this.dead && s === this.versions[e];
  }
  invalidate(e) {
    this.versions[e]++, e === "chat" && this.versions.node++;
  }
  schedule(e, s, t, r, n) {
    if (this.dead) return;
    const { module: a, phase: o, resource: c } = typeof e == "string" ? { module: "v1", phase: "frame", resource: e } : e, l = JSON.stringify([a, o, c, s, this.versions[s]]);
    this.jobs.set(l, {
      valid: this.current(s),
      read: () => {
        const d = t();
        return () => {
          const f = r(d);
          return () => {
            n(f);
          };
        };
      }
    }), this.cancel ??= this.request(() => {
      this.cancel = void 0;
      const d = Array.from(this.jobs.values(), ({ valid: f, read: h }) => ({ valid: f, run: h }));
      this.jobs.clear();
      for (const f of It(It(d)))
        try {
          f.valid() && f.run();
        } catch {
        }
    });
  }
  destroy() {
    this.dead = !0, this.cancel?.(), this.jobs.clear();
  }
}
class Vt {
  constructor(e = ut) {
    this.request = e;
  }
  serial = 0;
  active = "idle";
  mode = "follow";
  layoutId = 0;
  streamId = 0;
  resetWrite;
  dead = !1;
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
  revoke() {
    this.serial++, this.active = "idle";
  }
  user(e) {
    this.mode = e, this.revoke();
  }
  stream() {
    return this.active === "prepend" && this.revoke(), ++this.streamId;
  }
  layout() {
    return this.active === "prepend" && this.revoke(), ++this.layoutId;
  }
  claim(e) {
    if (this.dead || e === "prepend" && this.active !== "idle") return null;
    this.active = e, e === "locate" && (this.mode = "reading");
    const s = ++this.serial, t = () => !this.dead && s === this.serial;
    return {
      current: t,
      release: () => {
        t() && this.revoke();
      }
    };
  }
  write(e) {
    return this.dead || this.resetWrite ? !1 : (this.resetWrite = this.request(() => {
      delete this.resetWrite;
    }), e(), !0);
  }
  invalidate() {
    this.revoke(), this.mode = "follow", this.layoutId++, this.streamId++;
  }
  destroy() {
    this.dead = !0, this.invalidate(), this.resetWrite?.(), delete this.resetWrite;
  }
}
const Ne = { kind: "system", stack: "sans" }, Pt = { kind: "system", stack: "serif" };
function $e() {
  return {
    global: { enabled: !1, font: Ne },
    body: { enabled: !0, font: null },
    dialogue: { enabled: !1, font: Pt, bold: !0 },
    unicode: { enabled: !1, cjk: Ne, latin: Ne, digits: Ne },
    custom: { enabled: !1, font: Pt, open: "【", close: "】" }
  };
}
function Ke(i) {
  const e = {
    preset: i,
    gapEm: null,
    indent: !1,
    maxWidthPx: null,
    compactAvatar: !1,
    hideTimestamp: !1,
    softBorder: !1
  };
  switch (i) {
    case "default":
      return e;
    case "novel":
      return {
        ...e,
        gapEm: 1.2,
        indent: !0,
        maxWidthPx: 720,
        compactAvatar: !0,
        hideTimestamp: !0,
        softBorder: !0
      };
    case "soft_eye":
      return { ...e, gapEm: 1.45, maxWidthPx: 680, softBorder: !0 };
    case "compact_mobile":
      return { ...e, gapEm: 0.55, compactAvatar: !0, hideTimestamp: !0 };
    default:
      return null;
  }
}
function Fs(i, e) {
  if (!ke(e) || Object.keys(e).some((l) => l === "preset" || !Object.hasOwn(i, l)))
    return null;
  const { preset: s, gapEm: t, maxWidthPx: r, indent: n, compactAvatar: a, hideTimestamp: o, softBorder: c } = {
    ...i,
    ...e
  };
  return t !== null && !De(t, 0.4, 2) || r !== null && !De(r, 560, 960) || ![n, a, o, c].every((l) => typeof l == "boolean") ? null : { preset: s, gapEm: t, maxWidthPx: r, indent: n, compactAvatar: a, hideTimestamp: o, softBorder: c };
}
function he(i) {
  const { kind: e } = i;
  if (e === "local") {
    const s = i.id;
    if (Ce(s)) return { kind: e, id: s };
  }
  if (e === "system") {
    const s = i.stack;
    if (s === "serif" || s === "sans" || s === "mono") return { kind: e, stack: s };
  }
  throw Error();
}
function me(i) {
  if (typeof i != "boolean") throw Error();
  return i;
}
function Ft(i) {
  if (typeof i != "string" || !i || i.length > 16 || !/^[\p{P}\p{S}]+$/u.test(i) || /[<>\\]/.test(i))
    throw Error();
  return i;
}
function Ts(i) {
  return P(() => {
    const { global: e, body: s, dialogue: t, unicode: r, custom: n } = i;
    return {
      global: { enabled: me(e.enabled), font: he(e.font) },
      body: { enabled: me(s.enabled), font: s.font === null ? null : he(s.font) },
      dialogue: { enabled: me(t.enabled), font: he(t.font), bold: me(t.bold) },
      unicode: {
        enabled: me(r.enabled),
        cjk: he(r.cjk),
        latin: he(r.latin),
        digits: he(r.digits)
      },
      custom: {
        enabled: me(n.enabled),
        font: he(n.font),
        open: Ft(n.open),
        close: Ft(n.close)
      }
    };
  }, null);
}
const dt = {
  cjk: "U+2E80-2FFF,U+3040-30FF,U+3100-312F,U+3400-4DBF,U+4E00-9FFF,U+AC00-D7AF,U+F900-FAFF,U+20000-323AF",
  latin: "U+0041-005A,U+0061-007A,U+00C0-024F,U+1E00-1EFF,U+FF21-FF3A,U+FF41-FF5A",
  digits: "U+0021-0040,U+005B-0060,U+007B-007E,U+2000-206F,U+3000-303F,U+FF01-FF20,U+FF3B-FF40,U+FF5B-FF65"
}, qs = { sans: "system-ui,sans-serif", serif: "Georgia,serif", mono: "ui-monospace,monospace" }, Ns = {
  sans: 'local("Arial"),local("Microsoft YaHei"),local("PingFang SC"),local("Noto Sans CJK SC")',
  serif: 'local("Georgia"),local("SimSun"),local("Songti SC"),local("Noto Serif CJK SC")',
  mono: 'local("Consolas"),local("Menlo"),local("Noto Sans Mono CJK SC")'
}, ht = ["cjk", "latin", "digits"];
function Qe(i, e = !1) {
  const s = [];
  for (const t of ["global", "body", "dialogue", "custom", ...ht]) {
    const r = t === "cjk" || t === "digits" || t === "latin", n = r ? i.unicode[t] : i[t].font;
    n?.kind === "local" && (e || (r ? i.unicode.enabled : i[t].enabled)) && s.push({ slot: t, id: n.id, family: we(t, n), ...r ? { range: dt[t] } : {} });
  }
  return s;
}
function we(i, e) {
  return e.kind === "local" ? "st-lightboat-layer-" + (i in dt ? i : "full") + "-" + e.id : qs[e.stack];
}
function Gt(i, e) {
  return e.kind === "local" ? we(i, e) : "st-lightboat-" + i + "-" + e.stack;
}
function zs(i) {
  const { unicode: e, body: s, global: t } = i.layers, r = e.enabled ? ht.map((n) => Gt(n, e[n])) : [];
  return s.enabled && (s.font ? r.push(we("body", s.font)) : i.appliedFontId && r.push("st-lightboat-font-" + i.appliedFontId)), t.enabled && r.length && r.push("var(--lb-safe-font)"), e.enabled && !t.enabled && (!s.enabled || !s.font && !i.appliedFontId) && r.push("sans-serif"), r.join(",");
}
function Tt(i, e) {
  try {
    const s = '32px "' + e + '"';
    if (!i.fonts?.check) return "registered_unverified";
    if (!i.fonts.check(s, "汉字Aa中iiiWWW09")) return "fallback_suspected";
    const t = i.createElement("canvas").getContext("2d");
    if (!t) return "registered_unverified";
    let r = 0;
    for (const n of ["汉字", "中文", "Aa", "iii", "WWW", "012", "789"]) {
      t.font = "32px sans-serif";
      const a = t.measureText(n).width;
      t.font = s + ", sans-serif";
      const o = t.measureText(n).width;
      if (!Number.isFinite(o) || o <= 0 || !(a > 0)) return "registered_unverified";
      Math.abs(o - a) > 0.1 && r++;
    }
    return r >= 2 ? "verified_glyphs" : "registered_unverified";
  } catch {
    return "registered_unverified";
  }
}
const fe = "data-lb-typo-scope", Ue = "data-lb-typo-layer";
function Os(i, e) {
  const { global: s, dialogue: t, unicode: r, custom: n } = i.layers, a = i.reading, o = "#chat > .mes[" + fe + '="' + e + '"]:not(#bg_tabs *)', c = o + " > .mes_block > .mes_text", l = c + " > p", d = [];
  if (s.enabled) {
    const f = o + ' > .mes_block > .ch_name .name_text[class="name_text"]', h = "#top-settings-holder .inline-drawer-header > b[data-i18n]:not([class]):not(#bg_tabs *):not(#chat *)", y = ':not(:has(*)):not([role],[contenteditable],[tabindex],button *,a *,[class*="fa-"] *,[class*="material-icons"] *,.TH-render *,[data-th-render] *)';
    d.push(
      f + y + "," + h + y + "," + l + "{--lb-safe-font:" + we("global", s.font) + ";font-family:var(--lb-safe-font)}"
    );
  }
  if (r.enabled)
    for (const f of ht) {
      const h = r[f];
      h.kind === "system" && d.push(
        "@font-face{font-family:" + Gt(f, h) + ";src:" + Ns[h.stack] + ";unicode-range:" + dt[f] + ";font-display:swap}"
      );
    }
  return t.enabled && d.push(
    l + " > span[" + Ue + '="dialogue"]{font-family:' + we("dialogue", t.font) + (t.bold ? ";font-weight:600" : "") + "}"
  ), n.enabled && d.push(l + " > span[" + Ue + '="custom"]{font-family:' + we("custom", n.font) + "}"), a.maxWidthPx !== null && d.push(c + "{max-width:" + a.maxWidthPx + "px;margin-inline:auto}"), a.gapEm !== null && d.push(l + "{margin-block:" + a.gapEm + "em}"), a.indent && d.push(l + "{text-indent:2em}"), a.compactAvatar && d.push(o + " > .mesAvatarWrapper > .avatar{max-width:32px;max-height:32px}"), a.hideTimestamp && d.push(
    o + ' > .mes_block > .ch_name .timestamp:is(small[class="timestamp"]:not(:has(*))):not([role],[tabindex],[contenteditable]){display:none}'
  ), a.softBorder && d.push(o + "{border-color:transparent}"), d.join(`
`);
}
const Rs = [
  ["“", "”"],
  ["‘", "’"],
  ["「", "」"],
  ["『", "』"],
  ["«", "»"]
];
function Bs(i, e) {
  const s = [];
  if (i.length > 16384) return s;
  const t = (r, n, a) => {
    let o = 0;
    for (; o < i.length && s.length <= 96; ) {
      const c = i.indexOf(r, o);
      if (c < 0) break;
      const l = i.indexOf(n, c + r.length);
      if (l < 0) break;
      o = l + n.length, l > c + r.length && s.push({ from: c, to: o, kind: a });
    }
  };
  if (e.custom.enabled && t(e.custom.open, e.custom.close, "custom"), e.dialogue.enabled) for (const [r, n] of Rs) t(r, n, "dialogue");
  return s.length > 96 ? [] : s.sort((r, n) => r.from - n.from);
}
function Ls(i, e) {
  const s = i.firstChild;
  if (!(s instanceof Text) || s.nextSibling) return;
  const t = s.data, r = Bs(t, e);
  if (!r.length) return;
  const n = i.ownerDocument, a = [], o = n.createDocumentFragment();
  let c = 0;
  for (const { from: d, to: f, kind: h } of r) {
    if (d < c) continue;
    d > c && o.append(t.slice(c, d));
    const y = n.createElement("span");
    y.setAttribute(Ue, h), y.textContent = t.slice(d, f), a.push(y), o.append(y), c = f;
  }
  c < t.length && o.append(t.slice(c));
  const l = Array.from(o.childNodes);
  return i.replaceChild(o, s), { p: i, original: s, nodes: l, wraps: a };
}
function Jt(i, e) {
  return i.length === e.length && e.every((s, t) => i[t] === s);
}
function js({ p: i, original: e, nodes: s, wraps: t }) {
  if (!e.parentNode && Jt(i.childNodes, s) && i.textContent === e.data && t.every((r) => r.childNodes.length === 1 && r.firstChild instanceof Text)) {
    let r = function(l, d) {
      if (!l) return null;
      if (!i.contains(l)) return [l, d];
      const f = i.ownerDocument.createRange();
      return f.selectNodeContents(i), f.setEnd(l, d), [e, f.toString().length];
    };
    const n = i.ownerDocument.getSelection(), a = n && !n.isCollapsed && (i.contains(n.anchorNode) || i.contains(n.focusNode)), o = a && r(n.anchorNode, n.anchorOffset), c = a && r(n.focusNode, n.focusOffset);
    i.replaceChildren(e), i.normalize(), o && c && P(() => n?.setBaseAndExtent(...o, ...c), void 0);
  } else {
    for (const r of t) r.parentNode && r.replaceWith(...Array.from(r.childNodes));
    i.childElementCount || i.normalize();
  }
}
class Ds {
  rows = /* @__PURE__ */ new Map();
  owned = /* @__PURE__ */ new WeakSet();
  pending = /* @__PURE__ */ new WeakMap();
  sheet;
  token = "lb-" + Math.random().toString(36).slice(2);
  css = "";
  profile = null;
  splitting = !1;
  owns(e) {
    return this.owned.has(e) && e.localName === "span" && e.attributes.length === 1 && e.hasAttribute(Ue) && !e.childElementCount;
  }
  consumes(e) {
    if (e.attributeName === fe && e.target instanceof HTMLElement)
      return e.target.getAttribute(fe) === (this.rows.has(e.target) ? this.token : null);
    if (e.type !== "childList") return !1;
    const s = this.pending.get(e.target);
    return !s || e.removedNodes.length !== 1 || e.removedNodes[0] !== s.original || !Jt(e.addedNodes, s.nodes) ? !1 : (this.pending.delete(e.target), !0);
  }
  prepare(e, s, t) {
    e.userEnabled && (this.splitting !== t && (this.clear(), this.splitting = t), this.profile !== e.layers && (this.css = Os(e, this.token), this.profile = e.layers), e.layers.global.enabled && this.attach(s));
  }
  attach(e) {
    if (this.sheet) return;
    const s = e.createElement("style");
    s.setAttribute("data-lb-typography", this.token), s.textContent = this.css, this.sheet = s, e.head.append(s);
  }
  apply(e, s) {
    const t = this.profile;
    if (!s.length || !this.css || !t) {
      this.release(e);
      return;
    }
    if (this.rows.has(e) || e.hasAttribute(fe)) return;
    const r = [];
    if (this.rows.set(e, r), this.attach(e.ownerDocument), e.setAttribute(fe, this.token), !this.splitting) return;
    let n = 256, a = 32768;
    for (const o of s) {
      if (a -= o.textContent?.length ?? 0, a < 0 || n < 96) break;
      const c = Ls(o, t);
      if (c) {
        n -= c.wraps.length, this.pending.set(o, c), r.push(c);
        for (const l of c.wraps) this.owned.add(l);
      }
    }
  }
  release(e) {
    const s = this.rows.get(e);
    if (s) {
      this.rows.delete(e), e.getAttribute(fe) === this.token && e.removeAttribute(fe);
      for (const t of s) {
        this.pending.delete(t.p);
        for (const r of t.wraps) this.owned.delete(r);
        js(t);
      }
      !this.rows.size && !this.profile?.global.enabled && (this.sheet?.remove(), this.sheet = void 0);
    }
  }
  clear() {
    for (const e of this.rows.keys()) this.release(e);
    this.profile = null, this.css = "", this.sheet?.remove(), this.sheet = void 0;
  }
}
function qt(i) {
  const e = ke(i.extra) ? i.extra.display_text : void 0;
  return typeof e == "string" ? e : void 0;
}
function Hs(i, e) {
  return i?.render === e?.render && i?.theme === e?.theme && i?.fonts === e?.fonts && i?.layout === e?.layout;
}
class Us {
  cache = /* @__PURE__ */ new WeakMap();
  nodes = /* @__PURE__ */ new WeakMap();
  serial = 0;
  put(e, s) {
    const {
      swipeKey: t,
      contentVersion: r,
      node: n,
      revision: a,
      containerWidthPx: o,
      heightPx: c
    } = s;
    if (!(c > 0 && Number.isFinite(c) && o > 0 && Number.isFinite(o)) || !(typeof t == "number" || typeof t == "string" || t === void 0) || typeof r != "string" || e.mes !== r || t !== e.swipe_id) {
      this.cache.delete(e);
      return;
    }
    const l = this.nodes.get(n) ?? ++this.serial;
    this.nodes.set(n, l);
    const f = this.valid(e, n, s.typographyVersion, a)?.samples.filter((h) => h.width !== o).slice(-1) ?? [];
    f.push({ width: o, height: c }), this.cache.set(e, {
      nodeToken: l,
      swipe: t,
      content: r,
      display: qt(e),
      typography: s.typographyVersion,
      revision: a && { ...a },
      samples: f
    });
  }
  valid(e, s, t, r) {
    const n = this.cache.get(e);
    return n && n.nodeToken === this.nodes.get(s) && n.swipe === e.swipe_id && n.content === e.mes && n.display === qt(e) && n.typography === t && Hs(n.revision, r) ? n : void 0;
  }
  lookup(e, s, t, r, n) {
    return this.valid(e, s, r, n)?.samples.find((a) => a.width === t)?.height ?? null;
  }
  reset() {
    this.cache = /* @__PURE__ */ new WeakMap(), this.nodes = /* @__PURE__ */ new WeakMap();
  }
}
const Ws = ".mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container", Vs = "iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])", Ye = "button,details,summary,a,[tabindex],[role],img,picture,pre,code";
function Gs(i, e, s, t, r, n) {
  const a = { reason: "unsupportedOrUnknown" }, o = { reason: "interactiveOrMedia" };
  if (e || i.matches(".editing, .mes_editing") || i.querySelector(".edit_textarea, [contenteditable=true]"))
    return { reason: "editingOrFocusedOrSelected" };
  const c = '[class*="th-render" i],[data-th-render],[data-helper],[data-widget],[data-mvu],[data-tavern-helper]';
  if (i.matches(c) || i.querySelector(c)) return o;
  if (s) return { reason: "foreignContainment" };
  const l = i.querySelectorAll(".mes_text"), d = l[0];
  if (!i.matches(".mes") || l.length !== 1 || !d || !d.textContent?.trim() || Array.from(d.attributes).some(
    (g) => g.name !== "class" && g.name !== "style" && !(g.name === "data-lb-height-src" && n?.(d))
  ) || Array.from(d.classList).some((g) => g !== "mes_text" && g !== "st-lightboat-cv-skip"))
    return a;
  if (d.parentElement?.parentElement !== i || !d.parentElement.matches("div.mes_block") || !d.matches("div.mes_text") || d.matches(Ye) || i.querySelector(Vs) || d.querySelector(Ye) || d.querySelector("input"))
    return o;
  const f = d.parentElement, h = (g) => !g.childElementCount && !g.textContent?.trim(), y = i.querySelectorAll("input"), S = i.querySelectorAll(".for_checkbox");
  if (y.length || S.length) {
    const g = y[0], M = S[0];
    if (y.length !== 1 || S.length !== 1 || !M || !g || M.parentElement !== i || !M.matches("div.for_checkbox") || !h(M) || M.nextElementSibling !== g || g.parentElement !== i || !g.matches('input.del_checkbox[type="checkbox"]') || g.checked || !r?.(g))
      return o;
  }
  for (const g of i.querySelectorAll("*")) {
    if (g.localName.includes("-") || g.shadowRoot || g.matches("[data-helper],[data-widget]"))
      return a;
    if (d.contains(g)) {
      if (g.matches("p > span[data-lb-typo-layer]") && t?.(g)) continue;
      if (g !== d && (!g.matches("p,br,em,strong,b,i,s,del") || g.attributes.length > 0 && !t?.(g)))
        return o;
      continue;
    }
    if (!g.matches("input,.for_checkbox")) {
      if (g.matches(".mes_file_wrapper")) {
        if (!g.matches("div") || g.parentElement !== f || !h(g) || g.matches(Ye))
          return o;
        continue;
      }
      if (g.matches(".swipe_left,.swipe_right")) {
        const M = g.parentElement;
        if (!g.matches("div") || !h(g) || g.hasAttribute("role") && g.getAttribute("role") !== "button" || (g.matches(".swipe_left") ? M !== i : !M?.matches("div.swipeRightBlock") || M.parentElement !== i))
          return o;
        continue;
      }
      if (g.matches("img") && !g.closest(".avatar,.mesAvatarWrapper") || g.matches("details") && !g.matches(".mes_reasoning_details") || g.matches(".mes_reasoning_details") && (g.hasAttribute("open") || g.querySelector(".mes_reasoning")?.textContent?.trim()) || g.matches(".mes_media_wrapper,.mes_img_container,.mes_reasoning") && (g.childElementCount || g.textContent?.trim()) || g.matches("button,a,[role=button]") && !g.closest(".mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock"))
        return o;
      if (!g.matches(Ws) && !g.closest(
        ".mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right"
      ))
        return a;
    }
  }
  const b = Array.from(d.children), C = b.length > 0 && b.every(
    (g) => g.matches("p") && Array.from(g.children).every((M) => M.matches("span[data-lb-typo-layer]") && t?.(M))
  ) && !Array.from(d.childNodes).some((g) => g.nodeType === 3 && g.textContent?.trim());
  return { body: d, paragraphs: C ? Array.from(d.querySelectorAll(":scope > p")) : [] };
}
const Ze = "st-lightboat-cv-skip", Nt = "st-lightboat-body-font";
class zt {
  constructor(e) {
    this.marker = e;
  }
  owned = /* @__PURE__ */ new Map();
  createdStyle = /* @__PURE__ */ new WeakSet();
  createdClass = /* @__PURE__ */ new WeakSet();
  lastStyle = /* @__PURE__ */ new WeakMap();
  ours(e) {
    return this.lastStyle.has(e) && this.lastStyle.get(e) === e.getAttribute("style");
  }
  has(e) {
    return this.owned.has(e);
  }
  ownsOnly(e) {
    if (!(e instanceof HTMLElement)) return !1;
    const s = this.owned.get(e);
    return !!s && e.className === this.marker && Array.from(e.attributes).every((t) => t.name === "style" || t.name === "class") && s.size === e.style.length && [...s].every(([t, r]) => e.style.getPropertyValue(t) === r.mine);
  }
  release(e) {
    const s = this.owned.get(e);
    if (s) {
      this.owned.delete(e);
      for (const [t, r] of s)
        e.style.getPropertyValue(t) === r.mine && !e.style.getPropertyPriority(t) && e.style.setProperty(t, r.before, r.priority);
      e.classList.remove(this.marker), this.createdClass.delete(e) && !e.getAttribute("class") && e.removeAttribute("class"), this.createdStyle.delete(e) && !e.getAttribute("style") && e.removeAttribute("style"), this.lastStyle.set(e, e.getAttribute("style"));
    }
  }
  clear() {
    for (const e of this.owned.keys()) this.release(e);
  }
  update(e, s) {
    if (!s) return this.release(e);
    const t = this.owned.get(e);
    if (t) {
      if ([...t].every(([n, a]) => s[n] === a.mine)) return;
      this.release(e);
    }
    if (!e.isConnected || e.classList.contains(this.marker)) return;
    e.hasAttribute("style") || this.createdStyle.add(e), e.hasAttribute("class") || this.createdClass.add(e);
    const r = /* @__PURE__ */ new Map();
    for (const [n, a] of Object.entries(s)) {
      const o = e.style.getPropertyValue(n), c = e.style.getPropertyPriority(n);
      c || (e.style.setProperty(n, a), r.set(n, { before: o, priority: c, mine: e.style.getPropertyValue(n) }));
    }
    r.size && (this.owned.set(e, r), e.classList.add(this.marker), this.lastStyle.set(e, e.getAttribute("style")));
  }
  get size() {
    return this.owned.size;
  }
}
function le(i, e) {
  const s = i.getSelection();
  if (!s || s.isCollapsed) return !1;
  if (!e) return !0;
  for (let t = 0; t < s.rangeCount; t++) if (s.getRangeAt(t).intersectsNode(e)) return !0;
  return !1;
}
const Ot = 48, ue = "data-lb-height-src";
class Js {
  constructor(e, s, t, r, n, a = new Vt(), o = new Wt()) {
    this.host = e, this.scheduler = s, this.layout = t, this.onStats = r, this.onClassification = n, this.arbiter = a, this.hub = o;
  }
  root = null;
  observingLayout = !1;
  offLayout;
  offClassification;
  offSize;
  proximity;
  suspended = !1;
  disabled = !1;
  dead = !1;
  cancelJump;
  cleanup = [];
  ownedCv = new zt(Ze);
  layers = new Ds();
  ownedFont = new zt(Nt);
  heights = new Us();
  version = 0;
  fonts = 0;
  theme = 0;
  themeStamp = "";
  customCss = "";
  render = /* @__PURE__ */ new WeakMap();
  bindings = /* @__PURE__ */ new Map();
  skipped = 0;
  eligible = 0;
  reasons = {
    interactiveOrMedia: 0,
    tailProtected: 0,
    editingOrFocusedOrSelected: 0,
    foreignContainment: 0,
    unsupportedOrUnknown: 0
  };
  // chat 的结构索引和视觉候选分开维护，滚动时只处理 IO/RO 命中的行。
  rows = /* @__PURE__ */ new Set();
  byId = /* @__PURE__ */ new Map();
  indexed = /* @__PURE__ */ new WeakMap();
  tail = /* @__PURE__ */ new Set();
  dirty = /* @__PURE__ */ new Set();
  sweep;
  near = /* @__PURE__ */ new WeakMap();
  resized = /* @__PURE__ */ new WeakSet();
  layoutEpoch = 0;
  initial() {
    return {
      userEnabled: this.layout().prefs.fluidityEnabled,
      hostTruncation: this.host.truncation(),
      hostTruncationGuide: Fe.hostTruncationGuidePath,
      browserSupported: this.supported(),
      streamingDeferred: !1,
      mountedEligibleCount: 0,
      activelyManagedCount: 0,
      skipped: {
        interactiveOrMedia: 0,
        tailProtected: 0,
        editingOrFocusedOrSelected: 0,
        foreignContainment: 0,
        unsupportedOrUnknown: 0
      },
      disabledReason: null
    };
  }
  supported() {
    return typeof CSS < "u" && CSS.supports("content-visibility", "auto") && typeof ResizeObserver == "function";
  }
  index(e) {
    const s = e.getAttribute("mesid");
    if (e.parentElement !== this.root || !e.matches(".mes") || s === null) return;
    this.rows.add(e), this.indexed.set(e, s);
    const t = this.byId.get(s) ?? /* @__PURE__ */ new Set();
    t.add(e), this.byId.set(s, t);
    for (const r of t)
      t.size > 1 && this.withdraw(r), this.dirty.add(r);
  }
  forget(e) {
    this.withdraw(e), this.rows.delete(e), this.dirty.delete(e);
    const s = this.indexed.get(e);
    if (s === void 0) return;
    this.indexed.delete(e);
    const t = this.byId.get(s);
    if (t?.delete(e), !t?.size) this.byId.delete(s);
    else if (t.size === 1) for (const r of t) this.dirty.add(r);
  }
  refreshTail() {
    const e = /* @__PURE__ */ new Set();
    let s = this.root?.lastElementChild;
    for (; s && e.size < D.tailProtectedMountedCount; )
      s instanceof HTMLElement && this.rows.has(s) && e.add(s), s = s.previousElementSibling;
    for (const t of this.tail) !e.has(t) && this.rows.has(t) && this.dirty.add(t);
    for (const t of e)
      this.tail.has(t) || (this.withdraw(t), this.dirty.add(t));
    this.tail = e;
  }
  node(e) {
    const s = this.byId.get(String(e));
    if (s?.size === 1) {
      for (const t of s)
        if (t.parentElement === this.root && t.isConnected && t.getAttribute("mesid") === String(e))
          return t;
    }
  }
  start() {
    this.connect();
    const e = this.host.doc;
    for (const s of ["focusin", "focusout", "selectionchange"]) {
      const t = (r) => {
        if (this.suspended || !this.observingLayout) return;
        const n = r.target instanceof Element ? r.target.closest(".mes") : null;
        if (n && this.rows.has(n) && (this.withdraw(n), this.dirty.add(n)), s === "selectionchange") {
          if (le(e))
            for (const a of this.bindings.keys()) le(e, a) && this.withdraw(a);
          this.sweep = this.rows.values();
        }
        this.enqueue();
      };
      e.addEventListener(s, t), this.cleanup.push(() => e.removeEventListener(s, t));
    }
    if (e.fonts?.addEventListener) {
      const s = () => {
        !this.observingLayout || this.dead || (this.fonts++, this.arbiter.layout(), this.schedule());
      };
      e.fonts.addEventListener("loadingdone", s), e.fonts.addEventListener("loadingerror", s), this.cleanup.push(() => {
        e.fonts.removeEventListener("loadingdone", s), e.fonts.removeEventListener("loadingerror", s);
      });
    }
    this.schedule();
  }
  classify(e) {
    if (this.dead) return;
    let s = !1, t = !1;
    for (const r of e) {
      if (r.type === "attributes") {
        if (r.target instanceof HTMLElement) {
          if (r.attributeName === "mesid") {
            this.forget(r.target), this.index(r.target), t = !0;
            continue;
          }
          s = !0, this.withdraw(r.target), this.dirty.add(r.target);
        }
        continue;
      }
      t = !0;
      for (const n of r.removedNodes) n instanceof HTMLElement && this.forget(n);
      for (const n of r.addedNodes) n instanceof HTMLElement && this.index(n);
    }
    t && this.refreshTail(), this.onClassification(s), this.observingLayout && !this.suspended && this.enqueue();
  }
  updated(e) {
    if (this.dead || this.suspended) return;
    let s = !1;
    for (const t of e) {
      if (this.layers.consumes(t)) continue;
      const r = t.target instanceof Element ? t.target : t.target.parentElement;
      if (!r || r === this.root || t.attributeName === "is_system" || t.attributeName === "mesid")
        continue;
      if (r instanceof HTMLElement && r.parentElement === this.root && t.attributeName === "class" && this.rows.has(r) !== r.matches(".mes[mesid]")) {
        this.forget(r), this.index(r), s = !0;
        continue;
      }
      if (t.attributeName === ue || t.attributeName === "style" && (this.ownedFont.ours(r) || this.ownedCv.ours(r) || !r.matches(".mes,.mes_text,.del_checkbox,.for_checkbox,p") || r instanceof HTMLElement && this.ownedCv.has(r) && r.style.contentVisibility === "auto" && !r.style.contain))
        continue;
      if (t.attributeName === "class") {
        const a = (o) => o.split(/\s+/).filter((c) => c && c !== Ze && c !== Nt).join(" ");
        if (a(t.oldValue ?? "") === a(r.getAttribute("class") ?? "")) continue;
      }
      let n = r;
      for (; n && n.parentElement !== this.root; ) n = n.parentElement;
      !(n instanceof HTMLElement) || !this.rows.has(n) || (this.withdraw(n), this.render.set(n, (this.render.get(n) ?? 0) + 1), this.dirty.add(n));
    }
    s && this.refreshTail(), (this.dirty.size || s) && this.enqueue();
  }
  disconnectLayout() {
    this.offLayout?.(), this.offLayout = void 0, this.offSize?.(), this.offSize = void 0, this.proximity?.disconnect(), this.proximity = void 0;
  }
  connect() {
    const e = Pe(this.host.doc), { prefs: s } = this.layout(), t = s.typographyEnabled || s.fluidityEnabled;
    if (e === this.root && this.observingLayout === t) return;
    if (this.disconnectLayout(), this.reset(), e !== this.root && (this.offClassification?.(), this.offClassification = void 0, this.root = e, this.rows.clear(), this.byId.clear(), this.tail.clear(), e)) {
      for (const n of e.children) n instanceof HTMLElement && this.index(n);
      this.refreshTail(), this.offClassification = this.hub.watch(e, "classification", (n) => this.classify(n));
    }
    if (this.observingLayout = t, !e || !t) return;
    if (this.offLayout = this.hub.watch(e, "layout", (n) => this.updated(n)), typeof IntersectionObserver == "function") {
      const n = new IntersectionObserver(
        (a) => {
          if (!(this.dead || this.suspended || n !== this.proximity)) {
            for (const { target: o, isIntersecting: c } of a) {
              if (!(o instanceof HTMLElement)) continue;
              const l = o.closest(".mes");
              !l || this.bindings.get(l)?.sample.body !== o || (this.near.set(o, c), this.dirty.add(l));
            }
            this.dirty.size && this.enqueue();
          }
        },
        { root: e, rootMargin: "100% 0px" }
      );
      this.proximity = n;
    }
    let r = !0;
    this.offSize = this.hub.measure(e, () => {
      this.dead || this.root !== e || (r || this.arbiter.layout(), r = !1, this.layoutEpoch++, this.schedule());
    });
  }
  count(e, s) {
    e.reason ? this.reasons[e.reason] += s : this.eligible += s, e.font || (this.skipped += s);
  }
  withdraw(e) {
    const s = this.bindings.get(e);
    if (!s) return;
    this.bindings.delete(e), this.layers.release(e), this.count(s.sample, -1), s.stop?.();
    const { body: t, paragraphs: r, heightSource: n } = s.sample;
    t && (this.proximity?.unobserve(t), this.near.delete(t), this.resized.delete(t), this.ownedCv.release(t), n && t.getAttribute(ue) === n && t.removeAttribute(ue));
    for (const a of r ?? []) this.ownedFont.release(a);
  }
  reset() {
    this.cancelJump?.(), this.scheduler.invalidate("node"), this.layers.clear();
    for (const e of this.bindings.keys()) this.withdraw(e);
    this.heights.reset(), this.dirty.clear(), this.sweep = void 0, this.version++;
  }
  fluidityChanged() {
    this.arbiter.layout(), this.connect(), this.ownedCv.clear(), this.heights.reset(), this.schedule();
  }
  typographyChanged() {
    this.arbiter.layout(), this.connect(), this.version++, this.heights.reset(), this.ownedFont.clear(), this.layers.clear(), this.schedule();
  }
  changed() {
    this.suspended = this.host.view().streaming, this.connect(), this.reset(), this.schedule();
  }
  schedule() {
    if (this.dead || this.disabled) return;
    this.connect(), this.sweep = this.rows.values();
    const e = this.host.doc, s = [
      e.documentElement.className,
      e.body?.className,
      e.documentElement.getAttribute("style"),
      e.body?.getAttribute("style")
    ].join("\0"), t = os(e, "custom-style")?.textContent ?? "";
    (this.themeStamp !== s || this.customCss !== t) && (this.themeStamp && this.arbiter.layout(), this.customCss = t, this.themeStamp = s, this.theme++), this.enqueue();
  }
  enqueue() {
    this.dead || this.disabled || this.scheduler.schedule(
      { module: "chatDom", phase: "layout", resource: "chat" },
      "node",
      () => P(() => this.read(), null),
      (e) => e,
      (e) => {
        e && P(() => (e(), !0), !1) || (this.disabled = !0, this.reset(), this.onStats({
          fluid: { ...this.initial(), disabledReason: V("fluidity", "unsupported") },
          paragraphs: 0,
          skipped: 0
        }));
      }
    );
  }
  candidates() {
    const e = /* @__PURE__ */ new Set();
    for (const s of this.dirty)
      if (this.dirty.delete(s), e.add(s), e.size === Ot) break;
    for (; this.sweep && e.size < Ot; ) {
      const s = this.sweep.next();
      if (s.done) {
        this.sweep = void 0;
        break;
      }
      e.add(s.value);
    }
    return e;
  }
  sample(e, s, t, r, n, a) {
    const o = Number(e.getAttribute("mesid"));
    if (!s || !st(s).ordinary || this.node(o) !== e)
      return { reason: "unsupportedOrUnknown" };
    const c = e.querySelector(".mes_text"), l = this.host.doc, d = [e, c].some((H) => {
      if (!H) return !1;
      const k = l.defaultView?.getComputedStyle(H);
      return !!(k?.contain && k.contain !== "none") || !!(k?.contentVisibility && k.contentVisibility !== "visible" && !this.ownedCv.has(H)) || H.classList.contains(Ze) && !this.ownedCv.has(H);
    }), f = this.bindings.get(e)?.sample, h = Gs(
      e,
      e.contains(l.activeElement) || le(l, e),
      d,
      (H) => this.ownedFont.ownsOnly(H) || this.layers.owns(H),
      (H) => l.defaultView?.getComputedStyle(H).display === "none",
      (H) => H === f?.body && H.getAttribute(ue) === f.heightSource
    );
    if ("reason" in h) return h;
    const y = {
      body: h.body,
      paragraphs: h.paragraphs,
      ...r.typographyEnabled && Object.keys(n).length && h.paragraphs.length ? { font: n } : {}
    };
    if (this.tail.has(e)) return { ...y, reason: "tailProtected" };
    if (!r.fluidityEnabled || !a) return y;
    const S = h.body, b = S.getBoundingClientRect(), C = Math.max(250, t.height), g = t.height > 0 && this.near.get(S) !== !0 && (b.bottom < t.top - C || b.top > t.bottom + C), M = {
      render: this.render.get(e) ?? 0,
      fonts: this.fonts,
      theme: this.theme,
      layout: this.layoutEpoch
    }, A = this.resized.delete(S);
    let x = this.heights.lookup(s, S, b.width, this.version, M);
    const R = Number.isFinite(b.height) && b.height > 0 && Number.isFinite(b.width) && b.width > 0;
    A && !g && !this.ownedCv.has(S) && R && (x = b.height, this.heights.put(s, {
      node: S,
      swipeKey: s.swipe_id,
      contentVersion: s.mes,
      heightPx: x,
      containerWidthPx: b.width,
      typographyVersion: this.version,
      revision: M
    }));
    const te = R ? x ?? b.height : null, N = x !== null ? "measured" : "estimated", Z = g && te !== null;
    return {
      ...y,
      heightSource: N,
      observe: !x && (!g || !this.proximity),
      ...Z ? { target: { "content-visibility": "auto", "contain-intrinsic-height": "auto " + te + "px" } } : {}
    };
  }
  apply(e, s) {
    const { body: t, paragraphs: r = [], heightSource: n } = s;
    let a = this.bindings.get(e);
    if (a && a.sample.body !== t && (this.withdraw(e), a = void 0), a) {
      this.count(a.sample, -1);
      for (const o of a.sample.paragraphs ?? []) r.includes(o) || this.ownedFont.release(o);
      t && !n && a.sample.heightSource === t.getAttribute(ue) && t.removeAttribute(ue), a.sample = s;
    } else
      a = { sample: s, stop: void 0 }, this.bindings.set(e, a), t && this.proximity?.observe(t);
    if (this.count(s, 1), !!t) {
      for (const o of r) this.ownedFont.update(o, s.font);
      this.layers.apply(e, r), this.ownedCv.update(t, s.target), n && t.getAttribute(ue) !== n && t.setAttribute(ue, n), s.observe && !a.stop ? a.stop = this.hub.measure(t, () => {
        this.dead || this.suspended || this.bindings.get(e) !== a || (this.resized.add(t), this.dirty.add(e), this.enqueue());
      }) : !s.observe && a.stop && (a.stop(), a.stop = void 0);
    }
  }
  read() {
    const e = this.host.view(), s = this.initial(), { prefs: t, typography: r } = this.layout(), n = this.version, a = this.root?.getBoundingClientRect(), o = !e.streaming && this.observingLayout && !!a && !Zt(this.host.doc), c = {}, l = zs(r);
    l && (c["font-family"] = l), r.layers.body.enabled && (t.fontSizePx !== null && (c["font-size"] = t.fontSizePx + "px"), t.lineHeight !== null && (c["line-height"] = String(t.lineHeight)));
    const d = /* @__PURE__ */ new Map();
    if (o)
      for (const f of this.candidates()) {
        if (f.parentElement !== this.root) continue;
        const h = Number(f.getAttribute("mesid"));
        d.set(f, this.sample(f, e.messages[h], a, t, c, s.browserSupported));
      }
    return () => {
      if (this.suspended = e.streaming, n === this.version) {
        if (!o) this.reset();
        else {
          const f = r.userEnabled && (r.layers.dialogue.enabled || r.layers.custom.enabled) && this.host.canSplitText();
          this.layers.prepare(r, this.host.doc, f);
          for (const [h, y] of d)
            h.parentElement !== this.root || !h.isConnected || (le(this.host.doc, h) || h.contains(this.host.doc.activeElement) ? this.withdraw(h) : this.apply(h, y));
        }
        this.onStats({
          fluid: {
            ...s,
            skipped: { ...this.reasons },
            streamingDeferred: e.streaming,
            mountedEligibleCount: this.eligible,
            activelyManagedCount: this.ownedCv.size
          },
          paragraphs: this.ownedFont.size,
          skipped: this.skipped
        }), o && (this.sweep || this.dirty.size) && this.enqueue();
      }
    };
  }
  async locate(e, s) {
    this.cancelJump?.();
    const t = this.host.doc, r = e.originalIndex, n = this.node(r), a = this.host.view(), o = a.messages[r];
    return !o || a.session.kind === "none" || e.chatLoadEpoch !== a.session.loadEpoch ? { ok: !0, data: { located: !1, reason: "stale" } } : n ? le(t) ? { ok: !0, data: { located: !1, reason: "cancelled_by_user" } } : new Promise((c) => {
      const l = this.arbiter.claim("locate");
      if (!l) return c({ ok: !0, data: { located: !1, reason: "stale" } });
      const d = [l.release], f = (y, S = "stale") => {
        tt(d), this.cancelJump = void 0, c({ ok: !0, data: y ? { located: y } : { located: y, reason: S } });
      }, h = () => f(!1);
      this.cancelJump = h;
      for (const y of ["wheel", "touchstart", "pointerdown", "keydown", "selectionchange"]) {
        const S = () => {
          (y !== "selectionchange" || le(t)) && f(!1, "cancelled_by_user");
        };
        t.addEventListener(y, S, !0), d.push(() => t.removeEventListener(y, S, !0));
      }
      d.push(
        ut(() => {
          if (le(t)) return f(!1, "cancelled_by_user");
          const y = this.host.view();
          if (!s() || !l.current() || y.session.kind === "none" || y.session.loadEpoch !== e.chatLoadEpoch || y.messages[r] !== o || !n.isConnected || this.node(r) !== n || le(t))
            return h();
          f(
            P(() => this.arbiter.write(() => n.scrollIntoView({ block: "center", behavior: "instant" })), !1)
          );
        })
      );
    }) : {
      ok: !0,
      data: {
        located: !1,
        reason: "unmounted",
        unmountedApproxGap: Math.max(
          0,
          Number(this.root?.querySelector(":scope > .mes[mesid]")?.getAttribute("mesid") ?? r) - r
        )
      }
    };
  }
  destroy() {
    this.dead || (this.dead = !0, this.offClassification?.(), this.disconnectLayout(), tt(this.cleanup), this.reset(), this.rows.clear(), this.byId.clear(), this.tail.clear(), this.root = null);
  }
}
let $s = 0;
class Ks {
  constructor(e, s, t, r, n) {
    this.view = e, this.block = s, this.notify = t, this.mounted = r, this.canPin = n;
  }
  serial = 0;
  ids = [];
  rows = /* @__PURE__ */ new Map();
  active = !0;
  state = {
    query: "",
    queryGeneration: 0,
    filter: "all",
    page: 1,
    pageSize: D.navigatorPageSize,
    totalMatched: 0,
    truncated: !1,
    busy: !1,
    items: [],
    error: null
  };
  resolve(e, s, t) {
    const r = this.rows.get(e), n = t.messages[s];
    return !!r && r.id === s && !!n && yt(r.view, t) && Xt(r.data, Ge(n));
  }
  clear() {
    this.serial = ++$s, this.ids = [], this.rows.clear(), this.state = {
      ...this.state,
      items: [],
      totalMatched: 0,
      busy: !1,
      truncated: !1,
      queryGeneration: this.serial
    };
  }
  permission(e, s) {
    const t = this.block(e, s);
    return {
      pinned: t === "pinned",
      canPin: this.canPin() && s.idle && e > 0 && t !== "ineligible" && t !== "submission_busy",
      canRequestSingleHide: !t || t === "command_unavailable" || t === "command_unverified" || t === "command_ownership_conflict" || t === "host_not_idle",
      singleHideBlockedReason: t
    };
  }
  refreshPermissions(e) {
    const s = this.state.items.map(
      (t) => t.kind === "eligible_visible" ? { ...t, ...this.permission(t.originalIndex, e) } : t
    );
    this.state = { ...this.state, items: s }, this.notify();
  }
  // 纯挂载变化不重建行、令牌、查询代次或预览。
  refreshMounted() {
    let e = !1;
    const s = this.state.items.map((t) => {
      const r = this.mounted(t.originalIndex);
      return t.isMounted === r ? t : (e = !0, { ...t, isMounted: r });
    });
    e && (this.state = { ...this.state, items: s }, this.notify());
  }
  fresh(e) {
    for (const [s, t] of this.rows) if (!this.resolve(s, t.id, e)) return !1;
    return !0;
  }
  async search(e = this.state.query, s = this.state.filter, t = 1) {
    this.clear();
    const r = this.serial, n = this.view(), a = e.trim().toLowerCase();
    if (n.streaming) {
      this.state = { ...this.state, query: e, filter: s, page: 1 }, this.notify();
      return;
    }
    const o = /^\d+$/.test(a);
    this.state = { ...this.state, query: e, filter: s, page: 1, busy: !0 }, this.notify();
    const c = [];
    for (let l = n.messages.length - 1, d = 0; l >= 0; l--, d++) {
      if (d && d % D.searchChunkSize === 0 && await new Promise((S) => setTimeout(S, 0)), !this.active || r !== this.serial) return;
      const f = n.messages[l];
      if (!f) continue;
      const { ordinary: h, hidden: y } = st(f);
      if (!(s === "hidden_or_system" && !y) && !(a && (o ? l !== Number(a) : !h || !String(f.mes).toLowerCase().includes(a))) && (c.push(l), c.length > D.searchMaxResults))
        break;
    }
    if (!(!this.active || r !== this.serial)) {
      if (!yt(n, this.view())) {
        this.clear(), this.notify();
        return;
      }
      this.ids = c.slice(0, D.searchMaxResults), this.state = {
        ...this.state,
        busy: !1,
        totalMatched: this.ids.length,
        truncated: c.length > this.ids.length
      }, this.page(Math.min(t, Math.max(1, Math.ceil(this.ids.length / D.navigatorPageSize))));
    }
  }
  page(e) {
    if (!this.active || !Number.isSafeInteger(e) || e < 1 || e > Math.max(1, Math.ceil(this.ids.length / D.navigatorPageSize)))
      return;
    this.rows.clear();
    const s = this.view(), t = [];
    for (const r of this.ids.slice((e - 1) * D.navigatorPageSize, e * D.navigatorPageSize)) {
      const n = s.messages[r];
      if (!n) continue;
      const { ordinary: a, hidden: o } = st(n), c = this.mounted(r);
      if (a) {
        const l = Symbol();
        this.rows.set(l, { id: r, data: Ge(n), view: s }), t.push({
          kind: "eligible_visible",
          originalIndex: r,
          rowToken: l,
          isMounted: c,
          authorName: typeof n.name == "string" ? bt(n.name) : "",
          snippet: bt(String(n.mes)),
          ...this.permission(r, s)
        });
      } else if (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) {
        const l = s.session.kind === "single" && es(s.messages, r) ? Symbol() : null;
        l && this.rows.set(l, { id: r, data: Ge(n), view: s }), t.push({
          ...l ? { restoreRowToken: l } : {},
          kind: "non_eligible_or_hidden",
          originalIndex: r,
          statusLabel: o ? "隐藏或系统" : "特殊或未知",
          isMounted: c,
          isIndexZero: r === 0,
          canRequestSingleHide: !1
        });
      }
    }
    this.state = { ...this.state, page: e, items: t }, this.notify();
  }
  destroy() {
    this.active = !1, this.clear();
  }
}
function Be(i) {
  return {
    id: i.id,
    displayName: i.displayName,
    format: i.format,
    sizeBytes: i.sizeBytes,
    createdAtMs: i.createdAtMs,
    internalFamily: "st-lightboat-font-" + i.id
  };
}
const be = "fonts";
function Qs(i) {
  function e(s, t) {
    return new Promise((r, n) => {
      const a = i.transaction(be, s);
      a.onabort = () => n(a.error ?? new Error("tx_aborted"));
      const o = t(a.objectStore(be));
      a.oncomplete = () => r(o.result);
    });
  }
  return {
    close: () => i.close(),
    async list(s) {
      return new Promise((t, r) => {
        const n = [], a = i.transaction(be, "readonly"), o = a.objectStore(be).index("account").openCursor(s);
        o.onsuccess = () => {
          const c = o.result;
          if (!c) return;
          const l = c.value;
          l.account === s && Ce(l.id) && typeof l.displayName == "string" && n.push(Be(l)), c.continue();
        }, a.onabort = () => r(a.error), a.oncomplete = () => t(n);
      });
    },
    async get(s, t) {
      const r = await e("readonly", (n) => n.get([s, t]));
      return r?.account === s && r.id === t ? r : void 0;
    },
    async add(s) {
      await e("readwrite", (t) => t.add(s));
    },
    async remove(s, t) {
      await e("readwrite", (r) => r.delete([s, t]));
    }
  };
}
function Ys(i = indexedDB) {
  return new Promise((e, s) => {
    const t = i.open(Fe.fontDbName, Fe.fontDbVersion);
    let r = !1;
    t.onupgradeneeded = () => {
      if (r) {
        t.transaction?.abort();
        return;
      }
      t.result.createObjectStore(be, { keyPath: ["account", "id"] }).createIndex("account", "account");
    }, t.onblocked = () => {
      r = !0, s(new Error("blocked"));
    }, t.onerror = () => s(t.error), t.onsuccess = () => {
      const n = t.result;
      if (r || !n.objectStoreNames.contains(be)) {
        n.close(), s(new Error("ownership_conflict"));
        return;
      }
      n.onversionchange = () => n.close(), e(Qs(n));
    };
  });
}
class Zs {
  constructor(e, s) {
    this.open = e, this.account = s;
  }
  pending;
  db;
  dead = !1;
  async connection(e) {
    if (this.dead || this.account() !== e) throw Error("access_denied");
    if (!this.db) {
      this.pending ??= this.open().then((s) => {
        if (this.dead || this.account() !== e)
          throw s.close(), Error("stale_expired");
        return this.db = s, s;
      });
      try {
        await this.pending;
      } finally {
        delete this.pending;
      }
    }
    if (this.dead || !this.db || this.account() !== e) throw Error("stale_expired");
    return this.db;
  }
  destroy() {
    this.dead = !0, this.db?.close(), this.db = void 0;
  }
}
function Xs(i) {
  const e = i.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  return !e || !D.fontAllowedExtensions.some((s) => s === "." + e) || !Number.isSafeInteger(i.size) || i.size < 4 || i.size > D.fontFileMaxBytes ? null : e;
}
function ze(i) {
  return ke(i) && i.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
function ei(i) {
  return async (e, s, t) => {
    const r = typeof s.arrayBuffer == "function" ? await s.arrayBuffer() : await new Response(s).arrayBuffer(), n = await new FontFace(e, r, t ? { unicodeRange: t } : {}).load();
    return { add: () => i.fonts.add(n), remove: () => i.fonts.delete(n) };
  };
}
class ti {
  constructor(e, s, t, r, n, a) {
    this.account = e, this.decode = s, this.update = n, this.doc = a;
    const o = e();
    this.store = new Zs(t, () => ee(e())), this.state = {
      account: o,
      layers: $e(),
      reading: Ke("default"),
      glyphEvidence: null,
      layerEvidence: {},
      userEnabled: r.typographyEnabled,
      requestedFontId: null,
      appliedFontId: null,
      loadGeneration: 0,
      registrationStatus: "unselected",
      registrationError: null,
      txStatus: { status: "idle" },
      fontSizePx: r.fontSizePx,
      lineHeight: r.lineHeight,
      previewText: D.defaultPreviewText.slice(0, D.previewTextMaxChars),
      fonts: [],
      appliedParagraphCount: 0,
      skippedMessageCount: 0
    };
  }
  state;
  store;
  seq = 0;
  dead = !1;
  face = null;
  listing = 0;
  removing = null;
  key() {
    const e = ee(this.state.account);
    return !this.dead && e && e === ee(this.account()) ? e : null;
  }
  patch(e, s = !1) {
    this.dead || (this.state = { ...this.state, ...e, loadGeneration: this.seq }, this.update(s));
  }
  async list() {
    const e = this.key(), s = ++this.listing;
    if (e)
      try {
        const t = await this.store.connection(e);
        if (!this.key()) return;
        const r = await t.list(e);
        if (this.key() && s === this.listing) {
          const n = r.filter(
            (a) => Ce(a.id) && typeof a.displayName == "string" && D.fontAllowedExtensions.some((o) => o === "." + a.format) && Number.isSafeInteger(a.sizeBytes) && a.sizeBytes > 0 && a.sizeBytes <= D.fontFileMaxBytes && Number.isFinite(a.createdAtMs)
          ).map((a) => ({
            id: a.id,
            displayName: a.displayName.slice(0, 160),
            format: a.format,
            sizeBytes: a.sizeBytes,
            createdAtMs: a.createdAtMs,
            internalFamily: "st-lightboat-font-" + a.id
          }));
          this.patch({ fonts: n });
        }
      } catch (t) {
        this.key() && s === this.listing && this.patch({ registrationError: V("typography", ze(t)) });
      }
  }
  layerSeq = 0;
  extras = /* @__PURE__ */ new Map();
  retire(e = /* @__PURE__ */ new Set()) {
    for (const [s, { face: t }] of this.extras)
      e.has(s) || (this.extras.delete(s), P(() => t.remove(), void 0));
  }
  async configure(e) {
    if (!this.state.userEnabled) return w("typography", "access_denied");
    const s = Ts(e);
    if (!s) return w("typography", "invalid_input");
    const t = Qe(s), r = this.key();
    if (t.length && !r) return w("typography", "access_denied");
    if (Qe(s, !0).some(
      ({ id: h }) => this.removing === h || !this.state.fonts.some((y) => y.id === h)
    ))
      return w("typography", "file_missing");
    const n = ++this.layerSeq, a = () => !this.dead && this.state.userEnabled && n === this.layerSeq && (!t.length || this.key() === r), o = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = [], d = {};
    let f = "file_missing";
    try {
      for (const h of t) {
        if (!r) throw Error();
        const y = this.extras.get(h.family);
        if (y) {
          c.set(h.family, y);
          continue;
        }
        if (o.has(h.family)) continue;
        f = "file_missing";
        const S = await this.store.connection(r);
        if (!a()) throw Error();
        const b = await S.get(r, h.id);
        if (!a() || !b || b.account !== r || b.id !== h.id || !b.blob.size || b.blob.size > D.fontFileMaxBytes)
          throw Error();
        f = "decode_failed";
        const C = await this.decode(h.family, b.blob, h.range);
        if (!a()) throw Error();
        o.set(h.family, C);
      }
      for (const [h, y] of o) {
        if (l.push(y), y.add(), !a()) throw Error();
        c.set(h, { face: y, evidence: Tt(this.doc, h) });
      }
      if (!a()) throw Error();
    } catch {
      for (const h of l) P(() => h.remove(), void 0);
      return w("typography", a() ? f : "stale_expired");
    }
    this.retire(new Set(c.keys())), this.extras = c;
    for (const h of t) d[h.slot] = c.get(h.family).evidence;
    return this.patch({ layers: s, layerEvidence: d }, !0), O;
  }
  preset(e) {
    if (!this.state.userEnabled) return w("typography", "access_denied");
    const s = Ke(e);
    return s ? (this.patch({ reading: s }, !0), O) : w("typography", "invalid_input");
  }
  tune(e) {
    if (!this.state.userEnabled) return w("typography", "access_denied");
    const s = P(() => Fs(this.state.reading, e), null);
    return s ? (this.patch({ reading: s }, !0), O) : w("typography", "invalid_input");
  }
  drop() {
    this.face && P(() => this.face?.remove(), void 0), this.face = null;
  }
  apply(e) {
    e.typographyEnabled || (this.layerSeq++, this.retire(), this.seq++, this.drop()), this.patch(
      {
        userEnabled: e.typographyEnabled,
        fontSizePx: e.fontSizePx,
        lineHeight: e.lineHeight,
        ...e.typographyEnabled ? {} : {
          appliedFontId: null,
          layers: $e(),
          reading: Ke("default"),
          glyphEvidence: null,
          layerEvidence: {},
          requestedFontId: null,
          registrationStatus: "unselected",
          registrationError: null
        }
      },
      !0
    );
  }
  async select(e) {
    if (!this.state.userEnabled) return w("typography", "access_denied");
    if (e === null)
      return this.seq++, this.drop(), this.patch(
        {
          appliedFontId: null,
          glyphEvidence: null,
          requestedFontId: null,
          registrationStatus: "unselected",
          registrationError: null
        },
        !0
      ), O;
    const s = this.key();
    if (!s || !Ce(e) || this.removing === e) return w("typography", "access_denied");
    const t = ++this.seq, r = () => t === this.seq && !!this.key();
    this.patch({ requestedFontId: e, registrationStatus: "loading", registrationError: null });
    let n = "file_missing";
    try {
      const a = await this.store.connection(s);
      if (!r()) return w("typography", "stale_expired");
      const o = await a.get(s, e);
      if (!r()) return w("typography", "stale_expired");
      if (!o || o.account !== s || o.id !== e || o.blob.size > D.fontFileMaxBytes) throw Error();
      n = "decode_failed";
      const c = await this.decode(Be(o).internalFamily, o.blob);
      if (!r()) return w("typography", "stale_expired");
      c.add();
      const l = Tt(this.doc, Be(o).internalFamily);
      return r() ? (this.drop(), this.face = c, this.patch(
        {
          appliedFontId: e,
          glyphEvidence: l,
          registrationStatus: "registered",
          registrationError: null
        },
        !0
      ), O) : (c.remove(), w("typography", "stale_expired"));
    } catch {
      return r() ? (this.patch({
        registrationStatus: n === "file_missing" ? "file_missing" : "load_failed",
        registrationError: V("typography", n)
      }), w("typography", n)) : w("typography", "stale_expired");
    }
  }
  busy() {
    return ["uploading", "deleting"].includes(this.state.txStatus.status);
  }
  async upload(e) {
    const s = this.key();
    if (!s) return w("typography", "access_denied");
    if (this.busy()) return w("typography", "busy");
    const t = e instanceof Blob && typeof e.name == "string" ? Xs(e) : null;
    if (!t) {
      const o = V("typography", "invalid_input");
      return this.patch({ txStatus: { status: "failed", action: "upload", error: o } }), { ok: !1, error: o };
    }
    const r = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (o) => o.toString(16).padStart(2, "0")
    ).join(""), n = {
      account: s,
      id: r,
      displayName: e.name.slice(0, 160),
      internalFamily: "st-lightboat-font-" + r,
      format: t,
      sizeBytes: e.size,
      createdAtMs: Date.now(),
      blob: e
    };
    this.patch({ txStatus: { status: "uploading", fileName: n.displayName } });
    let a = !0;
    try {
      await this.decode(n.internalFamily, e), a = !1;
      const o = await this.store.connection(s);
      if (!this.key()) return w("typography", "stale_expired");
      if (await o.add(n), !this.key()) return w("typography", "stale_expired");
      this.listing++;
      const c = Be(n);
      return this.patch({
        fonts: [...this.state.fonts, c],
        txStatus: { status: "succeeded", action: "upload", fontId: r }
      }), { ok: !0, data: c };
    } catch (o) {
      const c = a ? "decode_failed" : ze(o);
      return this.key() && this.patch({ txStatus: { status: "failed", action: "upload", error: V("typography", c) } }), w("typography", c);
    }
  }
  async remove(e) {
    const s = this.key();
    if (!s) return w("typography", "access_denied");
    if (this.busy()) return w("typography", "busy");
    if (!Ce(e) || !this.state.fonts.some((t) => t.id === e)) {
      const t = V("typography", "file_missing");
      return this.patch({ txStatus: { status: "failed", action: "delete", error: t } }), { ok: !1, error: t };
    }
    this.removing = e, this.layerSeq++, this.state.requestedFontId === e && this.seq++, this.patch({ txStatus: { status: "deleting", fontId: e } });
    try {
      const t = await this.store.connection(s);
      if (!this.key()) return w("typography", "stale_expired");
      if (await t.remove(s, e), !this.key()) return w("typography", "stale_expired");
      this.listing++;
      const r = Qe(this.state.layers, !0).some((o) => o.id === e);
      r && this.retire();
      const n = this.state.appliedFontId === e;
      n && (this.seq++, this.drop());
      const a = n ? null : this.state.appliedFontId;
      return this.patch(
        {
          ...r ? { layers: $e(), layerEvidence: {} } : {},
          ...n ? { glyphEvidence: null } : {},
          fonts: this.state.fonts.filter((o) => o.id !== e),
          txStatus: { status: "succeeded", action: "delete", fontId: e },
          ...n || this.state.requestedFontId === e ? {
            appliedFontId: a,
            requestedFontId: a,
            registrationError: null,
            registrationStatus: a ? "registered" : "unselected"
          } : {}
        },
        n || r
      ), O;
    } catch (t) {
      return this.key() && this.patch({
        txStatus: { status: "failed", action: "delete", error: V("typography", ze(t)) },
        ...this.state.requestedFontId === e ? {
          requestedFontId: this.state.appliedFontId,
          registrationStatus: this.face ? "registered" : "unselected"
        } : {}
      }), w("typography", ze(t));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = !0, this.layerSeq++, this.retire(), this.seq++, this.drop(), this.store.destroy();
  }
}
function si() {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate()
  };
}
function _e(i) {
  return !i.trim() || i.length > 2048 || /[\u0000-\u001f\u007f]/.test(i) || /^(?:silly[_-]?tavern|st(?:$|[.:_-])|lightboat|__|alertregex_|alertwi_|assets_skipconfirm_|databank_sort|extensions?_sort|extension_update_nag|mediawarningshown:|personas_gridview|proxy_skipconfirm_|qr--|winavopened|world_info_sort_order)/i.test(
    i
  ) || /(?:_userInput|_perPage)$/i.test(i) || /^(?:language|eventTracing|trackDynamicTranslate|mancer_server|[l]?nav(?:lockon|opened)|regeneratewithctrlenter|selectednavtab|sendasnamelesswarningshown|storystringvalidationcache|settings|power_user|extension_settings|userInput|accountStorage|constructor|prototype)$/i.test(
    i
  ) || /(?:api[_-]?key|password|token|credential|secret|auth(?:orization)?[_.:-])/i.test(i);
}
function ft(i) {
  return /backup|snapshot/i.test(i) ? "suspected_snapshot_or_backup" : /draft|temp/i.test(i) ? "suspected_draft_or_temp" : /theme|css/i.test(i) ? "suspected_theme_or_style" : /debug|log/i.test(i) ? "suspected_log_or_debug" : /extension|plugin/i.test(i) ? "suspected_extension_data" : /^sillytavern/i.test(i) ? "suspected_native_core" : "suspected_unknown";
}
class ii {
  constructor(e, s) {
    this.access = e, this.publish = s;
  }
  serial = 0;
  signatures = /* @__PURE__ */ new Map();
  items = [];
  state = {
    origin: null,
    scopeKnown: !1,
    scopeNote: Fe.storageScopeNote,
    searchQuery: "",
    scanStatus: "idle",
    scanGeneration: 0,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: "unavailable", error: V("cleaner", "unsupported") },
    siteEstimateMetric: { status: "unavailable" }
  };
  search(e) {
    if (typeof e != "string") return;
    const s = e.toLowerCase();
    this.state = {
      ...this.state,
      searchQuery: e,
      filteredItems: this.items.filter((t) => t.key.toLowerCase().includes(s))
    }, this.publish();
  }
  signature(e) {
    let s = 2166136261, t = 17;
    for (let r = 0; r < e.length; r++)
      s = Math.imul(s ^ e.charCodeAt(r), 16777619), t = Math.imul(t, 31) + e.charCodeAt(r) | 0;
    return e.length + ":" + s + ":" + t;
  }
  scanned(e, s, t) {
    return this.state.scanStatus === "ready" && t === this.state.scanGeneration && this.signatures.get(e) === this.signature(s);
  }
  async scan() {
    const e = ++this.serial;
    if (this.items = [], this.signatures = /* @__PURE__ */ new Map(), this.state = {
      ...this.state,
      scanGeneration: e,
      scanStatus: "scanning",
      filteredItems: [],
      totalItemsCount: null,
      lastError: null
    }, this.publish(), e !== this.serial) return w("cleaner", "stale_expired");
    const s = [];
    let t = null, r, n = { status: "unavailable" };
    try {
      t = this.access.origin();
      const a = this.access.storage(), o = a.length;
      let c = 0;
      for (let l = 0; l < o; l++) {
        if (l > 0 && l % 100 === 0 && await new Promise((y) => setTimeout(y, 0)), e !== this.serial) return w("cleaner", "stale_expired");
        const d = a.key(l);
        if (d === null) throw Error();
        const f = a.getItem(d);
        if (f === null) throw Error();
        const h = 2 * (d.length + f.length);
        if (c += h, e !== this.serial) return w("cleaner", "stale_expired");
        this.signatures.set(d, this.signature(f)), s.push({
          key: d,
          protected: _e(d),
          approxTextBytes: h,
          suspectedCategory: ft(d)
        });
      }
      r = { status: "ready", keyCount: o, approxTextBytes: c };
    } catch {
      r = { status: "error", error: V("cleaner", "access_denied") };
    }
    try {
      const a = await this.access.estimate?.();
      a && typeof a.usage == "number" && Number.isFinite(a.usage) && a.usage >= 0 && (n = {
        status: "ready",
        usageBytes: a.usage,
        quotaBytes: typeof a.quota == "number" ? a.quota : null
      }), this.access.origin() !== t && (r = { status: "error", error: V("cleaner", "stale_expired") }, n = { status: "unavailable" }, t = null);
    } catch {
      n = { status: "unavailable" };
    }
    return this.serial !== e ? w("cleaner", "stale_expired") : (r.status === "ready" && (this.items = s), this.state = {
      ...this.state,
      origin: t,
      scopeKnown: !!t && t !== "null",
      scanStatus: r.status === "ready" ? "ready" : "error",
      scannedAtMs: r.status === "ready" ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: r,
      siteEstimateMetric: n,
      lastError: r.status === "ready" ? null : r.error,
      totalItemsCount: r.status === "ready" ? s.length : null
    }, this.search(this.state.searchQuery), r.status === "ready" ? O : w("cleaner", "access_denied"));
  }
  destroy() {
    this.serial++, this.signatures.clear(), this.items = [];
  }
}
const ri = "st_lightboat_safevault", Xe = "entries", rt = 16 * 1024 * 1024;
function ni(i) {
  const { id: e, key: s, category: t, origin: r, deletedAtMs: n, approxTextBytes: a, source: o } = i;
  return { id: e, key: s, category: t, origin: r, deletedAtMs: n, approxTextBytes: a, source: o };
}
function We(i) {
  return JSON.stringify([
    i.id,
    i.key,
    i.rawValue,
    i.category,
    i.origin,
    i.account,
    i.deletedAtMs,
    i.source,
    i.approxTextBytes
  ]);
}
function ve(i) {
  return nt(new TextEncoder().encode(i));
}
async function nt(i) {
  const e = await crypto.subtle.digest("SHA-256", i);
  return Array.from(new Uint8Array(e), (s) => s.toString(16).padStart(2, "0")).join("");
}
async function at(i, e, s, t, r = Date.now()) {
  if (_e(e) || typeof s != "string") throw Error();
  const n = {
    account: i.account,
    origin: i.origin,
    id: crypto.randomUUID(),
    key: e,
    rawValue: s,
    category: ft(e),
    source: t,
    deletedAtMs: r,
    approxTextBytes: (e.length + s.length) * 2
  };
  return { ...n, digest: await ve(We(n)) };
}
function pt(i, e) {
  return i.digest === e.digest && We(i) === We(e);
}
function Le(i, e) {
  if (!ke(i) || Object.keys(i).length !== 10) return !1;
  const { account: s, origin: t, id: r, key: n, rawValue: a, source: o, deletedAtMs: c, approxTextBytes: l, digest: d } = i;
  return s === e.account && t === e.origin && typeof r == "string" && /^[0-9a-f-]{36}$/i.test(r) && typeof n == "string" && !_e(n) && typeof a == "string" && i.category === ft(n) && typeof c == "number" && Number.isSafeInteger(c) && c > 0 && l === (n.length + a.length) * 2 && typeof d == "string" && /^[a-f0-9]{64}$/.test(d) && (o === "cleanup" || o === "overwrite" || o === "import");
}
async function Te(i, e) {
  if (!Le(i, e) || i.digest !== await ve(We(i))) throw Error();
  return i;
}
async function ai(i, e) {
  if (!i.length || i.length > 1e3) throw Error();
  const s = {
    format: "st-lightboat-safevault",
    version: 1,
    origin: e.origin,
    account: e.account,
    entries: i
  }, t = JSON.stringify(s);
  if (t.length > rt) throw Error();
  const r = JSON.stringify({ ...s, checksum: await ve(t) });
  if (r.length > rt) throw Error();
  return {
    json: r,
    fileName: "lightboat-vault-" + Date.now() + ".json",
    mime: "application/octet-stream"
  };
}
async function oi(i, e) {
  if (typeof i != "string" || i.length > rt) throw Error();
  const s = JSON.parse(i);
  if (!ke(s) || Object.keys(s).length !== 6) throw Error();
  const { format: t, version: r, origin: n, account: a, entries: o, checksum: c } = s;
  if (t !== "st-lightboat-safevault" || r !== 1 || n !== e.origin || a !== e.account || !Array.isArray(o) || !o.length || o.length > 1e3 || await ve(JSON.stringify({ format: t, version: r, origin: n, account: a, entries: o })) !== c)
    throw Error();
  const l = /* @__PURE__ */ new Set(), d = [];
  for (const f of o) {
    const h = await Te(f, e);
    if (l.has(h.id)) throw Error();
    l.add(h.id), d.push(await at(e, h.key, h.rawValue, "import", h.deletedAtMs));
  }
  return d;
}
function Oe(i, e) {
  return new Promise((s, t) => {
    const r = indexedDB.open("st_lightboat_safevault", 1);
    let n, a, o = !1, c;
    const l = setTimeout(() => d(!1), 3e3);
    function d(f, h) {
      if (!o) {
        if (o = !0, clearTimeout(l), !f)
          try {
            n?.abort();
          } catch {
          }
        a?.close(), f ? s(c) : t(h ?? Error());
      }
    }
    r.onblocked = () => d(!1), r.onerror = () => d(!1, r.error), r.onupgradeneeded = (f) => {
      if (o || f.oldVersion !== 0) {
        r.transaction?.abort();
        return;
      }
      r.result.createObjectStore(Xe, { keyPath: "id" });
    }, r.onsuccess = () => {
      if (a = r.result, o) {
        a.close();
        return;
      }
      a.onversionchange = () => {
        a?.close(), d(!1);
      };
      try {
        n = a.transaction(Xe, i), n.onabort = () => d(!1, n?.error), n.onerror = (h) => d(!1, h.target?.error), n.oncomplete = () => d(!0);
        const f = n.objectStore(Xe);
        if (f.keyPath !== "id" || f.autoIncrement) throw Error();
        e(f, (h) => {
          c = h;
        });
      } catch {
        d(!1);
      }
    };
  });
}
function ci(i) {
  return {
    list() {
      return Oe("readonly", (e, s) => {
        const t = [], r = e.openCursor();
        r.onsuccess = () => {
          const n = r.result;
          if (!n) {
            s(t.sort((a, o) => o.deletedAtMs - a.deletedAtMs));
            return;
          }
          Le(n.value, i) && t.push(ni(n.value)), n.continue();
        };
      });
    },
    async read(e) {
      const s = await Oe("readonly", (r, n) => {
        const a = r.get(e);
        a.onsuccess = () => n(a.result);
      }), t = await Te(s, i);
      if (t.id !== e) throw Error();
      return t;
    },
    append(e, s) {
      return Oe("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          if (!Le(r, i)) throw Error();
          t.add(r);
        }
      });
    },
    purge(e, s) {
      return Oe("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          const n = t.get(r.id);
          n.onsuccess = () => {
            !s() || !Le(n.result, i) || !pt(r, n.result) ? t.transaction.abort() : t.delete(r.id);
          };
        }
      });
    }
  };
}
const li = (i) => i === ri || i === Fe.fontDbName, ie = Symbol(), B = Symbol(), je = Symbol(), $t = Symbol(), Rt = 1e3, Me = /* @__PURE__ */ new WeakSet(), Kt = /* @__PURE__ */ new WeakSet(), Qt = /* @__PURE__ */ new WeakSet();
function se(i) {
  if (!i()) throw B;
}
function Ae(i, e) {
  const s = new AbortController();
  return new Promise((t, r) => {
    const n = setTimeout(() => {
      r(ie), s.abort();
    }, i);
    e(s.signal).then(t, r).finally(() => clearTimeout(n));
  });
}
function ot(i, e = /* @__PURE__ */ new WeakSet(), s = 0) {
  if (s > 16) throw Error();
  if (typeof i == "string") return i.length * 2;
  if (typeof i == "number" || i instanceof Date) return 8;
  if (i == null || typeof i == "boolean") return 1;
  if (typeof i != "object") throw Error();
  if (e.has(i)) return 0;
  if (e.add(i), i instanceof Blob) return i.size;
  if (i instanceof ArrayBuffer || ArrayBuffer.isView(i)) return i.byteLength;
  let t = 0;
  const r = (n) => {
    t += ot(n, e, s + 1);
  };
  if ((i instanceof Map || i instanceof Set) && i.size > 1e4) throw Error();
  if (i instanceof Map)
    for (const [n, a] of i)
      r(n), r(a);
  else if (i instanceof Set)
    for (const n of i) r(n);
  else if (Array.isArray(i) || Object.getPrototypeOf(i) === Object.getPrototypeOf({}) || Object.getPrototypeOf(i) === null) {
    let n = 0;
    for (const a in i)
      if (Object.hasOwn(i, a)) {
        if (++n > 1e4) throw Error();
        r(a), r(Reflect.get(i, a));
      }
  } else throw Error();
  return t;
}
async function ui(i, e) {
  const s = {
    name: i,
    protected: !1,
    method: "unavailable",
    sampleCount: 0,
    approximateBytes: null
  };
  if (li(i)) return { ...s, protected: !0, method: "protected" };
  if (e.aborted) throw ie;
  return new Promise((t) => {
    const r = indexedDB.open(i);
    let n, a, o = !1;
    function c(d = s) {
      o || (o = !0, e.removeEventListener("abort", l), n?.close(), t(d));
    }
    function l() {
      try {
        a?.abort();
      } catch {
      }
      c();
    }
    e.addEventListener("abort", l, { once: !0 }), r.onblocked = r.onerror = l, r.onupgradeneeded = () => r.transaction?.abort(), r.onsuccess = () => {
      if (n = r.result, o) {
        n.close();
        return;
      }
      n.onversionchange = l;
      try {
        const d = Array.from(n.objectStoreNames);
        if (!d.length || d.length > 64) return c();
        a = n.transaction(d, "readonly");
        const f = d.map(() => ({ n: 0, size: 0, total: 0 }));
        a.onabort = a.onerror = () => c(), a.oncomplete = () => c({
          name: i,
          protected: !1,
          method: "sample",
          sampleCount: f.reduce((h, y) => h + y.n, 0),
          approximateBytes: f.reduce((h, y) => h + Math.round(y.size * y.total / Math.max(y.n, 1)), 0)
        });
        for (const [h, y] of d.entries()) {
          const S = a.objectStore(y), b = f[h], C = S.count(), g = S.openCursor();
          C.onsuccess = () => {
            b.total = C.result;
          }, g.onsuccess = () => {
            const M = g.result;
            if (!(!M || o))
              try {
                b.size += ot(M.key) + ot(M.value), ++b.n < 8 && M.continue();
              } catch {
                l();
              }
          };
        }
      } catch {
        l();
      }
    };
  });
}
async function di(i) {
  const e = [];
  for (const { name: s } of await indexedDB.databases()) {
    if (i.aborted) throw ie;
    s !== void 0 && e.push(await ui(s, i));
  }
  return e;
}
function et(i) {
  return { name: i, phase: "idle", entries: null, knownBytes: null, unknownCount: 0 };
}
async function ct(i, e) {
  if (e.aborted || !await caches.has(i) || e.aborted) throw B;
  const s = await caches.open(i), t = await s.keys(), r = new Uint8Array(256 * 1024), n = [];
  let a = 0, o = 0;
  for (const c of t) {
    if (e.aborted) throw ie;
    const l = await s.match(c);
    if (!l || l.type === "opaque" || l.type === "opaqueredirect") {
      o++;
      continue;
    }
    let d = 0, f = 0;
    const h = [], y = l.body?.getReader();
    if (y) {
      const S = () => {
        y.cancel().catch(() => {
        });
      };
      e.addEventListener("abort", S, { once: !0 });
      try {
        for (; ; ) {
          const b = await y.read();
          if (b.done) break;
          if (d += b.value.length, e.aborted || d > 64 * 1024 * 1024)
            throw S(), Error();
          for (let C = 0; C < b.value.length; ) {
            const g = Math.min(b.value.length - C, r.length - f);
            if (r.set(b.value.subarray(C, C + g), f), C += g, f += g, f === r.length && (h.push(await nt(r)), f = 0, e.aborted))
              throw ie;
          }
        }
      } catch {
        o++;
        continue;
      } finally {
        e.removeEventListener("abort", S), y.releaseLock();
      }
    }
    f && h.push(await nt(r.subarray(0, f))), a += d, n.push(
      await ve(
        JSON.stringify([
          c.url,
          c.method,
          [...c.headers],
          l.status,
          [...l.headers],
          d,
          h
        ])
      )
    );
  }
  if (e.aborted || !await caches.has(i)) throw B;
  return {
    summary: { name: i, phase: "ready", entries: t.length, knownBytes: a, unknownCount: o },
    mark: await ve(JSON.stringify(n))
  };
}
function Re(i) {
  return i === B ? "stale_expired" : i === je ? "unsupported" : i === $t || i === ie ? "busy" : ke(i) && i.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
const Bt = (i) => ({ ok: !0, data: i });
class hi {
  constructor(e, s, t, r, n, a = ci) {
    this.doc = e, this.access = s, this.inspector = t, this.account = r, this.publish = n, this.vault = a;
  }
  state = {
    phases: { databases: "idle", buckets: "idle", vault: "idle", dom: "idle" },
    databases: [],
    buckets: [],
    vault: [],
    dom: null,
    busy: !1,
    preview: null,
    lastReceipt: null
  };
  active = !0;
  pending = null;
  ticket = 0;
  working = !1;
  expiry;
  forget() {
    clearTimeout(this.expiry), this.expiry = void 0, this.pending = null;
  }
  measuring = !1;
  scans = { databases: 0, buckets: 0, vault: 0, dom: 0 };
  scope() {
    const e = this.account(), s = this.access.origin();
    if (!this.active || !e || !s || s === "null" || s !== location.origin) throw B;
    return { account: e, origin: s };
  }
  matches(e) {
    return this.active && e.account === this.account() && e.origin === this.access.origin() && e.origin === location.origin;
  }
  patch(e) {
    this.active && (this.state = { ...this.state, ...e }, this.publish());
  }
  async inspectDomain(e) {
    if (!this.active || typeof e != "string" || !Object.hasOwn(this.scans, e))
      return w("cleaner", "invalid_input");
    if (this.working || this.measuring || Me.has(this.doc)) return w("cleaner", "busy");
    const s = ++this.scans[e], t = () => this.active && this.scans[e] === s;
    this.patch({ phases: { ...this.state.phases, [e]: "scanning" } });
    try {
      let r;
      if (e === "dom") {
        const n = Pe(this.doc);
        r = {
          dom: {
            chatRows: n?.querySelectorAll(":scope > .mes").length ?? null,
            images: this.doc.images.length,
            frames: this.doc.querySelectorAll("iframe").length,
            covered: n?.querySelectorAll("[data-st-lightboat-cover]").length ?? null
          }
        };
      } else if (e === "databases")
        r = { databases: await Ae(3e3, di) };
      else if (e === "buckets")
        r = { buckets: (await Ae(3e3, () => caches.keys())).map(et) };
      else {
        const n = this.scope();
        if (r = { vault: await this.vault(n).list() }, !this.matches(n)) throw B;
      }
      return se(t), this.patch({ ...r, phases: { ...this.state.phases, [e]: "ready" } }), O;
    } catch (r) {
      return t() && this.patch({ phases: { ...this.state.phases, [e]: r === ie ? "timeout" : "error" } }), w("cleaner", Re(r));
    }
  }
  async measureBucket(e) {
    if (!this.active || this.state.phases.buckets !== "ready" || !this.state.buckets.some((t) => t.name === e))
      return w("cleaner", "invalid_input");
    if (this.working || this.measuring) return w("cleaner", "busy");
    this.measuring = !0;
    const s = (t) => this.patch({ buckets: this.state.buckets.map((r) => r.name === e ? t : r) });
    s({ ...et(e), phase: "scanning" });
    try {
      if (!globalThis.crypto?.subtle) throw je;
      const { summary: t } = await Ae(15e3, (r) => ct(e, r));
      if (!this.active) throw B;
      return s(t), O;
    } catch (t) {
      return s({ ...et(e), phase: t === ie ? "timeout" : "error" }), w("cleaner", Re(t));
    } finally {
      this.measuring = !1;
    }
  }
  async load(e, s, t) {
    const r = [];
    if (!t.length || t.length > Rt || new Set(t).size !== t.length) throw Error();
    let n = 0;
    for (const a of t) {
      if (typeof a != "string" || !this.state.vault.some((c) => c.id === a)) throw B;
      const o = await Te(await e.read(a), s);
      if (o.id !== a) throw B;
      if (n += o.approxTextBytes, n > 32 * 1024 * 1024) throw Error();
      r.push(o);
    }
    return r;
  }
  async previewCleanup(e) {
    if (!this.active) return w("cleaner", "stale_expired");
    if (this.working || this.measuring || Me.has(this.doc)) return w("cleaner", "busy");
    this.forget();
    const s = ++this.ticket;
    this.working = !0, this.patch({ busy: !0, preview: null, lastReceipt: null });
    try {
      const t = this.scope();
      e = { ...e };
      const r = e.kind;
      if (!globalThis.crypto?.subtle || !crypto.randomUUID) throw je;
      const n = this.vault(t);
      let a = null, o = "", c = [], l = [], d = 0;
      const f = this.inspector.state.scanGeneration;
      if (e.kind === "recycle") {
        const y = [...e.keys];
        if (!Array.isArray(e.keys) || !y.length || y.length > Rt || new Set(y).size !== y.length || f !== e.scanGeneration || this.inspector.state.origin !== t.origin || this.access.storage() !== localStorage)
          throw B;
        for (const S of y) {
          if (typeof S != "string" || _e(S)) throw Error();
          const b = localStorage.getItem(S);
          if (b === null || !this.inspector.scanned(S, b, f)) throw B;
          l.push(await at(t, S, b, "cleanup"));
        }
      } else if (e.kind === "clear_bucket") {
        const y = e.name;
        if (this.state.phases.buckets !== "ready" || !this.state.buckets.some((b) => b.name === y) || !y || /lightboat|sillytavern/i.test(y))
          throw Error();
        const S = await Ae(15e3, (b) => ct(y, b));
        if (S.summary.unknownCount) throw Error();
        d = S.summary.entries, o = S.mark, c = [y];
      } else if (e.kind === "import")
        l = await oi(e.json, t);
      else if (e.kind === "export" || e.kind === "purge" || e.kind === "restore") {
        const y = e.kind === "restore" ? [e.id] : e.kind === "export" && e.ids === "all" ? this.state.vault.map((S) => S.id) : e.ids;
        if (this.state.phases.vault !== "ready" || !Array.isArray(y)) throw B;
        l = await this.load(n, t, [...y]), r === "restore" && (a = localStorage.getItem(l[0].key));
      } else throw Error();
      if (!this.matches(t) || s !== this.ticket) throw B;
      const h = Object.freeze({
        kind: r,
        token: Symbol(),
        names: Object.freeze(c.length ? c : l.map((y) => y.key)),
        origin: t.origin,
        entries: r === "clear_bucket" ? d : l.length,
        conflict: a !== null
      });
      return this.pending = { preview: h, entries: l, scope: t, mark: o, prior: a, scan: f, expires: Date.now() + 12e4 }, this.expiry = setTimeout(() => this.cancelCleanup(h.token), 12e4), this.patch({ preview: h }), Bt(h);
    } catch (t) {
      return w(
        "cleaner",
        t === B || t === je || t === ie ? Re(t) : "invalid_input"
      );
    } finally {
      this.working = !1, this.patch({ busy: !1 });
    }
  }
  cancelCleanup(e) {
    this.pending?.preview.token === e && (this.forget(), ++this.ticket, this.patch({ preview: null }));
  }
  async confirmCleanup(e, s) {
    const t = this.pending;
    if (!t || e !== t.preview.token) return w("cleaner", "confirmation_consumed");
    if (Date.now() >= t.expires)
      return this.cancelCleanup(e), w("cleaner", "stale_expired");
    if (this.working || this.measuring || Me.has(this.doc)) return w("cleaner", "busy");
    this.forget(), this.working = !0, Me.add(this.doc);
    const { scope: r, entries: n, preview: a, prior: o } = t, c = a.kind, l = () => Date.now() < t.expires && this.matches(r) && (c !== "recycle" || this.inspector.state.scanGeneration === t.scan && this.inspector.state.scanStatus === "ready");
    let d = 0, f = 0, h = !1, y, S = null;
    this.patch({ busy: !0, preview: null, lastReceipt: null });
    const b = async () => {
      se(l);
      const A = this.vault(r);
      if (a.conflict && s !== "overwrite")
        h = !0;
      else if (c === "recycle" || c === "import")
        if (await Lt(A, n, r, l), f = n.length, c === "import") d = n.length;
        else {
          for (const x of n)
            if (se(l), localStorage.getItem(x.key) !== x.rawValue) throw B;
          for (const x of n)
            fi(x, l), d++;
        }
      else if (c === "restore") {
        const x = n[0];
        if (!pt(x, await Te(await A.read(x.id), r)) || (se(l), this.access.storage() !== localStorage) || localStorage.getItem(x.key) !== o) throw B;
        if (o !== null) {
          const R = await at(r, x.key, o, "overwrite");
          se(l), await Lt(A, [R], r, l), f++;
        }
        Qt.add(x), pi(x, o, l), d = 1;
      } else c === "purge" ? (await A.purge(n, l), d = n.length) : c === "export" ? (y = await ai(n, r), se(l), d = n.length) : c === "clear_bucket" && (await gi(a.names[0], t.mark, l), d = 1);
    };
    try {
      if (navigator.locks ? await navigator.locks.request(
        "st_lightboat_safevault:v1",
        { mode: "exclusive", ifAvailable: !0 },
        async (A) => {
          if (!A) throw $t;
          await b();
        }
      ) : await b(), !this.matches(r)) throw B;
    } catch (A) {
      S = Re(A);
    } finally {
      this.working = !1, Me.delete(this.doc);
    }
    const C = {
      kind: c,
      completed: d,
      requested: c === "clear_bucket" ? 1 : n.length,
      backedUp: f,
      failed: S,
      skipped: h
    }, g = c === "clear_bucket" && !S, M = c === "purge" || c === "import" || c === "recycle" || c === "restore" && o !== null && !h;
    return g && ++this.scans.buckets, M && ++this.scans.vault, this.patch({
      lastReceipt: C,
      busy: !1,
      ...g ? { buckets: this.state.buckets.filter((A) => A.name !== a.names[0]) } : {},
      ...M ? { vault: [], phases: { ...this.state.phases, vault: "idle" } } : {}
    }), this.active ? S ? w("cleaner", S) : Bt(y ? { ...C, export: y } : C) : w("cleaner", "stale_expired");
  }
  destroy() {
    this.active = !1, this.forget(), this.ticket++;
  }
}
async function Lt(i, e, s, t) {
  se(t), await i.append(e, t);
  for (const r of e) {
    se(t);
    const n = await Te(await i.read(r.id), s);
    if (!pt(n, r)) throw Error();
  }
  se(t);
  for (const r of e) Kt.add(r);
}
function fi(i, e) {
  const s = i.key;
  if (!e() || !Kt.delete(i) || _e(s) || localStorage.getItem(s) !== i.rawValue)
    throw B;
  if (localStorage.removeItem(s), localStorage.getItem(s) !== null) throw Error();
}
function pi(i, e, s) {
  const t = i.key;
  if (!s() || !Qt.delete(i) || _e(t) || localStorage.getItem(t) !== e)
    throw B;
  if (localStorage.setItem(t, i.rawValue), localStorage.getItem(t) !== i.rawValue) throw Error();
}
async function gi(i, e, s) {
  const t = await Ae(15e3, (r) => ct(i, r));
  if (!s() || t.mark !== e || t.summary.unknownCount) throw B;
  if (!await caches.delete(i)) throw Error();
}
let jt = 0;
function mi(i = {}) {
  let e = ++jt, s = 0, t, r = St, n = !1, a = !1, o = !1;
  const c = /* @__PURE__ */ new Set(), l = [];
  function d(u) {
    if (t = Yt(u), !n) {
      if (a) {
        o = !0;
        return;
      }
      a = !0;
      try {
        for (let _ = 0; _ < 2; _++) {
          o = !1;
          for (const L of [...c]) {
            if (n) break;
            c.has(L) && P(() => L(t), void 0);
          }
          if (!o) break;
        }
      } finally {
        a = !1;
      }
    }
  }
  const f = () => ({ revision: ++s, instanceGeneration: e });
  function h(u, _ = null, L = St, K = "loaded_from_host") {
    e = ++jt, r = L, tt(l), d(
      u === "url_forced_safe" ? { ...f(), mode: u, urlForcedSafe: !0, error: _ } : u === "persisted_safe" ? { ...f(), mode: u, urlForcedSafe: !1, error: _, persistenceStatus: K } : { ...f(), mode: u, urlForcedSafe: !1, error: _ }
    );
  }
  function y() {
    n || (n = !0, c.clear(), h("destroyed"));
  }
  const S = {
    get mode() {
      return t.mode;
    },
    get actions() {
      return r;
    },
    getState: () => t,
    subscribe(u) {
      if (!n) {
        if (r.kind === "business" && !a && r.refreshContextSnapshot(), n) return () => c.delete(u);
        c.add(u), P(() => u(t), void 0);
      }
      return () => {
        c.delete(u);
      };
    },
    destroy: y
  };
  if (_t(i.search ?? "") || _t(globalThis.location?.search ?? ""))
    return h("url_forced_safe"), S;
  const b = new ts(i.host ?? ss(), i.document ?? document), C = b.settings();
  if (C.status !== "known_writable")
    return h(
      "config_safe",
      C.status === "unreadable_readonly" ? C.error : V("config", "config_unknown_version")
    ), S;
  if (C.preferences.persistedSafeMode)
    return g(), S;
  function g(u = null, _ = "loaded_from_host") {
    if (n) return;
    const L = Object.freeze({
      kind: "persisted_recovery",
      getRecoveryInstructions: () => "仅可退出持久直通，退出后请重载页面。",
      async exitAndReloadRequired() {
        const K = (qe = !1) => ({
          ...qe ? w("runtime", "stale_expired") : w("config", "access_denied"),
          persistenceStatus: "save_rejected_page_only"
        });
        if (n || L !== r) return K(!0);
        const Q = b.settings();
        if (Q.status !== "known_writable") return K();
        const Se = await b.save({ ...Q.preferences, persistedSafeMode: !1 });
        return n || L !== r ? K(!0) : Se ? { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" } : K();
      }
    });
    h("persisted_safe", u, L, _);
  }
  const M = b.nextSettings();
  if (!M)
    return h("config_safe", V("config", "config_unknown_version")), S;
  const A = e;
  let x = C;
  const R = () => x.preferences, te = new Ps(i.requestFrame), N = is(b.doc), Z = () => !n && e === A, H = b.account();
  function k() {
    return Z() ? ee(b.account()) !== ee(H) ? (h("config_safe", V("account", "stale_expired")), !1) : !0 : !1;
  }
  b.start();
  const re = new Vt(i.requestFrame), ne = new Wt(), G = Cs(b, A, M, ne, re, k, I);
  let ae = !1, de = 0;
  const Y = i.storage ?? si(), J = new ii(Y, I), z = new hi(
    b.doc,
    Y,
    J,
    () => k() ? ee(H) : null,
    I
  ), $ = new Es(b, I, k), F = new ti(
    () => b.account(),
    i.decodeFont ?? ei(b.doc),
    i.openFonts ?? Ys,
    R(),
    (u) => {
      Z() && (u && U.typographyChanged(), I());
    },
    b.doc
  ), U = new Js(
    b,
    te,
    () => ({ prefs: R(), typography: F.state }),
    (u) => {
      Z() && (X = u.fluid, oe = u.paragraphs, m = u.skipped, I());
    },
    (u) => T(!1, void 0, u),
    re,
    ne
  );
  let X = U.initial(), oe = 0, m = 0;
  const p = new rs(b, N, A, () => {
    Z() && (v.state.busy ? I() : v.page(v.state.page));
  }), v = new Ks(
    () => b.view(),
    (u, _) => p.blocked(u, _),
    I,
    (u) => !!U.node(u),
    () => p.archive.writable
  );
  function T(u = !0, _, L = !1) {
    if (!ae || !k()) return;
    const K = u && b.reconcileGeneration();
    K && G.refreshRendering();
    const Q = b.view();
    if (L || K || !Q.streaming && p.awaitingResume || !p.fresh(Q) || !v.fresh(Q)) {
      const Se = _ ?? v.state.page;
      p.invalidate(N.state.status === "in_flight"), v.clear(), U.changed(), Q.streaming ? I() : v.search(v.state.query, v.state.filter, Se);
      return;
    }
    p.downgrade(Q) || t.mode === "normal" && (t.context.commandStatus.status !== Q.command.status || t.context.unhideCommandStatus.status !== Q.unhide.status) ? v.state.busy ? I() : v.refreshPermissions(Q) : v.refreshMounted();
  }
  function I() {
    if (!ae || !k()) return;
    const u = b.view();
    p.downgrade(u), d({
      ...f(),
      mode: "normal",
      urlForcedSafe: !1,
      preferences: x,
      account: H,
      fluidity: { ...X, hostTruncation: b.truncation(), perf: G.snapshot() },
      context: {
        session: u.session,
        archive: p.archive.state(u),
        unhideCommandStatus: u.unhide,
        unhidePreview: p.restore,
        keepRecentInput: p.raw,
        validKeepRecentN: p.n,
        commandStatus: u.command,
        eligibilityStats: p.stats,
        preview: p.preview,
        submission: p.submission,
        navigator: v.state
      },
      telemetry: $.state,
      typography: { ...F.state, appliedParagraphCount: oe, skippedMessageCount: m },
      cleaner: { ...J.state, ...z.state }
    });
  }
  const E = () => w("runtime", "stale_expired");
  let q = 0;
  async function W(u) {
    if (!k()) return E();
    const _ = { ...R(), ...u }, L = R();
    if (!(x.status === "known_writable" && x.pageOnlyFallback) && Object.keys(u).every((qe) => L[qe] === _[qe]))
      return O;
    const K = ++q;
    x = {
      status: "known_writable",
      preferences: _,
      pageOnlyFallback: !1,
      lastSaveError: null
    }, _.fluidityEnabled !== X.userEnabled && (X = { ...X, userEnabled: _.fluidityEnabled }, U.fluidityChanged());
    const Q = b.save(_);
    (_.typographyEnabled !== F.state.userEnabled || _.lineHeight !== F.state.lineHeight || _.fontSizePx !== F.state.fontSizePx) && F.apply(_), I();
    const Se = await Q;
    return !k() || K !== q ? E() : Se ? O : (x = {
      status: "known_writable",
      preferences: _,
      pageOnlyFallback: !0,
      lastSaveError: V("config", "access_denied")
    }, I(), w("config", "access_denied"));
  }
  async function ce(u) {
    if (!k()) return E();
    const _ = ++de, L = await F.select(u);
    return !k() || _ !== de ? E() : L.ok ? W({ selectedFontId: u }) : L;
  }
  const pe = {
    kind: "business",
    ...G.actions,
    setTelemetryEnabled(u) {
      return k() ? $.enable(u) : E();
    },
    setTrafficEnabled(u) {
      return k() ? $.traffic(u) : E();
    },
    clearTelemetry() {
      k() && $.clear();
    },
    async setPersistedSafeMode(u) {
      if (!k()) return E();
      if (u !== !0) return w("config", "invalid_input");
      const _ = b.save({ ...R(), persistedSafeMode: !0 });
      if (_ === !1)
        return g(V("config", "access_denied"), "save_rejected_page_only"), w("config", "access_denied");
      g(null, "save_requested_debounced");
      const L = e, K = await _;
      return n || e !== L ? E() : K ? O : (g(V("config", "access_denied"), "save_rejected_page_only"), w("config", "access_denied"));
    },
    async resetOwnPreferences() {
      if (!k()) return E();
      de++;
      const u = await W(ns);
      if (!k()) return E();
      if (!u.ok && u.error.code !== "access_denied") return u;
      const _ = await G.reset();
      return _.ok ? u : _;
    },
    setFluidityEnabled(u) {
      return typeof u == "boolean" ? W({ fluidityEnabled: u }) : Promise.resolve(w("fluidity", "invalid_input"));
    },
    refreshContextSnapshot() {
      T();
    },
    refreshHostTruncation() {
      T(), k() && (X = { ...X, hostTruncation: b.truncation() }, I());
    },
    setKeepRecentInput(u) {
      k() && typeof u == "string" && p.input(u);
    },
    openBatchHidePreview() {
      return T(!1), k() ? p.open() : E();
    },
    requestSingleHidePreview(u) {
      if (T(!1), !k()) return E();
      const _ = b.view();
      return !u || _.session.kind !== "single" || _.session.loadEpoch !== u.chatLoadEpoch || !v.resolve(u.rowToken, u.originalIndex, _) ? w("context", "stale_expired") : p.open(u.originalIndex);
    },
    async togglePinMessage(u) {
      if (T(!1), !k()) return E();
      const _ = b.view();
      return !u || _.session.kind !== "single" || _.session.loadEpoch !== u.chatLoadEpoch || !v.resolve(u.rowToken, u.originalIndex, _) ? E() : p.archive.pin(u.originalIndex, _);
    },
    async clearChatPins(u) {
      return k() ? p.archive.clear(u) : E();
    },
    async setArchiveDefaults(u) {
      return k() ? p.archive.defaults(u) : E();
    },
    async setChatArchive(u) {
      return k() ? p.archive.configure(u) : E();
    },
    openBatchUnhidePreview(u) {
      return T(!1), !k() || !u || p.archive.state(b.view()).scope !== u ? E() : p.openRestore();
    },
    requestSingleUnhidePreview(u) {
      if (T(!1), !k()) return E();
      const _ = b.view();
      return !u || _.session.kind !== "single" || _.session.loadEpoch !== u.chatLoadEpoch || !v.resolve(u.rowToken, u.originalIndex, _) ? E() : p.openRestore(u.originalIndex);
    },
    cancelUnhidePreview(u) {
      k() && p.restore.status !== "idle" && p.restore.previewRevision === u && (p.invalidate(), I());
    },
    async confirmUnhide(u) {
      if (T(!1), !k()) return E();
      const _ = await p.submit(u, "unhide");
      return k() ? _ : E();
    },
    toggleBatchExcludeIndex(u) {
      return T(!1), k() ? p.exclude(u.previewRevision, u.originalIndex) : E();
    },
    cancelHidePreview(u) {
      k() && p.cancel(u);
    },
    async confirmHide(u) {
      if (T(!1), !k()) return E();
      const _ = await p.submit(u);
      return k() ? _ : E();
    },
    setNavigatorQuery(u) {
      k() && typeof u == "string" && u !== v.state.query && v.search(u);
    },
    setNavigatorFilter(u) {
      k() && (u === "all" || u === "hidden_or_system") && u !== v.state.filter && v.search(v.state.query, u);
    },
    setNavigatorPage(u) {
      !k() || !Number.isSafeInteger(u) || u < 1 || (T(!1, u), k() && !v.state.busy && u !== v.state.page && v.page(u));
    },
    async locateMountedMessage(u) {
      return !k() || u.queryGeneration !== v.state.queryGeneration || !v.state.items.some((_) => _.originalIndex === u.originalIndex) ? { ok: !0, data: { located: !1, reason: "stale" } } : U.locate(
        u,
        () => Z() && u.queryGeneration === v.state.queryGeneration && v.state.items.some((_) => _.originalIndex === u.originalIndex)
      );
    },
    setTypographyLayers: (u) => k() ? F.configure(u) : Promise.resolve(E()),
    setReadingPreset: (u) => k() ? F.preset(u) : E(),
    setReadingOptions: (u) => k() ? F.tune(u) : E(),
    async setTypographyEnabled(u) {
      if (!k()) return E();
      if (typeof u != "boolean") return w("typography", "invalid_input");
      const _ = ++de, L = await W({ typographyEnabled: u });
      return k() && _ === de && u && R().selectedFontId && await F.select(R().selectedFontId), L;
    },
    selectBodyFont: ce,
    setFontSizePx(u) {
      return u === null || De(u, D.fontSizeMinPx, D.fontSizeMaxPx) ? W({ fontSizePx: u }) : Promise.resolve(w("typography", "invalid_input"));
    },
    setLineHeight(u) {
      return u === null || De(u, D.lineHeightMin, D.lineHeightMax) ? W({ lineHeight: u }) : Promise.resolve(w("typography", "invalid_input"));
    },
    resetTypographyStyle: () => W({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(u) {
      return k() ? F.upload(u) : E();
    },
    async deleteLocalFont(u) {
      if (!k()) return E();
      const _ = await F.remove(u);
      return _.ok && k() && R().selectedFontId === u ? W({ selectedFontId: null }) : _;
    },
    async inspectDomain(u) {
      return k() ? z.inspectDomain(u) : E();
    },
    async measureBucket(u) {
      return k() ? z.measureBucket(u) : E();
    },
    async previewCleanup(u) {
      return k() ? z.previewCleanup(u) : E();
    },
    async confirmCleanup(u, _) {
      return k() ? z.confirmCleanup(u, _) : E();
    },
    cancelCleanup(u) {
      k() && z.cancelCleanup(u);
    },
    async rescanStorageCheckup() {
      return k() ? J.scan() : E();
    },
    setStorageSearchQuery(u) {
      k() && u !== J.state.searchQuery && J.search(u);
    }
  };
  r = Object.freeze(pe), l.push(
    () => $.destroy(),
    () => te.destroy(),
    () => ne.destroy(),
    () => re.destroy(),
    () => p.destroy(),
    () => v.destroy(),
    () => z.destroy(),
    () => J.destroy(),
    () => F.destroy(),
    () => U.destroy(),
    () => G.destroy(),
    N.listen(() => {
      Z() && (N.state.status !== "idle" && p.invalidate(), v.clear(), U.changed(), b.view().streaming || v.search(), I());
    })
  ), ae = !0, I(), l.push(
    b.observe((u, _, L) => {
      if (k()) {
        if ((u === "session" || u === "account") && $.session(), p.archive.event(u, _, L), u === "session" || u === "loaded" || u === "account" ? G.onSession() : u !== "layout" && G.refreshRendering(), u === "layout") {
          (_ === "CHARACTER_MESSAGE_RENDERED" || N.autoFuse) && I(), v.refreshMounted(), U.schedule();
          return;
        }
        te.invalidate("chat"), p.invalidate(), v.clear(), U.changed(), b.view().streaming || v.search(u === "session" ? "" : v.state.query), I();
      }
    })
  ), U.start();
  let gt = Pe(b.doc);
  function mt() {
    if (!k()) return;
    Ve(), Ve = vt(b.doc, mt);
    const u = Pe(b.doc);
    u !== gt && (gt = u, re.invalidate(), U.changed(), T(!1)), G.refresh(), I();
  }
  let Ve = vt(b.doc, mt);
  return l.push(() => Ve()), G.refresh(), b.view().streaming || v.search(), F.list(), R().typographyEnabled && R().selectedFontId && F.select(R().selectedFontId), S;
}
const Si = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createController: mi
}, Symbol.toStringTag, { value: "Module" }));
export {
  Si as c,
  ut as f
};
