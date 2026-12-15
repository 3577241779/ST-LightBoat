import type {
  ActionResult,
  LightBoatError,
  LightBoatErrorCode,
  LightBoatErrorScope,
} from '../types/contract';

export function error(scope: LightBoatErrorScope, code: LightBoatErrorCode): LightBoatError {
  // UI 翻译固定错误码。绝不转发宿主异常文本、命令输出或存储数据。
  const readonlyFallback = [
    'config_unknown_version',
    'config_unreadable',
    'command_unavailable',
    'command_unverified',
    'command_ownership_conflict',
    'access_denied',
    'ownership_conflict',
    'dispatched_outcome_unknown',
    'unsupported',
  ].includes(code);
  return Object.freeze({ scope, code, message: code, retryable: false, readonlyFallback });
}
export function fail(scope: LightBoatErrorScope, code: LightBoatErrorCode) {
  return { ok: false, error: error(scope, code) } as const;
}
export const done: ActionResult = Object.freeze({ ok: true, data: undefined });
export function immutable<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) immutable(child);
    Object.freeze(value);
  }
  return value;
}
export function record(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
export function attempt<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
export function disposeAll(disposers: Array<() => void>) {
  for (const dispose of disposers.splice(0).reverse()) attempt(dispose, undefined);
}
