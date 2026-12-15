/** 数字是冻结的 v0.1 桌面夹具预期，不是当前候选版实测成绩。 */
export const frozen = {
  tag: 'v0.1.0',
  commit: '07415dfdc85cb17728e8cad620eb8a4bb71b6118',
  files: 9,
  tests: 185,
  safeRequests: 4,
  safeGzip: 3684,
  messages: 40,
  reduced: 26,
  styled: 40,
  afterInteractive: 0,
} as const;

export function pairs(n = 5) {
  if (!Number.isSafeInteger(n) || n < 5) throw Error('at least five pairs');
  return Array.from({ length: n }, (_, i) =>
    i % 2 === 0 ? (['baseline', 'candidate'] as const) : (['candidate', 'baseline'] as const),
  );
}
export function summarize(frames: readonly number[]) {
  if (!frames.length || frames.some((v) => v < 0 || !Number.isFinite(v)))
    throw Error('no valid foreground sample');
  const samples = [...frames].sort((a, b) => a - b);
  const p = (q: number) => samples[Math.ceil(q * samples.length) - 1]!;
  return { count: samples.length, p50: p(0.5), p95: p(0.95), p99: p(0.99), max: p(1) };
}
