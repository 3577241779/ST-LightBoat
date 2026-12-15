import type { DataView, HostEvent, HostMessage, PageChannel, StHost } from '../../adapters/stHost';
import { accountKey } from '../../adapters/stHost';
import { done, fail, record } from '../../kernel/results';
import { LIGHTBOAT_LIMITS as L } from '../../types/contract';
import type {
  ArchiveActions,
  ArchiveProfile,
  ArchiveState,
  ChatScopeToken,
  ActionResult,
  HideSubmissionOutcome,
  LightBoatErrorCode,
} from '../../types/contract';
import { eligible, sameSession, stamp, sameStamp } from './messages';

interface Pin {
  fingerprint: string;
  originalIndex: number;
}
interface Chat {
  id: string;
  profile: ArchiveProfile | null;
  pins: Pin[];
}
interface Person {
  id: string;
  defaults: ArchiveProfile;
  chats: Chat[];
}
interface Ledger {
  version: 1;
  people: Person[];
}
const basic: ArchiveProfile = { mode: 'manual_remind', keep: L.defaultKeepRecentN, threshold: 10 };
function validN(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 1 && n <= L.maxKeepRecentN;
}
function profile(x: unknown, auto: boolean) {
  return (
    record(x) &&
    validN(x['keep']) &&
    validN(x['threshold']) &&
    (x['mode'] === 'manual_remind' || (auto && x['mode'] === 'auto_step'))
  );
}
function stored(x: unknown, auto: boolean) {
  return record(x) && Object.keys(x).length === 3 && profile(x, auto);
}
function unique(a: unknown): a is Record<string, unknown>[] {
  return (
    Array.isArray(a) &&
    a.every((v) => record(v) && typeof v['id'] === 'string') &&
    new Set(a.map((v) => v['id'])).size === a.length
  );
}
function ledger(x: unknown): x is Ledger {
  if (!record(x) || x['version'] !== 1 || !unique(x['people'])) return false;
  return x['people'].every(
    (p) =>
      stored(p['defaults'], false) &&
      unique(p['chats']) &&
      p['chats'].every(
        (c) =>
          (c['profile'] === null || stored(c['profile'], true)) &&
          Array.isArray(c['pins']) &&
          c['pins'].every(
            (pin: unknown) =>
              record(pin) &&
              typeof pin['fingerprint'] === 'string' &&
              /^\d+:[01]:[a-f0-9]{32}$/.test(pin['fingerprint']) &&
              typeof pin['originalIndex'] === 'number' &&
              Number.isSafeInteger(pin['originalIndex']) &&
              pin['originalIndex'] > 0,
          ),
      ),
  );
}

// 只持久化作者/角色、长度、首尾及全串的摘要。原位置仅供参考，不拿位置消解歧义。
function hash(text: string, seed: number) {
  let h = seed;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}
function fingerprint(m: HostMessage) {
  const text = typeof m.mes === 'string' ? m.mes : '';
  const name = typeof m.name === 'string' ? m.name : '';
  return (
    text.length +
    ':' +
    (m.is_user ? '1' : '0') +
    ':' +
    hash(name, 2166136261) +
    hash(text.slice(0, 96), 7) +
    hash(text.slice(-96), 13) +
    hash(text, 31)
  );
}
const saving = new WeakSet<Document>();
type Reply = {
  expires: number;
  view: DataView;
  id: number;
  signature: unknown[][];
  token: ChatScopeToken;
  received: boolean;
};
type Result = Promise<ActionResult<HideSubmissionOutcome>>;

export class Archive {
  private scope: ChatScopeToken | null = null;
  private target = '';
  private source: unknown;
  private data: Ledger = { version: 1, people: [] };
  private person: Person = { id: '', defaults: basic, chats: [] };
  private chat: Chat = { id: '', profile: null, pins: [] };
  private valid = false;
  private known = new WeakSet<HostMessage>();
  private reply: Reply | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private live = true;
  private busy = false;
  private stage: ArchiveState['lastAutoStage'] = null;
  private pinned = new Set<number>();
  private revision = '';
  private count = 0;
  private before: DataView | undefined;
  constructor(
    private host: StHost,
    private channel: PageChannel,
    private notify: (settingsChanged?: boolean) => void,
    private run: () => Result,
    private occupied: () => boolean,
  ) {}

