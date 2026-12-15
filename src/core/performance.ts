import type { ActionResult, PersistenceStatus } from '../types/contract';
import type {
  ModuleId,
  NextPreferences,
  PerfActions,
  PerfModuleState,
  PerfPorts,
  PerfState,
  Stamp,
} from '../types/perfPorts';
import type { StHost } from '../adapters/stHost';
import { accountKey } from '../adapters/stHost';
import { chatRoot, uniqueChat, uniqueElement } from '../adapters/st/roots';
import type { ScrollViewportArbiter } from '../kernel/scrollViewportArbiter';
import type { DomObserverHub } from '../kernel/domObserverHub';
import { moduleIds, reasonFor, requested, type Capabilities } from '../kernel/capabilities';
import { ModuleRegistry, type ModuleDefinition } from '../kernel/moduleRegistry';
import { feature, keep, nextDefaults, preset, theme } from '../kernel/config';
import { done, fail, attempt } from '../kernel/results';
import { enableOne, overlay, type Candidate, type Blocks } from './capabilityPolicy';

const idle: PerfModuleState = { requested: false, phase: 'off', reason: null };
const empty = {
  history: { phase: 'idle', reason: null, loaded: 0, batch: 0 },
  truncation: { phase: 'idle', reason: null, previous: null, applied: null, revision: 0 },
  stream: { active: false, reading: false, showFollow: false, leased: false, blockedWrites: 0, reason: null },
  cards: { covered: 0, suspended: 0, released: 0, waking: 0, thUnmanaged: 0, reason: null },
  effects: { folded: 0, blur: false, shadows: false, reason: null },
} as const;
type Lease = { dispose(): void | Promise<unknown> };
type Handles = {
  history: Lease & { loadMore(count: number): Promise<boolean> };
  truncation: Lease & { apply(count: number): boolean; release(): boolean };
  stream: Lease & { follow(): boolean };
  cards: Lease & { refresh(): void };
  effects: Lease & { refresh(): void };
};
type Detail = Pick<PerfState, ModuleId>;

