import { a as v, r as k, b as J } from "./results-Dtife7gz.js";
import { f as A } from "./createController-X2pM9A6k.js";
import { g as Z } from "./stHost-8mBbKUjq.js";
import { u as Y } from "./roots-sY3G9w5n.js";
class $ {
  constructor(e, i, s) {
    this.epoch = i, this.old = s, this.file = e.chatId, this.actor = e.characterId, this.group = e.groupId, this.chat = e.chat, this.prefix = e.chat?.slice(0, -1) ?? [], this.index = this.prefix.length, this.tail = e.chat?.at(-1);
  }
  file;
  actor;
  group;
  chat;
  prefix;
  tail;
  index;
  deleted = !1;
  processor;
  ai(e) {
    return e?.is_user === !1 && (e.is_system === !1 || e.is_system === void 0) && (e.is_hidden === !1 || e.is_hidden === void 0);
  }
  current(e, i) {
    return i === this.epoch && !!this.file && this.file === e.chatId && this.actor === e.characterId && this.group === e.groupId && this.chat === e.chat && (!this.processor || this.chat?.length === this.index + 1 && this.chat[this.index] === this.tail);
  }
  intact() {
    const e = this.chat;
    return !!e && this.index > 0 && this.prefix.length === this.index && !!this.prefix.at(-1) && this.prefix.every((i, s) => !!i && i === e[s]);
  }
  remove(e) {
    return this.deleted || this.processor || e !== this.index || this.chat?.length !== this.index || !this.ai(this.tail) || !this.intact() ? !1 : (this.deleted = !0, !0);
  }
  accept(e, i) {
    if (!this.deleted || e === this.old || e.type !== "regenerate" || e.messageId !== this.index || typeof i != "string" || e.result !== i) return !1;
    if (this.processor) return this.processor === e;
    const s = this.chat?.at(-1);
    return !s || this.chat?.length !== this.index + 1 || !this.intact() || s === this.tail || !this.ai(s) || this.prefix.includes(s) ? !1 : (this.processor = e, this.old = void 0, this.prefix = [], this.tail = s, !0);
  }
}
class X {
  armed = !1;
  processor = null;
  oscillations = 0;
  generation = 0;
  gesture = 0;
  displaced = !1;
  blocked = 0;
  reading = !1;
  badge = !1;
  reason = null;
  upFrom = 0;
  start() {
    this.end(), this.armed = !0, this.generation++, this.oscillations = this.blocked = 0, this.reason = null;
  }
  token(e) {
    return !this.armed || this.processor === e ? !1 : (this.cancelGesture(), this.processor = e, !0);
  }
  active(e) {
    return this.armed && !!this.processor && this.processor === e;
  }
  end() {
    this.armed = !1, this.processor = null, this.cancelGesture(), this.reading = this.badge = !1;
  }
  trip(e) {
    this.cancelGesture(), this.reason ??= e;
  }
  cancelGesture() {
    this.gesture++, this.displaced = !1;
  }
  up(e) {
    this.cancelGesture(), this.upFrom = e;
    const i = this.gesture, s = this.generation;
    return () => i === this.gesture && s === this.generation && this.reason === null;
  }
  observe(e, i, s) {
    Math.abs(i) < 5 ? (s && this.displaced && this.reading && ++this.oscillations >= 2 && this.trip("oscillation"), this.reading = this.badge = !1, this.cancelGesture()) : i > 0 && (s && e < this.upFrom && (this.displaced = this.reading = !0), this.reading && i > 48 && (this.badge = !0), i <= 24 && (this.badge = !1));
  }
  intercept(e, i) {
    return !this.processor || this.reason || i < 5 || e >= this.upFrom ? !1 : (this.displaced = this.reading = !0, this.badge ||= i > 48, this.blocked++, !0);
  }
  state(e) {
    return {
      active: this.processor !== null,
      reading: this.reading,
      showFollow: this.badge,
      leased: e,
      blockedWrites: this.blocked,
      reason: this.reason
    };
  }
}
const V = 80, ee = ".bai-bai-toolkit-long-chat-bottom-anchor";
function P(t, e) {
  const i = t.chatElement(), s = t.document.defaultView, g = s && Reflect.get(s, "jQuery"), r = typeof g == "function" && Reflect.get(g, "fn");
  return !k(i) || i.length !== 1 || i[0] !== e || !k(r) || typeof r.jquery != "string" || !r.jquery.startsWith("3.") || Object.getPrototypeOf(i) !== r || typeof r.scrollTop != "function" || Object.hasOwn(i, "scrollTop") || !Object.isExtensible(i) || i.scrollTop !== r.scrollTop || Y(t.document, i) !== e ? null : i;
}
function te(t) {
  const e = {};
  function i(...s) {
    return e.guard?.(this, s) ? this : Reflect.apply(t, this, s);
  }
  return { wrapper: i, slot: e };
}
function ie(t, e, i, s) {
  if (!e()) return null;
  const { wrapper: g, slot: r } = te(t.scrollTop);
  if (Object.hasOwn(t, "scrollTop")) return null;
  const b = () => {
    const o = Object.getOwnPropertyDescriptor(t, "scrollTop");
    return o?.value === g && o.configurable && o.writable && !o.enumerable;
  };
  return r.guard = (o, d) => v(() => !!b() && e(), !1) ? o === t && d.length === 1 && typeof d[0] == "number" && d[0] === t[0].scrollHeight && v(i, !1) : (v(s, void 0), !1), e() ? (Object.defineProperty(t, "scrollTop", { value: g, configurable: !0, writable: !0 }), () => (delete r.guard, !!b() && Reflect.deleteProperty(t, "scrollTop"))) : null;
}
function R(t, e) {
  const i = t.ownerDocument;
  if (!(e instanceof Element) || !t.contains(e) || i.getSelection()?.isCollapsed === !1 || i.querySelector('dialog[open],[aria-modal="true"]:not([hidden])') || e.closest(
    'input,textarea,button,select,[contenteditable="true"],[role="dialog"],[role="slider"],.swipe_left,.swipe_right'
  ))
    return !1;
  for (let s = e; s && s !== t; s = s.parentElement)
    if (s.scrollHeight > s.clientHeight && /auto|scroll|overlay/.test(i.defaultView?.getComputedStyle(s).overflowY ?? ""))
      return !1;
  return !0;
}
function j(t, e) {
  const i = t.document;
  if (!t.valid() || e !== t.root() || !e.isConnected || Y(i, t.chatElement()) !== e)
    return "stale";
  if (i.visibilityState === "hidden") return "background";
  const s = t.context().powerUserSettings;
  return !k(s) || s.waifuMode !== !1 || s.auto_scroll_chat_to_bottom !== !0 ? "unsupported" : e.querySelector(ee) || i.defaultView && Reflect.get(i.defaultView, "__stChatRenderOptimizerLoaded") ? "owner_conflict" : e.clientHeight <= 0 || t.arbiter.op !== "idle" || Z(i) || e.querySelector(".edit_textarea,.reasoning_edit_textarea") || !R(e, e) ? "busy" : null;
}
function S(t) {
  const e = t.processor();
  if (!k(e) || e.isStopped !== !1 || e.isFinished !== !1) return null;
  const i = e.abortController, s = k(i) ? i.signal : void 0;
  return k(s) && s.aborted === !0 ? null : e;
}
function se(t, e) {
  const i = new X(), s = v(() => P(t, e), null), g = s?.scrollTop;
  let r;
  const b = /* @__PURE__ */ new WeakSet();
  let o;
  const d = () => !r || t.valid() && r.current(t.context(), t.loadEpoch());
  let x, f, y, l = !0, n = 0, p = -1, u = null, E, I;
  const M = () => e.scrollHeight - e.clientHeight - e.scrollTop;
  function h() {
    const a = i.state(!!u);
    l && (!x || Object.keys(a).some((c) => a[c] !== x?.[c])) && (x = a, t.emit(a));
  }
  function C() {
    E?.(), E = void 0, clearTimeout(I), I = void 0;
    const a = u;
    u = null, a && !v(a, !1) && i.trip("owner_conflict");
  }
  function m() {
    n = 0, i.cancelGesture(), C();
  }
  function T(a) {
    m(), i.trip(a), h();
  }
  function W() {
    if (!l || !i.active(S(t)) || !t.generating()) return;
    if (!d()) return T("stale");
    m();
    const a = j(t, e);
    if (a === "busy") return;
    if (a) return T(a);
    const c = i.up(e.scrollTop);
    if (n = Date.now() + 180, !t.enhanced || !c()) return;
    const w = P(t, e), O = t.context().chat;
    if (!w || w !== s || w.scrollTop !== g || !O?.length || !O.at(-1))
      return T("owner_conflict");
    const U = w.scrollTop, z = O.length, Q = O.at(-1), G = t.arbiter.streamEpoch, B = Date.now() + V, H = () => {
      if (!l || !c() || !d() || Date.now() >= B || G !== t.arbiter.streamEpoch || !i.active(S(t)) || !t.generating() || j(t, e) || t.chatElement() !== w || Object.getPrototypeOf(w)?.scrollTop !== U)
        return !1;
      const _ = t.context().chat;
      return _ === O && _.length === z && _.at(-1) === Q;
    };
    p = G;
    const F = () => {
      G !== t.arbiter.streamEpoch ? (m(), h()) : T("owner_conflict");
    };
    if (u = v(
      () => ie(
        w,
        H,
        () => Array.from(e.querySelectorAll(".mes_media_wrapper img")).some(
          (_) => !_.complete
        ) || Array.from(
          e.querySelectorAll(".mes_media_wrapper video,.mes_media_wrapper audio")
        ).some((_) => _.readyState < 2) || !i.intercept(e.scrollTop, M()) ? !1 : (t.arbiter.user("reading"), queueMicrotask(h), !0),
        F
      ),
      null
    ), !u) return T("owner_conflict");
    const K = () => {
      C(), h();
    };
    E = A(() => {
      if (!v(H, !1)) {
        F();
        return;
      }
      E = A(K);
    }), I = setTimeout(K, V), h();
  }
  function L() {
    if (!l || !i.active(S(t))) return;
    i.observe(e.scrollTop, M(), Date.now() < n);
    const a = i.state(!!u);
    Math.abs(M()) < 5 ? (m(), t.arbiter.op === "idle" && t.arbiter.intent === "reading" && t.arbiter.user("follow")) : a.reading && t.arbiter.op === "idle" && t.arbiter.intent !== "reading" && t.arbiter.user("reading"), h();
  }
  function N() {
    o && b.add(o), o = void 0, r = void 0;
  }
  function D() {
    N(), clearTimeout(y), f?.(), f = void 0, m(), i.end(), h();
  }
  function q() {
    if (!l || !t.valid() || !t.generating()) {
      D();
      return;
    }
    if (i.state(!1).active && !S(t)) {
      D();
      return;
    }
    y = setTimeout(q, 1e3);
  }
  return h(), {
    up: W,
    cancel() {
      m(), h();
    },
    scroll: L,
    end: D,
    trip: T,
    start(a, c) {
      if (a || !l) return;
      m(), clearTimeout(y), y = setTimeout(q, 1e3);
      const w = !!r && !o;
      N(), i.start(), c === "regenerate" && (w || !t.valid() ? i.trip("stale") : r = new $(t.context(), t.loadEpoch(), t.processor())), t.arbiter.stream(), h();
    },
    deleted(a) {
      if (l) {
        if (!r || o || !d() || !r.remove(a)) return T("stale");
        m(), h();
      }
    },
    token(a) {
      if (!l) return;
      const c = S(t);
      if (c && b.has(c) || r && (!c || !d() || !r.accept(c, a))) {
        m(), i.trip("stale"), f ??= A(() => {
          f = void 0, h();
        });
        return;
      }
      !c || !i.token(c) || (o && b.add(o), o = c, t.arbiter.stream(), f ??= A(() => {
        f = void 0, l && (u && p !== t.arbiter.streamEpoch && m(), h());
      }));
    },
    follow() {
      if (!l || (m(), j(t, e))) return !1;
      const a = P(t, e);
      if (!a || a !== s || a.scrollTop !== g) return !1;
      t.arbiter.user("follow");
      const c = t.arbiter.write(() => a.scrollTop(e.scrollHeight));
      return c && (E = A(L)), h(), c;
    },
    dispose() {
      l = !1, D();
    }
  };
}
function oe(t) {
  const e = t.root(), { eventSource: i, eventTypes: s } = t.context(), g = t.document.defaultView;
  if (!e || !i || !s || !s.GENERATION_STARTED || !s.STREAM_TOKEN_RECEIVED || !g)
    return t.emit({ ...new X().state(!1), reason: "unsupported" }), { follow: () => !1, dispose: () => {
    } };
  const r = se(t, e), b = [];
  let o = !1;
  const d = (l, n) => {
    const p = s[l];
    if (p) {
      const u = (...E) => {
        o || v(() => n(...E), void 0);
      };
      b.push(() => i.removeListener(p, u)), i.on(p, u);
    }
  }, x = new AbortController(), f = { signal: x.signal, passive: !0 }, y = () => {
    o = !0, x.abort(), r.dispose(), J(b);
  };
  try {
    d("GENERATION_STARTED", (n, p, u) => r.start(u === !0, n)), d("STREAM_TOKEN_RECEIVED", r.token), d("GENERATION_STOPPED", r.end), d("GENERATION_ENDED", () => {
      (!S(t) || !t.generating()) && r.end();
    }), d("CHAT_CHANGED", r.end), d("MESSAGE_DELETED", r.deleted), e.addEventListener("scroll", r.scroll, f), e.addEventListener(
      "wheel",
      (n) => {
        !n.isTrusted || n.ctrlKey || n.metaKey || n.defaultPrevented || Math.abs(n.deltaX) >= Math.abs(n.deltaY) || !R(e, n.target) || (n.deltaY < 0 ? r.up() : r.cancel());
      },
      f
    ), e.addEventListener(
      "keydown",
      (n) => {
        !n.isTrusted || n.defaultPrevented || n.isComposing || n.metaKey || n.ctrlKey || n.altKey || !R(e, n.target) || (["Home", "PageUp", "ArrowUp"].includes(n.key) ? r.up() : ["End", "PageDown", "ArrowDown"].includes(n.key) && r.cancel());
      },
      f
    );
    let l = null;
    e.addEventListener(
      "pointerdown",
      (n) => {
        if (l = null, r.cancel(), !n.isTrusted || !n.isPrimary || !R(e, n.target)) return;
        const p = n.pointerType === "mouse" && n.target === e && n.offsetX >= e.clientWidth;
        (p || n.pointerType === "touch") && (l = { x: n.clientX, y: n.clientY, id: n.pointerId, bar: p });
      },
      f
    ), e.addEventListener(
      "pointermove",
      (n) => {
        if (!l || !n.isTrusted || n.pointerId !== l.id) return;
        const p = n.clientX - l.x, u = n.clientY - l.y;
        if (Math.abs(p) > Math.abs(u) && Math.abs(p) > 3) {
          l = null, r.cancel();
          return;
        }
        Math.abs(u) < 3 || ((l.bar ? -u : u) > 0 ? r.up() : r.cancel(), l.x = n.clientX, l.y = n.clientY);
      },
      f
    );
    for (const n of ["pointerup", "pointercancel"])
      e.addEventListener(
        n,
        () => {
          l = null;
        },
        f
      );
    return g.addEventListener("blur", () => r.trip("background"), f), t.document.addEventListener(
      "visibilitychange",
      () => {
        t.document.hidden && r.trip("background");
      },
      f
    ), { follow: r.follow, dispose: y };
  } catch (l) {
    throw y(), l;
  }
}
export {
  R as acceptsInput,
  ie as installScrollLease,
  oe as mountStream,
  se as streamGuard
};
