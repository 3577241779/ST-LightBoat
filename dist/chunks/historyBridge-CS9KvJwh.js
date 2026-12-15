import { c as Y } from "./longChatEngine-Feor9ov9.js";
import { f as Z } from "./createController-COJlYUoy.js";
import { b as $ } from "./results-Dtife7gz.js";
import { b as ee } from "./roots-sY3G9w5n.js";
const x = /* @__PURE__ */ new WeakMap();
function te(e, n, i) {
  n.waiting = !0;
  const l = () => {
    n.waiting = !1, n.finished && x.get(e) === n && x.delete(e);
  };
  return i.then(l, (c) => {
    throw l(), c;
  });
}
const q = (e) => e.querySelector(":scope > .mes");
function g(e) {
  const n = e?.getAttribute("mesid"), i = Number(n);
  return i >= 0 && Number.isSafeInteger(i) && n === String(i) ? i : -1;
}
function ne(e) {
  const n = e.getBoundingClientRect();
  if (!(n.height > 0)) return null;
  const i = e.querySelectorAll(":scope > .mes");
  let l = 0, c = i.length;
  for (; l < c; ) {
    const p = l + c >>> 1;
    i[p].getBoundingClientRect().bottom > n.top ? c = p : l = p + 1;
  }
  const a = i[l];
  if (!a) return null;
  const t = a.getBoundingClientRect();
  return t.top >= n.bottom || !t.height || g(a) < 0 ? null : { node: a, id: g(a), y: t.top - n.top };
}
function j(e, n, i, l) {
  let c = q(e);
  for (let a = 0; a < i; a++) {
    if (!c || g(c) !== l - i + a) return !1;
    c = c.nextElementSibling;
  }
  return c === n && g(c) === l;
}
function le(e) {
  const { document: n, arbiter: i, more: l } = e, c = e.frame ?? Z, a = e.now ?? (() => performance.now()), t = e.root(), p = [];
  let b = !1, P = !1, R = !1, w = 0, d = 0, S, _, B, A;
  const E = () => !!(n.defaultView && Reflect.get(n.defaultView, "__stChatRenderOptimizerLoaded")) || !!t?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor");
  function r(o, s = null) {
    return !b && e.valid() && e.emit({ phase: o, reason: s, loaded: w, batch: d }), !1;
  }
  function D() {
    return new Promise((o) => {
      const s = c(() => {
        S = void 0, o();
      });
      S = () => {
        s(), S = void 0, o();
      };
    });
  }
  function G(o) {
    const s = o.style.getPropertyValue("overflow-anchor"), u = o.style.getPropertyPriority("overflow-anchor");
    u || (o.style.setProperty("overflow-anchor", "none"), B = () => {
      B = void 0, o.style.getPropertyValue("overflow-anchor") === "none" && !o.style.getPropertyPriority("overflow-anchor") && o.style.setProperty("overflow-anchor", s, u);
    });
  }
  const z = () => !b && e.valid() && !!t?.isConnected && e.root() === t && !n.hidden && e.canLoad() && !E(), F = () => ee(n, "show_more_messages")?.parentElement === t, L = () => {
    P && (R = !0, B?.(), S?.(), _?.());
  };
  async function H(o) {
    if (b || P) return !1;
    if (x.has(n)) return r("blocked", "busy");
    if (!t || !l || !Number.isSafeInteger(o) || o < 1 || o > 1e3)
      return r("blocked", "unsupported");
    if (E()) return r("blocked", "owner_conflict");
    if (!z()) return r("blocked", "stale");
    const s = g(q(t));
    if (s < 1 || !F()) return r("blocked", "exhausted");
    const u = i.claim("prepend");
    if (!u) return r("blocked", "busy");
    const f = { waiting: !1, finished: !1 };
    x.set(n, f), P = !0, R = !1, w = 0;
    const h = Math.min(o, s), v = () => !R && u.current() && z(), C = () => r("blocked", R ? "user" : E() ? "owner_conflict" : "stale");
    let y;
    const J = a(), K = A === void 0 ? 240 : Math.max(50, A * h * 1.2);
    try {
      for (G(t); w < h; ) {
        if (!v()) return C();
        const k = q(t), M = s - w;
        if (!k || g(k) !== M || !F()) return r("blocked", "external");
        const m = ne(t);
        if (!m) return r("blocked", "unsupported");
        const I = e.message?.(m.id);
        if (e.message && !I) return r("blocked", "stale");
        if (d = Y(h - w, y), r("loading"), !v() || q(t) !== k || g(k) !== M || !F())
          return C();
        const N = a(), Q = new Promise((W) => {
          _ = W;
        }), U = te(n, f, l(d));
        await Promise.race([U, Q]), _ = void 0;
        const X = a() - N;
        if (!v()) return C();
        if (!j(t, k, d, M)) return r("blocked", "external");
        if (w += d, await D(), !v()) return C();
        if (!j(t, k, d, M) || m.node.parentElement !== t || g(m.node) !== m.id || e.message?.(m.id) !== I)
          return r("blocked", "external");
        const V = m.node.getBoundingClientRect().top - t.getBoundingClientRect().top - m.y;
        if (Number.isFinite(V) && Math.abs(V) > 0.5 && !i.write(() => {
          !e.valid() || e.root() !== t || !v() || (t.scrollTop += V);
        }))
          return r("blocked", "busy");
        const T = a();
        d === h && (A = (T - N) / h);
        const O = y ? Math.max(y.ms, y.gap) : void 0;
        y = {
          ms: X,
          gap: T - N,
          total: T - J,
          budget: K,
          size: d,
          ...O !== void 0 && d < (y?.size ?? 0) ? { previousCost: O } : {}
        };
      }
      return v() ? (r("idle"), !0) : C();
    } catch {
      return r("faulted", "host_error");
    } finally {
      P = !1, B?.(), u.release(), _ = void 0, f.finished = !0, !f.waiting && x.get(n) === f && x.delete(n);
    }
  }
  if (t) {
    const o = (s, u, f) => {
      s.addEventListener(u, f, { passive: !0, capture: !0 }), p.push(() => s.removeEventListener(u, f, !0));
    };
    for (const s of ["wheel", "touchstart", "pointerdown", "keydown"]) o(t, s, L);
    if (o(n, "visibilitychange", L), e.auto) {
      let s = t.scrollTop, u = !0;
      o(t, "scroll", () => {
        const f = t.scrollTop, h = f < s;
        s = f, !(P || b) && (f > 400 && (u = !0), !(!u || f > 400 || !h || i.op !== "idle" || !z()) && (u = !1, H(e.pageSize())));
      });
    }
  }
  return !t || !l ? r("blocked", "unsupported") : E() ? r("blocked", "owner_conflict") : r("idle"), {
    loadMore: H,
    dispose() {
      b || (b = !0, L(), $(p));
    }
  };
}
export {
  le as mountHistory
};
