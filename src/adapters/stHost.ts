import { chatRoot, uniqueElement } from './st/roots';
import {
  matchesProfile,
  parseProfile,
  profileKey,
  snapshotProfile,
  type ProfileSnapshot,
  type ProfileEntry,
} from '../kernel/profileV3';
import type { NextPreferences } from '../types/perfPorts';
import { nextKey, parseNext } from '../kernel/config';
import type {
  AccountIdentity,
  VerifiedAccountKey,
  ChatSessionIdentity,
  ChatLoadEpoch,
  NativeHideCommandStatus,
  HostTruncationInfo,
  LightBoatPreferences,
  HideSubmissionOutcome,
  HideTargetSummary,
  HideSubmissionId,
  HideSubmissionState,
  InstanceGeneration,
} from '../types/contract';
import { LIGHTBOAT_META as M } from '../types/contract';
import { consumePermit, type DispatchPermit } from '../engines/context/hideAdvisor';
import { sameSession } from '../engines/context/messages';
import { readPreferences } from '../kernel/config';
import { attempt, disposeAll, error, record } from '../kernel/results';

export interface HostMessage {
  mes?: unknown;
  name?: unknown;
  is_user?: unknown;
  is_system?: unknown;
  is_hidden?: unknown;
  extra?: unknown;
  swipe_id?: unknown;
  swipes?: unknown;
  swipe_info?: unknown;
}
type Executor = (
  text: string,
  options: {
    handleParserErrors: false;
    handleExecutionErrors: false;
    onProgress: (done: number, total: number) => void;
  },
) => Promise<unknown>;
export interface HostContext {
  chat?: readonly HostMessage[];
  characterId?: string | number;
  groupId?: string | number | null;
  chatId?: string;
  swipe?: { state: () => unknown };
  powerUserSettings?: {
    custom_css?: unknown;
    chat_truncation?: unknown;
    waifuMode?: unknown;
    auto_scroll_chat_to_bottom?: unknown;
  };
  extensionSettings?: Record<string, unknown>;
  saveSettingsDebounced?: () => unknown;
  executeSlashCommandsWithOptions?: Executor;
  SlashCommandParser?: { commands?: Record<string, unknown> };
  eventTypes?: Record<string, string>;
  eventSource?: {
    on: (name: string, cb: (...args: unknown[]) => void) => unknown;
    makeFirst?: (name: string, cb: (...args: unknown[]) => void) => unknown;
    removeListener: (name: string, cb: (...args: unknown[]) => void) => unknown;
  };
}
export interface NativeBaseline {
  readonly execute: Executor;
  readonly command: object;
  readonly callback: unknown;
  readonly parser: NonNullable<HostContext['SlashCommandParser']>;
  readonly registry: Record<string, unknown>;
  readonly consistent?: () => boolean;
  /** 必须依据已验证的 1.19.1 原生基线，禁止直接信任启动时首次观测值。 */
  readonly verified1191: true;
}
export interface Activity {
  loaded: boolean;
  switching: boolean;
  editing: boolean;
  generating: boolean;
  swiping: boolean;
  otherWriter: boolean;
}
export type HostEvent = 'loaded' | 'session' | 'messages' | 'start' | 'end' | 'account' | 'layout';
export interface HostBindings {
  extensions?: unknown;
  overviewRegex?: () => unknown;
  getContext: () => HostContext;
  chatElement?: () => unknown;
  processor?: () => unknown;
  generating?: () => boolean;
  more?: (count: number) => Promise<void>;
  /** 只读已加载的 user.js 状态，不使用 getCurrentUserHandle 回退值。 */
  account?: () => { accountsEnabled: boolean; currentUser?: { handle?: string } | null };
  activity?: () => Activity;
  /** 1.19.1 原生 LOADED 传递的是规范模块中当前角色的原对象。 */
  currentCharacter?: (id: string) => unknown;
  /** 仅在宿主确认无连接时，才允许从未见到过 busy 的 START 直接恢复。 */
  offline?: () => boolean;
  native?: NativeBaseline;
  nativeConflict?: boolean;
  nativeUnhide?: NativeBaseline;
  unhideConflict?: boolean;
  subscribe?: (fn: (event: HostEvent) => void) => () => void;
  isParserError?: (e: unknown) => boolean;
}
export function defaultBindings(): HostBindings {
  return {
    getContext: () => {
      const host = (globalThis as typeof globalThis & { SillyTavern?: { getContext(): HostContext } })
        .SillyTavern;
      if (!host) throw Error('host_unavailable');
      return host.getContext();
    },
  };
}
/** 传入已加载的宿主模块命名空间，保持其 live bindings，不复制当前账户或生成标志。 */
export interface Host1191Modules {
  readonly users: { readonly accountsEnabled: boolean; readonly currentUser: { handle?: string } | null };
  readonly script: { isGenerating: () => boolean };
  readonly swipeNone: unknown;
  readonly evidence: () => Pick<Activity, 'loaded' | 'switching' | 'editing' | 'otherWriter'>;
  readonly native?: NativeBaseline;
  readonly isParserError?: (e: unknown) => boolean;
}
export function bind1191(modules: Host1191Modules, read = defaultBindings().getContext): HostBindings {
  return {
    getContext: read,
    account: () => ({
      accountsEnabled: modules.users.accountsEnabled,
      currentUser: modules.users.currentUser,
    }),
    generating: () => modules.script.isGenerating(),
    activity: () => {
      const evidence = modules.evidence();
      const swipe = read().swipe?.state();
      return {
        ...evidence,
        generating: modules.script.isGenerating(),
        swiping: swipe == null || modules.swipeNone == null || swipe !== modules.swipeNone,
      };
    },
    ...(modules.native ? { native: { ...modules.native } } : {}),
    ...(modules.isParserError ? { isParserError: modules.isParserError } : {}),
  };
}
/** 模块命名空间是独立证据。不能用 getContext 的首读值自证，也不依赖引擎堆栈文本。 */
export function verifyNative1191(
  ctx: HostContext,
  slash: Record<string, unknown> | undefined,
  parserModule: Record<string, unknown> | undefined,
): Pick<HostBindings, 'native' | 'nativeConflict' | 'nativeUnhide' | 'unhideConflict'> {
  if (!slash || !parserModule) return {};
  const hide = verifyCommand(ctx, slash, parserModule, 'hide');
  const restore = verifyCommand(ctx, slash, parserModule, 'unhide');
  return {
    ...hide,
    ...(restore.native ? { nativeUnhide: restore.native } : {}),
    ...(restore.nativeConflict ? { unhideConflict: true } : {}),
  };
}
function verifyCommand(
  ctx: HostContext,
  slash: Record<string, unknown>,
  parserModule: Record<string, unknown>,
  name: 'hide' | 'unhide',
): Pick<HostBindings, 'native' | 'nativeConflict'> {
  const execute = ctx.executeSlashCommandsWithOptions,
    parser = ctx.SlashCommandParser;
  const registry = parser?.commands;
  const lookup = slash['parser'];
  const command = registry?.[name];
  if (typeof execute !== 'function' || !parser || !registry || !record(command)) return {};
  if (
    execute !== slash['executeSlashCommandsWithOptions'] ||
    parser !== parserModule['SlashCommandParser'] ||
    typeof parserModule['SlashCommandParser'] !== 'function' ||
    !record(lookup) ||
    lookup['commands'] !== registry ||
    !Object.hasOwn(registry, name) ||
    command['name'] !== name ||
    typeof command['callback'] !== 'function' ||
    command['isExtension'] !== false ||
    command['isThirdParty'] !== false
  )
    return { nativeConflict: true };
  return {
    native: Object.freeze({
      verified1191: true,
      execute,
      parser,
      registry,
      command,
      callback: command['callback'],
      consistent: () =>
        slash['executeSlashCommandsWithOptions'] === execute &&
        parserModule['SlashCommandParser'] === parser &&
        slash['parser'] === lookup &&
        lookup['commands'] === registry,
    }),
  };
}