export function performanceService(
  host: StHost,
  owner: number,
  initial: NextPreferences,
  hub: DomObserverHub,
  arbiter: ScrollViewportArbiter,
  current: () => boolean,
  publish: () => void,
  checkOwners: () => void,
) {
  const doc = host.doc;
  const account = accountKey(host.account());
  let prefs = initial,
    configRev = 0,
    requestSerial = 0,
    stopped = false;
  let manual = false,
    manage = false,
    loading = false,
    applying = false;
  let status: PersistenceStatus = 'loaded_from_host';
  let modules: PerfState['modules'] = {
    history: idle,
    truncation: idle,
    stream: idle,
    cards: idle,
    effects: idle,
  };
  let details: Detail = empty;
  let trial: { id: Candidate; same: () => boolean; saving: boolean } | null = null;
  let blocks: Blocks = {};
  let effective = prefs;
  const handles: Partial<Handles> = {};
  const stamps = new Map<ModuleId, Stamp>();
  let previousRoot: HTMLElement | null = null;
  const alive = () => !stopped && current() && !!account && account === accountKey(host.account());
  const snapshot = (): PerfState => ({ preferences: prefs, persistenceStatus: status, modules, ...details });
  function updateModule(id: ModuleId, next: PerfModuleState) {
    const prev = modules[id];
    if (prev.phase === next.phase && prev.requested === next.requested && prev.reason === next.reason) return;
    modules = { ...modules, [id]: next };
  }
  function slot<K extends ModuleId>(
    id: K,
    importer: () => Promise<(p: PerfPorts[K]) => Handles[K]>,
    port: (life: { stamp: Stamp; valid: () => boolean; emit: (s: Detail[K]) => void }) => PerfPorts[K],
  ): ModuleDefinition {
    return {
      id,
      load: async () => {
        const same = host.sessionGuard();
        const mount = await importer();
        return (scope) => {
          const { stamp } = scope;
          const valid = () =>
            !scope.signal.aborted &&
            alive() &&
            (id === 'truncation' || (host.loadEpoch === stamp.loadEpoch && same()));
          if (!valid()) throw Error('stale');
          const bound = mount(
            port({
              stamp,
              valid,
              emit: (value) => {
                if (!valid()) return;
                details = { ...details, [id]: { ...value } };
                publish();
              },
            }),
          );
          scope.defer(() => {
            if (handles[id] === bound) delete handles[id];
            return bound.dispose();
          });
          if (valid()) handles[id] = bound;
        };
      },
    };
  }
  const single = () => uniqueChat(doc, host.chatElement);
  const root = () => chatRoot(doc);
  const generating = () => host.generating();
  const registry = new ModuleRegistry(
    [
      slot(
        'history',
        async () => (await import('../adapters/st/historyBridge')).mountHistory,
        (life) => ({
          ...life,
          document: doc,
          root: single,
          canLoad: () => host.canPrepend(),
          competing: () => !!blocks.autoHistory,
          auto: effective.autoHistory,
          pageSize: () => {
            const t = host.truncation();
            return t.status === 'paginated' ? Math.min(t.count, 1000) : 30;
          },
          message: (i) => host.context().chat?.[i],
          more: host.more,
          arbiter,
        }),
      ),
      slot(
        'truncation',
        async () => (await import('../adapters/st/truncationBridge')).mountTruncation,
        (life) => ({
          ...life,
          document: doc,
          account: account ?? '',
          read: () => host.context().powerUserSettings?.chat_truncation,
          // dispose 在 Scope 先行撤权后仍可归还同账户、同实例、归属明确的写值。
          valid: () => !!account && account === accountKey(host.account()),
        }),
      ),
      slot(
        'stream',
        async () => (await import('../adapters/st/streamingBridge')).mountStream,
        (life) => ({
          ...life,
          document: doc,
          root: single,
          hub,
          arbiter,
          generating,
          enhanced: true,
          context: () => host.context(),
          loadEpoch: () => host.loadEpoch,
          processor: () => host.processor,
          chatElement: () => host.chatElement,
        }),
      ),
      slot(
        'cards',
        async () => (await import('../adapters/st/cardBridge')).mountCards,
        (life) => ({
          ...life,
          document: doc,
          root,
          hub,
          generating,
          chat: () => host.context().chat ?? [],
          keep: prefs.keep,
          cooperate: prefs.cooperate,
          releaseMedia: prefs.releaseMedia,
        }),
      ),
      slot(
        'effects',
        async () => (await import('../adapters/st/effectsBridge')).mountEffects,
        (life) => ({
          ...life,
          document: doc,
          root,
          hub,
          generating,
          foldCode: effective.foldCode,
          reduceBlur: prefs.reduceBlur,
          reduceShadows: prefs.reduceShadows,
        }),
      ),
    ],
    (id, phase, reason) => {
      if (stopped) return;
      const old = modules[id];
      updateModule(id, { ...old, phase, reason: reason ?? (phase === 'active' ? null : old.reason) });
      if (phase === 'draining' || phase === 'off' || phase === 'faulted') {
        // 保留最后一次手动补楼结果及托管释放原因，切聊显式清空历史。
        const last =
          (id === 'history' && !prefs.autoHistory && details.history.phase !== 'loading') ||
          (id === 'truncation' && details.truncation.phase === 'released');
        if (!last) details = { ...details, [id]: empty[id] };
      }
      publish();
    },
  );
  function capabilities(): Capabilities {
    const ctx = host.context(),
      active = root();
    return {
      account: !!account && account === accountKey(host.account()),
      loaded: host.loaded(),
      mounted: !!active,
      unique: !!single(),
      competing: !!active?.querySelector('.bai-bai-toolkit-long-chat-bottom-anchor'),
      history: !!host.more,
      stream:
        !!ctx.eventSource &&
        !!ctx.eventTypes?.['STREAM_TOKEN_RECEIVED'] &&
        !!ctx.eventTypes['GENERATION_STARTED'],
      controls: !!uniqueElement(doc, 'chat_truncation') && !!uniqueElement(doc, 'chat_truncation_counter'),
    };
  }
  function refresh(reset: readonly ModuleId[] = []) {
    if (stopped || !current()) return Promise.resolve();
    if (trial && !trial.same()) trial = null;
    const prior = effective;
    effective = overlay(prefs, trial?.id ?? null, blocks);
    if (prior.foldCode !== effective.foldCode) reset = [...reset, 'effects'];
    const wants = requested(effective, manual, manage);
    const enabled = moduleIds.some((id) => wants[id]);
    const facts = enabled ? capabilities() : null;
    const mounted = enabled ? root() : null;
    const replaced = mounted !== previousRoot;
    previousRoot = mounted;
    for (const id of moduleIds) {
      const failed = registry.phase(id) === 'faulted' ? modules[id].reason : null;
      const conflict = !!blocks.autoHistory && (id === 'history' || id === 'truncation');
      const reason = wants[id] && facts ? (conflict ? 'owner_conflict' : reasonFor(id, facts)) : null;
      updateModule(id, {
        requested: wants[id],
        phase: registry.phase(id),
        reason: reason ?? (wants[id] ? failed : null),
      });
      if (!wants[id] || reason) {
        stamps.delete(id);
        continue;
      }
      const epoch = id === 'truncation' ? 0 : host.loadEpoch;
      if (reset.includes(id) || stamps.get(id)?.loadEpoch !== epoch || (id !== 'truncation' && replaced)) {
        stamps.set(
          id,
          Object.freeze({
            documentEpoch: owner,
            accountEpoch: owner,
            loadEpoch: epoch,
            moduleEpoch: 0,
            configRev,
          }),
        );
      }
    }
    return registry.reconcile(stamps);
  }
  function canRequest() {
    checkOwners();
    const base = host.settings();
    return (
      alive() &&
      base.status === 'known_writable' &&
      !base.preferences.persistedSafeMode &&
      !!host.nextSettings()
    );
  }
  const stale = () => fail('runtime', 'stale_expired');
  const bad = () => fail('fluidity', 'invalid_input');
  const denied = () => fail('fluidity', 'unsupported');
  async function update(next: NextPreferences): Promise<ActionResult> {
    if (!current() || stopped) return stale();
    if (!canRequest()) return fail('config', 'access_denied');
    if (trial?.saving) return fail('fluidity', 'busy');
    if (trial && next[trial.id]) return fail('fluidity', 'busy');
    const prior = prefs;
    const resets: ModuleId[] = [];
    if (prior.autoHistory !== next.autoHistory) resets.push('history');
    if (
      prior.keep !== next.keep ||
      prior.cooperate !== next.cooperate ||
      prior.releaseMedia !== next.releaseMedia
    )
      resets.push('cards');
    if (
      prior.foldCode !== next.foldCode ||
      prior.reduceBlur !== next.reduceBlur ||
      prior.reduceShadows !== next.reduceShadows
    )
      resets.push('effects');
    if (
      Object.keys(next).every((k) => Reflect.get(prior, k) === Reflect.get(next, k)) &&
      status !== 'save_rejected_page_only'
    )
      return done;
    prefs = Object.freeze(next);
    const rev = ++configRev;
    const save = host.saveNext(next);
    status = 'save_requested_debounced';
    const work = refresh(resets);
    publish();
    const [saved] = await Promise.all([save, work]);
    if (!alive() || rev !== configRev) return stale();
    if (!saved) {
      status = 'save_rejected_page_only';
      publish();
      return fail('config', 'access_denied');
    }
    return done;
  }
  const actions: PerfActions = {
    async setThemeMode(mode) {
      return theme(mode) ? update({ ...prefs, themeMode: mode }) : bad();
    },
    async setPerfPreset(mode) {
      if (!preset(mode)) return bad();
      const on = mode !== 'conservative',
        strong = mode === 'aggressive';
      // 组合档不会顺手取得释放媒体、改写首屏或执行命令的许可。
      return update({
        ...nextDefaults,
        keep: prefs.keep,
        themeMode: prefs.themeMode,
        perfPreset: mode,
        streamGuard: on,
        coverCards: on,
        cooperate: strong,
        autoHistory: strong,
        foldCode: strong,
        reduceBlur: strong,
        reduceShadows: strong,
      });
    },
    async setPerfFeature(key, value) {
      if (!feature(key) || typeof value !== 'boolean') return bad();
      if (key === 'coverCards' && value && prefs.perfPreset === 'conservative') return denied();
      if (
        (key === 'cooperate' || key === 'releaseMedia') &&
        value &&
        (!prefs.coverCards || prefs.perfPreset !== 'aggressive')
      )
        return denied();
      const next = { ...prefs, [key]: value };
      return update(!next.coverCards ? { ...next, cooperate: false, releaseMedia: false } : next);
    },
    async setCardKeep(count) {
      return keep(count) ? update({ ...prefs, keep: count }) : bad();
    },
    async loadMoreHistory(count) {
      if (!alive()) return stale();
      if (!Number.isSafeInteger(count) || count < 1 || count > 1000) return bad();
      if (!canRequest()) return fail('config', 'access_denied');
      if (loading) return fail('fluidity', 'busy');
      loading = true;
      const epoch = host.loadEpoch;
      const serial = ++requestSerial;
      manual = true;
      try {
        await refresh();
        if (!alive() || serial !== requestSerial || epoch !== host.loadEpoch) return stale();
        if (!canRequest()) return stale();
        if (!handles.history) {
          const why = modules.history.reason;
          const reason =
            why === 'owner_conflict' ? 'owner_conflict' : why === 'loading_chat' ? 'stale' : 'unsupported';
          details = { ...details, history: { ...empty.history, phase: 'blocked', reason } };
          return denied();
        }
        const loaded = await handles.history.loadMore(count);
        if (!alive() || serial !== requestSerial || epoch !== host.loadEpoch) return stale();
        return loaded ? done : denied();
      } finally {
        loading = false;
        manual = false;
        if (!stopped) {
          void refresh();
          publish();
        }
      }
    },
    async applyHostTruncation(count) {
      if (!alive()) return stale();
      if (!Number.isSafeInteger(count) || count < 1 || count > 1000) return bad();
      if (!canRequest()) return fail('config', 'access_denied');
      if (applying) return fail('fluidity', 'busy');
      const rev = ++limitRev;
      applying = true;
      try {
        manage = true;
        await refresh();
        if (!alive() || rev !== limitRev) return stale();
        if (!canRequest()) {
          manage = details.truncation.phase === 'owned';
          return stale();
        }
        if (!handles.truncation) {
          manage = false;
          details = {
            ...details,
            truncation: { ...empty.truncation, phase: 'blocked', reason: 'unsupported' },
          };
          void refresh();
          publish();
          return denied();
        }
        const ok = handles.truncation.apply(count);
        if (!ok && details.truncation.phase === 'blocked') manage = false;
        if (!alive() || rev !== limitRev) return stale();
        return ok ? done : denied();
      } finally {
        applying = false;
      }
    },
    async releaseHostTruncation() {
      if (!alive()) return stale();
      if (applying) return fail('fluidity', 'busy');
      const rev = ++limitRev;
      const ok = handles.truncation?.release();
      const reason = details.truncation.reason;
      manage = false;
      await refresh();
      if (!alive() || rev !== limitRev) return stale();
      publish();
      if (ok) return done;
      if (reason === 'external' || reason === 'owner_conflict') return fail('fluidity', 'ownership_conflict');
      return reason === 'host_error' ? fail('fluidity', 'restore_failed') : denied();
    },
    followChat() {
      if (!alive() || !canRequest()) return stale();
      return attempt(() => handles.stream?.follow(), false) ? done : denied();
    },
  };
  let limitRev = 0;
  return {
    snapshot,
    actions,
    refresh,
    get trial() {
      return trial?.id ?? null;
    },
    get keeping() {
      return !!trial?.saving;
    },
    async startTrial(id: Candidate) {
      if (trial || prefs[id] || !canRequest() || !host.loaded()) return denied();
      const mine = { id, same: host.sessionGuard(), saving: false };
      trial = mine;
      await refresh();
      if (!alive() || trial !== mine || !mine.same()) {
        if (trial === mine) {
          trial = null;
          void refresh();
          publish();
        }
        return stale();
      }
      const module = id === 'foldCode' ? 'effects' : id === 'coverCards' ? 'cards' : 'stream';
      if (modules[module].phase !== 'active' || (id === 'foldCode' && blocks.foldCode)) {
        trial = null;
        void refresh();
        publish();
        return denied();
      }
      publish();
      return done;
    },
    async revertTrial(id: Candidate) {
      if (!alive() || trial?.id !== id) return stale();
      if (trial.saving) return fail('fluidity', 'busy');
      trial = null;
      await refresh();
      publish();
      return done;
    },
    async keepTrial(id: Candidate) {
      const mine = trial;
      if (!mine || mine.id !== id || !canRequest()) return stale();
      if (mine.saving) return fail('fluidity', 'busy');
      if (!mine.same()) {
        trial = null;
        void refresh();
        publish();
        return stale();
      }
      const prior = host.nextSettings();
      if (!prior || Object.keys(prefs).some((k) => Reflect.get(prior, k) !== Reflect.get(prefs, k)))
        return fail('config', 'ownership_conflict');
      const next = Object.freeze(enableOne(prefs, id));
      mine.saving = true;
      const valid = () => alive() && mine === trial && mine.same();
      const saving = host.saveNext(next, valid);
      publish();
      const saved = await saving;
      if (!valid()) {
        if (mine === trial) {
          trial = null;
          void refresh();
          publish();
        }
        return stale();
      }
      mine.saving = false;
      if (!saved) {
        publish();
        return fail('config', 'access_denied');
      }
      ++configRev;
      prefs = next;
      trial = null;
      status = 'save_requested_debounced';
      await refresh();
      publish();
      return done;
    },
    setBlocks(next: Blocks) {
      blocks = next;
      if (trial?.id === 'foldCode' && next.foldCode) trial = null;
      void refresh();
    },
    refreshRendering() {
      if (!alive()) return;
      attempt(() => handles.cards?.refresh(), undefined);
      attempt(() => handles.effects?.refresh(), undefined);
    },
    onSession() {
      trial = null;
      ++requestSerial;
      details = { ...details, history: empty.history };
      arbiter.invalidate();
      void refresh(['history', 'cards', 'effects', 'stream']);
    },
    async reset() {
      if (!alive()) return stale();
      if (applying) return fail('fluidity', 'busy');
      if (trial) {
        trial = null;
        await refresh();
      }
      const receipt = manage ? await actions.releaseHostTruncation() : done;
      if (!alive() || manage || (!receipt.ok && receipt.error.code === 'stale_expired')) return stale();
      // 两份结果分别保存在 truncation 和 persistenceStatus；优先返回不可丢失的归还失败。
      const saved = await update({ ...nextDefaults });
      return receipt.ok ? saved : receipt;
    },
    destroy() {
      trial = null;
      stopped = true;
      stamps.clear();
      void registry.destroy();
    },
  };
}
