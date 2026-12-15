import { a as z, f as b, d as N, r as xe, i as Ee, e as re, b as ft } from "./results-Dtife7gz.js";
import { r as Ze, c as ne, f as qt, e as Ms, m as Ps, S as Ts, i as pt, g as Is, h as Os, s as Lt, j as Rs, k as nt, l as zt, n as qs, o as Ke, p as We, q as Nt, t as Ls, u as Be, w as Bt, x as Ft, y as zs, d as Ns, z as Bs, H as Fs, A as Dt, B as Ds, C as js } from "./stHost-uLujGXz4.js";
import { b as jt, c as ue, u as Hs, d as ds, e as Et, a as Me, w as Ht } from "./roots-C2mPVAqH.js";
import { a as Vt, k as Vs, f as Ws, b as Gs, t as Us } from "./nextPreferences-ukoG65SH.js";
import { L as je, a as J } from "./contract-DAptxm-C.js";
import { f as Wt, r as Gt } from "./index-Bq_FkCFd.js";
const et = Symbol.for("st-lightboat.fetchPipeline.v1"), De = /* @__PURE__ */ new WeakMap();
function Ut(i, e) {
  if (!(!i || typeof i != "object"))
    return Object.getOwnPropertyDescriptor(i, e)?.value;
}
function $s(i) {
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
const Js = new Set(
  "api backends chat-completions text-completions generate status models settings chats get save delete search rename export import group groups characters all worldinfo stats extensions tokenizers count images files assets secrets ping csrf-token users list thumbnails thumbnail proxy openai anthropic google v1 chat completions messages embeddings test".split(
    " "
  )
);
function Ks(i) {
  const e = typeof i == "string" ? i : i instanceof URL ? i.href : typeof Request < "u" && i instanceof Request ? i.url : "";
  if (!e || e.length > 8192) return "/…";
  const s = new URL(e, window.location.href);
  return ["http:", "https:"].includes(s.protocol) ? s.pathname.split("/").slice(0, 12).map((t) => !t || Js.has(t) ? t : "…").join("/") || "/" : "/…";
}
function Qs(i) {
  return typeof i == "string" && i.length <= 262144 ? new TextEncoder().encode(i).byteLength : i instanceof Blob ? i.size : i instanceof ArrayBuffer || ArrayBuffer.isView(i) ? i.byteLength : null;
}
function $t(i, e, s) {
  const [t, r] = i, n = Ut(r, "method") ?? (typeof Request < "u" && t instanceof Request ? t.method : "GET"), a = Qs(Ut(r, "body"));
  return {
    id: e,
    startedAtMs: s,
    method: $s(n),
    pathname: Ks(t),
    reqBytesApprox: typeof a == "number" && Number.isSafeInteger(a) && a >= 0 ? a : null
  };
}
function hs(i, e, s, t) {
  if (s > 12e4 || ![...i.clients].some((d) => e.id >= d.from)) return;
  const r = z(() => t?.headers.get("content-length"), null), n = z(() => t?.headers.get("content-type"), null), a = typeof r == "string" && /^\d{1,15}$/.test(r) ? Number(r) : null, o = z(() => t?.status, null), c = Object.freeze({
    ...e,
    status: typeof o == "number" && Number.isInteger(o) && o >= 0 && o <= 599 ? o : null,
    ok: z(() => t?.ok === !0, !1),
    durationMs: s,
    resBytesApprox: a,
    isStream: typeof n == "string" && /^(?:text\/event-stream|application\/(?:x-)?ndjson)\b/i.test(n)
  });
  for (const d of [...i.clients])
    i.clients.has(d) && e.id >= d.from && z(() => d.write(c), void 0);
}
function Ys(i, e, s, t) {
  i.inflight++;
  const r = (n) => {
    i.inflight--, z(() => {
      const a = Math.max(0, performance.now() - s);
      queueMicrotask(() => z(() => hs(i, e, a, n), void 0));
    }, void 0);
  };
  try {
    t.then(r, () => r());
  } catch {
    i.inflight--;
  }
}
function Xs(i) {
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
      const n = z(() => ({ time: performance.now(), start: Date.now() }), null);
      if (!n) return Reflect.apply(s, t, r);
      const { time: a, start: o } = n, c = ++e.serial;
      let d;
      try {
        d = Reflect.apply(s, t, r);
      } catch (u) {
        throw z(() => {
          const f = $t(r, c, o), h = Math.max(0, performance.now() - a);
          queueMicrotask(() => z(() => hs(e, f, h), void 0));
        }, void 0), u;
      }
      return z(() => Ys(e, $t(r, c, o), a, d), void 0), d;
    }
  }), e;
}
function gt() {
  const i = Object.getOwnPropertyDescriptor(window, et);
  if (!i) return;
  const e = De.get(window);
  if (!e || e.tag !== i.value) throw Error();
  return e;
}
function Zs(i, e) {
  if (!(!i.clients.delete(e) || i.clients.size) && window.fetch === i.wrapper) {
    window.fetch = i.base;
    try {
      gt() === i && Reflect.deleteProperty(window, et);
    } finally {
      De.delete(window);
    }
  }
}
function ei(i, e) {
  if (typeof window > "u" || window.top !== window) return null;
  try {
    const s = window.fetch;
    if (typeof s != "function") return null;
    if (e) {
      const a = Object.getOwnPropertyDescriptor(
        s,
        Symbol.for("norocos.st-traffic-inspector.fetch-wrapper")
      )?.value, o = !!a && typeof Object.getOwnPropertyDescriptor(a, "original")?.value == "function";
      if (e(o)) return null;
    }
    const t = gt();
    if (!t && De.has(window) || t && s !== t.wrapper && (t.clients.size || s !== t.base)) return null;
    const r = t ?? Xs(s);
    if (t || (Object.defineProperty(window, et, { value: r.tag, configurable: !0 }), De.set(window, r)), s !== r.wrapper)
      try {
        if (window.fetch !== r.base || (window.fetch = r.wrapper, window.fetch !== r.wrapper)) throw Error();
      } catch {
        return !t && gt() === r && (Reflect.deleteProperty(window, et), De.delete(window)), null;
      }
    const n = { write: i, from: r.serial + 1 };
    return r.clients.add(n), {
      clear() {
        n.from = r.serial + 1;
      },
      release() {
        z(() => Zs(r, n), void 0);
      }
    };
  } catch {
    return null;
  }
}
const at = ["system", "worldInfo", "character", "history", "lastInput", "residual"], fs = (i) => Math.ceil(i / 2), Te = (i) => ({ chars: i, estimatedTokens: fs(i) });
function $(i, e) {
  return typeof i == "object" && i !== null ? Object.getOwnPropertyDescriptor(i, e)?.value : void 0;
}
function ps() {
  return { system: 0, worldInfo: 0, character: 0, history: 0, lastInput: 0, residual: 0 };
}
function Ie(i, e, s) {
  typeof s == "string" ? i.counts[e] += s.length : s != null && (i.partial = !0);
}
function ti(i, e, s) {
  switch ($(i, "identifier")) {
    case "worldInfoBefore":
    case "worldInfoAfter":
      return "worldInfo";
    case "charDescription":
    case "charPersonality":
    case "scenario":
    case "personaDescription":
      return "character";
  }
  switch ($(i, "role")) {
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
function si(i) {
  const e = $(i, "chat");
  if (!Array.isArray(e) || e.length > 4096) return null;
  const s = { source: "chat", counts: ps(), partial: !1 };
  let t = -1;
  for (let n = e.length - 1; n >= 0; n--)
    if ($($(e, String(n)), "role") === "user") {
      t = n;
      break;
    }
  let r = 4096;
  for (let n = 0; n < e.length; n++) {
    const a = $(e, String(n)), o = ti(a, n, t), c = $(a, "content");
    if ((o === "residual" || o === "system" || $(a, "tool_calls") != null) && (s.partial = !0), Array.isArray(c)) {
      if (c.length > r) {
        s.partial = !0;
        continue;
      }
      r -= c.length;
      for (let d = 0; d < c.length; d++) {
        const u = $(c, String(d));
        $(u, "type") === "text" && typeof $(u, "text") == "string" ? Ie(s, o, $(u, "text")) : s.partial = !0;
      }
    } else typeof c == "string" ? Ie(s, o, c) : s.partial = !0;
  }
  return s;
}
function ii(i) {
  const e = { source: "text", counts: ps(), partial: !0 };
  for (const t of ["main", "jailbreak"]) Ie(e, "system", $(i, t));
  for (const t of ["description", "personality", "scenario", "persona"])
    Ie(e, "character", $(i, t));
  for (const t of ["worldInfoBefore", "worldInfoAfter"]) Ie(e, "worldInfo", $(i, t));
  const s = $(i, "finalMesSend");
  if (Array.isArray(s) && s.length <= 4096)
    for (let t = 0; t < s.length; t++) {
      const r = $(s, String(t));
      Ie(e, $(r, "injected") === !0 ? "residual" : "history", $(r, "message"));
    }
  return e;
}
function ri(i, e) {
  if (!i) return { source: "unknown", total: null, buckets: null, diff: null, partial: !0 };
  const { source: s, counts: t } = i, r = Te(i.actual ?? at.reduce((o, c) => o + t[c], 0)), n = {
    system: Te(t.system),
    character: Te(t.character),
    worldInfo: Te(t.worldInfo),
    history: Te(t.history),
    lastInput: Te(t.lastInput),
    residual: { ...r }
  };
  for (const o of at)
    o !== "residual" && (n.residual.chars -= n[o].chars, n.residual.estimatedTokens -= n[o].estimatedTokens);
  let a = null;
  if (e?.source === s && e.buckets) {
    const o = { ...n };
    for (const c of at)
      o[c] = {
        chars: n[c].chars - e.buckets[c].chars,
        estimatedTokens: n[c].estimatedTokens - e.buckets[c].estimatedTokens
      };
    a = o;
  }
  return { source: s, total: r, buckets: n, diff: a, partial: i.partial };
}
const Jt = () => ({
  enabled: !1,
  trafficEnabled: !1,
  traffic: [],
  rounds: [],
  active: null
});
class ni {
  constructor(e, s, t) {
    this.host = e, this.update = s, this.live = t;
  }
  state = Jt();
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
    if (typeof e != "boolean") return b("telemetry", "invalid_input");
    if (this.dead) return b("telemetry", "stale_expired");
    if (!!this.unsubscribe === e) return N;
    if (e) {
      if (this.unsubscribe = this.host.observeTelemetry((s, t) => {
        this.unsubscribe && !this.dead && this.live() && this.event(s, t);
      }), !this.unsubscribe) return b("telemetry", "unsupported");
      this.publish({ enabled: !0 });
    } else
      this.unsubscribe?.(), this.unsubscribe = null, this.current = null, this.prior = void 0, this.stopping = null, this.publish({ enabled: !1, active: null, rounds: [] });
    return N;
  }
  traffic(e, s) {
    if (typeof e != "boolean") return b("telemetry", "invalid_input");
    if (this.dead) return b("telemetry", "stale_expired");
    if (!!this.lease === e) return N;
    if (e) {
      const t = ei((r) => {
        this.lease === t && !this.dead && this.live() && this.publish({ traffic: [r, ...this.state.traffic.slice(0, 49)] });
      }, s);
      if (!t)
        return this.publish({ trafficEnabled: !1, traffic: [] }), b("telemetry", "ownership_conflict");
      this.lease = t;
    } else
      this.lease?.release(), this.lease = null;
    return this.publish({ trafficEnabled: e, traffic: [] }), N;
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
      estimatedTokensPerSecond: s.chars === null ? null : r(fs(s.chars)),
      usage: null,
      ...ri(s.input, this.prior)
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
      if ($(t, "dryRun") === !0) {
        r.dry = !1;
        return;
      }
      if (e === "CHAT_COMPLETION_PROMPT_READY")
        r.input = si(t), r.dry = !1;
      else if (e === "GENERATE_BEFORE_COMBINE_PROMPTS")
        !r.dry && !r.input && (r.input = ii(t));
      else if (e === "GENERATE_AFTER_COMBINE_PROMPTS") {
        const n = $(t, "prompt");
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
    this.dead = !0, this.unsubscribe?.(), this.unsubscribe = null, this.lease?.release(), this.lease = null, this.prior = void 0, this.current = null, this.stopping = null, this.state = Jt();
  }
}
const Kt = [
  "history",
  "truncation",
  "stream",
  "cards",
  "effects"
];
function ai(i, e) {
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
function oi(i, e, s) {
  return {
    history: e || i.autoHistory,
    truncation: s,
    stream: i.streamGuard,
    cards: i.coverCards,
    effects: i.foldCode || i.reduceBlur || i.reduceShadows
  };
}
class xt {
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
    const s = new xt(e);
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
class ci {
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
        const c = new xt({ ...a, moduleEpoch: ++this.serial }), d = { scope: c, request: a };
        this.slots.set(n, d);
        const u = () => !this.dead && !c.signal.aborted && this.slots.get(n) === d && this.target.get(n) === a;
        try {
          if (this.set(n, "loading"), !u()) continue;
          const f = await o.load();
          if (!u() || (this.set(n, "mounting"), !u())) continue;
          await f(c), u() && this.set(n, "active");
        } catch {
          u() && this.drain(n, !0);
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
const li = ["streamGuard", "coverCards", "foldCode"], ot = (i) => li.some((e) => i === e);
function ui(i) {
  const e = Object.values(i.peers);
  return e.every((s) => s.status === "unknown") ? null : {
    detected: e.filter((s) => s.status !== "unknown").length,
    enabled: e.filter((s) => s.status === "active" || s.status === "enabled").length,
    yielded: Object.keys(i.blocked).length
  };
}
function di(i, e, s) {
  const t = e ? gs(i, e) : i;
  return !s.autoHistory && !s.foldCode ? t : {
    ...t,
    autoHistory: t.autoHistory && !s.autoHistory,
    foldCode: t.foldCode && !s.foldCode
  };
}
function gs(i, e) {
  return e === "coverCards" ? { ...i, coverCards: !0, perfPreset: i.perfPreset === "conservative" ? "balanced" : i.perfPreset } : { ...i, [e]: !0 };
}
function hi(i, e, s) {
  if (!s.typography && !s.reading && !s.dialogue && !s.fluidity)
    return { prefs: i, typography: e };
  const t = e.layers;
  return {
    prefs: { ...i, fluidityEnabled: i.fluidityEnabled && !s.fluidity },
    typography: {
      ...e,
      layers: {
        ...t,
        ...s.typography ? {
          body: { ...t.body, enabled: !1 },
          global: { ...t.global, enabled: !1 },
          unicode: { ...t.unicode, enabled: !1 }
        } : {},
        ...s.dialogue ? { dialogue: { ...t.dialogue, enabled: !1 } } : {}
      },
      ...s.reading ? { reading: Ze("default") } : {}
    }
  };
}
function fi(i, e, s, t, r, n, a) {
  function o(c) {
    const d = c === "streamGuard", u = c === "coverCards", f = i.modules[d ? "stream" : u ? "cards" : "effects"], h = e === c || i.preferences[c], p = c === "foldCode" && !!t.foldCode || f.reason === "owner_conflict", _ = h && !p && f.phase === "active";
    return {
      phase: e === c ? s ? "keeping" : "trying" : "idle",
      requested: h,
      effective: _,
      processedCount: _ ? d ? i.stream.blockedWrites : u ? i.cards.covered : i.effects.folded : 0,
      reason: p ? "peer_active" : h ? _ ? "active" : f.reason ?? "pending" : "off",
      offered: !e && !h && !p && r.includes(c)
    };
  }
  return {
    fluidity: {
      phase: "idle",
      requested: n,
      effective: n && !t.fluidity && a > 0,
      processedCount: t.fluidity ? 0 : a,
      reason: t.fluidity ? "peer_active" : "benchmark_failed",
      offered: !1
    },
    streamGuard: o("streamGuard"),
    coverCards: o("coverCards"),
    foldCode: o("foldCode")
  };
}
const Le = { requested: !1, phase: "off", reason: null }, ze = {
  history: { phase: "idle", reason: null, loaded: 0, batch: 0 },
  truncation: { phase: "idle", reason: null, previous: null, applied: null, revision: 0 },
  stream: { active: !1, reading: !1, showFollow: !1, leased: !1, blockedWrites: 0, reason: null },
  cards: { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0, reason: null },
  effects: { folded: 0, blur: !1, shadows: !1, reason: null }
};
function pi(i, e, s, t, r, n, a, o) {
  const c = i.doc, d = ne(i.account());
  let u = s, f = 0, h = 0, p = !1, _ = !1, m = !1, x = !1, y = !1, T = "loaded_from_host", R = {
    history: Le,
    truncation: Le,
    stream: Le,
    cards: Le,
    effects: Le
  }, A = ze, w = null, te = {}, ae = u;
  const H = {}, le = /* @__PURE__ */ new Map();
  let E = null;
  const D = () => !p && n() && !!d && d === ne(i.account()), U = () => ({ preferences: u, persistenceStatus: T, modules: R, ...A });
  function F(g, S) {
    const C = R[g];
    C.phase === S.phase && C.requested === S.requested && C.reason === S.reason || (R = { ...R, [g]: S });
  }
  function he(g, S, C) {
    return {
      id: g,
      load: async () => {
        const ee = i.sessionGuard(), se = await S();
        return (M) => {
          const { stamp: I } = M, L = () => !M.signal.aborted && D() && (g === "truncation" || i.loadEpoch === I.loadEpoch && ee());
          if (!L()) throw Error("stale");
          const ye = se(
            C({
              stamp: I,
              valid: L,
              emit: (Ce) => {
                L() && (A = { ...A, [g]: { ...Ce } }, a());
              }
            })
          );
          M.defer(() => (H[g] === ye && delete H[g], ye.dispose())), L() && (H[g] = ye);
        };
      }
    };
  }
  const de = () => Hs(c, i.chatElement), we = () => ue(c), Pe = () => i.generating(), Y = new ci(
    [
      he(
        "history",
        async () => (await import("./historyBridge-DJIziZni.js")).mountHistory,
        (g) => ({
          ...g,
          document: c,
          root: de,
          canLoad: () => i.canPrepend(),
          competing: () => !!te.autoHistory,
          auto: ae.autoHistory,
          pageSize: () => {
            const S = i.truncation();
            return S.status === "paginated" ? Math.min(S.count, 1e3) : 30;
          },
          message: (S) => i.context().chat?.[S],
          more: i.more,
          arbiter: r
        })
      ),
      he(
        "truncation",
        async () => (await import("./truncationBridge-CLsCcsj2.js")).mountTruncation,
        (g) => ({
          ...g,
          document: c,
          account: d ?? "",
          read: () => i.context().powerUserSettings?.chat_truncation,
          // dispose 在 Scope 先行撤权后仍可归还同账户、同实例、归属明确的写值。
          valid: () => !!d && d === ne(i.account())
        })
      ),
      he(
        "stream",
        async () => (await import("./streamingBridge-DEWsLaJw.js")).mountStream,
        (g) => ({
          ...g,
          document: c,
          root: de,
          hub: t,
          arbiter: r,
          generating: Pe,
          enhanced: !0,
          context: () => i.context(),
          loadEpoch: () => i.loadEpoch,
          processor: () => i.processor,
          chatElement: () => i.chatElement
        })
      ),
      he(
        "cards",
        async () => (await import("./cardBridge-C8-6Bx3b.js")).mountCards,
        (g) => ({
          ...g,
          document: c,
          root: we,
          hub: t,
          generating: Pe,
          chat: () => i.context().chat ?? [],
          keep: u.keep,
          cooperate: u.cooperate,
          releaseMedia: u.releaseMedia
        })
      ),
      he(
        "effects",
        async () => (await import("./effectsBridge-DMaNhGyM.js")).mountEffects,
        (g) => ({
          ...g,
          document: c,
          root: we,
          hub: t,
          generating: Pe,
          foldCode: ae.foldCode,
          reduceBlur: u.reduceBlur,
          reduceShadows: u.reduceShadows
        })
      )
    ],
    (g, S, C) => {
      if (p) return;
      const ee = R[g];
      F(g, { ...ee, phase: S, reason: C ?? (S === "active" ? null : ee.reason) }), (S === "draining" || S === "off" || S === "faulted") && (g === "history" && !u.autoHistory && A.history.phase !== "loading" || g === "truncation" && A.truncation.phase === "released" || (A = { ...A, [g]: ze[g] })), a();
    }
  );
  function ve() {
    const g = i.context(), S = we();
    return {
      account: !!d && d === ne(i.account()),
      loaded: i.loaded(),
      mounted: !!S,
      unique: !!de(),
      competing: !!S?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor"),
      history: !!i.more,
      stream: !!g.eventSource && !!g.eventTypes?.STREAM_TOKEN_RECEIVED && !!g.eventTypes.GENERATION_STARTED,
      controls: !!jt(c, "chat_truncation") && !!jt(c, "chat_truncation_counter")
    };
  }
  function V(g = []) {
    if (p || !n()) return Promise.resolve();
    w && !w.same() && (w = null);
    const S = ae;
    ae = di(u, w?.id ?? null, te), S.foldCode !== ae.foldCode && (g = [...g, "effects"]);
    const C = oi(ae, _, m), ee = Kt.some((L) => C[L]), se = ee ? ve() : null, M = ee ? we() : null, I = M !== E;
    E = M;
    for (const L of Kt) {
      const ye = Y.phase(L) === "faulted" ? R[L].reason : null, Ce = !!te.autoHistory && (L === "history" || L === "truncation"), K = C[L] && se ? Ce ? "owner_conflict" : ai(L, se) : null;
      if (F(L, {
        requested: C[L],
        phase: Y.phase(L),
        reason: K ?? (C[L] ? ye : null)
      }), !C[L] || K) {
        le.delete(L);
        continue;
      }
      const ie = L === "truncation" ? 0 : i.loadEpoch;
      (g.includes(L) || le.get(L)?.loadEpoch !== ie || L !== "truncation" && I) && le.set(
        L,
        Object.freeze({
          documentEpoch: e,
          accountEpoch: e,
          loadEpoch: ie,
          moduleEpoch: 0,
          configRev: f
        })
      );
    }
    return Y.reconcile(le);
  }
  function q() {
    o();
    const g = i.settings();
    return D() && g.status === "known_writable" && !g.preferences.persistedSafeMode && !!i.nextSettings();
  }
  const j = () => b("runtime", "stale_expired"), ge = () => b("fluidity", "invalid_input"), X = () => b("fluidity", "unsupported");
  async function ce(g) {
    if (!n() || p) return j();
    if (!q()) return b("config", "access_denied");
    if (w?.saving) return b("fluidity", "busy");
    if (w && g[w.id]) return b("fluidity", "busy");
    const S = u, C = [];
    if (S.autoHistory !== g.autoHistory && C.push("history"), (S.keep !== g.keep || S.cooperate !== g.cooperate || S.releaseMedia !== g.releaseMedia) && C.push("cards"), (S.foldCode !== g.foldCode || S.reduceBlur !== g.reduceBlur || S.reduceShadows !== g.reduceShadows) && C.push("effects"), Object.keys(g).every((L) => Reflect.get(S, L) === Reflect.get(g, L)) && T !== "save_rejected_page_only")
      return N;
    u = Object.freeze(g);
    const ee = ++f, se = i.saveNext(g);
    T = "save_requested_debounced";
    const M = V(C);
    a();
    const [I] = await Promise.all([se, M]);
    return !D() || ee !== f ? j() : I ? N : (T = "save_rejected_page_only", a(), b("config", "access_denied"));
  }
  const fe = {
    async setThemeMode(g) {
      return Us(g) ? ce({ ...u, themeMode: g }) : ge();
    },
    async setPerfPreset(g) {
      if (!Gs(g)) return ge();
      const S = g !== "conservative", C = g === "aggressive";
      return ce({
        ...Vt,
        keep: u.keep,
        themeMode: u.themeMode,
        perfPreset: g,
        streamGuard: S,
        coverCards: S,
        cooperate: C,
        autoHistory: C,
        foldCode: C,
        reduceBlur: C,
        reduceShadows: C
      });
    },
    async setPerfFeature(g, S) {
      if (!Ws(g) || typeof S != "boolean") return ge();
      if (g === "coverCards" && S && u.perfPreset === "conservative" || (g === "cooperate" || g === "releaseMedia") && S && (!u.coverCards || u.perfPreset !== "aggressive"))
        return X();
      const C = { ...u, [g]: S };
      return ce(C.coverCards ? C : { ...C, cooperate: !1, releaseMedia: !1 });
    },
    async setCardKeep(g) {
      return Vs(g) ? ce({ ...u, keep: g }) : ge();
    },
    async loadMoreHistory(g) {
      if (!D()) return j();
      if (!Number.isSafeInteger(g) || g < 1 || g > 1e3) return ge();
      if (!q()) return b("config", "access_denied");
      if (x) return b("fluidity", "busy");
      x = !0;
      const S = i.loadEpoch, C = ++h;
      _ = !0;
      try {
        if (await V(), !D() || C !== h || S !== i.loadEpoch || !q()) return j();
        if (!H.history) {
          const se = R.history.reason, M = se === "owner_conflict" ? "owner_conflict" : se === "loading_chat" ? "stale" : "unsupported";
          return A = { ...A, history: { ...ze.history, phase: "blocked", reason: M } }, X();
        }
        const ee = await H.history.loadMore(g);
        return !D() || C !== h || S !== i.loadEpoch ? j() : ee ? N : X();
      } finally {
        x = !1, _ = !1, p || (V(), a());
      }
    },
    async applyHostTruncation(g) {
      if (!D()) return j();
      if (!Number.isSafeInteger(g) || g < 1 || g > 1e3) return ge();
      if (!q()) return b("config", "access_denied");
      if (y) return b("fluidity", "busy");
      const S = ++oe;
      y = !0;
      try {
        if (m = !0, await V(), !D() || S !== oe) return j();
        if (!q())
          return m = A.truncation.phase === "owned", j();
        if (!H.truncation)
          return m = !1, A = {
            ...A,
            truncation: { ...ze.truncation, phase: "blocked", reason: "unsupported" }
          }, V(), a(), X();
        const C = H.truncation.apply(g);
        return !C && A.truncation.phase === "blocked" && (m = !1), !D() || S !== oe ? j() : C ? N : X();
      } finally {
        y = !1;
      }
    },
    async releaseHostTruncation() {
      if (!D()) return j();
      if (y) return b("fluidity", "busy");
      const g = ++oe, S = H.truncation?.release(), C = A.truncation.reason;
      return m = !1, await V(), !D() || g !== oe ? j() : (a(), S ? N : C === "external" || C === "owner_conflict" ? b("fluidity", "ownership_conflict") : C === "host_error" ? b("fluidity", "restore_failed") : X());
    },
    followChat() {
      return !D() || !q() ? j() : z(() => H.stream?.follow(), !1) ? N : X();
    }
  };
  let oe = 0;
  return {
    snapshot: U,
    actions: fe,
    refresh: V,
    get trial() {
      return w?.id ?? null;
    },
    get keeping() {
      return !!w?.saving;
    },
    async startTrial(g) {
      if (w || u[g] || !q() || !i.loaded()) return X();
      const S = { id: g, same: i.sessionGuard(), saving: !1 };
      return w = S, await V(), !D() || w !== S || !S.same() ? (w === S && (w = null, V(), a()), j()) : R[g === "foldCode" ? "effects" : g === "coverCards" ? "cards" : "stream"].phase !== "active" || g === "foldCode" && te.foldCode ? (w = null, V(), a(), X()) : (a(), N);
    },
    async revertTrial(g) {
      return !D() || w?.id !== g ? j() : w.saving ? b("fluidity", "busy") : (w = null, await V(), a(), N);
    },
    async keepTrial(g) {
      const S = w;
      if (!S || S.id !== g || !q()) return j();
      if (S.saving) return b("fluidity", "busy");
      if (!S.same())
        return w = null, V(), a(), j();
      const C = i.nextSettings();
      if (!C || Object.keys(u).some((L) => Reflect.get(C, L) !== Reflect.get(u, L)))
        return b("config", "ownership_conflict");
      const ee = Object.freeze(gs(u, g));
      S.saving = !0;
      const se = () => D() && S === w && S.same(), M = i.saveNext(ee, se);
      a();
      const I = await M;
      return se() ? (S.saving = !1, I ? (++f, u = ee, w = null, T = "save_requested_debounced", await V(), a(), N) : (a(), b("config", "access_denied"))) : (S === w && (w = null, V(), a()), j());
    },
    setBlocks(g) {
      te = g, w?.id === "foldCode" && g.foldCode && (w = null), V();
    },
    refreshRendering() {
      D() && (z(() => H.cards?.refresh(), void 0), z(() => H.effects?.refresh(), void 0));
    },
    onSession() {
      w = null, ++h, A = { ...A, history: ze.history }, r.invalidate(), V(["history", "cards", "effects", "stream"]);
    },
    async reset() {
      if (!D()) return j();
      if (y) return b("fluidity", "busy");
      w && (w = null, await V());
      const g = m ? await fe.releaseHostTruncation() : N;
      if (!D() || m || !g.ok && g.error.code === "stale_expired") return j();
      const S = await ce({ ...Vt });
      return g.ok ? S : g;
    },
    destroy() {
      w = null, p = !0, le.clear(), Y.destroy();
    }
  };
}
class gi {
  constructor(e, s, t) {
    this.host = e, this.valid = s, this.publish = t, this.key = ne(e.account()), this.base = this.key ? e.profileSnapshot() : null;
    const r = this.base?.value.accounts.find((n) => n.accountKey === this.key);
    this.entry = r ?? qt(this.key ?? ""), this.savedReading = !!r, this.existing = !!this.base?.existing, this.status = this.base ? "loaded" : "readonly";
  }
  base;
  provisional = null;
  entry;
  key;
  dead = !1;
  serial = 0;
  tail = Promise.resolve();
  existing;
  status;
  fontsMissing = !1;
  savedReading;
  alive() {
    return !this.dead && this.valid() && this.key === ne(this.host.account());
  }
  get writable() {
    return !!this.base && this.status !== "readonly" && this.status !== "conflict" && this.alive();
  }
  get reading() {
    return this.entry.reading;
  }
  get hasReading() {
    return this.savedReading;
  }
  get policy() {
    return this.entry.avatarPolicy;
  }
  snapshot(e) {
    return e > 0 && (this.existing = !0), {
      installation: this.base ? this.existing ? "existing" : "unconfirmed" : "unknown",
      persistence: this.status,
      revision: this.base?.value.revision ?? null,
      avatarPolicy: this.policy,
      onboardingVersion: this.entry.onboardingVersion,
      defaultsRevision: this.entry.defaultsRevision,
      missingFont: this.fontsMissing,
      reading: this.entry.reading
    };
  }
  markMissing(e) {
    this.alive() && this.fontsMissing !== e && (this.fontsMissing = e, this.publish());
  }
  // Coalesce unsent edits, serialize already issued writes and never retry on a later event.
  enqueue(e, s = !0) {
    if (!this.writable) return Promise.resolve(b("config", "access_denied"));
    const t = ++this.serial;
    this.entry = e, this.status = "saving";
    const r = async () => {
      if (!this.alive() || !this.base || t !== this.serial) return b("runtime", "stale_expired");
      if (this.status === "conflict") return b("config", "ownership_conflict");
      const a = await this.host.saveProfile(this.base, e, () => this.alive(), (o) => {
        this.provisional = o;
      }).catch(() => "conflict");
      return this.provisional = null, this.alive() ? a === "conflict" ? (this.status = "conflict", this.publish(), b("config", "ownership_conflict")) : (a !== "rejected" && (this.base = a), t !== this.serial ? b("runtime", "stale_expired") : (this.status = a === "rejected" ? "page_only" : "requested", this.publish(), a === "rejected" ? b("config", "access_denied") : N)) : b("runtime", "stale_expired");
    }, n = this.tail.then(r, r);
    return this.tail = n, s && this.publish(), n;
  }
  setAvatar(e) {
    return Ms(e) ? this.enqueue({ ...this.entry, avatarPolicy: e, defaultsRevision: 1, onboardingVersion: 1 }) : Promise.resolve(b("config", "invalid_input"));
  }
  disableDefaults() {
    return this.writable ? this.policy === "on" ? Promise.resolve(N) : this.setAvatar("off") : Promise.resolve(b("config", "access_denied"));
  }
  // While saveSettingsDebounced is pending, accept only our staged value.
  // A synchronous edit can also arrive before the queued write has started.
  guardReading() {
    if (!this.alive()) return b("runtime", "stale_expired");
    if (!this.base || this.status === "readonly") return b("config", "access_denied");
    if (this.status === "conflict") return b("config", "ownership_conflict");
    const e = this.provisional ?? this.base;
    return z(() => Ps(e, this.host.context().extensionSettings), !1) ? N : (this.status = "conflict", this.publish(), b("config", "ownership_conflict"));
  }
  // Stage synchronously. Typography publishes the target and its safe projection
  // together, so a re-entrant subscriber never merges against a stale draft.
  commitReading(e, s = this.fontsMissing) {
    const t = this.guardReading();
    return t.ok ? (this.savedReading = !0, this.fontsMissing = s, this.enqueue({ ...this.entry, reading: { ...this.reading, ...e } }, !1), N) : t;
  }
  reset() {
    return !this.base?.value.accounts.some((e) => e.accountKey === this.key) && !this.savedReading && this.policy === "inherit" ? Promise.resolve(N) : (this.fontsMissing = !1, this.enqueue({
      ...qt(this.key ?? ""),
      avatarPolicy: "off",
      defaultsRevision: 1,
      onboardingVersion: 1
    }));
  }
  retry() {
    return this.status === "page_only" ? this.enqueue(this.entry) : Promise.resolve(b("config", "access_denied"));
  }
  destroy() {
    this.dead = !0, this.serial++, this.provisional = null, this.host.cancelProfile();
  }
}
function yi(i, e) {
  if (typeof MutationObserver > "u" || !i.head) return () => {
  };
  const s = new MutationObserver(e);
  return s.observe(i.head, { childList: !0, subtree: !0 }), () => s.disconnect();
}
function mi(i, e) {
  const s = ds(i), t = Et(i), r = Me(i, "rm_print_characters_block"), n = new MutationObserver(e);
  try {
    s && n.observe(s, { childList: !0 }), t && n.observe(t, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["src", "srcset", "loading", "class", "chid", "id"]
    }), r && n.observe(r, { childList: !0 });
  } catch (a) {
    throw n.disconnect(), a;
  }
  return {
    list: r,
    template: t,
    wrapper: s,
    drain: () => n.takeRecords(),
    disconnect: () => n.disconnect()
  };
}
const yt = {
  baibai: ["柏宝箱", "柏柏", "1.2.1", "dist/index.js?ver=1.2.1"],
  cocktail: ["鸡尾酒", "Limerence", "0.1.17", "index.js"],
  cocktailPlus: ["鸡尾酒+", "Limerence", "0.1.24", "dist/index.js"],
  hide: ["隐藏助手", "uhhhh15", "4.5.2", "index.js"],
  ny: ["Ny字体管理器", "Ny", "1.2.0", "index.js"],
  traffic: ["请求透视镜 (Traffic Inspector)", "NorocosA", "1.1.11", "index.js"]
}, ys = Object.keys(yt);
function mt(i) {
  return i !== null && typeof i == "object" && !Array.isArray(i);
}
function k(i, e) {
  if (!i || typeof i != "object" && typeof i != "function") return;
  const s = Object.getOwnPropertyDescriptor(i, e);
  if (s && !Object.hasOwn(s, "value")) throw Error("ambiguous");
  return s?.value;
}
function bi(i) {
  const e = k(i, "extensionNames"), s = k(i, "findExtension"), t = k(i, "getExtensionManifest");
  if (!Array.isArray(e) || e.length > 512 || typeof s != "function" || typeof t != "function")
    return {};
  const r = {};
  for (let n = 0; n < e.length; n++) {
    const a = k(e, String(n));
    if (typeof a != "string" || !a.startsWith("third-party/")) continue;
    const o = t(a), c = ys.find((_) => yt[_][0] === k(o, "display_name"));
    if (!c) continue;
    const [, d, u, f] = yt[c], h = s(a), p = k(h, "enabled");
    r[c] = r[c] || k(h, "name") !== a || typeof p != "boolean" || k(o, "author") !== d || k(o, "version") !== u || k(o, "js") !== f || c === "hide" && k(o, "generate_interceptor") !== "HideHelper_interceptGeneration" ? "unknown" : p ? "enabled" : "disabled";
  }
  return r;
}
function wi(i) {
  const e = k(
    k(i, "__baiBaiToolkitExtensionInstalled"),
    "__baiBaiToolkitCharacterListAvatarLazyLoad"
  );
  return k(e, "enabled") === !0 && [k(e, "patchedAppend"), k(e, "patchedNativeAppend")].some(
    (s) => typeof s == "function" && k(s, "__baiBaiToolkitCharacterListAvatarLazyLoadPatched") === !0
  );
}
function Qt(i) {
  try {
    return wi(i.defaultView) || !!i.head?.querySelector("style#bai_bai_toolkit_character_list_avatar_lazy_load_style") || !!Me(i, "rm_print_characters_block")?.querySelector(
      ".bai-bai-toolkit-lazy-avatar-pending,.bai-bai-toolkit-lazy-avatar-shell"
    );
  } catch {
    return !0;
  }
}
function vi(i, e, s) {
  const t = k(i.defaultView, "__baiBaiToolkitExtensionInstalled");
  if (!mt(t) || !mt(e)) return;
  const r = ue(i);
  k(e, "longChatDomRenderOptimizationEnabled") === !0 && r?.classList.contains("bai-bai-toolkit-long-chat-render-optimized") && r.querySelector(":scope > .mes.bai-bai-toolkit-long-chat-contained") && s("fluidity");
  const n = k(k(i.defaultView, "jQuery"), "fn"), a = k(n, "append"), o = k(n, "select2"), c = k(t, "__baiBaiToolkitCharacterListAvatarLazyLoad");
  k(e, "characterListAvatarLazyLoadEnabled") === !0 && k(c, "enabled") === !0 && typeof a == "function" && a === k(c, "patchedAppend") && k(a, "__baiBaiToolkitCharacterListAvatarLazyLoadPatched") === !0 && s("avatar");
  const d = Me(i, "customCSS");
  d?.tagName === "TEXTAREA" && k(e, "customCssInputOptimizationEnabled") === !0 && k(k(t, "__baiBaiToolkitCustomCssInputOptimized"), "input") === d && s("css");
  const u = k(t, "__baiBaiToolkitPresetDragPatch"), f = k(u, "patched");
  k(e, "presetDragOptimizationEnabled") === !0 && typeof f == "function" && f === k(k(u, "manager"), "makeDraggable") && k(f, "__baiBaiToolkitPresetDragPatched") === !0 && s("presetDrag"), k(e, "worldInfoDrawerOptimizationEnabled") === !0 && k(t, "__baiBaiToolkitWorldInfoLazySelect2Patched") === !0 && typeof o == "function" && k(o, "__baiBaiToolkitWorldInfoLazySelect2Patched") === !0 && s("worldSelect");
  const h = "__baiBaiToolkitSaveRequestGzipFetchPatched", p = k(k(i.defaultView, h), "wrappedFetch");
  k(e, "saveRequestGzipEnabled") === !0 && typeof p == "function" && k(p, h) === !0 && s("compression");
}
function _i(i, e, s) {
  const t = i.defaultView, r = (n) => k(k(e, n), "enabled") === !0;
  if (k(t, "__cocktailPanelLoaded") === !0) {
    if (k(t, "__stRegexRefreshOptimizerLoaded") === !0 && r("st-regex-refresh-optimizer") && s("regexRefresh"), k(t, "__stChatRenderOptimizerLoaded") === !0 && r("st-chat-render-optimizer")) {
      const n = k(e, "st-chat-render-optimizer");
      (k(n, "enablePagedRender") === !0 || k(n, "autoLoadMore") === !0) && s("autoHistory"), k(n, "hideCodeBlocks") === !0 && s("foldCode"), k(n, "disableCodeHighlight") === !0 && s("highlight");
    }
    k(t, "__stWorldInfoDragOptimizerLoaded") === !0 && r("st-worldinfo-drag-optimizer") && i.body.classList.contains("st-wido-enabled") && s("worldDrag"), k(t, "__stRegexDragOptimizerLoaded") === !0 && r("st-regex-drag-optimizer") && i.body.classList.contains("st-rdo-enabled") && s("regexDrag"), r("st-preset-drag-optimizer") && k(k(e, "st-preset-drag-optimizer"), "promptDragEnabled") === !0 && i.body.classList.contains("st-pdo-drag-enabled") && i.body.classList.contains("st-pdo-enabled") && s("presetDrag");
  }
}
function ki(i, e, s, t) {
  if (typeof k(i.defaultView, "HideHelper_interceptGeneration") != "function" || k(s, "enabled") !== !0 || (k(s, "autoHideEnabled") ?? !0) !== !0)
    return;
  const r = k(e, "groupId"), n = k(e, "characterId"), a = typeof n == "string" || typeof n == "number" ? k(k(k(e, "characters"), String(n)), "avatar") : void 0, o = typeof r == "string" || typeof r == "number" ? "group-" + r : typeof a == "string" ? "character-" + a : null, c = k(s, "useGlobalSettings") === !0 ? k(s, "globalHideSettings") : o && k(k(s, "settings_by_entity"), o), d = k(c, "hideLastN");
  k(c, "userConfigured") === !0 && typeof d == "number" && Number.isSafeInteger(d) && d > 0 && (t("autoHide"), t("sendWindow"));
}
function Si(i, e) {
  const s = ue(i);
  if (!s) return;
  const t = !!s.querySelector(
    ".mes_text :is(.Ny-font-manager,.custom-Ny-font-manager,.ny-dialogue,.custom-ny-dialogue,q)"
  );
  for (const r of ["nytw-font-style", "nytw-reading-style"]) {
    const n = Me(i, r);
    if (!(n instanceof HTMLStyleElement) || !i.head.contains(n) || n.media || n.sheet?.disabled)
      continue;
    const a = n.sheet?.cssRules;
    if (a)
      for (let o = 0; o < Math.min(256, a.length); o++) {
        const c = a[o];
        if (!(c instanceof CSSStyleRule) || c.selectorText.length > 2048) continue;
        const d = c.selectorText.split(",").map((p) => p.trim()), u = c.style, f = [
          "font-family",
          "font-size",
          "font-style",
          "font-weight",
          "letter-spacing",
          "line-height"
        ].some((p) => u.getPropertyValue(p)), h = ["margin-top", "margin-bottom", "text-indent", "padding-left"].some(
          (p) => u.getPropertyValue(p)
        );
        d.some((p) => /^#chat \.mes_text(?: (?:p|li|blockquote))?$/.test(p)) && (f && e("typography"), h && e("reading")), t && (f || h) && d.some((p) => /^#chat \.mes_text (?:q|\.(?:custom-)?(?:Ny-font-manager|ny-dialogue))$/.test(p)) && e("dialogue");
      }
  }
}
function Ei(i, e, s, t) {
  const r = k(e, "extensionSettings"), n = i.defaultView, a = /* @__PURE__ */ new Set(), o = (c) => a.add(c);
  switch (s) {
    case "baibai":
      vi(i, k(r, "baiBaiToolkit"), o);
      break;
    case "cocktail":
      _i(i, r, o);
      break;
    case "cocktailPlus": {
      if (k(n, "__cocktailPlusLoaded") !== !0 || k(n, "__cocktailPlusFetchObserverInstalled") !== !0 || k(k(n, "__cocktailPlusEarlyBridge"), "patchedFetch") !== !0)
        break;
      k(k(r, "cocktail-plus"), "autoWarm") === !0 && o("characterPrefetch");
      break;
    }
    case "hide":
      ki(i, e, k(r, "hide"), o);
      break;
    case "ny":
      mt(k(r, "Ny-font-manager")) && Si(i, o);
      break;
    case "traffic":
      t === !0 && k(k(r, "st_traffic_inspector"), "enabled") === !0 && o("traffic");
  }
  return [...a];
}
function xi(i, e, s, t = !1) {
  const r = {}, n = {};
  let a = {};
  try {
    i === globalThis.document && i.defaultView && (a = bi(s));
  } catch {
  }
  for (const o of ys) {
    const c = a[o] ?? "unknown";
    try {
      const d = c === "enabled" ? Ei(i, e, o, t) : [];
      r[o] = { status: d.length ? "active" : c, active: d };
      for (const u of d) n[u] ??= o;
    } catch {
      r[o] = { status: "unknown", active: [] };
    }
  }
  return { peers: r, blocked: n };
}
function Ci(i, e) {
  return e.some((s) => {
    const t = s.target;
    if (!(t instanceof Element) || t !== i && t.parentElement !== i) return !1;
    const r = t === i ? "bai-bai-toolkit-long-chat-render-optimized" : "bai-bai-toolkit-long-chat-contained";
    return t.classList.contains(r) !== (s.oldValue ?? "").split(/\s+/).includes(r);
  });
}
function Ai(i, e) {
  const s = /* @__PURE__ */ new Set([
    "nytw-font-style",
    "nytw-reading-style",
    "bai_bai_toolkit_character_list_avatar_lazy_load_style",
    "bai_bai_toolkit_long_chat_dom_render_style"
  ]), t = (r) => r instanceof HTMLStyleElement && s.has(r.id);
  return yi(i, (r) => {
    r.some((n) => t(n.target) || [...n.addedNodes, ...n.removedNodes].some(t)) && e();
  });
}
function ct(i) {
  const e = Et(i);
  if (!e || e.querySelectorAll(".character_select").length !== 1 || e.querySelectorAll("img").length !== 1)
    return null;
  const s = e.querySelector(
    ':scope > .character_select.entity_block[chid=""] > .avatar > img[src=""]:not([srcset])'
  );
  return s?.isConnected && s.ownerDocument === i ? s : null;
}
const Yt = { requested: !1, effective: !1, processedCount: 0, reason: "off" };
class Mi {
  constructor(e, s) {
    this.doc = e, this.onChange = s;
  }
  owner = null;
  lost = /* @__PURE__ */ new WeakSet();
  images = /* @__PURE__ */ new Set();
  preceding = /* @__PURE__ */ new WeakSet();
  failed = !1;
  watch = null;
  dead = !1;
  current = Yt;
  get state() {
    return this.current;
  }
  acquire(e) {
    return this.dead || this.owner || this.lost.has(e) || ct(this.doc) !== e || e.hasAttribute("loading") || Qt(this.doc) ? !1 : (e.setAttribute("loading", "lazy"), this.owner = e, !0);
  }
  withdraw() {
    const e = this.owner;
    this.owner = null, this.images.clear(), e && e.getAttribute("loading") === "lazy" && !this.lost.has(e) && e.removeAttribute("loading");
  }
  consume(e) {
    for (const s of e)
      if (this.owner && s.target === this.owner && s.attributeName === "loading" && this.lost.add(this.owner), !(!this.owner || s.target !== this.watch?.list))
        for (const t of s.addedNodes) {
          if (!(t instanceof HTMLElement) || this.preceding.has(t) || !t.matches(".character_select[data-chid]") || t.id !== "CharID" + t.getAttribute("data-chid"))
            continue;
          const r = t.querySelector(
            ':scope > .avatar > img[loading="lazy"][src^="/thumbnail?type=avatar&file="]:not([srcset])'
          );
          r && this.images.add(r);
        }
    if (e.length)
      for (const s of this.images)
        (!s.isConnected || !this.watch?.list?.contains(s) || s.getAttribute("loading") !== "lazy") && this.images.delete(s);
  }
  disconnect() {
    this.watch && (this.watch.list?.removeEventListener("error", this.onError, !0), this.consume(this.watch.drain()), this.watch.disconnect(), this.watch = null);
  }
  // An error cannot be attributed reliably to the browser's lazy loader.
  // Stop lending the template for this activation, never rewrite a clone or retry its URL.
  onError = (e) => {
    const s = e.target;
    if (!(s instanceof HTMLImageElement) || !this.watch || !this.owner) return;
    const t = this.watch.drain();
    t.length && (this.consume(t), this.onChange()), !(!this.images.has(s) || !this.owner || this.owner !== ct(this.doc) || this.lost.has(this.owner) || !s.matches('[loading="lazy"][src^="/thumbnail?type=avatar&file="]:not([srcset])')) && (this.failed = !0, this.disconnect(), this.withdraw(), this.onChange());
  };
  listen() {
    if (this.watch) return;
    const e = mi(this.doc, (s) => {
      this.dead || this.watch !== e || (this.consume(s), this.onChange());
    });
    this.watch = e, this.owner && e.list && (this.preceding = new WeakSet(e.list.children), e.list.addEventListener("error", this.onError, !0));
  }
  refresh(e, s) {
    if (!e || this.dead)
      return this.release(), this.state;
    const t = (r) => this.current = { requested: e, effective: !!this.owner, processedCount: this.images.size, reason: r };
    if (this.failed) return t("load_failed");
    try {
      if (this.doc !== globalThis.document || typeof MutationObserver > "u")
        return this.release(), t("unsupported");
      this.watch && this.consume(this.watch.drain());
      const r = ct(this.doc);
      return this.watch && (this.watch.template !== Et(this.doc) || this.watch.wrapper !== ds(this.doc) || this.watch.list !== Me(this.doc, "rm_print_characters_block")) && (this.disconnect(), this.images.clear()), this.owner && (r !== this.owner || this.lost.has(this.owner) || this.owner.getAttribute("loading") !== "lazy") && (this.disconnect(), this.withdraw()), s || Qt(this.doc) ? (this.release(), t("peer_active")) : r ? !("loading" in this.doc.createElement("img")) || Object.hasOwn(r, "loading") ? (this.release(), t("unsupported")) : !this.owner && (this.disconnect(), !this.acquire(r)) ? (this.listen(), t("ownership_lost")) : (this.listen(), t(this.images.size ? "applied" : "not_yet_rendered")) : (this.listen(), t("waiting"));
    } catch {
      return this.release(), t("unsupported");
    }
  }
  release() {
    this.failed = !1, this.disconnect(), this.withdraw(), this.current = Yt;
  }
  destroy() {
    this.dead = !0, this.release();
  }
}
function pe(i, e) {
  return xe(i) ? Object.getOwnPropertyDescriptor(i, e)?.value : void 0;
}
function Pi(i) {
  const e = i.toLowerCase().replace(/\.$/, "");
  if (e === "localhost" || e === "[::1]" || e === "::1") return "local";
  if (/^\[(?:f[cd][\da-f]{2}|fe[89ab][\da-f]):[\da-f:]+\]$/.test(e)) return "private_hint";
  const s = e.split(".");
  if (s.length === 4 && s.every((t) => /^\d{1,3}$/.test(t) && Number(t) <= 255)) {
    const [t = 0, r = 0] = s.map(Number);
    if (t === 127) return "local";
    if (t === 10 || t === 172 && r >= 16 && r <= 31 || t === 192 && r === 168 || t === 169 && r === 254)
      return "private_hint";
  }
  return "other_or_unknown";
}
function Xt(i) {
  const e = ne(i.account()), s = i.loadEpoch, { chatId: t, groupId: r, characterId: n } = i.context();
  return () => {
    const a = i.context();
    return i.loadEpoch === s && e === ne(i.account()) && t === a.chatId && r === a.groupId && n === a.characterId;
  };
}
function Ct(i, e) {
  return !!i?.classList.contains("mes_text") && (i.parentElement === e || i.parentElement?.classList.contains("mes_block") === !0 && i.parentElement.parentElement === e);
}
function ms(i, e, s = !0) {
  const t = i.parentElement;
  if (!t?.matches("div.TH-render, section.TH-render, article.TH-render") || !Ct(t.parentElement, e) || !i.id.startsWith("TH-message--") || s && t.getElementsByTagName("iframe").item(1))
    return !1;
  if (i.hasAttribute("srcdoc")) return !0;
  const r = i.ownerDocument.location?.origin;
  return !!r && r !== "null" && (i.getAttribute("src") ?? "").startsWith("blob:" + r + "/");
}
const bs = "input,textarea,select,button,video,audio,img,details,canvas,svg,[contenteditable],a,object,embed,[tabindex]:not(.code-copy),[role=button]:not(.code-copy)";
function ws(i, e, s = !0) {
  const t = i.ownerDocument.getSelection();
  return (!t || t.isCollapsed) && !i.contains(i.ownerDocument.activeElement) && Ct(i.parentElement, e) && i.childElementCount === 1 && i.firstElementChild?.tagName === "CODE" && !i.closest('[contenteditable="true"],[data-st-lightboat-card],.TH-render') && (!s || !i.querySelector(bs)) && i.getBoundingClientRect().height > 260;
}
function Ti(i, e, s, t, r, n) {
  const a = new WeakRef(n), o = new WeakRef(s), c = new WeakRef(t);
  return () => {
    const d = o.deref(), u = c.deref(), f = a.deref();
    return !f || f !== i.context().chat?.[r] || !d || !u || !d.isConnected || d.closest(".mes") !== u || u.parentElement !== ue(i.doc) || u.getAttribute("mesid") !== String(r) ? !1 : e === "coverCards" ? ms(d, u) : !u.querySelector("iframe,.TH-render,.edit_textarea,.reasoning_edit_textarea") && ws(d, u);
  };
}
function Zt(i, e) {
  return i?.contains(e) === !0;
}
function* Ii(i, e, s) {
  let t = !1, r = 0, n = 0, a = 0;
  const o = /* @__PURE__ */ new Set(), c = {}, d = i.context().chat, u = (h, p, _, m) => {
    if (c[h] || typeof WeakRef != "function") return;
    const x = d?.[m];
    !x || typeof x != "object" || (c[h] = Ti(i, h, p, _, m, x));
  };
  let f = 1e5;
  for (let h = e.firstElementChild; h; h = h.nextElementSibling) {
    if (--f < 0) {
      t = !0;
      break;
    }
    if (yield, !h.classList.contains("mes") || h.matches("template,.template_element,#bg_tabs")) continue;
    if (!h.isConnected || h.parentElement !== e) {
      t = !0;
      break;
    }
    const p = h.getAttribute("mesid"), _ = Number(p);
    if (!Number.isSafeInteger(_) || _ < 0 || _ >= s || String(_) !== p || o.has(_) || !d?.[_]) {
      t = !0;
      continue;
    }
    o.add(_);
    let m = 0, x = null, y = null, T = !1, R = null, A = 0;
    for (let w = h.firstElementChild; w; ) {
      if (--f < 0) {
        t = !0;
        break;
      }
      const te = w.tagName === "TEMPLATE" || w.id === "bg_tabs" || w.classList.contains("mes") || w.classList.contains("template_element");
      if (te && Zt(R, w) && (x = null, R = null), te && Zt(y, w) && (y = null), te || (R && !R.contains(w) && (R = null), !x && w.classList.contains("TH-render") && Ct(w.parentElement, h) && (R = w, A = 0), w.tagName === "IFRAME" && (m++, R && (A++, A === 1 && ms(w, h, !1) ? x = w : A > 1 && (x = null))), y && y.contains(w) && w.matches(bs) && (y = null), !y && w.tagName === "PRE" && ws(w, h, !1) && (y = w), !T && (w.classList.contains("TH-render") || w.classList.contains("edit_textarea") || w.classList.contains("reasoning_edit_textarea")) && (T = !0)), !te && w.firstElementChild) w = w.firstElementChild;
      else {
        for (; w && w !== h && !w.nextElementSibling; )
          w = w.parentElement, w && w !== h && (yield);
        if (w && !h.contains(w)) {
          t = !0;
          break;
        }
        w = w === h ? null : w?.nextElementSibling ?? null;
      }
      yield;
    }
    if (h.parentElement !== e || h.getAttribute("mesid") !== p) {
      t = !0;
      break;
    }
    m && r++, x && (n++, u("coverCards", x, h, _)), y && !T && !m && (a++, u("foldCode", y, h, _));
  }
  return { mounted: o.size, partial: t, iframeRows: r, thRows: n, longCodeRows: a, witnesses: c };
}
function* Oi(i, e) {
  const s = pe(pe(i, "SCRIPT_TYPES"), e.toUpperCase()), t = pe(i, "getScriptsByType");
  if (typeof t != "function" || s !== { global: 0, scoped: 1, preset: 2 }[e]) return null;
  const r = t(s, { allowedOnly: !1 });
  yield;
  const n = t(s, { allowedOnly: !0 });
  if (!Array.isArray(r) || !Array.isArray(n) || n.length > r.length || n.length > 1e4)
    return null;
  let a = 0, o = 0, c = 0, d = 8 * 1024 * 1024;
  for (let u = 0; u < n.length; u++) {
    yield;
    const f = Object.getOwnPropertyDescriptor(n, String(u))?.value;
    if (!xe(f)) return null;
    const h = pe(f, "disabled");
    if (h === !0) continue;
    if (h !== !1 && Object.hasOwn(f, "disabled")) return null;
    a++;
    const p = pe(f, "markdownOnly");
    if (typeof p != "boolean" && Object.hasOwn(f, "markdownOnly")) return null;
    p === !0 && o++;
    const _ = pe(f, "replaceString");
    if (typeof _ != "string") {
      if (Object.hasOwn(f, "replaceString")) return null;
      continue;
    }
    if (d -= _.length, d < 0 || _.length > 1024 * 1024) return null;
    for (let m = 0; m < _.length; m += 4096) {
      const x = _.slice(m, m + 4098);
      if (x.includes("```") || x.includes("~~~")) {
        c++;
        break;
      }
      yield;
    }
  }
  return { configured: r.length, enabled: a, markdownOnly: o, fenced: c };
}
function* Ri(i) {
  const e = new TextEncoder();
  let s = 0;
  for (let t = 0; t < i.length; ) {
    let r = Math.min(t + 1024, i.length);
    const n = i.charCodeAt(r - 1);
    r < i.length && n >= 55296 && n <= 56319 && r--, s += e.encode(i.slice(t, r)).byteLength, t = r, yield;
  }
  return s;
}
function* qi(i) {
  const e = i.doc, s = ue(e), t = i.context(), r = pe(t.powerUserSettings, "custom_css"), n = Array.isArray(t.chat) ? t.chat.length : null, a = s?.childElementCount;
  yield;
  const o = s && n !== null ? yield* Ii(i, s, n) : null, c = { global: null, scoped: null, preset: null };
  yield;
  const d = i.overviewRegex();
  for (const _ of ["global", "scoped", "preset"]) {
    yield;
    try {
      c[_] = yield* Oi(d, _);
    } catch {
      c[_] = null;
    }
  }
  yield;
  const u = typeof r == "string" && r.length <= 16 * 1024 * 1024 ? yield* Ri(r) : null;
  yield;
  const f = z(() => {
    const _ = Me(e, "customCSS");
    return _?.tagName !== "TEXTAREA" || typeof r != "string" || Object.hasOwn(_, "value") ? null : _.value !== r;
  }, null);
  yield;
  const h = z(() => Pi(e.location?.hostname ?? ""), "other_or_unknown"), p = i.context();
  return s !== ue(e) || a !== s?.childElementCount || t.chat !== p.chat || n !== (p.chat?.length ?? null) || pe(p.powerUserSettings, "custom_css") !== r ? null : { rows: o, dataCount: n, domains: c, bytes: u, editing: f, category: h };
}
function Li(i, e) {
  const s = ue(i.doc);
  if (!s) return null;
  let t = null, r = 0;
  const n = (o) => {
    !o.isTrusted || o.defaultPrevented || o.ctrlKey || o.metaKey || Math.abs(o.deltaX) >= Math.abs(o.deltaY) || o.target instanceof Element && o.target.closest("input,textarea,select,[contenteditable],.TH-render") || (t = o.deltaY < 0 ? s.scrollTop : null, r = performance.now() + 300);
  }, a = (o) => {
    if (!o.isTrusted || t === null || s.scrollTop >= t || performance.now() > r) return;
    t = null;
    const c = i.processor;
    !s.isConnected || pe(c, "isStopped") !== !1 || pe(c, "isFinished") !== !1 || e();
  };
  return s.addEventListener("wheel", n, { passive: !0 }), s.addEventListener("scroll", a, { passive: !0 }), () => {
    s.removeEventListener("wheel", n), s.removeEventListener("scroll", a);
  };
}
const st = (i) => {
  if (typeof requestAnimationFrame == "function") {
    const s = requestAnimationFrame(i);
    return () => cancelAnimationFrame(s);
  }
  const e = setTimeout(i, 16);
  return () => clearTimeout(e);
};
function es(i) {
  const e = [];
  for (const s of i)
    try {
      s.valid() && e.push({ valid: s.valid, run: s.run() });
    } catch {
    }
  return e;
}
class zi {
  constructor(e = st) {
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
    const { module: a, phase: o, resource: c } = typeof e == "string" ? { module: "v1", phase: "frame", resource: e } : e, d = JSON.stringify([a, o, c, s, this.versions[s]]);
    this.jobs.set(d, {
      valid: this.current(s),
      read: () => {
        const u = t();
        return () => {
          const f = r(u);
          return () => {
            n(f);
          };
        };
      }
    }), this.cancel ??= this.request(() => {
      this.cancel = void 0;
      const u = Array.from(this.jobs.values(), ({ valid: f, read: h }) => ({ valid: f, run: h }));
      this.jobs.clear();
      for (const f of es(es(u)))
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
function Q(i, e, s = null, t = s === null ? "not_sampled" : null, r = Date.now()) {
  return { status: s === null ? "unknown" : t === "previous_scan" ? "stale" : t ? "partial" : "measured", value: s, source: i, unit: e, reason: t, measuredAtMs: s === null ? null : r };
}
const bt = (i = "missing_event") => ({
  ...Q("lore_candidates", "entries", null, i),
  activated: Q("lore_activated", "entries", null, i)
});
function Ge() {
  return Ee({
    status: "idle",
    health: "insufficient_data",
    mountedRows: { ...Q("mounted", "rows"), dataCount: null, longCodeRows: null },
    cards: { ...Q("frames", "rows"), iframeRows: null, thRows: null },
    regex: {
      ...Q("regex", "rules"),
      domains: { global: null, scoped: null, preset: null },
      markdownOnly: null,
      fenced: null
    },
    worldInfo: bt(),
    css: { ...Q("custom_css", "bytes"), editing: null },
    storage: { ...Q("last_scan", "bytes"), siteUsageBytes: null, siteQuotaBytes: null },
    connection: { ...Q("address", "category"), category: "other_or_unknown", compression: "unknown" },
    plugins: { ...Q("coexistence", "plugins"), enabled: null, yielded: null },
    recommendations: [],
    prescriptions: []
  });
}
function ts(i, e) {
  const s = e ? "lore_activated" : "lore_candidates", t = (d, u) => xe(d) ? Object.getOwnPropertyDescriptor(d, u)?.value : void 0, r = e ? [i] : ["globalLore", "characterLore", "chatLore", "personaLore"].map((d) => t(i, d)), n = /* @__PURE__ */ new Set();
  let a = !1;
  const o = performance.now() + 1;
  let c = 4096;
  e: for (const d of r) {
    if (!Array.isArray(d)) {
      a = !0;
      continue;
    }
    for (let u = 0; u < d.length; u++) {
      if (--c < 0 || performance.now() >= o) {
        a = !0;
        break e;
      }
      const f = Object.getOwnPropertyDescriptor(d, String(u))?.value, h = t(f, "world"), p = t(f, "uid");
      if (typeof h != "string" || !h || h.length > 256 || !(typeof p == "number" || typeof p == "string" && /^\d{1,16}$/.test(p)) || !Number.isSafeInteger(Number(p)) || Number(p) < 0) {
        a = !0;
        continue;
      }
      n.add(h + "\0" + Number(p));
    }
  }
  return !n.size && (e || a) ? Q(s, "entries", null, "ambiguous") : Q(s, "entries", n.size, a ? "partial_evidence" : null);
}
function Ni(i) {
  const e = Object.values(i).filter((r) => r !== null), s = (r) => e.length ? e.reduce((n, a) => n + a[r], 0) : null, t = e.length === 3 ? null : e.length ? "partial_evidence" : "unavailable";
  return {
    ...Q("regex", "rules", s("enabled"), t),
    domains: i,
    markdownOnly: s("markdownOnly"),
    fenced: s("fenced")
  };
}
function vs(i, e) {
  const { scannedAtMs: s, localStorageMetric: t, siteEstimateMetric: r } = i;
  return i.scanStatus !== "ready" || t.status !== "ready" || s === null ? e.value !== null && s === e.measuredAtMs ? { ...e, status: "stale", reason: "previous_scan" } : {
    ...Q("last_scan", "bytes", null, i.scanStatus === "error" ? "unavailable" : "not_sampled"),
    siteUsageBytes: null,
    siteQuotaBytes: null
  } : {
    ...Q("last_scan", "bytes", t.approxTextBytes, null, s),
    siteUsageBytes: r.status === "ready" ? r.usageBytes : null,
    siteQuotaBytes: r.status === "ready" ? r.quotaBytes : null
  };
}
function Bi(i) {
  return !i || ![i.detected, i.enabled, i.yielded].every((e) => Number.isSafeInteger(e) && e >= 0) || i.detected > 6 || i.enabled > i.detected ? { ...Q("coexistence", "plugins", null, "unavailable"), enabled: null, yielded: null } : {
    ...Q("coexistence", "plugins", i.detected, i.detected < 6 ? "partial_evidence" : null),
    enabled: i.enabled,
    yielded: i.yielded
  };
}
function Fi(i, e, s, t, r) {
  const { dataCount: n, rows: a, domains: o, bytes: c, editing: d, category: u } = i, f = a ? a.partial ? "ambiguous" : null : "unavailable", h = [];
  a && !a.partial && (a.witnesses.coverCards && h.push("coverCards"), a.witnesses.foldCode && h.push("foldCode"), e && h.push("streamGuard"));
  const p = h.map((_) => ({
    page: "fluidity",
    target: _,
    action: "trial",
    reason: _ === "streamGuard" ? "observed_reading" : _ === "coverCards" ? "verified_card" : "long_code"
  }));
  return p.push(
    { page: "cleaner", target: "scan", action: "navigate", reason: "check_storage" },
    { page: "overview", target: "requestCompression", action: "details", reason: "guidance_only" }
  ), r?.yielded ? p.unshift({
    page: "overview",
    target: "coexistence",
    action: "details",
    reason: "inspect_conflict"
  }) : p.push({
    page: "overview",
    target: "coexistence",
    action: "details",
    reason: "guidance_only"
  }), Ee({
    status: "ready",
    health: "insufficient_data",
    mountedRows: {
      ...Q("mounted", "rows", a?.mounted ?? null, f),
      dataCount: n,
      longCodeRows: a?.longCodeRows ?? null
    },
    cards: {
      ...Q("frames", "rows", a?.iframeRows ?? null, f),
      iframeRows: a?.iframeRows ?? null,
      thRows: a?.thRows ?? null
    },
    regex: Ni(o),
    worldInfo: s.worldInfo,
    css: {
      ...Q("custom_css", "bytes", c, c === null ? "unavailable" : d ? "editing" : null),
      editing: d
    },
    storage: vs(t, s.storage),
    // 连接只提供类别。宿主没有公开当前 requestCompression，未读到不等于关闭。
    connection: {
      ...Q("address", "category", null, "guidance_only"),
      category: u,
      compression: "unknown",
      measuredAtMs: Date.now(),
      status: u === "other_or_unknown" ? "unknown" : "partial"
    },
    plugins: Bi(r),
    recommendations: h,
    prescriptions: p
  });
}
class Di {
  constructor(e, s, t, r, n = st) {
    this.host = e, this.cleaner = s, this.coexistence = t, this.publish = r, this.request = n, this.dispose = e.observeOverview((a, o) => {
      if (!this.dead) {
        if (a === "GENERATION_STARTED") {
          const c = this.round !== "idle";
          this.stopRound(), c ? this.round = "blocked" : o[2] !== !1 ? this.round = "dry" : this.host.context().chatId && ne(e.account()) && (this.round = "real", this.validRound = Xt(e), this.unwatch = Li(e, () => {
            this.validRound?.() && (this.reading = !0);
          })), (this.snapshot.worldInfo.value !== null || this.snapshot.worldInfo.activated.value !== null) && this.world(bt("scope_changed"));
          return;
        }
        if (a === "GENERATION_STOPPED" || a === "GENERATION_ENDED") {
          this.stopRound();
          return;
        }
        if (this.round === "dry" && a === "WORLDINFO_ENTRIES_LOADED") {
          this.stopRound();
          return;
        }
        this.round !== "real" || !this.validRound?.() || (a === "WORLDINFO_ENTRIES_LOADED" ? this.world({ ...ts(o[0], !1), activated: bt().activated }) : a === "WORLD_INFO_ACTIVATED" && this.world({ ...this.snapshot.worldInfo, activated: ts(o[0], !0) }));
      }
    });
  }
  snapshot = Ge();
  running = null;
  dead = !1;
  dispose;
  unwatch = null;
  round = "idle";
  reading = !1;
  validRound = null;
  validSample = null;
  witnesses = {};
  get state() {
    if (!this.dead) {
      const e = this.cleaner(), s = this.snapshot.storage;
      e.scannedAtMs !== null && (e.scannedAtMs !== s.measuredAtMs || e.scanStatus === "ready" && s.status !== "measured" || e.scanStatus !== "ready" && s.status === "measured") && (this.snapshot = Ee({ ...this.snapshot, storage: vs(e, s) }));
    }
    return this.snapshot;
  }
  world(e) {
    this.snapshot = Ee({ ...this.snapshot, worldInfo: e }), this.publish();
  }
  stopRound() {
    this.unwatch?.(), this.unwatch = null, this.round = "idle", this.validRound = null;
  }
  eligible(e) {
    return this.dead || this.snapshot.status !== "ready" || !this.host.loaded() || !this.validSample?.() || !ne(this.host.account()) || e !== "coverCards" && e !== "foldCode" && e !== "streamGuard" || !this.snapshot.recommendations.includes(e) ? !1 : e === "streamGuard" ? this.reading : z(() => this.witnesses[e]?.() === !0, !1);
  }
  refresh() {
    if (this.dead) return Promise.resolve(b("runtime", "stale_expired"));
    if (this.running) return this.running.promise;
    let e;
    const s = new Promise((c) => {
      e = c;
    }), t = { promise: s, finish: e };
    this.running = t;
    const r = Xt(this.host);
    this.snapshot = Ee({
      ...this.snapshot,
      status: "scanning",
      recommendations: [],
      prescriptions: []
    });
    const n = qi(this.host), a = () => {
      this.running === t && (this.running = null, this.snapshot = Ee({ ...Ge(), status: "error" }), e(b("runtime", "unknown_error")), this.publish());
    }, o = () => {
      if (this.running === t)
        try {
          const c = performance.now() + 0.9;
          if (!r()) {
            this.session();
            return;
          }
          let d = 384;
          do {
            const u = n.next();
            if (u.done) {
              if (this.running !== t) return;
              if (!u.value || !r()) {
                this.session();
                return;
              }
              const f = Fi(
                u.value,
                this.reading,
                this.snapshot,
                this.cleaner(),
                z(this.coexistence, null)
              );
              if (this.running !== t) return;
              if (!r()) {
                this.session();
                return;
              }
              this.witnesses = u.value.rows?.witnesses ?? {}, this.validSample = r, this.snapshot = f, this.running = null, e(N), this.publish();
              return;
            }
          } while (this.running === t && --d > 0 && performance.now() < c);
          this.running === t && (t.unschedule = this.request(o));
        } catch {
          a();
        }
    };
    if (this.publish(), this.running === t)
      try {
        t.unschedule = this.request(o);
      } catch {
        a();
      }
    return s;
  }
  abort() {
    const e = this.running;
    this.running = null, this.witnesses = {}, this.validSample = null, e && (e.unschedule && z(e.unschedule, void 0), e.finish(b("runtime", "stale_expired")));
  }
  cancel() {
    this.dead || !this.running || (this.abort(), this.snapshot = Ee({
      ...this.snapshot,
      status: "stale",
      recommendations: [],
      prescriptions: []
    }), this.publish());
  }
  session() {
    this.dead || (this.abort(), this.stopRound(), this.reading = !1, this.snapshot = Ge(), this.publish());
  }
  destroy() {
    this.dead = !0, this.abort(), this.stopRound(), this.dispose?.(), this.dispose = null, this.snapshot = Ge();
  }
}
const ss = () => {
};
function ji(i, e) {
  if (i.type === "attributes") {
    const s = i.target;
    return (i.attributeName === "is_system" || i.attributeName === "mesid") && s instanceof Element && s.parentNode === e && s.matches(".mes") && i.oldValue !== s.getAttribute(i.attributeName);
  }
  return i.target === e && ([...i.removedNodes].some((s) => s instanceof Element) || [...i.addedNodes].some((s) => s instanceof Element && s.matches(".mes")));
}
class _s {
  groups = /* @__PURE__ */ new Map();
  sizes = /* @__PURE__ */ new Map();
  ro;
  dead = !1;
  watch(e, s, t) {
    if (this.dead || e.id !== "chat" || !e.isConnected || e.closest("#bg_tabs,template") || e === e.ownerDocument.body || e === e.ownerDocument.documentElement || typeof MutationObserver > "u")
      return ss;
    const r = this.groups.get(e) ?? /* @__PURE__ */ new Map();
    let n = r.get(s);
    if (!n) {
      const o = /* @__PURE__ */ new Set(), c = new MutationObserver((u) => {
        if (this.dead) return;
        const f = s === "classification" ? u.filter((h) => ji(h, e)) : u;
        if (f.length)
          for (const h of [...o]) o.has(h) && z(() => h(f), void 0);
      }), d = s === "classification" ? {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeOldValue: !0,
        attributeFilter: ["is_system", "mesid"]
      } : s === "peerClass" ? {
        subtree: !0,
        attributes: !0,
        attributeOldValue: !0,
        attributeFilter: ["class"]
      } : {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeOldValue: !0,
        characterData: !0
      };
      c.observe(e, d), n = { observer: c, listeners: o }, r.set(s, n), this.groups.set(e, r);
    }
    const a = (o) => t(o);
    return n.listeners.add(a), () => {
      !n.listeners.delete(a) || n.listeners.size || (n.observer.disconnect(), r.delete(s), r.size || this.groups.delete(e));
    };
  }
  measure(e, s) {
    if (this.dead || typeof ResizeObserver > "u" || !e.isConnected || e.closest("#bg_tabs,template") || !e.closest("#chat"))
      return ss;
    if (!this.ro) {
      const n = new ResizeObserver((a) => {
        if (!(this.dead || this.ro !== n))
          for (const o of a) {
            const c = this.sizes.get(o.target);
            if (c)
              for (const d of [...c]) c.has(d) && z(() => d(o), void 0);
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
class ks {
  constructor(e = st) {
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
function is(i) {
  const e = xe(i.extra) ? i.extra.display_text : void 0;
  return typeof e == "string" ? e : void 0;
}
function Hi(i, e) {
  return i?.render === e?.render && i?.theme === e?.theme && i?.fonts === e?.fonts && i?.layout === e?.layout;
}
class Vi {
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
    const d = this.nodes.get(n) ?? ++this.serial;
    this.nodes.set(n, d);
    const f = this.valid(e, n, s.typographyVersion, a)?.samples.filter((h) => h.width !== o).slice(-1) ?? [];
    f.push({ width: o, height: c }), this.cache.set(e, {
      nodeToken: d,
      swipe: t,
      content: r,
      display: is(e),
      typography: s.typographyVersion,
      revision: a && { ...a },
      samples: f
    });
  }
  valid(e, s, t, r) {
    const n = this.cache.get(e);
    return n && n.nodeToken === this.nodes.get(s) && n.swipe === e.swipe_id && n.content === e.mes && n.display === is(e) && n.typography === t && Hi(n.revision, r) ? n : void 0;
  }
  lookup(e, s, t, r, n) {
    return this.valid(e, s, r, n)?.samples.find((a) => a.width === t)?.height ?? null;
  }
  reset() {
    this.cache = /* @__PURE__ */ new WeakMap(), this.nodes = /* @__PURE__ */ new WeakMap();
  }
}
const Wi = ".mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container", Gi = "iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])", lt = "button,details,summary,a,[tabindex],[role],img,picture,pre,code";
function Ui(i, e, s, t, r, n) {
  const a = { reason: "unsupportedOrUnknown" }, o = { reason: "interactiveOrMedia" };
  if (e || i.matches(".editing, .mes_editing") || i.querySelector(".edit_textarea, [contenteditable=true]"))
    return { reason: "editingOrFocusedOrSelected" };
  const c = '[class*="th-render" i],[data-th-render],[data-helper],[data-widget],[data-mvu],[data-tavern-helper]';
  if (i.matches(c) || i.querySelector(c)) return o;
  if (s) return { reason: "foreignContainment" };
  const d = i.querySelectorAll(".mes_text"), u = d[0];
  if (!i.matches(".mes") || d.length !== 1 || !u || !u.textContent?.trim() || Array.from(u.attributes).some(
    (y) => y.name !== "class" && y.name !== "style" && !(y.name === "data-lb-height-src" && n?.(u))
  ) || Array.from(u.classList).some((y) => y !== "mes_text" && y !== "st-lightboat-cv-skip"))
    return a;
  if (u.parentElement?.parentElement !== i || !u.parentElement.matches("div.mes_block") || !u.matches("div.mes_text") || u.matches(lt) || i.querySelector(Gi) || u.querySelector(lt) || u.querySelector("input"))
    return o;
  const f = u.parentElement, h = (y) => !y.childElementCount && !y.textContent?.trim(), p = i.querySelectorAll("input"), _ = i.querySelectorAll(".for_checkbox");
  if (p.length || _.length) {
    const y = p[0], T = _[0];
    if (p.length !== 1 || _.length !== 1 || !T || !y || T.parentElement !== i || !T.matches("div.for_checkbox") || !h(T) || T.nextElementSibling !== y || y.parentElement !== i || !y.matches('input.del_checkbox[type="checkbox"]') || y.checked || !r?.(y))
      return o;
  }
  for (const y of i.querySelectorAll("*")) {
    if (y.localName.includes("-") || y.shadowRoot || y.matches("[data-helper],[data-widget]"))
      return a;
    if (u.contains(y)) {
      if (y.matches("p > span[data-lb-typo-layer]") && t?.(y)) continue;
      if (y !== u && (!y.matches("p,br,em,strong,b,i,s,del") || y.attributes.length > 0 && !t?.(y)))
        return o;
      continue;
    }
    if (!y.matches("input,.for_checkbox")) {
      if (y.matches(".mes_file_wrapper")) {
        if (!y.matches("div") || y.parentElement !== f || !h(y) || y.matches(lt))
          return o;
        continue;
      }
      if (y.matches(".swipe_left,.swipe_right")) {
        const T = y.parentElement;
        if (!y.matches("div") || !h(y) || y.hasAttribute("role") && y.getAttribute("role") !== "button" || (y.matches(".swipe_left") ? T !== i : !T?.matches("div.swipeRightBlock") || T.parentElement !== i))
          return o;
        continue;
      }
      if (y.matches("img") && !y.closest(".avatar,.mesAvatarWrapper") || y.matches("details") && !y.matches(".mes_reasoning_details") || y.matches(".mes_reasoning_details") && (y.hasAttribute("open") || y.querySelector(".mes_reasoning")?.textContent?.trim()) || y.matches(".mes_media_wrapper,.mes_img_container,.mes_reasoning") && (y.childElementCount || y.textContent?.trim()) || y.matches("button,a,[role=button]") && !y.closest(".mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock"))
        return o;
      if (!y.matches(Wi) && !y.closest(
        ".mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right"
      ))
        return a;
    }
  }
  const m = Array.from(u.children), x = m.length > 0 && m.every(
    (y) => y.matches("p") && Array.from(y.children).every((T) => T.matches("span[data-lb-typo-layer]") && t?.(T))
  ) && !Array.from(u.childNodes).some((y) => y.nodeType === 3 && y.textContent?.trim());
  return { body: u, paragraphs: x ? Array.from(u.querySelectorAll(":scope > p")) : [] };
}
const ut = "st-lightboat-cv-skip", rs = "st-lightboat-body-font";
class ns {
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
function ke(i, e) {
  const s = i.getSelection();
  if (!s || s.isCollapsed) return !1;
  if (!e) return !0;
  for (let t = 0; t < s.rangeCount; t++) if (s.getRangeAt(t).intersectsNode(e)) return !0;
  return !1;
}
const as = 48, Se = "data-lb-height-src";
function $i(i, e, s) {
  const t = e?.height?.endsWith("px") ? Number.parseFloat(e.height) : null;
  if (t !== null && e?.boxSizing !== "border-box") return t;
  const r = (a) => a ? Number.parseFloat(a) : 0;
  return (t ?? (i.offsetHeight || s.height)) - r(e?.paddingTop) - r(e?.paddingBottom) - r(e?.borderTopWidth) - r(e?.borderBottomWidth);
}
class Ji {
  constructor(e, s, t, r, n, a = new ks(), o = new _s()) {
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
  ownedCv = new ns(ut);
  layers = new Ts();
  ownedFont = new ns(rs);
  heights = new Vi();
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
      hostTruncationGuide: je.hostTruncationGuidePath,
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
    for (; s && e.size < J.tailProtectedMountedCount; )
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
          if (ke(e))
            for (const a of this.bindings.keys()) ke(e, a) && this.withdraw(a);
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
      if (t.attributeName === Se || t.attributeName === "style" && (this.ownedFont.ours(r) || this.ownedCv.ours(r) || !r.matches(".mes,.mes_text,.del_checkbox,.for_checkbox,p") || r instanceof HTMLElement && this.ownedCv.has(r) && r.style.contentVisibility === "auto" && !r.style.contain))
        continue;
      if (t.attributeName === "class") {
        const a = (o) => o.split(/\s+/).filter((c) => c && c !== ut && c !== rs).join(" ");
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
    const e = ue(this.host.doc), { prefs: s } = this.layout(), t = s.typographyEnabled || s.fluidityEnabled;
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
              const d = o.closest(".mes");
              !d || this.bindings.get(d)?.sample.body !== o || (this.near.set(o, c), this.dirty.add(d));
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
    t && (this.proximity?.unobserve(t), this.near.delete(t), this.resized.delete(t), this.ownedCv.release(t), n && t.getAttribute(Se) === n && t.removeAttribute(Se));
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
    ].join("\0"), t = Me(e, "custom-style")?.textContent ?? "";
    (this.themeStamp !== s || this.customCss !== t) && (this.themeStamp && this.arbiter.layout(), this.customCss = t, this.themeStamp = s, this.theme++), this.enqueue();
  }
  enqueue() {
    this.dead || this.disabled || this.scheduler.schedule(
      { module: "chatDom", phase: "layout", resource: "chat" },
      "node",
      () => z(() => this.read(), null),
      (e) => e,
      (e) => {
        e && z(() => (e(), !0), !1) || (this.disabled = !0, this.reset(), this.onStats({
          fluid: { ...this.initial(), disabledReason: re("fluidity", "unsupported") },
          paragraphs: 0,
          skipped: 0
        }));
      }
    );
  }
  candidates() {
    const e = /* @__PURE__ */ new Set();
    for (const s of this.dirty)
      if (this.dirty.delete(s), e.add(s), e.size === as) break;
    for (; this.sweep && e.size < as; ) {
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
    if (!s || !pt(s).ordinary || this.node(o) !== e)
      return { reason: "unsupportedOrUnknown" };
    const c = e.querySelector(".mes_text"), d = this.host.doc;
    let u;
    const f = [e, c].some((U) => {
      if (!U) return !1;
      const F = d.defaultView?.getComputedStyle(U);
      return U === c && (u = F), !!(F?.contain && F.contain !== "none") || !!(F?.contentVisibility && F.contentVisibility !== "visible" && !this.ownedCv.has(U)) || U.classList.contains(ut) && !this.ownedCv.has(U);
    }), h = this.bindings.get(e)?.sample, p = Ui(
      e,
      e.contains(d.activeElement) || ke(d, e),
      f,
      (U) => this.ownedFont.ownsOnly(U) || this.layers.owns(U),
      (U) => d.defaultView?.getComputedStyle(U).display === "none",
      (U) => U === h?.body && U.getAttribute(Se) === h.heightSource
    );
    if ("reason" in p) return p;
    const _ = {
      body: p.body,
      paragraphs: p.paragraphs,
      ...r.typographyEnabled && Object.keys(n).length && p.paragraphs.length ? { font: n } : {}
    };
    if (this.tail.has(e)) return { ..._, reason: "tailProtected" };
    if (!r.fluidityEnabled || !a) return _;
    const m = p.body, x = m.getBoundingClientRect(), y = Math.max(250, t.height), T = t.height > 0 && this.near.get(m) !== !0 && (x.bottom < t.top - y || x.top > t.bottom + y), R = {
      render: this.render.get(e) ?? 0,
      fonts: this.fonts,
      theme: this.theme,
      layout: this.layoutEpoch
    }, A = this.resized.delete(m);
    let w = this.heights.lookup(s, m, x.width, this.version, R);
    const te = Number.isFinite(x.height) && x.height > 0 && Number.isFinite(x.width) && x.width > 0, ae = A && !T && !this.ownedCv.has(m), H = te ? ae || w === null ? $i(m, u, x) : w : 0, le = Number.isFinite(H) && H > 0;
    ae && le && (w = H, this.heights.put(s, {
      node: m,
      swipeKey: s.swipe_id,
      contentVersion: s.mes,
      heightPx: w,
      containerWidthPx: x.width,
      typographyVersion: this.version,
      revision: R
    }));
    const E = w !== null ? "measured" : "estimated", D = T && le;
    return {
      ..._,
      heightSource: E,
      observe: !w && (!T || !this.proximity),
      ...D ? { target: { "content-visibility": "auto", "contain-intrinsic-height": "auto " + H + "px" } } : {}
    };
  }
  apply(e, s) {
    const { body: t, paragraphs: r = [], heightSource: n } = s;
    let a = this.bindings.get(e);
    if (a && a.sample.body !== t && (this.withdraw(e), a = void 0), a) {
      this.count(a.sample, -1);
      for (const o of a.sample.paragraphs ?? []) r.includes(o) || this.ownedFont.release(o);
      t && !n && a.sample.heightSource === t.getAttribute(Se) && t.removeAttribute(Se), a.sample = s;
    } else
      a = { sample: s, stop: void 0 }, this.bindings.set(e, a), t && this.proximity?.observe(t);
    if (this.count(s, 1), !!t) {
      for (const o of r) this.ownedFont.update(o, s.font);
      this.layers.apply(e, r), this.ownedCv.update(t, s.target), n && t.getAttribute(Se) !== n && t.setAttribute(Se, n), s.observe && !a.stop ? a.stop = this.hub.measure(t, () => {
        this.dead || this.suspended || this.bindings.get(e) !== a || (this.resized.add(t), this.dirty.add(e), this.enqueue());
      }) : !s.observe && a.stop && (a.stop(), a.stop = void 0);
    }
  }
  read() {
    const e = this.host.view(), s = this.initial(), { prefs: t, typography: r } = this.layout(), n = this.version, a = this.root?.getBoundingClientRect(), o = !e.streaming && this.observingLayout && !!a && !Is(this.host.doc), c = {}, d = Os(r);
    d && (c["font-family"] = d), r.layers.body.enabled && (t.fontSizePx !== null && (c["font-size"] = t.fontSizePx + "px"), t.lineHeight !== null && (c["line-height"] = String(t.lineHeight)));
    const u = /* @__PURE__ */ new Map();
    if (o)
      for (const f of this.candidates()) {
        if (f.parentElement !== this.root) continue;
        const h = Number(f.getAttribute("mesid"));
        u.set(f, this.sample(f, e.messages[h], a, t, c, s.browserSupported));
      }
    return () => {
      if (this.suspended = e.streaming, n === this.version) {
        if (!o) this.reset();
        else {
          const f = r.userEnabled && (r.layers.dialogue.enabled || r.layers.custom.enabled) && this.host.canSplitText();
          this.layers.prepare(r, this.host.doc, f);
          for (const [h, p] of u)
            h.parentElement !== this.root || !h.isConnected || (ke(this.host.doc, h) || h.contains(this.host.doc.activeElement) ? this.withdraw(h) : this.apply(h, p));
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
    return !o || a.session.kind === "none" || e.chatLoadEpoch !== a.session.loadEpoch ? { ok: !0, data: { located: !1, reason: "stale" } } : n ? ke(t) ? { ok: !0, data: { located: !1, reason: "cancelled_by_user" } } : new Promise((c) => {
      const d = this.arbiter.claim("locate");
      if (!d) return c({ ok: !0, data: { located: !1, reason: "stale" } });
      const u = [d.release], f = (p, _ = "stale") => {
        ft(u), this.cancelJump = void 0, c({ ok: !0, data: p ? { located: p } : { located: p, reason: _ } });
      }, h = () => f(!1);
      this.cancelJump = h;
      for (const p of ["wheel", "touchstart", "pointerdown", "keydown", "selectionchange"]) {
        const _ = () => {
          (p !== "selectionchange" || ke(t)) && f(!1, "cancelled_by_user");
        };
        t.addEventListener(p, _, !0), u.push(() => t.removeEventListener(p, _, !0));
      }
      u.push(
        st(() => {
          if (ke(t)) return f(!1, "cancelled_by_user");
          const p = this.host.view();
          if (!s() || !d.current() || p.session.kind === "none" || p.session.loadEpoch !== e.chatLoadEpoch || p.messages[r] !== o || !n.isConnected || this.node(r) !== n || ke(t))
            return h();
          f(
            z(() => this.arbiter.write(() => n.scrollIntoView({ block: "center", behavior: "instant" })), !1)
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
    this.dead || (this.dead = !0, this.offClassification?.(), this.disconnectLayout(), ft(this.cleanup), this.reset(), this.rows.clear(), this.byId.clear(), this.tail.clear(), this.root = null);
  }
}
let Ki = 0;
class Qi {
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
    pageSize: J.navigatorPageSize,
    totalMatched: 0,
    truncated: !1,
    busy: !1,
    items: [],
    error: null
  };
  resolve(e, s, t) {
    const r = this.rows.get(e), n = t.messages[s];
    return !!r && r.id === s && !!n && Lt(r.view, t) && Rs(r.data, nt(n));
  }
  clear() {
    this.serial = ++Ki, this.ids = [], this.rows.clear(), this.state = {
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
    for (let d = n.messages.length - 1, u = 0; d >= 0; d--, u++) {
      if (u && u % J.searchChunkSize === 0 && await new Promise((_) => setTimeout(_, 0)), !this.active || r !== this.serial) return;
      const f = n.messages[d];
      if (!f) continue;
      const { ordinary: h, hidden: p } = pt(f);
      if (!(s === "hidden_or_system" && !p) && !(a && (o ? d !== Number(a) : !h || !String(f.mes).toLowerCase().includes(a))) && (c.push(d), c.length > J.searchMaxResults))
        break;
    }
    if (!(!this.active || r !== this.serial)) {
      if (!Lt(n, this.view())) {
        this.clear(), this.notify();
        return;
      }
      this.ids = c.slice(0, J.searchMaxResults), this.state = {
        ...this.state,
        busy: !1,
        totalMatched: this.ids.length,
        truncated: c.length > this.ids.length
      }, this.page(Math.min(t, Math.max(1, Math.ceil(this.ids.length / J.navigatorPageSize))));
    }
  }
  page(e) {
    if (!this.active || !Number.isSafeInteger(e) || e < 1 || e > Math.max(1, Math.ceil(this.ids.length / J.navigatorPageSize)))
      return;
    this.rows.clear();
    const s = this.view(), t = [];
    for (const r of this.ids.slice((e - 1) * J.navigatorPageSize, e * J.navigatorPageSize)) {
      const n = s.messages[r];
      if (!n) continue;
      const { ordinary: a, hidden: o } = pt(n), c = this.mounted(r);
      if (a) {
        const d = Symbol();
        this.rows.set(d, { id: r, data: nt(n), view: s }), t.push({
          kind: "eligible_visible",
          originalIndex: r,
          rowToken: d,
          isMounted: c,
          authorName: typeof n.name == "string" ? zt(n.name) : "",
          snippet: zt(String(n.mes)),
          ...this.permission(r, s)
        });
      } else if (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) {
        const d = s.session.kind === "single" && qs(s.messages, r) ? Symbol() : null;
        d && this.rows.set(d, { id: r, data: nt(n), view: s }), t.push({
          ...d ? { restoreRowToken: d } : {},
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
function Qe(i) {
  return {
    id: i.id,
    displayName: i.displayName,
    format: i.format,
    sizeBytes: i.sizeBytes,
    createdAtMs: i.createdAtMs,
    internalFamily: "st-lightboat-font-" + i.id
  };
}
const Oe = "fonts";
function Yi(i) {
  function e(s, t) {
    return new Promise((r, n) => {
      const a = i.transaction(Oe, s);
      a.onabort = () => n(a.error ?? new Error("tx_aborted"));
      const o = t(a.objectStore(Oe));
      a.oncomplete = () => r(o.result);
    });
  }
  return {
    close: () => i.close(),
    async list(s) {
      return new Promise((t, r) => {
        const n = [], a = i.transaction(Oe, "readonly"), o = a.objectStore(Oe).index("account").openCursor(s);
        o.onsuccess = () => {
          const c = o.result;
          if (!c) return;
          const d = c.value;
          d.account === s && Ke(d.id) && typeof d.displayName == "string" && n.push(Qe(d)), c.continue();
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
function Xi(i = indexedDB) {
  return new Promise((e, s) => {
    const t = i.open(je.fontDbName, je.fontDbVersion);
    let r = !1;
    t.onupgradeneeded = () => {
      if (r) {
        t.transaction?.abort();
        return;
      }
      t.result.createObjectStore(Oe, { keyPath: ["account", "id"] }).createIndex("account", "account");
    }, t.onblocked = () => {
      r = !0, s(new Error("blocked"));
    }, t.onerror = () => s(t.error), t.onsuccess = () => {
      const n = t.result;
      if (r || !n.objectStoreNames.contains(Oe)) {
        n.close(), s(new Error("ownership_conflict"));
        return;
      }
      n.onversionchange = () => n.close(), e(Yi(n));
    };
  });
}
class Zi {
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
function er(i) {
  const e = i.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  return !e || !J.fontAllowedExtensions.some((s) => s === "." + e) || !Number.isSafeInteger(i.size) || i.size < 4 || i.size > J.fontFileMaxBytes ? null : e;
}
function Ue(i) {
  return xe(i) && i.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
function tr(i) {
  return async (e, s, t) => {
    const r = typeof s.arrayBuffer == "function" ? await s.arrayBuffer() : await new Response(s).arrayBuffer(), n = await new FontFace(e, r, t ? { unicodeRange: t } : {}).load();
    return { add: () => i.fonts.add(n), remove: () => i.fonts.delete(n) };
  };
}
class sr {
  constructor(e, s, t, r, n, a) {
    this.account = e, this.decode = s, this.update = n, this.doc = a;
    const o = e();
    this.store = new Zi(t, () => ne(e())), this.state = {
      account: o,
      layers: We(),
      reading: Ze("default"),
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
      previewText: J.defaultPreviewText.slice(0, J.previewTextMaxChars),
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
    const e = ne(this.state.account);
    return !this.dead && e && e === ne(this.account()) ? e : null;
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
            (a) => Ke(a.id) && typeof a.displayName == "string" && J.fontAllowedExtensions.some((o) => o === "." + a.format) && Number.isSafeInteger(a.sizeBytes) && a.sizeBytes > 0 && a.sizeBytes <= J.fontFileMaxBytes && Number.isFinite(a.createdAtMs)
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
        this.key() && s === this.listing && this.patch({ registrationError: re("typography", Ue(t)) });
      }
  }
  layerSeq = 0;
  editSeq = 0;
  restoringList = null;
  async restore(e, s, t, r) {
    const n = this.layerSeq, a = () => !this.dead && this.state.userEnabled && t();
    if (a() && (this.restoringList = s, this.patch({ reading: e.options }, !0), await s, this.restoringList === s && (this.restoringList = null), !!a() && n === this.layerSeq)) {
      const { layers: o, missing: c } = Nt(e.layers, new Set(this.state.fonts.map((u) => u.id)));
      let d = await this.configure(o);
      a() && this.layerSeq === n + 1 && (d.ok ? r(c) : d.error.code !== "stale_expired" && (d = await this.configure(Nt(e.layers, /* @__PURE__ */ new Set()).layers), a() && d.ok && this.layerSeq === n + 2 && r(!0)));
    }
  }
  extras = /* @__PURE__ */ new Map();
  retire(e = /* @__PURE__ */ new Set()) {
    for (const [s, { face: t }] of this.extras)
      e.has(s) || (this.extras.delete(s), z(() => t.remove(), void 0));
  }
  async configure(e, s) {
    if (!this.state.userEnabled) return b("typography", "access_denied");
    const t = Ls(e);
    if (!t) return b("typography", "invalid_input");
    if (s) {
      const r = ++this.editSeq;
      if (this.restoringList && Be(t, !0).length) {
        const n = this.key();
        if (await this.restoringList, !n || n !== this.key() || r !== this.editSeq || !this.state.userEnabled)
          return b("typography", "stale_expired");
      }
    }
    return this.project(t, new Set(this.state.fonts.map((r) => r.id)), s);
  }
  async project(e, s, t) {
    const r = Bt(e, t?.previous ?? We(), s);
    if (!r || Be(e, !0).some(({ id: y }) => this.removing === y))
      return b("typography", "file_missing");
    const { layers: n, missing: a } = r, o = Be(n), c = this.key();
    if (o.length && !c) return b("typography", "access_denied");
    const d = ++this.layerSeq, u = () => !this.dead && this.state.userEnabled && d === this.layerSeq && (!o.length || this.key() === c), f = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), p = [], _ = {};
    let m = "file_missing", x = null;
    try {
      for (const y of o) {
        if (!c) throw Error();
        const T = this.extras.get(y.family);
        if (T) {
          h.set(y.family, T);
          continue;
        }
        if (f.has(y.family)) continue;
        m = "file_missing";
        const R = await this.store.connection(c);
        if (!u()) throw Error();
        x = y.id;
        const A = await R.get(c, y.id);
        if (!u() || !A || A.account !== c || A.id !== y.id || !A.blob.size || A.blob.size > J.fontFileMaxBytes)
          throw Error();
        m = "decode_failed";
        const w = await this.decode(y.family, A.blob, y.range);
        if (!u()) throw Error();
        f.set(y.family, w), x = null;
      }
      for (const [y, T] of f) {
        if (p.push(T), T.add(), !u()) throw Error();
        h.set(y, { face: T, evidence: Ft(this.doc, y) });
      }
      if (!u()) throw Error();
    } catch {
      for (const y of p) z(() => y.remove(), void 0);
      return u() && t && x && s.delete(x) && Bt(e, t.previous, s) ? this.project(e, s, t) : b("typography", u() ? m : "stale_expired");
    }
    if (t) {
      const y = t.commit(e, a);
      if (!y.ok) {
        for (const T of p) z(() => T.remove(), void 0);
        return y;
      }
    }
    this.retire(new Set(h.keys())), this.extras = h;
    for (const y of o) _[y.slot] = h.get(y.family).evidence;
    return this.patch({ layers: n, layerEvidence: _ }, !0), N;
  }
  applyReading(e) {
    this.patch({ reading: e }, !0);
  }
  drop() {
    this.face && z(() => this.face?.remove(), void 0), this.face = null;
  }
  apply(e) {
    e.typographyEnabled || (this.editSeq++, this.layerSeq++, this.retire(), this.seq++, this.drop()), this.patch(
      {
        userEnabled: e.typographyEnabled,
        fontSizePx: e.fontSizePx,
        lineHeight: e.lineHeight,
        ...e.typographyEnabled ? {} : {
          appliedFontId: null,
          layers: We(),
          reading: Ze("default"),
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
    if (!this.state.userEnabled) return b("typography", "access_denied");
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
      ), N;
    const s = this.key();
    if (!s || !Ke(e) || this.removing === e) return b("typography", "access_denied");
    const t = ++this.seq, r = () => t === this.seq && !!this.key();
    this.patch({ requestedFontId: e, registrationStatus: "loading", registrationError: null });
    let n = "file_missing";
    try {
      const a = await this.store.connection(s);
      if (!r()) return b("typography", "stale_expired");
      const o = await a.get(s, e);
      if (!r()) return b("typography", "stale_expired");
      if (!o || o.account !== s || o.id !== e || o.blob.size > J.fontFileMaxBytes) throw Error();
      n = "decode_failed";
      const c = await this.decode(Qe(o).internalFamily, o.blob);
      if (!r()) return b("typography", "stale_expired");
      c.add();
      const d = Ft(this.doc, Qe(o).internalFamily);
      return r() ? (this.drop(), this.face = c, this.patch(
        {
          appliedFontId: e,
          glyphEvidence: d,
          registrationStatus: "registered",
          registrationError: null
        },
        !0
      ), N) : (c.remove(), b("typography", "stale_expired"));
    } catch {
      return r() ? (this.patch({
        registrationStatus: n === "file_missing" ? "file_missing" : "load_failed",
        registrationError: re("typography", n)
      }), b("typography", n)) : b("typography", "stale_expired");
    }
  }
  busy() {
    return ["uploading", "deleting"].includes(this.state.txStatus.status);
  }
  async upload(e) {
    const s = this.key();
    if (!s) return b("typography", "access_denied");
    if (this.busy()) return b("typography", "busy");
    const t = e instanceof Blob && typeof e.name == "string" ? er(e) : null;
    if (!t) {
      const o = re("typography", "invalid_input");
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
      if (!this.key()) return b("typography", "stale_expired");
      if (await o.add(n), !this.key()) return b("typography", "stale_expired");
      this.listing++;
      const c = Qe(n);
      return this.patch({
        fonts: [...this.state.fonts, c],
        txStatus: { status: "succeeded", action: "upload", fontId: r }
      }), { ok: !0, data: c };
    } catch (o) {
      const c = a ? "decode_failed" : Ue(o);
      return this.key() && this.patch({ txStatus: { status: "failed", action: "upload", error: re("typography", c) } }), b("typography", c);
    }
  }
  async remove(e) {
    const s = this.key();
    if (!s) return b("typography", "access_denied");
    if (this.busy()) return b("typography", "busy");
    if (!Ke(e) || !this.state.fonts.some((t) => t.id === e)) {
      const t = re("typography", "file_missing");
      return this.patch({ txStatus: { status: "failed", action: "delete", error: t } }), { ok: !1, error: t };
    }
    this.removing = e, this.editSeq++, this.layerSeq++, this.state.requestedFontId === e && this.seq++, this.patch({ txStatus: { status: "deleting", fontId: e } });
    try {
      const t = await this.store.connection(s);
      if (!this.key()) return b("typography", "stale_expired");
      if (await t.remove(s, e), !this.key()) return b("typography", "stale_expired");
      this.listing++;
      const r = Be(this.state.layers, !0).some((o) => o.id === e);
      r && this.retire();
      const n = this.state.appliedFontId === e;
      n && (this.seq++, this.drop());
      const a = n ? null : this.state.appliedFontId;
      return this.patch(
        {
          ...r ? { layers: We(), layerEvidence: {} } : {},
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
      ), N;
    } catch (t) {
      return this.key() && this.patch({
        txStatus: { status: "failed", action: "delete", error: re("typography", Ue(t)) },
        ...this.state.requestedFontId === e ? {
          requestedFontId: this.state.appliedFontId,
          registrationStatus: this.face ? "registered" : "unselected"
        } : {}
      }), b("typography", Ue(t));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = !0, this.editSeq++, this.layerSeq++, this.retire(), this.seq++, this.drop(), this.store.destroy();
  }
}
function ir() {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate()
  };
}
function qe(i) {
  return !i.trim() || i.length > 2048 || /[\u0000-\u001f\u007f]/.test(i) || /^(?:silly[_-]?tavern|st(?:$|[.:_-])|lightboat|__|alertregex_|alertwi_|assets_skipconfirm_|databank_sort|extensions?_sort|extension_update_nag|mediawarningshown:|personas_gridview|proxy_skipconfirm_|qr--|winavopened|world_info_sort_order)/i.test(
    i
  ) || /(?:_userInput|_perPage)$/i.test(i) || /^(?:language|eventTracing|trackDynamicTranslate|mancer_server|[l]?nav(?:lockon|opened)|regeneratewithctrlenter|selectednavtab|sendasnamelesswarningshown|storystringvalidationcache|settings|power_user|extension_settings|userInput|accountStorage|constructor|prototype)$/i.test(
    i
  ) || /(?:api[_-]?key|password|token|credential|secret|auth(?:orization)?[_.:-])/i.test(i);
}
function At(i) {
  return /backup|snapshot/i.test(i) ? "suspected_snapshot_or_backup" : /draft|temp/i.test(i) ? "suspected_draft_or_temp" : /theme|css/i.test(i) ? "suspected_theme_or_style" : /debug|log/i.test(i) ? "suspected_log_or_debug" : /extension|plugin/i.test(i) ? "suspected_extension_data" : /^sillytavern/i.test(i) ? "suspected_native_core" : "suspected_unknown";
}
class rr {
  constructor(e, s) {
    this.access = e, this.publish = s;
  }
  serial = 0;
  signatures = /* @__PURE__ */ new Map();
  items = [];
  state = {
    origin: null,
    scopeKnown: !1,
    scopeNote: je.storageScopeNote,
    searchQuery: "",
    scanStatus: "idle",
    scanGeneration: 0,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: "unavailable", error: re("cleaner", "unsupported") },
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
    }, this.publish(), e !== this.serial) return b("cleaner", "stale_expired");
    const s = [];
    let t = null, r, n = { status: "unavailable" };
    try {
      t = this.access.origin();
      const a = this.access.storage(), o = a.length;
      let c = 0;
      for (let d = 0; d < o; d++) {
        if (d > 0 && d % 100 === 0 && await new Promise((p) => setTimeout(p, 0)), e !== this.serial) return b("cleaner", "stale_expired");
        const u = a.key(d);
        if (u === null) throw Error();
        const f = a.getItem(u);
        if (f === null) throw Error();
        const h = 2 * (u.length + f.length);
        if (c += h, e !== this.serial) return b("cleaner", "stale_expired");
        this.signatures.set(u, this.signature(f)), s.push({
          key: u,
          protected: qe(u),
          approxTextBytes: h,
          suspectedCategory: At(u)
        });
      }
      r = { status: "ready", keyCount: o, approxTextBytes: c };
    } catch {
      r = { status: "error", error: re("cleaner", "access_denied") };
    }
    try {
      const a = await this.access.estimate?.();
      a && typeof a.usage == "number" && Number.isFinite(a.usage) && a.usage >= 0 && (n = {
        status: "ready",
        usageBytes: a.usage,
        quotaBytes: typeof a.quota == "number" ? a.quota : null
      }), this.access.origin() !== t && (r = { status: "error", error: re("cleaner", "stale_expired") }, n = { status: "unavailable" }, t = null);
    } catch {
      n = { status: "unavailable" };
    }
    return this.serial !== e ? b("cleaner", "stale_expired") : (r.status === "ready" && (this.items = s), this.state = {
      ...this.state,
      origin: t,
      scopeKnown: !!t && t !== "null",
      scanStatus: r.status === "ready" ? "ready" : "error",
      scannedAtMs: r.status === "ready" ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: r,
      siteEstimateMetric: n,
      lastError: r.status === "ready" ? null : r.error,
      totalItemsCount: r.status === "ready" ? s.length : null
    }, this.search(this.state.searchQuery), r.status === "ready" ? N : b("cleaner", "access_denied"));
  }
  destroy() {
    this.serial++, this.signatures.clear(), this.items = [];
  }
}
const nr = "st_lightboat_safevault", dt = "entries", wt = 16 * 1024 * 1024;
function ar(i) {
  const { id: e, key: s, category: t, origin: r, deletedAtMs: n, approxTextBytes: a, source: o } = i;
  return { id: e, key: s, category: t, origin: r, deletedAtMs: n, approxTextBytes: a, source: o };
}
function tt(i) {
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
function Re(i) {
  return vt(new TextEncoder().encode(i));
}
async function vt(i) {
  const e = await crypto.subtle.digest("SHA-256", i);
  return Array.from(new Uint8Array(e), (s) => s.toString(16).padStart(2, "0")).join("");
}
async function _t(i, e, s, t, r = Date.now()) {
  if (qe(e) || typeof s != "string") throw Error();
  const n = {
    account: i.account,
    origin: i.origin,
    id: crypto.randomUUID(),
    key: e,
    rawValue: s,
    category: At(e),
    source: t,
    deletedAtMs: r,
    approxTextBytes: (e.length + s.length) * 2
  };
  return { ...n, digest: await Re(tt(n)) };
}
function Mt(i, e) {
  return i.digest === e.digest && tt(i) === tt(e);
}
function Ye(i, e) {
  if (!xe(i) || Object.keys(i).length !== 10) return !1;
  const { account: s, origin: t, id: r, key: n, rawValue: a, source: o, deletedAtMs: c, approxTextBytes: d, digest: u } = i;
  return s === e.account && t === e.origin && typeof r == "string" && /^[0-9a-f-]{36}$/i.test(r) && typeof n == "string" && !qe(n) && typeof a == "string" && i.category === At(n) && typeof c == "number" && Number.isSafeInteger(c) && c > 0 && d === (n.length + a.length) * 2 && typeof u == "string" && /^[a-f0-9]{64}$/.test(u) && (o === "cleanup" || o === "overwrite" || o === "import");
}
async function He(i, e) {
  if (!Ye(i, e) || i.digest !== await Re(tt(i))) throw Error();
  return i;
}
async function or(i, e) {
  if (!i.length || i.length > 1e3) throw Error();
  const s = {
    format: "st-lightboat-safevault",
    version: 1,
    origin: e.origin,
    account: e.account,
    entries: i
  }, t = JSON.stringify(s);
  if (t.length > wt) throw Error();
  const r = JSON.stringify({ ...s, checksum: await Re(t) });
  if (r.length > wt) throw Error();
  return {
    json: r,
    fileName: "lightboat-vault-" + Date.now() + ".json",
    mime: "application/octet-stream"
  };
}
async function cr(i, e) {
  if (typeof i != "string" || i.length > wt) throw Error();
  const s = JSON.parse(i);
  if (!xe(s) || Object.keys(s).length !== 6) throw Error();
  const { format: t, version: r, origin: n, account: a, entries: o, checksum: c } = s;
  if (t !== "st-lightboat-safevault" || r !== 1 || n !== e.origin || a !== e.account || !Array.isArray(o) || !o.length || o.length > 1e3 || await Re(JSON.stringify({ format: t, version: r, origin: n, account: a, entries: o })) !== c)
    throw Error();
  const d = /* @__PURE__ */ new Set(), u = [];
  for (const f of o) {
    const h = await He(f, e);
    if (d.has(h.id)) throw Error();
    d.add(h.id), u.push(await _t(e, h.key, h.rawValue, "import", h.deletedAtMs));
  }
  return u;
}
function $e(i, e) {
  return new Promise((s, t) => {
    const r = indexedDB.open("st_lightboat_safevault", 1);
    let n, a, o = !1, c;
    const d = setTimeout(() => u(!1), 3e3);
    function u(f, h) {
      if (!o) {
        if (o = !0, clearTimeout(d), !f)
          try {
            n?.abort();
          } catch {
          }
        a?.close(), f ? s(c) : t(h ?? Error());
      }
    }
    r.onblocked = () => u(!1), r.onerror = () => u(!1, r.error), r.onupgradeneeded = (f) => {
      if (o || f.oldVersion !== 0) {
        r.transaction?.abort();
        return;
      }
      r.result.createObjectStore(dt, { keyPath: "id" });
    }, r.onsuccess = () => {
      if (a = r.result, o) {
        a.close();
        return;
      }
      a.onversionchange = () => {
        a?.close(), u(!1);
      };
      try {
        n = a.transaction(dt, i), n.onabort = () => u(!1, n?.error), n.onerror = (h) => u(!1, h.target?.error), n.oncomplete = () => u(!0);
        const f = n.objectStore(dt);
        if (f.keyPath !== "id" || f.autoIncrement) throw Error();
        e(f, (h) => {
          c = h;
        });
      } catch {
        u(!1);
      }
    };
  });
}
function lr(i) {
  return {
    list() {
      return $e("readonly", (e, s) => {
        const t = [], r = e.openCursor();
        r.onsuccess = () => {
          const n = r.result;
          if (!n) {
            s(t.sort((a, o) => o.deletedAtMs - a.deletedAtMs));
            return;
          }
          Ye(n.value, i) && t.push(ar(n.value)), n.continue();
        };
      });
    },
    async read(e) {
      const s = await $e("readonly", (r, n) => {
        const a = r.get(e);
        a.onsuccess = () => n(a.result);
      }), t = await He(s, i);
      if (t.id !== e) throw Error();
      return t;
    },
    append(e, s) {
      return $e("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          if (!Ye(r, i)) throw Error();
          t.add(r);
        }
      });
    },
    purge(e, s) {
      return $e("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          const n = t.get(r.id);
          n.onsuccess = () => {
            !s() || !Ye(n.result, i) || !Mt(r, n.result) ? t.transaction.abort() : t.delete(r.id);
          };
        }
      });
    }
  };
}
const ur = (i) => i === nr || i === je.fontDbName, be = Symbol(), G = Symbol(), Xe = Symbol(), Ss = Symbol(), os = 1e3, Ne = /* @__PURE__ */ new WeakSet(), Es = /* @__PURE__ */ new WeakSet(), xs = /* @__PURE__ */ new WeakSet();
function me(i) {
  if (!i()) throw G;
}
function Fe(i, e) {
  const s = new AbortController();
  return new Promise((t, r) => {
    const n = setTimeout(() => {
      r(be), s.abort();
    }, i);
    e(s.signal).then(t, r).finally(() => clearTimeout(n));
  });
}
function kt(i, e = /* @__PURE__ */ new WeakSet(), s = 0) {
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
    t += kt(n, e, s + 1);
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
async function dr(i, e) {
  const s = {
    name: i,
    protected: !1,
    method: "unavailable",
    sampleCount: 0,
    approximateBytes: null
  };
  if (ur(i)) return { ...s, protected: !0, method: "protected" };
  if (e.aborted) throw be;
  return new Promise((t) => {
    const r = indexedDB.open(i);
    let n, a, o = !1;
    function c(u = s) {
      o || (o = !0, e.removeEventListener("abort", d), n?.close(), t(u));
    }
    function d() {
      try {
        a?.abort();
      } catch {
      }
      c();
    }
    e.addEventListener("abort", d, { once: !0 }), r.onblocked = r.onerror = d, r.onupgradeneeded = () => r.transaction?.abort(), r.onsuccess = () => {
      if (n = r.result, o) {
        n.close();
        return;
      }
      n.onversionchange = d;
      try {
        const u = Array.from(n.objectStoreNames);
        if (!u.length || u.length > 64) return c();
        a = n.transaction(u, "readonly");
        const f = u.map(() => ({ n: 0, size: 0, total: 0 }));
        a.onabort = a.onerror = () => c(), a.oncomplete = () => c({
          name: i,
          protected: !1,
          method: "sample",
          sampleCount: f.reduce((h, p) => h + p.n, 0),
          approximateBytes: f.reduce((h, p) => h + Math.round(p.size * p.total / Math.max(p.n, 1)), 0)
        });
        for (const [h, p] of u.entries()) {
          const _ = a.objectStore(p), m = f[h], x = _.count(), y = _.openCursor();
          x.onsuccess = () => {
            m.total = x.result;
          }, y.onsuccess = () => {
            const T = y.result;
            if (!(!T || o))
              try {
                m.size += kt(T.key) + kt(T.value), ++m.n < 8 && T.continue();
              } catch {
                d();
              }
          };
        }
      } catch {
        d();
      }
    };
  });
}
async function hr(i) {
  const e = [];
  for (const { name: s } of await indexedDB.databases()) {
    if (i.aborted) throw be;
    s !== void 0 && e.push(await dr(s, i));
  }
  return e;
}
function ht(i) {
  return { name: i, phase: "idle", entries: null, knownBytes: null, unknownCount: 0 };
}
async function St(i, e) {
  if (e.aborted || !await caches.has(i) || e.aborted) throw G;
  const s = await caches.open(i), t = await s.keys(), r = new Uint8Array(256 * 1024), n = [];
  let a = 0, o = 0;
  for (const c of t) {
    if (e.aborted) throw be;
    const d = await s.match(c);
    if (!d || d.type === "opaque" || d.type === "opaqueredirect") {
      o++;
      continue;
    }
    let u = 0, f = 0;
    const h = [], p = d.body?.getReader();
    if (p) {
      const _ = () => {
        p.cancel().catch(() => {
        });
      };
      e.addEventListener("abort", _, { once: !0 });
      try {
        for (; ; ) {
          const m = await p.read();
          if (m.done) break;
          if (u += m.value.length, e.aborted || u > 64 * 1024 * 1024)
            throw _(), Error();
          for (let x = 0; x < m.value.length; ) {
            const y = Math.min(m.value.length - x, r.length - f);
            if (r.set(m.value.subarray(x, x + y), f), x += y, f += y, f === r.length && (h.push(await vt(r)), f = 0, e.aborted))
              throw be;
          }
        }
      } catch {
        o++;
        continue;
      } finally {
        e.removeEventListener("abort", _), p.releaseLock();
      }
    }
    f && h.push(await vt(r.subarray(0, f))), a += u, n.push(
      await Re(
        JSON.stringify([
          c.url,
          c.method,
          [...c.headers],
          d.status,
          [...d.headers],
          u,
          h
        ])
      )
    );
  }
  if (e.aborted || !await caches.has(i)) throw G;
  return {
    summary: { name: i, phase: "ready", entries: t.length, knownBytes: a, unknownCount: o },
    mark: await Re(JSON.stringify(n))
  };
}
function Je(i) {
  return i === G ? "stale_expired" : i === Xe ? "unsupported" : i === Ss || i === be ? "busy" : xe(i) && i.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
const cs = (i) => ({ ok: !0, data: i });
class fr {
  constructor(e, s, t, r, n, a = lr) {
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
    if (!this.active || !e || !s || s === "null" || s !== location.origin) throw G;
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
      return b("cleaner", "invalid_input");
    if (this.working || this.measuring || Ne.has(this.doc)) return b("cleaner", "busy");
    const s = ++this.scans[e], t = () => this.active && this.scans[e] === s;
    this.patch({ phases: { ...this.state.phases, [e]: "scanning" } });
    try {
      let r;
      if (e === "dom") {
        const n = ue(this.doc);
        r = {
          dom: {
            chatRows: n?.querySelectorAll(":scope > .mes").length ?? null,
            images: this.doc.images.length,
            frames: this.doc.querySelectorAll("iframe").length,
            covered: n?.querySelectorAll("[data-st-lightboat-cover]").length ?? null
          }
        };
      } else if (e === "databases")
        r = { databases: await Fe(3e3, hr) };
      else if (e === "buckets")
        r = { buckets: (await Fe(3e3, () => caches.keys())).map(ht) };
      else {
        const n = this.scope();
        if (r = { vault: await this.vault(n).list() }, !this.matches(n)) throw G;
      }
      return me(t), this.patch({ ...r, phases: { ...this.state.phases, [e]: "ready" } }), N;
    } catch (r) {
      return t() && this.patch({ phases: { ...this.state.phases, [e]: r === be ? "timeout" : "error" } }), b("cleaner", Je(r));
    }
  }
  async measureBucket(e) {
    if (!this.active || this.state.phases.buckets !== "ready" || !this.state.buckets.some((t) => t.name === e))
      return b("cleaner", "invalid_input");
    if (this.working || this.measuring) return b("cleaner", "busy");
    this.measuring = !0;
    const s = (t) => this.patch({ buckets: this.state.buckets.map((r) => r.name === e ? t : r) });
    s({ ...ht(e), phase: "scanning" });
    try {
      if (!globalThis.crypto?.subtle) throw Xe;
      const { summary: t } = await Fe(15e3, (r) => St(e, r));
      if (!this.active) throw G;
      return s(t), N;
    } catch (t) {
      return s({ ...ht(e), phase: t === be ? "timeout" : "error" }), b("cleaner", Je(t));
    } finally {
      this.measuring = !1;
    }
  }
  async load(e, s, t) {
    const r = [];
    if (!t.length || t.length > os || new Set(t).size !== t.length) throw Error();
    let n = 0;
    for (const a of t) {
      if (typeof a != "string" || !this.state.vault.some((c) => c.id === a)) throw G;
      const o = await He(await e.read(a), s);
      if (o.id !== a) throw G;
      if (n += o.approxTextBytes, n > 32 * 1024 * 1024) throw Error();
      r.push(o);
    }
    return r;
  }
  async previewCleanup(e) {
    if (!this.active) return b("cleaner", "stale_expired");
    if (this.working || this.measuring || Ne.has(this.doc)) return b("cleaner", "busy");
    this.forget();
    const s = ++this.ticket;
    this.working = !0, this.patch({ busy: !0, preview: null, lastReceipt: null });
    try {
      const t = this.scope();
      e = { ...e };
      const r = e.kind;
      if (!globalThis.crypto?.subtle || !crypto.randomUUID) throw Xe;
      const n = this.vault(t);
      let a = null, o = "", c = [], d = [], u = 0;
      const f = this.inspector.state.scanGeneration;
      if (e.kind === "recycle") {
        const p = [...e.keys];
        if (!Array.isArray(e.keys) || !p.length || p.length > os || new Set(p).size !== p.length || f !== e.scanGeneration || this.inspector.state.origin !== t.origin || this.access.storage() !== localStorage)
          throw G;
        for (const _ of p) {
          if (typeof _ != "string" || qe(_)) throw Error();
          const m = localStorage.getItem(_);
          if (m === null || !this.inspector.scanned(_, m, f)) throw G;
          d.push(await _t(t, _, m, "cleanup"));
        }
      } else if (e.kind === "clear_bucket") {
        const p = e.name;
        if (this.state.phases.buckets !== "ready" || !this.state.buckets.some((m) => m.name === p) || !p || /lightboat|sillytavern/i.test(p))
          throw Error();
        const _ = await Fe(15e3, (m) => St(p, m));
        if (_.summary.unknownCount) throw Error();
        u = _.summary.entries, o = _.mark, c = [p];
      } else if (e.kind === "import")
        d = await cr(e.json, t);
      else if (e.kind === "export" || e.kind === "purge" || e.kind === "restore") {
        const p = e.kind === "restore" ? [e.id] : e.kind === "export" && e.ids === "all" ? this.state.vault.map((_) => _.id) : e.ids;
        if (this.state.phases.vault !== "ready" || !Array.isArray(p)) throw G;
        d = await this.load(n, t, [...p]), r === "restore" && (a = localStorage.getItem(d[0].key));
      } else throw Error();
      if (!this.matches(t) || s !== this.ticket) throw G;
      const h = Object.freeze({
        kind: r,
        token: Symbol(),
        names: Object.freeze(c.length ? c : d.map((p) => p.key)),
        origin: t.origin,
        entries: r === "clear_bucket" ? u : d.length,
        conflict: a !== null
      });
      return this.pending = { preview: h, entries: d, scope: t, mark: o, prior: a, scan: f, expires: Date.now() + 12e4 }, this.expiry = setTimeout(() => this.cancelCleanup(h.token), 12e4), this.patch({ preview: h }), cs(h);
    } catch (t) {
      return b(
        "cleaner",
        t === G || t === Xe || t === be ? Je(t) : "invalid_input"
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
    if (!t || e !== t.preview.token) return b("cleaner", "confirmation_consumed");
    if (Date.now() >= t.expires)
      return this.cancelCleanup(e), b("cleaner", "stale_expired");
    if (this.working || this.measuring || Ne.has(this.doc)) return b("cleaner", "busy");
    this.forget(), this.working = !0, Ne.add(this.doc);
    const { scope: r, entries: n, preview: a, prior: o } = t, c = a.kind, d = () => Date.now() < t.expires && this.matches(r) && (c !== "recycle" || this.inspector.state.scanGeneration === t.scan && this.inspector.state.scanStatus === "ready");
    let u = 0, f = 0, h = !1, p, _ = null;
    this.patch({ busy: !0, preview: null, lastReceipt: null });
    const m = async () => {
      me(d);
      const R = this.vault(r);
      if (a.conflict && s !== "overwrite")
        h = !0;
      else if (c === "recycle" || c === "import")
        if (await ls(R, n, r, d), f = n.length, c === "import") u = n.length;
        else {
          for (const A of n)
            if (me(d), localStorage.getItem(A.key) !== A.rawValue) throw G;
          for (const A of n)
            pr(A, d), u++;
        }
      else if (c === "restore") {
        const A = n[0];
        if (!Mt(A, await He(await R.read(A.id), r)) || (me(d), this.access.storage() !== localStorage) || localStorage.getItem(A.key) !== o) throw G;
        if (o !== null) {
          const w = await _t(r, A.key, o, "overwrite");
          me(d), await ls(R, [w], r, d), f++;
        }
        xs.add(A), gr(A, o, d), u = 1;
      } else c === "purge" ? (await R.purge(n, d), u = n.length) : c === "export" ? (p = await or(n, r), me(d), u = n.length) : c === "clear_bucket" && (await yr(a.names[0], t.mark, d), u = 1);
    };
    try {
      if (navigator.locks ? await navigator.locks.request(
        "st_lightboat_safevault:v1",
        { mode: "exclusive", ifAvailable: !0 },
        async (R) => {
          if (!R) throw Ss;
          await m();
        }
      ) : await m(), !this.matches(r)) throw G;
    } catch (R) {
      _ = Je(R);
    } finally {
      this.working = !1, Ne.delete(this.doc);
    }
    const x = {
      kind: c,
      completed: u,
      requested: c === "clear_bucket" ? 1 : n.length,
      backedUp: f,
      failed: _,
      skipped: h
    }, y = c === "clear_bucket" && !_, T = c === "purge" || c === "import" || c === "recycle" || c === "restore" && o !== null && !h;
    return y && ++this.scans.buckets, T && ++this.scans.vault, this.patch({
      lastReceipt: x,
      busy: !1,
      ...y ? { buckets: this.state.buckets.filter((R) => R.name !== a.names[0]) } : {},
      ...T ? { vault: [], phases: { ...this.state.phases, vault: "idle" } } : {}
    }), this.active ? _ ? b("cleaner", _) : cs(p ? { ...x, export: p } : x) : b("cleaner", "stale_expired");
  }
  destroy() {
    this.active = !1, this.forget(), this.ticket++;
  }
}
async function ls(i, e, s, t) {
  me(t), await i.append(e, t);
  for (const r of e) {
    me(t);
    const n = await He(await i.read(r.id), s);
    if (!Mt(n, r)) throw Error();
  }
  me(t);
  for (const r of e) Es.add(r);
}
function pr(i, e) {
  const s = i.key;
  if (!e() || !Es.delete(i) || qe(s) || localStorage.getItem(s) !== i.rawValue)
    throw G;
  if (localStorage.removeItem(s), localStorage.getItem(s) !== null) throw Error();
}
function gr(i, e, s) {
  const t = i.key;
  if (!s() || !xs.delete(i) || qe(t) || localStorage.getItem(t) !== e)
    throw G;
  if (localStorage.setItem(t, i.rawValue), localStorage.getItem(t) !== i.rawValue) throw Error();
}
async function yr(i, e, s) {
  const t = await Fe(15e3, (r) => St(i, r));
  if (!s() || t.mark !== e || t.summary.unknownCount) throw G;
  if (!await caches.delete(i)) throw Error();
}
let us = 0;
function mr(i = {}) {
  let e = ++us, s = 0, t, r = Gt, n = !1, a = !1, o = !1;
  const c = /* @__PURE__ */ new Set(), d = [];
  function u(l) {
    if (t = Ee(l), !n) {
      if (a) {
        o = !0;
        return;
      }
      a = !0;
      try {
        for (let v = 0; v < 2; v++) {
          o = !1;
          for (const O of [...c]) {
            if (n) break;
            c.has(O) && z(() => O(t), void 0);
          }
          if (!o) break;
        }
      } finally {
        a = !1;
      }
    }
  }
  const f = () => ({ revision: ++s, instanceGeneration: e });
  function h(l, v = null, O = Gt, B = "loaded_from_host") {
    e = ++us, r = O, ft(d), u(
      l === "url_forced_safe" ? { ...f(), mode: l, urlForcedSafe: !0, error: v } : l === "persisted_safe" ? { ...f(), mode: l, urlForcedSafe: !1, error: v, persistenceStatus: B } : { ...f(), mode: l, urlForcedSafe: !1, error: v }
    );
  }
  function p() {
    n || (n = !0, c.clear(), h("destroyed"));
  }
  const _ = {
    get mode() {
      return t.mode;
    },
    get actions() {
      return r;
    },
    getState: () => t,
    subscribe(l) {
      if (!n) {
        if (r.kind === "business" && !a && r.refreshContextSnapshot(), n) return () => c.delete(l);
        c.add(l), z(() => l(t), void 0);
      }
      return () => {
        c.delete(l);
      };
    },
    destroy: p
  };
  if (Wt(i.search ?? "") || Wt(globalThis.location?.search ?? ""))
    return h("url_forced_safe"), _;
  const m = new zs(i.host ?? Ns(), i.document ?? document), x = m.settings();
  if (x.status !== "known_writable")
    return h(
      "config_safe",
      x.status === "unreadable_readonly" ? x.error : re("config", "config_unknown_version")
    ), _;
  if (x.preferences.persistedSafeMode)
    return y(), _;
  function y(l = null, v = "loaded_from_host") {
    if (n) return;
    const O = Object.freeze({
      kind: "persisted_recovery",
      getRecoveryInstructions: () => "仅可退出持久直通，退出后请重载页面。",
      async exitAndReloadRequired() {
        const B = (Ve = !1) => ({
          ...Ve ? b("runtime", "stale_expired") : b("config", "access_denied"),
          persistenceStatus: "save_rejected_page_only"
        });
        if (n || O !== r) return B(!0);
        const Z = m.settings();
        if (Z.status !== "known_writable") return B();
        const Ae = await m.save({ ...Z.preferences, persistedSafeMode: !1 });
        return n || O !== r ? B(!0) : Ae ? { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" } : B();
      }
    });
    h("persisted_safe", l, O, v);
  }
  const T = m.nextSettings();
  if (!T)
    return h("config_safe", re("config", "config_unknown_version")), _;
  const R = e;
  let A = x;
  const w = () => A.preferences, te = new zi(i.requestFrame), ae = Bs(m.doc), H = () => !n && e === R, le = m.account();
  function E() {
    return H() ? ne(m.account()) !== ne(le) ? (h("config_safe", re("account", "stale_expired")), !1) : !0 : !1;
  }
  m.start();
  const D = new ks(i.requestFrame), U = new _s(), F = pi(
    m,
    R,
    T,
    U,
    D,
    E,
    W,
    K
  );
  let he = !1, de = 0, we = !1;
  const Pe = () => xi(m.doc, m.context(), m.extensions, we);
  let Y = Pe();
  const ve = new Mi(m.doc, K);
  let V = !1;
  const q = new gi(m, E, () => {
    E() && (j(), W());
  });
  function j() {
    V || ve.refresh(q.policy === "on" && q.writable, !!Y.blocked.avatar);
  }
  const ge = i.storage ?? ir(), X = new rr(ge, W), ce = new Di(
    m,
    () => X.state,
    () => ui(Y),
    W,
    i.requestFrame
  ), fe = new fr(
    m.doc,
    ge,
    X,
    () => E() ? ne(le) : null,
    W
  ), oe = new ni(m, W, E), g = new sr(
    () => m.account(),
    i.decodeFont ?? tr(m.doc),
    i.openFonts ?? Xi,
    w(),
    (l) => {
      H() && (l && S.typographyChanged(), W());
    },
    m.doc
  ), S = new Ji(
    m,
    te,
    () => hi(w(), g.state, Y.blocked),
    (l) => {
      H() && (C = l.fluid, ee = l.paragraphs, se = l.skipped, W());
    },
    (l) => ie(!1, void 0, l),
    D,
    U
  );
  let C = S.initial(), ee = 0, se = 0;
  const M = new Fs(m, ae, R, () => {
    H() && (I.state.busy ? W() : I.page(I.state.page));
  }), I = new Qi(
    () => m.view(),
    (l, v) => M.blocked(l, v),
    W,
    (l) => !!S.node(l),
    () => M.archive.writable
  );
  let L = null, ye;
  function Ce() {
    const l = Y.peers.baibai.status, v = w().fluidityEnabled && (l === "enabled" || l === "active") ? ue(m.doc) : null;
    v !== L && (ye?.(), L = v, ye = v ? U.watch(v, "peerClass", (O) => {
      v === L && Ci(v, O) && K();
    }) : void 0);
  }
  function K() {
    if (!he || !E()) return;
    const l = Y, v = ve.state, O = Y.blocked;
    if (Y = Pe(), Ce(), j(), JSON.stringify(l) === JSON.stringify(Y) && JSON.stringify(v) === JSON.stringify(ve.state))
      return;
    const B = Y.blocked;
    O.fluidity !== B.fluidity && S.fluidityChanged(), (O.typography !== B.typography || O.reading !== B.reading || O.dialogue !== B.dialogue) && S.typographyChanged(), B.traffic && oe.state.trafficEnabled && oe.traffic(!1), (O.foldCode !== B.foldCode || O.autoHistory !== B.autoHistory) && F.setBlocks(B), W();
  }
  function ie(l = !0, v, O = !1) {
    if (!he || !E()) return;
    const B = l && m.reconcileGeneration();
    B && F.refreshRendering();
    const Z = m.view();
    if (O || B || !Z.streaming && M.awaitingResume || !M.fresh(Z) || !I.fresh(Z)) {
      const Ae = v ?? I.state.page;
      M.invalidate(ae.state.status === "in_flight"), I.clear(), S.changed(), Z.streaming ? W() : I.search(I.state.query, I.state.filter, Ae);
      return;
    }
    M.downgrade(Z) || t.mode === "normal" && (t.context.commandStatus.status !== Z.command.status || t.context.unhideCommandStatus.status !== Z.unhide.status) ? I.state.busy ? W() : I.refreshPermissions(Z) : I.refreshMounted();
  }
  function W() {
    if (!he || !E()) return;
    const l = m.view();
    M.downgrade(l), u({
      ...f(),
      mode: "normal",
      urlForcedSafe: !1,
      preferences: A,
      profileStatus: {
        ...q.snapshot(g.state.fonts.length),
        avatar: V && q.policy === "on" ? { requested: !0, effective: !1, processedCount: 0, reason: "waiting" } : ve.state
      },
      overview: ce.state,
      coexistence: Y,
      trials: fi(
        F.snapshot(),
        F.trial,
        F.keeping,
        Y.blocked,
        q.writable ? ce.state.recommendations : [],
        w().fluidityEnabled,
        C.activelyManagedCount
      ),
      account: le,
      fluidity: {
        ...C,
        userEnabled: w().fluidityEnabled,
        hostTruncation: m.truncation(),
        perf: F.snapshot()
      },
      context: {
        session: l.session,
        archive: M.archive.state(l),
        unhideCommandStatus: l.unhide,
        unhidePreview: M.restore,
        keepRecentInput: M.raw,
        validKeepRecentN: M.n,
        commandStatus: l.command,
        eligibilityStats: M.stats,
        preview: M.preview,
        submission: M.submission,
        navigator: I.state
      },
      telemetry: oe.state,
      typography: { ...g.state, appliedParagraphCount: ee, skippedMessageCount: se },
      cleaner: { ...X.state, ...fe.state }
    });
  }
  const P = () => b("runtime", "stale_expired");
  let it = Promise.resolve();
  function Pt() {
    q.hasReading && g.state.userEnabled && g.restore(q.reading, it, E, (l) => q.markMissing(l));
  }
  function Tt(l) {
    if (!E()) return P();
    if (!g.state.userEnabled) return b("typography", "access_denied");
    const v = q.guardReading();
    if (!v.ok) return v;
    const O = q.reading.options, B = z(() => l(O), null);
    if (!B) return b("typography", "invalid_input");
    if (!E() || !g.state.userEnabled || q.reading.options !== O) return P();
    const Z = q.commitReading({ options: B });
    return Z.ok && g.applyReading(B), Z;
  }
  let It = 0;
  async function _e(l) {
    if (!E()) return P();
    const v = { ...w(), ...l }, O = w();
    if (!(A.status === "known_writable" && A.pageOnlyFallback) && Object.keys(l).every((Ve) => O[Ve] === v[Ve]))
      return N;
    const B = ++It;
    A = {
      status: "known_writable",
      preferences: v,
      pageOnlyFallback: !1,
      lastSaveError: null
    }, v.fluidityEnabled !== O.fluidityEnabled && (Ce(), C = { ...C, userEnabled: v.fluidityEnabled }, S.fluidityChanged());
    const Z = m.save(v);
    (v.typographyEnabled !== g.state.userEnabled || v.lineHeight !== g.state.lineHeight || v.fontSizePx !== g.state.fontSizePx) && (g.apply(v), !O.typographyEnabled && v.typographyEnabled && Pt()), W();
    const Ae = await Z;
    return !E() || B !== It ? P() : Ae ? N : (A = {
      status: "known_writable",
      preferences: v,
      pageOnlyFallback: !0,
      lastSaveError: re("config", "access_denied")
    }, W(), b("config", "access_denied"));
  }
  async function Cs(l) {
    if (!E()) return P();
    const v = ++de, O = await g.select(l);
    return !E() || v !== de ? P() : O.ok ? _e({ selectedFontId: l }) : O;
  }
  const As = {
    kind: "business",
    ...F.actions,
    retryProfileSave: () => E() ? q.retry() : Promise.resolve(P()),
    setAvatarPolicy: (l) => E() ? (K(), q.setAvatar(l)) : Promise.resolve(P()),
    disableFirstRunDefaults: () => E() ? q.disableDefaults() : Promise.resolve(P()),
    async refreshOverview() {
      return E() ? (K(), E() ? ce.refresh() : P()) : P();
    },
    cancelOverview() {
      E() && ce.cancel();
    },
    async startTrial(l) {
      return E() ? ot(l) ? q.writable ? (K(), !E() || !ce.eligible(l) ? P() : F.startTrial(l)) : b("config", "access_denied") : b("fluidity", l === "fluidity" ? "unsupported" : "invalid_input") : P();
    },
    async revertTrial(l) {
      return E() && ot(l) ? F.revertTrial(l) : P();
    },
    async keepTrial(l) {
      return !E() || !ot(l) ? P() : q.writable ? (K(), F.keepTrial(l)) : b("config", "access_denied");
    },
    setTelemetryEnabled(l) {
      return E() ? oe.enable(l) : P();
    },
    setTrafficEnabled(l) {
      if (!E()) return P();
      if (l === !1) {
        we = !1;
        const v = oe.traffic(!1);
        return K(), v;
      }
      return oe.traffic(l, (v) => (we = v, K(), !!Y.blocked.traffic));
    },
    clearTelemetry() {
      E() && oe.clear();
    },
    async setPersistedSafeMode(l) {
      if (!E()) return P();
      if (l !== !0) return b("config", "invalid_input");
      const v = m.save({ ...w(), persistedSafeMode: !0 });
      if (v === !1)
        return y(re("config", "access_denied"), "save_rejected_page_only"), b("config", "access_denied");
      y(null, "save_requested_debounced");
      const O = e, B = await v;
      return n || e !== O ? P() : B ? N : (y(re("config", "access_denied"), "save_rejected_page_only"), b("config", "access_denied"));
    },
    async resetOwnPreferences() {
      if (!E()) return P();
      de++;
      const l = await _e(Ds);
      if (!E()) return P();
      if (!l.ok && l.error.code !== "access_denied") return l;
      const v = await F.reset();
      if (!E()) return P();
      const O = await q.reset();
      return v.ok ? O.ok ? l : O : v;
    },
    setFluidityEnabled(l) {
      return K(), typeof l == "boolean" ? _e({ fluidityEnabled: l }) : Promise.resolve(b("fluidity", "invalid_input"));
    },
    refreshContextSnapshot() {
      K(), ie();
    },
    refreshHostTruncation() {
      ie(), E() && (C = { ...C, hostTruncation: m.truncation() }, W());
    },
    setKeepRecentInput(l) {
      E() && typeof l == "string" && M.input(l);
    },
    openBatchHidePreview() {
      return ie(!1), E() ? M.open() : P();
    },
    requestSingleHidePreview(l) {
      if (ie(!1), !E()) return P();
      const v = m.view();
      return !l || v.session.kind !== "single" || v.session.loadEpoch !== l.chatLoadEpoch || !I.resolve(l.rowToken, l.originalIndex, v) ? b("context", "stale_expired") : M.open(l.originalIndex);
    },
    async togglePinMessage(l) {
      if (ie(!1), !E()) return P();
      const v = m.view();
      return !l || v.session.kind !== "single" || v.session.loadEpoch !== l.chatLoadEpoch || !I.resolve(l.rowToken, l.originalIndex, v) ? P() : M.archive.pin(l.originalIndex, v);
    },
    async clearChatPins(l) {
      return E() ? M.archive.clear(l) : P();
    },
    async setArchiveDefaults(l) {
      return E() ? M.archive.defaults(l) : P();
    },
    async setChatArchive(l) {
      return E() ? M.archive.configure(l) : P();
    },
    openBatchUnhidePreview(l) {
      return ie(!1), !E() || !l || M.archive.state(m.view()).scope !== l ? P() : M.openRestore();
    },
    requestSingleUnhidePreview(l) {
      if (ie(!1), !E()) return P();
      const v = m.view();
      return !l || v.session.kind !== "single" || v.session.loadEpoch !== l.chatLoadEpoch || !I.resolve(l.rowToken, l.originalIndex, v) ? P() : M.openRestore(l.originalIndex);
    },
    cancelUnhidePreview(l) {
      E() && M.restore.status !== "idle" && M.restore.previewRevision === l && (M.invalidate(), W());
    },
    async confirmUnhide(l) {
      if (ie(!1), !E()) return P();
      const v = await M.submit(l, "unhide");
      return E() ? v : P();
    },
    toggleBatchExcludeIndex(l) {
      return ie(!1), E() ? M.exclude(l.previewRevision, l.originalIndex) : P();
    },
    cancelHidePreview(l) {
      E() && M.cancel(l);
    },
    async confirmHide(l) {
      if (ie(!1), !E()) return P();
      const v = await M.submit(l);
      return E() ? v : P();
    },
    setNavigatorQuery(l) {
      E() && typeof l == "string" && l !== I.state.query && I.search(l);
    },
    setNavigatorFilter(l) {
      E() && (l === "all" || l === "hidden_or_system") && l !== I.state.filter && I.search(I.state.query, l);
    },
    setNavigatorPage(l) {
      !E() || !Number.isSafeInteger(l) || l < 1 || (ie(!1, l), E() && !I.state.busy && l !== I.state.page && I.page(l));
    },
    async locateMountedMessage(l) {
      return !E() || l.queryGeneration !== I.state.queryGeneration || !I.state.items.some((v) => v.originalIndex === l.originalIndex) ? { ok: !0, data: { located: !1, reason: "stale" } } : S.locate(
        l,
        () => H() && l.queryGeneration === I.state.queryGeneration && I.state.items.some((v) => v.originalIndex === l.originalIndex)
      );
    },
    async setTypographyLayers(l) {
      if (K(), !E()) return P();
      const v = q.guardReading();
      if (!v.ok) return v;
      const O = q.reading.layers, B = await g.configure(l, {
        previous: O,
        commit: (Z, Ae) => E() && q.reading.layers === O ? q.commitReading({ layers: Z }, Ae) : P()
      });
      return E() ? B : P();
    },
    setReadingPreset: (l) => Tt(() => Ze(l)),
    setReadingOptions: (l) => Tt((v) => js(v, l)),
    async setTypographyEnabled(l) {
      if (K(), !E()) return P();
      if (typeof l != "boolean") return b("typography", "invalid_input");
      const v = ++de, O = await _e({ typographyEnabled: l });
      return E() && v === de && l && w().selectedFontId && await g.select(w().selectedFontId), O;
    },
    selectBodyFont: Cs,
    setFontSizePx(l) {
      return l === null || Dt(l, J.fontSizeMinPx, J.fontSizeMaxPx) ? _e({ fontSizePx: l }) : Promise.resolve(b("typography", "invalid_input"));
    },
    setLineHeight(l) {
      return l === null || Dt(l, J.lineHeightMin, J.lineHeightMax) ? _e({ lineHeight: l }) : Promise.resolve(b("typography", "invalid_input"));
    },
    resetTypographyStyle: () => _e({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(l) {
      return E() ? g.upload(l) : P();
    },
    async deleteLocalFont(l) {
      if (!E()) return P();
      const v = await g.remove(l);
      return v.ok && E() && Be(q.reading.layers, !0).some((O) => O.id === l) && q.markMissing(!0), v.ok && E() && w().selectedFontId === l ? _e({ selectedFontId: null }) : v;
    },
    async inspectDomain(l) {
      return E() ? fe.inspectDomain(l) : P();
    },
    async measureBucket(l) {
      return E() ? fe.measureBucket(l) : P();
    },
    async previewCleanup(l) {
      return E() ? fe.previewCleanup(l) : P();
    },
    async confirmCleanup(l, v) {
      return E() ? fe.confirmCleanup(l, v) : P();
    },
    cancelCleanup(l) {
      E() && fe.cancelCleanup(l);
    },
    async rescanStorageCheckup() {
      return E() ? X.scan() : P();
    },
    setStorageSearchQuery(l) {
      E() && l !== X.state.searchQuery && X.search(l);
    }
  };
  r = Object.freeze(As), d.push(
    () => ce.destroy(),
    () => ve.destroy(),
    () => q.destroy(),
    () => oe.destroy(),
    () => te.destroy(),
    () => U.destroy(),
    () => D.destroy(),
    () => M.destroy(),
    () => I.destroy(),
    () => fe.destroy(),
    () => X.destroy(),
    () => g.destroy(),
    () => S.destroy(),
    () => F.destroy(),
    ae.listen(() => {
      H() && (ae.state.status !== "idle" && M.invalidate(), I.clear(), S.changed(), m.view().streaming || I.search(), W());
    })
  ), he = !0, Ce(), j(), F.setBlocks(Y.blocked), W(), d.push(
    Ai(m.doc, K),
    () => ye?.(),
    m.observePeers(K) ?? (() => {
    }),
    m.observe((l, v, O) => {
      if (E()) {
        if ((l === "session" || l === "account") && (V = !0, ve.release(), ce.session()), l === "loaded" && (V = !1), (l === "loaded" || l === "account") && K(), (l === "session" || l === "account") && oe.session(), M.archive.event(l, v, O), l === "session" || l === "loaded" || l === "account" ? F.onSession() : l !== "layout" && F.refreshRendering(), l === "layout") {
          (v === "CHARACTER_MESSAGE_RENDERED" || ae.autoFuse) && W(), I.refreshMounted(), S.schedule();
          return;
        }
        te.invalidate("chat"), M.invalidate(), I.clear(), S.changed(), m.view().streaming || I.search(l === "session" ? "" : I.state.query), W();
      }
    })
  ), S.start();
  let Ot = ue(m.doc);
  function Rt() {
    if (!E()) return;
    rt(), rt = Ht(m.doc, Rt), K();
    const l = ue(m.doc);
    l !== Ot && (Ot = l, D.invalidate(), S.changed(), ie(!1)), F.refresh(), W();
  }
  let rt = Ht(m.doc, Rt);
  if (d.push(() => rt()), F.refresh(), m.view().streaming || I.search(), it = g.list(), Pt(), w().typographyEnabled && w().selectedFontId) {
    const l = de, v = w().selectedFontId;
    q.hasReading ? it.then(() => {
      E() && l === de && w().selectedFontId === v && g.select(v);
    }) : g.select(v);
  }
  return _;
}
const Er = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createController: mr
}, Symbol.toStringTag, { value: "Module" }));
export {
  Er as c,
  st as f
};