export function deleting(doc: Document) {
  const chat = chatRoot(doc);
  const box = chat?.querySelector<HTMLInputElement>(':scope > .mes > input.del_checkbox');
  if (box && !box.hidden && (doc.defaultView?.getComputedStyle(box).display ?? box.style.display) !== 'none')
    return true;
  const dialogue = uniqueElement(doc, 'dialogue_del_mes');
  if (dialogue && (doc.defaultView?.getComputedStyle(dialogue).display ?? dialogue.style.display) !== 'none')
    return true;
  return !!(
    doc.body?.matches('.delete_mode,.delete-mode') ||
    chat?.matches('.delete_mode,.delete-mode') ||
    chat?.querySelector(
      ':scope > .mes > input.del_checkbox:checked,:scope > .mes > input.del_checkbox[style*="grid"]',
    )
  );
}

const unhideConflicts = new WeakSet<Document>();
const unhideOrigins = new WeakMap<Document, NativeBaseline>();
const conflicts = new WeakSet<Document>();
const origins = new WeakMap<Document, NativeBaseline>();
export interface DataView {
  account: AccountIdentity;
  session: ChatSessionIdentity;
  messages: readonly HostMessage[];
  idle: boolean;
  streaming: boolean;
  command: NativeHideCommandStatus;
  unhide: NativeHideCommandStatus;
  writerConflict: boolean;
}
export type Outcome = HideSubmissionOutcome['stage'];
export interface Dispatch {
  invoked: boolean;
  result: Promise<Outcome>;
}
export function accountIdentity(b: HostBindings): AccountIdentity {
  try {
    const raw = b.account?.();
    if (raw?.accountsEnabled === false)
      return { status: 'single_user_verified', accountKey: 'single' as VerifiedAccountKey };
    if (raw?.accountsEnabled === true) {
      const h = raw.currentUser?.handle;
      if (
        typeof h === 'string' &&
        h &&
        h.length <= 250 &&
        h === h.trim() &&
        !/[\r\n]/.test(h) &&
        h !== 'default-user'
      )
        return { status: 'multi_user_verified', accountKey: ('multi:' + h) as VerifiedAccountKey };
      return {
        status: 'unknown',
        reason: h === 'default-user' ? 'unverified_default_fallback' : 'multi_user_load_failed',
      };
    }
  } catch {
    return { status: 'unknown', reason: 'host_unavailable' };
  }
  return { status: 'unknown', reason: 'host_unavailable' };
}
export function accountKey(a: AccountIdentity) {
  return a.status === 'unknown' ? null : a.accountKey;
}

