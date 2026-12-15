import type { HostPreferenceState, LightBoatPreferences, FontId } from '../types/contract';
import { LIGHTBOAT_LIMITS as L } from '../types/contract';
import { error, record } from './results';

export const defaults: LightBoatPreferences = Object.freeze({
  schemaVersion: 1,
  persistedSafeMode: false,
  fluidityEnabled: false,
  typographyEnabled: false,
  selectedFontId: null,
  fontSizePx: null,
  lineHeight: null,
});
export function validNumber(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
}
export function validId(x: unknown): x is FontId {
  return typeof x === 'string' && /^[A-Za-z0-9_-]{1,96}$/.test(x);
}
export function readPreferences(read: () => unknown): HostPreferenceState {
  try {
    const v = read();
    if (v === undefined)
      return {
        status: 'known_writable',
        preferences: defaults,
        pageOnlyFallback: false,
        lastSaveError: null,
      };
    if (!record(v) || v['schemaVersion'] !== 1)
      return {
        status: 'unknown_version_readonly',
        detectedVersion: record(v) && typeof v['schemaVersion'] === 'number' ? v['schemaVersion'] : null,
        preferences: defaults,
      };
    const size = v['fontSizePx'],
      line = v['lineHeight'],
      font = v['selectedFontId'];
    return {
      status: 'known_writable',
      pageOnlyFallback: false,
      lastSaveError: null,
      preferences: {
        schemaVersion: 1,
        persistedSafeMode: v['persistedSafeMode'] === true,
        fluidityEnabled: v['fluidityEnabled'] === true,
        typographyEnabled: v['typographyEnabled'] === true,
        selectedFontId: validId(font) ? font : null,
        fontSizePx: validNumber(size, L.fontSizeMinPx, L.fontSizeMaxPx) ? size : null,
        lineHeight: validNumber(line, L.lineHeightMin, L.lineHeightMax) ? line : null,
      },
    };
  } catch {
    return {
      status: 'unreadable_readonly',
      error: error('config', 'config_unreadable'),
      preferences: defaults,
    };
  }
}

export { nextKey, nextDefaults, parseNext, keep, theme, preset, feature } from './nextPreferences';
