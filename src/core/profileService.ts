import type { StHost } from '../adapters/stHost';
import { accountKey } from '../adapters/stHost';
import type { ActionResult, ReadingOptions, TypographyLayers } from '../types/contract';
import {
  avatarPolicy,
  freshProfile,
  matchesProfile,
  type ProfileEntry,
  type AvatarPolicy,
  type ProfileSnapshot,
} from '../kernel/profileV3';
import { attempt, done, fail } from '../kernel/results';

export type ProfilePersistence = 'loaded' | 'saving' | 'requested' | 'page_only' | 'conflict' | 'readonly';
export class ProfileService {
  private base: ProfileSnapshot | null;
  private provisional: ProfileSnapshot | null = null;
  private entry: ProfileEntry;
  private readonly key;
  private dead = false;
  private serial = 0;
  private tail: Promise<unknown> = Promise.resolve();
  private existing: boolean;
  private status: ProfilePersistence;
  private fontsMissing = false;
  private savedReading: boolean;

  constructor(
    private host: StHost,
    private valid: () => boolean,
    private publish: () => void,
  ) {
    this.key = accountKey(host.account());
    this.base = this.key ? host.profileSnapshot() : null;
    const saved = this.base?.value.accounts.find((a) => a.accountKey === this.key);
    this.entry = saved ?? freshProfile(this.key ?? '');
    this.savedReading = !!saved;
    this.existing = !!this.base?.existing;
    this.status = this.base ? 'loaded' : 'readonly';
  }
  private alive() {
    return !this.dead && this.valid() && this.key === accountKey(this.host.account());
  }
  get writable() {
    return !!this.base && this.status !== 'readonly' && this.status !== 'conflict' && this.alive();
  }
  get reading() {
    return this.entry.reading;
  }
  get hasReading() {
    return this.savedReading;
  }
  get policy() {
    return this.entry.avatarPolicy;
  }
  snapshot(knownFonts: number) {
    if (knownFonts > 0) this.existing = true;
    return {
      installation: !this.base
        ? ('unknown' as const)
        : this.existing
          ? ('existing' as const)
          : ('unconfirmed' as const),
      persistence: this.status,
      revision: this.base?.value.revision ?? null,
      avatarPolicy: this.policy,
      onboardingVersion: this.entry.onboardingVersion,
      defaultsRevision: this.entry.defaultsRevision,
      missingFont: this.fontsMissing,
      reading: this.entry.reading,
    };
  }
  markMissing(missing: boolean) {
    if (this.alive() && this.fontsMissing !== missing) {
      this.fontsMissing = missing;
      this.publish();
    }
  }
  // Coalesce unsent edits, serialize already issued writes and never retry on a later event.
  private enqueue(entry: ProfileEntry, notify = true): Promise<ActionResult> {
    if (!this.writable) return Promise.resolve(fail('config', 'access_denied'));
    const seq = ++this.serial;
    this.entry = entry;
    this.status = 'saving';
    const save = async (): Promise<ActionResult> => {
      if (!this.alive() || !this.base || seq !== this.serial) return fail('runtime', 'stale_expired');
      if (this.status === 'conflict') return fail('config', 'ownership_conflict');
      const receipt = await this.host
        .saveProfile(this.base, entry, () => this.alive(), (pending) => {
          this.provisional = pending;
        })
        .catch(() => 'conflict' as const);
      this.provisional = null;
      if (!this.alive()) return fail('runtime', 'stale_expired');
      if (receipt === 'conflict') {
        this.status = 'conflict';
        this.publish();
        return fail('config', 'ownership_conflict');
      }
      if (receipt !== 'rejected') this.base = receipt;
      if (seq !== this.serial) return fail('runtime', 'stale_expired');
      this.status = receipt === 'rejected' ? 'page_only' : 'requested';
      this.publish();
      return receipt === 'rejected' ? fail('config', 'access_denied') : done;
    };
    const work = this.tail.then(save, save);
    this.tail = work;
    if (notify) this.publish();
    return work;
  }
  setAvatar(value: AvatarPolicy) {
    if (!avatarPolicy(value)) return Promise.resolve(fail('config', 'invalid_input'));
    return this.enqueue({ ...this.entry, avatarPolicy: value, defaultsRevision: 1, onboardingVersion: 1 });
  }
  disableDefaults() {
    if (!this.writable) return Promise.resolve(fail('config', 'access_denied'));
    if (this.policy === 'on') return Promise.resolve(done);
    return this.setAvatar('off');
  }
  // While saveSettingsDebounced is pending, accept only our staged value.
  // A synchronous edit can also arrive before the queued write has started.
  guardReading(): ActionResult {
    if (!this.alive()) return fail('runtime', 'stale_expired');
    if (!this.base || this.status === 'readonly') return fail('config', 'access_denied');
    if (this.status === 'conflict') return fail('config', 'ownership_conflict');
    const expected = this.provisional ?? this.base;
    if (!attempt(() => matchesProfile(expected, this.host.context().extensionSettings), false)) {
      this.status = 'conflict';
      this.publish();
      return fail('config', 'ownership_conflict');
    }
    return done;
  }
  // Stage synchronously. Typography publishes the target and its safe projection
  // together, so a re-entrant subscriber never merges against a stale draft.
  commitReading(change: { layers?: TypographyLayers; options?: ReadingOptions }, missing = this.fontsMissing): ActionResult {
    const guard = this.guardReading();
    if (!guard.ok) return guard;
    this.savedReading = true;
    this.fontsMissing = missing;
    void this.enqueue({ ...this.entry, reading: { ...this.reading, ...change } }, false);
    return done;
  }
  reset() {
    if (
      !this.base?.value.accounts.some((a) => a.accountKey === this.key) &&
      !this.savedReading &&
      this.policy === 'inherit'
    )
      return Promise.resolve(done);
    this.fontsMissing = false;
    return this.enqueue({
      ...freshProfile(this.key ?? ''),
      avatarPolicy: 'off',
      defaultsRevision: 1,
      onboardingVersion: 1,
    });
  }
  retry() {
    return this.status === 'page_only'
      ? this.enqueue(this.entry)
      : Promise.resolve(fail('config', 'access_denied'));
  }
  destroy() {
    this.dead = true;
    this.serial++;
    this.provisional = null;
    this.host.cancelProfile();
  }
}
