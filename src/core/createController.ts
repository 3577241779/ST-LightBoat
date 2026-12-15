import { PromptTelemetry } from '../engines/telemetry/promptTelemetry';
import { performanceService } from './performance';
import { DomObserverHub } from '../kernel/domObserverHub';
import { ScrollViewportArbiter } from '../kernel/scrollViewportArbiter';
import type {
  LightBoatActions,
  LightBoatController,
  LightBoatStateListener,
  LightBoatState,
  LightBoatBusinessActions,
  HostPreferenceState,
  InstanceGeneration,
  StateRevision,
  LightBoatPreferences,
  RecoveryMode,
  PersistenceStatus,
  ExitRecoveryResult,
  LightBoatError,
  ActionResult,
  FontId,
} from '../types/contract';
import { LIGHTBOAT_LIMITS as L } from '../types/contract';
import { StHost, pageChannel, accountKey, defaultBindings, type HostBindings } from '../adapters/stHost';
import { chatRoot, watchRoots } from '../adapters/st/roots';
import { ChatDom } from '../adapters/chatDom';
import { HideAdvisor } from '../engines/context/hideAdvisor';
import { Navigator } from '../engines/context/chatNavigator';
import { Typography, browserDecoder, type Decode } from '../engines/typography/bodyTypography';
import { openFontDb, type OpenFonts } from '../engines/typography/fontStore';
import { StorageCleaner } from '../engines/cleaner/storageCleaner';
import { Inspector, browserStorage, type StorageAccess } from '../engines/cleaner/lsInspector';
import { forced, recovery } from '../kernel/safeMode';
import { defaults, validNumber } from '../kernel/config';
import { Scheduler, type Frame } from '../kernel/scheduler';
import { immutable, fail, done, error, disposeAll, attempt } from '../kernel/results';

