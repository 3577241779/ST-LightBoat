import { c as X, i as Be, e as _t, s as Ze, f as kt, g as Fe, h as Xe, r as St, j as Ie, S as xt, d as Et, p as Ct, H as Mt, k as Ye, l as It } from "./stHost-ReK3XTPO.js";
import { b as et, c as ve, u as At, a as qt, w as tt } from "./roots-sY3G9w5n.js";
import { d as H, a as Q, f as v, r as Se, e as j, b as Re, i as Pt } from "./results-Dtife7gz.js";
import { a as st, k as zt, f as Ft, b as Nt, t as Tt } from "./nextPreferences-ukoG65SH.js";
import { L as _e, a as B } from "./contract-Chm80AUm.js";
import { f as it, r as rt } from "./index-DPx1W9GH.js";
const nt = [
  "history",
  "truncation",
  "stream",
  "cards",
  "effects"
];
function Ot(n, e) {
  if (!e.account) return "unverified_account";
  if (n === "truncation") return e.controls ? null : "unsupported";
  if (!e.loaded) return "loading_chat";
  if (!e.mounted) return "ambiguous_root";
  if (n === "stream" || n === "history") {
    if (!e.unique) return "ambiguous_root";
    if (e.competing) return "owner_conflict";
    if (!e[n]) return "unsupported";
  }
  return null;
}
function Lt(n, e, s) {
  return {
    history: e || n.autoHistory,
    truncation: s,
    stream: n.streamGuard,
    cards: n.coverCards,
    effects: n.foldCode || n.reduceBlur || n.reduceShadows
  };
}
class Ue {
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
    const s = new Ue(e);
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
class Bt {
  constructor(e, s = () => {
  }) {
    this.notify = s;
    for (const i of e) {
      if (this.defs.has(i.id)) throw Error("duplicate module");
      this.defs.set(i.id, { ...i, dependencies: [...i.dependencies ?? []] });
    }
    const t = /* @__PURE__ */ new Set(), r = (i) => {
      if (this.order.includes(i)) return;
      if (t.has(i)) throw Error("cyclic dependency");
      const a = this.defs.get(i);
      if (!a) throw Error("missing dependency");
      t.add(i), a.dependencies?.forEach(r), t.delete(i), this.order.push(i);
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
    const i = t.scope.close().then((a) => {
      this.draining.delete(i), a || this.unsafe.add(e), s && this.failed.set(e, t.request), this.slots.has(e) || (!a || s ? this.set(e, "faulted", a ? "mount_failed" : "cleanup_failed") : this.set(e, "off"));
    });
    this.draining.add(i), this.set(e, "draining");
  }
  /** 同一请求复用同一不可变 stamp。替换只撤失效子图，不把主题更新变成整页重挂。 */
  reconcile(e) {
    if (this.dead) return this.chain;
    const s = new Map(e);
    for (const [i, a] of s) {
      const c = this.defs.get(i);
      if (!c) throw Error("unknown module");
      for (const u of c.dependencies ?? [])
        s.has(u) || s.set(u, this.target.get(u) ?? a);
    }
    this.target = s;
    const t = /* @__PURE__ */ new Set();
    for (const i of this.order)
      (this.slots.get(i)?.request !== s.get(i) || this.defs.get(i)?.dependencies?.some((a) => t.has(a))) && t.add(i);
    for (const i of [...this.order].reverse())
      t.has(i) && this.drain(i), s.has(i) || this.failed.delete(i), !s.has(i) && this.phase(i) === "faulted" && this.set(i, "off");
    const r = async () => {
      await Promise.all(this.draining);
      for (const i of this.order) {
        if (this.dead || s !== this.target) return;
        const a = s.get(i);
        if (!a || this.slots.has(i)) continue;
        if (this.unsafe.has(i)) {
          this.set(i, "faulted", "cleanup_failed");
          continue;
        }
        if (this.failed.get(i) === a) {
          this.set(i, "faulted", "mount_failed");
          continue;
        }
        this.failed.delete(i);
        const c = this.defs.get(i);
        if (c.dependencies?.some((g) => this.phase(g) !== "active")) {
          this.set(i, "faulted", "dependency");
          continue;
        }
        const u = new Ue({ ...a, moduleEpoch: ++this.serial }), l = { scope: u, request: a };
        this.slots.set(i, l);
        const p = () => !this.dead && !u.signal.aborted && this.slots.get(i) === l && this.target.get(i) === a;
        try {
          if (this.set(i, "loading"), !p()) continue;
          const g = await c.load();
          if (!p() || (this.set(i, "mounting"), !p())) continue;
          await g(u), p() && this.set(i, "active");
        } catch {
          p() && this.drain(i, !0);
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
const me = { requested: !1, phase: "off", reason: null }, ye = {
  history: { phase: "idle", reason: null, loaded: 0, batch: 0 },
  truncation: { phase: "idle", reason: null, previous: null, applied: null, revision: 0 },
  stream: { active: !1, reading: !1, showFollow: !1, leased: !1, blockedWrites: 0, reason: null },
  cards: { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0, reason: null },
  effects: { folded: 0, blur: !1, shadows: !1, reason: null }
};
function Rt(n, e, s, t, r, i, a) {
  const c = n.doc, u = X(n.account());
  let l = s, p = 0, g = 0, m = !1, w = !1, k = !1, y = !1, f = !1, C = "loaded_from_host", N = {
    history: me,
    truncation: me,
    stream: me,
    cards: me,
    effects: me
  }, M = ye;
  const E = {}, z = /* @__PURE__ */ new Map();
  let Y = null;
  const q = () => !m && i() && !!u && u === X(n.account()), Z = () => ({ preferences: l, persistenceStatus: C, modules: N, ...M });
  function R(d, h) {
    const S = N[d];
    S.phase === h.phase && S.requested === h.requested && S.reason === h.reason || (N = { ...N, [d]: h });
  }
  function _(d, h, S) {
    return {
      id: d,
      load: async () => {
        const A = n.sessionGuard(), x = await h();
        return (J) => {
          const { stamp: I } = J, $ = () => !J.signal.aborted && q() && (d === "truncation" || n.loadEpoch === I.loadEpoch && A());
          if (!$()) throw Error("stale");
          const ae = x(
            S({
              stamp: I,
              valid: $,
              emit: (le) => {
                $() && (M = { ...M, [d]: { ...le } }, a());
              }
            })
          );
          J.defer(() => (E[d] === ae && delete E[d], ae.dispose())), $() && (E[d] = ae);
        };
      }
    };
  }
  const se = () => At(c, n.chatElement), ie = () => ve(c), D = () => n.generating(), re = new Bt(
    [
      _(
        "history",
        async () => (await import("./historyBridge-BDAysthl.js")).mountHistory,
        (d) => ({
          ...d,
          document: c,
          root: se,
          canLoad: () => n.canPrepend(),
          auto: l.autoHistory,
          pageSize: () => {
            const h = n.truncation();
            return h.status === "paginated" ? Math.min(h.count, 1e3) : 30;
          },
          message: (h) => n.context().chat?.[h],
          more: n.more,
          arbiter: r
        })
      ),
      _(
        "truncation",
        async () => (await import("./truncationBridge-ppLNexzv.js")).mountTruncation,
        (d) => ({
          ...d,
          document: c,
          account: u ?? "",
          read: () => n.context().powerUserSettings?.chat_truncation,
          // dispose 在 Scope 先行撤权后仍可归还同账户、同实例、归属明确的写值。
          valid: () => !!u && u === X(n.account())
        })
      ),
      _(
        "stream",
        async () => (await import("./streamingBridge-DWhUfGxV.js")).mountStream,
        (d) => ({
          ...d,
          document: c,
          root: se,
          hub: t,
          arbiter: r,
          generating: D,
          enhanced: !0,
          context: () => n.context(),
          loadEpoch: () => n.loadEpoch,
          processor: () => n.processor,
          chatElement: () => n.chatElement
        })
      ),
      _(
        "cards",
        async () => (await import("./cardBridge-BO4ji1Hx.js")).mountCards,
        (d) => ({
          ...d,
          document: c,
          root: ie,
          hub: t,
          generating: D,
          chat: () => n.context().chat ?? [],
          keep: l.keep,
          cooperate: l.cooperate,
          releaseMedia: l.releaseMedia
        })
      ),
      _(
        "effects",
        async () => (await import("./effectsBridge-a68xKW_p.js")).mountEffects,
        (d) => ({
          ...d,
          document: c,
          root: ie,
          hub: t,
          generating: D,
          foldCode: l.foldCode,
          reduceBlur: l.reduceBlur,
          reduceShadows: l.reduceShadows
        })
      )
    ],
    (d, h, S) => {
      if (m) return;
      const A = N[d];
      R(d, { ...A, phase: h, reason: S ?? (h === "active" ? null : A.reason) }), (h === "draining" || h === "off" || h === "faulted") && (d === "history" && !l.autoHistory && M.history.phase !== "loading" || d === "truncation" && M.truncation.phase === "released" || (M = { ...M, [d]: ye[d] })), a();
    }
  );
  function ce() {
    const d = n.context(), h = ie();
    return {
      account: !!u && u === X(n.account()),
      loaded: n.loaded(),
      mounted: !!h,
      unique: !!se(),
      competing: !!h?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor") || !!(c.defaultView && Reflect.get(c.defaultView, "__stChatRenderOptimizerLoaded")),
      history: !!n.more,
      stream: !!d.eventSource && !!d.eventTypes?.STREAM_TOKEN_RECEIVED && !!d.eventTypes.GENERATION_STARTED,
      controls: !!et(c, "chat_truncation") && !!et(c, "chat_truncation_counter")
    };
  }
  function K(d = []) {
    if (m || !i()) return Promise.resolve();
    const h = Lt(l, w, k), S = nt.some((I) => h[I]), A = S ? ce() : null, x = S ? ie() : null, J = x !== Y;
    Y = x;
    for (const I of nt) {
      const $ = re.phase(I) === "faulted" ? N[I].reason : null, ae = h[I] && A ? Ot(I, A) : null;
      if (R(I, {
        requested: h[I],
        phase: re.phase(I),
        reason: ae ?? (h[I] ? $ : null)
      }), !h[I] || ae) {
        z.delete(I);
        continue;
      }
      const le = I === "truncation" ? 0 : n.loadEpoch;
      (d.includes(I) || z.get(I)?.loadEpoch !== le || I !== "truncation" && J) && z.set(
        I,
        Object.freeze({
          documentEpoch: e,
          accountEpoch: e,
          loadEpoch: le,
          moduleEpoch: 0,
          configRev: p
        })
      );
    }
    return re.reconcile(z);
  }
  function V() {
    const d = n.settings();
    return q() && d.status === "known_writable" && !d.preferences.persistedSafeMode && !!n.nextSettings();
  }
  const P = () => v("runtime", "stale_expired"), L = () => v("fluidity", "invalid_input"), T = () => v("fluidity", "unsupported");
  async function W(d) {
    if (!i() || m) return P();
    if (!V()) return v("config", "access_denied");
    const h = l, S = [];
    if (h.autoHistory !== d.autoHistory && S.push("history"), (h.keep !== d.keep || h.cooperate !== d.cooperate || h.releaseMedia !== d.releaseMedia) && S.push("cards"), (h.foldCode !== d.foldCode || h.reduceBlur !== d.reduceBlur || h.reduceShadows !== d.reduceShadows) && S.push("effects"), Object.keys(d).every(($) => Reflect.get(h, $) === Reflect.get(d, $)) && C !== "save_rejected_page_only")
      return H;
    l = Object.freeze(d);
    const A = ++p, x = n.saveNext(d);
    C = "save_requested_debounced";
    const J = K(S);
    a();
    const [I] = await Promise.all([x, J]);
    return !q() || A !== p ? P() : I ? H : (C = "save_rejected_page_only", a(), v("config", "access_denied"));
  }
  const pe = {
    async setThemeMode(d) {
      return Tt(d) ? W({ ...l, themeMode: d }) : L();
    },
    async setPerfPreset(d) {
      if (!Nt(d)) return L();
      const h = d !== "conservative", S = d === "aggressive";
      return W({
        ...st,
        keep: l.keep,
        themeMode: l.themeMode,
        perfPreset: d,
        streamGuard: h,
        coverCards: h,
        cooperate: S,
        autoHistory: S,
        foldCode: S,
        reduceBlur: S,
        reduceShadows: S
      });
    },
    async setPerfFeature(d, h) {
      if (!Ft(d) || typeof h != "boolean") return L();
      if (d === "coverCards" && h && l.perfPreset === "conservative" || (d === "cooperate" || d === "releaseMedia") && h && (!l.coverCards || l.perfPreset !== "aggressive"))
        return T();
      const S = { ...l, [d]: h };
      return W(S.coverCards ? S : { ...S, cooperate: !1, releaseMedia: !1 });
    },
    async setCardKeep(d) {
      return zt(d) ? W({ ...l, keep: d }) : L();
    },
    async loadMoreHistory(d) {
      if (!q()) return P();
      if (!Number.isSafeInteger(d) || d < 1 || d > 1e3) return L();
      if (!V()) return v("config", "access_denied");
      if (y) return v("fluidity", "busy");
      y = !0;
      const h = n.loadEpoch, S = ++g;
      w = !0;
      try {
        if (await K(), !q() || S !== g || h !== n.loadEpoch || !V()) return P();
        if (!E.history) {
          const x = N.history.reason, J = x === "owner_conflict" ? "owner_conflict" : x === "loading_chat" ? "stale" : "unsupported";
          return M = { ...M, history: { ...ye.history, phase: "blocked", reason: J } }, T();
        }
        const A = await E.history.loadMore(d);
        return !q() || S !== g || h !== n.loadEpoch ? P() : A ? H : T();
      } finally {
        y = !1, w = !1, m || (K(), a());
      }
    },
    async applyHostTruncation(d) {
      if (!q()) return P();
      if (!Number.isSafeInteger(d) || d < 1 || d > 1e3) return L();
      if (!V()) return v("config", "access_denied");
      if (f) return v("fluidity", "busy");
      const h = ++ne;
      f = !0;
      try {
        if (k = !0, await K(), !q() || h !== ne) return P();
        if (!V())
          return k = M.truncation.phase === "owned", P();
        if (!E.truncation)
          return k = !1, M = {
            ...M,
            truncation: { ...ye.truncation, phase: "blocked", reason: "unsupported" }
          }, K(), a(), T();
        const S = E.truncation.apply(d);
        return !S && M.truncation.phase === "blocked" && (k = !1), !q() || h !== ne ? P() : S ? H : T();
      } finally {
        f = !1;
      }
    },
    async releaseHostTruncation() {
      if (!q()) return P();
      if (f) return v("fluidity", "busy");
      const d = ++ne, h = E.truncation?.release(), S = M.truncation.reason;
      return k = !1, await K(), !q() || d !== ne ? P() : (a(), h ? H : S === "external" || S === "owner_conflict" ? v("fluidity", "ownership_conflict") : S === "host_error" ? v("fluidity", "restore_failed") : T());
    },
    followChat() {
      return !q() || !V() ? P() : Q(() => E.stream?.follow(), !1) ? H : T();
    }
  };
  let ne = 0;
  return {
    snapshot: Z,
    actions: pe,
    refresh: K,
    refreshRendering() {
      q() && (Q(() => E.cards?.refresh(), void 0), Q(() => E.effects?.refresh(), void 0));
    },
    onSession() {
      ++g, M = { ...M, history: ye.history }, r.invalidate(), K(["history", "cards", "effects", "stream"]);
    },
    async reset() {
      if (!q()) return P();
      if (f) return v("fluidity", "busy");
      const d = k ? await pe.releaseHostTruncation() : H;
      if (!q() || k || !d.ok && d.error.code === "stale_expired") return P();
      const h = await W({ ...st });
      return d.ok ? h : d;
    },
    destroy() {
      m = !0, z.clear(), re.destroy();
    }
  };
}
const at = () => {
};
function Ht(n, e) {
  if (n.type === "attributes") {
    const s = n.target;
    return (n.attributeName === "is_system" || n.attributeName === "mesid") && s instanceof Element && s.parentNode === e && s.matches(".mes") && n.oldValue !== s.getAttribute(n.attributeName);
  }
  return n.target === e && ([...n.removedNodes].some((s) => s instanceof Element) || [...n.addedNodes].some((s) => s instanceof Element && s.matches(".mes")));
}
class mt {
  groups = /* @__PURE__ */ new Map();
  sizes = /* @__PURE__ */ new Map();
  ro;
  dead = !1;
  watch(e, s, t) {
    if (this.dead || e.id !== "chat" || !e.isConnected || e.closest("#bg_tabs,template") || e === e.ownerDocument.body || e === e.ownerDocument.documentElement || typeof MutationObserver > "u")
      return at;
    const r = this.groups.get(e) ?? /* @__PURE__ */ new Map();
    let i = r.get(s);
    if (!i) {
      const c = /* @__PURE__ */ new Set(), u = new MutationObserver((p) => {
        if (this.dead) return;
        const g = s === "classification" ? p.filter((m) => Ht(m, e)) : p;
        if (g.length)
          for (const m of [...c]) c.has(m) && Q(() => m(g), void 0);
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
      u.observe(e, l), i = { observer: u, listeners: c }, r.set(s, i), this.groups.set(e, r);
    }
    const a = (c) => t(c);
    return i.listeners.add(a), () => {
      !i.listeners.delete(a) || i.listeners.size || (i.observer.disconnect(), r.delete(s), r.size || this.groups.delete(e));
    };
  }
  measure(e, s) {
    if (this.dead || typeof ResizeObserver > "u" || !e.isConnected || e.closest("#bg_tabs,template") || !e.closest("#chat"))
      return at;
    if (!this.ro) {
      const i = new ResizeObserver((a) => {
        if (!(this.dead || this.ro !== i))
          for (const c of a) {
            const u = this.sizes.get(c.target);
            if (u)
              for (const l of [...u]) u.has(l) && Q(() => l(c), void 0);
          }
      });
      this.ro = i;
    }
    let t = this.sizes.get(e);
    t || (this.ro.observe(e, { box: "border-box" }), t = /* @__PURE__ */ new Set(), this.sizes.set(e, t));
    const r = (i) => s(i);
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
const Je = (n) => {
  if (typeof requestAnimationFrame == "function") {
    const s = requestAnimationFrame(n);
    return () => cancelAnimationFrame(s);
  }
  const e = setTimeout(n, 16);
  return () => clearTimeout(e);
};
function ot(n) {
  const e = [];
  for (const s of n)
    try {
      s.valid() && e.push({ valid: s.valid, run: s.run() });
    } catch {
    }
  return e;
}
class jt {
  constructor(e = Je) {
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
  schedule(e, s, t, r, i) {
    if (this.dead) return;
    const { module: a, phase: c, resource: u } = typeof e == "string" ? { module: "v1", phase: "frame", resource: e } : e, l = JSON.stringify([a, c, u, s, this.versions[s]]);
    this.jobs.set(l, {
      valid: this.current(s),
      read: () => {
        const p = t();
        return () => {
          const g = r(p);
          return () => {
            i(g);
          };
        };
      }
    }), this.cancel ??= this.request(() => {
      this.cancel = void 0;
      const p = Array.from(this.jobs.values(), ({ valid: g, read: m }) => ({ valid: g, run: m }));
      this.jobs.clear();
      for (const g of ot(ot(p)))
        try {
          g.valid() && g.run();
        } catch {
        }
    });
  }
  destroy() {
    this.dead = !0, this.cancel?.(), this.jobs.clear();
  }
}
class yt {
  constructor(e = Je) {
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
function ct(n) {
  const e = Se(n.extra) ? n.extra.display_text : void 0;
  return typeof e == "string" ? e : void 0;
}
function Dt(n, e) {
  return n?.render === e?.render && n?.theme === e?.theme && n?.fonts === e?.fonts && n?.layout === e?.layout;
}
class Vt {
  cache = /* @__PURE__ */ new WeakMap();
  nodes = /* @__PURE__ */ new WeakMap();
  serial = 0;
  put(e, s) {
    const {
      swipeKey: t,
      contentVersion: r,
      node: i,
      revision: a,
      containerWidthPx: c,
      heightPx: u
    } = s;
    if (!(u > 0 && Number.isFinite(u) && c > 0 && Number.isFinite(c)) || !(typeof t == "number" || typeof t == "string" || t === void 0) || typeof r != "string" || e.mes !== r || t !== e.swipe_id) {
      this.cache.delete(e);
      return;
    }
    const l = this.nodes.get(i) ?? ++this.serial;
    this.nodes.set(i, l);
    const g = this.valid(e, i, s.typographyVersion, a)?.samples.filter((m) => m.width !== c).slice(-1) ?? [];
    g.push({ width: c, height: u }), this.cache.set(e, {
      nodeToken: l,
      swipe: t,
      content: r,
      display: ct(e),
      typography: s.typographyVersion,
      revision: a && { ...a },
      samples: g
    });
  }
  valid(e, s, t, r) {
    const i = this.cache.get(e);
    return i && i.nodeToken === this.nodes.get(s) && i.swipe === e.swipe_id && i.content === e.mes && i.display === ct(e) && i.typography === t && Dt(i.revision, r) ? i : void 0;
  }
  lookup(e, s, t, r, i) {
    return this.valid(e, s, r, i)?.samples.find((a) => a.width === t)?.height ?? null;
  }
  reset() {
    this.cache = /* @__PURE__ */ new WeakMap(), this.nodes = /* @__PURE__ */ new WeakMap();
  }
}
const Wt = ".mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container", Gt = "iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])", Ne = "button,details,summary,a,[tabindex],[role],img,picture,pre,code";
function Ut(n, e, s, t, r, i) {
  const a = { reason: "unsupportedOrUnknown" }, c = { reason: "interactiveOrMedia" };
  if (e || n.matches(".editing, .mes_editing") || n.querySelector(".edit_textarea, [contenteditable=true]"))
    return { reason: "editingOrFocusedOrSelected" };
  if (s) return { reason: "foreignContainment" };
  const u = n.querySelectorAll(".mes_text"), l = u[0];
  if (!n.matches(".mes") || u.length !== 1 || !l || !l.textContent?.trim() || Array.from(l.attributes).some(
    (f) => f.name !== "class" && f.name !== "style" && !(f.name === "data-lb-height-src" && i?.(l))
  ) || Array.from(l.classList).some((f) => f !== "mes_text" && f !== "st-lightboat-cv-skip"))
    return a;
  if (l.parentElement?.parentElement !== n || !l.parentElement.matches("div.mes_block") || !l.matches("div.mes_text") || l.matches(Ne) || n.querySelector(Gt) || l.querySelector(Ne) || l.querySelector("input"))
    return c;
  const p = l.parentElement, g = (f) => !f.childElementCount && !f.textContent?.trim(), m = n.querySelectorAll("input"), w = n.querySelectorAll(".for_checkbox");
  if (m.length || w.length) {
    const f = m[0], C = w[0];
    if (m.length !== 1 || w.length !== 1 || !C || !f || C.parentElement !== n || !C.matches("div.for_checkbox") || !g(C) || C.nextElementSibling !== f || f.parentElement !== n || !f.matches('input.del_checkbox[type="checkbox"]') || f.checked || !r?.(f))
      return c;
  }
  for (const f of n.querySelectorAll("*")) {
    if (f.localName.includes("-") || f.shadowRoot || f.matches("[data-helper],[data-widget]"))
      return a;
    if (l.contains(f)) {
      if (f !== l && (!f.matches("p,br,em,strong,b,i,s,del") || f.attributes.length > 0 && !t?.(f)))
        return c;
      continue;
    }
    if (!f.matches("input,.for_checkbox")) {
      if (f.matches(".mes_file_wrapper")) {
        if (!f.matches("div") || f.parentElement !== p || !g(f) || f.matches(Ne))
          return c;
        continue;
      }
      if (f.matches(".swipe_left,.swipe_right")) {
        const C = f.parentElement;
        if (!f.matches("div") || !g(f) || f.hasAttribute("role") && f.getAttribute("role") !== "button" || (f.matches(".swipe_left") ? C !== n : !C?.matches("div.swipeRightBlock") || C.parentElement !== n))
          return c;
        continue;
      }
      if (f.matches("img") && !f.closest(".avatar,.mesAvatarWrapper") || f.matches("details") && !f.matches(".mes_reasoning_details") || f.matches(".mes_reasoning_details") && (f.hasAttribute("open") || f.querySelector(".mes_reasoning")?.textContent?.trim()) || f.matches(".mes_media_wrapper,.mes_img_container,.mes_reasoning") && (f.childElementCount || f.textContent?.trim()) || f.matches("button,a,[role=button]") && !f.closest(".mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock"))
        return c;
      if (!f.matches(Wt) && !f.closest(
        ".mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right"
      ))
        return a;
    }
  }
  const k = Array.from(l.children), y = k.length > 0 && k.every((f) => f.matches("p") && !f.childElementCount) && !Array.from(l.childNodes).some((f) => f.nodeType === 3 && f.textContent?.trim());
  return { body: l, paragraphs: y ? Array.from(l.querySelectorAll(":scope > p")) : [] };
}
const Te = "st-lightboat-cv-skip", lt = "st-lightboat-body-font";
class ut {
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
      if ([...t].every(([i, a]) => s[i] === a.mine)) return;
      this.release(e);
    }
    if (!e.isConnected || e.classList.contains(this.marker)) return;
    e.hasAttribute("style") || this.createdStyle.add(e), e.hasAttribute("class") || this.createdClass.add(e);
    const r = /* @__PURE__ */ new Map();
    for (const [i, a] of Object.entries(s)) {
      const c = e.style.getPropertyValue(i), u = e.style.getPropertyPriority(i);
      u || (e.style.setProperty(i, a), r.set(i, { before: c, priority: u, mine: e.style.getPropertyValue(i) }));
    }
    r.size && (this.owned.set(e, r), e.classList.add(this.marker), this.lastStyle.set(e, e.getAttribute("style")));
  }
  get size() {
    return this.owned.size;
  }
}
function ue(n, e) {
  const s = n.getSelection();
  if (!s || s.isCollapsed) return !1;
  if (!e) return !0;
  for (let t = 0; t < s.rangeCount; t++) if (s.getRangeAt(t).intersectsNode(e)) return !0;
  return !1;
}
const dt = 48, oe = "data-lb-height-src";
class Jt {
  constructor(e, s, t, r, i, a = new yt(), c = new mt()) {
    this.host = e, this.scheduler = s, this.layout = t, this.onStats = r, this.onClassification = i, this.arbiter = a, this.hub = c;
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
  ownedCv = new ut(Te);
  ownedFont = new ut(lt);
  heights = new Vt();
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
      hostTruncationGuide: _e.hostTruncationGuidePath,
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
    for (; s && e.size < B.tailProtectedMountedCount; )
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
        const i = r.target instanceof Element ? r.target.closest(".mes") : null;
        if (i && this.rows.has(i) && (this.withdraw(i), this.dirty.add(i)), s === "selectionchange") {
          if (ue(e))
            for (const a of this.bindings.keys()) ue(e, a) && this.withdraw(a);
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
      for (const i of r.removedNodes) i instanceof HTMLElement && this.forget(i);
      for (const i of r.addedNodes) i instanceof HTMLElement && this.index(i);
    }
    t && this.refreshTail(), this.onClassification(s), this.observingLayout && !this.suspended && this.enqueue();
  }
  updated(e) {
    if (this.dead || this.suspended) return;
    let s = !1;
    for (const t of e) {
      const r = t.target instanceof Element ? t.target : t.target.parentElement;
      if (!r || r === this.root || t.attributeName === "is_system" || t.attributeName === "mesid")
        continue;
      if (r instanceof HTMLElement && r.parentElement === this.root && t.attributeName === "class" && this.rows.has(r) !== r.matches(".mes[mesid]")) {
        this.forget(r), this.index(r), s = !0;
        continue;
      }
      if (t.attributeName === oe || t.attributeName === "style" && (this.ownedFont.ours(r) || this.ownedCv.ours(r) || !r.matches(".mes,.mes_text,.del_checkbox,.for_checkbox,p") || r instanceof HTMLElement && this.ownedCv.has(r) && r.style.contentVisibility === "auto" && !r.style.contain))
        continue;
      if (t.attributeName === "class") {
        const a = (c) => c.split(/\s+/).filter((u) => u && u !== Te && u !== lt).join(" ");
        if (a(t.oldValue ?? "") === a(r.getAttribute("class") ?? "")) continue;
      }
      let i = r;
      for (; i && i.parentElement !== this.root; ) i = i.parentElement;
      !(i instanceof HTMLElement) || !this.rows.has(i) || (this.withdraw(i), this.render.set(i, (this.render.get(i) ?? 0) + 1), this.dirty.add(i));
    }
    s && this.refreshTail(), (this.dirty.size || s) && this.enqueue();
  }
  disconnectLayout() {
    this.offLayout?.(), this.offLayout = void 0, this.offSize?.(), this.offSize = void 0, this.proximity?.disconnect(), this.proximity = void 0;
  }
  connect() {
    const e = ve(this.host.doc), { prefs: s } = this.layout(), t = s.typographyEnabled || s.fluidityEnabled;
    if (e === this.root && this.observingLayout === t) return;
    if (this.disconnectLayout(), this.reset(), e !== this.root && (this.offClassification?.(), this.offClassification = void 0, this.root = e, this.rows.clear(), this.byId.clear(), this.tail.clear(), e)) {
      for (const i of e.children) i instanceof HTMLElement && this.index(i);
      this.refreshTail(), this.offClassification = this.hub.watch(e, "classification", (i) => this.classify(i));
    }
    if (this.observingLayout = t, !e || !t) return;
    if (this.offLayout = this.hub.watch(e, "layout", (i) => this.updated(i)), typeof IntersectionObserver == "function") {
      const i = new IntersectionObserver(
        (a) => {
          if (!(this.dead || this.suspended || i !== this.proximity)) {
            for (const { target: c, isIntersecting: u } of a) {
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
  count(e, s) {
    e.reason ? this.reasons[e.reason] += s : this.eligible += s, e.font || (this.skipped += s);
  }
  withdraw(e) {
    const s = this.bindings.get(e);
    if (!s) return;
    this.bindings.delete(e), this.count(s.sample, -1), s.stop?.();
    const { body: t, paragraphs: r, heightSource: i } = s.sample;
    t && (this.proximity?.unobserve(t), this.near.delete(t), this.resized.delete(t), this.ownedCv.release(t), i && t.getAttribute(oe) === i && t.removeAttribute(oe));
    for (const a of r ?? []) this.ownedFont.release(a);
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
    const e = this.host.doc, s = [
      e.documentElement.className,
      e.body?.className,
      e.documentElement.getAttribute("style"),
      e.body?.getAttribute("style")
    ].join("\0"), t = qt(e, "custom-style")?.textContent ?? "";
    (this.themeStamp !== s || this.customCss !== t) && (this.themeStamp && this.arbiter.layout(), this.customCss = t, this.themeStamp = s, this.theme++), this.enqueue();
  }
  enqueue() {
    this.dead || this.disabled || this.scheduler.schedule(
      { module: "chatDom", phase: "layout", resource: "chat" },
      "node",
      () => Q(() => this.read(), null),
      (e) => e,
      (e) => {
        e && Q(() => (e(), !0), !1) || (this.disabled = !0, this.reset(), this.onStats({
          fluid: { ...this.initial(), disabledReason: j("fluidity", "unsupported") },
          paragraphs: 0,
          skipped: 0
        }));
      }
    );
  }
  candidates() {
    const e = /* @__PURE__ */ new Set();
    for (const s of this.dirty)
      if (this.dirty.delete(s), e.add(s), e.size === dt) break;
    for (; this.sweep && e.size < dt; ) {
      const s = this.sweep.next();
      if (s.done) {
        this.sweep = void 0;
        break;
      }
      e.add(s.value);
    }
    return e;
  }
  sample(e, s, t, r, i, a) {
    const c = Number(e.getAttribute("mesid"));
    if (!s || !Be(s).ordinary || this.node(c) !== e)
      return { reason: "unsupportedOrUnknown" };
    const u = e.querySelector(".mes_text"), l = this.host.doc, p = [e, u].some((R) => {
      if (!R) return !1;
      const _ = l.defaultView?.getComputedStyle(R);
      return !!(_?.contain && _.contain !== "none") || !!(_?.contentVisibility && _.contentVisibility !== "visible" && !this.ownedCv.has(R)) || R.classList.contains(Te) && !this.ownedCv.has(R);
    }), g = this.bindings.get(e)?.sample, m = Ut(
      e,
      e.contains(l.activeElement) || ue(l, e),
      p,
      (R) => this.ownedFont.ownsOnly(R),
      (R) => l.defaultView?.getComputedStyle(R).display === "none",
      (R) => R === g?.body && R.getAttribute(oe) === g.heightSource
    );
    if ("reason" in m) return m;
    const w = {
      body: m.body,
      paragraphs: m.paragraphs,
      ...r.typographyEnabled && Object.keys(i).length && m.paragraphs.length ? { font: i } : {}
    };
    if (this.tail.has(e)) return { ...w, reason: "tailProtected" };
    if (!r.fluidityEnabled || !a) return w;
    const k = m.body, y = k.getBoundingClientRect(), f = Math.max(250, t.height), C = t.height > 0 && this.near.get(k) !== !0 && (y.bottom < t.top - f || y.top > t.bottom + f), N = {
      render: this.render.get(e) ?? 0,
      fonts: this.fonts,
      theme: this.theme,
      layout: this.layoutEpoch
    }, M = this.resized.delete(k);
    let E = this.heights.lookup(s, k, y.width, this.version, N);
    const z = Number.isFinite(y.height) && y.height > 0 && Number.isFinite(y.width) && y.width > 0;
    M && !C && !this.ownedCv.has(k) && z && (E = y.height, this.heights.put(s, {
      node: k,
      swipeKey: s.swipe_id,
      contentVersion: s.mes,
      heightPx: E,
      containerWidthPx: y.width,
      typographyVersion: this.version,
      revision: N
    }));
    const Y = z ? E ?? y.height : null, q = E !== null ? "measured" : "estimated", Z = C && Y !== null;
    return {
      ...w,
      heightSource: q,
      observe: !E && (!C || !this.proximity),
      ...Z ? { target: { "content-visibility": "auto", "contain-intrinsic-height": "auto " + Y + "px" } } : {}
    };
  }
  apply(e, s) {
    const { body: t, paragraphs: r = [], heightSource: i } = s;
    let a = this.bindings.get(e);
    if (a && a.sample.body !== t && (this.withdraw(e), a = void 0), a) {
      this.count(a.sample, -1);
      for (const c of a.sample.paragraphs ?? []) r.includes(c) || this.ownedFont.release(c);
      t && !i && a.sample.heightSource === t.getAttribute(oe) && t.removeAttribute(oe), a.sample = s;
    } else
      a = { sample: s, stop: void 0 }, this.bindings.set(e, a), t && this.proximity?.observe(t);
    if (this.count(s, 1), !!t) {
      for (const c of r) this.ownedFont.update(c, s.font);
      this.ownedCv.update(t, s.target), i && t.getAttribute(oe) !== i && t.setAttribute(oe, i), s.observe && !a.stop ? a.stop = this.hub.measure(t, () => {
        this.dead || this.suspended || this.bindings.get(e) !== a || (this.resized.add(t), this.dirty.add(e), this.enqueue());
      }) : !s.observe && a.stop && (a.stop(), a.stop = void 0);
    }
  }
  read() {
    const e = this.host.view(), s = this.initial(), { prefs: t, applied: r } = this.layout(), i = this.root?.getBoundingClientRect(), a = !e.streaming && this.observingLayout && !!i && !_t(this.host.doc), c = {};
    r && (c["font-family"] = "st-lightboat-font-" + r), t.fontSizePx !== null && (c["font-size"] = t.fontSizePx + "px"), t.lineHeight !== null && (c["line-height"] = String(t.lineHeight));
    const u = /* @__PURE__ */ new Map();
    if (a)
      for (const l of this.candidates()) {
        if (l.parentElement !== this.root) continue;
        const p = Number(l.getAttribute("mesid"));
        u.set(l, this.sample(l, e.messages[p], i, t, c, s.browserSupported));
      }
    return () => {
      if (this.suspended = e.streaming, !a) this.reset();
      else
        for (const [l, p] of u)
          l.parentElement === this.root && l.isConnected && this.apply(l, p);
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
      }), a && (this.sweep || this.dirty.size) && this.enqueue();
    };
  }
  async locate(e, s) {
    this.cancelJump?.();
    const t = this.host.doc, r = e.originalIndex, i = this.node(r), a = this.host.view(), c = a.messages[r];
    return !c || a.session.kind === "none" || e.chatLoadEpoch !== a.session.loadEpoch ? { ok: !0, data: { located: !1, reason: "stale" } } : i ? ue(t) ? { ok: !0, data: { located: !1, reason: "cancelled_by_user" } } : new Promise((u) => {
      const l = this.arbiter.claim("locate");
      if (!l) return u({ ok: !0, data: { located: !1, reason: "stale" } });
      const p = [l.release], g = (w, k = "stale") => {
        Re(p), this.cancelJump = void 0, u({ ok: !0, data: w ? { located: w } : { located: w, reason: k } });
      }, m = () => g(!1);
      this.cancelJump = m;
      for (const w of ["wheel", "touchstart", "pointerdown", "keydown", "selectionchange"]) {
        const k = () => {
          (w !== "selectionchange" || ue(t)) && g(!1, "cancelled_by_user");
        };
        t.addEventListener(w, k, !0), p.push(() => t.removeEventListener(w, k, !0));
      }
      p.push(
        Je(() => {
          if (ue(t)) return g(!1, "cancelled_by_user");
          const w = this.host.view();
          if (!s() || !l.current() || w.session.kind === "none" || w.session.loadEpoch !== e.chatLoadEpoch || w.messages[r] !== c || !i.isConnected || this.node(r) !== i || ue(t))
            return m();
          g(
            Q(() => this.arbiter.write(() => i.scrollIntoView({ block: "center", behavior: "instant" })), !1)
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
    this.dead || (this.dead = !0, this.offClassification?.(), this.disconnectLayout(), Re(this.cleanup), this.reset(), this.rows.clear(), this.byId.clear(), this.tail.clear(), this.root = null);
  }
}
let Kt = 0;
class $t {
  constructor(e, s, t, r, i) {
    this.view = e, this.block = s, this.notify = t, this.mounted = r, this.canPin = i;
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
    pageSize: B.navigatorPageSize,
    totalMatched: 0,
    truncated: !1,
    busy: !1,
    items: [],
    error: null
  };
  resolve(e, s, t) {
    const r = this.rows.get(e), i = t.messages[s];
    return !!r && r.id === s && !!i && Ze(r.view, t) && kt(r.data, Fe(i));
  }
  clear() {
    this.serial = ++Kt, this.ids = [], this.rows.clear(), this.state = {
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
    const r = this.serial, i = this.view(), a = e.trim().toLowerCase();
    if (i.streaming) {
      this.state = { ...this.state, query: e, filter: s, page: 1 }, this.notify();
      return;
    }
    const c = /^\d+$/.test(a);
    this.state = { ...this.state, query: e, filter: s, page: 1, busy: !0 }, this.notify();
    const u = [];
    for (let l = i.messages.length - 1, p = 0; l >= 0; l--, p++) {
      if (p && p % B.searchChunkSize === 0 && await new Promise((k) => setTimeout(k, 0)), !this.active || r !== this.serial) return;
      const g = i.messages[l];
      if (!g) continue;
      const { ordinary: m, hidden: w } = Be(g);
      if (!(s === "hidden_or_system" && !w) && !(a && (c ? l !== Number(a) : !m || !String(g.mes).toLowerCase().includes(a))) && (u.push(l), u.length > B.searchMaxResults))
        break;
    }
    if (!(!this.active || r !== this.serial)) {
      if (!Ze(i, this.view())) {
        this.clear(), this.notify();
        return;
      }
      this.ids = u.slice(0, B.searchMaxResults), this.state = {
        ...this.state,
        busy: !1,
        totalMatched: this.ids.length,
        truncated: u.length > this.ids.length
      }, this.page(Math.min(t, Math.max(1, Math.ceil(this.ids.length / B.navigatorPageSize))));
    }
  }
  page(e) {
    if (!this.active || !Number.isSafeInteger(e) || e < 1 || e > Math.max(1, Math.ceil(this.ids.length / B.navigatorPageSize)))
      return;
    this.rows.clear();
    const s = this.view(), t = [];
    for (const r of this.ids.slice((e - 1) * B.navigatorPageSize, e * B.navigatorPageSize)) {
      const i = s.messages[r];
      if (!i) continue;
      const { ordinary: a, hidden: c } = Be(i), u = this.mounted(r);
      if (a) {
        const l = Symbol();
        this.rows.set(l, { id: r, data: Fe(i), view: s }), t.push({
          kind: "eligible_visible",
          originalIndex: r,
          rowToken: l,
          isMounted: u,
          authorName: typeof i.name == "string" ? Xe(i.name) : "",
          snippet: Xe(String(i.mes)),
          ...this.permission(r, s)
        });
      } else if (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) {
        const l = s.session.kind === "single" && St(s.messages, r) ? Symbol() : null;
        l && this.rows.set(l, { id: r, data: Fe(i), view: s }), t.push({
          ...l ? { restoreRowToken: l } : {},
          kind: "non_eligible_or_hidden",
          originalIndex: r,
          statusLabel: c ? "隐藏或系统" : "特殊或未知",
          isMounted: u,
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
function He(n) {
  return {
    id: n.id,
    displayName: n.displayName,
    format: n.format,
    sizeBytes: n.sizeBytes,
    createdAtMs: n.createdAtMs,
    internalFamily: "st-lightboat-font-" + n.id
  };
}
const de = "fonts";
function Qt(n) {
  function e(s, t) {
    return new Promise((r, i) => {
      const a = n.transaction(de, s);
      a.onabort = () => i(a.error ?? new Error("tx_aborted"));
      const c = t(a.objectStore(de));
      a.oncomplete = () => r(c.result);
    });
  }
  return {
    close: () => n.close(),
    async list(s) {
      return new Promise((t, r) => {
        const i = [], a = n.transaction(de, "readonly"), c = a.objectStore(de).index("account").openCursor(s);
        c.onsuccess = () => {
          const u = c.result;
          if (!u) return;
          const l = u.value;
          l.account === s && Ie(l.id) && typeof l.displayName == "string" && i.push(He(l)), u.continue();
        }, a.onabort = () => r(a.error), a.oncomplete = () => t(i);
      });
    },
    async get(s, t) {
      const r = await e("readonly", (i) => i.get([s, t]));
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
function Zt(n = indexedDB) {
  return new Promise((e, s) => {
    const t = n.open(_e.fontDbName, _e.fontDbVersion);
    let r = !1;
    t.onupgradeneeded = () => {
      if (r) {
        t.transaction?.abort();
        return;
      }
      t.result.createObjectStore(de, { keyPath: ["account", "id"] }).createIndex("account", "account");
    }, t.onblocked = () => {
      r = !0, s(new Error("blocked"));
    }, t.onerror = () => s(t.error), t.onsuccess = () => {
      const i = t.result;
      if (r || !i.objectStoreNames.contains(de)) {
        i.close(), s(new Error("ownership_conflict"));
        return;
      }
      i.onversionchange = () => i.close(), e(Qt(i));
    };
  });
}
class Xt {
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
function Yt(n) {
  const e = n.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  return !e || !B.fontAllowedExtensions.some((s) => s === "." + e) || !Number.isSafeInteger(n.size) || n.size < 4 || n.size > B.fontFileMaxBytes ? null : e;
}
function Ee(n) {
  return Se(n) && n.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
function es(n) {
  return async (e, s) => {
    const t = typeof s.arrayBuffer == "function" ? await s.arrayBuffer() : await new Response(s).arrayBuffer(), r = await new FontFace(e, t).load();
    return { add: () => n.fonts.add(r), remove: () => n.fonts.delete(r) };
  };
}
class ts {
  constructor(e, s, t, r, i) {
    this.account = e, this.decode = s, this.update = i;
    const a = e();
    this.store = new Xt(t, () => X(e())), this.state = {
      account: a,
      userEnabled: r.typographyEnabled,
      requestedFontId: null,
      appliedFontId: null,
      loadGeneration: 0,
      registrationStatus: "unselected",
      registrationError: null,
      txStatus: { status: "idle" },
      fontSizePx: r.fontSizePx,
      lineHeight: r.lineHeight,
      previewText: B.defaultPreviewText.slice(0, B.previewTextMaxChars),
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
    const e = X(this.state.account);
    return !this.dead && e && e === X(this.account()) ? e : null;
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
          const i = r.filter(
            (a) => Ie(a.id) && typeof a.displayName == "string" && B.fontAllowedExtensions.some((c) => c === "." + a.format) && Number.isSafeInteger(a.sizeBytes) && a.sizeBytes > 0 && a.sizeBytes <= B.fontFileMaxBytes && Number.isFinite(a.createdAtMs)
          ).map((a) => ({
            id: a.id,
            displayName: a.displayName.slice(0, 160),
            format: a.format,
            sizeBytes: a.sizeBytes,
            createdAtMs: a.createdAtMs,
            internalFamily: "st-lightboat-font-" + a.id
          }));
          this.patch({ fonts: i });
        }
      } catch (t) {
        this.key() && s === this.listing && this.patch({ registrationError: j("typography", Ee(t)) });
      }
  }
  drop() {
    this.face && Q(() => this.face?.remove(), void 0), this.face = null;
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
    if (!this.state.userEnabled) return v("typography", "access_denied");
    if (e === null)
      return this.seq++, this.drop(), this.patch(
        {
          appliedFontId: null,
          requestedFontId: null,
          registrationStatus: "unselected",
          registrationError: null
        },
        !0
      ), H;
    const s = this.key();
    if (!s || !Ie(e) || this.removing === e) return v("typography", "access_denied");
    const t = ++this.seq, r = () => t === this.seq && !!this.key();
    this.patch({ requestedFontId: e, registrationStatus: "loading", registrationError: null });
    let i = "file_missing";
    try {
      const a = await this.store.connection(s);
      if (!r()) return v("typography", "stale_expired");
      const c = await a.get(s, e);
      if (!r()) return v("typography", "stale_expired");
      if (!c || c.account !== s || c.id !== e || c.blob.size > B.fontFileMaxBytes) throw Error();
      i = "decode_failed";
      const u = await this.decode(He(c).internalFamily, c.blob);
      return r() ? (u.add(), this.drop(), this.face = u, this.patch({ appliedFontId: e, registrationStatus: "registered", registrationError: null }, !0), H) : v("typography", "stale_expired");
    } catch {
      return r() ? (this.patch({
        registrationStatus: i === "file_missing" ? "file_missing" : "load_failed",
        registrationError: j("typography", i)
      }), v("typography", i)) : v("typography", "stale_expired");
    }
  }
  busy() {
    return ["uploading", "deleting"].includes(this.state.txStatus.status);
  }
  async upload(e) {
    const s = this.key();
    if (!s) return v("typography", "access_denied");
    if (this.busy()) return v("typography", "busy");
    const t = e instanceof Blob && typeof e.name == "string" ? Yt(e) : null;
    if (!t) {
      const c = j("typography", "invalid_input");
      return this.patch({ txStatus: { status: "failed", action: "upload", error: c } }), { ok: !1, error: c };
    }
    const r = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (c) => c.toString(16).padStart(2, "0")
    ).join(""), i = {
      account: s,
      id: r,
      displayName: e.name.slice(0, 160),
      internalFamily: "st-lightboat-font-" + r,
      format: t,
      sizeBytes: e.size,
      createdAtMs: Date.now(),
      blob: e
    };
    this.patch({ txStatus: { status: "uploading", fileName: i.displayName } });
    let a = !0;
    try {
      await this.decode(i.internalFamily, e), a = !1;
      const c = await this.store.connection(s);
      if (!this.key()) return v("typography", "stale_expired");
      if (await c.add(i), !this.key()) return v("typography", "stale_expired");
      this.listing++;
      const u = He(i);
      return this.patch({
        fonts: [...this.state.fonts, u],
        txStatus: { status: "succeeded", action: "upload", fontId: r }
      }), { ok: !0, data: u };
    } catch (c) {
      const u = a ? "decode_failed" : Ee(c);
      return this.key() && this.patch({ txStatus: { status: "failed", action: "upload", error: j("typography", u) } }), v("typography", u);
    }
  }
  async remove(e) {
    const s = this.key();
    if (!s) return v("typography", "access_denied");
    if (this.busy()) return v("typography", "busy");
    if (!Ie(e) || !this.state.fonts.some((t) => t.id === e)) {
      const t = j("typography", "file_missing");
      return this.patch({ txStatus: { status: "failed", action: "delete", error: t } }), { ok: !1, error: t };
    }
    this.removing = e, this.state.requestedFontId === e && this.seq++, this.patch({ txStatus: { status: "deleting", fontId: e } });
    try {
      const t = await this.store.connection(s);
      if (!this.key()) return v("typography", "stale_expired");
      if (await t.remove(s, e), !this.key()) return v("typography", "stale_expired");
      this.listing++;
      const r = this.state.appliedFontId === e;
      r && (this.seq++, this.drop());
      const i = r ? null : this.state.appliedFontId;
      return this.patch(
        {
          fonts: this.state.fonts.filter((a) => a.id !== e),
          txStatus: { status: "succeeded", action: "delete", fontId: e },
          ...r || this.state.requestedFontId === e ? {
            appliedFontId: i,
            requestedFontId: i,
            registrationError: null,
            registrationStatus: i ? "registered" : "unselected"
          } : {}
        },
        r
      ), H;
    } catch (t) {
      return this.key() && this.patch({
        txStatus: { status: "failed", action: "delete", error: j("typography", Ee(t)) },
        ...this.state.requestedFontId === e ? {
          requestedFontId: this.state.appliedFontId,
          registrationStatus: this.face ? "registered" : "unselected"
        } : {}
      }), v("typography", Ee(t));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = !0, this.seq++, this.drop(), this.store.destroy();
  }
}
function ss() {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate()
  };
}
function fe(n) {
  return !n.trim() || n.length > 2048 || /[\u0000-\u001f\u007f]/.test(n) || /^(?:silly[_-]?tavern|st(?:$|[.:_-])|lightboat|__|alertregex_|alertwi_|assets_skipconfirm_|databank_sort|extensions?_sort|extension_update_nag|mediawarningshown:|personas_gridview|proxy_skipconfirm_|qr--|winavopened|world_info_sort_order)/i.test(
    n
  ) || /(?:_userInput|_perPage)$/i.test(n) || /^(?:language|eventTracing|trackDynamicTranslate|mancer_server|[l]?nav(?:lockon|opened)|regeneratewithctrlenter|selectednavtab|sendasnamelesswarningshown|storystringvalidationcache|settings|power_user|extension_settings|userInput|accountStorage|constructor|prototype)$/i.test(
    n
  ) || /(?:api[_-]?key|password|token|credential|secret|auth(?:orization)?[_.:-])/i.test(n);
}
function Ke(n) {
  return /backup|snapshot/i.test(n) ? "suspected_snapshot_or_backup" : /draft|temp/i.test(n) ? "suspected_draft_or_temp" : /theme|css/i.test(n) ? "suspected_theme_or_style" : /debug|log/i.test(n) ? "suspected_log_or_debug" : /extension|plugin/i.test(n) ? "suspected_extension_data" : /^sillytavern/i.test(n) ? "suspected_native_core" : "suspected_unknown";
}
class is {
  constructor(e, s) {
    this.access = e, this.publish = s;
  }
  serial = 0;
  signatures = /* @__PURE__ */ new Map();
  items = [];
  state = {
    origin: null,
    scopeKnown: !1,
    scopeNote: _e.storageScopeNote,
    searchQuery: "",
    scanStatus: "idle",
    scanGeneration: 0,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: "unavailable", error: j("cleaner", "unsupported") },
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
    }, this.publish(), e !== this.serial) return v("cleaner", "stale_expired");
    const s = [];
    let t = null, r, i = { status: "unavailable" };
    try {
      t = this.access.origin();
      const a = this.access.storage(), c = a.length;
      let u = 0;
      for (let l = 0; l < c; l++) {
        if (l > 0 && l % 100 === 0 && await new Promise((w) => setTimeout(w, 0)), e !== this.serial) return v("cleaner", "stale_expired");
        const p = a.key(l);
        if (p === null) throw Error();
        const g = a.getItem(p);
        if (g === null) throw Error();
        const m = 2 * (p.length + g.length);
        if (u += m, e !== this.serial) return v("cleaner", "stale_expired");
        this.signatures.set(p, this.signature(g)), s.push({
          key: p,
          protected: fe(p),
          approxTextBytes: m,
          suspectedCategory: Ke(p)
        });
      }
      r = { status: "ready", keyCount: c, approxTextBytes: u };
    } catch {
      r = { status: "error", error: j("cleaner", "access_denied") };
    }
    try {
      const a = await this.access.estimate?.();
      a && typeof a.usage == "number" && Number.isFinite(a.usage) && a.usage >= 0 && (i = {
        status: "ready",
        usageBytes: a.usage,
        quotaBytes: typeof a.quota == "number" ? a.quota : null
      }), this.access.origin() !== t && (r = { status: "error", error: j("cleaner", "stale_expired") }, i = { status: "unavailable" }, t = null);
    } catch {
      i = { status: "unavailable" };
    }
    return this.serial !== e ? v("cleaner", "stale_expired") : (r.status === "ready" && (this.items = s), this.state = {
      ...this.state,
      origin: t,
      scopeKnown: !!t && t !== "null",
      scanStatus: r.status === "ready" ? "ready" : "error",
      scannedAtMs: r.status === "ready" ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: r,
      siteEstimateMetric: i,
      lastError: r.status === "ready" ? null : r.error,
      totalItemsCount: r.status === "ready" ? s.length : null
    }, this.search(this.state.searchQuery), r.status === "ready" ? H : v("cleaner", "access_denied"));
  }
  destroy() {
    this.serial++, this.signatures.clear(), this.items = [];
  }
}
const rs = "st_lightboat_safevault", Oe = "entries", je = 16 * 1024 * 1024;
function ns(n) {
  const { id: e, key: s, category: t, origin: r, deletedAtMs: i, approxTextBytes: a, source: c } = n;
  return { id: e, key: s, category: t, origin: r, deletedAtMs: i, approxTextBytes: a, source: c };
}
function Pe(n) {
  return JSON.stringify([
    n.id,
    n.key,
    n.rawValue,
    n.category,
    n.origin,
    n.account,
    n.deletedAtMs,
    n.source,
    n.approxTextBytes
  ]);
}
function he(n) {
  return De(new TextEncoder().encode(n));
}
async function De(n) {
  const e = await crypto.subtle.digest("SHA-256", n);
  return Array.from(new Uint8Array(e), (s) => s.toString(16).padStart(2, "0")).join("");
}
async function Ve(n, e, s, t, r = Date.now()) {
  if (fe(e) || typeof s != "string") throw Error();
  const i = {
    account: n.account,
    origin: n.origin,
    id: crypto.randomUUID(),
    key: e,
    rawValue: s,
    category: Ke(e),
    source: t,
    deletedAtMs: r,
    approxTextBytes: (e.length + s.length) * 2
  };
  return { ...i, digest: await he(Pe(i)) };
}
function $e(n, e) {
  return n.digest === e.digest && Pe(n) === Pe(e);
}
function Ae(n, e) {
  if (!Se(n) || Object.keys(n).length !== 10) return !1;
  const { account: s, origin: t, id: r, key: i, rawValue: a, source: c, deletedAtMs: u, approxTextBytes: l, digest: p } = n;
  return s === e.account && t === e.origin && typeof r == "string" && /^[0-9a-f-]{36}$/i.test(r) && typeof i == "string" && !fe(i) && typeof a == "string" && n.category === Ke(i) && typeof u == "number" && Number.isSafeInteger(u) && u > 0 && l === (i.length + a.length) * 2 && typeof p == "string" && /^[a-f0-9]{64}$/.test(p) && (c === "cleanup" || c === "overwrite" || c === "import");
}
async function ke(n, e) {
  if (!Ae(n, e) || n.digest !== await he(Pe(n))) throw Error();
  return n;
}
async function as(n, e) {
  if (!n.length || n.length > 1e3) throw Error();
  const s = {
    format: "st-lightboat-safevault",
    version: 1,
    origin: e.origin,
    account: e.account,
    entries: n
  }, t = JSON.stringify(s);
  if (t.length > je) throw Error();
  const r = JSON.stringify({ ...s, checksum: await he(t) });
  if (r.length > je) throw Error();
  return {
    json: r,
    fileName: "lightboat-vault-" + Date.now() + ".json",
    mime: "application/octet-stream"
  };
}
async function os(n, e) {
  if (typeof n != "string" || n.length > je) throw Error();
  const s = JSON.parse(n);
  if (!Se(s) || Object.keys(s).length !== 6) throw Error();
  const { format: t, version: r, origin: i, account: a, entries: c, checksum: u } = s;
  if (t !== "st-lightboat-safevault" || r !== 1 || i !== e.origin || a !== e.account || !Array.isArray(c) || !c.length || c.length > 1e3 || await he(JSON.stringify({ format: t, version: r, origin: i, account: a, entries: c })) !== u)
    throw Error();
  const l = /* @__PURE__ */ new Set(), p = [];
  for (const g of c) {
    const m = await ke(g, e);
    if (l.has(m.id)) throw Error();
    l.add(m.id), p.push(await Ve(e, m.key, m.rawValue, "import", m.deletedAtMs));
  }
  return p;
}
function Ce(n, e) {
  return new Promise((s, t) => {
    const r = indexedDB.open("st_lightboat_safevault", 1);
    let i, a, c = !1, u;
    const l = setTimeout(() => p(!1), 3e3);
    function p(g, m) {
      if (!c) {
        if (c = !0, clearTimeout(l), !g)
          try {
            i?.abort();
          } catch {
          }
        a?.close(), g ? s(u) : t(m ?? Error());
      }
    }
    r.onblocked = () => p(!1), r.onerror = () => p(!1, r.error), r.onupgradeneeded = (g) => {
      if (c || g.oldVersion !== 0) {
        r.transaction?.abort();
        return;
      }
      r.result.createObjectStore(Oe, { keyPath: "id" });
    }, r.onsuccess = () => {
      if (a = r.result, c) {
        a.close();
        return;
      }
      a.onversionchange = () => {
        a?.close(), p(!1);
      };
      try {
        i = a.transaction(Oe, n), i.onabort = () => p(!1, i?.error), i.onerror = (m) => p(!1, m.target?.error), i.oncomplete = () => p(!0);
        const g = i.objectStore(Oe);
        if (g.keyPath !== "id" || g.autoIncrement) throw Error();
        e(g, (m) => {
          u = m;
        });
      } catch {
        p(!1);
      }
    };
  });
}
function cs(n) {
  return {
    list() {
      return Ce("readonly", (e, s) => {
        const t = [], r = e.openCursor();
        r.onsuccess = () => {
          const i = r.result;
          if (!i) {
            s(t.sort((a, c) => c.deletedAtMs - a.deletedAtMs));
            return;
          }
          Ae(i.value, n) && t.push(ns(i.value)), i.continue();
        };
      });
    },
    async read(e) {
      const s = await Ce("readonly", (r, i) => {
        const a = r.get(e);
        a.onsuccess = () => i(a.result);
      }), t = await ke(s, n);
      if (t.id !== e) throw Error();
      return t;
    },
    append(e, s) {
      return Ce("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          if (!Ae(r, n)) throw Error();
          t.add(r);
        }
      });
    },
    purge(e, s) {
      return Ce("readwrite", (t) => {
        if (!s()) throw Error();
        for (const r of e) {
          const i = t.get(r.id);
          i.onsuccess = () => {
            !s() || !Ae(i.result, n) || !$e(r, i.result) ? t.transaction.abort() : t.delete(r.id);
          };
        }
      });
    }
  };
}
const ls = (n) => n === rs || n === _e.fontDbName, te = Symbol(), F = Symbol(), qe = Symbol(), wt = Symbol(), ht = 1e3, we = /* @__PURE__ */ new WeakSet(), bt = /* @__PURE__ */ new WeakSet(), vt = /* @__PURE__ */ new WeakSet();
function ee(n) {
  if (!n()) throw F;
}
function be(n, e) {
  const s = new AbortController();
  return new Promise((t, r) => {
    const i = setTimeout(() => {
      r(te), s.abort();
    }, n);
    e(s.signal).then(t, r).finally(() => clearTimeout(i));
  });
}
function We(n, e = /* @__PURE__ */ new WeakSet(), s = 0) {
  if (s > 16) throw Error();
  if (typeof n == "string") return n.length * 2;
  if (typeof n == "number" || n instanceof Date) return 8;
  if (n == null || typeof n == "boolean") return 1;
  if (typeof n != "object") throw Error();
  if (e.has(n)) return 0;
  if (e.add(n), n instanceof Blob) return n.size;
  if (n instanceof ArrayBuffer || ArrayBuffer.isView(n)) return n.byteLength;
  let t = 0;
  const r = (i) => {
    t += We(i, e, s + 1);
  };
  if ((n instanceof Map || n instanceof Set) && n.size > 1e4) throw Error();
  if (n instanceof Map)
    for (const [i, a] of n)
      r(i), r(a);
  else if (n instanceof Set)
    for (const i of n) r(i);
  else if (Array.isArray(n) || Object.getPrototypeOf(n) === Object.getPrototypeOf({}) || Object.getPrototypeOf(n) === null) {
    let i = 0;
    for (const a in n)
      if (Object.hasOwn(n, a)) {
        if (++i > 1e4) throw Error();
        r(a), r(Reflect.get(n, a));
      }
  } else throw Error();
  return t;
}
async function us(n, e) {
  const s = {
    name: n,
    protected: !1,
    method: "unavailable",
    sampleCount: 0,
    approximateBytes: null
  };
  if (ls(n)) return { ...s, protected: !0, method: "protected" };
  if (e.aborted) throw te;
  return new Promise((t) => {
    const r = indexedDB.open(n);
    let i, a, c = !1;
    function u(p = s) {
      c || (c = !0, e.removeEventListener("abort", l), i?.close(), t(p));
    }
    function l() {
      try {
        a?.abort();
      } catch {
      }
      u();
    }
    e.addEventListener("abort", l, { once: !0 }), r.onblocked = r.onerror = l, r.onupgradeneeded = () => r.transaction?.abort(), r.onsuccess = () => {
      if (i = r.result, c) {
        i.close();
        return;
      }
      i.onversionchange = l;
      try {
        const p = Array.from(i.objectStoreNames);
        if (!p.length || p.length > 64) return u();
        a = i.transaction(p, "readonly");
        const g = p.map(() => ({ n: 0, size: 0, total: 0 }));
        a.onabort = a.onerror = () => u(), a.oncomplete = () => u({
          name: n,
          protected: !1,
          method: "sample",
          sampleCount: g.reduce((m, w) => m + w.n, 0),
          approximateBytes: g.reduce((m, w) => m + Math.round(w.size * w.total / Math.max(w.n, 1)), 0)
        });
        for (const [m, w] of p.entries()) {
          const k = a.objectStore(w), y = g[m], f = k.count(), C = k.openCursor();
          f.onsuccess = () => {
            y.total = f.result;
          }, C.onsuccess = () => {
            const N = C.result;
            if (!(!N || c))
              try {
                y.size += We(N.key) + We(N.value), ++y.n < 8 && N.continue();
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
async function ds(n) {
  const e = [];
  for (const { name: s } of await indexedDB.databases()) {
    if (n.aborted) throw te;
    s !== void 0 && e.push(await us(s, n));
  }
  return e;
}
function Le(n) {
  return { name: n, phase: "idle", entries: null, knownBytes: null, unknownCount: 0 };
}
async function Ge(n, e) {
  if (e.aborted || !await caches.has(n) || e.aborted) throw F;
  const s = await caches.open(n), t = await s.keys(), r = new Uint8Array(256 * 1024), i = [];
  let a = 0, c = 0;
  for (const u of t) {
    if (e.aborted) throw te;
    const l = await s.match(u);
    if (!l || l.type === "opaque" || l.type === "opaqueredirect") {
      c++;
      continue;
    }
    let p = 0, g = 0;
    const m = [], w = l.body?.getReader();
    if (w) {
      const k = () => {
        w.cancel().catch(() => {
        });
      };
      e.addEventListener("abort", k, { once: !0 });
      try {
        for (; ; ) {
          const y = await w.read();
          if (y.done) break;
          if (p += y.value.length, e.aborted || p > 64 * 1024 * 1024)
            throw k(), Error();
          for (let f = 0; f < y.value.length; ) {
            const C = Math.min(y.value.length - f, r.length - g);
            if (r.set(y.value.subarray(f, f + C), g), f += C, g += C, g === r.length && (m.push(await De(r)), g = 0, e.aborted))
              throw te;
          }
        }
      } catch {
        c++;
        continue;
      } finally {
        e.removeEventListener("abort", k), w.releaseLock();
      }
    }
    g && m.push(await De(r.subarray(0, g))), a += p, i.push(
      await he(
        JSON.stringify([
          u.url,
          u.method,
          [...u.headers],
          l.status,
          [...l.headers],
          p,
          m
        ])
      )
    );
  }
  if (e.aborted || !await caches.has(n)) throw F;
  return {
    summary: { name: n, phase: "ready", entries: t.length, knownBytes: a, unknownCount: c },
    mark: await he(JSON.stringify(i))
  };
}
function Me(n) {
  return n === F ? "stale_expired" : n === qe ? "unsupported" : n === wt || n === te ? "busy" : Se(n) && n.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
const ft = (n) => ({ ok: !0, data: n });
class hs {
  constructor(e, s, t, r, i, a = cs) {
    this.doc = e, this.access = s, this.inspector = t, this.account = r, this.publish = i, this.vault = a;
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
    if (!this.active || !e || !s || s === "null" || s !== location.origin) throw F;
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
      return v("cleaner", "invalid_input");
    if (this.working || this.measuring || we.has(this.doc)) return v("cleaner", "busy");
    const s = ++this.scans[e], t = () => this.active && this.scans[e] === s;
    this.patch({ phases: { ...this.state.phases, [e]: "scanning" } });
    try {
      let r;
      if (e === "dom") {
        const i = ve(this.doc);
        r = {
          dom: {
            chatRows: i?.querySelectorAll(":scope > .mes").length ?? null,
            images: this.doc.images.length,
            frames: this.doc.querySelectorAll("iframe").length,
            covered: i?.querySelectorAll("[data-st-lightboat-cover]").length ?? null
          }
        };
      } else if (e === "databases")
        r = { databases: await be(3e3, ds) };
      else if (e === "buckets")
        r = { buckets: (await be(3e3, () => caches.keys())).map(Le) };
      else {
        const i = this.scope();
        if (r = { vault: await this.vault(i).list() }, !this.matches(i)) throw F;
      }
      return ee(t), this.patch({ ...r, phases: { ...this.state.phases, [e]: "ready" } }), H;
    } catch (r) {
      return t() && this.patch({ phases: { ...this.state.phases, [e]: r === te ? "timeout" : "error" } }), v("cleaner", Me(r));
    }
  }
  async measureBucket(e) {
    if (!this.active || this.state.phases.buckets !== "ready" || !this.state.buckets.some((t) => t.name === e))
      return v("cleaner", "invalid_input");
    if (this.working || this.measuring) return v("cleaner", "busy");
    this.measuring = !0;
    const s = (t) => this.patch({ buckets: this.state.buckets.map((r) => r.name === e ? t : r) });
    s({ ...Le(e), phase: "scanning" });
    try {
      if (!globalThis.crypto?.subtle) throw qe;
      const { summary: t } = await be(15e3, (r) => Ge(e, r));
      if (!this.active) throw F;
      return s(t), H;
    } catch (t) {
      return s({ ...Le(e), phase: t === te ? "timeout" : "error" }), v("cleaner", Me(t));
    } finally {
      this.measuring = !1;
    }
  }
  async load(e, s, t) {
    const r = [];
    if (!t.length || t.length > ht || new Set(t).size !== t.length) throw Error();
    let i = 0;
    for (const a of t) {
      if (typeof a != "string" || !this.state.vault.some((u) => u.id === a)) throw F;
      const c = await ke(await e.read(a), s);
      if (c.id !== a) throw F;
      if (i += c.approxTextBytes, i > 32 * 1024 * 1024) throw Error();
      r.push(c);
    }
    return r;
  }
  async previewCleanup(e) {
    if (!this.active) return v("cleaner", "stale_expired");
    if (this.working || this.measuring || we.has(this.doc)) return v("cleaner", "busy");
    this.forget();
    const s = ++this.ticket;
    this.working = !0, this.patch({ busy: !0, preview: null, lastReceipt: null });
    try {
      const t = this.scope();
      e = { ...e };
      const r = e.kind;
      if (!globalThis.crypto?.subtle || !crypto.randomUUID) throw qe;
      const i = this.vault(t);
      let a = null, c = "", u = [], l = [], p = 0;
      const g = this.inspector.state.scanGeneration;
      if (e.kind === "recycle") {
        const w = [...e.keys];
        if (!Array.isArray(e.keys) || !w.length || w.length > ht || new Set(w).size !== w.length || g !== e.scanGeneration || this.inspector.state.origin !== t.origin || this.access.storage() !== localStorage)
          throw F;
        for (const k of w) {
          if (typeof k != "string" || fe(k)) throw Error();
          const y = localStorage.getItem(k);
          if (y === null || !this.inspector.scanned(k, y, g)) throw F;
          l.push(await Ve(t, k, y, "cleanup"));
        }
      } else if (e.kind === "clear_bucket") {
        const w = e.name;
        if (this.state.phases.buckets !== "ready" || !this.state.buckets.some((y) => y.name === w) || !w || /lightboat|sillytavern/i.test(w))
          throw Error();
        const k = await be(15e3, (y) => Ge(w, y));
        if (k.summary.unknownCount) throw Error();
        p = k.summary.entries, c = k.mark, u = [w];
      } else if (e.kind === "import")
        l = await os(e.json, t);
      else if (e.kind === "export" || e.kind === "purge" || e.kind === "restore") {
        const w = e.kind === "restore" ? [e.id] : e.kind === "export" && e.ids === "all" ? this.state.vault.map((k) => k.id) : e.ids;
        if (this.state.phases.vault !== "ready" || !Array.isArray(w)) throw F;
        l = await this.load(i, t, [...w]), r === "restore" && (a = localStorage.getItem(l[0].key));
      } else throw Error();
      if (!this.matches(t) || s !== this.ticket) throw F;
      const m = Object.freeze({
        kind: r,
        token: Symbol(),
        names: Object.freeze(u.length ? u : l.map((w) => w.key)),
        origin: t.origin,
        entries: r === "clear_bucket" ? p : l.length,
        conflict: a !== null
      });
      return this.pending = { preview: m, entries: l, scope: t, mark: c, prior: a, scan: g, expires: Date.now() + 12e4 }, this.expiry = setTimeout(() => this.cancelCleanup(m.token), 12e4), this.patch({ preview: m }), ft(m);
    } catch (t) {
      return v(
        "cleaner",
        t === F || t === qe || t === te ? Me(t) : "invalid_input"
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
    if (!t || e !== t.preview.token) return v("cleaner", "confirmation_consumed");
    if (Date.now() >= t.expires)
      return this.cancelCleanup(e), v("cleaner", "stale_expired");
    if (this.working || this.measuring || we.has(this.doc)) return v("cleaner", "busy");
    this.forget(), this.working = !0, we.add(this.doc);
    const { scope: r, entries: i, preview: a, prior: c } = t, u = a.kind, l = () => Date.now() < t.expires && this.matches(r) && (u !== "recycle" || this.inspector.state.scanGeneration === t.scan && this.inspector.state.scanStatus === "ready");
    let p = 0, g = 0, m = !1, w, k = null;
    this.patch({ busy: !0, preview: null, lastReceipt: null });
    const y = async () => {
      ee(l);
      const M = this.vault(r);
      if (a.conflict && s !== "overwrite")
        m = !0;
      else if (u === "recycle" || u === "import")
        if (await pt(M, i, r, l), g = i.length, u === "import") p = i.length;
        else {
          for (const E of i)
            if (ee(l), localStorage.getItem(E.key) !== E.rawValue) throw F;
          for (const E of i)
            fs(E, l), p++;
        }
      else if (u === "restore") {
        const E = i[0];
        if (!$e(E, await ke(await M.read(E.id), r)) || (ee(l), this.access.storage() !== localStorage) || localStorage.getItem(E.key) !== c) throw F;
        if (c !== null) {
          const z = await Ve(r, E.key, c, "overwrite");
          ee(l), await pt(M, [z], r, l), g++;
        }
        vt.add(E), ps(E, c, l), p = 1;
      } else u === "purge" ? (await M.purge(i, l), p = i.length) : u === "export" ? (w = await as(i, r), ee(l), p = i.length) : u === "clear_bucket" && (await gs(a.names[0], t.mark, l), p = 1);
    };
    try {
      if (navigator.locks ? await navigator.locks.request(
        "st_lightboat_safevault:v1",
        { mode: "exclusive", ifAvailable: !0 },
        async (M) => {
          if (!M) throw wt;
          await y();
        }
      ) : await y(), !this.matches(r)) throw F;
    } catch (M) {
      k = Me(M);
    } finally {
      this.working = !1, we.delete(this.doc);
    }
    const f = {
      kind: u,
      completed: p,
      requested: u === "clear_bucket" ? 1 : i.length,
      backedUp: g,
      failed: k,
      skipped: m
    }, C = u === "clear_bucket" && !k, N = u === "purge" || u === "import" || u === "recycle" || u === "restore" && c !== null && !m;
    return C && ++this.scans.buckets, N && ++this.scans.vault, this.patch({
      lastReceipt: f,
      busy: !1,
      ...C ? { buckets: this.state.buckets.filter((M) => M.name !== a.names[0]) } : {},
      ...N ? { vault: [], phases: { ...this.state.phases, vault: "idle" } } : {}
    }), this.active ? k ? v("cleaner", k) : ft(w ? { ...f, export: w } : f) : v("cleaner", "stale_expired");
  }
  destroy() {
    this.active = !1, this.forget(), this.ticket++;
  }
}
async function pt(n, e, s, t) {
  ee(t), await n.append(e, t);
  for (const r of e) {
    ee(t);
    const i = await ke(await n.read(r.id), s);
    if (!$e(i, r)) throw Error();
  }
  ee(t);
  for (const r of e) bt.add(r);
}
function fs(n, e) {
  const s = n.key;
  if (!e() || !bt.delete(n) || fe(s) || localStorage.getItem(s) !== n.rawValue)
    throw F;
  if (localStorage.removeItem(s), localStorage.getItem(s) !== null) throw Error();
}
function ps(n, e, s) {
  const t = n.key;
  if (!s() || !vt.delete(n) || fe(t) || localStorage.getItem(t) !== e)
    throw F;
  if (localStorage.setItem(t, n.rawValue), localStorage.getItem(t) !== n.rawValue) throw Error();
}
async function gs(n, e, s) {
  const t = await be(15e3, (r) => Ge(n, r));
  if (!s() || t.mark !== e || t.summary.unknownCount) throw F;
  if (!await caches.delete(n)) throw Error();
}
let gt = 0;
function ms(n = {}) {
  let e = ++gt, s = 0, t, r = rt, i = !1, a = !1, c = !1;
  const u = /* @__PURE__ */ new Set(), l = [];
  function p(o) {
    if (t = Pt(o), !i) {
      if (a) {
        c = !0;
        return;
      }
      a = !0;
      try {
        for (let b = 0; b < 2; b++) {
          c = !1;
          for (const O of [...u]) {
            if (i) break;
            u.has(O) && Q(() => O(t), void 0);
          }
          if (!c) break;
        }
      } finally {
        a = !1;
      }
    }
  }
  const g = () => ({ revision: ++s, instanceGeneration: e });
  function m(o, b = null, O = rt, G = "loaded_from_host") {
    e = ++gt, r = O, Re(l), p(
      o === "url_forced_safe" ? { ...g(), mode: o, urlForcedSafe: !0, error: b } : o === "persisted_safe" ? { ...g(), mode: o, urlForcedSafe: !1, error: b, persistenceStatus: G } : { ...g(), mode: o, urlForcedSafe: !1, error: b }
    );
  }
  function w() {
    i || (i = !0, u.clear(), m("destroyed"));
  }
  const k = {
    get mode() {
      return t.mode;
    },
    get actions() {
      return r;
    },
    getState: () => t,
    subscribe(o) {
      if (!i) {
        if (r.kind === "business" && !a && r.refreshContextSnapshot(), i) return () => u.delete(o);
        u.add(o), Q(() => o(t), void 0);
      }
      return () => {
        u.delete(o);
      };
    },
    destroy: w
  };
  if (it(n.search ?? "") || it(globalThis.location?.search ?? ""))
    return m("url_forced_safe"), k;
  const y = new xt(n.host ?? Et(), n.document ?? document), f = y.settings();
  if (f.status !== "known_writable")
    return m(
      "config_safe",
      f.status === "unreadable_readonly" ? f.error : j("config", "config_unknown_version")
    ), k;
  if (f.preferences.persistedSafeMode)
    return C(), k;
  function C(o = null, b = "loaded_from_host") {
    if (i) return;
    const O = Object.freeze({
      kind: "persisted_recovery",
      getRecoveryInstructions: () => "仅可退出持久直通，退出后请重载页面。",
      async exitAndReloadRequired() {
        const G = (xe = !1) => ({
          ...xe ? v("runtime", "stale_expired") : v("config", "access_denied"),
          persistenceStatus: "save_rejected_page_only"
        });
        if (i || O !== r) return G(!0);
        const U = y.settings();
        if (U.status !== "known_writable") return G();
        const ge = await y.save({ ...U.preferences, persistedSafeMode: !1 });
        return i || O !== r ? G(!0) : ge ? { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" } : G();
      }
    });
    m("persisted_safe", o, O, b);
  }
  const N = y.nextSettings();
  if (!N)
    return m("config_safe", j("config", "config_unknown_version")), k;
  const M = e;
  let E = f;
  const z = () => E.preferences, Y = new jt(n.requestFrame), q = Ct(y.doc), Z = () => !i && e === M, R = y.account();
  function _() {
    return Z() ? X(y.account()) !== X(R) ? (m("config_safe", j("account", "stale_expired")), !1) : !0 : !1;
  }
  y.start();
  const se = new yt(n.requestFrame), ie = new mt(), D = Rt(y, M, N, ie, se, _, A);
  let re = !1, ce = 0;
  const K = n.storage ?? ss(), V = new is(K, A), P = new hs(
    y.doc,
    K,
    V,
    () => _() ? X(R) : null,
    A
  ), L = new ts(
    () => y.account(),
    n.decodeFont ?? es(y.doc),
    n.openFonts ?? Zt,
    z(),
    (o) => {
      Z() && (o && T.typographyChanged(), A());
    }
  ), T = new Jt(
    y,
    Y,
    () => ({ prefs: z(), applied: L.state.appliedFontId }),
    (o) => {
      Z() && (W = o.fluid, pe = o.paragraphs, ne = o.skipped, A());
    },
    (o) => S(!1, void 0, o),
    se,
    ie
  );
  let W = T.initial(), pe = 0, ne = 0;
  const d = new Mt(y, q, M, () => {
    Z() && (h.state.busy ? A() : h.page(h.state.page));
  }), h = new $t(
    () => y.view(),
    (o, b) => d.blocked(o, b),
    A,
    (o) => !!T.node(o),
    () => d.archive.writable
  );
  function S(o = !0, b, O = !1) {
    if (!re || !_()) return;
    const G = o && y.reconcileGeneration();
    G && D.refreshRendering();
    const U = y.view();
    if (O || G || !U.streaming && d.awaitingResume || !d.fresh(U) || !h.fresh(U)) {
      const ge = b ?? h.state.page;
      d.invalidate(q.state.status === "in_flight"), h.clear(), T.changed(), U.streaming ? A() : h.search(h.state.query, h.state.filter, ge);
      return;
    }
    d.downgrade(U) || t.mode === "normal" && (t.context.commandStatus.status !== U.command.status || t.context.unhideCommandStatus.status !== U.unhide.status) ? h.state.busy ? A() : h.refreshPermissions(U) : h.refreshMounted();
  }
  function A() {
    if (!re || !_()) return;
    const o = y.view();
    d.downgrade(o), p({
      ...g(),
      mode: "normal",
      urlForcedSafe: !1,
      preferences: E,
      account: R,
      fluidity: { ...W, hostTruncation: y.truncation(), perf: D.snapshot() },
      context: {
        session: o.session,
        archive: d.archive.state(o),
        unhideCommandStatus: o.unhide,
        unhidePreview: d.restore,
        keepRecentInput: d.raw,
        validKeepRecentN: d.n,
        commandStatus: o.command,
        eligibilityStats: d.stats,
        preview: d.preview,
        submission: d.submission,
        navigator: h.state
      },
      typography: { ...L.state, appliedParagraphCount: pe, skippedMessageCount: ne },
      cleaner: { ...V.state, ...P.state }
    });
  }
  const x = () => v("runtime", "stale_expired");
  let J = 0;
  async function I(o) {
    if (!_()) return x();
    const b = { ...z(), ...o }, O = z();
    if (!(E.status === "known_writable" && E.pageOnlyFallback) && Object.keys(o).every((xe) => O[xe] === b[xe]))
      return H;
    const G = ++J;
    E = {
      status: "known_writable",
      preferences: b,
      pageOnlyFallback: !1,
      lastSaveError: null
    }, b.fluidityEnabled !== W.userEnabled && (W = { ...W, userEnabled: b.fluidityEnabled }, T.fluidityChanged());
    const U = y.save(b);
    (b.typographyEnabled !== L.state.userEnabled || b.lineHeight !== L.state.lineHeight || b.fontSizePx !== L.state.fontSizePx) && L.apply(b), A();
    const ge = await U;
    return !_() || G !== J ? x() : ge ? H : (E = {
      status: "known_writable",
      preferences: b,
      pageOnlyFallback: !0,
      lastSaveError: j("config", "access_denied")
    }, A(), v("config", "access_denied"));
  }
  async function $(o) {
    if (!_()) return x();
    const b = ++ce, O = await L.select(o);
    return !_() || b !== ce ? x() : O.ok ? I({ selectedFontId: o }) : O;
  }
  const ae = {
    kind: "business",
    ...D.actions,
    async setPersistedSafeMode(o) {
      if (!_()) return x();
      if (o !== !0) return v("config", "invalid_input");
      const b = y.save({ ...z(), persistedSafeMode: !0 });
      if (b === !1)
        return C(j("config", "access_denied"), "save_rejected_page_only"), v("config", "access_denied");
      C(null, "save_requested_debounced");
      const O = e, G = await b;
      return i || e !== O ? x() : G ? H : (C(j("config", "access_denied"), "save_rejected_page_only"), v("config", "access_denied"));
    },
    async resetOwnPreferences() {
      if (!_()) return x();
      ce++;
      const o = await I(It);
      if (!_()) return x();
      if (!o.ok && o.error.code !== "access_denied") return o;
      const b = await D.reset();
      return b.ok ? o : b;
    },
    setFluidityEnabled(o) {
      return typeof o == "boolean" ? I({ fluidityEnabled: o }) : Promise.resolve(v("fluidity", "invalid_input"));
    },
    refreshContextSnapshot() {
      S();
    },
    refreshHostTruncation() {
      S(), _() && (W = { ...W, hostTruncation: y.truncation() }, A());
    },
    setKeepRecentInput(o) {
      _() && typeof o == "string" && d.input(o);
    },
    openBatchHidePreview() {
      return S(!1), _() ? d.open() : x();
    },
    requestSingleHidePreview(o) {
      if (S(!1), !_()) return x();
      const b = y.view();
      return !o || b.session.kind !== "single" || b.session.loadEpoch !== o.chatLoadEpoch || !h.resolve(o.rowToken, o.originalIndex, b) ? v("context", "stale_expired") : d.open(o.originalIndex);
    },
    async togglePinMessage(o) {
      if (S(!1), !_()) return x();
      const b = y.view();
      return !o || b.session.kind !== "single" || b.session.loadEpoch !== o.chatLoadEpoch || !h.resolve(o.rowToken, o.originalIndex, b) ? x() : d.archive.pin(o.originalIndex, b);
    },
    async clearChatPins(o) {
      return _() ? d.archive.clear(o) : x();
    },
    async setArchiveDefaults(o) {
      return _() ? d.archive.defaults(o) : x();
    },
    async setChatArchive(o) {
      return _() ? d.archive.configure(o) : x();
    },
    openBatchUnhidePreview(o) {
      return S(!1), !_() || !o || d.archive.state(y.view()).scope !== o ? x() : d.openRestore();
    },
    requestSingleUnhidePreview(o) {
      if (S(!1), !_()) return x();
      const b = y.view();
      return !o || b.session.kind !== "single" || b.session.loadEpoch !== o.chatLoadEpoch || !h.resolve(o.rowToken, o.originalIndex, b) ? x() : d.openRestore(o.originalIndex);
    },
    cancelUnhidePreview(o) {
      _() && d.restore.status !== "idle" && d.restore.previewRevision === o && (d.invalidate(), A());
    },
    async confirmUnhide(o) {
      if (S(!1), !_()) return x();
      const b = await d.submit(o, "unhide");
      return _() ? b : x();
    },
    toggleBatchExcludeIndex(o) {
      return S(!1), _() ? d.exclude(o.previewRevision, o.originalIndex) : x();
    },
    cancelHidePreview(o) {
      _() && d.cancel(o);
    },
    async confirmHide(o) {
      if (S(!1), !_()) return x();
      const b = await d.submit(o);
      return _() ? b : x();
    },
    setNavigatorQuery(o) {
      _() && typeof o == "string" && o !== h.state.query && h.search(o);
    },
    setNavigatorFilter(o) {
      _() && (o === "all" || o === "hidden_or_system") && o !== h.state.filter && h.search(h.state.query, o);
    },
    setNavigatorPage(o) {
      !_() || !Number.isSafeInteger(o) || o < 1 || (S(!1, o), _() && !h.state.busy && o !== h.state.page && h.page(o));
    },
    async locateMountedMessage(o) {
      return !_() || o.queryGeneration !== h.state.queryGeneration || !h.state.items.some((b) => b.originalIndex === o.originalIndex) ? { ok: !0, data: { located: !1, reason: "stale" } } : T.locate(
        o,
        () => Z() && o.queryGeneration === h.state.queryGeneration && h.state.items.some((b) => b.originalIndex === o.originalIndex)
      );
    },
    async setTypographyEnabled(o) {
      if (!_()) return x();
      if (typeof o != "boolean") return v("typography", "invalid_input");
      const b = ++ce, O = await I({ typographyEnabled: o });
      return _() && b === ce && o && z().selectedFontId && await L.select(z().selectedFontId), O;
    },
    selectBodyFont: $,
    setFontSizePx(o) {
      return o === null || Ye(o, B.fontSizeMinPx, B.fontSizeMaxPx) ? I({ fontSizePx: o }) : Promise.resolve(v("typography", "invalid_input"));
    },
    setLineHeight(o) {
      return o === null || Ye(o, B.lineHeightMin, B.lineHeightMax) ? I({ lineHeight: o }) : Promise.resolve(v("typography", "invalid_input"));
    },
    resetTypographyStyle: () => I({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(o) {
      return _() ? L.upload(o) : x();
    },
    async deleteLocalFont(o) {
      if (!_()) return x();
      const b = await L.remove(o);
      return b.ok && _() && z().selectedFontId === o ? I({ selectedFontId: null }) : b;
    },
    async inspectDomain(o) {
      return _() ? P.inspectDomain(o) : x();
    },
    async measureBucket(o) {
      return _() ? P.measureBucket(o) : x();
    },
    async previewCleanup(o) {
      return _() ? P.previewCleanup(o) : x();
    },
    async confirmCleanup(o, b) {
      return _() ? P.confirmCleanup(o, b) : x();
    },
    cancelCleanup(o) {
      _() && P.cancelCleanup(o);
    },
    async rescanStorageCheckup() {
      return _() ? V.scan() : x();
    },
    setStorageSearchQuery(o) {
      _() && o !== V.state.searchQuery && V.search(o);
    }
  };
  r = Object.freeze(ae), l.push(
    () => Y.destroy(),
    () => ie.destroy(),
    () => se.destroy(),
    () => d.destroy(),
    () => h.destroy(),
    () => P.destroy(),
    () => V.destroy(),
    () => L.destroy(),
    () => T.destroy(),
    () => D.destroy(),
    q.listen(() => {
      Z() && (q.state.status !== "idle" && d.invalidate(), h.clear(), T.changed(), y.view().streaming || h.search(), A());
    })
  ), re = !0, A(), l.push(
    y.observe((o, b, O) => {
      if (_()) {
        if (d.archive.event(o, b, O), o === "session" || o === "loaded" || o === "account" ? D.onSession() : o !== "layout" && D.refreshRendering(), o === "layout") {
          (b === "CHARACTER_MESSAGE_RENDERED" || q.autoFuse) && A(), h.refreshMounted(), T.schedule();
          return;
        }
        Y.invalidate("chat"), d.invalidate(), h.clear(), T.changed(), y.view().streaming || h.search(o === "session" ? "" : h.state.query), A();
      }
    })
  ), T.start();
  let le = ve(y.doc);
  function Qe() {
    if (!_()) return;
    ze(), ze = tt(y.doc, Qe);
    const o = ve(y.doc);
    o !== le && (le = o, se.invalidate(), T.changed(), S(!1)), D.refresh(), A();
  }
  let ze = tt(y.doc, Qe);
  return l.push(() => ze()), D.refresh(), y.view().streaming || h.search(), L.list(), z().typographyEnabled && z().selectedFontId && L.select(z().selectedFontId), k;
}
const Ss = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createController: ms
}, Symbol.toStringTag, { value: "Module" }));
export {
  Ss as c,
  Je as f
};
