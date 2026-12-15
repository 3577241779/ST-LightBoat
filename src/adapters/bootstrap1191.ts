import { chatRoot, uniqueChat } from './st/roots';
/** 只从当前扩展所在的 ST 资源根加载 1.19.1 的规范模块，不猜目录深度。 */
import {
  bind1191,
  defaultBindings,
  documentLoadBlocked,
  verifyNative1191,
  type HostBindings,
  type HostContext,
} from './stHost';
import { attempt, record } from '../kernel/results';

interface HostResources {
  readonly url: string;
  readonly read: () => HostContext;
  readonly load: (url: string) => Promise<unknown>;
}

function autoWriter(read: HostResources['read']) {
  let seen = false;
  return () => {
    const bag = read().extensionSettings;
    if (!record(bag)) return true;
    // Diagnostics may observe a descriptor. Never run another extension's getter.
    const marker = Object.getOwnPropertyDescriptor(globalThis, 'HideHelper_interceptGeneration');
    const installed = !!marker && (!('value' in marker) || typeof marker.value === 'function');
    if (installed || 'hide' in bag) seen = true;
    if (!seen) return false;
    const config: unknown = Object.getOwnPropertyDescriptor(bag, 'hide')?.value;
    if (!record(config)) return true;
    const enabled: unknown = Object.getOwnPropertyDescriptor(config, 'enabled')?.value;
    if (enabled === false) return false;
    return enabled !== true || Object.getOwnPropertyDescriptor(config, 'autoHideEnabled')?.value !== false;
  };
}

export async function createLiveHostBindings(
  doc: Document = document,
  resources: HostResources = {
    url: import.meta.url,
    read: defaultBindings().getContext,
    load: (url) => import(/* @vite-ignore */ url),
  },
): Promise<HostBindings> {
  const { url, read, load } = resources;
  const base = new URL(url);
  const index = base.pathname.indexOf('/scripts/extensions/');
  if (index < 0) return { getContext: read };
  const root = new URL(base.pathname.slice(0, index + 1), base);
  async function get(path: string) {
    try {
      const module = await load(new URL(path, root).href);
      return record(module) ? module : undefined;
    } catch {
      return undefined;
    }
  }
  const [user, script, constants, slash, parser, errors, extensions] = await Promise.all([
    get('scripts/user.js'),
    get('script.js'),
    get('scripts/constants.js'),
    get('scripts/slash-commands.js'),
    get('scripts/slash-commands/SlashCommandParser.js'),
    get('scripts/slash-commands/SlashCommandParserError.js'),
    get('scripts/extensions.js'),
  ]);
  const regexEnabled = () =>
    attempt(() => {
      const find = extensions?.['findExtension'];
      const info: unknown = typeof find === 'function' ? find('regex') : null;
      return record(info) && info['name'] === 'regex' && info['enabled'] === true;
    }, false);
  const regex = regexEnabled() ? await get('scripts/extensions/regex/engine.js') : undefined;
  const swipe = constants?.['SWIPE_STATE'];
  const parserError = errors?.['SlashCommandParserError'];
  const otherWriter = autoWriter(read);
  const verified = attempt(() => verifyNative1191(read(), slash, parser), { nativeConflict: true });
  const bindings = bind1191(
    {
      users: {
        get accountsEnabled() {
          const value = user?.['accountsEnabled'];
          if (typeof value !== 'boolean') throw Error('account_unknown');
          return value;
        },
        get currentUser() {
          const value = user?.['currentUser'];
          return record(value) && typeof value['handle'] === 'string' ? { handle: value['handle'] } : null;
        },
      },
      script: {
        isGenerating: () => {
          const readGenerating = script?.['isGenerating'];
          const value = typeof readGenerating === 'function' ? readGenerating() : undefined;
          if (typeof value !== 'boolean') throw Error('generation_unknown');
          return value;
        },
      },
      swipeNone: record(swipe) ? swipe['NONE'] : undefined,
      evidence: () => {
        const ctx = read(),
          id = ctx.characterId,
          characters = script?.['characters'];
        const character = Array.isArray(characters) && id != null ? characters[Number(id)] : undefined;
        // 晚挂载时用实时模块中的角色、文件和非空数组相互印证。切聊期间仍由 StHost 的加载闸门否决。
        const switching = ctx.groupId == null && documentLoadBlocked(doc);
        const loaded =
          !switching &&
          !!ctx.chatId &&
          id != null &&
          String(script?.['this_chid']) === String(id) &&
          record(character) &&
          character['chat'] === ctx.chatId &&
          Array.isArray(ctx.chat) &&
          ctx.chat.length > 0 &&
          script?.['chat'] === ctx.chat &&
          !!ctx.eventSource &&
          !!ctx.eventTypes?.['CHAT_CHANGED'] &&
          !!ctx.eventTypes['CHAT_LOADED'];
        return {
          loaded,
          switching,
          editing: !!chatRoot(doc)?.querySelector(
            '#curEditTextarea,.reasoning_edit_textarea,.edit_textarea,[contenteditable="true"]',
          ),
          otherWriter: otherWriter(),
        };
      },
      ...(typeof parserError === 'function'
        ? { isParserError: (e: unknown) => e instanceof parserError }
        : {}),
    },
    read,
  );
  return {
    ...bindings,
    ...verified,
    extensions,
    overviewRegex: () => (regexEnabled() ? regex : undefined),
    chatElement: () => script?.['chatElement'],
    processor: () => script?.['streamingProcessor'],
    ...(typeof script?.['showMoreMessages'] === 'function'
      ? {
          async more(count: number) {
            const method = script['showMoreMessages'];
            if (
              typeof method !== 'function' ||
              !uniqueChat(doc, script['chatElement']) ||
              !Number.isSafeInteger(count) ||
              count < 1 ||
              count > 1000
            )
              throw Error('unsupported');
            await method(count);
          },
        }
      : {}),
    currentCharacter: (id) => {
      const characters = script?.['characters'];
      return Array.isArray(characters) ? characters[Number(id)] : undefined;
    },
    offline: () => script?.['online_status'] === 'no_connection',
  };
}
