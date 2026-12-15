function w(e) {
  return new URLSearchParams(e).getAll("qz_safe").includes("1");
}
const h = Object.freeze({
  kind: "url_forced_safe_only",
  getRecoveryInstructions: () => "移除 qz_safe=1 后重载。若配置不可读或版本未知，请检查宿主配置，轻舟不会覆盖它。"
});
async function O(e, r = location.search, s = () => !0) {
  if (w(r) || w(globalThis.location?.search ?? "") || !s()) return h;
  const p = await e();
  if (!s()) return h;
  const { createController: c } = await import("./createController-CM06bbAS.js").then((f) => f.c);
  return s() ? c({ ...p, search: r }) : h;
}
const d = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new WeakMap();
let k = 0;
function C(e) {
  return e.readyState !== "loading" || !e.defaultView ? Promise.resolve() : new Promise((r) => {
    e.addEventListener("DOMContentLoaded", () => r(), { once: !0 });
  });
}
function A(e) {
  for (; e.length > 0; )
    try {
      e.pop()?.();
    } catch {
    }
}
function E(e = document, r = window, s = r.location?.search ?? "") {
  const p = d.get(e);
  if (p) return p.promise;
  u.get(e)?.(), u.delete(e);
  const c = ++k;
  let f = !1;
  const o = [], n = () => !f && d.get(e)?.serial === c, t = () => {
    f || (f = !0, A(o), d.get(e)?.serial === c && d.delete(e));
  }, _ = (l) => {
    if (n())
      if (l.persisted) {
        t();
        const a = (v) => {
          v.persisted && (r.removeEventListener("pageshow", a), u.delete(e), E(e, r, r.location?.search ?? "").catch(() => {
          }));
        };
        r.addEventListener("pageshow", a), u.set(e, () => r.removeEventListener("pageshow", a));
      } else
        u.get(e)?.(), u.delete(e), t();
  };
  r.addEventListener("pagehide", _), o.push(() => r.removeEventListener("pagehide", _));
  const S = async () => {
    try {
      if (w(s) || w(r.location?.search ?? "")) {
        if (await C(e), !n()) return t;
        const { mountColdSafeRecoveryCard: i } = await import("./safeEntry-Bjmc-CxI.js");
        if (!n()) return t;
        const L = i(h, e);
        return o.push(L), t;
      }
      if (await C(e), !n()) return t;
      const { preflight: l } = await import("./preflight-BsTRAR4W.js");
      if (!n()) return t;
      const a = await l(n);
      if (!n()) return t;
      if (a.kind !== "normal") {
        const { mountColdSafeRecoveryCard: i } = await import("./safeEntry-Bjmc-CxI.js");
        return n() && o.push(i(a, e)), t;
      }
      const [{ createLiveHostBindings: v }, { mountLightBoatEntries: P, createEntryService: R }] = await Promise.all([import("./bootstrap1191-Cwm-apy6.js"), import("./mount-BZNx2Cym.js")]);
      if (!n()) return t;
      const m = await O(
        async () => ({ host: await v(e), document: e }),
        s,
        () => n() && a.current()
      );
      if (!n())
        return "destroy" in m && m.destroy(), t;
      if (!("subscribe" in m)) {
        const { mountColdSafeRecoveryCard: i } = await import("./safeEntry-Bjmc-CxI.js");
        if (!n()) return t;
        const L = i({
          kind: "config_safe",
          getRecoveryInstructions: () => "启动期间配置或账户变动，请重载。"
        }, e);
        return o.push(L), t;
      }
      const g = m;
      o.push(() => g.destroy());
      const b = R(g, async () => {
        if (!n()) throw Error("stale");
        const { createShadowPanelHost: i } = await import("./shadowHost-qH2FbBgW.js");
        if (!n()) throw Error("stale");
        return i(g, r, e);
      });
      o.push(() => b.destroy());
      const T = P({ controller: g, panel: b, doc: e, win: r });
      return o.push(() => T.unmount()), t;
    } catch (l) {
      throw t(), l;
    }
  };
  let y;
  const B = {
    serial: c,
    get promise() {
      return y;
    },
    abort: t
  };
  return d.set(e, B), y = S(), y;
}
typeof window < "u" && typeof document < "u" && !globalThis.__ST_LIGHTBOAT_DISABLE_AUTOBOOT__ && E(document, window).catch(() => {
});
export {
  w as f,
  h as r,
  E as s
};
