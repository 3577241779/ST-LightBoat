import { c as ee, i as we, e as Ge, s as Ee, f as Ke, g as Me, h as Ce, j as me, S as Qe, d as Ue, p as Je, H as $e, k as Ie, l as Ze } from "./stHost-DW_3-IgT.js";
import { b as qe, c as ge, u as Xe, a as Ye, w as ze } from "./roots-sY3G9w5n.js";
import { d as V, a as $, f as y, r as Ve, e as O, b as _e, i as et } from "./results-Dtife7gz.js";
import { a as Fe, k as tt, f as st, b as it, t as rt } from "./nextPreferences-ukoG65SH.js";
import { L as ye, a as N } from "./contract-Chm80AUm.js";
import { f as Pe, r as Ae } from "./index-B6nIT8PK.js";
const Ne = [
  "history",
  "truncation",
  "stream",
  "cards",
  "effects"
];
function nt(a, e) {
  if (!e.account) return "unverified_account";
  if (a === "truncation") return e.controls ? null : "unsupported";
  if (!e.loaded) return "loading_chat";
  if (!e.mounted) return "ambiguous_root";
  if (a === "stream" || a === "history") {
    if (!e.unique) return "ambiguous_root";
    if (e.competing) return "owner_conflict";
    if (!e[a]) return "unsupported";
  }
  return null;
}
function at(a, e, t) {
  return {
    history: e || a.autoHistory,
    truncation: t,
    stream: a.streamGuard,
    cards: a.coverCards,
    effects: a.foldCode || a.reduceBlur || a.reduceShadows
  };
}
class xe {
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
    const t = new xe(e);
    return t.unlink = this.defer(() => t.close()), t;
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
    const t = [...this.stack].reverse();
    this.stack.clear();
    const s = t.map(async (r) => {
      try {
        return await r() !== !1;
      } catch {
        return !1;
      }
    });
    return Promise.all(s).then((r) => e(r.every(Boolean))), this.closing;
  }
}
class ot {
  constructor(e, t = () => {
  }) {
    this.notify = t;
    for (const i of e) {
      if (this.defs.has(i.id)) throw Error("duplicate module");
      this.defs.set(i.id, { ...i, dependencies: [...i.dependencies ?? []] });
    }
    const s = /* @__PURE__ */ new Set(), r = (i) => {
      if (this.order.includes(i)) return;
      if (s.has(i)) throw Error("cyclic dependency");
      const n = this.defs.get(i);
      if (!n) throw Error("missing dependency");
      s.add(i), n.dependencies?.forEach(r), s.delete(i), this.order.push(i);
    };
    this.defs.forEach((i) => r(i.id));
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
  set(e, t, s = null) {
    this.phases.set(e, t);
    try {
      this.notify(e, t, s);
    } catch {
    }
  }
  drain(e, t = !1) {
    const s = this.slots.get(e);
    if (!s) return;
    this.slots.delete(e);
    const i = s.scope.close().then((n) => {
      this.draining.delete(i), n || this.unsafe.add(e), t && this.failed.set(e, s.request), this.slots.has(e) || (!n || t ? this.set(e, "faulted", n ? "mount_failed" : "cleanup_failed") : this.set(e, "off"));
    });
    this.draining.add(i), this.set(e, "draining");
  }
  /** 同一请求复用同一不可变 stamp。替换只撤失效子图，不把主题更新变成整页重挂。 */
  reconcile(e) {
    if (this.dead) return this.chain;
    const t = new Map(e);
    for (const [i, n] of t) {
      const c = this.defs.get(i);
      if (!c) throw Error("unknown module");
      for (const u of c.dependencies ?? [])
        t.has(u) || t.set(u, this.target.get(u) ?? n);
    }
    this.target = t;
    const s = /* @__PURE__ */ new Set();
    for (const i of this.order)
      (this.slots.get(i)?.request !== t.get(i) || this.defs.get(i)?.dependencies?.some((n) => s.has(n))) && s.add(i);
    for (const i of [...this.order].reverse())
      s.has(i) && this.drain(i), t.has(i) || this.failed.delete(i), !t.has(i) && this.phase(i) === "faulted" && this.set(i, "off");
    const r = async () => {
      await Promise.all(this.draining);
      for (const i of this.order) {
        if (this.dead || t !== this.target) return;
        const n = t.get(i);
        if (!n || this.slots.has(i)) continue;
        if (this.unsafe.has(i)) {
          this.set(i, "faulted", "cleanup_failed");
          continue;
        }
        if (this.failed.get(i) === n) {
          this.set(i, "faulted", "mount_failed");
          continue;
        }
        this.failed.delete(i);
        const c = this.defs.get(i);
        if (c.dependencies?.some((b) => this.phase(b) !== "active")) {
          this.set(i, "faulted", "dependency");
          continue;
        }
        const u = new xe({ ...n, moduleEpoch: ++this.serial }), l = { scope: u, request: n };
        this.slots.set(i, l);
        const w = () => !this.dead && !u.signal.aborted && this.slots.get(i) === l && this.target.get(i) === n;
        try {
          if (this.set(i, "loading"), !w()) continue;
          const b = await c.load();
          if (!w() || (this.set(i, "mounting"), !w())) continue;
          await b(u), w() && this.set(i, "active");
        } catch {
          w() && this.drain(i, !0);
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
const ue = { requested: !1, phase: "off", reason: null }, he = {
  history: { phase: "idle", reason: null, loaded: 0, batch: 0 },
  truncation: { phase: "idle", reason: null, previous: null, applied: null, revision: 0 },
  stream: { active: !1, reading: !1, showFollow: !1, leased: !1, blockedWrites: 0, reason: null },
  cards: { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0, reason: null },
  effects: { folded: 0, blur: !1, shadows: !1, reason: null }
};
function ct(a, e, t, s, r, i, n) {
  const c = a.doc, u = ee(a.account());
  let l = t, w = 0, b = 0, _ = !1, k = !1, x = !1, m = !1, h = !1, I = "loaded_from_host", W = {
    history: ue,
    truncation: ue,
    stream: ue,
    cards: ue,
    effects: ue
  }, z = he;
  const M = {}, P = /* @__PURE__ */ new Map();
  let X = null;
  const F = () => !_ && i() && !!u && u === ee(a.account()), Z = () => ({ preferences: l, persistenceStatus: I, modules: W, ...z });
  function H(d, f) {
    const p = W[d];
    p.phase === f.phase && p.requested === f.requested && p.reason === f.reason || (W = { ...W, [d]: f });
  }
  function v(d, f, p) {
    return {
      id: d,
      load: async () => {
        const j = a.sessionGuard(), L = await f();
        return (J) => {
          const { stamp: C } = J, K = () => !J.signal.aborted && F() && (d === "truncation" || a.loadEpoch === C.loadEpoch && j());
          if (!K()) throw Error("stale");
          const Y = L(
            p({
              stamp: C,
              valid: K,
              emit: (ne) => {
                K() && (z = { ...z, [d]: { ...ne } }, n());
              }
            })
          );
          J.defer(() => (M[d] === Y && delete M[d], Y.dispose())), K() && (M[d] = Y);
        };
      }
    };
  }
  const te = () => Xe(c, a.chatElement), se = () => ge(c), D = () => a.generating(), ie = new ot(
    [
      v(
        "history",
        async () => (await import("./historyBridge-CS9KvJwh.js")).mountHistory,
        (d) => ({
          ...d,
          document: c,
          root: te,
          canLoad: () => a.canPrepend(),
          auto: l.autoHistory,
          pageSize: () => {
            const f = a.truncation();
            return f.status === "paginated" ? Math.min(f.count, 1e3) : 30;
          },
          message: (f) => a.context().chat?.[f],
          more: a.more,
          arbiter: r
        })
      ),
      v(
        "truncation",
        async () => (await import("./truncationBridge-ppLNexzv.js")).mountTruncation,
        (d) => ({
          ...d,
          document: c,
          account: u ?? "",
          read: () => a.context().powerUserSettings?.chat_truncation,
          // dispose 在 Scope 先行撤权后仍可归还同账户、同实例、归属明确的写值。
          valid: () => !!u && u === ee(a.account())
        })
      ),
      v(
        "stream",
        async () => (await import("./streamingBridge-CQHtvvUj.js")).mountStream,
        (d) => ({
          ...d,
          document: c,
          root: te,
          hub: s,
          arbiter: r,
          generating: D,
          enhanced: !0,
          context: () => a.context(),
          loadEpoch: () => a.loadEpoch,
          processor: () => a.processor,
          chatElement: () => a.chatElement
        })
      ),
      v(
        "cards",
        async () => (await import("./cardBridge-Bn_Dl0ab.js")).mountCards,
        (d) => ({
          ...d,
          document: c,
          root: se,
          hub: s,
          generating: D,
          chat: () => a.context().chat ?? [],
          keep: l.keep,
          cooperate: l.cooperate,
          releaseMedia: l.releaseMedia
        })
      ),
      v(
        "effects",
        async () => (await import("./effectsBridge-VIGDjpdC.js")).mountEffects,
        (d) => ({
          ...d,
          document: c,
          root: se,
          hub: s,
          generating: D,
          foldCode: l.foldCode,
          reduceBlur: l.reduceBlur,
          reduceShadows: l.reduceShadows
        })
      )
    ],
    (d, f, p) => {
      if (_) return;
      const j = W[d];
      H(d, { ...j, phase: f, reason: p ?? (f === "active" ? null : j.reason) }), (f === "draining" || f === "off" || f === "faulted") && (d === "history" && !l.autoHistory && z.history.phase !== "loading" || d === "truncation" && z.truncation.phase === "released" || (z = { ...z, [d]: he[d] })), n();
    }
  );
  function oe() {
    const d = a.context(), f = se();
    return {
      account: !!u && u === ee(a.account()),
      loaded: a.loaded(),
      mounted: !!f,
      unique: !!te(),
      competing: !!f?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor") || !!(c.defaultView && Reflect.get(c.defaultView, "__stChatRenderOptimizerLoaded")),
      history: !!a.more,
      stream: !!d.eventSource && !!d.eventTypes?.STREAM_TOKEN_RECEIVED && !!d.eventTypes.GENERATION_STARTED,
      controls: !!qe(c, "chat_truncation") && !!qe(c, "chat_truncation_counter")
    };
  }
  function R(d = []) {
    if (_ || !i()) return Promise.resolve();
    const f = at(l, k, x), p = Ne.some((C) => f[C]), j = p ? oe() : null, L = p ? se() : null, J = L !== X;
    X = L;
    for (const C of Ne) {
      const K = ie.phase(C) === "faulted" ? W[C].reason : null, Y = f[C] && j ? nt(C, j) : null;
      if (H(C, {
        requested: f[C],
        phase: ie.phase(C),
        reason: Y ?? (f[C] ? K : null)
      }), !f[C] || Y) {
        P.delete(C);
        continue;
      }
      const ne = C === "truncation" ? 0 : a.loadEpoch;
      (d.includes(C) || P.get(C)?.loadEpoch !== ne || C !== "truncation" && J) && P.set(
        C,
        Object.freeze({
          documentEpoch: e,
          accountEpoch: e,
          loadEpoch: ne,
          moduleEpoch: 0,
          configRev: w
        })
      );
    }
    return ie.reconcile(P);
  }
  function A() {
    const d = a.settings();
    return F() && d.status === "known_writable" && !d.preferences.persistedSafeMode && !!a.nextSettings();
  }
  const E = () => y("runtime", "stale_expired"), B = () => y("fluidity", "invalid_input"), U = () => y("fluidity", "unsupported");
  async function re(d) {
    if (!i() || _) return E();
    if (!A()) return y("config", "access_denied");
    const f = l, p = [];
    if (f.autoHistory !== d.autoHistory && p.push("history"), (f.keep !== d.keep || f.cooperate !== d.cooperate || f.releaseMedia !== d.releaseMedia) && p.push("cards"), (f.foldCode !== d.foldCode || f.reduceBlur !== d.reduceBlur || f.reduceShadows !== d.reduceShadows) && p.push("effects"), Object.keys(d).every((K) => Reflect.get(f, K) === Reflect.get(d, K)) && I !== "save_rejected_page_only")
      return V;
    l = Object.freeze(d);
    const j = ++w, L = a.saveNext(d);
    I = "save_requested_debounced";
    const J = R(p);
    n();
    const [C] = await Promise.all([L, J]);
    return !F() || j !== w ? E() : C ? V : (I = "save_rejected_page_only", n(), y("config", "access_denied"));
  }
  const q = {
    async setThemeMode(d) {
      return rt(d) ? re({ ...l, themeMode: d }) : B();
    },
    async setPerfPreset(d) {
      if (!it(d)) return B();
      const f = d !== "conservative", p = d === "aggressive";
      return re({
        ...Fe,
        keep: l.keep,
        themeMode: l.themeMode,
        perfPreset: d,
        streamGuard: f,
        coverCards: f,
        cooperate: p,
        autoHistory: p,
        foldCode: p,
        reduceBlur: p,
        reduceShadows: p
      });
    },
    async setPerfFeature(d, f) {
      if (!st(d) || typeof f != "boolean") return B();
      if (d === "coverCards" && f && l.perfPreset === "conservative" || (d === "cooperate" || d === "releaseMedia") && f && (!l.coverCards || l.perfPreset !== "aggressive"))
        return U();
      const p = { ...l, [d]: f };
      return re(p.coverCards ? p : { ...p, cooperate: !1, releaseMedia: !1 });
    },
    async setCardKeep(d) {
      return tt(d) ? re({ ...l, keep: d }) : B();
    },
    async loadMoreHistory(d) {
      if (!F()) return E();
      if (!Number.isSafeInteger(d) || d < 1 || d > 1e3) return B();
      if (!A()) return y("config", "access_denied");
      if (m) return y("fluidity", "busy");
      m = !0;
      const f = a.loadEpoch, p = ++b;
      k = !0;
      try {
        if (await R(), !F() || p !== b || f !== a.loadEpoch || !A()) return E();
        if (!M.history) {
          const L = W.history.reason, J = L === "owner_conflict" ? "owner_conflict" : L === "loading_chat" ? "stale" : "unsupported";
          return z = { ...z, history: { ...he.history, phase: "blocked", reason: J } }, U();
        }
        const j = await M.history.loadMore(d);
        return !F() || p !== b || f !== a.loadEpoch ? E() : j ? V : U();
      } finally {
        m = !1, k = !1, _ || (R(), n());
      }
    },
    async applyHostTruncation(d) {
      if (!F()) return E();
      if (!Number.isSafeInteger(d) || d < 1 || d > 1e3) return B();
      if (!A()) return y("config", "access_denied");
      if (h) return y("fluidity", "busy");
      const f = ++S;
      h = !0;
      try {
        if (x = !0, await R(), !F() || f !== S) return E();
        if (!A())
          return x = z.truncation.phase === "owned", E();
        if (!M.truncation)
          return x = !1, z = {
            ...z,
            truncation: { ...he.truncation, phase: "blocked", reason: "unsupported" }
          }, R(), n(), U();
        const p = M.truncation.apply(d);
        return !p && z.truncation.phase === "blocked" && (x = !1), !F() || f !== S ? E() : p ? V : U();
      } finally {
        h = !1;
      }
    },
    async releaseHostTruncation() {
      if (!F()) return E();
      if (h) return y("fluidity", "busy");
      const d = ++S, f = M.truncation?.release(), p = z.truncation.reason;
      return x = !1, await R(), !F() || d !== S ? E() : (n(), f ? V : p === "external" || p === "owner_conflict" ? y("fluidity", "ownership_conflict") : p === "host_error" ? y("fluidity", "restore_failed") : U());
    },
    followChat() {
      return !F() || !A() ? E() : $(() => M.stream?.follow(), !1) ? V : U();
    }
  };
  let S = 0;
  return {
    snapshot: Z,
    actions: q,
    refresh: R,
    refreshRendering() {
      F() && ($(() => M.cards?.refresh(), void 0), $(() => M.effects?.refresh(), void 0));
    },
    onSession() {
      ++b, z = { ...z, history: he.history }, r.invalidate(), R(["history", "cards", "effects", "stream"]);
    },
    async reset() {
      if (!F()) return E();
      if (h) return y("fluidity", "busy");
      const d = x ? await q.releaseHostTruncation() : V;
      if (!F() || x || !d.ok && d.error.code === "stale_expired") return E();
      const f = await re({ ...Fe });
      return d.ok ? f : d;
    },
    destroy() {
      _ = !0, P.clear(), ie.destroy();
    }
  };
}
const Le = () => {
};
function lt(a, e) {
  if (a.type === "attributes") {
    const t = a.target;
    return (a.attributeName === "is_system" || a.attributeName === "mesid") && t instanceof Element && t.parentNode === e && t.matches(".mes") && a.oldValue !== t.getAttribute(a.attributeName);
  }
  return a.target === e && ([...a.removedNodes].some((t) => t instanceof Element) || [...a.addedNodes].some((t) => t instanceof Element && t.matches(".mes")));
}
class We {
  groups = /* @__PURE__ */ new Map();
  sizes = /* @__PURE__ */ new Map();
  ro;
  dead = !1;
  watch(e, t, s) {
    if (this.dead || e.id !== "chat" || !e.isConnected || e.closest("#bg_tabs,template") || e === e.ownerDocument.body || e === e.ownerDocument.documentElement || typeof MutationObserver > "u")
      return Le;
    const r = this.groups.get(e) ?? /* @__PURE__ */ new Map();
    let i = r.get(t);
    if (!i) {
      const c = /* @__PURE__ */ new Set(), u = new MutationObserver((w) => {
        if (this.dead) return;
        const b = t === "classification" ? w.filter((_) => lt(_, e)) : w;
        if (b.length)
          for (const _ of [...c]) c.has(_) && $(() => _(b), void 0);
      }), l = t === "classification" ? {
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
      u.observe(e, l), i = { observer: u, listeners: c }, r.set(t, i), this.groups.set(e, r);
    }
    const n = (c) => s(c);
    return i.listeners.add(n), () => {
      !i.listeners.delete(n) || i.listeners.size || (i.observer.disconnect(), r.delete(t), r.size || this.groups.delete(e));
    };
  }
  measure(e, t) {
    if (this.dead || typeof ResizeObserver > "u" || !e.isConnected || e.closest("#bg_tabs,template") || !e.closest("#chat"))
      return Le;
    if (!this.ro) {
      const i = new ResizeObserver((n) => {
        if (!(this.dead || this.ro !== i))
          for (const c of n) {
            const u = this.sizes.get(c.target);
            if (u)
              for (const l of [...u]) u.has(l) && $(() => l(c), void 0);
          }
      });
      this.ro = i;
    }
    let s = this.sizes.get(e);
    s || (this.ro.observe(e, { box: "border-box" }), s = /* @__PURE__ */ new Set(), this.sizes.set(e, s));
    const r = (i) => t(i);
    return s.add(r), () => {
      this.dead || !s.delete(r) || s.size || (this.ro?.unobserve(e), this.sizes.delete(e), this.sizes.size || (this.ro?.disconnect(), this.ro = void 0));
    };
  }
  destroy() {
    this.dead = !0;
    for (const e of this.groups.values())
      for (const t of e.values())
        t.listeners.clear(), t.observer.disconnect();
    this.groups.clear(), this.sizes.clear(), this.ro?.disconnect(), this.ro = void 0;
  }
}
const ke = (a) => {
  if (typeof requestAnimationFrame == "function") {
    const t = requestAnimationFrame(a);
    return () => cancelAnimationFrame(t);
  }
  const e = setTimeout(a, 16);
  return () => clearTimeout(e);
};
function Te(a) {
  const e = [];
  for (const t of a)
    try {
      t.valid() && e.push({ valid: t.valid, run: t.run() });
    } catch {
    }
  return e;
}
class dt {
  constructor(e = ke) {
    this.request = e;
  }
  versions = { account: 0, chat: 0, node: 0, scan: 0 };
  jobs = /* @__PURE__ */ new Map();
  cancel;
  dead = !1;
  current(e) {
    const t = this.versions[e];
    return () => !this.dead && t === this.versions[e];
  }
  invalidate(e) {
    this.versions[e]++, e === "chat" && this.versions.node++;
  }
  schedule(e, t, s, r, i) {
    if (this.dead) return;
    const { module: n, phase: c, resource: u } = typeof e == "string" ? { module: "v1", phase: "frame", resource: e } : e, l = JSON.stringify([n, c, u, t, this.versions[t]]);
    this.jobs.set(l, {
      valid: this.current(t),
      read: () => {
        const w = s();
        return () => {
          const b = r(w);
          return () => {
            i(b);
          };
        };
      }
    }), this.cancel ??= this.request(() => {
      this.cancel = void 0;
      const w = Array.from(this.jobs.values(), ({ valid: b, read: _ }) => ({ valid: b, run: _ }));
      this.jobs.clear();
      for (const b of Te(Te(w)))
        try {
          b.valid() && b.run();
        } catch {
        }
    });
  }
  destroy() {
    this.dead = !0, this.cancel?.(), this.jobs.clear();
  }
}
class De {
  constructor(e = ke) {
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
    const t = ++this.serial, s = () => !this.dead && t === this.serial;
    return {
      current: s,
      release: () => {
        s() && this.revoke();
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
function He(a) {
  const e = Ve(a.extra) ? a.extra.display_text : void 0;
  return typeof e == "string" ? e : void 0;
}
function ut(a, e) {
  return a?.render === e?.render && a?.theme === e?.theme && a?.fonts === e?.fonts && a?.layout === e?.layout;
}
class ht {
  cache = /* @__PURE__ */ new WeakMap();
  nodes = /* @__PURE__ */ new WeakMap();
  serial = 0;
  put(e, t) {
    const {
      swipeKey: s,
      contentVersion: r,
      node: i,
      revision: n,
      containerWidthPx: c,
      heightPx: u
    } = t;
    if (!(u > 0 && Number.isFinite(u) && c > 0 && Number.isFinite(c)) || !(typeof s == "number" || typeof s == "string" || s === void 0) || typeof r != "string" || e.mes !== r || s !== e.swipe_id) {
      this.cache.delete(e);
      return;
    }
    const l = this.nodes.get(i) ?? ++this.serial;
    this.nodes.set(i, l);
    const b = this.valid(e, i, t.typographyVersion, n)?.samples.filter((_) => _.width !== c).slice(-1) ?? [];
    b.push({ width: c, height: u }), this.cache.set(e, {
      nodeToken: l,
      swipe: s,
      content: r,
      display: He(e),
      typography: t.typographyVersion,
      revision: n && { ...n },
      samples: b
    });
  }
  valid(e, t, s, r) {
    const i = this.cache.get(e);
    return i && i.nodeToken === this.nodes.get(t) && i.swipe === e.swipe_id && i.content === e.mes && i.display === He(e) && i.typography === s && ut(i.revision, r) ? i : void 0;
  }
  lookup(e, t, s, r, i) {
    return this.valid(e, t, r, i)?.samples.find((n) => n.width === s)?.height ?? null;
  }
  reset() {
    this.cache = /* @__PURE__ */ new WeakMap(), this.nodes = /* @__PURE__ */ new WeakMap();
  }
}
const ft = ".mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container", pt = "iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])", be = "button,details,summary,a,[tabindex],[role],img,picture,pre,code";
function mt(a, e, t, s, r, i) {
  const n = { reason: "unsupportedOrUnknown" }, c = { reason: "interactiveOrMedia" };
  if (e || a.matches(".editing, .mes_editing") || a.querySelector(".edit_textarea, [contenteditable=true]"))
    return { reason: "editingOrFocusedOrSelected" };
  if (t) return { reason: "foreignContainment" };
  const u = a.querySelectorAll(".mes_text"), l = u[0];
  if (!a.matches(".mes") || u.length !== 1 || !l || !l.textContent?.trim() || Array.from(l.attributes).some(
    (h) => h.name !== "class" && h.name !== "style" && !(h.name === "data-lb-height-src" && i?.(l))
  ) || Array.from(l.classList).some((h) => h !== "mes_text" && h !== "st-lightboat-cv-skip"))
    return n;
  if (l.parentElement?.parentElement !== a || !l.parentElement.matches("div.mes_block") || !l.matches("div.mes_text") || l.matches(be) || a.querySelector(pt) || l.querySelector(be) || l.querySelector("input"))
    return c;
  const w = l.parentElement, b = (h) => !h.childElementCount && !h.textContent?.trim(), _ = a.querySelectorAll("input"), k = a.querySelectorAll(".for_checkbox");
  if (_.length || k.length) {
    const h = _[0], I = k[0];
    if (_.length !== 1 || k.length !== 1 || !I || !h || I.parentElement !== a || !I.matches("div.for_checkbox") || !b(I) || I.nextElementSibling !== h || h.parentElement !== a || !h.matches('input.del_checkbox[type="checkbox"]') || h.checked || !r?.(h))
      return c;
  }
  for (const h of a.querySelectorAll("*")) {
    if (h.localName.includes("-") || h.shadowRoot || h.matches("[data-helper],[data-widget]"))
      return n;
    if (l.contains(h)) {
      if (h !== l && (!h.matches("p,br,em,strong,b,i,s,del") || h.attributes.length > 0 && !s?.(h)))
        return c;
      continue;
    }
    if (!h.matches("input,.for_checkbox")) {
      if (h.matches(".mes_file_wrapper")) {
        if (!h.matches("div") || h.parentElement !== w || !b(h) || h.matches(be))
          return c;
        continue;
      }
      if (h.matches(".swipe_left,.swipe_right")) {
        const I = h.parentElement;
        if (!h.matches("div") || !b(h) || h.hasAttribute("role") && h.getAttribute("role") !== "button" || (h.matches(".swipe_left") ? I !== a : !I?.matches("div.swipeRightBlock") || I.parentElement !== a))
          return c;
        continue;
      }
      if (h.matches("img") && !h.closest(".avatar,.mesAvatarWrapper") || h.matches("details") && !h.matches(".mes_reasoning_details") || h.matches(".mes_reasoning_details") && (h.hasAttribute("open") || h.querySelector(".mes_reasoning")?.textContent?.trim()) || h.matches(".mes_media_wrapper,.mes_img_container,.mes_reasoning") && (h.childElementCount || h.textContent?.trim()) || h.matches("button,a,[role=button]") && !h.closest(".mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock"))
        return c;
      if (!h.matches(ft) && !h.closest(
        ".mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right"
      ))
        return n;
    }
  }
  const x = Array.from(l.children), m = x.length > 0 && x.every((h) => h.matches("p") && !h.childElementCount) && !Array.from(l.childNodes).some((h) => h.nodeType === 3 && h.textContent?.trim());
  return { body: l, paragraphs: m ? Array.from(l.querySelectorAll(":scope > p")) : [] };
}
const ve = "st-lightboat-cv-skip", Oe = "st-lightboat-body-font";
class Re {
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
    const t = this.owned.get(e);
    return !!t && e.className === this.marker && Array.from(e.attributes).every((s) => s.name === "style" || s.name === "class") && t.size === e.style.length && [...t].every(([s, r]) => e.style.getPropertyValue(s) === r.mine);
  }
  release(e) {
    const t = this.owned.get(e);
    if (t) {
      this.owned.delete(e);
      for (const [s, r] of t)
        e.style.getPropertyValue(s) === r.mine && !e.style.getPropertyPriority(s) && e.style.setProperty(s, r.before, r.priority);
      e.classList.remove(this.marker), this.createdClass.delete(e) && !e.getAttribute("class") && e.removeAttribute("class"), this.createdStyle.delete(e) && !e.getAttribute("style") && e.removeAttribute("style"), this.lastStyle.set(e, e.getAttribute("style"));
    }
  }
  clear() {
    for (const e of this.owned.keys()) this.release(e);
  }
  update(e, t) {
    if (!t) return this.release(e);
    const s = this.owned.get(e);
    if (s) {
      if ([...s].every(([i, n]) => t[i] === n.mine)) return;
      this.release(e);
    }
    if (!e.isConnected || e.classList.contains(this.marker)) return;
    e.hasAttribute("style") || this.createdStyle.add(e), e.hasAttribute("class") || this.createdClass.add(e);
    const r = /* @__PURE__ */ new Map();
    for (const [i, n] of Object.entries(t)) {
      const c = e.style.getPropertyValue(i), u = e.style.getPropertyPriority(i);
      u || (e.style.setProperty(i, n), r.set(i, { before: c, priority: u, mine: e.style.getPropertyValue(i) }));
    }
    r.size && (this.owned.set(e, r), e.classList.add(this.marker), this.lastStyle.set(e, e.getAttribute("style")));
  }
  get size() {
    return this.owned.size;
  }
}
function ce(a, e) {
  const t = a.getSelection();
  if (!t || t.isCollapsed) return !1;
  if (!e) return !0;
  for (let s = 0; s < t.rangeCount; s++) if (t.getRangeAt(s).intersectsNode(e)) return !0;
  return !1;
}
const Be = 48, ae = "data-lb-height-src";
class gt {
  constructor(e, t, s, r, i, n = new De(), c = new We()) {
    this.host = e, this.scheduler = t, this.layout = s, this.onStats = r, this.onClassification = i, this.arbiter = n, this.hub = c;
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
  ownedCv = new Re(ve);
  ownedFont = new Re(Oe);
  heights = new ht();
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
      hostTruncationGuide: ye.hostTruncationGuidePath,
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
    const t = e.getAttribute("mesid");
    if (e.parentElement !== this.root || !e.matches(".mes") || t === null) return;
    this.rows.add(e), this.indexed.set(e, t);
    const s = this.byId.get(t) ?? /* @__PURE__ */ new Set();
    s.add(e), this.byId.set(t, s);
    for (const r of s)
      s.size > 1 && this.withdraw(r), this.dirty.add(r);
  }
  forget(e) {
    this.withdraw(e), this.rows.delete(e), this.dirty.delete(e);
    const t = this.indexed.get(e);
    if (t === void 0) return;
    this.indexed.delete(e);
    const s = this.byId.get(t);
    if (s?.delete(e), !s?.size) this.byId.delete(t);
    else if (s.size === 1) for (const r of s) this.dirty.add(r);
  }
  refreshTail() {
    const e = /* @__PURE__ */ new Set();
    let t = this.root?.lastElementChild;
    for (; t && e.size < N.tailProtectedMountedCount; )
      t instanceof HTMLElement && this.rows.has(t) && e.add(t), t = t.previousElementSibling;
    for (const s of this.tail) !e.has(s) && this.rows.has(s) && this.dirty.add(s);
    for (const s of e)
      this.tail.has(s) || (this.withdraw(s), this.dirty.add(s));
    this.tail = e;
  }
  node(e) {
    const t = this.byId.get(String(e));
    if (t?.size === 1) {
      for (const s of t)
        if (s.parentElement === this.root && s.isConnected && s.getAttribute("mesid") === String(e))
          return s;
    }
  }
  start() {
    this.connect();
    const e = this.host.doc;
    for (const t of ["focusin", "focusout", "selectionchange"]) {
      const s = (r) => {
        if (this.suspended || !this.observingLayout) return;
        const i = r.target instanceof Element ? r.target.closest(".mes") : null;
        if (i && this.rows.has(i) && (this.withdraw(i), this.dirty.add(i)), t === "selectionchange") {
          if (ce(e))
            for (const n of this.bindings.keys()) ce(e, n) && this.withdraw(n);
          this.sweep = this.rows.values();
        }
        this.enqueue();
      };
      e.addEventListener(t, s), this.cleanup.push(() => e.removeEventListener(t, s));
    }
    if (e.fonts?.addEventListener) {
      const t = () => {
        !this.observingLayout || this.dead || (this.fonts++, this.arbiter.layout(), this.schedule());
      };
      e.fonts.addEventListener("loadingdone", t), e.fonts.addEventListener("loadingerror", t), this.cleanup.push(() => {
        e.fonts.removeEventListener("loadingdone", t), e.fonts.removeEventListener("loadingerror", t);
      });
    }
    this.schedule();
  }
  classify(e) {
    if (this.dead) return;
    let t = !1, s = !1;
    for (const r of e) {
      if (r.type === "attributes") {
        if (r.target instanceof HTMLElement) {
          if (r.attributeName === "mesid") {
            this.forget(r.target), this.index(r.target), s = !0;
            continue;
          }
          t = !0, this.withdraw(r.target), this.dirty.add(r.target);
        }
        continue;
      }
      s = !0;
      for (const i of r.removedNodes) i instanceof HTMLElement && this.forget(i);
      for (const i of r.addedNodes) i instanceof HTMLElement && this.index(i);
    }
    s && this.refreshTail(), this.onClassification(t), this.observingLayout && !this.suspended && this.enqueue();
  }
  updated(e) {
    if (this.dead || this.suspended) return;
    let t = !1;
    for (const s of e) {
      const r = s.target instanceof Element ? s.target : s.target.parentElement;
      if (!r || r === this.root || s.attributeName === "is_system" || s.attributeName === "mesid")
        continue;
      if (r instanceof HTMLElement && r.parentElement === this.root && s.attributeName === "class" && this.rows.has(r) !== r.matches(".mes[mesid]")) {
        this.forget(r), this.index(r), t = !0;
        continue;
      }
      if (s.attributeName === ae || s.attributeName === "style" && (this.ownedFont.ours(r) || this.ownedCv.ours(r) || !r.matches(".mes,.mes_text,.del_checkbox,.for_checkbox,p") || r instanceof HTMLElement && this.ownedCv.has(r) && r.style.contentVisibility === "auto" && !r.style.contain))
        continue;
      if (s.attributeName === "class") {
        const n = (c) => c.split(/\s+/).filter((u) => u && u !== ve && u !== Oe).join(" ");
        if (n(s.oldValue ?? "") === n(r.getAttribute("class") ?? "")) continue;
      }
      let i = r;
      for (; i && i.parentElement !== this.root; ) i = i.parentElement;
      !(i instanceof HTMLElement) || !this.rows.has(i) || (this.withdraw(i), this.render.set(i, (this.render.get(i) ?? 0) + 1), this.dirty.add(i));
    }
    t && this.refreshTail(), (this.dirty.size || t) && this.enqueue();
  }
  disconnectLayout() {
    this.offLayout?.(), this.offLayout = void 0, this.offSize?.(), this.offSize = void 0, this.proximity?.disconnect(), this.proximity = void 0;
  }
  connect() {
    const e = ge(this.host.doc), { prefs: t } = this.layout(), s = t.typographyEnabled || t.fluidityEnabled;
    if (e === this.root && this.observingLayout === s) return;
    if (this.disconnectLayout(), this.reset(), e !== this.root && (this.offClassification?.(), this.offClassification = void 0, this.root = e, this.rows.clear(), this.byId.clear(), this.tail.clear(), e)) {
      for (const i of e.children) i instanceof HTMLElement && this.index(i);
      this.refreshTail(), this.offClassification = this.hub.watch(e, "classification", (i) => this.classify(i));
    }
    if (this.observingLayout = s, !e || !s) return;
    if (this.offLayout = this.hub.watch(e, "layout", (i) => this.updated(i)), typeof IntersectionObserver == "function") {
      const i = new IntersectionObserver(
        (n) => {
          if (!(this.dead || this.suspended || i !== this.proximity)) {
            for (const { target: c, isIntersecting: u } of n) {
              if (!(c instanceof HTMLElement)) continue;
              const l = c.closest(".mes");
              !l || this.bindings.get(l)?.sample.body !== c || (this.near.set(c, u), this.dirty.add(l));
            }
            this.dirty.size && this.enqueue();
          }
        },
        { root: e, rootMargin: "100% 0px" }
      );
      this.proximity = i;
    }
    let r = !0;
    this.offSize = this.hub.measure(e, () => {
      this.dead || this.root !== e || (r || this.arbiter.layout(), r = !1, this.layoutEpoch++, this.schedule());
    });
  }
  count(e, t) {
    e.reason ? this.reasons[e.reason] += t : this.eligible += t, e.font || (this.skipped += t);
  }
  withdraw(e) {
    const t = this.bindings.get(e);
    if (!t) return;
    this.bindings.delete(e), this.count(t.sample, -1), t.stop?.();
    const { body: s, paragraphs: r, heightSource: i } = t.sample;
    s && (this.proximity?.unobserve(s), this.near.delete(s), this.resized.delete(s), this.ownedCv.release(s), i && s.getAttribute(ae) === i && s.removeAttribute(ae));
    for (const n of r ?? []) this.ownedFont.release(n);
  }
  reset() {
    this.cancelJump?.(), this.scheduler.invalidate("node");
    for (const e of this.bindings.keys()) this.withdraw(e);
    this.heights.reset(), this.dirty.clear(), this.sweep = void 0, this.version++;
  }
  fluidityChanged() {
    this.arbiter.layout(), this.connect(), this.ownedCv.clear(), this.heights.reset(), this.schedule();
  }
  typographyChanged() {
    this.arbiter.layout(), this.connect(), this.version++, this.heights.reset(), this.ownedFont.clear(), this.schedule();
  }
  changed() {
    this.suspended = this.host.view().streaming, this.connect(), this.reset(), this.schedule();
  }
  schedule() {
    if (this.dead || this.disabled) return;
    this.connect(), this.sweep = this.rows.values();
    const e = this.host.doc, t = [
      e.documentElement.className,
      e.body?.className,
      e.documentElement.getAttribute("style"),
      e.body?.getAttribute("style")
    ].join("\0"), s = Ye(e, "custom-style")?.textContent ?? "";
    (this.themeStamp !== t || this.customCss !== s) && (this.themeStamp && this.arbiter.layout(), this.customCss = s, this.themeStamp = t, this.theme++), this.enqueue();
  }
  enqueue() {
    this.dead || this.disabled || this.scheduler.schedule(
      { module: "chatDom", phase: "layout", resource: "chat" },
      "node",
      () => $(() => this.read(), null),
      (e) => e,
      (e) => {
        e && $(() => (e(), !0), !1) || (this.disabled = !0, this.reset(), this.onStats({
          fluid: { ...this.initial(), disabledReason: O("fluidity", "unsupported") },
          paragraphs: 0,
          skipped: 0
        }));
      }
    );
  }
  candidates() {
    const e = /* @__PURE__ */ new Set();
    for (const t of this.dirty)
      if (this.dirty.delete(t), e.add(t), e.size === Be) break;
    for (; this.sweep && e.size < Be; ) {
      const t = this.sweep.next();
      if (t.done) {
        this.sweep = void 0;
        break;
      }
      e.add(t.value);
    }
    return e;
  }
  sample(e, t, s, r, i, n) {
    const c = Number(e.getAttribute("mesid"));
    if (!t || !we(t).ordinary || this.node(c) !== e)
      return { reason: "unsupportedOrUnknown" };
    const u = e.querySelector(".mes_text"), l = this.host.doc, w = [e, u].some((H) => {
      if (!H) return !1;
      const v = l.defaultView?.getComputedStyle(H);
      return !!(v?.contain && v.contain !== "none") || !!(v?.contentVisibility && v.contentVisibility !== "visible" && !this.ownedCv.has(H)) || H.classList.contains(ve) && !this.ownedCv.has(H);
    }), b = this.bindings.get(e)?.sample, _ = mt(
      e,
      e.contains(l.activeElement) || ce(l, e),
      w,
      (H) => this.ownedFont.ownsOnly(H),
      (H) => l.defaultView?.getComputedStyle(H).display === "none",
      (H) => H === b?.body && H.getAttribute(ae) === b.heightSource
    );
    if ("reason" in _) return _;
    const k = {
      body: _.body,
      paragraphs: _.paragraphs,
      ...r.typographyEnabled && Object.keys(i).length && _.paragraphs.length ? { font: i } : {}
    };
    if (this.tail.has(e)) return { ...k, reason: "tailProtected" };
    if (!r.fluidityEnabled || !n) return k;
    const x = _.body, m = x.getBoundingClientRect(), h = Math.max(250, s.height), I = s.height > 0 && this.near.get(x) !== !0 && (m.bottom < s.top - h || m.top > s.bottom + h), W = {
      render: this.render.get(e) ?? 0,
      fonts: this.fonts,
      theme: this.theme,
      layout: this.layoutEpoch
    }, z = this.resized.delete(x);
    let M = this.heights.lookup(t, x, m.width, this.version, W);
    const P = Number.isFinite(m.height) && m.height > 0 && Number.isFinite(m.width) && m.width > 0;
    z && !I && !this.ownedCv.has(x) && P && (M = m.height, this.heights.put(t, {
      node: x,
      swipeKey: t.swipe_id,
      contentVersion: t.mes,
      heightPx: M,
      containerWidthPx: m.width,
      typographyVersion: this.version,
      revision: W
    }));
    const X = P ? M ?? m.height : null, F = M !== null ? "measured" : "estimated", Z = I && X !== null;
    return {
      ...k,
      heightSource: F,
      observe: !M && (!I || !this.proximity),
      ...Z ? { target: { "content-visibility": "auto", "contain-intrinsic-height": "auto " + X + "px" } } : {}
    };
  }
  apply(e, t) {
    const { body: s, paragraphs: r = [], heightSource: i } = t;
    let n = this.bindings.get(e);
    if (n && n.sample.body !== s && (this.withdraw(e), n = void 0), n) {
      this.count(n.sample, -1);
      for (const c of n.sample.paragraphs ?? []) r.includes(c) || this.ownedFont.release(c);
      s && !i && n.sample.heightSource === s.getAttribute(ae) && s.removeAttribute(ae), n.sample = t;
    } else
      n = { sample: t, stop: void 0 }, this.bindings.set(e, n), s && this.proximity?.observe(s);
    if (this.count(t, 1), !!s) {
      for (const c of r) this.ownedFont.update(c, t.font);
      this.ownedCv.update(s, t.target), i && s.getAttribute(ae) !== i && s.setAttribute(ae, i), t.observe && !n.stop ? n.stop = this.hub.measure(s, () => {
        this.dead || this.suspended || this.bindings.get(e) !== n || (this.resized.add(s), this.dirty.add(e), this.enqueue());
      }) : !t.observe && n.stop && (n.stop(), n.stop = void 0);
    }
  }
  read() {
    const e = this.host.view(), t = this.initial(), { prefs: s, applied: r } = this.layout(), i = this.root?.getBoundingClientRect(), n = !e.streaming && this.observingLayout && !!i && !Ge(this.host.doc), c = {};
    r && (c["font-family"] = "st-lightboat-font-" + r), s.fontSizePx !== null && (c["font-size"] = s.fontSizePx + "px"), s.lineHeight !== null && (c["line-height"] = String(s.lineHeight));
    const u = /* @__PURE__ */ new Map();
    if (n)
      for (const l of this.candidates()) {
        if (l.parentElement !== this.root) continue;
        const w = Number(l.getAttribute("mesid"));
        u.set(l, this.sample(l, e.messages[w], i, s, c, t.browserSupported));
      }
    return () => {
      if (this.suspended = e.streaming, !n) this.reset();
      else
        for (const [l, w] of u)
          l.parentElement === this.root && l.isConnected && this.apply(l, w);
      this.onStats({
        fluid: {
          ...t,
          skipped: { ...this.reasons },
          streamingDeferred: e.streaming,
          mountedEligibleCount: this.eligible,
          activelyManagedCount: this.ownedCv.size
        },
        paragraphs: this.ownedFont.size,
        skipped: this.skipped
      }), n && (this.sweep || this.dirty.size) && this.enqueue();
    };
  }
  async locate(e, t) {
    this.cancelJump?.();
    const s = this.host.doc, r = e.originalIndex, i = this.node(r), n = this.host.view(), c = n.messages[r];
    return !c || n.session.kind === "none" || e.chatLoadEpoch !== n.session.loadEpoch ? { ok: !0, data: { located: !1, reason: "stale" } } : i ? ce(s) ? { ok: !0, data: { located: !1, reason: "cancelled_by_user" } } : new Promise((u) => {
      const l = this.arbiter.claim("locate");
      if (!l) return u({ ok: !0, data: { located: !1, reason: "stale" } });
      const w = [l.release], b = (k, x = "stale") => {
        _e(w), this.cancelJump = void 0, u({ ok: !0, data: k ? { located: k } : { located: k, reason: x } });
      }, _ = () => b(!1);
      this.cancelJump = _;
      for (const k of ["wheel", "touchstart", "pointerdown", "keydown", "selectionchange"]) {
        const x = () => {
          (k !== "selectionchange" || ce(s)) && b(!1, "cancelled_by_user");
        };
        s.addEventListener(k, x, !0), w.push(() => s.removeEventListener(k, x, !0));
      }
      w.push(
        ke(() => {
          if (ce(s)) return b(!1, "cancelled_by_user");
          const k = this.host.view();
          if (!t() || !l.current() || k.session.kind === "none" || k.session.loadEpoch !== e.chatLoadEpoch || k.messages[r] !== c || !i.isConnected || this.node(r) !== i || ce(s))
            return _();
          b(
            $(() => this.arbiter.write(() => i.scrollIntoView({ block: "center", behavior: "instant" })), !1)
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
    this.dead || (this.dead = !0, this.offClassification?.(), this.disconnectLayout(), _e(this.cleanup), this.reset(), this.rows.clear(), this.byId.clear(), this.tail.clear(), this.root = null);
  }
}
let yt = 0;
class bt {
  constructor(e, t, s, r) {
    this.view = e, this.block = t, this.notify = s, this.mounted = r;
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
    pageSize: N.navigatorPageSize,
    totalMatched: 0,
    truncated: !1,
    busy: !1,
    items: [],
    error: null
  };
  resolve(e, t, s) {
    const r = this.rows.get(e), i = s.messages[t];
    return !!r && r.id === t && !!i && Ee(r.view, s) && Ke(r.data, Me(i));
  }
  clear() {
    this.serial = ++yt, this.ids = [], this.rows.clear(), this.state = {
      ...this.state,
      items: [],
      totalMatched: 0,
      busy: !1,
      truncated: !1,
      queryGeneration: this.serial
    };
  }
  permission(e, t) {
    const s = this.block(e, t);
    return {
      canRequestSingleHide: !s || s === "command_unavailable" || s === "command_unverified" || s === "command_ownership_conflict" || s === "host_not_idle",
      singleHideBlockedReason: s
    };
  }
  refreshPermissions(e) {
    const t = this.state.items.map(
      (s) => s.kind === "eligible_visible" ? { ...s, ...this.permission(s.originalIndex, e) } : s
    );
    this.state = { ...this.state, items: t }, this.notify();
  }
  // 纯挂载变化不重建行、令牌、查询代次或预览。
  refreshMounted() {
    let e = !1;
    const t = this.state.items.map((s) => {
      const r = this.mounted(s.originalIndex);
      return s.isMounted === r ? s : (e = !0, { ...s, isMounted: r });
    });
    e && (this.state = { ...this.state, items: t }, this.notify());
  }
  fresh(e) {
    for (const [t, s] of this.rows) if (!this.resolve(t, s.id, e)) return !1;
    return !0;
  }
  async search(e = this.state.query, t = this.state.filter, s = 1) {
    this.clear();
    const r = this.serial, i = this.view(), n = e.trim().toLowerCase();
    if (i.streaming) {
      this.state = { ...this.state, query: e, filter: t, page: 1 }, this.notify();
      return;
    }
    const c = /^\d+$/.test(n);
    this.state = { ...this.state, query: e, filter: t, page: 1, busy: !0 }, this.notify();
    const u = [];
    for (let l = i.messages.length - 1, w = 0; l >= 0; l--, w++) {
      if (w && w % N.searchChunkSize === 0 && await new Promise((x) => setTimeout(x, 0)), !this.active || r !== this.serial) return;
      const b = i.messages[l];
      if (!b) continue;
      const { ordinary: _, hidden: k } = we(b);
      if (!(t === "hidden_or_system" && !k) && !(n && (c ? l !== Number(n) : !_ || !String(b.mes).toLowerCase().includes(n))) && (u.push(l), u.length > N.searchMaxResults))
        break;
    }
    if (!(!this.active || r !== this.serial)) {
      if (!Ee(i, this.view())) {
        this.clear(), this.notify();
        return;
      }
      this.ids = u.slice(0, N.searchMaxResults), this.state = {
        ...this.state,
        busy: !1,
        totalMatched: this.ids.length,
        truncated: u.length > this.ids.length
      }, this.page(Math.min(s, Math.max(1, Math.ceil(this.ids.length / N.navigatorPageSize))));
    }
  }
  page(e) {
    if (!this.active || !Number.isSafeInteger(e) || e < 1 || e > Math.max(1, Math.ceil(this.ids.length / N.navigatorPageSize)))
      return;
    this.rows.clear();
    const t = this.view(), s = [];
    for (const r of this.ids.slice((e - 1) * N.navigatorPageSize, e * N.navigatorPageSize)) {
      const i = t.messages[r];
      if (!i) continue;
      const { ordinary: n, hidden: c } = we(i), u = this.mounted(r);
      if (n) {
        const l = Symbol();
        this.rows.set(l, { id: r, data: Me(i), view: t }), s.push({
          kind: "eligible_visible",
          originalIndex: r,
          rowToken: l,
          isMounted: u,
          authorName: typeof i.name == "string" ? Ce(i.name) : "",
          snippet: Ce(String(i.mes)),
          ...this.permission(r, t)
        });
      } else (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) && s.push({
        kind: "non_eligible_or_hidden",
        originalIndex: r,
        statusLabel: c ? "隐藏或系统" : "特殊或未知",
        isMounted: u,
        isIndexZero: r === 0,
        canRequestSingleHide: !1
      });
    }
    this.state = { ...this.state, page: e, items: s }, this.notify();
  }
  destroy() {
    this.active = !1, this.clear();
  }
}
function Se(a) {
  return {
    id: a.id,
    displayName: a.displayName,
    format: a.format,
    sizeBytes: a.sizeBytes,
    createdAtMs: a.createdAtMs,
    internalFamily: "st-lightboat-font-" + a.id
  };
}
const le = "fonts";
function vt(a) {
  function e(t, s) {
    return new Promise((r, i) => {
      const n = a.transaction(le, t);
      n.onabort = () => i(n.error ?? new Error("tx_aborted"));
      const c = s(n.objectStore(le));
      n.oncomplete = () => r(c.result);
    });
  }
  return {
    close: () => a.close(),
    async list(t) {
      return new Promise((s, r) => {
        const i = [], n = a.transaction(le, "readonly"), c = n.objectStore(le).index("account").openCursor(t);
        c.onsuccess = () => {
          const u = c.result;
          if (!u) return;
          const l = u.value;
          l.account === t && me(l.id) && typeof l.displayName == "string" && i.push(Se(l)), u.continue();
        }, n.onabort = () => r(n.error), n.oncomplete = () => s(i);
      });
    },
    async get(t, s) {
      const r = await e("readonly", (i) => i.get([t, s]));
      return r?.account === t && r.id === s ? r : void 0;
    },
    async add(t) {
      await e("readwrite", (s) => s.add(t));
    },
    async remove(t, s) {
      await e("readwrite", (r) => r.delete([t, s]));
    }
  };
}
function wt(a = indexedDB) {
  return new Promise((e, t) => {
    const s = a.open(ye.fontDbName, ye.fontDbVersion);
    let r = !1;
    s.onupgradeneeded = () => {
      if (r) {
        s.transaction?.abort();
        return;
      }
      s.result.createObjectStore(le, { keyPath: ["account", "id"] }).createIndex("account", "account");
    }, s.onblocked = () => {
      r = !0, t(new Error("blocked"));
    }, s.onerror = () => t(s.error), s.onsuccess = () => {
      const i = s.result;
      if (r || !i.objectStoreNames.contains(le)) {
        i.close(), t(new Error("ownership_conflict"));
        return;
      }
      i.onversionchange = () => i.close(), e(vt(i));
    };
  });
}
class _t {
  constructor(e, t) {
    this.open = e, this.account = t;
  }
  pending;
  db;
  dead = !1;
  async connection(e) {
    if (this.dead || this.account() !== e) throw Error("access_denied");
    if (!this.db) {
      this.pending ??= this.open().then((t) => {
        if (this.dead || this.account() !== e)
          throw t.close(), Error("stale_expired");
        return this.db = t, t;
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
function St(a) {
  const e = a.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  return !e || !N.fontAllowedExtensions.some((t) => t === "." + e) || !Number.isSafeInteger(a.size) || a.size < 4 || a.size > N.fontFileMaxBytes ? null : e;
}
function pe(a) {
  return Ve(a) && a.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
function xt(a) {
  return async (e, t) => {
    const s = typeof t.arrayBuffer == "function" ? await t.arrayBuffer() : await new Response(t).arrayBuffer(), r = await new FontFace(e, s).load();
    return { add: () => a.fonts.add(r), remove: () => a.fonts.delete(r) };
  };
}
class kt {
  constructor(e, t, s, r, i) {
    this.account = e, this.decode = t, this.update = i;
    const n = e();
    this.store = new _t(s, () => ee(e())), this.state = {
      account: n,
      userEnabled: r.typographyEnabled,
      requestedFontId: null,
      appliedFontId: null,
      loadGeneration: 0,
      registrationStatus: "unselected",
      registrationError: null,
      txStatus: { status: "idle" },
      fontSizePx: r.fontSizePx,
      lineHeight: r.lineHeight,
      previewText: N.defaultPreviewText.slice(0, N.previewTextMaxChars),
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
  patch(e, t = !1) {
    this.dead || (this.state = { ...this.state, ...e, loadGeneration: this.seq }, this.update(t));
  }
  async list() {
    const e = this.key(), t = ++this.listing;
    if (e)
      try {
        const s = await this.store.connection(e);
        if (!this.key()) return;
        const r = await s.list(e);
        if (this.key() && t === this.listing) {
          const i = r.filter(
            (n) => me(n.id) && typeof n.displayName == "string" && N.fontAllowedExtensions.some((c) => c === "." + n.format) && Number.isSafeInteger(n.sizeBytes) && n.sizeBytes > 0 && n.sizeBytes <= N.fontFileMaxBytes && Number.isFinite(n.createdAtMs)
          ).map((n) => ({
            id: n.id,
            displayName: n.displayName.slice(0, 160),
            format: n.format,
            sizeBytes: n.sizeBytes,
            createdAtMs: n.createdAtMs,
            internalFamily: "st-lightboat-font-" + n.id
          }));
          this.patch({ fonts: i });
        }
      } catch (s) {
        this.key() && t === this.listing && this.patch({ registrationError: O("typography", pe(s)) });
      }
  }
  drop() {
    this.face && $(() => this.face?.remove(), void 0), this.face = null;
  }
  apply(e) {
    e.typographyEnabled || (this.seq++, this.drop()), this.patch(
      {
        userEnabled: e.typographyEnabled,
        fontSizePx: e.fontSizePx,
        lineHeight: e.lineHeight,
        ...e.typographyEnabled ? {} : {
          appliedFontId: null,
          requestedFontId: null,
          registrationStatus: "unselected",
          registrationError: null
        }
      },
      !0
    );
  }
  async select(e) {
    if (!this.state.userEnabled) return y("typography", "access_denied");
    if (e === null)
      return this.seq++, this.drop(), this.patch(
        {
          appliedFontId: null,
          requestedFontId: null,
          registrationStatus: "unselected",
          registrationError: null
        },
        !0
      ), V;
    const t = this.key();
    if (!t || !me(e) || this.removing === e) return y("typography", "access_denied");
    const s = ++this.seq, r = () => s === this.seq && !!this.key();
    this.patch({ requestedFontId: e, registrationStatus: "loading", registrationError: null });
    let i = "file_missing";
    try {
      const n = await this.store.connection(t);
      if (!r()) return y("typography", "stale_expired");
      const c = await n.get(t, e);
      if (!r()) return y("typography", "stale_expired");
      if (!c || c.account !== t || c.id !== e || c.blob.size > N.fontFileMaxBytes) throw Error();
      i = "decode_failed";
      const u = await this.decode(Se(c).internalFamily, c.blob);
      return r() ? (u.add(), this.drop(), this.face = u, this.patch({ appliedFontId: e, registrationStatus: "registered", registrationError: null }, !0), V) : y("typography", "stale_expired");
    } catch {
      return r() ? (this.patch({
        registrationStatus: i === "file_missing" ? "file_missing" : "load_failed",
        registrationError: O("typography", i)
      }), y("typography", i)) : y("typography", "stale_expired");
    }
  }
  busy() {
    return ["uploading", "deleting"].includes(this.state.txStatus.status);
  }
  async upload(e) {
    const t = this.key();
    if (!t) return y("typography", "access_denied");
    if (this.busy()) return y("typography", "busy");
    const s = e instanceof Blob && typeof e.name == "string" ? St(e) : null;
    if (!s) {
      const c = O("typography", "invalid_input");
      return this.patch({ txStatus: { status: "failed", action: "upload", error: c } }), { ok: !1, error: c };
    }
    const r = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (c) => c.toString(16).padStart(2, "0")
    ).join(""), i = {
      account: t,
      id: r,
      displayName: e.name.slice(0, 160),
      internalFamily: "st-lightboat-font-" + r,
      format: s,
      sizeBytes: e.size,
      createdAtMs: Date.now(),
      blob: e
    };
    this.patch({ txStatus: { status: "uploading", fileName: i.displayName } });
    let n = !0;
    try {
      await this.decode(i.internalFamily, e), n = !1;
      const c = await this.store.connection(t);
      if (!this.key()) return y("typography", "stale_expired");
      if (await c.add(i), !this.key()) return y("typography", "stale_expired");
      this.listing++;
      const u = Se(i);
      return this.patch({
        fonts: [...this.state.fonts, u],
        txStatus: { status: "succeeded", action: "upload", fontId: r }
      }), { ok: !0, data: u };
    } catch (c) {
      const u = n ? "decode_failed" : pe(c);
      return this.key() && this.patch({ txStatus: { status: "failed", action: "upload", error: O("typography", u) } }), y("typography", u);
    }
  }
  async remove(e) {
    const t = this.key();
    if (!t) return y("typography", "access_denied");
    if (this.busy()) return y("typography", "busy");
    if (!me(e) || !this.state.fonts.some((s) => s.id === e)) {
      const s = O("typography", "file_missing");
      return this.patch({ txStatus: { status: "failed", action: "delete", error: s } }), { ok: !1, error: s };
    }
    this.removing = e, this.state.requestedFontId === e && this.seq++, this.patch({ txStatus: { status: "deleting", fontId: e } });
    try {
      const s = await this.store.connection(t);
      if (!this.key()) return y("typography", "stale_expired");
      if (await s.remove(t, e), !this.key()) return y("typography", "stale_expired");
      this.listing++;
      const r = this.state.appliedFontId === e;
      r && (this.seq++, this.drop());
      const i = r ? null : this.state.appliedFontId;
      return this.patch(
        {
          fonts: this.state.fonts.filter((n) => n.id !== e),
          txStatus: { status: "succeeded", action: "delete", fontId: e },
          ...r || this.state.requestedFontId === e ? {
            appliedFontId: i,
            requestedFontId: i,
            registrationError: null,
            registrationStatus: i ? "registered" : "unselected"
          } : {}
        },
        r
      ), V;
    } catch (s) {
      return this.key() && this.patch({
        txStatus: { status: "failed", action: "delete", error: O("typography", pe(s)) },
        ...this.state.requestedFontId === e ? {
          requestedFontId: this.state.appliedFontId,
          registrationStatus: this.face ? "registered" : "unselected"
        } : {}
      }), y("typography", pe(s));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = !0, this.seq++, this.drop(), this.store.destroy();
  }
}
function Et() {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate()
  };
}
function Mt(a) {
  return /backup|snapshot/i.test(a) ? "suspected_snapshot_or_backup" : /draft|temp/i.test(a) ? "suspected_draft_or_temp" : /theme|css/i.test(a) ? "suspected_theme_or_style" : /debug|log/i.test(a) ? "suspected_log_or_debug" : /extension|plugin/i.test(a) ? "suspected_extension_data" : /^sillytavern/i.test(a) ? "suspected_native_core" : "suspected_unknown";
}
class Ct {
  constructor(e, t) {
    this.access = e, this.publish = t;
  }
  serial = 0;
  items = [];
  state = {
    origin: null,
    scopeKnown: !1,
    scopeNote: ye.storageScopeNote,
    searchQuery: "",
    scanStatus: "idle",
    scanGeneration: 0,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: "unavailable", error: O("cleaner", "unsupported") },
    siteEstimateMetric: { status: "unavailable" }
  };
  search(e) {
    if (typeof e != "string") return;
    const t = e.toLowerCase();
    this.state = {
      ...this.state,
      searchQuery: e,
      filteredItems: this.items.filter((s) => s.key.toLowerCase().includes(t))
    }, this.publish();
  }
  async scan() {
    const e = ++this.serial;
    if (this.items = [], this.state = {
      ...this.state,
      scanGeneration: e,
      scanStatus: "scanning",
      filteredItems: [],
      totalItemsCount: null,
      lastError: null
    }, this.publish(), e !== this.serial) return y("cleaner", "stale_expired");
    const t = [];
    let s = null, r, i = { status: "unavailable" };
    try {
      s = this.access.origin();
      const n = this.access.storage(), c = n.length;
      let u = 0;
      for (let l = 0; l < c; l++) {
        if (l > 0 && l % 100 === 0 && await new Promise((k) => setTimeout(k, 0)), e !== this.serial) return y("cleaner", "stale_expired");
        const w = n.key(l);
        if (w === null) throw Error();
        const b = n.getItem(w);
        if (b === null) throw Error();
        const _ = 2 * (w.length + b.length);
        u += _, t.push({ key: w, approxTextBytes: _, suspectedCategory: Mt(w) });
      }
      r = { status: "ready", keyCount: c, approxTextBytes: u };
    } catch {
      r = { status: "error", error: O("cleaner", "access_denied") };
    }
    try {
      const n = await this.access.estimate?.();
      n && typeof n.usage == "number" && Number.isFinite(n.usage) && n.usage >= 0 && (i = {
        status: "ready",
        usageBytes: n.usage,
        quotaBytes: typeof n.quota == "number" ? n.quota : null
      }), this.access.origin() !== s && (r = { status: "error", error: O("cleaner", "stale_expired") }, i = { status: "unavailable" }, s = null);
    } catch {
      i = { status: "unavailable" };
    }
    return this.serial !== e ? y("cleaner", "stale_expired") : (r.status === "ready" && (this.items = t), this.state = {
      ...this.state,
      origin: s,
      scopeKnown: !!s && s !== "null",
      scanStatus: r.status === "ready" ? "ready" : "error",
      scannedAtMs: r.status === "ready" ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: r,
      siteEstimateMetric: i,
      lastError: r.status === "ready" ? null : r.error,
      totalItemsCount: r.status === "ready" ? t.length : null
    }, this.search(this.state.searchQuery), r.status === "ready" ? V : y("cleaner", "access_denied"));
  }
  destroy() {
    this.serial++, this.items = [];
  }
}
let je = 0;
function It(a = {}) {
  let e = ++je, t = 0, s, r = Ae, i = !1, n = !1, c = !1;
  const u = /* @__PURE__ */ new Set(), l = [];
  function w(o) {
    if (s = et(o), !i) {
      if (n) {
        c = !0;
        return;
      }
      n = !0;
      try {
        for (let g = 0; g < 2; g++) {
          c = !1;
          for (const T of [...u]) {
            if (i) break;
            u.has(T) && $(() => T(s), void 0);
          }
          if (!c) break;
        }
      } finally {
        n = !1;
      }
    }
  }
  const b = () => ({ revision: ++t, instanceGeneration: e });
  function _(o, g = null, T = Ae, G = "loaded_from_host") {
    e = ++je, r = T, _e(l), w(
      o === "url_forced_safe" ? { ...b(), mode: o, urlForcedSafe: !0, error: g } : o === "persisted_safe" ? { ...b(), mode: o, urlForcedSafe: !1, error: g, persistenceStatus: G } : { ...b(), mode: o, urlForcedSafe: !1, error: g }
    );
  }
  function k() {
    i || (i = !0, u.clear(), _("destroyed"));
  }
  const x = {
    get mode() {
      return s.mode;
    },
    get actions() {
      return r;
    },
    getState: () => s,
    subscribe(o) {
      if (!i) {
        if (r.kind === "business" && !n && r.refreshContextSnapshot(), i) return () => u.delete(o);
        u.add(o), $(() => o(s), void 0);
      }
      return () => {
        u.delete(o);
      };
    },
    destroy: k
  };
  if (Pe(a.search ?? "") || Pe(globalThis.location?.search ?? ""))
    return _("url_forced_safe"), x;
  const m = new Qe(a.host ?? Ue(), a.document ?? document), h = m.settings();
  if (h.status !== "known_writable")
    return _(
      "config_safe",
      h.status === "unreadable_readonly" ? h.error : O("config", "config_unknown_version")
    ), x;
  if (h.preferences.persistedSafeMode)
    return I(), x;
  function I(o = null, g = "loaded_from_host") {
    if (i) return;
    const T = Object.freeze({
      kind: "persisted_recovery",
      getRecoveryInstructions: () => "仅可退出持久直通，退出后请重载页面。",
      async exitAndReloadRequired() {
        const G = (fe = !1) => ({
          ...fe ? y("runtime", "stale_expired") : y("config", "access_denied"),
          persistenceStatus: "save_rejected_page_only"
        });
        if (i || T !== r) return G(!0);
        const Q = m.settings();
        if (Q.status !== "known_writable") return G();
        const de = await m.save({ ...Q.preferences, persistedSafeMode: !1 });
        return i || T !== r ? G(!0) : de ? { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" } : G();
      }
    });
    _("persisted_safe", o, T, g);
  }
  const W = m.nextSettings();
  if (!W)
    return _("config_safe", O("config", "config_unknown_version")), x;
  const z = e;
  let M = h;
  const P = () => M.preferences, X = new dt(a.requestFrame), F = Je(m.doc), Z = () => !i && e === z, H = m.account();
  function v() {
    return Z() ? ee(m.account()) !== ee(H) ? (_("config_safe", O("account", "stale_expired")), !1) : !0 : !1;
  }
  m.start();
  const te = new De(a.requestFrame), se = new We(), D = ct(m, z, W, se, te, v, f);
  let ie = !1, oe = 0;
  const R = new Ct(a.storage ?? Et(), f), A = new kt(
    () => m.account(),
    a.decodeFont ?? xt(m.doc),
    a.openFonts ?? wt,
    P(),
    (o) => {
      Z() && (o && E.typographyChanged(), f());
    }
  ), E = new gt(
    m,
    X,
    () => ({ prefs: P(), applied: A.state.appliedFontId }),
    (o) => {
      Z() && (B = o.fluid, U = o.paragraphs, re = o.skipped, f());
    },
    (o) => d(!1, void 0, o),
    te,
    se
  );
  let B = E.initial(), U = 0, re = 0;
  const q = new $e(m, F, z, () => {
    Z() && (S.state.busy ? f() : S.page(S.state.page));
  }), S = new bt(
    () => m.view(),
    (o, g) => q.blocked(o, g),
    f,
    (o) => !!E.node(o)
  );
  function d(o = !0, g, T = !1) {
    if (!ie || !v()) return;
    const G = o && m.reconcileGeneration();
    G && D.refreshRendering();
    const Q = m.view();
    if (T || G || !Q.streaming && q.awaitingResume || !q.fresh(Q) || !S.fresh(Q)) {
      const de = g ?? S.state.page;
      q.invalidate(F.state.status === "in_flight"), S.clear(), E.changed(), Q.streaming ? f() : S.search(S.state.query, S.state.filter, de);
      return;
    }
    q.downgrade(Q) || s.mode === "normal" && s.context.commandStatus.status !== Q.command.status ? S.state.busy ? f() : S.refreshPermissions(Q) : S.refreshMounted();
  }
  function f() {
    if (!ie || !v()) return;
    const o = m.view();
    q.downgrade(o), w({
      ...b(),
      mode: "normal",
      urlForcedSafe: !1,
      preferences: M,
      account: H,
      fluidity: { ...B, hostTruncation: m.truncation(), perf: D.snapshot() },
      context: {
        session: o.session,
        keepRecentInput: q.raw,
        validKeepRecentN: q.n,
        commandStatus: o.command,
        eligibilityStats: q.stats,
        preview: q.preview,
        submission: q.submission,
        navigator: S.state
      },
      typography: { ...A.state, appliedParagraphCount: U, skippedMessageCount: re },
      cleaner: R.state
    });
  }
  const p = () => y("runtime", "stale_expired");
  let j = 0;
  async function L(o) {
    if (!v()) return p();
    const g = { ...P(), ...o }, T = P();
    if (!(M.status === "known_writable" && M.pageOnlyFallback) && Object.keys(o).every((fe) => T[fe] === g[fe])) return V;
    const G = ++j;
    M = {
      status: "known_writable",
      preferences: g,
      pageOnlyFallback: !1,
      lastSaveError: null
    }, g.fluidityEnabled !== B.userEnabled && (B = { ...B, userEnabled: g.fluidityEnabled }, E.fluidityChanged());
    const Q = m.save(g);
    (g.typographyEnabled !== A.state.userEnabled || g.lineHeight !== A.state.lineHeight || g.fontSizePx !== A.state.fontSizePx) && A.apply(g), f();
    const de = await Q;
    return !v() || G !== j ? p() : de ? V : (M = {
      status: "known_writable",
      preferences: g,
      pageOnlyFallback: !0,
      lastSaveError: O("config", "access_denied")
    }, f(), y("config", "access_denied"));
  }
  async function J(o) {
    if (!v()) return p();
    const g = ++oe, T = await A.select(o);
    return !v() || g !== oe ? p() : T.ok ? L({ selectedFontId: o }) : T;
  }
  const C = {
    kind: "business",
    ...D.actions,
    async setPersistedSafeMode(o) {
      if (!v()) return p();
      if (o !== !0) return y("config", "invalid_input");
      const g = m.save({ ...P(), persistedSafeMode: !0 });
      if (g === !1)
        return I(O("config", "access_denied"), "save_rejected_page_only"), y("config", "access_denied");
      I(null, "save_requested_debounced");
      const T = e, G = await g;
      return i || e !== T ? p() : G ? V : (I(O("config", "access_denied"), "save_rejected_page_only"), y("config", "access_denied"));
    },
    async resetOwnPreferences() {
      if (!v()) return p();
      oe++;
      const o = await L(Ze);
      if (!v()) return p();
      if (!o.ok && o.error.code !== "access_denied") return o;
      const g = await D.reset();
      return g.ok ? o : g;
    },
    setFluidityEnabled(o) {
      return typeof o == "boolean" ? L({ fluidityEnabled: o }) : Promise.resolve(y("fluidity", "invalid_input"));
    },
    refreshContextSnapshot() {
      d();
    },
    refreshHostTruncation() {
      d(), v() && (B = { ...B, hostTruncation: m.truncation() }, f());
    },
    setKeepRecentInput(o) {
      v() && typeof o == "string" && q.input(o);
    },
    openBatchHidePreview() {
      return d(!1), v() ? q.open() : p();
    },
    requestSingleHidePreview(o) {
      if (d(!1), !v()) return p();
      const g = m.view();
      return !o || g.session.kind !== "single" || g.session.loadEpoch !== o.chatLoadEpoch || !S.resolve(o.rowToken, o.originalIndex, g) ? y("context", "stale_expired") : q.open(o.originalIndex);
    },
    toggleBatchExcludeIndex(o) {
      return d(!1), v() ? q.exclude(o.previewRevision, o.originalIndex) : p();
    },
    cancelHidePreview(o) {
      v() && q.cancel(o);
    },
    async confirmHide(o) {
      if (d(!1), !v()) return p();
      const g = await q.submit(o);
      return v() ? g : p();
    },
    setNavigatorQuery(o) {
      v() && typeof o == "string" && o !== S.state.query && S.search(o);
    },
    setNavigatorFilter(o) {
      v() && (o === "all" || o === "hidden_or_system") && o !== S.state.filter && S.search(S.state.query, o);
    },
    setNavigatorPage(o) {
      !v() || !Number.isSafeInteger(o) || o < 1 || (d(!1, o), v() && !S.state.busy && o !== S.state.page && S.page(o));
    },
    async locateMountedMessage(o) {
      return !v() || o.queryGeneration !== S.state.queryGeneration || !S.state.items.some((g) => g.originalIndex === o.originalIndex) ? { ok: !0, data: { located: !1, reason: "stale" } } : E.locate(
        o,
        () => Z() && o.queryGeneration === S.state.queryGeneration && S.state.items.some((g) => g.originalIndex === o.originalIndex)
      );
    },
    async setTypographyEnabled(o) {
      if (!v()) return p();
      if (typeof o != "boolean") return y("typography", "invalid_input");
      const g = ++oe, T = await L({ typographyEnabled: o });
      return v() && g === oe && o && P().selectedFontId && await A.select(P().selectedFontId), T;
    },
    selectBodyFont: J,
    setFontSizePx(o) {
      return o === null || Ie(o, N.fontSizeMinPx, N.fontSizeMaxPx) ? L({ fontSizePx: o }) : Promise.resolve(y("typography", "invalid_input"));
    },
    setLineHeight(o) {
      return o === null || Ie(o, N.lineHeightMin, N.lineHeightMax) ? L({ lineHeight: o }) : Promise.resolve(y("typography", "invalid_input"));
    },
    resetTypographyStyle: () => L({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(o) {
      return v() ? A.upload(o) : p();
    },
    async deleteLocalFont(o) {
      if (!v()) return p();
      const g = await A.remove(o);
      return g.ok && v() && P().selectedFontId === o ? L({ selectedFontId: null }) : g;
    },
    async rescanStorageCheckup() {
      return v() ? R.scan() : p();
    },
    setStorageSearchQuery(o) {
      v() && o !== R.state.searchQuery && R.search(o);
    }
  };
  r = Object.freeze(C), l.push(
    () => X.destroy(),
    () => se.destroy(),
    () => te.destroy(),
    () => q.destroy(),
    () => S.destroy(),
    () => R.destroy(),
    () => A.destroy(),
    () => E.destroy(),
    () => D.destroy(),
    F.listen(() => {
      Z() && (F.state.status !== "idle" && q.invalidate(), S.clear(), E.changed(), m.view().streaming || S.search(), f());
    })
  ), ie = !0, f(), l.push(
    m.observe((o) => {
      if (v()) {
        if (o === "session" || o === "loaded" || o === "account" ? D.onSession() : o !== "layout" && D.refreshRendering(), o === "layout") {
          S.refreshMounted(), E.schedule();
          return;
        }
        X.invalidate("chat"), q.invalidate(), S.clear(), E.changed(), m.view().streaming || S.search(o === "session" ? "" : S.state.query), f();
      }
    })
  ), E.start();
  let K = ge(m.doc);
  function Y() {
    if (!v()) return;
    ne(), ne = ze(m.doc, Y);
    const o = ge(m.doc);
    o !== K && (K = o, te.invalidate(), E.changed(), d(!1)), D.refresh(), f();
  }
  let ne = ze(m.doc, Y);
  return l.push(() => ne()), D.refresh(), m.view().streaming || S.search(), A.list(), P().typographyEnabled && P().selectedFontId && A.select(P().selectedFontId), x;
}
const Lt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createController: It
}, Symbol.toStringTag, { value: "Module" }));
export {
  Lt as c,
  ke as f
};
