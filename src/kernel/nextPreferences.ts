import type { NextPreferences, PerfFeature, PerfPreset, ThemeMode } from '../types/perfPorts';

export const nextKey = 'st_lightboat_next_v1';
export const nextDefaults: NextPreferences = Object.freeze({
  schemaVersion: 2,
  perfPreset: 'conservative',
  themeMode: 'auto',
  keep: 2,
  autoHistory: false,
  streamGuard: false,
  coverCards: false,
  cooperate: false,
  releaseMedia: false,
  foldCode: false,
  reduceBlur: false,
  reduceShadows: false,
});

export function theme(v: unknown): v is ThemeMode {
  return v === 'auto' || v === 'dark' || v === 'warm' || v === 'high-contrast';
}
export function preset(v: unknown): v is PerfPreset {
  return v === 'conservative' || v === 'balanced' || v === 'aggressive';
}
export function feature(key: unknown): key is PerfFeature {
  return (
    typeof key === 'string' &&
    Object.hasOwn(nextDefaults, key) &&
    typeof Reflect.get(nextDefaults, key) === 'boolean'
  );
}
export function keep(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5;
}
export function parseNext(v: unknown): NextPreferences | null {
  if (v === undefined) return nextDefaults;
  if (
    !v ||
    typeof v !== 'object' ||
    Array.isArray(v) ||
    !Object.hasOwn(v, 'schemaVersion') ||
    Reflect.get(v, 'schemaVersion') !== 2
  )
    return null;
  for (const [k, value] of Object.entries(v)) {
    if (k === 'schemaVersion') continue;
    if (
      k === 'keep'
        ? !keep(value)
        : k === 'themeMode'
          ? !theme(value)
          : k === 'perfPreset'
            ? !preset(value)
            : !feature(k) || typeof value !== 'boolean'
    )
      return null;
  }
  const next = { ...nextDefaults, ...v };
  if (next.coverCards && next.perfPreset === 'conservative') return null;
  if ((next.cooperate || next.releaseMedia) && (!next.coverCards || next.perfPreset !== 'aggressive'))
    return null;
  return Object.freeze(next);
}
