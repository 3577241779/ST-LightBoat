function d(e) {
  return new URLSearchParams(e).getAll("qz_safe").includes("1");
}
const B = Object.freeze({
  kind: "url_forced_safe_only",
  getRecoveryInstructions: () => "移除 qz_safe=1 后重载。若配置不可读或版本未知，请检查宿主配置，轻舟不会覆盖它。"
});
async function T(e, t = location.search) {
  if (d(t) || d(globalThis.location?.search ?? "")) return B;
  const l = await e(), { createController: f } = await import("./createController-DJy3gC8h.js");
  return f({ ...l, search: t });
}
const c = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new WeakMap();
let O = 0;
function _(e) {
  return e.readyState !== "loading" || !e.defaultView ? Promise.resolve() : new Promise((t) => {
    e.addEventListener("DOMContentLoaded", () => t(), { once: !0 });
  });
}
function R(e) {
  for (; e.length > 0; )
    try {
      e.pop()?.();
    } catch {
    }
}
function C(e = document, t = window, l = t.location?.search ?? "") {
  const f = c.get(e);
  if (f) return f.promise;
  s.get(e)?.(), s.delete(e);
  const p = ++O;
  let h = !1;
  const n = [], o = () => !h && c.get(e)?.serial === p, r = () => {
    h || (h = !0, R(n), c.get(e)?.serial === p && c.delete(e));
  }, L = (a) => {
    if (o())
      if (a.persisted) {
        r();
        const i = (g) => {
          g.persisted && (t.removeEventListener("pageshow", i), s.delete(e), C(e, t, t.location?.search ?? "").catch(() => {
          }));
        };
        t.addEventListener("pageshow", i), s.set(e, () => t.removeEventListener("pageshow", i));
      } else
        s.get(e)?.(), s.delete(e), r();
  };
  t.addEventListener("pagehide", L), n.push(() => t.removeEventListener("pagehide", L));
  const S = async () => {
    try {
      if (d(l) || d(t.location?.search ?? "")) {
        if (await _(e), !o()) return r;
        const { mountColdSafeRecoveryCard: v } = await import("./safeEntry-KSaUb9Lr.js");
        if (!o()) return r;
        const y = v(B, e);
        return n.push(y), r;
      }
      if (await _(e), !o()) return r;
      const [{ createLiveHostBindings: a }, { createShadowPanelHost: i }, { mountLightBoatEntries: g }] = await Promise.all([
        import("./bootstrap1191-DznKsxwE.js"),
        import("./shadowHost-Bto2SRnQ.js"),
        import("./mount-C5SdbFNU.js")
      ]);
      if (!o()) return r;
      const u = await T(
        async () => ({
          host: await a(e),
          document: e
        }),
        l
      );
      if (!o())
        return "destroy" in u && u.destroy(), r;
      if (!("subscribe" in u)) {
        const { mountColdSafeRecoveryCard: v } = await import("./safeEntry-KSaUb9Lr.js");
        if (!o()) return r;
        const y = v(u, e);
        return n.push(y), r;
      }
      const w = u;
      n.push(() => w.destroy());
      const b = i(w, t, e);
      n.push(() => b.destroy());
      const P = g({ controller: w, panel: b, doc: e, win: t });
      return n.push(() => P.unmount()), r;
    } catch (a) {
      throw r(), a;
    }
  };
  let m;
  const E = {
    serial: p,
    get promise() {
      return m;
    },
    abort: r
  };
  return c.set(e, E), m = S(), m;
}
typeof window < "u" && typeof document < "u" && !globalThis.__ST_LIGHTBOAT_DISABLE_AUTOBOOT__ && C(document, window).catch(() => {
});
export {
  d as f,
  B as r,
  C as s
};
