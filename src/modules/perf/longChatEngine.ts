export interface BatchSample {
  readonly ms: number;
  readonly gap: number;
  readonly total: number;
  readonly budget: number;
  readonly size: number;
  readonly previousCost?: number;
}

/** 单批耗时包含 MORE_MESSAGES_LOADED 的异步订阅者，需同时观察下帧延迟。 */
export function chooseBatch(remaining: number, previous?: BatchSample): number {
  if (!Number.isSafeInteger(remaining) || remaining <= 0) return 0;
  if (!previous) return Math.min(12, remaining);
  const { ms, gap, total, budget, size, previousCost } = previous;
  const cost = Math.max(ms, gap);
  if (
    total >= budget ||
    !Number.isFinite(cost) ||
    (size < 12 && previousCost !== undefined && cost >= previousCost * 0.95)
  )
    return remaining;
  if (ms > 32 || gap > 35) return Math.min(remaining, size <= 3 ? remaining : size <= 6 ? 3 : 6);
  if (ms < 10 && gap <= 22) return Math.min(remaining, size < 6 ? 6 : 12);
  return Math.min(remaining, size);
}

export function validLimit(control: { min: string; max: string; step: string }, count: number) {
  if (!Number.isSafeInteger(count) || !control.min || !control.max || !control.step) return false;
  const min = Number(control.min),
    max = Number(control.max),
    step = Number(control.step);
  return (
    Number.isSafeInteger(min) &&
    Number.isSafeInteger(max) &&
    Number.isSafeInteger(step) &&
    step > 0 &&
    min >= 0 &&
    count >= min &&
    count <= max &&
    (count - min) % step === 0
  );
}
