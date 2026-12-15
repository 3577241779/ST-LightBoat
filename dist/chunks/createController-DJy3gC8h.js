import { a as _, L as te } from "./contract-B6QTWIwH.js";
import { a as $, e as F, f as _e, i as ne, g as re, s as de, h as xe, j as ue, k as he, r as Se, l as ee, m as U, n as g, o as V, S as ke, d as Ee, p as Ce, H as Fe, q as Me, t as fe, u as Ie } from "./stHost-CN0gHaLB.js";
import { f as pe, r as ge } from "./index-BhrNA97M.js";
class Pe {
  cache = /* @__PURE__ */ new WeakMap();
  put(e, t) {
    t.heightPx > 0 && Number.isFinite(t.heightPx) && t.containerWidthPx > 0 ? this.cache.set(e, { ...t }) : this.cache.delete(e);
  }
  lookup(e, t, s, i) {
    const r = this.cache.get(e);
    return r && r.node === t && r.swipeKey === e.swipe_id && r.contentVersion === e.mes && r.containerWidthPx === s && r.typographyVersion === i ? r.heightPx : (this.cache.delete(e), null);
  }
  reset() {
    this.cache = /* @__PURE__ */ new WeakMap();
  }
}
const qe = ".mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container", Ae = "iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])", se = "button,details,summary,a,[tabindex],[role],img,picture,pre,code";
function ze(l, e, t, s, i) {
  const r = { reason: "unsupportedOrUnknown" }, o = { reason: "interactiveOrMedia" };
  if (e || l.matches(".editing, .mes_editing") || l.querySelector(".edit_textarea, [contenteditable=true]"))
    return { reason: "editingOrFocusedOrSelected" };
  if (t) return { reason: "foreignContainment" };
  const u = l.querySelectorAll(".mes_text"), c = u[0];
  if (!l.matches(".mes") || u.length !== 1 || !c || !c.textContent?.trim() || Array.from(c.attributes).some((a) => a.name !== "class" && a.name !== "style") || Array.from(c.classList).some((a) => a !== "mes_text" && a !== "st-lightboat-cv-skip"))
    return r;
  if (c.parentElement?.parentElement !== l || !c.parentElement.matches("div.mes_block") || !c.matches("div.mes_text") || c.matches(se) || l.querySelector(Ae) || c.querySelector(se) || c.querySelector("input"))
    return o;
  const d = c.parentElement, m = (a) => !a.childElementCount && !a.textContent?.trim(), b = l.querySelectorAll("input"), y = l.querySelectorAll(".for_checkbox");
  if (b.length || y.length) {
    const a = b[0], k = y[0];
    if (b.length !== 1 || y.length !== 1 || !k || !a || k.parentElement !== l || !k.matches("div.for_checkbox") || !m(k) || k.nextElementSibling !== a || a.parentElement !== l || !a.matches('input.del_checkbox[type="checkbox"]') || a.checked || !i?.(a))
      return o;
  }
  for (const a of l.querySelectorAll("*")) {
    if (a.localName.includes("-") || a.shadowRoot || a.matches("[data-helper],[data-widget]"))
      return r;
    if (c.contains(a)) {
      if (a !== c && (!a.matches("p,br,em,strong,b,i,s,del") || a.attributes.length > 0 && !s?.(a)))
        return o;
      continue;
    }
    if (!a.matches("input,.for_checkbox")) {
      if (a.matches(".mes_file_wrapper")) {
        if (!a.matches("div") || a.parentElement !== d || !m(a) || a.matches(se))
          return o;
        continue;
      }
      if (a.matches(".swipe_left,.swipe_right")) {
        const k = a.parentElement;
        if (!a.matches("div") || !m(a) || a.hasAttribute("role") && a.getAttribute("role") !== "button" || (a.matches(".swipe_left") ? k !== l : !k?.matches("div.swipeRightBlock") || k.parentElement !== l))
          return o;
        continue;
      }
      if (a.matches("img") && !a.closest(".avatar,.mesAvatarWrapper") || a.matches("details") && !a.matches(".mes_reasoning_details") || a.matches(".mes_reasoning_details") && (a.hasAttribute("open") || a.querySelector(".mes_reasoning")?.textContent?.trim()) || a.matches(".mes_media_wrapper,.mes_img_container,.mes_reasoning") && (a.childElementCount || a.textContent?.trim()) || a.matches("button,a,[role=button]") && !a.closest(".mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock"))
        return o;
      if (!a.matches(qe) && !a.closest(
        ".mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right"
      ))
        return r;
    }
  }
  const w = Array.from(c.children), C = w.length > 0 && w.every((a) => a.matches("p") && !a.childElementCount) && !Array.from(c.childNodes).some((a) => a.nodeType === 3 && a.textContent?.trim());
  return { body: c, paragraphs: C ? Array.from(c.querySelectorAll(":scope > p")) : [] };
}
function Ne(l, e, t, s) {
  return l < e - _.tailProtectedMountedCount && t && s !== null && s > 0;
}
const ve = (l) => {
  if (typeof requestAnimationFrame == "function") {
    const t = requestAnimationFrame(l);
    return () => cancelAnimationFrame(t);
  }
  const e = setTimeout(l, 16);
  return () => clearTimeout(e);
};
class Be {
  constructor(e = ve) {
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
  schedule(e, t, s, i, r) {
    this.dead || (this.jobs.set(e, {
      valid: this.current(t),
      read: () => {
        const o = s();
        return () => {
          const u = i(o);
          return () => r(u);
        };
      }
    }), this.cancel ??= this.request(() => {
      this.cancel = void 0;
      const o = [...this.jobs.values()];
      this.jobs.clear();
      const c = o.filter((d) => d.valid()).map((d) => ({ valid: d.valid, compute: d.read() })).filter((d) => d.valid()).map((d) => ({ valid: d.valid, write: d.compute() }));
      for (const d of c) d.valid() && d.write();
    }));
  }
  destroy() {
    this.dead = !0, this.cancel?.(), this.jobs.clear();
  }
}
const ie = "st-lightboat-cv-skip", ye = "st-lightboat-body-font";
class me {
  constructor(e) {
    this.marker = e;
  }
  owned = /* @__PURE__ */ new Map();
  createdStyle = /* @__PURE__ */ new WeakSet();
  createdClass = /* @__PURE__ */ new WeakSet();
  has(e) {
    return this.owned.has(e);
  }
  ownsOnly(e) {
    if (!(e instanceof HTMLElement)) return !1;
    const t = this.owned.get(e);
    return !!t && e.className === this.marker && Array.from(e.attributes).every((s) => s.name === "style" || s.name === "class") && t.size === e.style.length && [...t].every(([s, i]) => e.style.getPropertyValue(s) === i.mine);
  }
  release(e) {
    const t = this.owned.get(e);
    if (t) {
      this.owned.delete(e);
      for (const [s, i] of t)
        e.style.getPropertyValue(s) === i.mine && !e.style.getPropertyPriority(s) && e.style.setProperty(s, i.before, i.priority);
      e.classList.remove(this.marker), this.createdClass.delete(e) && !e.getAttribute("class") && e.removeAttribute("class"), this.createdStyle.delete(e) && !e.getAttribute("style") && e.removeAttribute("style");
    }
  }
  clear() {
    for (const e of this.owned.keys()) this.release(e);
  }
  prune() {
    for (const e of this.owned.keys()) e.isConnected || this.release(e);
  }
  reconcile(e) {
    for (const t of this.owned.keys()) e.has(t) || this.release(t);
    for (const [t, s] of e) {
      if (this.has(t)) {
        if ([...this.owned.get(t)].every(([o, u]) => s[o] === u.mine)) continue;
        this.release(t);
      }
      if (!t.isConnected || t.classList.contains(this.marker)) continue;
      t.hasAttribute("style") || this.createdStyle.add(t), t.hasAttribute("class") || this.createdClass.add(t);
      const i = /* @__PURE__ */ new Map();
      for (const [r, o] of Object.entries(s)) {
        const u = t.style.getPropertyValue(r), c = t.style.getPropertyPriority(r);
        c || (t.style.setProperty(r, o), i.set(r, { before: u, priority: c, mine: t.style.getPropertyValue(r) }));
      }
      i.size && (this.owned.set(t, i), t.classList.add(this.marker));
    }
  }
  get size() {
    return this.owned.size;
  }
}
function J(l, e) {
  const t = l.getSelection();
  if (!t || t.isCollapsed) return !1;
  if (!e) return !0;
  for (let s = 0; s < t.rangeCount; s++) if (t.getRangeAt(s).intersectsNode(e)) return !0;
  return !1;
}
class Le {
  constructor(e, t, s, i, r) {
    this.host = e, this.scheduler = t, this.layout = s, this.onStats = i, this.onClassification = r;
  }
  root = null;
  observer;
  observingLayout = !1;
  ro;
  proximity;
  suspended = !1;
  observed = /* @__PURE__ */ new Set();
  heights = new Pe();
  version = 0;
  ownedCv = new me(ie);
  ownedFont = new me(ye);
  cleanup = [];
  cancelJump;
  dead = !1;
  disabled = !1;
  pending = /* @__PURE__ */ new Set();
  bindings = /* @__PURE__ */ new Map();
  initial() {
    return {
      userEnabled: this.layout().prefs.fluidityEnabled,
      hostTruncation: this.host.truncation(),
      hostTruncationGuide: te.hostTruncationGuidePath,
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
  rows() {
    return Array.from(this.root?.querySelectorAll(":scope > .mes[mesid]") ?? []);
  }
  node(e) {
    const t = this.root?.querySelectorAll(':scope > .mes[mesid="' + e + '"]');
    return t?.length === 1 ? t[0] : void 0;
  }
  start() {
    this.connect();
    const e = this.host.doc;
    for (const t of ["focusin", "focusout", "selectionchange"]) {
      const s = () => {
        !this.suspended && this.bindings.size && this.schedule();
      };
      e.addEventListener(t, s), this.cleanup.push(() => e.removeEventListener(t, s));
    }
    this.schedule();
  }
  connect() {
    const e = this.host.doc.getElementById("chat"), { prefs: t } = this.layout(), s = t.typographyEnabled || t.fluidityEnabled;
    e === this.root && this.observingLayout === s || (e !== this.root && (this.observer?.disconnect(), this.observer = void 0), this.observingLayout = s, this.ro?.disconnect(), this.proximity?.disconnect(), this.ro = void 0, this.proximity = void 0, this.observed.clear(), this.reset(), this.root = e, !(!e || typeof MutationObserver > "u") && (this.observer ??= new MutationObserver((i) => {
      if (this.dead) return;
      const r = i.some(
        (c) => c.attributeName === "is_system" && c.target.parentNode === this.root && c.target instanceof Element && c.target.matches(".mes") && c.oldValue !== c.target.getAttribute("is_system")
      ), o = i.some(
        (c) => c.type === "childList" && c.target === this.root && [...c.addedNodes, ...c.removedNodes].some(
          (d) => d instanceof Element && d.matches(".mes")
        )
      );
      if ((r || o) && this.onClassification(r), this.dead || this.suspended || !this.observingLayout) return;
      let u = !1;
      for (const c of i) {
        const d = c.target instanceof Element ? c.target : c.target.parentElement;
        if (c.attributeName === "style" && !d?.matches(".del_checkbox,.for_checkbox")) continue;
        if (c.attributeName === "class" && d) {
          const b = (y) => y.split(/\s+/).filter((w) => w && w !== ie && w !== ye).join(" ");
          if (b(c.oldValue ?? "") === b(d.getAttribute("class") ?? "")) continue;
        }
        u = !0;
        const m = d?.closest(".mes");
        m && this.withdraw(m);
      }
      if (u) {
        for (const c of this.bindings.keys()) c.parentElement !== this.root && this.withdraw(c);
        this.ownedCv.prune(), this.ownedFont.prune(), this.schedule();
      }
    }), this.observer.observe(e, {
      childList: !0,
      subtree: !0,
      characterData: s,
      attributes: !0,
      ...s ? {} : { attributeFilter: ["is_system"] },
      attributeOldValue: !0
    }), s && (typeof IntersectionObserver == "function" && (this.proximity = new IntersectionObserver(
      () => {
        this.suspended || this.schedule();
      },
      { root: e, rootMargin: "100% 0px" }
    )), typeof ResizeObserver == "function" && (this.ro = new ResizeObserver((i) => {
      if (!(this.suspended || this.dead)) {
        for (const r of i) this.pending.add(r.target);
        this.schedule();
      }
    }), this.ro.observe(e)))));
  }
  withdraw(e) {
    const t = this.bindings.get(e);
    if (t) {
      this.ownedCv.release(t.body);
      for (const s of t.paragraphs) this.ownedFont.release(s);
      this.bindings.delete(e);
    }
  }
  reset() {
    this.cancelJump?.(), this.scheduler.invalidate("node"), this.ownedCv.clear(), this.ownedFont.clear(), this.bindings.clear(), this.heights.reset(), this.pending.clear(), this.version++;
  }
  fluidityChanged() {
    this.connect(), this.ownedCv.clear(), this.heights.reset(), this.schedule();
  }
  typographyChanged() {
    this.connect(), this.version++, this.heights.reset(), this.ownedFont.clear(), this.schedule();
  }
  changed() {
    this.suspended = this.host.view().streaming, this.connect(), this.reset(), this.schedule();
  }
  schedule() {
    this.dead || this.disabled || this.scheduler.schedule(
      "layout",
      "node",
      () => $(() => this.read(), null),
      (e) => e,
      (e) => {
        e ? e() : (this.disabled = !0, this.reset(), this.onStats({
          fluid: { ...this.initial(), disabledReason: F("fluidity", "unsupported") },
          paragraphs: 0,
          skipped: 0
        }));
      }
    );
  }
  read() {
    const e = this.host.view(), t = this.initial(), { prefs: s, applied: i } = this.layout(), r = !e.streaming && (s.fluidityEnabled || s.typographyEnabled) ? this.rows() : [], o = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), d = this.root?.getBoundingClientRect(), m = {};
    i && (m["font-family"] = "st-lightboat-font-" + i), s.fontSizePx !== null && (m["font-size"] = s.fontSizePx + "px"), s.lineHeight !== null && (m["line-height"] = String(s.lineHeight));
    const b = { ...t.skipped };
    let y = 0, w = 0;
    if (this.root && this.pending.has(this.root) && this.heights.reset(), !e.streaming && d && (s.typographyEnabled || s.fluidityEnabled) && !_e(this.host.doc))
      for (const [C, a] of r.entries()) {
        const k = Number(a.getAttribute("mesid")), P = e.messages[k];
        if (!P || !ne(P).ordinary || !a.isConnected || String(k) !== a.getAttribute("mesid")) {
          b.unsupportedOrUnknown++, w++;
          continue;
        }
        const Z = a.querySelector(".mes_text"), G = [a, Z].some((f) => {
          if (!f) return !1;
          const O = this.host.doc.defaultView?.getComputedStyle(f);
          return !!(O?.contain && O.contain !== "none") || !!(O?.contentVisibility && O.contentVisibility !== "visible" && !this.ownedCv.has(f)) || f.classList.contains(ie) && !this.ownedCv.has(f);
        }), v = ze(
          a,
          a.contains(this.host.doc.activeElement) || J(this.host.doc, a),
          G,
          (f) => this.ownedFont.ownsOnly(f),
          (f) => this.host.doc.defaultView?.getComputedStyle(f).display === "none"
        );
        if ("reason" in v) {
          b[v.reason]++, w++;
          continue;
        }
        if (c.set(a, { ...v, message: P }), s.typographyEnabled && Object.keys(m).length && v.paragraphs.length)
          for (const f of v.paragraphs) u.set(f, m);
        else w++;
        if (C >= r.length - _.tailProtectedMountedCount) {
          b.tailProtected++;
          continue;
        }
        if (y++, !s.fluidityEnabled || !t.browserSupported) continue;
        const q = v.body.getBoundingClientRect(), T = Math.max(250, d.height), L = d.height > 0 && (q.bottom < d.top - T || q.top > d.bottom + T);
        let B = this.heights.lookup(P, v.body, q.width, this.version);
        (!B || this.pending.has(v.body) || !this.ownedCv.has(v.body)) && (B = q.height > 0 && q.width > 0 && Number.isFinite(q.height) ? q.height : null, B && this.heights.put(P, {
          swipeKey: P.swipe_id,
          contentVersion: P.mes,
          node: v.body,
          containerWidthPx: q.width,
          typographyVersion: this.version,
          heightPx: B
        })), B && Ne(C, r.length, L, B) && o.set(v.body, {
          "content-visibility": "auto",
          "contain-intrinsic-height": "auto " + B + "px"
        });
      }
    return this.pending.clear(), () => {
      this.suspended = e.streaming, this.bindings = c, this.ownedFont.reconcile(u), this.ownedCv.reconcile(o);
      const C = new Set([...c.values()].map((a) => a.body));
      for (const a of this.observed)
        C.has(a) || (this.ro?.unobserve(a), this.proximity?.unobserve(a));
      for (const a of C)
        this.observed.has(a) || (this.ro?.observe(a), this.proximity?.observe(a));
      this.observed = C, this.onStats({
        fluid: {
          ...t,
          skipped: b,
          streamingDeferred: e.streaming,
          mountedEligibleCount: y,
          activelyManagedCount: this.ownedCv.size
        },
        paragraphs: this.ownedFont.size,
        skipped: w
      });
    };
  }
  async locate(e, t) {
    this.cancelJump?.();
    const s = this.host.doc, i = e.originalIndex, r = this.node(i), o = this.host.view(), u = o.messages[i];
    return !u || o.session.kind === "none" || e.chatLoadEpoch !== o.session.loadEpoch ? { ok: !0, data: { located: !1, reason: "stale" } } : r ? J(s) ? { ok: !0, data: { located: !1, reason: "cancelled_by_user" } } : new Promise((c) => {
      const d = [], m = (y, w = "stale") => {
        re(d), this.cancelJump = void 0, c({ ok: !0, data: y ? { located: y } : { located: y, reason: w } });
      }, b = () => m(!1);
      this.cancelJump = b;
      for (const y of ["wheel", "touchstart", "pointerdown", "keydown", "selectionchange"]) {
        const w = () => {
          (y !== "selectionchange" || J(s)) && m(!1, "cancelled_by_user");
        };
        s.addEventListener(y, w, !0), d.push(() => s.removeEventListener(y, w, !0));
      }
      d.push(
        ve(() => {
          if (J(s)) return m(!1, "cancelled_by_user");
          const y = this.host.view();
          if (!t() || y.session.kind === "none" || y.session.loadEpoch !== e.chatLoadEpoch || y.messages[i] !== u || !r.isConnected || this.node(i) !== r || J(s))
            return b();
          m(
            $(() => (r.scrollIntoView({ block: "center", behavior: "instant" }), !0), !1)
          );
        })
      );
    }) : {
      ok: !0,
      data: {
        located: !1,
        reason: "unmounted",
        unmountedApproxGap: Math.max(0, Number(this.rows()[0]?.getAttribute("mesid") ?? i) - i)
      }
    };
  }
  destroy() {
    this.dead = !0, this.observer?.disconnect(), this.ro?.disconnect(), this.proximity?.disconnect(), this.observed.clear(), re(this.cleanup), this.reset();
  }
}
let Oe = 0;
class He {
  constructor(e, t, s, i) {
    this.view = e, this.block = t, this.notify = s, this.mounted = i;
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
    pageSize: _.navigatorPageSize,
    totalMatched: 0,
    truncated: !1,
    busy: !1,
    items: [],
    error: null
  };
  resolve(e, t, s) {
    const i = this.rows.get(e), r = s.messages[t];
    return !!i && i.id === t && !!r && de(i.view, s) && xe(i.data, ue(r));
  }
  clear() {
    this.serial = ++Oe, this.ids = [], this.rows.clear(), this.state = {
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
      const i = this.mounted(s.originalIndex);
      return s.isMounted === i ? s : (e = !0, { ...s, isMounted: i });
    });
    e && (this.state = { ...this.state, items: t }, this.notify());
  }
  fresh(e) {
    for (const [t, s] of this.rows) if (!this.resolve(t, s.id, e)) return !1;
    return !0;
  }
  async search(e = this.state.query, t = this.state.filter, s = 1) {
    this.clear();
    const i = this.serial, r = this.view(), o = e.trim().toLowerCase();
    if (r.streaming) {
      this.state = { ...this.state, query: e, filter: t, page: 1 }, this.notify();
      return;
    }
    const u = /^\d+$/.test(o);
    this.state = { ...this.state, query: e, filter: t, page: 1, busy: !0 }, this.notify();
    const c = [];
    for (let d = r.messages.length - 1, m = 0; d >= 0; d--, m++) {
      if (m && m % _.searchChunkSize === 0 && await new Promise((C) => setTimeout(C, 0)), !this.active || i !== this.serial) return;
      const b = r.messages[d];
      if (!b) continue;
      const { ordinary: y, hidden: w } = ne(b);
      if (!(t === "hidden_or_system" && !w) && !(o && (u ? d !== Number(o) : !y || !String(b.mes).toLowerCase().includes(o))) && (c.push(d), c.length > _.searchMaxResults))
        break;
    }
    if (!(!this.active || i !== this.serial)) {
      if (!de(r, this.view())) {
        this.clear(), this.notify();
        return;
      }
      this.ids = c.slice(0, _.searchMaxResults), this.state = {
        ...this.state,
        busy: !1,
        totalMatched: this.ids.length,
        truncated: c.length > this.ids.length
      }, this.page(Math.min(s, Math.max(1, Math.ceil(this.ids.length / _.navigatorPageSize))));
    }
  }
  page(e) {
    if (!this.active || !Number.isSafeInteger(e) || e < 1 || e > Math.max(1, Math.ceil(this.ids.length / _.navigatorPageSize)))
      return;
    this.rows.clear();
    const t = this.view(), s = [];
    for (const i of this.ids.slice((e - 1) * _.navigatorPageSize, e * _.navigatorPageSize)) {
      const r = t.messages[i];
      if (!r) continue;
      const { ordinary: o, hidden: u } = ne(r), c = this.mounted(i);
      if (o) {
        const d = Symbol();
        this.rows.set(d, { id: i, data: ue(r), view: t }), s.push({
          kind: "eligible_visible",
          originalIndex: i,
          rowToken: d,
          isMounted: c,
          authorName: typeof r.name == "string" ? he(r.name) : "",
          snippet: he(String(r.mes)),
          ...this.permission(i, t)
        });
      } else (!this.state.query.trim() || /^\d+$/.test(this.state.query.trim())) && s.push({
        kind: "non_eligible_or_hidden",
        originalIndex: i,
        statusLabel: u ? "隐藏或系统" : "特殊或未知",
        isMounted: c,
        isIndexZero: i === 0,
        canRequestSingleHide: !1
      });
    }
    this.state = { ...this.state, page: e, items: s }, this.notify();
  }
  destroy() {
    this.active = !1, this.clear();
  }
}
function ae(l) {
  return {
    id: l.id,
    displayName: l.displayName,
    format: l.format,
    sizeBytes: l.sizeBytes,
    createdAtMs: l.createdAtMs,
    internalFamily: "st-lightboat-font-" + l.id
  };
}
const D = "fonts";
function Re(l) {
  function e(t, s) {
    return new Promise((i, r) => {
      const o = l.transaction(D, t);
      o.onabort = () => r(o.error ?? new Error("tx_aborted"));
      const u = s(o.objectStore(D));
      o.oncomplete = () => i(u.result);
    });
  }
  return {
    close: () => l.close(),
    async list(t) {
      return new Promise((s, i) => {
        const r = [], o = l.transaction(D, "readonly"), u = o.objectStore(D).index("account").openCursor(t);
        u.onsuccess = () => {
          const c = u.result;
          if (!c) return;
          const d = c.value;
          d.account === t && ee(d.id) && typeof d.displayName == "string" && r.push(ae(d)), c.continue();
        }, o.onabort = () => i(o.error), o.oncomplete = () => s(r);
      });
    },
    async get(t, s) {
      const i = await e("readonly", (r) => r.get([t, s]));
      return i?.account === t && i.id === s ? i : void 0;
    },
    async add(t) {
      await e("readwrite", (s) => s.add(t));
    },
    async remove(t, s) {
      await e("readwrite", (i) => i.delete([t, s]));
    }
  };
}
function Te(l = indexedDB) {
  return new Promise((e, t) => {
    const s = l.open(te.fontDbName, te.fontDbVersion);
    let i = !1;
    s.onupgradeneeded = () => {
      if (i) {
        s.transaction?.abort();
        return;
      }
      s.result.createObjectStore(D, { keyPath: ["account", "id"] }).createIndex("account", "account");
    }, s.onblocked = () => {
      i = !0, t(new Error("blocked"));
    }, s.onerror = () => t(s.error), s.onsuccess = () => {
      const r = s.result;
      if (i || !r.objectStoreNames.contains(D)) {
        r.close(), t(new Error("ownership_conflict"));
        return;
      }
      r.onversionchange = () => r.close(), e(Re(r));
    };
  });
}
class je {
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
function Ve(l) {
  const e = l.name.toLowerCase().match(/\.(woff2|woff|ttf|otf)$/)?.[1];
  return !e || !_.fontAllowedExtensions.some((t) => t === "." + e) || !Number.isSafeInteger(l.size) || l.size < 4 || l.size > _.fontFileMaxBytes ? null : e;
}
function Y(l) {
  return Se(l) && l.name === "QuotaExceededError" ? "quota_exceeded" : "tx_aborted";
}
function Ge(l) {
  return async (e, t) => {
    const s = typeof t.arrayBuffer == "function" ? await t.arrayBuffer() : await new Response(t).arrayBuffer(), i = await new FontFace(e, s).load();
    return { add: () => l.fonts.add(i), remove: () => l.fonts.delete(i) };
  };
}
class De {
  constructor(e, t, s, i, r) {
    this.account = e, this.decode = t, this.update = r;
    const o = e();
    this.store = new je(s, () => U(e())), this.state = {
      account: o,
      userEnabled: i.typographyEnabled,
      requestedFontId: null,
      appliedFontId: null,
      loadGeneration: 0,
      registrationStatus: "unselected",
      registrationError: null,
      txStatus: { status: "idle" },
      fontSizePx: i.fontSizePx,
      lineHeight: i.lineHeight,
      previewText: _.defaultPreviewText.slice(0, _.previewTextMaxChars),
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
    const e = U(this.state.account);
    return !this.dead && e && e === U(this.account()) ? e : null;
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
        const i = await s.list(e);
        if (this.key() && t === this.listing) {
          const r = i.filter(
            (o) => ee(o.id) && typeof o.displayName == "string" && _.fontAllowedExtensions.some((u) => u === "." + o.format) && Number.isSafeInteger(o.sizeBytes) && o.sizeBytes > 0 && o.sizeBytes <= _.fontFileMaxBytes && Number.isFinite(o.createdAtMs)
          ).map((o) => ({
            id: o.id,
            displayName: o.displayName.slice(0, 160),
            format: o.format,
            sizeBytes: o.sizeBytes,
            createdAtMs: o.createdAtMs,
            internalFamily: "st-lightboat-font-" + o.id
          }));
          this.patch({ fonts: r });
        }
      } catch (s) {
        this.key() && t === this.listing && this.patch({ registrationError: F("typography", Y(s)) });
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
    if (!this.state.userEnabled) return g("typography", "access_denied");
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
    if (!t || !ee(e) || this.removing === e) return g("typography", "access_denied");
    const s = ++this.seq, i = () => s === this.seq && !!this.key();
    this.patch({ requestedFontId: e, registrationStatus: "loading", registrationError: null });
    let r = "file_missing";
    try {
      const o = await this.store.connection(t);
      if (!i()) return g("typography", "stale_expired");
      const u = await o.get(t, e);
      if (!i()) return g("typography", "stale_expired");
      if (!u || u.account !== t || u.id !== e || u.blob.size > _.fontFileMaxBytes) throw Error();
      r = "decode_failed";
      const c = await this.decode(ae(u).internalFamily, u.blob);
      return i() ? (c.add(), this.drop(), this.face = c, this.patch({ appliedFontId: e, registrationStatus: "registered", registrationError: null }, !0), V) : g("typography", "stale_expired");
    } catch {
      return i() ? (this.patch({
        registrationStatus: r === "file_missing" ? "file_missing" : "load_failed",
        registrationError: F("typography", r)
      }), g("typography", r)) : g("typography", "stale_expired");
    }
  }
  busy() {
    return ["uploading", "deleting"].includes(this.state.txStatus.status);
  }
  async upload(e) {
    const t = this.key();
    if (!t) return g("typography", "access_denied");
    if (this.busy()) return g("typography", "busy");
    const s = e instanceof Blob && typeof e.name == "string" ? Ve(e) : null;
    if (!s) {
      const u = F("typography", "invalid_input");
      return this.patch({ txStatus: { status: "failed", action: "upload", error: u } }), { ok: !1, error: u };
    }
    const i = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (u) => u.toString(16).padStart(2, "0")
    ).join(""), r = {
      account: t,
      id: i,
      displayName: e.name.slice(0, 160),
      internalFamily: "st-lightboat-font-" + i,
      format: s,
      sizeBytes: e.size,
      createdAtMs: Date.now(),
      blob: e
    };
    this.patch({ txStatus: { status: "uploading", fileName: r.displayName } });
    let o = !0;
    try {
      await this.decode(r.internalFamily, e), o = !1;
      const u = await this.store.connection(t);
      if (!this.key()) return g("typography", "stale_expired");
      if (await u.add(r), !this.key()) return g("typography", "stale_expired");
      this.listing++;
      const c = ae(r);
      return this.patch({
        fonts: [...this.state.fonts, c],
        txStatus: { status: "succeeded", action: "upload", fontId: i }
      }), { ok: !0, data: c };
    } catch (u) {
      const c = o ? "decode_failed" : Y(u);
      return this.key() && this.patch({ txStatus: { status: "failed", action: "upload", error: F("typography", c) } }), g("typography", c);
    }
  }
  async remove(e) {
    const t = this.key();
    if (!t) return g("typography", "access_denied");
    if (this.busy()) return g("typography", "busy");
    if (!ee(e) || !this.state.fonts.some((s) => s.id === e)) {
      const s = F("typography", "file_missing");
      return this.patch({ txStatus: { status: "failed", action: "delete", error: s } }), { ok: !1, error: s };
    }
    this.removing = e, this.state.requestedFontId === e && this.seq++, this.patch({ txStatus: { status: "deleting", fontId: e } });
    try {
      const s = await this.store.connection(t);
      if (!this.key()) return g("typography", "stale_expired");
      if (await s.remove(t, e), !this.key()) return g("typography", "stale_expired");
      this.listing++;
      const i = this.state.appliedFontId === e;
      i && (this.seq++, this.drop());
      const r = i ? null : this.state.appliedFontId;
      return this.patch(
        {
          fonts: this.state.fonts.filter((o) => o.id !== e),
          txStatus: { status: "succeeded", action: "delete", fontId: e },
          ...i || this.state.requestedFontId === e ? {
            appliedFontId: r,
            requestedFontId: r,
            registrationError: null,
            registrationStatus: r ? "registered" : "unselected"
          } : {}
        },
        i
      ), V;
    } catch (s) {
      return this.key() && this.patch({
        txStatus: { status: "failed", action: "delete", error: F("typography", Y(s)) },
        ...this.state.requestedFontId === e ? {
          requestedFontId: this.state.appliedFontId,
          registrationStatus: this.face ? "registered" : "unselected"
        } : {}
      }), g("typography", Y(s));
    } finally {
      this.removing = null;
    }
  }
  destroy() {
    this.dead = !0, this.seq++, this.drop(), this.store.destroy();
  }
}
function We() {
  return {
    origin: () => location.origin,
    storage: () => localStorage,
    estimate: () => navigator.storage.estimate()
  };
}
function Ke(l) {
  return /backup|snapshot/i.test(l) ? "suspected_snapshot_or_backup" : /draft|temp/i.test(l) ? "suspected_draft_or_temp" : /theme|css/i.test(l) ? "suspected_theme_or_style" : /debug|log/i.test(l) ? "suspected_log_or_debug" : /extension|plugin/i.test(l) ? "suspected_extension_data" : /^sillytavern/i.test(l) ? "suspected_native_core" : "suspected_unknown";
}
class Qe {
  constructor(e, t) {
    this.access = e, this.publish = t;
  }
  serial = 0;
  items = [];
  state = {
    origin: null,
    scopeKnown: !1,
    scopeNote: te.storageScopeNote,
    searchQuery: "",
    scanStatus: "idle",
    scanGeneration: 0,
    scannedAtMs: null,
    totalItemsCount: null,
    filteredItems: [],
    lastError: null,
    localStorageMetric: { status: "unavailable", error: F("cleaner", "unsupported") },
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
    }, this.publish(), e !== this.serial) return g("cleaner", "stale_expired");
    const t = [];
    let s = null, i, r = { status: "unavailable" };
    try {
      s = this.access.origin();
      const o = this.access.storage(), u = o.length;
      let c = 0;
      for (let d = 0; d < u; d++) {
        if (d > 0 && d % 100 === 0 && await new Promise((w) => setTimeout(w, 0)), e !== this.serial) return g("cleaner", "stale_expired");
        const m = o.key(d);
        if (m === null) throw Error();
        const b = o.getItem(m);
        if (b === null) throw Error();
        const y = 2 * (m.length + b.length);
        c += y, t.push({ key: m, approxTextBytes: y, suspectedCategory: Ke(m) });
      }
      i = { status: "ready", keyCount: u, approxTextBytes: c };
    } catch {
      i = { status: "error", error: F("cleaner", "access_denied") };
    }
    try {
      const o = await this.access.estimate?.();
      o && typeof o.usage == "number" && Number.isFinite(o.usage) && o.usage >= 0 && (r = {
        status: "ready",
        usageBytes: o.usage,
        quotaBytes: typeof o.quota == "number" ? o.quota : null
      }), this.access.origin() !== s && (i = { status: "error", error: F("cleaner", "stale_expired") }, r = { status: "unavailable" }, s = null);
    } catch {
      r = { status: "unavailable" };
    }
    return this.serial !== e ? g("cleaner", "stale_expired") : (i.status === "ready" && (this.items = t), this.state = {
      ...this.state,
      origin: s,
      scopeKnown: !!s && s !== "null",
      scanStatus: i.status === "ready" ? "ready" : "error",
      scannedAtMs: i.status === "ready" ? Date.now() : this.state.scannedAtMs,
      localStorageMetric: i,
      siteEstimateMetric: r,
      lastError: i.status === "ready" ? null : i.error,
      totalItemsCount: i.status === "ready" ? t.length : null
    }, this.search(this.state.searchQuery), i.status === "ready" ? V : g("cleaner", "access_denied"));
  }
  destroy() {
    this.serial++, this.items = [];
  }
}
let be = 0;
function Xe(l = {}) {
  let e = ++be, t = 0, s, i = ge, r = !1, o = !1, u = !1;
  const c = /* @__PURE__ */ new Set(), d = [];
  function m(n) {
    if (s = Me(n), !r) {
      if (o) {
        u = !0;
        return;
      }
      o = !0;
      try {
        for (let h = 0; h < 2; h++) {
          u = !1;
          for (const S of [...c]) {
            if (r) break;
            c.has(S) && $(() => S(s), void 0);
          }
          if (!u) break;
        }
      } finally {
        o = !1;
      }
    }
  }
  const b = () => ({ revision: ++t, instanceGeneration: e });
  function y(n, h = null, S = ge, A = "loaded_from_host") {
    e = ++be, i = S, re(d), m(
      n === "url_forced_safe" ? { ...b(), mode: n, urlForcedSafe: !0, error: h } : n === "persisted_safe" ? { ...b(), mode: n, urlForcedSafe: !1, error: h, persistenceStatus: A } : { ...b(), mode: n, urlForcedSafe: !1, error: h }
    );
  }
  function w() {
    r || (r = !0, c.clear(), y("destroyed"));
  }
  const C = {
    get mode() {
      return s.mode;
    },
    get actions() {
      return i;
    },
    getState: () => s,
    subscribe(n) {
      if (!r) {
        if (i.kind === "business" && !o && i.refreshContextSnapshot(), r) return () => c.delete(n);
        c.add(n), $(() => n(s), void 0);
      }
      return () => {
        c.delete(n);
      };
    },
    destroy: w
  };
  if (pe(l.search ?? "") || pe(globalThis.location?.search ?? ""))
    return y("url_forced_safe"), C;
  const a = new ke(l.host ?? Ee(), l.document ?? document), k = a.settings();
  if (k.status !== "known_writable")
    return y(
      "config_safe",
      k.status === "unreadable_readonly" ? k.error : F("config", "config_unknown_version")
    ), C;
  if (k.preferences.persistedSafeMode)
    return P(), C;
  function P(n = null, h = "loaded_from_host") {
    if (r) return;
    const S = Object.freeze({
      kind: "persisted_recovery",
      getRecoveryInstructions: () => "仅可退出持久直通，退出后请重载页面。",
      async exitAndReloadRequired() {
        const A = (X = !1) => ({
          ...X ? g("runtime", "stale_expired") : g("config", "access_denied"),
          persistenceStatus: "save_rejected_page_only"
        });
        if (r || S !== i) return A(!0);
        const z = a.settings();
        if (z.status !== "known_writable") return A();
        const Q = await a.save({ ...z.preferences, persistedSafeMode: !1 });
        return r || S !== i ? A(!0) : Q ? { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" } : A();
      }
    });
    y("persisted_safe", n, S, h);
  }
  const Z = e;
  let G = k;
  const v = () => G.preferences, q = new Be(l.requestFrame), T = Ce(a.doc), L = () => !r && e === Z, B = a.account();
  function f() {
    return L() ? U(a.account()) !== U(B) ? (y("config_safe", F("account", "stale_expired")), !1) : !0 : !1;
  }
  a.start();
  let O = !1, W = 0;
  const K = new Qe(l.storage ?? We(), I), M = new De(
    () => a.account(),
    l.decodeFont ?? Ge(a.doc),
    l.openFonts ?? Te,
    v(),
    (n) => {
      L() && (n && N.typographyChanged(), I());
    }
  ), N = new Le(
    a,
    q,
    () => ({ prefs: v(), applied: M.state.appliedFontId }),
    (n) => {
      L() && (j = n.fluid, oe = n.paragraphs, ce = n.skipped, I());
    },
    (n) => H(!1, void 0, n)
  );
  let j = N.initial(), oe = 0, ce = 0;
  const x = new Fe(a, T, Z, () => {
    L() && (p.state.busy ? I() : p.page(p.state.page));
  }), p = new He(
    () => a.view(),
    (n, h) => x.blocked(n, h),
    I,
    (n) => !!N.node(n)
  );
  function H(n = !0, h, S = !1) {
    if (!O || !f()) return;
    const A = n && a.reconcileGeneration(), z = a.view();
    if (S || A || !z.streaming && x.awaitingResume || !x.fresh(z) || !p.fresh(z)) {
      const Q = h ?? p.state.page;
      x.invalidate(T.state.status === "in_flight"), p.clear(), N.changed(), z.streaming ? I() : p.search(p.state.query, p.state.filter, Q);
      return;
    }
    x.downgrade(z) || s.mode === "normal" && s.context.commandStatus.status !== z.command.status ? p.state.busy ? I() : p.refreshPermissions(z) : p.refreshMounted();
  }
  function I() {
    if (!O || !f()) return;
    const n = a.view();
    x.downgrade(n), m({
      ...b(),
      mode: "normal",
      urlForcedSafe: !1,
      preferences: G,
      account: B,
      fluidity: j,
      context: {
        session: n.session,
        keepRecentInput: x.raw,
        validKeepRecentN: x.n,
        commandStatus: n.command,
        eligibilityStats: x.stats,
        preview: x.preview,
        submission: x.submission,
        navigator: p.state
      },
      typography: { ...M.state, appliedParagraphCount: oe, skippedMessageCount: ce },
      cleaner: K.state
    });
  }
  const E = () => g("runtime", "stale_expired");
  let le = 0;
  async function R(n) {
    if (!f()) return E();
    const h = { ...v(), ...n }, S = v();
    if (Object.keys(n).every((X) => S[X] === h[X])) return V;
    const A = ++le;
    G = {
      status: "known_writable",
      preferences: h,
      pageOnlyFallback: !1,
      lastSaveError: null
    }, h.fluidityEnabled !== j.userEnabled && (j = { ...j, userEnabled: h.fluidityEnabled }, N.fluidityChanged());
    const z = a.save(h);
    (h.typographyEnabled !== M.state.userEnabled || h.lineHeight !== M.state.lineHeight || h.fontSizePx !== M.state.fontSizePx) && M.apply(h), I();
    const Q = await z;
    return !f() || A !== le ? E() : Q ? V : (G = {
      status: "known_writable",
      preferences: h,
      pageOnlyFallback: !0,
      lastSaveError: F("config", "access_denied")
    }, I(), g("config", "access_denied"));
  }
  async function we(n) {
    if (!f()) return E();
    const h = ++W, S = await M.select(n);
    return !f() || h !== W ? E() : S.ok ? R({ selectedFontId: n }) : S;
  }
  return i = Object.freeze({
    kind: "business",
    async setPersistedSafeMode(n) {
      if (!f()) return E();
      if (n !== !0) return g("config", "invalid_input");
      const h = a.save({ ...v(), persistedSafeMode: !0 });
      if (h === !1)
        return P(F("config", "access_denied"), "save_rejected_page_only"), g("config", "access_denied");
      P(null, "save_requested_debounced");
      const S = e, A = await h;
      return r || e !== S ? E() : A ? V : (P(F("config", "access_denied"), "save_rejected_page_only"), g("config", "access_denied"));
    },
    resetOwnPreferences() {
      return f() ? (W++, R(Ie)) : Promise.resolve(E());
    },
    setFluidityEnabled(n) {
      return typeof n == "boolean" ? R({ fluidityEnabled: n }) : Promise.resolve(g("fluidity", "invalid_input"));
    },
    refreshContextSnapshot() {
      H();
    },
    refreshHostTruncation() {
      H(), f() && (j = { ...j, hostTruncation: a.truncation() }, I());
    },
    setKeepRecentInput(n) {
      f() && typeof n == "string" && x.input(n);
    },
    openBatchHidePreview() {
      return H(!1), f() ? x.open() : E();
    },
    requestSingleHidePreview(n) {
      if (H(!1), !f()) return E();
      const h = a.view();
      return !n || h.session.kind !== "single" || h.session.loadEpoch !== n.chatLoadEpoch || !p.resolve(n.rowToken, n.originalIndex, h) ? g("context", "stale_expired") : x.open(n.originalIndex);
    },
    toggleBatchExcludeIndex(n) {
      return H(!1), f() ? x.exclude(n.previewRevision, n.originalIndex) : E();
    },
    cancelHidePreview(n) {
      f() && x.cancel(n);
    },
    async confirmHide(n) {
      if (H(!1), !f()) return E();
      const h = await x.submit(n);
      return f() ? h : E();
    },
    setNavigatorQuery(n) {
      f() && typeof n == "string" && n !== p.state.query && p.search(n);
    },
    setNavigatorFilter(n) {
      f() && (n === "all" || n === "hidden_or_system") && n !== p.state.filter && p.search(p.state.query, n);
    },
    setNavigatorPage(n) {
      !f() || !Number.isSafeInteger(n) || n < 1 || (H(!1, n), f() && !p.state.busy && n !== p.state.page && p.page(n));
    },
    async locateMountedMessage(n) {
      return !f() || n.queryGeneration !== p.state.queryGeneration || !p.state.items.some((h) => h.originalIndex === n.originalIndex) ? { ok: !0, data: { located: !1, reason: "stale" } } : N.locate(
        n,
        () => L() && n.queryGeneration === p.state.queryGeneration && p.state.items.some((h) => h.originalIndex === n.originalIndex)
      );
    },
    async setTypographyEnabled(n) {
      if (!f()) return E();
      if (typeof n != "boolean") return g("typography", "invalid_input");
      const h = ++W, S = await R({ typographyEnabled: n });
      return f() && h === W && n && v().selectedFontId && await M.select(v().selectedFontId), S;
    },
    selectBodyFont: we,
    setFontSizePx(n) {
      return n === null || fe(n, _.fontSizeMinPx, _.fontSizeMaxPx) ? R({ fontSizePx: n }) : Promise.resolve(g("typography", "invalid_input"));
    },
    setLineHeight(n) {
      return n === null || fe(n, _.lineHeightMin, _.lineHeightMax) ? R({ lineHeight: n }) : Promise.resolve(g("typography", "invalid_input"));
    },
    resetTypographyStyle: () => R({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(n) {
      return f() ? M.upload(n) : E();
    },
    async deleteLocalFont(n) {
      if (!f()) return E();
      const h = await M.remove(n);
      return h.ok && f() && v().selectedFontId === n ? R({ selectedFontId: null }) : h;
    },
    async rescanStorageCheckup() {
      return f() ? K.scan() : E();
    },
    setStorageSearchQuery(n) {
      f() && n !== K.state.searchQuery && K.search(n);
    }
  }), d.push(
    () => q.destroy(),
    () => x.destroy(),
    () => p.destroy(),
    () => K.destroy(),
    () => M.destroy(),
    () => N.destroy(),
    T.listen(() => {
      L() && (T.state.status !== "idle" && x.invalidate(), p.clear(), N.changed(), a.view().streaming || p.search(), I());
    })
  ), O = !0, I(), d.push(
    a.observe((n) => {
      if (f()) {
        if (n === "layout") {
          p.refreshMounted(), N.schedule();
          return;
        }
        q.invalidate("chat"), x.invalidate(), p.clear(), N.changed(), a.view().streaming || p.search(n === "session" ? "" : p.state.query), I();
      }
    })
  ), N.start(), a.view().streaming || p.search(), M.list(), v().typographyEnabled && v().selectedFontId && M.select(v().selectedFontId), C;
}
export {
  Xe as createController
};
