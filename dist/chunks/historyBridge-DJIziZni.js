import { c as Y } from "./longChatEngine-Feor9ov9.js";
import { f as Z } from "./createController-CM06bbAS.js";
import { b as $ } from "./results-Dtife7gz.js";
import { b as ee } from "./roots-C2mPVAqH.js";
const P = /* @__PURE__ */ new WeakMap();
function te(e, n, i) {
  n.waiting = !0;
  const l = () => {
    n.waiting = !1, n.finished && P.get(e) === n && P.delete(e);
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
function I(e, n, i, l) {
  let c = q(e);
  for (let a = 0; a < i; a++) {
    if (!c || g(c) !== l - i + a) return !1;
    c = c.nextElementSibling;
  }
  return c === n && g(c) === l;
}
function le(e) {
  const { document: n, arbiter: i, more: l } = e, c = e.frame ?? Z, a = e.now ?? (() => performance.now()), t = e.root(), p = [];
  let b = !1, x = !1, S = !1, w = 0, d = 0, _, B, R, A;
  const E = () => (e.competing?.() ?? !!(n.defaultView && Object.getOwnPropertyDescriptor(n.defaultView, "__stChatRenderOptimizerLoaded")?.value)) || !!t?.querySelector(".bai-bai-toolkit-long-chat-bottom-anchor");
  function o(r, s = null) {
    return !b && e.valid() && e.emit({ phase: r, reason: s, loaded: w, batch: d }), !1;
  }
  function W() {
    return new Promise((r) => {
      const s = c(() => {
        _ = void 0, r();
      });
      _ = () => {
        s(), _ = void 0, r();
      };
    });
  }
  function G(r) {
    const s = r.style.getPropertyValue("overflow-anchor"), u = r.style.getPropertyPriority("overflow-anchor");
    u || (r.style.setProperty("overflow-anchor", "none"), R = () => {
      R = void 0, r.style.getPropertyValue("overflow-anchor") === "none" && !r.style.getPropertyPriority("overflow-anchor") && r.style.setProperty("overflow-anchor", s, u);
    });
  }
  const z = () => !b && e.valid() && !!t?.isConnected && e.root() === t && !n.hidden && e.canLoad() && !E(), F = () => ee(n, "show_more_messages")?.parentElement === t, L = () => {
    x && (S = !0, R?.(), _?.(), B?.());
  };
  async function T(r) {
    if (b || x) return !1;
    if (P.has(n)) return o("blocked", "busy");
    if (!t || !l || !Number.isSafeInteger(r) || r < 1 || r > 1e3)
      return o("blocked", "unsupported");
    if (E()) return o("blocked", "owner_conflict");
    if (!z()) return o("blocked", "stale");
    const s = g(q(t));
    if (s < 1 || !F()) return o("blocked", "exhausted");
    const u = i.claim("prepend");
    if (!u) return o("blocked", "busy");
    const f = { waiting: !1, finished: !1 };
    P.set(n, f), x = !0, S = !1, w = 0;
    const h = Math.min(r, s), v = () => !S && u.current() && z(), C = () => o("blocked", S ? "user" : E() ? "owner_conflict" : "stale");
    let y;
    const J = a(), K = A === void 0 ? 240 : Math.max(50, A * h * 1.2);
    try {
      for (G(t); w < h; ) {
        if (!v()) return C();
        const k = q(t), M = s - w;
        if (!k || g(k) !== M || !F()) return o("blocked", "external");
        const m = ne(t);
        if (!m) return o("blocked", "unsupported");
        const H = e.message?.(m.id);
        if (e.message && !H) return o("blocked", "stale");
        if (d = Y(h - w, y), o("loading"), !v() || q(t) !== k || g(k) !== M || !F())
          return C();
        const N = a(), Q = new Promise((D) => {
          B = D;
        }), U = te(n, f, l(d));
        await Promise.race([U, Q]), B = void 0;
        const X = a() - N;
        if (!v()) return C();
        if (!I(t, k, d, M)) return o("blocked", "external");
        if (w += d, await W(), !v()) return C();
        if (!I(t, k, d, M) || m.node.parentElement !== t || g(m.node) !== m.id || e.message?.(m.id) !== H)
          return o("blocked", "external");
        const V = m.node.getBoundingClientRect().top - t.getBoundingClientRect().top - m.y;
        if (Number.isFinite(V) && Math.abs(V) > 0.5 && !i.write(() => {
          !e.valid() || e.root() !== t || !v() || (t.scrollTop += V);
        }))
          return o("blocked", "busy");
        const O = a();
        d === h && (A = (O - N) / h);
        const j = y ? Math.max(y.ms, y.gap) : void 0;
        y = {
          ms: X,
          gap: O - N,
          total: O - J,
          budget: K,
          size: d,
          ...j !== void 0 && d < (y?.size ?? 0) ? { previousCost: j } : {}
        };
      }
      return v() ? (o("idle"), !0) : C();
    } catch {
      return o("faulted", "host_error");
    } finally {
      x = !1, R?.(), u.release(), B = void 0, f.finished = !0, !f.waiting && P.get(n) === f && P.delete(n);
    }
  }
  if (t) {
    const r = (s, u, f) => {
      s.addEventListener(u, f, { passive: !0, capture: !0 }), p.push(() => s.removeEventListener(u, f, !0));
    };
    for (const s of ["wheel", "touchstart", "pointerdown", "keydown"]) r(t, s, L);
    if (r(n, "visibilitychange", L), e.auto) {
      let s = t.scrollTop, u = !0;
      r(t, "scroll", () => {
        const f = t.scrollTop, h = f < s;
        s = f, !(x || b) && (f > 400 && (u = !0), !(!u || f > 400 || !h || i.op !== "idle" || !z()) && (u = !1, T(e.pageSize())));
      });
    }
  }
  return !t || !l ? o("blocked", "unsupported") : E() ? o("blocked", "owner_conflict") : o("idle"), {
    loadMore: T,
    dispose() {
      b || (b = !0, L(), $(p));
    }
  };
}
export {
  le as mountHistory
};
