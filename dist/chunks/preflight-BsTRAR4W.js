import { p as y, n as p } from "./nextPreferences-ukoG65SH.js";
const i = {
  kind: "config_safe",
  getRecoveryInstructions: () => "账户或配置尚未核实，已停用业务。请检查宿主配置后重载，原值不会被覆盖。"
}, h = {
  read: () => globalThis.SillyTavern.getContext(),
  async users() {
    const e = new URL(import.meta.url), n = e.pathname.indexOf("/scripts/extensions/");
    return n < 0 ? null : import(
      /* @vite-ignore */
      new URL(e.pathname.slice(0, n + 1) + "scripts/user.js", e).href
    );
  }
};
function b(e) {
  if (!e || typeof e != "object") return null;
  const n = Reflect.get(e, "accountsEnabled");
  if (n === !1) return "single";
  const s = Reflect.get(e, "currentUser"), t = s && typeof s == "object" ? Reflect.get(s, "handle") : null;
  return n === !0 && typeof t == "string" && t.trim() && t.trim() !== "default-user" ? "multi:" + t : null;
}
function u(e) {
  if (e === void 0) return !0;
  if (!e || typeof e != "object" || Array.isArray(e) || Reflect.get(e, "schemaVersion") !== 1) return !1;
  const n = Reflect.get(e, "selectedFontId");
  if (n != null && (typeof n != "string" || !/^[A-Za-z0-9_-]{1,96}$/.test(n))) return !1;
  const s = (t, r, c) => t == null || typeof t == "number" && t >= r && t <= c;
  return s(Reflect.get(e, "fontSizePx"), 10, 36) && s(Reflect.get(e, "lineHeight"), 1, 3) && ["persistedSafeMode", "fluidityEnabled", "typographyEnabled"].every(
    (t) => !(t in e) || typeof Reflect.get(e, t) == "boolean"
  );
}
async function R(e, n = h) {
  try {
    if (!e()) return i;
    const s = await n.users();
    if (!e()) return i;
    const t = b(s), r = n.read().extensionSettings;
    if (!t || !r || typeof r != "object" || Array.isArray(r)) return i;
    const c = () => {
      try {
        return e() && b(s) === t && n.read().extensionSettings === r;
      } catch {
        return !1;
      }
    }, a = r.st_lightboat;
    if (!u(a)) return i;
    if (a && typeof a == "object" && Reflect.get(a, "persistedSafeMode") === !0) {
      let o = !1;
      return {
        kind: "persisted_safe",
        getRecoveryInstructions: () => "持久安全直通已启用。退出后请重载并核对宿主保存结果。",
        async exitAndReloadRequired() {
          const l = {
            ok: !1,
            persistenceStatus: "save_rejected_page_only",
            error: {
              scope: "config",
              code: "access_denied",
              message: "access_denied",
              retryable: !1,
              readonlyFallback: !0
            }
          };
          if (o || !c() || r.st_lightboat !== a || !u(a)) return l;
          o = !0;
          const f = { ...a, persistedSafeMode: !1 };
          try {
            const g = n.read();
            if (!g.saveSettingsDebounced || !c()) return l;
            if (r.st_lightboat = f, await g.saveSettingsDebounced() === !1) throw Error();
            return !c() || r.st_lightboat !== f ? l : { ok: !0, data: void 0, persistenceStatus: "save_requested_debounced" };
          } catch {
            return r.st_lightboat === f && (r.st_lightboat = a), l;
          } finally {
            o = !1;
          }
        }
      };
    }
    if (!y(r[p])) return i;
    const d = () => {
      if (!c()) return !1;
      try {
        const o = r.st_lightboat;
        return u(o) && !(o && typeof o == "object" && Reflect.get(o, "persistedSafeMode")) && !!y(r[p]);
      } catch {
        return !1;
      }
    };
    return d() ? { kind: "normal", current: d } : i;
  } catch {
    return i;
  }
}
export {
  R as preflight
};
