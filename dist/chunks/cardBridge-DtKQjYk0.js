import { r as q, b as ae, a as ce } from "./results-Dtife7gz.js";
import { f as he } from "./createController-X2pM9A6k.js";
function Z(t, e) {
  return !!e && t.stamp.documentEpoch === e.stamp.documentEpoch && t.stamp.accountEpoch === e.stamp.accountEpoch && t.stamp.loadEpoch === e.stamp.loadEpoch && t.stamp.configRev === e.stamp.configRev && t.stamp.moduleEpoch === e.stamp.moduleEpoch && t.messageHandle === e.messageHandle && t.sourceIndex === e.sourceIndex && t.swipeId === e.swipeId && t.contentRev === e.contentRev && t.nodeRev === e.nodeRev;
}
const ie = /^[a-zA-Z0-9_.:-]{1,96}$/;
function pe(t) {
  if (!q(t)) return !1;
  const e = t.stopped;
  return t.ack === !0 && typeof t.ticket == "string" && ie.test(t.ticket) && Array.isArray(e) && e.length > 0 && e.length <= 16 && Array.from(e).every((s) => typeof s == "string" && ie.test(s));
}
function G(t, e, s = 750) {
  return new Promise((o) => {
    const l = (d) => {
      e.removeEventListener("abort", i), clearTimeout(f), o(d);
    }, i = () => l(null), f = setTimeout(i, s);
    e.addEventListener("abort", i, { once: !0 }), t.then(l, i), e.aborted && i();
  });
}
async function me(t, e, s) {
  const o = new AbortController();
  try {
    return await G(t.resume(e, s, o.signal), o.signal) === !0;
  } catch {
    return !1;
  } finally {
    o.abort();
  }
}
function ge(t, e, s) {
  let o = null, l = null, i = !1;
  const f = () => (i = !0, o ? l ??= me(t, o, e) : Promise.resolve(!0));
  return { reply: t.prepare(e, s).then((h) => pe(h) ? (o = h.ticket, s.aborted || i ? (f(), null) : f) : null), discard: f };
}
class ve {
  constructor(e) {
    this.target = e;
  }
  phase = "active";
  since = 0;
  controller = null;
  returnTicket = null;
  media = null;
  uncover = null;
  eligible(e, s) {
    return this.phase === "active" && s && (this.phase = "eligible", this.since = e), this.phase === "eligible" && !s && (this.phase = "active"), this.phase === "eligible" && e - this.since >= 150;
  }
  cover(e) {
    this.uncover = e, this.phase = "covered";
  }
  async deepen(e, s, o, l) {
    if (this.phase !== "covered" || !o() || this.controller) return;
    const i = new AbortController();
    this.controller = i;
    const f = () => !i.signal.aborted && o();
    try {
      if (e) {
        const { reply: d, discard: h } = ge(e, this.target, i.signal);
        let p = !1;
        try {
          const b = await G(d, i.signal);
          if (!f()) return;
          if (!b) {
            l("protocol_failed");
            return;
          }
          this.returnTicket = b, this.phase = "suspended", p = !0;
        } finally {
          !p && !await h() && l("restore_failed");
        }
      } else if (s) {
        const d = await G(s.prepare(this.target, i.signal), i.signal);
        if (!f()) return;
        if (!d) {
          l("media_failed");
          return;
        }
        if (this.phase = "suspended", this.media = d, !d.commitRelease(this.target)) {
          this.media = null, this.phase = "covered", l("media_failed");
          return;
        }
        this.phase = "released";
      }
    } catch {
      f() && l(e ? "protocol_failed" : "media_failed");
    } finally {
      i.abort();
    }
  }
  /** 视觉还原和同节点静态 src 交还必须同步，恢复协议可随后排队。 */
  reveal() {
    if (this.phase === "waking") return null;
    this.phase = "waking", this.controller?.abort(), this.controller = null;
    let e = !0;
    try {
      this.media && (e = this.media.resume());
    } catch {
      e = !1;
    }
    this.media = null;
    try {
      this.uncover?.();
    } catch {
      e = !1;
    }
    this.uncover = null;
    const s = this.returnTicket;
    return this.returnTicket = null, e && !s ? (this.phase = "active", null) : async () => {
      const o = s ? await s() : !0;
      return this.phase = "active", o && e;
    };
  }
}
class oe {
  constructor(e) {
    this.done = e;
  }
  pending = [];
  running = 0;
  waiting = [];
  get size() {
    return this.running + this.pending.length;
  }
  enqueue(e, s) {
    this.pending.push({ action: e, distance: s }), this.pending.sort((o, l) => o.distance - l.distance), this.pump();
  }
  drain() {
    return this.size ? new Promise((e) => this.waiting.push(e)) : Promise.resolve();
  }
  pump() {
    for (; this.running < 2 && this.pending.length; ) {
      const { action: e } = this.pending.shift();
      this.running++, e().catch(() => !1).then((s) => {
        this.running--, this.done(s), this.pump(), this.size || this.waiting.splice(0).forEach((o) => o());
      });
    }
  }
}
const be = Symbol.for("st-lightboat.card-owner.v1"), C = "data-st-lightboat-cover", B = ".mes_text > .TH-render,.mes_text > [data-st-lightboat-card],.mes_media_wrapper > .mes_img_container";
function j(t) {
  const e = Object.getOwnPropertyDescriptor(t, be)?.value;
  return !q(e) || typeof e.prepare != "function" || typeof e.resume != "function" ? null : e;
}
function Q(t, e) {
  const s = t.closest(".mes"), o = t.parentElement;
  if (!s || s.parentElement !== e || !o || !t.matches(B) || o.parentElement !== s && !(o.parentElement?.classList.contains("mes_block") && o.parentElement.parentElement === s))
    return null;
  if (o.matches(".mes_media_wrapper")) {
    if (o.querySelectorAll(":scope > .mes_media_container").length !== 1 || !t.querySelector(":scope > img.mes_img:only-of-type") || t.matches(".img_swipes") || t.querySelector("video,audio,iframe,.mes_img_swipes"))
      return null;
  } else if (t.matches("div,section,article")) {
    if (!j(t)) {
      const l = t.querySelectorAll("iframe"), i = l[0];
      if (!t.classList.contains("TH-render") || l.length !== 1 || !i || !i.id.startsWith("TH-message--") || i.parentElement !== t || !(i.hasAttribute("srcdoc") || i.src.startsWith("blob:" + e.ownerDocument.location?.origin + "/")))
        return null;
    }
  } else return null;
  return s;
}
function ye(t, e, s, o) {
  if (!t.parentElement?.matches(".mes_media_wrapper") || !q(e.extra)) return null;
  const l = e.extra.media, i = t.querySelector(":scope > img.mes_img");
  if (!i || !i.complete || i.naturalWidth * i.naturalHeight < 512 * 512 || i.hasAttribute("srcset") || i.hasAttribute("onload") || i.hasAttribute("onerror") || !Array.isArray(l) || l.length !== 1 || !q(l[0]))
    return null;
  const f = i.getAttribute("src"), d = t.ownerDocument;
  if (!f || f.length > 1024 || f !== l[0].url) return null;
  const h = ce(() => new URL(f, d.baseURI), null);
  if (!h || !/^https?:$/.test(h.protocol) || h.origin !== d.location?.origin || h.search || h.hash || h.username || h.password || !/^\/user\/images\/.+\.jpe?g$/i.test(h.pathname) || /%2f|%5c/i.test(h.pathname) || i.currentSrc !== h.href)
    return null;
  const p = i.naturalWidth, b = i.naturalHeight;
  return {
    async prepare(I, w) {
      const y = new Image();
      if (typeof y.decode != "function" || !s() || (y.src = h.href, await y.decode(), w.aborted || !s() || y.naturalWidth !== p || y.naturalHeight !== b))
        return null;
      let E = !1;
      return {
        resourceKey: h.href,
        width: p,
        height: b,
        commitRelease(M) {
          return w.aborted || !Z(I, M) || !s() || i.parentElement !== t || i.currentSrc !== h.href || i.getAttribute("src") !== f || i.hasAttribute("srcset") || !o(f) || !t.hasAttribute(C) ? !1 : (i.removeAttribute("src"), E = !0, !0);
        },
        resume() {
          return E ? (E = !1, !o(f) || i.parentElement !== t || !t.hasAttribute(C) || i.hasAttribute("src") || i.hasAttribute("srcset") ? !1 : (i.setAttribute("src", f), !0)) : !0;
        }
      };
    }
  };
}
function we(t, e) {
  const s = t.getSelection();
  if (!s || s.isCollapsed) return !1;
  for (let o = 0; o < s.rangeCount; o++) if (s.getRangeAt(o).intersectsNode(e)) return !0;
  return !1;
}
function Ae(t, e) {
  const s = e.pictureInPictureElement;
  return t.contains(e.activeElement) || s && t.contains(s) || we(e, t) || t.matches(".last_mes,.editing,.is_editing") || t.querySelector(
    '.edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable="true"],input.del_checkbox:checked'
  ) ? !0 : Array.from(t.querySelectorAll("audio,video")).some((o) => !o.paused && !o.ended);
}
function Ee(t, e, s) {
  if (t.hasAttribute(C) || t.hasAttribute("inert") || e.height < 44 || e.width < 84) return null;
  const o = t.ownerDocument, l = o.defaultView?.getComputedStyle(t);
  if (!l || ["absolute", "fixed", "sticky"].includes(l.position) || ["none", "contents", "inline"].includes(l.display) || l.visibility === "hidden")
    return null;
  const i = t.offsetHeight || e.height, f = t.offsetWidth || e.width, d = o.createElement("button");
  d.type = "button", d.setAttribute("data-st-lightboat-wake", ""), d.style.cssText = "position:absolute;z-index:1;min-height:44px;max-width:100%;overflow-wrap:anywhere", d.textContent = "展开历史内容", d.addEventListener("click", s);
  const h = [
    ["width", f + "px"],
    ["height", i + "px"],
    ["box-sizing", "border-box"],
    ["visibility", "hidden"],
    ["content-visibility", "hidden"]
  ], p = t.hasAttribute("style"), b = [], I = () => {
    d.removeEventListener("click", s), d.remove(), ae(b), !p && t.getAttribute("style") === "" && t.removeAttribute("style"), t.getAttribute("inert") === "" && t.removeAttribute("inert"), t.getAttribute(C) === "v1" && t.removeAttribute(C);
  };
  try {
    t.before(d), t.setAttribute(C, "v1"), t.setAttribute("inert", "");
    for (const [w, y] of h) {
      const E = t.style.getPropertyValue(w), M = t.style.getPropertyPriority(w);
      t.style.setProperty(w, y, "important"), b.push(() => {
        t.style.getPropertyValue(w) === y && t.style.getPropertyPriority(w) === "important" && t.style.setProperty(w, E, M);
      });
    }
    return I;
  } catch {
    return I(), null;
  }
}
function _e(t) {
  let e = 2166136261;
  for (const s of [t.mes, q(t.extra) ? t.extra.display_text : null]) {
    if (typeof s == "string")
      for (let o = 0; o < s.length; o++) e = Math.imul(e ^ s.charCodeAt(o), 16777619);
    e = Math.imul(e ^ 65536, 16777619);
  }
  return e;
}
function Se(t) {
  const e = t.root(), s = t.document, o = { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0 };
  if (!e || !t.valid() || !Number.isInteger(t.keep) || t.keep < 1 || t.keep > 5)
    return t.emit({ ...o, reason: "unsupported" }), { dispose: () => Promise.resolve(), refresh: () => {
    } };
  let l = !0, i = null, f;
  const d = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), p = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Set(), I = /* @__PURE__ */ new WeakMap();
  let w = 0, y = null, E = null;
  const M = new AbortController(), R = { capture: !0, passive: !0, signal: M.signal }, J = new oe(() => {
  }), D = new oe((n) => {
    n || (i = "restore_failed"), P();
  }), N = (n) => {
    l && (i = n);
  }, X = () => l && e.isConnected && t.valid() && t.root() === e;
  function U(n) {
    return I.has(n) || I.set(n, ++w), I.get(n);
  }
  const Y = (n, a) => {
    if (!X() || h.has(n) || a.contains(y) || a.contains(E) || Q(n, e) !== a || Ae(a, s) || t.generating())
      return null;
    const r = a.getAttribute("mesid"), u = t.chat();
    if (!r || !/^[1-9]\d*$/.test(r)) return null;
    const g = Number(r), m = u[g];
    if (!m || g >= u.length - t.keep || m.is_system !== void 0 && m.is_system !== !1 || m.is_hidden !== void 0 && m.is_hidden !== !1)
      return null;
    const c = m.swipe_id ?? 0;
    if (typeof c != "number" || !Number.isSafeInteger(c) || c < 0) return null;
    const _ = n.querySelector(":scope > iframe,:scope > img.mes_img") ?? n;
    return {
      stamp: Object.freeze({ ...t.stamp }),
      messageHandle: U(m),
      sourceIndex: g,
      swipeId: c,
      contentRev: _e(m),
      nodeRev: U(_)
    };
  }, $ = (n) => p.get(n.card) === n && n.owner === j(n.card) && Z(n.session.target, Y(n.card, n.row));
  function le(n, a) {
    const r = n.session.target, u = t.chat()[r.sourceIndex];
    if (!u || U(u) !== r.messageHandle || (u.swipe_id ?? 0) !== r.swipeId || n.card.closest(".mes") !== n.row || n.row.getAttribute("mesid") !== String(r.sourceIndex))
      return !1;
    const g = q(u.extra) ? u.extra.media : null;
    return Array.isArray(g) && g.length === 1 && q(g[0]) && g[0].url === a;
  }
  function P() {
    if (!l) return;
    const n = { ...o, waking: D.size };
    for (const r of d)
      r.classList.contains("TH-render") && !j(r) && n.thUnmanaged++;
    for (const { session: r } of p.values())
      (r.phase === "suspended" || r.phase === "covered" || r.phase === "released") && n[r.phase]++;
    const a = { ...n, reason: i };
    (!f || Object.keys(a).some((r) => f?.[r] !== a[r])) && (f = a, t.emit(a));
  }
  function A(n, a = !1) {
    if (p.get(n.card) !== n) return;
    p.delete(n.card), a && h.add(n.card);
    const r = n.session.reveal();
    r && D.enqueue(r, a ? -1 : n.distance);
  }
  let z;
  function W() {
    l && !z && (z = he(de));
  }
  function V(n) {
    b.add(n), W();
  }
  function k() {
    for (const n of d) b.add(n);
    W();
  }
  let H, L, ee = e.scrollTop, O = 0;
  function te() {
    if (typeof IntersectionObserver > "u" || !e || !l || O === e.clientHeight)
      return;
    O = e.clientHeight, H?.disconnect(), L?.disconnect();
    const n = (a) => {
      for (const r of a)
        r.target instanceof HTMLElement && d.has(r.target) && V(r.target);
    };
    H = new IntersectionObserver((a) => {
      if (l) {
        for (const r of a) {
          if (!r.isIntersecting || !(r.target instanceof HTMLElement)) continue;
          const u = p.get(r.target);
          u && A(u);
        }
        n(a);
      }
    }, { root: e, rootMargin: O + "px 0px" }), L = new IntersectionObserver(n, { root: e, rootMargin: O * 2 + "px 0px" });
    for (const a of d)
      H.observe(a), L.observe(a);
  }
  function F(n) {
    const a = (r) => {
      !e || !Q(r, e) || d.has(r) || (d.add(r), H?.observe(r), L?.observe(r), V(r));
    };
    n instanceof HTMLElement && n.matches(B) && a(n);
    for (const r of n.querySelectorAll(B)) a(r);
  }
  function ne(n) {
    d.delete(n), b.delete(n), H?.unobserve(n), L?.unobserve(n);
    const a = p.get(n);
    a && A(a);
  }
  function ue(n) {
    if (!e || !$(n) || n.card.getAttribute(C) !== "v1" || !n.card.hasAttribute("inert"))
      return !1;
    const a = e.getBoundingClientRect(), r = n.card.getBoundingClientRect();
    return a.height > 0 && r.width >= 84 && r.height >= 44 && Math.max(a.top - r.bottom, r.top - a.bottom) > a.height;
  }
  function de() {
    if (z = void 0, !X() || !e) {
      for (const c of p.values()) A(c);
      N("stale"), P();
      return;
    }
    const n = e.getBoundingClientRect(), a = n.height, r = [], u = [], g = [];
    let m = 24;
    for (const c of b) {
      if (!m--) break;
      b.delete(c);
      const _ = Q(c, e);
      if (!_) {
        ne(c);
        continue;
      }
      const T = Y(c, _), x = c.getBoundingClientRect();
      let v = p.get(c);
      const S = Math.max(0, n.top - x.bottom, x.top - n.bottom);
      if (!T || a <= 0 || x.width < 84 || x.height < 44 || S <= a || v && (!Z(v.session.target, T) || v.row !== _)) {
        v && (v.distance = S, u.push(v));
        continue;
      }
      !v && S > a * 2 && (v = { card: c, row: _, owner: j(c), session: new ve(Object.freeze(T)), distance: S }, p.set(c, v)), v && (v.distance = S, v.session.eligible(Date.now(), S > a * 2) ? r.push({ e: v, box: x }) : v.session.phase === "eligible" ? g.push(c) : (v.session.phase === "active" || !c.hasAttribute(C) || !c.hasAttribute("inert")) && u.push(v));
    }
    for (const c of u.sort((_, T) => _.distance - T.distance)) A(c);
    for (const { e: c, box: _ } of r) {
      if (!$(c)) {
        A(c);
        continue;
      }
      const T = Ee(c.card, _, () => {
        A(c, !0), P();
      });
      if (!T) {
        A(c);
        continue;
      }
      c.session.cover(T);
      const x = () => ue(c), v = t.cooperate && !i ? c.owner : null, S = !v && !i && t.releaseMedia ? ye(
        c.card,
        t.chat()[c.session.target.sourceIndex],
        x,
        (fe) => le(c, fe)
      ) : null;
      (v || S) && J.enqueue(async () => {
        try {
          !i && x() && await c.session.deepen(v, S, x, N);
        } catch {
          N("protocol_failed");
        } finally {
          ce(x, !1) || A(c), P();
        }
        return !0;
      }, c.distance);
    }
    for (const c of g) b.add(c);
    b.size && W(), P();
  }
  const K = [];
  async function re() {
    await J.drain(), await D.drain();
  }
  function se() {
    if (!l) return re();
    l = !1, M.abort(), z?.(), H?.disconnect(), L?.disconnect(), ae(K);
    for (const n of p.values()) A(n);
    return y = E = null, b.clear(), d.clear(), re();
  }
  try {
    te(), F(e), K.push(
      t.hub.measure(e, () => {
        te(), k();
      })
    ), K.push(
      t.hub.watch(e, "layout", (n) => {
        if (!l) return;
        let a = !1;
        const r = /* @__PURE__ */ new Set();
        for (const u of n) {
          if (u.type === "childList") {
            u.target instanceof HTMLElement && u.target.matches(B) && F(u.target);
            for (const c of u.addedNodes) c instanceof Element && F(c);
            u.target === e && (a = !0);
          }
          const m = (u.target instanceof Element ? u.target : u.target.parentElement)?.closest(".mes");
          m && m.parentElement === e && r.add(m);
        }
        for (const u of d) {
          if (!u.isConnected || !e.contains(u)) {
            ne(u);
            continue;
          }
          const g = u.closest(".mes");
          if (!a && (!g || !r.has(g))) continue;
          const m = p.get(u);
          m && !$(m) && A(m), V(u);
        }
        a && P();
      })
    ), e.addEventListener(
      "scroll",
      () => {
        if (!l) return;
        const n = e.scrollTop, a = Math.abs(n - ee) >= e.clientHeight;
        if (ee = n, p.size && (a || !H || !L)) {
          const r = e.getBoundingClientRect(), u = [];
          for (const g of p.values()) {
            const m = g.card.getBoundingClientRect();
            m.bottom >= r.top - r.height && m.top <= r.bottom + r.height && u.push(g);
          }
          for (const g of u) A(g);
          u.length && W();
        }
        (!H || !L) && k();
      },
      R
    ), e.addEventListener(
      "compositionstart",
      (n) => {
        y = n.target instanceof Element ? n.target : null, k();
      },
      R
    ), e.addEventListener(
      "dragstart",
      (n) => {
        E = n.target instanceof Element ? n.target : null, k();
      },
      R
    ), e.addEventListener(
      "compositionend",
      () => {
        y = null, k();
      },
      R
    ), s.addEventListener(
      "dragend",
      () => {
        E = null, k();
      },
      R
    );
    for (const n of [
      "focusin",
      "focusout",
      "play",
      "pause",
      "enterpictureinpicture",
      "leavepictureinpicture",
      "load"
    ])
      e.addEventListener(n, k, R);
    return s.addEventListener("selectionchange", k, R), P(), { dispose: se, refresh: k };
  } catch (n) {
    throw se(), n;
  }
}
export {
  Se as mountCards
};
