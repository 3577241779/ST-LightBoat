import { PromptTelemetry } from '../engines/telemetry/promptTelemetry';
import { performanceService } from './performance';
import { ProfileService } from './profileService';
import { AvatarTemplate } from '../adapters/st/avatarTemplate';
import { detectCoexistence, watchPeerSignals, peerClassChanged } from '../adapters/st/coexistence';
import { candidate, countsFor, effectiveLayout, trialState } from './capabilityPolicy';
import { Overview } from '../engines/diagnostics/overview';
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
  ReadingOptions,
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
import { localLayers, readingPatch, readingPreset } from '../engines/typography/safeLayers';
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
  const performance = performanceService(
    host,
    owner,
    nextPreferences,
    hub,
    arbiter,
    check,
    publish,
    reviewPeers,
  );
  let ready = false,
    styleVersion = 0;
  let trafficMarker = false;
  const detect = () => detectCoexistence(host.doc, host.context(), host.extensions, trafficMarker);
  let peers = detect();
  const avatar = new AvatarTemplate(host.doc, reviewPeers);
  let avatarWaitingForLoad = false;
  const profile = new ProfileService(host, check, () => {
    if (!check()) return;
    syncAvatar();
    publish();
  });
  function syncAvatar() {
    // ST 1.19.1 does not expose an authenticated first-install proof. No inference from a missing key.
    if (avatarWaitingForLoad) return;
    avatar.refresh(profile.policy === 'on' && profile.writable, !!peers.blocked.avatar);
  }
  const access = options.storage ?? browserStorage();
  const inspector = new Inspector(access, publish);
  const overview = new Overview(
    host,
    () => inspector.state,
    () => countsFor(peers),
    publish,
    options.requestFrame,
  );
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
    () => effectiveLayout(prefs(), typography.state, peers.blocked),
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
  // Watch only class transitions on the real root and its direct rows while both owners are possible.
  let peerRoot: HTMLElement | null = null,
    dropPeerRoot: (() => void) | undefined;
  function observePeerRoot() {
    const status = peers.peers.baibai.status;
    const root =
      prefs().fluidityEnabled && (status === 'enabled' || status === 'active') ? chatRoot(host.doc) : null;
    if (root === peerRoot) return;
    dropPeerRoot?.();
    peerRoot = root;
    dropPeerRoot = root
      ? hub.watch(root, 'peerClass', (records) => {
          if (root === peerRoot && peerClassChanged(root, records)) reviewPeers();
        })
      : undefined;
  }
  function reviewPeers() {
    if (!ready || !check()) return;
    const prior = peers,
      prevAvatar = avatar.state;
    const before = peers.blocked;
    peers = detect();
    observePeerRoot();
    syncAvatar();
    if (
      JSON.stringify(prior) === JSON.stringify(peers) &&
      JSON.stringify(prevAvatar) === JSON.stringify(avatar.state)
    )
      return;
    const after = peers.blocked;
    if (before.fluidity !== after.fluidity) dom.fluidityChanged();
    if (
      before.typography !== after.typography ||
      before.reading !== after.reading ||
      before.dialogue !== after.dialogue
    )
      dom.typographyChanged();
    if (after.traffic && telemetry.state.trafficEnabled) telemetry.traffic(false);
    if (before.foldCode !== after.foldCode || before.autoHistory !== after.autoHistory)
      performance.setBlocks(after);
    publish();
  }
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
      profileStatus: {
        ...profile.snapshot(typography.state.fonts.length),
        avatar:
          avatarWaitingForLoad && profile.policy === 'on'
            ? { requested: true, effective: false, processedCount: 0, reason: 'waiting' }
            : avatar.state,
      },
      overview: overview.state,
      coexistence: peers,
      trials: trialState(
        performance.snapshot(),
        performance.trial,
        performance.keeping,
        peers.blocked,
        profile.writable ? overview.state.recommendations : [],
        prefs().fluidityEnabled,
        fluid.activelyManagedCount,
      ),
      account,
      fluidity: {
        ...fluid,
        userEnabled: prefs().fluidityEnabled,
        hostTruncation: host.truncation(),
        perf: performance.snapshot(),
      },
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
  let listing: Promise<void> = Promise.resolve();
  function restoreReading() {
    if (profile.hasReading && typography.state.userEnabled)
      void typography.restore(profile.reading, listing, check, (missing) => profile.markMissing(missing));
  }
  function editOptions(edit: (base: ReadingOptions) => ReadingOptions | null): ActionResult {
    if (!check()) return stale();
    if (!typography.state.userEnabled) return fail('typography', 'access_denied');
    const guard = profile.guardReading();
    if (!guard.ok) return guard;
    const base = profile.reading.options;
    const options = attempt(() => edit(base), null);
    if (!options) return fail('typography', 'invalid_input');
    if (!check() || !typography.state.userEnabled || profile.reading.options !== base) return stale();
    const accepted = profile.commitReading({ options });
    if (accepted.ok) typography.applyReading(options);
    return accepted;
  }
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
    if (next.fluidityEnabled !== old.fluidityEnabled) {
      observePeerRoot();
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
      if (!old.typographyEnabled && next.typographyEnabled) restoreReading();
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
    retryProfileSave: () => (check() ? profile.retry() : Promise.resolve(stale())),
    setAvatarPolicy: (value) => {
      if (!check()) return Promise.resolve(stale());
      reviewPeers();
      return profile.setAvatar(value);
    },
    disableFirstRunDefaults: () => (check() ? profile.disableDefaults() : Promise.resolve(stale())),
    async refreshOverview() {
      if (!check()) return stale();
      reviewPeers();
      return check() ? overview.refresh() : stale();
    },
    cancelOverview() {
      if (check()) overview.cancel();
    },
    async startTrial(key) {
      if (!check()) return stale();
      if (!candidate(key)) return fail('fluidity', key === 'fluidity' ? 'unsupported' : 'invalid_input');
      if (!profile.writable) return fail('config', 'access_denied');
      reviewPeers();
      if (!check() || !overview.eligible(key)) return stale();
      return performance.startTrial(key);
    },
    async revertTrial(key) {
      return check() && candidate(key) ? performance.revertTrial(key) : stale();
    },
    async keepTrial(key) {
      if (!check() || !candidate(key)) return stale();
      if (!profile.writable) return fail('config', 'access_denied');
      reviewPeers();
      return performance.keepTrial(key);
    },
    setTelemetryEnabled(enabled) {
      return check() ? telemetry.enable(enabled) : stale();
    },
    setTrafficEnabled(enabled) {
      if (!check()) return stale();
      if (enabled === false) {
        trafficMarker = false;
        const result = telemetry.traffic(false);
        reviewPeers();
        return result;
      }
      return telemetry.traffic(enabled, (marked) => {
        trafficMarker = marked;
        reviewPeers();
        return !!peers.blocked.traffic;
      });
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
      if (!check()) return stale();
      const reset = await profile.reset();
      return !next.ok ? next : !reset.ok ? reset : base;
    },
    setFluidityEnabled(value) {
      reviewPeers();
      return typeof value === 'boolean'
        ? change({ fluidityEnabled: value })
        : Promise.resolve(fail('fluidity', 'invalid_input'));
    },
    refreshContextSnapshot() {
      reviewPeers();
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
    async setTypographyLayers(layers) {
      reviewPeers();
      if (!check()) return stale();
      const guard = profile.guardReading();
      if (!guard.ok) return guard;
      const previous = profile.reading.layers;
      const result = await typography.configure(layers, {
        previous,
        commit: (target, missing) =>
          check() && profile.reading.layers === previous
            ? profile.commitReading({ layers: target }, missing)
            : stale(),
      });
      return check() ? result : stale();
    },
    setReadingPreset: (preset) => editOptions(() => readingPreset(preset)),
    setReadingOptions: (patch) => editOptions((base) => readingPatch(base, patch)),
    async setTypographyEnabled(enabled) {
      reviewPeers();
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
      if (result.ok && check() && localLayers(profile.reading.layers, true).some((item) => item.id === id))
        profile.markMissing(true);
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
    () => overview.destroy(),
    () => avatar.destroy(),
    () => profile.destroy(),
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
  observePeerRoot();
  syncAvatar();
  performance.setBlocks(peers.blocked);
  publish();
  cleanup.push(
    watchPeerSignals(host.doc, reviewPeers),
    () => dropPeerRoot?.(),
    host.observePeers(reviewPeers) ?? (() => {}),
    host.observe((event, key, args) => {
      if (!check()) return;
      if (event === 'session' || event === 'account') {
        avatarWaitingForLoad = true;
        avatar.release();
        overview.session();
      }
      if (event === 'loaded') avatarWaitingForLoad = false;
      if (event === 'loaded' || event === 'account') reviewPeers();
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
    reviewPeers();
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
  listing = typography.list();
  restoreReading();
  if (prefs().typographyEnabled && prefs().selectedFontId) {
    const version = styleVersion,
      id = prefs().selectedFontId;
    if (!profile.hasReading) void typography.select(id);
    else
      void listing.then(() => {
        if (check() && version === styleVersion && prefs().selectedFontId === id) void typography.select(id);
      });
  }
  return controller;
}
