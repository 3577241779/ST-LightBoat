import { v as p } from "./longChatEngine-Feor9ov9.js";
import { b as E } from "./roots-sY3G9w5n.js";
const l = /* @__PURE__ */ new WeakMap();
function H(n) {
  const i = n.document, c = Symbol();
  let y = 0, o = !1, s = null, t, v;
  function m() {
    const e = E(i, "chat_truncation"), r = E(i, "chat_truncation_counter");
    return !(e instanceof HTMLInputElement) || e.type !== "range" || e.disabled || !(r instanceof HTMLInputElement) || r.type !== "number" || r.disabled ? null : { slider: e, counter: r };
  }
  function f(e, r = null) {
    return o || n.emit({
      phase: e,
      reason: r,
      revision: y,
      previous: t?.previous ?? null,
      applied: t?.applied ?? null
    }), !1;
  }
  function g() {
    v !== void 0 && clearTimeout(v), v = void 0;
    for (const e of ["input", "change", "beforeinput", "pointerdown", "keydown"])
      i.removeEventListener(e, _, !0);
    l.get(i) === c && l.delete(i), t = void 0;
  }
  function a(e) {
    return g(), f("released", e);
  }
  function _(e) {
    !t || e === s || (e.target === t.slider || e.target === t.counter) && a("external");
  }
  function L(e) {
    const r = m();
    return !o && n.valid() && t === e && l.get(i) === c && e.account === n.account && r?.slider === e.slider && r.counter === e.counter && e.slider.valueAsNumber === e.applied && e.counter.valueAsNumber === e.applied && n.read() === e.applied;
  }
  function b() {
    if (!t) return !1;
    try {
      return L(t) || a("external");
    } catch {
      return a("host_error");
    }
  }
  function N() {
    b() && (v = setTimeout(N, 500));
  }
  function k(e, r) {
    if (!n.valid() || o || !t || l.get(i) !== c || e !== t.slider || m()?.slider !== e || s || !p(e, r) || !p(t.counter, r))
      return !1;
    const u = e.value, d = t;
    if (e.value = String(r), !n.valid() || !t || e.valueAsNumber !== r) return !1;
    s = new Event("input", { bubbles: !0 });
    try {
      e.dispatchEvent(s);
    } finally {
      s = null;
    }
    if (!n.valid() || o || t !== d || l.get(i) !== c) return !1;
    const h = m();
    return h?.slider === e && h.counter === d.counter && e.valueAsNumber === r && d.counter.valueAsNumber === Number(u) && n.read() === Number(u) ? (e.value = u, !1) : b();
  }
  function T(e) {
    if (o || s) return !1;
    try {
      const r = m();
      if (!n.account || !n.valid()) return a("stale");
      if (t && !b()) return !1;
      if (!r) return f("blocked", "unsupported");
      if (e < 1 || !p(r.slider, e) || !p(r.counter, e))
        return f(t ? "owned" : "blocked", "invalid_count");
      if (t?.applied === e) return !0;
      const u = n.read();
      if (typeof u != "number" || !p(r.slider, u) || !p(r.counter, u) || u !== r.slider.valueAsNumber || u !== r.counter.valueAsNumber || l.has(i) && l.get(i) !== c)
        return f("blocked", "owner_conflict");
      const d = !t;
      if (l.set(i, c), t = {
        ...r,
        previous: t?.previous ?? u,
        applied: e,
        account: n.account,
        revision: ++y
      }, d)
        for (const h of ["input", "change", "beforeinput", "pointerdown", "keydown"])
          i.addEventListener(h, _, !0);
      return e !== u && !k(r.slider, e) ? a("host_error") : (d && N(), t ? (f("owned"), !0) : !1);
    } catch {
      return a("host_error");
    }
  }
  function A() {
    if (o || s || !b() || !t) return !1;
    try {
      const { slider: e, previous: r, applied: u } = t;
      return t.applied = r, r !== u && !k(e, r) ? t ? a("host_error") : !1 : (g(), f("released"), !0);
    } catch {
      return a("host_error");
    }
  }
  function w() {
    o || (A(), o = !0, g());
  }
  return { apply: T, release: A, dispose: w };
}
export {
  H as mountTruncation
};
