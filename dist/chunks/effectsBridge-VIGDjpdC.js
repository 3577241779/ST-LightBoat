import { b as P } from "./results-Dtife7gz.js";
import { f as z } from "./createController-COJlYUoy.js";
function B(e) {
  const n = e.replace(/(?:rgba?|hsla?|color|oklch|oklab)\([^()]*\)/gi, "");
  return /[()]/.test(n) ? !1 : n.split(",").some((t) => {
    const a = t.match(/-?[\d.]+px/g);
    return !!a?.[2] && Number.parseFloat(a[2]) >= 12;
  });
}
function T(e) {
  const n = /^blur\(([\d.]+)px\)$/.exec(e)?.[1];
  return !!n && Number(n) >= 4;
}
function L(e, n, t) {
  const a = e.hasAttribute("style"), l = e.style.getPropertyValue(n), u = e.style.getPropertyPriority(n);
  return e.style.setProperty(n, t, "important"), () => {
    e.style.getPropertyValue(n) === t && e.style.getPropertyPriority(n) === "important" && e.style.setProperty(n, l, u), !a && !e.getAttribute("style") && e.removeAttribute("style");
  };
}
function x(e, n) {
  const t = e.parentElement, a = t?.closest(".mes");
  if (!t?.classList.contains("mes_text") || !a || a.parentElement !== n || !(t.parentElement === a || t.parentElement?.parentElement === a && t.parentElement.classList.contains("mes_block")) || e.closest('.TH-render,[data-st-lightboat-card],[contenteditable="true"]') || a.querySelector("iframe,.edit_textarea,.reasoning_edit_textarea,.TH-render") || e.children.length !== 1 || !e.firstElementChild?.matches("code") || e.querySelector(
    "input,textarea,select,button,video,audio,img,details,canvas,svg,[contenteditable],a,object,embed,[tabindex]:not(.code-copy),[role=button]:not(.code-copy)"
  ) || e.contains(n.ownerDocument.activeElement))
    return !1;
  const l = n.ownerDocument.getSelection();
  if (l && !l.isCollapsed) {
    for (let u = 0; u < l.rangeCount; u++) if (l.getRangeAt(u).intersectsNode(e)) return !1;
  }
  return !0;
}
function V(e, n) {
  const t = e.ownerDocument.createElement("button");
  t.type = "button", t.textContent = "展开代码", t.setAttribute("aria-expanded", "false"), t.setAttribute("data-st-lightboat-code", ""), t.style.minHeight = "44px", t.addEventListener("click", n);
  const a = [], l = () => {
    t.removeEventListener("click", n), t.remove(), P(a);
  };
  try {
    return e.before(t), a.push(L(e, "max-height", "260px")), a.push(L(e, "overflow-y", "auto")), l;
  } catch (u) {
    throw l(), u;
  }
}
function D(e, n) {
  const t = e.root(), a = e.document, l = a.defaultView;
  if (!t || !l || !e.valid())
    return e.emit({ folded: 0, blur: !1, shadows: !1, reason: "unsupported" }), { dispose: () => {
    }, refresh: () => {
    } };
  const u = new AbortController(), b = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new WeakSet(), w = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new Set(), C = [];
  let g = !1, p = null, m;
  const v = () => !g && e.valid() && t.isConnected && e.root() === t;
  function S() {
    if (g) return;
    let o = !1, i = !1;
    for (const s of b.values())
      o ||= s.has("backdrop-filter") || s.has("-webkit-backdrop-filter"), i ||= s.has("box-shadow");
    m && m.folded === f.size && m.blur === o && m.shadows === i || (m = { folded: f.size, blur: o, shadows: i, reason: null }, e.emit(m));
  }
  function M(o) {
    const i = b.get(o);
    i && (b.delete(o), P([...i.values()]));
  }
  function y(o) {
    const i = f.get(o);
    f.delete(o), w.delete(o), i?.();
  }
  function _(o, i) {
    const s = b.get(o) ?? /* @__PURE__ */ new Map();
    s.has(i) || !v() || !t?.contains(o) || (s.set(i, L(o, i, "none")), b.set(o, s));
  }
  function q() {
    if (p = null, !v() || !t || !l) return;
    const o = [], i = [], s = e.foldCode && !e.generating();
    let E = 24;
    for (const c of d) {
      if (!E--) break;
      if (d.delete(c), !(c !== t && (c.parentElement !== t || !c.matches(".mes")))) {
        if (e.reduceBlur || e.reduceShadows) {
          const r = l.getComputedStyle(c);
          for (const h of ["backdrop-filter", "-webkit-backdrop-filter"])
            n.blur(r.getPropertyValue(h)) && o.push(() => _(c, h));
          n.shadow(r.boxShadow) && o.push(() => _(c, "box-shadow"));
        }
        if (!(!s || c === t))
          for (const r of c.querySelectorAll(".mes_text > pre")) {
            if (f.has(r) || N.has(r) || !x(r, t)) continue;
            const h = r.getBoundingClientRect().height;
            if (!n.fold(h, !0)) {
              w.delete(r);
              continue;
            }
            if (w.get(r) !== h) {
              w.set(r, h), i.push(c);
              continue;
            }
            o.push(() => {
              !t || !v() || e.generating() || !x(r, t) || f.has(r) || f.set(
                r,
                V(r, () => {
                  N.add(r), y(r), S();
                })
              );
            });
          }
      }
    }
    for (const c of o) c();
    for (const c of i) d.add(c);
    d.size && A(), S();
  }
  function A() {
    !g && !p && (p = z(q));
  }
  function k() {
    if (!(!t || !v())) {
      d.add(t);
      for (const o of t.querySelectorAll(":scope > .mes")) d.add(o);
      A();
    }
  }
  function H() {
    g = !0, u.abort(), p?.(), p = null, P(C);
    for (const o of f.keys()) y(o);
    for (const o of b.keys()) M(o);
    d.clear();
  }
  try {
    return C.push(
      e.hub.watch(t, "layout", (o) => {
        if (g) return;
        let i = !1;
        for (const s of o) {
          if (s.type === "attributes" && s.attributeName === "style") continue;
          const E = s.target instanceof Element ? s.target : s.target.parentElement, c = E?.closest("pre");
          c instanceof HTMLPreElement && y(c);
          const r = E?.closest(".mes");
          if (r?.parentElement === t && d.add(r), s.target === t) {
            s.type === "attributes" && d.add(t);
            for (const h of s.addedNodes)
              h instanceof HTMLElement && h.matches(".mes") && d.add(h);
          }
          i ||= !!s.removedNodes.length;
        }
        if (i)
          for (const s of b.keys()) t.contains(s) || M(s);
        if (f.size)
          for (const s of f.keys()) x(s, t) || y(s);
        A();
      })
    ), C.push(e.hub.measure(t, k)), a.addEventListener(
      "selectionchange",
      () => {
        for (const o of f.keys()) x(o, t) || y(o);
        k();
      },
      { signal: u.signal }
    ), k(), S(), { dispose: H, refresh: k };
  } catch (o) {
    throw H(), o;
  }
}
function W(e) {
  return D(e, {
    shadow: (n) => e.reduceShadows && B(n),
    blur: (n) => e.reduceBlur && T(n),
    fold: (n, t) => e.foldCode && t && Number.isFinite(n) && n > 260
  });
}
export {
  W as mountEffects
};
