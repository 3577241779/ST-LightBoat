function o(e, n) {
  const r = [
    "config_unknown_version",
    "config_unreadable",
    "command_unavailable",
    "command_unverified",
    "command_ownership_conflict",
    "access_denied",
    "ownership_conflict",
    "dispatched_outcome_unknown",
    "unsupported"
  ].includes(n);
  return Object.freeze({ scope: e, code: n, message: n, retryable: !1, readonlyFallback: r });
}
function s(e, n) {
  return { ok: !1, error: o(e, n) };
}
const i = Object.freeze({ ok: !0, data: void 0 });
function t(e) {
  if (e && typeof e == "object" && !Object.isFrozen(e)) {
    for (const n of Object.values(e)) t(n);
    Object.freeze(e);
  }
  return e;
}
function a(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function c(e, n) {
  try {
    return e();
  } catch {
    return n;
  }
}
function f(e) {
  for (const n of e.splice(0).reverse()) c(n, void 0);
}
export {
  c as a,
  f as b,
  i as d,
  o as e,
  s as f,
  t as i,
  a as r
};
