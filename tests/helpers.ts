import { vi } from 'vitest';
import { createController, type ControllerOptions } from '../src/core/createController';
import type { Activity, HostBindings, HostContext, HostEvent, HostMessage } from '../src/adapters/stHost';
import type { BusinessState, LightBoatController, FontId, VerifiedAccountKey } from '../src/types/contract';
import type { FontConnection, FontRecord } from '../src/engines/typography/fontStore';

export function deferred<T>() {
  let resolve!: (v: T) => void, reject!: (v: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { resolve, reject, promise };
}
export function msg(i: number): HostMessage {
  return { mes: '普通正文 ' + i, name: '测试', is_user: i % 2 === 0, is_system: false, extra: {} };
}
export function business(c: LightBoatController) {
  if (c.mode !== 'normal') throw Error('expected normal');
  return c.actions;
}
export function state(c: LightBoatController): BusinessState {
  const s = c.getState();
  if (s.mode !== 'normal') throw Error('expected business');
  return s;
}
export function ready(c: LightBoatController) {
  const p = state(c).context.preview;
  if (p.status !== 'ready_single' && p.status !== 'ready_batch') throw Error('not ready: ' + p.status);
  return { previewRevision: p.previewRevision, confirmationToken: p.confirmationToken };
}
export function row(c: LightBoatController, id: number) {
  const s = state(c).context;
  const r = s.navigator.items.find((x) => x.originalIndex === id);
  if (r?.kind !== 'eligible_visible' || s.session.kind !== 'single') throw Error('not a visible single row');
  return { originalIndex: id, rowToken: r.rowToken, chatLoadEpoch: s.session.loadEpoch };
}
export function fixture() {
  const doc = document.implementation.createHTMLDocument();
  const chat = Array.from({ length: 9 }, (_, i) => msg(i));
  chat[3]!.is_system = true;
  const callbacks = new Set<(e: HostEvent) => void>();
  const activity: Activity = {
    generating: false,
    switching: false,
    editing: false,
    swiping: false,
    loaded: true,
    otherWriter: false,
  };
  const account: { accountsEnabled: boolean; currentUser: { handle: string } | null } = {
    accountsEnabled: true,
    currentUser: { handle: 'alice' },
  };
  const save = vi.fn(() => undefined);
  const saveChat = vi.fn();
  const callback = vi.fn();
  const command = {
    name: 'hide',
    source: 'slash-commands.js',
    callback,
    isExtension: false,
    isThirdParty: false,
  };
  type Execute = NonNullable<HostContext['executeSlashCommandsWithOptions']>;
  const execute = vi.fn<Execute>(async (text, options) => {
    const match = /^\/hide (\d+)-(\d+)$/.exec(text);
    if (!match) throw Error('bad command');
    for (let i = Number(match[1]); i <= Number(match[2]); i++) chat[i]!.is_system = true;
    options.onProgress(1, 1);
    return { isError: false, isAborted: false, pipe: '' };
  });
  const registry = { hide: command };
  const ctx: HostContext & { saveChat: typeof saveChat } = {
    chat,
    characterId: 0,
    chatId: 'file A',
    powerUserSettings: { chat_truncation: 0 },
    extensionSettings: {},
    saveSettingsDebounced: save,
    executeSlashCommandsWithOptions: execute,
    SlashCommandParser: { commands: registry },
    saveChat,
  };
  const host: HostBindings = {
    getContext: () => ctx,
    account: () => account,
    activity: () => activity,
    native: { verified1191: true, execute, parser: ctx.SlashCommandParser!, registry, command, callback },
    isParserError: (e) => e instanceof SyntaxError,
    subscribe: (fn) => {
      callbacks.add(fn);
      return () => callbacks.delete(fn);
    },
  };
  const emit = (e: HostEvent) => {
    for (const f of [...callbacks]) f(e);
  };
  const records = new Map<FontId, FontRecord>();
  const db: FontConnection = {
    list: vi.fn(async (key: VerifiedAccountKey) =>
      [...records.values()].filter((f) => f.account === key).map(({ blob, account, ...s }) => s),
    ),
    get: vi.fn(async (_key: VerifiedAccountKey, id: FontId) => records.get(id)),
    add: vi.fn(async (f: FontRecord) => {
      records.set(f.id, f);
    }),
    remove: vi.fn(async (_key: VerifiedAccountKey, id: FontId) => {
      records.delete(id);
    }),
    close: vi.fn(),
  };
  const faces = new Set<string>();
  const handle = (family: string): import('../src/engines/typography/bodyTypography').FaceHandle => ({
    add: () => faces.add(family),
    remove: () => faces.delete(family),
  });
  const decodeFont = vi.fn(async (family: string, _blob: Blob) => handle(family));
  const openFonts = vi.fn(async () => db);
  const queue = new Set<() => void>();
  const options: ControllerOptions = {
    host,
    document: doc,
    openFonts,
    decodeFont,
    requestFrame: (fn) => {
      queue.add(fn);
      return () => queue.delete(fn);
    },
  };
  const tick = () => {
    for (const fn of [...queue]) {
      queue.delete(fn);
      fn();
    }
  };
  const create = (extra: ControllerOptions = {}) => createController({ ...options, ...extra });
  const setup = () => {
    const c = create(),
      a = business(c);
    a.setKeepRecentInput('3');
    return { a, c };
  };
  return {
    ctx,
    command,
    registry,
    execute,
    callback,
    chat,
    doc,
    host,
    callbacks,
    emit,
    account,
    activity,
    create,
    setup,
    openFonts,
    decodeFont,
    handle,
    faces,
    db,
    records,
    tick,
    save,
    saveChat,
    queue,
  };
}
export function font(name: string) {
  return new File(['wOF2payload'], name + '.woff2');
}
export async function upload(c: LightBoatController, name: string) {
  const r = await business(c).uploadLocalFont(font(name));
  if (!r.ok) throw Error(r.error.code);
  return r.data.id;
}