export interface ControllerOptions {
  readonly search?: string;
  readonly document?: Document;
  readonly host?: HostBindings;
  readonly openFonts?: OpenFonts;
  readonly decodeFont?: Decode;
  readonly storage?: StorageAccess;
  readonly requestFrame?: Frame;
}
let serial = 0;
export function createController(options: ControllerOptions = {}): LightBoatController {
  let generation = ++serial as InstanceGeneration,
    revision = 0;
  let state: LightBoatState,
    actions: LightBoatActions = recovery;
  let dead = false,
    publishing = false,
    dirty = false;
  const listeners = new Set<LightBoatStateListener>();
  const cleanup: Array<() => void> = [];
  function emit(next: LightBoatState) {
    state = immutable(next);
    if (dead) return;
    if (publishing) {
      dirty = true;
      return;
    }
    publishing = true;
    try {
      // A reentrant update is visible immediately, but feedback cannot recurse indefinitely.
      for (let pass = 0; pass < 2; pass++) {
        dirty = false;
        for (const fn of [...listeners]) {
          if (dead) break;
          if (listeners.has(fn)) attempt(() => fn(state), undefined);
        }
        if (!dirty) break;
      }
    } finally {
      publishing = false;
    }
  }
  const meta = () => ({ revision: ++revision as StateRevision, instanceGeneration: generation });
  function enter(
    mode: RecoveryMode,
    issue: LightBoatError | null = null,
    next: LightBoatActions = recovery,
    persistenceStatus: PersistenceStatus = 'loaded_from_host',
  ) {
    generation = ++serial as InstanceGeneration;
    actions = next;
    disposeAll(cleanup);
    emit(
      mode === 'url_forced_safe'
        ? { ...meta(), mode, urlForcedSafe: true, error: issue }
        : mode === 'persisted_safe'
          ? { ...meta(), mode, urlForcedSafe: false, error: issue, persistenceStatus }
          : { ...meta(), mode, urlForcedSafe: false, error: issue },
    );
  }
  function destroy() {
    if (dead) return;
    dead = true;
    listeners.clear();
    enter('destroyed');
  }
  // Both accessors read the same current capability branch. No captured action trusts this narrowing.
  const controller = {
    get mode() {
      return state.mode;
    },
    get actions() {
      return actions;
    },
    getState: () => state,
    subscribe(fn: LightBoatStateListener) {
      if (!dead) {
        if (actions.kind === 'business' && !publishing) actions.refreshContextSnapshot();
        if (dead) return () => listeners.delete(fn);
        listeners.add(fn);
        attempt(() => fn(state), undefined);
      }
      return () => {
        listeners.delete(fn);
      };
    },
    destroy,
  } as LightBoatController;
  if (forced(options.search ?? '') || forced(globalThis.location?.search ?? '')) {
    enter('url_forced_safe');
    return controller;
  }
  const host = new StHost(options.host ?? defaultBindings(), options.document ?? document);
  const settings = host.settings();
  if (settings.status !== 'known_writable') {
    enter(
      'config_safe',
      settings.status === 'unreadable_readonly' ? settings.error : error('config', 'config_unknown_version'),
    );
    return controller;
  }
  if (settings.preferences.persistedSafeMode) {
    persisted();
    return controller;
  }
  function persisted(
    issue: LightBoatError | null = null,
    persistenceStatus: PersistenceStatus = 'loaded_from_host',
  ) {
    if (dead) return;
    const exit: LightBoatActions = Object.freeze({
      kind: 'persisted_recovery' as const,
      getRecoveryInstructions: () => '仅可退出持久直通，退出后请重载页面。',
      async exitAndReloadRequired(): Promise<ExitRecoveryResult> {
        const rejected = (expired = false): ExitRecoveryResult => ({
          ...(expired ? fail('runtime', 'stale_expired') : fail('config', 'access_denied')),
          persistenceStatus: 'save_rejected_page_only',
        });
        if (dead || exit !== actions) return rejected(true);
        const s = host.settings();
        if (s.status !== 'known_writable') return rejected();
        const accepted = await host.save({ ...s.preferences, persistedSafeMode: false });
        if (dead || exit !== actions) return rejected(true);
        return accepted
          ? { ok: true, data: undefined, persistenceStatus: 'save_requested_debounced' }
          : rejected();
      },
    });
    enter('persisted_safe', issue, exit, persistenceStatus);
  }
  const nextPreferences = host.nextSettings();
  if (!nextPreferences) {
    enter('config_safe', error('config', 'config_unknown_version'));
    return controller;
  }
  const owner = generation;
  let preferences: HostPreferenceState = settings;
  const prefs = () => preferences.preferences;
  const scheduler = new Scheduler(options.requestFrame);
  const channel = pageChannel(host.doc);
  const live = () => !dead && generation === owner;
  const account = host.account();
  function check() {
    if (!live()) return false;
    if (accountKey(host.account()) !== accountKey(account)) {
      enter('config_safe', error('account', 'stale_expired'));
      return false;
    }
    return true;
  }
  host.start();
  const arbiter = new ScrollViewportArbiter(options.requestFrame);
  const hub = new DomObserverHub();
  const performance = performanceService(host, owner, nextPreferences, hub, arbiter, check, publish);
  let ready = false,
    styleVersion = 0;
  const access = options.storage ?? browserStorage();
  const inspector = new Inspector(access, publish);
  const cleaner = new StorageCleaner(
    host.doc,
    access,
    inspector,
    () => (check() ? accountKey(account) : null),
    publish,
  );
  const telemetry = new PromptTelemetry(host, publish, check);
  const typography = new Typography(
    () => host.account(),
    options.decodeFont ?? browserDecoder(host.doc),
    options.openFonts ?? openFontDb,
    prefs(),
    (layout) => {
      if (!live()) return;
      if (layout) dom.typographyChanged();
      publish();
    },
    host.doc,
  );
  const dom = new ChatDom(
    host,
    scheduler,
    () => ({ prefs: prefs(), typography: typography.state }),
    (s) => {
      if (!live()) return;
      fluid = s.fluid;
      applied = s.paragraphs;
      skipped = s.skipped;
      publish();
    },
    (flagChanged) => refreshSnapshot(false, undefined, flagChanged),
    arbiter,
    hub,
  );
  let fluid = dom.initial(),
    applied = 0,
    skipped = 0;
  const advisor = new HideAdvisor(host, channel, owner, () => {
    if (live()) {
      if (!nav.state.busy) nav.page(nav.state.page);
      else publish();
    }
  });
  const nav = new Navigator(
    () => host.view(),
    (id, v) => advisor.blocked(id, v),
    publish,
    (id) => !!dom.node(id),
    () => advisor.archive.writable,
  );
  function refreshSnapshot(reconcile = true, requestedPage?: number, flagChanged = false) {
    if (!ready || !check()) return;
    const resumed = reconcile && host.reconcileGeneration();
    if (resumed) performance.refreshRendering();
    const v = host.view();
    if (
      flagChanged ||
      resumed ||
      (!v.streaming && advisor.awaitingResume) ||
      !advisor.fresh(v) ||
      !nav.fresh(v)
    ) {
      // 原生命令的 DOM 标记可先于执行器回执到达。仅废掉旧数据，保留同会话在途账本。
      const page = requestedPage ?? nav.state.page;
      advisor.invalidate(channel.state.status === 'in_flight');
      nav.clear();
      dom.changed();
      if (!v.streaming) void nav.search(nav.state.query, nav.state.filter, page);
      else publish();
      return;
    }
    if (
      advisor.downgrade(v) ||
      (state.mode === 'normal' &&
        (state.context.commandStatus.status !== v.command.status ||
          state.context.unhideCommandStatus.status !== v.unhide.status))
    ) {
      if (!nav.state.busy) nav.refreshPermissions(v);
      else publish();
    } else nav.refreshMounted();
  }
  function publish() {
    if (!ready || !check()) return;
    const view = host.view();
    advisor.downgrade(view);
    emit({
      ...meta(),
      mode: 'normal',
      urlForcedSafe: false,
      preferences,
      account,
      fluidity: { ...fluid, hostTruncation: host.truncation(), perf: performance.snapshot() },
      context: {
        session: view.session,
        archive: advisor.archive.state(view),
        unhideCommandStatus: view.unhide,
        unhidePreview: advisor.restore,
        keepRecentInput: advisor.raw,
        validKeepRecentN: advisor.n,
        commandStatus: view.command,
        eligibilityStats: advisor.stats,
        preview: advisor.preview,
        submission: advisor.submission,
        navigator: nav.state,
      },
      telemetry: telemetry.state,
      typography: { ...typography.state, appliedParagraphCount: applied, skippedMessageCount: skipped },
      cleaner: { ...inspector.state, ...cleaner.state },
    });
  }
  const stale = () => fail('runtime', 'stale_expired');
  let saveSerial = 0;
  async function change(patch: Partial<LightBoatPreferences>): Promise<ActionResult> {
    if (!check()) return stale();
    const next = { ...prefs(), ...patch };
    const old = prefs();
    if (
      !(preferences.status === 'known_writable' && preferences.pageOnlyFallback) &&
      (Object.keys(patch) as (keyof LightBoatPreferences)[]).every((k) => old[k] === next[k])
    )
      return done;
    const s = ++saveSerial;
    preferences = {
      status: 'known_writable',
      preferences: next,
      pageOnlyFallback: false,
      lastSaveError: null,
    };
    if (next.fluidityEnabled !== fluid.userEnabled) {
      fluid = { ...fluid, userEnabled: next.fluidityEnabled };
      dom.fluidityChanged();
    }
    const save = host.save(next);
    if (
      next.typographyEnabled !== typography.state.userEnabled ||
      next.lineHeight !== typography.state.lineHeight ||
      next.fontSizePx !== typography.state.fontSizePx
    ) {
      typography.apply(next);
    }
    publish();
    const ok = await save;
    if (!check() || s !== saveSerial) return stale();
    if (!ok) {
      preferences = {
        status: 'known_writable',
        preferences: next,
        pageOnlyFallback: true,
        lastSaveError: error('config', 'access_denied'),
      };
      publish();
      return fail('config', 'access_denied');
    }
    return done;
  }
  async function select(id: FontId | null) {
    if (!check()) return stale();
    const version = ++styleVersion;
    const result = await typography.select(id);
    if (!check() || version !== styleVersion) return stale();
    return result.ok ? change({ selectedFontId: id }) : result;
  }
  const business: LightBoatBusinessActions = {
    kind: 'business',
    ...performance.actions,
    setTelemetryEnabled(enabled) {
      return check() ? telemetry.enable(enabled) : stale();
    },
    setTrafficEnabled(enabled) {
      return check() ? telemetry.traffic(enabled) : stale();
    },
    clearTelemetry() {
      if (check()) telemetry.clear();
    },
    async setPersistedSafeMode(enabled) {
      if (!check()) return stale();
      if (enabled !== true) return fail('config', 'invalid_input');
      const save = host.save({ ...prefs(), persistedSafeMode: true });
      if (save === false) {
        persisted(error('config', 'access_denied'), 'save_rejected_page_only');
        return fail('config', 'access_denied');
      }
      persisted(null, 'save_requested_debounced');
      const request = generation;
      const accepted = await save;
      if (dead || generation !== request) return stale();
      if (accepted) return done;
      persisted(error('config', 'access_denied'), 'save_rejected_page_only');
      return fail('config', 'access_denied');
    },
    async resetOwnPreferences() {
      if (!check()) return stale();
      styleVersion++;
      const base = await change(defaults);
      if (!check()) return stale();
      if (!base.ok && base.error.code !== 'access_denied') return base;
      const next = await performance.reset();
      return next.ok ? base : next;
    },
    setFluidityEnabled(value) {
      return typeof value === 'boolean'
        ? change({ fluidityEnabled: value })
        : Promise.resolve(fail('fluidity', 'invalid_input'));
    },
    refreshContextSnapshot() {
      refreshSnapshot();
    },
    refreshHostTruncation() {
      refreshSnapshot();
      if (!check()) return;
      fluid = { ...fluid, hostTruncation: host.truncation() };
      publish();
    },
    setKeepRecentInput(input) {
      if (check() && typeof input === 'string') advisor.input(input);
    },
    openBatchHidePreview() {
      refreshSnapshot(false);
      return check() ? advisor.open() : stale();
    },
    requestSingleHidePreview(input) {
      refreshSnapshot(false);
      if (!check()) return stale();
      const v = host.view();
      if (
        !input ||
        v.session.kind !== 'single' ||
        v.session.loadEpoch !== input.chatLoadEpoch ||
        !nav.resolve(input.rowToken, input.originalIndex, v)
      )
        return fail('context', 'stale_expired');
      return advisor.open(input.originalIndex);
    },
    async togglePinMessage(input) {
      refreshSnapshot(false);
      if (!check()) return stale();
      const v = host.view();
      if (
        !input ||
        v.session.kind !== 'single' ||
        v.session.loadEpoch !== input.chatLoadEpoch ||
        !nav.resolve(input.rowToken, input.originalIndex, v)
      )
        return stale();
      return advisor.archive.pin(input.originalIndex, v);
    },
    async clearChatPins(scope) {
      return check() ? advisor.archive.clear(scope) : stale();
    },
    async setArchiveDefaults(input) {
      return check() ? advisor.archive.defaults(input) : stale();
    },
    async setChatArchive(input) {
      return check() ? advisor.archive.configure(input) : stale();
    },
    openBatchUnhidePreview(scope) {
      refreshSnapshot(false);
      if (!check() || !scope || advisor.archive.state(host.view()).scope !== scope) return stale();
      return advisor.openRestore();
    },
    requestSingleUnhidePreview(input) {
      refreshSnapshot(false);
      if (!check()) return stale();
      const v = host.view();
      if (
        !input ||
        v.session.kind !== 'single' ||
        v.session.loadEpoch !== input.chatLoadEpoch ||
        !nav.resolve(input.rowToken, input.originalIndex, v)
      )
        return stale();
      return advisor.openRestore(input.originalIndex);
    },
    cancelUnhidePreview(rev) {
      if (check() && advisor.restore.status !== 'idle' && advisor.restore.previewRevision === rev) {
        advisor.invalidate();
        publish();
      }
    },
    async confirmUnhide(input) {
      refreshSnapshot(false);
      if (!check()) return stale();
      const result = await advisor.submit(input, 'unhide');
      return check() ? result : stale();
    },
    toggleBatchExcludeIndex(input) {
      refreshSnapshot(false);
      return check() ? advisor.exclude(input.previewRevision, input.originalIndex) : stale();
    },
    cancelHidePreview(rev) {
      if (check()) advisor.cancel(rev);
    },
    async confirmHide(input) {
      refreshSnapshot(false);
      if (!check()) return stale();
      const result = await advisor.submit(input);
      if (!check()) return stale();
      return result;
    },
    setNavigatorQuery(q) {
      if (check() && typeof q === 'string' && q !== nav.state.query) void nav.search(q);
    },
    setNavigatorFilter(f) {
      if (check() && (f === 'all' || f === 'hidden_or_system') && f !== nav.state.filter)
        void nav.search(nav.state.query, f);
    },
    setNavigatorPage(p) {
      if (!check() || !Number.isSafeInteger(p) || p < 1) return;
      refreshSnapshot(false, p);
      if (check() && !nav.state.busy && p !== nav.state.page) nav.page(p);
    },
    async locateMountedMessage(input) {
      if (
        !check() ||
        input.queryGeneration !== nav.state.queryGeneration ||
        !nav.state.items.some((i) => i.originalIndex === input.originalIndex)
      )
        return { ok: true, data: { located: false, reason: 'stale' } };
      return dom.locate(
        input,
        () =>
          live() &&
          input.queryGeneration === nav.state.queryGeneration &&
          nav.state.items.some((item) => item.originalIndex === input.originalIndex),
      );
    },
    setTypographyLayers: (layers) => (check() ? typography.configure(layers) : Promise.resolve(stale())),
    setReadingPreset: (preset) => (check() ? typography.preset(preset) : stale()),
    setReadingOptions: (patch) => (check() ? typography.tune(patch) : stale()),
    async setTypographyEnabled(enabled) {
      if (!check()) return stale();
      if (typeof enabled !== 'boolean') return fail('typography', 'invalid_input');
      const version = ++styleVersion;
      const result = await change({ typographyEnabled: enabled });
      if (check() && version === styleVersion && enabled && prefs().selectedFontId)
        await typography.select(prefs().selectedFontId);
      return result;
    },
    selectBodyFont: select,
    setFontSizePx(value) {
      return value === null || validNumber(value, L.fontSizeMinPx, L.fontSizeMaxPx)
        ? change({ fontSizePx: value })
        : Promise.resolve(fail('typography', 'invalid_input'));
    },
    setLineHeight(value) {
      return value === null || validNumber(value, L.lineHeightMin, L.lineHeightMax)
        ? change({ lineHeight: value })
        : Promise.resolve(fail('typography', 'invalid_input'));
    },
    resetTypographyStyle: () => change({ fontSizePx: null, lineHeight: null }),
    async uploadLocalFont(file) {
      return check() ? typography.upload(file) : stale();
    },
    async deleteLocalFont(id) {
      if (!check()) return stale();
      const result = await typography.remove(id);
      if (result.ok && check() && prefs().selectedFontId === id) return change({ selectedFontId: null });
      return result;
    },
    async inspectDomain(domain) {
      return check() ? cleaner.inspectDomain(domain) : stale();
    },
    async measureBucket(name) {
      return check() ? cleaner.measureBucket(name) : stale();
    },
    async previewCleanup(input) {
      return check() ? cleaner.previewCleanup(input) : stale();
    },
    async confirmCleanup(token, conflict) {
      return check() ? cleaner.confirmCleanup(token, conflict) : stale();
    },
    cancelCleanup(token) {
      if (check()) cleaner.cancelCleanup(token);
    },
    async rescanStorageCheckup() {
      return check() ? inspector.scan() : stale();
    },
    setStorageSearchQuery(q) {
      if (check() && q !== inspector.state.searchQuery) inspector.search(q);
    },
  };
  actions = Object.freeze(business);
  cleanup.push(
    () => telemetry.destroy(),
    () => scheduler.destroy(),
    () => hub.destroy(),
    () => arbiter.destroy(),
    () => advisor.destroy(),
    () => nav.destroy(),
    () => cleaner.destroy(),
    () => inspector.destroy(),
    () => typography.destroy(),
    () => dom.destroy(),
    () => performance.destroy(),
    channel.listen(() => {
      if (!live()) return;
      if (channel.state.status !== 'idle') advisor.invalidate();
      nav.clear();
      dom.changed();
      if (!host.view().streaming) void nav.search();
      publish();
    }),
  );
  ready = true;
  publish();
  cleanup.push(
    host.observe((event, key, args) => {
      if (!check()) return;
      if (event === 'session' || event === 'account') telemetry.session();
      advisor.archive.event(event, key, args);
      if (event === 'session' || event === 'loaded' || event === 'account') performance.onSession();
      else if (event !== 'layout') performance.refreshRendering();
      if (event === 'layout') {
        if (key === 'CHARACTER_MESSAGE_RENDERED' || channel.autoFuse) publish();
        nav.refreshMounted();
        dom.schedule();
        return;
      }
      scheduler.invalidate('chat');
      advisor.invalidate();
      nav.clear();
      dom.changed();
      if (!host.view().streaming) void nav.search(event === 'session' ? '' : nav.state.query);
      publish();
    }),
  );
  dom.start();
  // 分类撤权是常驻通道。即使所有减负能力关闭，换根后仍需接收原生 is_system 更新。
  let lastRoot = chatRoot(host.doc);
  function rebind() {
    if (!check()) return;
    unwatch();
    unwatch = watchRoots(host.doc, rebind);
    const next = chatRoot(host.doc);
    if (next !== lastRoot) {
      lastRoot = next;
      arbiter.invalidate();
      dom.changed();
      refreshSnapshot(false);
    }
    void performance.refresh();
    publish();
  }
  let unwatch = watchRoots(host.doc, rebind);
  cleanup.push(() => unwatch());
  void performance.refresh();
  if (!host.view().streaming) void nav.search();
  void typography.list();
  if (prefs().typographyEnabled && prefs().selectedFontId) void typography.select(prefs().selectedFontId);
  return controller;
}