const channels = new WeakMap<Document, PageChannel>();
export class PageChannel {
  autoFuse: import('../types/contract').LightBoatErrorCode | null = null;
  private static serial = 0;
  private listeners = new Set<() => void>();
  private value: HideSubmissionState = { status: 'idle', lastOutcome: null };
  get state() {
    return this.value;
  }
  listen(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  notify() {
    for (const fn of [...this.listeners]) attempt(fn, undefined);
  }
  claim(owner: InstanceGeneration) {
    if (this.value.status !== 'idle') return null;
    const id = String(++PageChannel.serial) as HideSubmissionId;
    this.value = { status: 'prechecking', ownerInstanceGeneration: owner, submissionId: id };
    return id;
  }
  sent(id: HideSubmissionId, target: HideTargetSummary) {
    if (this.value.status === 'prechecking' && this.value.submissionId === id) {
      this.value = {
        ...this.value,
        status: 'in_flight',
        ...target,
      };
      this.notify();
    }
  }
  finish(id: HideSubmissionId, result: HideSubmissionOutcome) {
    const v = this.value;
    if (v.status === 'idle' || v.status === 'locked_unknown' || v.submissionId !== id) return;
    this.value =
      result.stage === 'outcome_unknown'
        ? {
            status: 'locked_unknown',
            submissionId: id,
            ownerInstanceGeneration: v.ownerInstanceGeneration,
            lastOutcome: result,
          }
        : { status: 'idle', lastOutcome: null };
    this.notify();
  }
}
export function pageChannel(doc: Document) {
  let c = channels.get(doc);
  if (!c) {
    c = new PageChannel();
    channels.set(doc, c);
  }
  return c;
}

// 独立于控制器的加载证据。只保留标量，绝不从这里引用绑定、消息或角色对象。
type LoadIdentity = { account: VerifiedAccountKey; character: string; file: string; actor: symbol | null };
// 弱标识不会延长角色的生命周期。重用同一索引、同一文件名也不等于同一角色。
const actorIds = new WeakMap<object, symbol>();
function actorId(value: object) {
  let id = actorIds.get(value);
  if (!id) {
    id = Symbol();
    actorIds.set(value, id);
  }
  return id;
}
type LoadGate = {
  epoch: number;
  phase: 'initial' | 'pending' | 'ambiguous' | 'blocked' | 'ready';
  target: LoadIdentity | null;
  // 连续 A→B→C 可能留下多个迟到完成。null 表示超出记录上限，当前文档持续只读。
  interrupted: LoadIdentity[] | null;
};
const loadGates = new WeakMap<Document, LoadGate>();
function documentGate(doc: Document): LoadGate {
  let gate = loadGates.get(doc);
  if (!gate) {
    gate = { epoch: 1, phase: 'initial', target: null, interrupted: [] };
    loadGates.set(doc, gate);
  }
  return gate;
}

function identity(ctx: HostContext, account: AccountIdentity, bindings: HostBindings): LoadIdentity | null {
  const key = accountKey(account);
  const id = ctx.characterId;
  if (
    !key ||
    ctx.groupId != null ||
    !ctx.chatId ||
    typeof ctx.chatId !== 'string' ||
    (typeof id !== 'number' && typeof id !== 'string') ||
    !String(id)
  )
    return null;
  const resolve = bindings.currentCharacter;
  const actor = resolve && attempt(() => resolve(String(id)), undefined);
  if (resolve && (!record(actor) || actor['chat'] !== ctx.chatId)) return null;
  return {
    account: key,
    character: String(id),
    file: ctx.chatId,
    actor: record(actor) ? actorId(actor) : null,
  };
}
function matches(a: LoadIdentity | null, b: LoadIdentity | null) {
  return (
    !!a &&
    !!b &&
    a.account === b.account &&
    a.character === b.character &&
    a.file === b.file &&
    a.actor === b.actor
  );
}
function waiting(gate: LoadGate) {
  return gate.phase === 'pending' || gate.phase === 'ambiguous';
}
export function documentLoadBlocked(doc: Document) {
  const gate = loadGates.get(doc);
  return !!gate && gate.phase !== 'initial' && gate.phase !== 'ready';
}

// 一份宿主事件只推进一次代次。活跃订阅与上面的文档证据分开，最后一个实例离开时拆掉全部回调。
type LoadObserver = { bindings: HostBindings; notify: (event: HostEvent) => void };
type Source = NonNullable<HostContext['eventSource']>;
const bridges = new WeakMap<
  Document,
  {
    source: Source;
    observers: Set<LoadObserver>;
    detach: () => void;
  }
>();
const seenCompletions = new WeakSet<object>();

function connectLoads(doc: Document, source: Source, changedName: string, loadedName: string | undefined) {
  const gate = documentGate(doc);
  const observers = new Set<LoadObserver>();
  const broadcast = (event: 'loaded' | 'session') => {
    for (const o of [...observers]) if (observers.has(o)) attempt(() => o.notify(event), undefined);
  };
  const current = () => {
    const first = observers.values().next().value;
    if (!first) return null;
    const b = first.bindings;
    const ctx = attempt(b.getContext, {});
    return { ctx, target: identity(ctx, accountIdentity(b), b) };
  };

  // ST 的 emit 会复制监听器数组并逐项 await。已摘除的旧回调也可能随后被执行。
  function onCompletion(epoch: number) {
    return (event: unknown) => {
      if (!record(event) || seenCompletions.has(event)) return;
      seenCompletions.add(event);
      if (!observers.size || epoch !== gate.epoch || !waiting(gate)) return;
      const now = current();
      if (!now || !matches(gate.target, now.target)) {
        gate.phase = 'blocked';
        return;
      }
      const { ctx, target } = now;
      const detail = event['detail'];
      if (
        !record(detail) ||
        detail['id'] == null ||
        String(detail['id']) !== String(ctx.characterId) ||
        !record(detail['character']) ||
        detail['character']['chat'] !== ctx.chatId ||
        !Array.isArray(ctx.chat) ||
        ctx.eventSource !== source ||
        (target?.actor != null && actorId(detail['character']) !== target.actor)
      )
        return;
      // 1.19.1 没有请求 ID。重叠轮次的同名完成无法归属，连发完成也不能打开闸门。
      gate.phase = gate.phase === 'ambiguous' ? 'blocked' : 'ready';
      if (gate.interrupted) gate.interrupted = gate.interrupted.filter((item) => !matches(item, target));
      broadcast('loaded');
    };
  }
  let complete = onCompletion(gate.epoch);
  const changed = (file: unknown) => {
    const now = current();
    if (!now) return;
    const { target, ctx } = now;
    const overlap = waiting(gate);
    if (
      overlap &&
      gate.target &&
      gate.interrupted &&
      !gate.interrupted.some((item) => matches(item, gate.target))
    ) {
      // 异常连续中断也不能无限累积标识，更不能逐出最早的证据后误签。
      if (gate.interrupted.length >= 32) gate.interrupted = null;
      else gate.interrupted.push(gate.target);
    }
    gate.epoch++;
    gate.target = target;
    if (!gate.interrupted || !loadedName || !target || file !== target.file || ctx.eventSource !== source) {
      // 包含群聊和无会话。群聊不等待单聊 LOADED，导航由 view 独立判定。
      gate.phase = 'blocked';
    } else {
      gate.phase =
        overlap || gate.interrupted.some((item) => matches(item, target)) ? 'ambiguous' : 'pending';
    }
    if (loadedName) source.removeListener(loadedName, complete);
    complete = onCompletion(gate.epoch);
    if (loadedName) source.on(loadedName, complete);
    broadcast('session');
  };
  const detach = () => {
    source.removeListener(changedName, changed);
    if (loadedName) source.removeListener(loadedName, complete);
  };
  // ST 1.19.1 逐个 await 监听器。先同步记录失效，不能等已有的异步监听返回才关闸。
  if (typeof source.makeFirst === 'function') source.makeFirst(changedName, changed);
  else source.on(changedName, changed);
  if (loadedName) source.on(loadedName, complete);
  const bridge = { source, observers, detach };
  bridges.set(doc, bridge);
  return bridge;
}

function watchLoads(
  doc: Document,
  source: Source,
  changed: string,
  loaded: string | undefined,
  observer: LoadObserver,
) {
  const bridge = bridges.get(doc) ?? connectLoads(doc, source, changed, loaded);
  if (bridge.source !== source) documentGate(doc).phase = 'blocked';
  bridge.observers.add(observer);
  return () => {
    if (!bridge.observers.delete(observer) || bridge.observers.size) return;
    bridges.delete(doc);
    bridge.detach();
  };
}

// 失败的保存即使先于后继写入回执，也不能成为后继的回滚基线。
// 键由本扩展创建，无常驻配置/账户索引。仅未决后继引用旧对象时保留。
const rejectedNext = new WeakMap<object, unknown>();
// A remount must never use a tentative write as a confirmed rollback baseline.
const writingProfile = new WeakMap<object, () => void>();
const overviewEvents = [
  'GENERATION_STARTED',
  'WORLDINFO_ENTRIES_LOADED',
  'WORLD_INFO_ACTIVATED',
  'GENERATION_ENDED',
  'GENERATION_STOPPED',
] as const;
const peerEvents = [
  'APP_READY',
  'SETTINGS_UPDATED',
  'EXTENSIONS_FIRST_LOAD',
  'EXTENSION_SETTINGS_LOADED',
] as const;
const telemetryEvents = [
  'GENERATION_STARTED',
  'STREAM_TOKEN_RECEIVED',
  'CHAT_COMPLETION_PROMPT_READY',
  'GENERATE_BEFORE_COMBINE_PROMPTS',
  'GENERATE_AFTER_COMBINE_PROMPTS',
  'GENERATION_ENDED',
  'GENERATION_STOPPED',
] as const;
export type TelemetryEvent = (typeof telemetryEvents)[number];
export class StHost {
  private readonly gate: LoadGate;
  private deferred = false;
  private baseline: NativeBaseline | undefined;
  private restoration: NativeBaseline | undefined;
  private starting = false;
  private sawGeneration = false;
  constructor(
    private bindings: HostBindings,
    readonly doc: Document,
  ) {
    this.gate = documentGate(doc);
  }
  context(): HostContext {
    return attempt(() => this.bindings.getContext(), {});
  }
  get extensions() {
    return this.bindings.extensions;
  }
  overviewRegex() {
    return attempt(() => this.bindings.overviewRegex?.(), undefined);
  }
  profileSnapshot() {
    return attempt(() => {
      const bag = this.context().extensionSettings;
      return bag && !writingProfile.has(bag) ? snapshotProfile(bag) : null;
    }, null);
  }
  private pendingProfile: (() => void) | null = null;
  cancelProfile() {
    this.pendingProfile?.();
  }
  async saveProfile(
    previous: ProfileSnapshot,
    entry: ProfileEntry,
    current: () => boolean,
    onProposed: (snapshot: ProfileSnapshot) => void,
  ): Promise<ProfileSnapshot | 'rejected' | 'conflict'> {
    const ctx = this.context(),
      bag = ctx.extensionSettings;
    const allowed = () => {
      const s = this.settings();
      return (
        current() &&
        this.context().extensionSettings === bag &&
        accountKey(this.account()) === entry.accountKey &&
        s.status === 'known_writable' &&
        !s.preferences.persistedSafeMode &&
        !!this.nextSettings()
      );
    };
    if (!bag || writingProfile.has(bag) || !allowed() || !matchesProfile(previous, bag)) return 'conflict';
    const save: unknown = Object.getOwnPropertyDescriptor(ctx, 'saveSettingsDebounced')?.value;
    if (typeof save !== 'function') return 'rejected';
    const data = previous.value;
    const mine = parseProfile({
      schemaVersion: 3,
      revision: data.revision + 1,
      accounts: [...data.accounts.filter((a) => a.accountKey !== entry.accountKey), entry],
    });
    if (!mine) return 'rejected';
    const proposed = { bag, ref: mine, value: parseProfile(mine)!, existing: true };
    const owned = () => writingProfile.get(bag) === rollback && matchesProfile(proposed, bag);
    const rollback = () => {
      if (writingProfile.get(bag) !== rollback) return;
      try {
        if (owned()) {
          if (previous.ref === undefined) delete bag[profileKey];
          else bag[profileKey] = previous.ref;
        }
      } finally {
        writingProfile.delete(bag);
        this.pendingProfile = null;
      }
    };
    try {
      writingProfile.set(bag, rollback);
      this.pendingProfile = rollback;
      onProposed(proposed);
      bag[profileKey] = mine;
      if (!owned() || !allowed()) return 'conflict';
      const accepted: unknown = await save.call(ctx);
      if (!owned() || !allowed()) return 'conflict';
      if (accepted === false) return 'rejected';
      writingProfile.delete(bag);
      this.pendingProfile = null;
      return proposed;
    } catch {
      return owned() ? 'rejected' : 'conflict';
    } finally {
      attempt(rollback, undefined);
    }
  }
  account() {
    return accountIdentity(this.bindings);
  }
  get chatElement() {
    return attempt(() => this.bindings.chatElement?.(), undefined);
  }
  /** 1.19.1 onErrorStreaming 也广播 RECEIVED/RENDERED，必须核对本轮处理器。 */
  completedReply(index: number) {
    return attempt(() => {
      const p = this.bindings.processor?.();
      if (p == null) return true;
      if (
        !record(p) ||
        p['messageId'] !== index ||
        p['type'] !== 'normal' ||
        p['isStopped'] !== false ||
        p['isFinished'] !== true
      )
        return false;
      const abort = p['abortController'];
      const signal = record(abort) ? abort['signal'] : null;
      return record(signal) && signal['aborted'] === false;
    }, false);
  }
  get processor() {
    return attempt(() => this.bindings.processor?.(), undefined);
  }
  get more() {
    return this.bindings.more;
  }
  get loadEpoch() {
    return this.gate.epoch;
  }
  generating() {
    return (
      this.deferred ||
      attempt(() => this.bindings.generating?.() ?? this.bindings.activity?.().generating ?? true, true)
    );
  }
  sessionGuard() {
    const { groupId, characterId, chatId } = this.context(),
      epoch = this.loadEpoch;
    return () => {
      const ctx = this.context();
      return (
        this.loadEpoch === epoch &&
        ctx.characterId === characterId &&
        ctx.groupId === groupId &&
        !!chatId &&
        ctx.chatId === chatId &&
        Array.isArray(ctx.chat) &&
        (groupId != null || this.gate.phase === 'initial' || this.gate.phase === 'ready')
      );
    };
  }
  loaded() {
    const ctx = this.context();
    if (!ctx.chatId || !Array.isArray(ctx.chat)) return false;
    if (ctx.groupId != null && String(ctx.groupId)) return true;
    const a = attempt(() => this.bindings.activity?.(), undefined);
    return (
      (this.gate.phase === 'initial' ||
        (this.gate.phase === 'ready' &&
          matches(this.gate.target, identity(ctx, this.account(), this.bindings)))) &&
      a?.loaded === true &&
      !a.switching
    );
  }
  canSplitText() {
    const a = attempt(() => this.bindings.activity?.(), undefined);
    return (
      !this.deferred &&
      a?.generating === false &&
      a.swiping === false &&
      a.switching === false &&
      a.editing === false &&
      this.loaded() &&
      !deleting(this.doc)
    );
  }
  canPrepend() {
    const a = attempt(() => this.bindings.activity?.(), undefined);
    return (
      this.loaded() &&
      !!a &&
      !a.swiping &&
      !a.editing &&
      !a.generating &&
      !this.deferred &&
      !deleting(this.doc)
    );
  }
  // 与 v1/v2 分键。按账户分隔；保存未决时不承认临时授权。
  archiveActor(id: string) {
    const c = attempt(() => this.bindings.currentCharacter?.(id), null);
    return record(c) && typeof c['avatar'] === 'string' ? 'avatar:' + c['avatar'] : 'id:' + id;
  }
  archiveValue() {
    return attempt(() => this.bindings.getContext().extensionSettings?.['st_lightboat_archive_v1'], null);
  }
  async saveArchive(previous: unknown, next: object) {
    const ctx = this.context(),
      bag = ctx.extensionSettings,
      key = 'st_lightboat_archive_v1';
    if (
      !bag ||
      !ctx.saveSettingsDebounced ||
      !accountKey(this.account()) ||
      bag[key] !== previous ||
      this.settings().status !== 'known_writable'
    )
      return false;
    try {
      bag[key] = next;
      if (bag[key] !== next || (await ctx.saveSettingsDebounced()) === false || bag[key] !== next)
        throw Error();
      return true;
    } catch {
      if (bag[key] === next) {
        if (previous === undefined) delete bag[key];
        else bag[key] = previous;
      }
      return false;
    }
  }
  nextSettings() {
    return attempt(() => {
      const bag = this.bindings.getContext().extensionSettings;
      return bag ? parseNext(bag[nextKey]) : null;
    }, null);
  }
  async saveNext(next: NextPreferences, current: () => boolean = () => true): Promise<boolean> {
    const ctx = this.context(),
      bag = ctx.extensionSettings;
    if (!bag || !ctx.saveSettingsDebounced || !accountKey(this.account())) return false;
    const mine = parseNext(next);
    if (!mine) return false;
    const ownsNext = () =>
      bag[nextKey] === mine &&
      Reflect.ownKeys(mine).length === Object.keys(next).length &&
      Object.entries(next).every(
        ([key, value]) => Object.getOwnPropertyDescriptor(mine, key)?.value === value,
      );
    try {
      const previous = bag[nextKey];
      const base = this.settings();
      if (!parseNext(previous) || base.status !== 'known_writable' || base.preferences.persistedSafeMode)
        return false;
      if (!current()) return false;
      bag[nextKey] = mine;
      try {
        if ((await ctx.saveSettingsDebounced()) === false || !current()) throw Error();
        return ownsNext() && this.context().extensionSettings === bag;
      } catch {
        let prior = previous;
        while (prior && typeof prior === 'object' && rejectedNext.has(prior)) prior = rejectedNext.get(prior);
        rejectedNext.set(mine, prior);
        if (ownsNext()) {
          if (prior === undefined) delete bag[nextKey];
          else bag[nextKey] = prior;
        }
        return false;
      }
    } catch {
      return false;
    }
  }
  settings() {
    return readPreferences(() => {
      const bag = this.bindings.getContext().extensionSettings;
      if (!bag) throw Error();
      return bag[M.settingsKey];
    });
  }
  save(p: LightBoatPreferences): boolean | Promise<boolean> {
    const ctx = this.context();
    const bag = ctx.extensionSettings;
    try {
      if (
        !bag ||
        typeof ctx.saveSettingsDebounced !== 'function' ||
        readPreferences(() => bag[M.settingsKey]).status !== 'known_writable'
      )
        return false;
      const checked = readPreferences(() => p);
      if (checked.status !== 'known_writable') return false;
      const previous = bag[M.settingsKey],
        mine = { ...checked.preferences };
      const rejected = () => {
        // 不把被拒绝的偏好留给宿主后续一次无关的保存，不覆盖晚到的新设置。
        if (bag[M.settingsKey] === mine) {
          if (previous === undefined) delete bag[M.settingsKey];
          else bag[M.settingsKey] = previous;
        }
        return false;
      };
      bag[M.settingsKey] = mine;
      try {
        const result = ctx.saveSettingsDebounced();
        if (result === false) return rejected();
        if (result === undefined) return true;
        return Promise.resolve(result).then((value) => (value === false ? rejected() : true), rejected);
      } catch {
        return rejected();
      }
    } catch {
      return false;
    }
  }
  truncation(): HostTruncationInfo {
    const count = this.context().powerUserSettings?.chat_truncation;
    return count === 0
      ? { status: 'unlimited_zero' }
      : typeof count === 'number' && Number.isSafeInteger(count) && count > 0
        ? { status: 'paginated', count }
        : { status: 'unavailable' };
  }
  private inspect(ctx: HostContext, name: 'hide' | 'unhide' = 'hide'): NativeHideCommandStatus {
    const denied = name === 'hide' ? conflicts : unhideConflicts;
    const conflict = (): NativeHideCommandStatus => {
      denied.add(this.doc);
      return { status: 'ownership_conflict', error: error('context', 'command_ownership_conflict') };
    };
    if (denied.has(this.doc)) return conflict();
    try {
      const base = name === 'hide' ? this.baseline : this.restoration,
        parser = ctx.SlashCommandParser,
        registry = parser?.commands,
        c = registry?.[name];
      if (!base) {
        if (
          !record(c) ||
          typeof c['callback'] !== 'function' ||
          typeof ctx.executeSlashCommandsWithOptions !== 'function'
        )
          return { status: 'unavailable', error: error('context', 'command_unavailable') };
        return { status: 'unverified', reason: 'missing_baseline' };
      }
      if (
        base.verified1191 !== true ||
        ctx.executeSlashCommandsWithOptions !== base.execute ||
        parser !== base.parser ||
        registry !== base.registry ||
        !Object.hasOwn(registry, name) ||
        !record(c) ||
        c !== base.command ||
        c['callback'] !== base.callback ||
        typeof c['callback'] !== 'function' ||
        c['name'] !== name ||
        c['isExtension'] !== false ||
        c['isThirdParty'] !== false ||
        (base.consistent && !base.consistent())
      )
        return conflict();
      return { status: 'verified_native' };
    } catch {
      return conflict();
    }
  }
  start() {
    if (this.bindings.unhideConflict) unhideConflicts.add(this.doc);
    if (this.bindings.nativeUnhide) {
      this.restoration = unhideOrigins.get(this.doc) ?? Object.freeze({ ...this.bindings.nativeUnhide });
      if (this.inspect(this.context(), 'unhide').status === 'verified_native' && this.restoration.consistent)
        unhideOrigins.set(this.doc, this.restoration);
    }
    if (this.bindings.nativeConflict) conflicts.add(this.doc);
    if (this.bindings.native) {
      this.baseline = origins.get(this.doc) ?? Object.freeze({ ...this.bindings.native });
      // 只有具备规范模块实时交叉证据的基线才能跨实例复用。
      if (this.inspect(this.context()).status === 'verified_native' && this.baseline.consistent)
        origins.set(this.doc, this.baseline);
    } else this.inspect(this.context());
  }
  /** 只允许稳定态复核解除缺失结束事件的退让，不在 START 回调栈内猜测完成。 */
  reconcileGeneration() {
    if (!this.deferred || this.starting || (this.context().groupId == null && documentLoadBlocked(this.doc)))
      return false;
    const a = attempt(() => this.bindings.activity?.(), undefined);
    if (!a || a.generating !== false || a.switching !== false || a.swiping !== false) return false;
    if (!this.sawGeneration && this.bindings.offline && !attempt(this.bindings.offline, false)) return false;
    this.deferred = false;
    return true;
  }
  view(): DataView {
    const ctx = this.context(),
      account = this.account(),
      chatFile = ctx.chatId,
      loadEpoch = this.gate.epoch as ChatLoadEpoch;
    const a = attempt(() => this.bindings.activity?.(), undefined);
    if (this.deferred && a?.generating === true) this.sawGeneration = true;
    const streaming = this.deferred || a?.generating === true;
    let session: ChatSessionIdentity = { kind: 'none' };
    if (chatFile && Array.isArray(ctx.chat)) {
      if (ctx.groupId != null && String(ctx.groupId))
        session = { kind: 'group', groupId: String(ctx.groupId), chatFile, loadEpoch };
      else if (ctx.characterId != null && String(ctx.characterId))
        session = { kind: 'single', entityId: String(ctx.characterId), chatFile, loadEpoch };
    }
    const idle =
      session.kind === 'single' &&
      (this.gate.phase === 'initial' ||
        (this.gate.phase === 'ready' && matches(this.gate.target, identity(ctx, account, this.bindings)))) &&
      account.status !== 'unknown' &&
      !streaming &&
      a?.loaded === true &&
      a.switching === false &&
      a.editing === false &&
      a.generating === false &&
      a.swiping === false &&
      a.otherWriter === false &&
      !deleting(this.doc) &&
      !chatRoot(this.doc)?.querySelector(
        '.edit_textarea,.reasoning_edit_textarea,#curEditTextarea,[contenteditable=true]',
      );
    const command = this.inspect(ctx);
    const unhide = this.inspect(ctx, 'unhide');
    // 缺少 unhide 基线只影响恢复。已证实的命令劫持则让整个写通道降级。
    const conflict = command.status === 'ownership_conflict' || unhide.status === 'ownership_conflict';
    return {
      account,
      session,
      streaming,
      idle: idle && !conflict,
      command,
      unhide,
      writerConflict: a?.otherWriter !== false || conflict,
      messages: session.kind === 'none' ? [] : (ctx.chat ?? []),
    };
  }
  /** 独立开关，不让 token 事件触发聊天重扫。订阅不返回可替换宿主载荷的值。 */
  observeTelemetry(receive: (event: TelemetryEvent, args: readonly unknown[]) => void) {
    return this.observeEvents(telemetryEvents, receive, true);
  }
  observeOverview(receive: (event: (typeof overviewEvents)[number], args: readonly unknown[]) => void) {
    return this.observeEvents(overviewEvents, receive);
  }
  observePeers(receive: () => void) {
    return this.observeEvents(peerEvents, receive);
  }
  private observeEvents<T extends string>(
    events: readonly T[],
    receive: (event: T, args: readonly unknown[]) => void,
    requireGeneration = false,
  ) {
    const { eventSource: bus, eventTypes: types } = this.context();
    if (
      !bus ||
      !types ||
      (requireGeneration && (!types['GENERATION_STARTED'] || !types['GENERATION_ENDED'])) ||
      typeof bus.on !== 'function' ||
      typeof bus.removeListener !== 'function'
    )
      return null;
    let active = true;
    const off: Array<() => void> = [];
    const close = () => {
      active = false;
      disposeAll(off);
    };
    try {
      for (const event of events) {
        const name = types[event];
        if (!name) continue;
        const handler = (...args: unknown[]) => {
          if (active) attempt(() => receive(event, args), undefined);
        };
        off.push(() => bus.removeListener(name, handler));
        bus.on(name, handler);
      }
      return close;
    } catch {
      close();
      return null;
    }
  }
  observe(fn: (e: HostEvent, key?: string, args?: readonly unknown[]) => void) {
    const clean: Array<() => void> = [];
    const emit = (e: HostEvent, key?: string, args?: readonly unknown[]) => {
      if (e === 'session' || e === 'account') {
        this.deferred = false;
      }
      if (e === 'start') {
        this.deferred = true;
        this.sawGeneration = false;
        this.starting = true;
        try {
          fn(e, key, args);
        } finally {
          this.starting = false;
        }
        return;
      }
      if (e === 'end') this.deferred = false;
      fn(e, key, args);
    };
    const { eventSource: s, eventTypes: t } = this.context();
    if (s && t) {
      const changed = t['CHAT_CHANGED'];
      const loaded = t['CHAT_LOADED'];
      if (changed)
        clean.push(
          watchLoads(this.doc, s, changed, loaded, {
            bindings: this.bindings,
            notify: emit,
          }),
        );
      const events: Record<string, HostEvent> = {
        MESSAGE_UPDATED: 'messages',
        MESSAGE_EDITED: 'messages',
        MESSAGE_SWIPED: 'messages',
        MESSAGE_RECEIVED: 'messages',
        MESSAGE_DELETED: 'messages',
        MESSAGE_SENT: 'messages',
        GENERATION_STARTED: 'start',
        GENERATION_ENDED: 'end',
        GENERATION_STOPPED: 'end',
        SETTINGS_UPDATED: 'layout',
        MORE_MESSAGES_LOADED: 'layout',
        CHARACTER_MESSAGE_RENDERED: 'layout',
        USER_MESSAGE_RENDERED: 'layout',
      };
      for (const [key, kind] of Object.entries(events)) {
        const name = t[key],
          cb = (...args: unknown[]) => {
            if (key === 'GENERATION_STARTED' && args[2] === true) return;
            emit(kind, key, args);
          };
        if (name) {
          s.on(name, cb);
          clean.push(() => s.removeListener(name, cb));
        }
      }
    }
    if (this.bindings.subscribe)
      clean.push(
        this.bindings.subscribe((event) => {
          if (event === 'session' || event === 'account') this.gate.epoch++;
          emit(event);
        }),
      );
    return () => disposeAll(clean);
  }
  /** 仅供已认领当前提交位的核心闭包使用。 */
  dispatch(permit: DispatchPermit): Dispatch {
    const slot = pageChannel(this.doc).state;
    if (!consumePermit(permit, this) || slot.status !== 'prechecking' || slot.submissionId !== permit.id)
      return { invoked: false, result: Promise.resolve('not_invoked') };
    const { start, end, view: validated, command } = permit;
    const baseline = command === 'unhide' ? this.restoration : this.baseline;
    const ctx = this.context(),
      exec = ctx.executeSlashCommandsWithOptions;
    if (
      !exec ||
      exec !== baseline?.execute ||
      !permit.validAtDispatch(this.view()) ||
      this.inspect(ctx, command).status !== 'verified_native' ||
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < 1 ||
      end < start ||
      end >= validated.messages.length ||
      ctx.chat !== validated.messages ||
      validated.session.kind !== 'single' ||
      String(ctx.characterId) !== validated.session.entityId ||
      ctx.chatId !== validated.session.chatFile ||
      ctx.groupId != null
    )
      return { invoked: false, result: Promise.resolve('not_invoked') };
    let progressed = false;
    const rejected = (e: unknown): Outcome => {
      if (attempt(() => this.bindings.isParserError?.(e), false) === true) return 'parse_rejected';
      return 'thrown';
    };
    try {
      // 异步执行器可能在真正运行回调前让出控制。保留对象和原顺序，不复制正文。
      const order = ctx.chat.slice();
      const targetRefs = order.slice(start, end + 1);
      const result = exec((command === 'hide' ? '/hide ' : '/unhide ') + start + '-' + end, {
        handleParserErrors: false,
        handleExecutionErrors: false,
        onProgress: (done, total) => {
          if (total === 1 && done === 1) progressed = true;
        },
      });
      return {
        invoked: true,
        result: Promise.resolve(result).then((res): Outcome => {
          if (record(res)) {
            if (res['isAborted'] === true) return 'aborted';
            if (res['isError'] === true) return 'thrown';
            if (progressed && res['isAborted'] === false && res['isError'] === false) {
              const after = this.view();
              if (
                !sameSession(validated, after) ||
                after.messages !== validated.messages ||
                after.messages.length !== order.length ||
                !order.every((m, i) => after.messages[i] === m) ||
                targetRefs.length !== end - start + 1 ||
                !targetRefs.every((m) => m.is_system === (command === 'hide')) ||
                (command === 'unhide' ? after.unhide : after.command).status !== 'verified_native'
              )
                return 'outcome_unknown';
              return 'submitted';
            }
          }
          return 'outcome_unknown';
        }, rejected),
      };
    } catch (e) {
      return { invoked: true, result: Promise.resolve(rejected(e)) };
    }
  }
}
