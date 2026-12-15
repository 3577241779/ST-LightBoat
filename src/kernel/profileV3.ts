import type { ReadingOptions, TypographyLayers } from '../types/contract';
import { defaultLayers, parseLayers, readingPatch, readingPreset } from '../engines/typography/safeLayers';
import { attempt, record } from './results';

export const profileKey = 'st_lightboat_profile_v3';
export type AvatarPolicy = 'inherit' | 'off' | 'on';
export interface SavedReading {
  readonly layers: TypographyLayers;
  readonly options: ReadingOptions;
}
export interface ProfileEntry {
  readonly accountKey: string;
  readonly defaultsRevision: number;
  readonly onboardingVersion: number;
  readonly avatarPolicy: AvatarPolicy;
  readonly reading: SavedReading;
}
export interface ProfileV3 {
  readonly schemaVersion: 3;
  readonly revision: number;
  readonly accounts: readonly ProfileEntry[];
}
export const freshProfile = (accountKey: string): ProfileEntry => ({
  accountKey,
  defaultsRevision: 0,
  onboardingVersion: 0,
  avatarPolicy: 'inherit',
  reading: { layers: defaultLayers(), options: readingPreset('default')! },
});

export function avatarPolicy(value: unknown): value is AvatarPolicy {
  return value === 'inherit' || value === 'off' || value === 'on';
}

// A host object can have a getter even though its on-disk representation is JSON.
// Refuse accessors, sparse arrays and extraneous fields before invoking any parser.
function plain(value: unknown, depth = 0): boolean {
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.length <= 256;
  if (!value || typeof value !== 'object' || depth > 9) return false;
  const array = Array.isArray(value);
  const proto = Object.getPrototypeOf(value);
  if (
    array
      ? value.length > 64 || proto !== Object.getPrototypeOf([])
      : proto !== Object.getPrototypeOf({}) && proto !== null
  )
    return false;
  const keys = Reflect.ownKeys(value);
  if (array ? keys.length !== value.length + 1 : keys.length > 12) return false;
  return keys.every((k) => {
    if (typeof k !== 'string' || ['__proto__', 'constructor', 'prototype'].includes(k)) return false;
    if (array && k === 'length') return true;
    const d = Object.getOwnPropertyDescriptor(value, k);
    return !!d?.enumerable && 'value' in d && plain(d.value, depth + 1);
  });
}
function sameShape(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
    return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => Object.hasOwn(b, k) && sameShape(Reflect.get(a, k), Reflect.get(b, k)))
  );
}
export function parseProfile(raw: unknown): ProfileV3 | null {
  return attempt(() => {
    if (!plain(raw) || !record(raw) || raw['schemaVersion'] !== 3 || !Array.isArray(raw['accounts']))
      return null;
    const revision = raw['revision'];
    if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0) return null;
    const accounts: ProfileEntry[] = [];
    for (const item of raw['accounts'] as unknown[]) {
      if (!record(item) || !record(item['reading'])) return null;
      const accountKey = item['accountKey'],
        policy = item['avatarPolicy'];
      if (
        typeof accountKey !== 'string' ||
        !(
          accountKey === 'single' ||
          (/^multi:[^\r\n]+$/.test(accountKey) &&
            accountKey.slice(6) === accountKey.slice(6).trim() &&
            accountKey !== 'multi:default-user')
        ) ||
        accounts.some((a) => a.accountKey === accountKey) ||
        !avatarPolicy(policy)
      )
        return null;
      const layers = parseLayers(item['reading']['layers'] as TypographyLayers);
      const rawOptions = item['reading']['options'];
      if (!layers || !record(rawOptions)) return null;
      const { preset, ...patch } = rawOptions;
      const base = readingPreset(preset as ReadingOptions['preset']);
      const options = base && readingPatch(base, patch);
      if (!options) return null;
      const defaultsRevision = item['defaultsRevision'],
        onboardingVersion = item['onboardingVersion'];
      if (
        (defaultsRevision !== 0 && defaultsRevision !== 1) ||
        (onboardingVersion !== 0 && onboardingVersion !== 1)
      )
        return null;
      accounts.push({
        accountKey,
        defaultsRevision,
        onboardingVersion,
        avatarPolicy: policy,
        reading: { layers, options },
      });
    }
    const parsed: ProfileV3 = { schemaVersion: 3, revision, accounts };
    return sameShape(parsed, raw) ? parsed : null;
  }, null);
}

export interface ProfileSnapshot {
  readonly bag: Record<string, unknown>;
  readonly ref: unknown;
  readonly value: ProfileV3;
  readonly existing: boolean;
}
export function snapshotProfile(bag: Record<string, unknown> | undefined): ProfileSnapshot | null {
  if (!bag) return null;
  return attempt(() => {
    const field = Object.getOwnPropertyDescriptor(bag, profileKey);
    if (field && (!('value' in field) || !field.enumerable)) return null;
    if (!field && profileKey in bag) return null;
    const value: ProfileV3 | null = field
      ? parseProfile(field.value)
      : { schemaVersion: 3, revision: 0, accounts: [] };
    if (!value) return null;
    return {
      bag,
      ref: field?.value,
      value,
      existing:
        !!field || ['st_lightboat', 'st_lightboat_next_v1', 'st_lightboat_archive_v1'].some((k) => k in bag),
    };
  }, null);
}
export function matchesProfile(snapshot: ProfileSnapshot, bag: Record<string, unknown> | undefined) {
  if (bag !== snapshot.bag) return false;
  const current = snapshotProfile(bag);
  return current !== null && current.ref === snapshot.ref && sameShape(snapshot.value, current.value);
}
