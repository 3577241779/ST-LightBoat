const u = "st_lightboat_next_v1", a = Object.freeze({
  schemaVersion: 2,
  perfPreset: "conservative",
  themeMode: "auto",
  keep: 2,
  autoHistory: !1,
  streamGuard: !1,
  coverCards: !1,
  cooperate: !1,
  releaseMedia: !1,
  foldCode: !1,
  reduceBlur: !1,
  reduceShadows: !1
});
function n(e) {
  return e === "auto" || e === "dark" || e === "warm" || e === "high-contrast";
}
function o(e) {
  return e === "conservative" || e === "balanced" || e === "aggressive";
}
function f(e) {
  return typeof e == "string" && Object.hasOwn(a, e) && typeof Reflect.get(a, e) == "boolean";
}
function c(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 1 && e <= 5;
}
function i(e) {
  if (e === void 0) return a;
  if (!e || typeof e != "object" || Array.isArray(e) || !Object.hasOwn(e, "schemaVersion") || Reflect.get(e, "schemaVersion") !== 2)
    return null;
  for (const [t, s] of Object.entries(e))
    if (t !== "schemaVersion" && (t === "keep" ? !c(s) : t === "themeMode" ? !n(s) : t === "perfPreset" ? !o(s) : !f(t) || typeof s != "boolean"))
      return null;
  const r = { ...a, ...e };
  return r.coverCards && r.perfPreset === "conservative" || (r.cooperate || r.releaseMedia) && (!r.coverCards || r.perfPreset !== "aggressive") ? null : Object.freeze(r);
}
export {
  a,
  o as b,
  f,
  c as k,
  u as n,
  i as p,
  n as t
};