  get settings() {
    return this.chat.profile ?? this.person.defaults;
  }
  get protected() {
    return this.pinned;
  }
  get writable() {
    return this.valid && !!this.scope && !saving.has(this.host.doc);
  }
  private key(v: DataView) {
    if (v.session.kind !== 'single' || v.account.status === 'unknown') return '';
    const actor = this.host.archiveActor(v.session.entityId);
    return JSON.stringify([v.account.accountKey, actor, v.session.chatFile]);
  }
  private currentStamp(v: DataView) {
    const raw = this.host.archiveValue();
    return JSON.stringify([
      this.key(v),
      v.session.kind === 'single' ? v.session.loadEpoch : null,
      raw === undefined,
      raw,
    ]);
  }
  current(v: DataView) {
    try {
      return this.revision === this.currentStamp(v);
    } catch {
      return false;
    }
  }
  sync(v: DataView) {
    const key = this.key(v),
      prior = this.settings,
      first = !this.before,
      switched = key !== this.target,
      hadProfile = !!this.chat.profile;
    const changed =
      !this.before ||
      !sameSession(this.before, v) ||
      key !== this.target ||
      this.before.messages !== v.messages;
    this.before = v;
    if (changed) {
      this.cancel();
      this.known = new WeakSet(v.messages.filter(record));
      this.scope = key ? (Symbol() as ChatScopeToken) : null;
      this.stage = null;
    }
    this.target = key;
    const value = this.host.archiveValue();
    this.source = value;
    const parsed = ledger(value) ? value : null;
    this.valid = value === undefined || !!parsed;
    this.data = parsed ?? { version: 1, people: [] };
    const id = accountKey(v.account) ?? '';
    this.person = this.data.people.find((p) => p.id === id) ?? { id, defaults: basic, chats: [] };
    this.chat = this.person.chats.find((c) => c.id === key) ?? { id: key, profile: null, pins: [] };
    let sig = '';
    try {
      sig = this.currentStamp(v);
    } catch {
      this.valid = false;
    }
    if (this.revision !== sig) {
      this.cancel();
      if (!changed && key) this.scope = Symbol() as ChatScopeToken;
      if (this.settings.mode === 'auto_step') this.known = new WeakSet(v.messages.filter(record));
    }
    this.revision = sig;
    const pins = new Set(this.chat.pins.map((p) => p.fingerprint));
    this.pinned = new Set();
    let keep = this.settings.keep;
    this.count = 0;
    // 从后往前只遍历一次。先算保留窗，再剔除 Pin，避免 Pin 把边界向前挤。
    const lengths = new Set(this.chat.pins.map((p) => Number(p.fingerprint.split(':', 1)[0])));
    for (let i = v.messages.length - 1; i > 0; i--) {
      if (!eligible(v.messages, i)) continue;
      const m = v.messages[i]!;
      if (typeof m.mes === 'string' && lengths.has(m.mes.length) && pins.has(fingerprint(m)))
        this.pinned.add(i);
      if (keep > 0) keep--;
      else if (!this.pinned.has(i)) this.count++;
    }
    // 同文件重载仅换身份票。保留 v0.2 的临时 N，真实换聊时采用新文件配置。
    return (
      first ||
      prior.keep !== this.settings.keep ||
      hadProfile !== !!this.chat.profile ||
      prior.mode !== this.settings.mode ||
      (switched && (hadProfile || !!this.chat.profile || !!this.source))
    );
  }
  state(v: DataView): ArchiveState {
    const current = this.scope && v.session.kind === 'single' && this.before && sameSession(this.before, v);
    const n = current && this.valid ? this.count : 0;
    return {
      scope: current ? this.scope : null,
      defaults: { ...this.person.defaults },
      profile: { ...this.settings },
      hasOverride: !!this.chat.profile,
      pinCount: this.chat.pins.length,
      protectedCount: this.pinned.size,
      archivableCount: n,
      reminderCount: n >= this.settings.threshold ? n : 0,
      writable: !!current && this.writable && v.idle && this.channel.state.status === 'idle',
      saving: saving.has(this.host.doc),
      pending: !!this.reply || this.busy,
      autoFuse: this.channel.autoFuse,
      lastAutoStage: this.stage,
    };
  }
  private async update(
    scope: ChatScopeToken | null,
    chat: Chat,
    defaults = this.person.defaults,
  ): Promise<ActionResult> {
    const v = this.host.view();
    const revoke = this.settings.mode === 'auto_step' && chat.profile?.mode !== 'auto_step';
    if (
      !this.live ||
      !scope ||
      this.scope !== scope ||
      !this.writable ||
      !this.current(v) ||
      (!v.idle && !revoke) ||
      this.channel.state.status !== 'idle' ||
      this.busy
    )
      return fail('context', 'stale_expired');
    this.cancel();
    const person = {
      ...this.person,
      defaults,
      chats: [...this.person.chats.filter((c) => c.id !== chat.id), chat],
    };
    const next: Ledger = {
      version: 1,
      people: [...this.data.people.filter((p) => p.id !== person.id), person],
    };
    saving.add(this.host.doc);
    try {
      const saved = this.host.saveArchive(this.source, next);
      this.notify(true);
      if (!(await saved)) {
        if (revoke) this.fuse('access_denied');
        return fail('context', 'access_denied');
      }
      return this.live && sameSession(v, this.host.view()) ? done : fail('context', 'stale_expired');
    } catch {
      if (revoke) this.fuse('access_denied');
      return fail('context', 'access_denied');
    } finally {
      saving.delete(this.host.doc);
      if (this.live) this.notify(true);
    }
  }
  pin(i: number, v: DataView) {
    if (!eligible(v.messages, i)) return Promise.resolve(fail('context', 'invalid_input'));
    const fp = fingerprint(v.messages[i]!);
    const pins = this.chat.pins.filter((p) => p.fingerprint !== fp);
    if (pins.length === this.chat.pins.length) pins.push({ fingerprint: fp, originalIndex: i });
    return this.update(this.scope, { ...this.chat, pins });
  }
  clear(scope: ChatScopeToken) {
    return this.update(scope, { ...this.chat, pins: [] });
  }
  defaults(input: Parameters<ArchiveActions['setArchiveDefaults']>[0]) {
    if (!input || !validN(input.keep) || !validN(input.threshold) || 'mode' in input)
      return Promise.resolve(fail('context', 'invalid_input'));
    return this.update(this.scope, this.chat, {
      mode: 'manual_remind',
      keep: input.keep,
      threshold: input.threshold,
    });
  }
  configure(input: Parameters<ArchiveActions['setChatArchive']>[0]) {
    if (!input) return Promise.resolve(fail('context', 'invalid_input'));
    if (input.mode === 'inherit') return this.update(input.scope, { ...this.chat, profile: null });
    const { mode, keep, threshold } = input;
    if (
      !profile(input, true) ||
      (mode === 'auto_step' &&
        (input.authorized !== true ||
          this.channel.autoFuse ||
          this.host.view().command.status !== 'verified_native'))
    )
      return Promise.resolve(fail('context', 'access_denied'));
    return this.update(input.scope, { ...this.chat, profile: { mode, keep, threshold } });
  }
  cancel() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.reply = null;
  }
  private fuse(reason: LightBoatErrorCode) {
    this.cancel();
    this.channel.autoFuse ??= reason;
  }
  event(event: HostEvent, key?: string, args?: readonly unknown[]) {
    if (
      event === 'session' ||
      event === 'account' ||
      event === 'loaded' ||
      event === 'start' ||
      key === 'GENERATION_STOPPED'
    ) {
      this.cancel();
      return;
    }
    if (!this.scope || this.settings.mode !== 'auto_step' || this.channel.autoFuse || !this.writable) return;
    const v = this.host.view();
    if (v.writerConflict || v.command.status !== 'verified_native' || !this.current(v)) {
      this.fuse('ownership_conflict');
      return;
    }
    if (event === 'messages' && key !== 'MESSAGE_RECEIVED') this.cancel();
    const i = v.messages.length - 1,
      tail = v.messages[i];
    if (key === 'MESSAGE_RECEIVED') {
      this.cancel();
      if (
        !tail ||
        args?.[0] !== i ||
        args[1] !== 'normal' ||
        tail.is_user !== false ||
        !eligible(v.messages, i) ||
        this.known.has(tail)
      )
        return;
      this.known.add(tail);
      if (!this.host.completedReply(i)) return this.fuse('user_cancelled');
      this.reply = {
        expires: Date.now() + 30000,
        view: v,
        id: i,
        signature: v.messages.map(stamp),
        token: this.scope,
        received: true,
      };
      // 漏掉渲染或结束事件时，丢弃本轮快照，不能无限保留聊天对象。
      const waiting = this.reply;
      this.timer = setTimeout(() => {
        if (this.reply === waiting) {
          this.cancel();
          if (this.live) this.notify();
        }
      }, 30000);
      return;
    }
    if (!this.reply) return;
    if (key === 'CHARACTER_MESSAGE_RENDERED' && this.reply.id === args?.[0] && args[1] === 'normal') {
      if (!this.host.completedReply(i)) return this.fuse('user_cancelled');
      this.reply.received = false;
      if (!v.streaming) this.queue(this.reply);
    } else if (event === 'end' && !this.reply.received) this.queue(this.reply);
  }
  private queue(r: Reply) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      void this.acquire(r);
    }, 800);
  }
  private async acquire(r: Reply) {
    try {
      if (!navigator.locks) return await this.step(r);
      await navigator.locks.request(
        'st_lightboat_archive:v1',
        { mode: 'exclusive', ifAvailable: true },
        async (lock) => {
          if (!this.live || this.reply !== r) return;
          if (!lock) {
            this.fuse('busy');
            this.notify();
            return;
          }
          await this.step(r);
        },
      );
    } catch {
      if (this.live && this.reply === r) {
        this.fuse('busy');
        this.notify();
      }
    }
  }
  private async step(r: Reply) {
    if (!this.live || this.reply !== r) return;
    this.cancel();
    try {
      const v = this.host.view(),
        m = v.messages[r.id];
      if (
        Date.now() >= r.expires ||
        this.scope !== r.token ||
        !sameSession(r.view, v) ||
        r.view.messages !== v.messages ||
        v.messages.length !== r.id + 1 ||
        !m ||
        !r.signature.every((x, i) => sameStamp(x, stamp(v.messages[i]!)))
      )
        return;
      if (this.channel.autoFuse || this.settings.mode !== 'auto_step' || this.occupied()) return;
      if (
        !this.host.completedReply(r.id) ||
        !this.current(v) ||
        !v.idle ||
        v.command.status !== 'verified_native' ||
        !this.writable ||
        this.channel.state.status !== 'idle'
      )
        return this.fuse(
          v.writerConflict || v.command.status !== 'verified_native' ? 'ownership_conflict' : 'busy',
        );
      if (!this.count) return;
      this.busy = true;
      const result = await this.run();
      if (this.live && this.scope === r.token) this.stage = result.ok ? result.data.stage : 'not_invoked';
      if (!result.ok || result.data.stage !== 'submitted')
        this.fuse(
          !result.ok
            ? result.error.code
            : result.data.stage === 'outcome_unknown'
              ? 'dispatched_outcome_unknown'
              : 'unknown_error',
        );
    } catch {
      this.fuse('unknown_error');
    } finally {
      this.busy = false;
      if (this.live) this.notify();
    }
  }
  destroy() {
    this.live = false;
    this.cancel();
    this.before = undefined;
  }
}
