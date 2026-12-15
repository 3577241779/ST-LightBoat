import type { HostContext } from '../stHost';
import type { ExitRecoveryResult, PersistedRecoveryActions } from '../../types/contract';
import { nextKey, parseNext } from '../../kernel/nextPreferences';

type Gate =
  | { kind: 'normal'; current(): boolean }
  | { kind: 'config_safe'; getRecoveryInstructions(): string }
  | (Omit<PersistedRecoveryActions, 'kind'> & { kind: 'persisted_safe' });
interface Probe {
  read(): HostContext;
  users(): Promise<unknown>;
}
const blocked = {
  kind: 'config_safe',
  getRecoveryInstructions: () => '账户或配置尚未核实，已停用业务。请检查宿主配置后重载，原值不会被覆盖。',
} as const;
const liveProbe: Probe = {
  read: () =>
    (
      globalThis as typeof globalThis & { SillyTavern: { getContext(): HostContext } }
    ).SillyTavern.getContext(),
  async users() {
    const base = new URL(import.meta.url);
    const index = base.pathname.indexOf('/scripts/extensions/');
    if (index < 0) return null;
    const url = new URL(base.pathname.slice(0, index + 1) + 'scripts/user.js', base);
    return import(/* @vite-ignore */ url.href);
  },
};
function identity(users: unknown) {
  if (!users || typeof users !== 'object') return null;
  const enabled = Reflect.get(users, 'accountsEnabled');
  if (enabled === false) return 'single';
  const user = Reflect.get(users, 'currentUser');
  const handle = user && typeof user === 'object' ? Reflect.get(user, 'handle') : null;
  return enabled === true && typeof handle === 'string' && handle.trim() && handle.trim() !== 'default-user'
    ? 'multi:' + handle
    : null;
}
function baseValid(v: unknown) {
  if (v === undefined) return true;
  if (!v || typeof v !== 'object' || Array.isArray(v) || Reflect.get(v, 'schemaVersion') !== 1) return false;
  const id = Reflect.get(v, 'selectedFontId');
  if (id != null && (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,96}$/.test(id))) return false;
  const range = (n: unknown, lo: number, hi: number) =>
    n == null || (typeof n === 'number' && n >= lo && n <= hi);
  return (
    range(Reflect.get(v, 'fontSizePx'), 10, 36) &&
    range(Reflect.get(v, 'lineHeight'), 1, 3) &&
    ['persistedSafeMode', 'fluidityEnabled', 'typographyEnabled'].every(
      (k) => !(k in v) || typeof Reflect.get(v, k) === 'boolean',
    )
  );
}
/** ST 已在激活扩展之前合并 extension_settings。缺少 bag、账号或合法版本时不得回退写默认值。 */
export async function preflight(valid: () => boolean, source: Probe = liveProbe): Promise<Gate> {
  try {
    if (!valid()) return blocked;
    const users = await source.users();
    if (!valid()) return blocked;
    const account = identity(users);
    const bag = source.read().extensionSettings;
    if (!account || !bag || typeof bag !== 'object' || Array.isArray(bag)) return blocked;
    const current = () => {
      try {
        return valid() && identity(users) === account && source.read().extensionSettings === bag;
      } catch {
        return false;
      }
    };
    const base = bag['st_lightboat'];
    if (!baseValid(base)) return blocked;
    if (base && typeof base === 'object' && Reflect.get(base, 'persistedSafeMode') === true) {
      let pending = false;
      return {
        kind: 'persisted_safe',
        getRecoveryInstructions: () => '持久安全直通已启用。退出后请重载并核对宿主保存结果。',
        async exitAndReloadRequired(): Promise<ExitRecoveryResult> {
          const reject: ExitRecoveryResult = {
            ok: false,
            persistenceStatus: 'save_rejected_page_only',
            error: {
              scope: 'config',
              code: 'access_denied',
              message: 'access_denied',
              retryable: false,
              readonlyFallback: true,
            },
          };
          if (pending || !current() || bag['st_lightboat'] !== base || !baseValid(base)) return reject;
          pending = true;
          const next = { ...base, persistedSafeMode: false };
          try {
            const ctx = source.read();
            if (!ctx.saveSettingsDebounced || !current()) return reject;
            bag['st_lightboat'] = next;
            if ((await ctx.saveSettingsDebounced()) === false) throw Error();
            if (!current() || bag['st_lightboat'] !== next) return reject;
            return { ok: true, data: undefined, persistenceStatus: 'save_requested_debounced' };
          } catch {
            if (bag['st_lightboat'] === next) bag['st_lightboat'] = base;
            return reject;
          } finally {
            pending = false;
          }
        },
      };
    }
    if (!parseNext(bag[nextKey])) return blocked;
    const normal = () => {
      if (!current()) return false;
      try {
        const v = bag['st_lightboat'];
        return (
          baseValid(v) &&
          !(v && typeof v === 'object' && Reflect.get(v, 'persistedSafeMode')) &&
          !!parseNext(bag[nextKey])
        );
      } catch {
        return false;
      }
    };
    return normal() ? { kind: 'normal', current: normal } : blocked;
  } catch {
    return blocked;
  }
}
