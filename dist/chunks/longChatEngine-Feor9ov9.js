function b(e, s) {
  if (!Number.isSafeInteger(e) || e <= 0) return 0;
  if (!s) return Math.min(12, e);
  const { ms: t, gap: r, total: u, budget: i, size: m, previousCost: a } = s, f = Math.max(t, r);
  return u >= i || !Number.isFinite(f) || m < 12 && a !== void 0 && f >= a * 0.95 ? e : t > 32 || r > 35 ? Math.min(e, m <= 3 ? e : m <= 6 ? 3 : 6) : t < 10 && r <= 22 ? Math.min(e, m < 6 ? 6 : 12) : Math.min(e, m);
}
function N(e, s) {
  if (!Number.isSafeInteger(s) || !e.min || !e.max || !e.step) return !1;
  const t = Number(e.min), r = Number(e.max), u = Number(e.step);
  return Number.isSafeInteger(t) && Number.isSafeInteger(r) && Number.isSafeInteger(u) && u > 0 && t >= 0 && s >= t && s <= r && (s - t) % u === 0;
}
export {
  b as c,
  N as v
};
