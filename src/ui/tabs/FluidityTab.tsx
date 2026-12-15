import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  CoexistenceState,
  FluidityState,
  InstanceGeneration,
  LightBoatBusinessActions,
  TrialCapability,
  TrialState,
} from '../../types/contract';
import type { ModuleId, PerfFeature, PerfPreset, ThemeMode } from '../../types/perfPorts';
import {
  formatError,
  formatHistoryReason,
  formatModuleLabel,
  formatModulePhase,
  formatModuleReason,
  formatMotionReason,
  formatPeerCapability,
  formatPeerName,
  formatPerfPreset,
  formatThemeMode,
  formatTrialCapability,
  formatTruncation,
  formatTruncationReason,
} from '../copy';

export interface FluidityTabProps {
  readonly state: FluidityState;
  readonly coexistence: CoexistenceState;
  readonly trials: Readonly<Record<TrialCapability, TrialState>>;
  readonly instanceGeneration: InstanceGeneration;
  readonly onNavigateOverview?: () => void;
  readonly getActions: () => LightBoatBusinessActions | null;
}

const PRESETS: readonly { readonly id: PerfPreset; readonly title: string; readonly desc: string }[] = [
  { id: 'conservative', title: '保守', desc: '其余增强全关，手动按需开启' },
  { id: 'balanced', title: '均衡', desc: '生成不抢滚动 + 旧卡片折叠' },
  { id: 'aggressive', title: '极速', desc: '自动加载 + 协作暂停 + 折叠长代码/减特效' },
];

const THEMES: readonly ThemeMode[] = ['auto', 'dark', 'warm', 'high-contrast'];
const MODULE_IDS: readonly ModuleId[] = ['history', 'truncation', 'stream', 'cards', 'effects'];
const KEEP_OPTIONS = [1, 2, 3, 4, 5] as const;

export function FluidityTab(props: FluidityTabProps) {
  const { state, coexistence, trials, instanceGeneration, onNavigateOverview, getActions } = props;
  const p = state.perf;
  const prefs = p.preferences;
  const activeTrialCaps = (['coverCards', 'streamGuard', 'foldCode'] as const).filter(
    (cap) => trials[cap].phase !== 'idle',
  );
  const fluidBlocked = (['fluidity', 'autoHistory', 'foldCode', 'avatar'] as const)
    .map((cap) => (coexistence.blocked[cap] ? ([cap, coexistence.blocked[cap]!] as const) : null))
    .filter((x): x is readonly ['fluidity' | 'autoHistory' | 'foldCode' | 'avatar', NonNullable<CoexistenceState['blocked']['fluidity']>] => x !== null);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionAlert, setActionAlert] = useState<string | null>(null);
  const [truncInput, setTruncInput] = useState<string>(() =>
    p.truncation.applied !== null
      ? String(p.truncation.applied)
      : state.hostTruncation.status === 'paginated'
        ? String(Math.min(1000, Math.max(5, Math.round(state.hostTruncation.count / 5) * 5)))
        : '40',
  );

  const mountedRef = useRef(true);
  const genRef = useRef(instanceGeneration);
  const getActionsRef = useRef(getActions);
  const inFlightRef = useRef(false);
  genRef.current = instanceGeneration;
  getActionsRef.current = getActions;

  useEffect(() => {
    mountedRef.current = true;
    getActionsRef.current()?.refreshHostTruncation();
    return () => {
      mountedRef.current = false;
    };
  }, [instanceGeneration]);

  const runAsync = async (
    key: string,
    fn: (acts: LightBoatBusinessActions) => Promise<{ readonly ok: boolean; readonly error?: Parameters<typeof formatError>[0] }>,
  ) => {
    if (inFlightRef.current) return;
    const acts = getActionsRef.current();
    if (!acts) return;
    const callGen = genRef.current;
    inFlightRef.current = true;
    setBusyKey(key);
    setActionAlert(null);
    try {
      const res = await fn(acts);
      if (!mountedRef.current || genRef.current !== callGen) return;
      if (!res.ok) {
        if (res.error?.code === 'busy' && activeTrialCaps.length > 0) {
          setActionAlert('当前有总览试用生效中，暂不能直接切换长期档位；请先回「总览」撤销或保留试用。');
        } else {
          setActionAlert(formatError(res.error));
        }
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current && genRef.current === callGen) {
        setBusyKey(null);
      }
    }
  };

  const totalSkipped =
    state.skipped.interactiveOrMedia +
    state.skipped.tailProtected +
    state.skipped.editingOrFocusedOrSelected +
    state.skipped.foreignContainment +
    state.skipped.unsupportedOrUnknown;

  const canToggleCover = prefs.perfPreset !== 'conservative';
  const canToggleAggressiveCards = prefs.perfPreset === 'aggressive' && prefs.coverCards;

  const toggleFeature = (feature: PerfFeature, next: boolean) => {
    void runAsync(`feat:${feature}`, (acts) => acts.setPerfFeature(feature, next));
  };

  const parsedTrunc = Number(truncInput);
  const truncValid =
    Number.isInteger(parsedTrunc) && parsedTrunc >= 5 && parsedTrunc <= 1000 && parsedTrunc % 5 === 0;

  return (
    <>
      {/* 1. 流畅档位与模块状态 */}
      <section class="lb-card" aria-label="流畅档位与模块状态">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">流畅档位</h2>
            <p class="lb-card-desc">
              切换档位只调整下面的增强开关，不会隐藏消息、不会删除图片，也不会自动开启屏幕外大图卸载。
            </p>
          </div>
          <span class="lb-badge" data-tone="accent">
            当前：{formatPerfPreset(prefs.perfPreset)}
          </span>
        </div>

        {activeTrialCaps.length > 0 ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span class="lb-banner-title">
              当前有 {activeTrialCaps.length} 项本页试用正在运行（长期档位仍为「{formatPerfPreset(prefs.perfPreset)}」）
            </span>
            <span>
              本页试用：{activeTrialCaps.map((cap) => `「${formatTrialCapability(cap)}」`).join('、')}。试用期间需先处理试用后再调整长期档位。
            </span>
            {onNavigateOverview ? (
              <div class="lb-toolbar">
                <button type="button" class="lb-btn" onClick={onNavigateOverview}>
                  回总览处理试用
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {fluidBlocked.length > 0 ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span class="lb-banner-title">已自动让开其他插件接管的功能</span>
            <span>
              {fluidBlocked
                .map(([cap, peer]) => `「${formatPeerCapability(cap)}」已由${formatPeerName(peer)}接管`)
                .join('；')}
            </span>
          </div>
        ) : null}

        <div class="lb-preset-grid" role="group" aria-label="性能总档位选择">
          {PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              class="lb-preset-card"
              aria-pressed={prefs.perfPreset === item.id}
              aria-disabled={busyKey !== null ? 'true' : undefined}
              onClick={() => void runAsync(`preset:${item.id}`, (acts) => acts.setPerfPreset(item.id))}
            >
              <span class="lb-preset-title">{item.title}</span>
              <span class="lb-preset-sub">{item.desc}</span>
            </button>
          ))}
        </div>

        {p.persistenceStatus === 'save_rejected_page_only' ? (
          <div class="lb-banner" data-tone="danger" role="status">
            <span class="lb-banner-title">增强偏好仅本页生效（宿主保存被拒）</span>
            <span>刷新页面后不会保留本次增强档位改动。</span>
          </div>
        ) : p.persistenceStatus === 'save_requested_debounced' ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span>增强偏好已请求酒馆保存（是否写入磁盘以酒馆实际保存为准，刷新后请核对）。</span>
          </div>
        ) : null}

        {actionAlert ? (
          <div class="lb-banner" data-tone="warn" role="alert">
            <span>{actionAlert}</span>
          </div>
        ) : null}

        <div class="lb-mod-grid" aria-label="模块实时状态">
          {MODULE_IDS.map((id) => {
            const mod = p.modules[id];
            const tone =
              mod.phase === 'faulted'
                ? 'danger'
                : mod.reason
                  ? 'warn'
                  : mod.phase === 'active'
                    ? 'success'
                    : 'default';
            return (
              <div key={id} class="lb-mod-pill" data-lb-module={id} data-lb-phase={mod.phase}>
                <div class="lb-row-top">
                  <span class="lb-metric-label">{formatModuleLabel(id)}</span>
                  <span class="lb-badge" data-tone={tone}>
                    {formatModulePhase(mod.phase)}
                  </span>
                </div>
                <span class="lb-hint">
                  {mod.reason
                    ? formatModuleReason(mod.reason)
                    : mod.requested
                      ? '已申请'
                      : '未开启'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. 历史纯文本离屏减负（默认关闭，保留手动开关与末 4 条保护） */}
      <section class="lb-card" aria-label="历史纯文本离屏减负设置">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">屏幕外纯文字减负（默认关闭）</h2>
            <p class="lb-card-desc">
              对远离屏幕、非最新 4 条的纯文字旧消息减少绘制；带互动卡片、图片或正在编辑的消息自动跳过。纯文字长聊实测收益不稳定，默认关闭；手动开启后会记住本次选择并请求保存。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="启用历史纯文本减绘"
            aria-checked={state.userEnabled}
            disabled={!state.browserSupported}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => void runAsync('fluidity', (acts) => acts.setFluidityEnabled(!state.userEnabled))}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-row-top">
          <span class="lb-badge" data-tone={state.browserSupported ? 'success' : 'warn'}>
            {state.browserSupported ? '浏览器支持' : '当前浏览器不支持'}
          </span>
          {state.streamingDeferred ? (
            <span class="lb-badge" data-tone="warn">
              生成中，暂时停用
            </span>
          ) : null}
        </div>

        {state.disabledReason ? (
          <div class="lb-banner" data-tone="warn">
            <span class="lb-banner-title">已安全停用</span>
            <span>{formatError(state.disabledReason)}</span>
          </div>
        ) : null}

        <div class="lb-metrics">
          <div class="lb-metric">
            <span class="lb-metric-label">已挂载合格静态候选</span>
            <span class="lb-metric-val lb-num">{state.mountedEligibleCount}</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">当前实际减绘楼层</span>
            <span class="lb-metric-val lb-num">{state.activelyManagedCount}</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">安全跳过楼层</span>
            <span class="lb-metric-val lb-num">{totalSkipped}</span>
            <span class="lb-metric-sub lb-num">
              互动/媒体 {state.skipped.interactiveOrMedia} · 尾4楼 {state.skipped.tailProtected} · 编辑/聚焦{' '}
              {state.skipped.editingOrFocusedOrSelected}
            </span>
          </div>
        </div>
      </section>

      {/* 3. 历史卡片与静态媒体减负（三项互斥分账） */}
      <section class="lb-card" aria-label="历史卡片与媒体分层减负">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">历史卡片与静态媒体减负</h2>
            <p class="lb-card-desc">
              #0 开场白与末尾 K 楼始终受保护。未知第三方/酒馆助手 iframe 绝不销毁，仅做不丢状态的视觉折叠。
            </p>
          </div>
          <div class="lb-seg" role="group" aria-label="末尾保留卡片楼数 K">
            {KEEP_OPTIONS.map((k) => (
              <button
                key={k}
                type="button"
                class="lb-seg-btn lb-num"
                aria-pressed={prefs.keep === k}
                aria-disabled={busyKey !== null ? 'true' : undefined}
                onClick={() => void runAsync(`keep:${k}`, (acts) => acts.setCardKeep(k))}
              >
                末 {k} 楼
              </button>
            ))}
          </div>
        </div>

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">
              均衡 · 历史独立卡片视觉折叠
              {trials.coverCards.phase !== 'idle' ? '（本页试用中）' : ''}
            </div>
            <p class="lb-card-desc">
              离开两屏且稳定后在安全兄弟位展示占位条，原节点留在原位保留表单与高度；保守档下关闭。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="历史独立卡片视觉折叠"
            aria-checked={prefs.coverCards}
            disabled={!canToggleCover}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('coverCards', !prefs.coverCards)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">极速 A · 协作卡片暂停协议</div>
            <p class="lb-card-desc">
              仅向明确声明协作协议的卡片请求暂停，在对方已确认暂停后生效，恢复时交还原卡片；需极速档且开启视觉折叠。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="协作卡片暂停协议"
            aria-checked={prefs.cooperate}
            disabled={!canToggleAggressiveCards}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('cooperate', !prefs.cooperate)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">极速 B · 可重取静态大图释放（需单独显式授权）</div>
            <p class="lb-card-desc">
              仅对同源静态大 JPEG 临时卸载大图地址以减轻离屏负载，展开或回看时将重新加载原图；切档不会自动勾选。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="可重取静态大图释放"
            aria-checked={prefs.releaseMedia}
            disabled={!canToggleAggressiveCards}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('releaseMedia', !prefs.releaseMedia)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-metrics">
          <div class="lb-metric">
            <span class="lb-metric-label">视觉折叠</span>
            <span class="lb-metric-val lb-num">{p.cards.covered}</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">对方已确认暂停</span>
            <span class="lb-metric-val lb-num">{p.cards.suspended}</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">静态媒体已释放</span>
            <span class="lb-metric-val lb-num">{p.cards.released}</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">正在唤醒</span>
            <span class="lb-metric-val lb-num">{p.cards.waking}</span>
          </div>
        </div>

        {p.cards.thUnmanaged > 0 ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span class="lb-banner-title">酒馆助手卡片提示（{p.cards.thUnmanaged} 张未接入协作暂停）</span>
            <span>未接入协作暂停，可前往酒馆助手设置调整其原生渲染深度（轻舟绝不代改酒馆助手配置或强拆卡片）。</span>
          </div>
        ) : null}

        {p.cards.reason ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span>卡片减负退让说明：{formatMotionReason(p.cards.reason)}</span>
          </div>
        ) : null}
      </section>

      {/* 4. 流式防抢滚与局部可撤特效 */}
      <section class="lb-card" aria-label="流式防抢滚与局部特效">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">
              流式防抢滚保护{trials.streamGuard.phase !== 'idle' ? '（本页试用中）' : ''}
            </h2>
            <p class="lb-card-desc">
              优先配合酒馆原生滚动锁；仅在你主动上翻阅读并与自动滚底冲突时临时护住滚动位置，不修改浏览器原生对象。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="流式防抢滚保护"
            aria-checked={prefs.streamGuard}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('streamGuard', !prefs.streamGuard)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-row-top">
          <span class="lb-badge" data-tone={p.stream.active ? 'accent' : 'default'}>
            {p.stream.active ? '流式生成中' : '非流式态'}
          </span>
          {p.stream.reading && !p.stream.reason ? (
            <span class="lb-badge" data-tone="success">
              阅读位置保护中
            </span>
          ) : p.stream.reading && p.stream.reason ? (
            <span class="lb-badge" data-tone="warn">
              用户上滑阅读中（短窗保护已退让）
            </span>
          ) : null}
          {p.stream.leased ? (
            <span class="lb-badge" data-tone="warn">
              临时防回底保护中
            </span>
          ) : null}
          <span class="lb-badge lb-num">已拦回底 {p.stream.blockedWrites} 次</span>
          {p.stream.showFollow ? (
            <button
              type="button"
              class="lb-btn"
              data-variant="primary"
              onClick={() => {
                const acts = getActions();
                if (!acts) return;
                const res = acts.followChat();
                if (!res.ok) setActionAlert(formatError(res.error));
              }}
            >
              回到底部
            </button>
          ) : null}
        </div>
        <p class="lb-hint" style={{ margin: 0 }}>
          说明：拦回底次数仅反映手势冲突防护，不等同于帧率提升。
        </p>

        {p.stream.reason ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span>防抢滚说明：{formatMotionReason(p.stream.reason)}</span>
          </div>
        ) : null}

        <div class="lb-divider" />

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">
              折叠超长稳定代码块（&gt;260px，保留复制与键盘展开）
              {trials.foldCode.phase !== 'idle' ? '（本页试用中）' : ''}
            </div>
            <span class="lb-hint lb-num">当前已折叠：{p.effects.folded} 块</span>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="折叠超长稳定代码块"
            aria-checked={prefs.foldCode}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('foldCode', !prefs.foldCode)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">局部降级高半径毛玻璃（blur ≥ 4px）</div>
            <span class="lb-hint">实际生效：{p.effects.blur ? '已接管局部样式' : '未接管'}</span>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="局部降级高半径毛玻璃"
            aria-checked={prefs.reduceBlur}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('reduceBlur', !prefs.reduceBlur)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-switch-row">
          <div>
            <div class="lb-row-name">局部降级高半径阴影（模糊半径 ≥ 12px）</div>
            <span class="lb-hint">实际生效：{p.effects.shadows ? '已接管局部样式' : '未接管'}</span>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="局部降级高半径阴影"
            aria-checked={prefs.reduceShadows}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('reduceShadows', !prefs.reduceShadows)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        {p.effects.reason ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span>局部特效说明：{formatMotionReason(p.effects.reason)}</span>
          </div>
        ) : null}
      </section>

      {/* 5. 自适应补楼与宿主首屏加载量 */}
      <section class="lb-card" aria-label="补楼与宿主首屏加载量">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">触顶无感自适应补楼</h2>
            <p class="lb-card-desc">
              上滑距顶 400px 内单飞触发并按耗时自适应选批，仅补原可见锚点残差；保留酒馆原生「加载更多」按钮。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="触顶无感自适应补楼"
            aria-checked={prefs.autoHistory}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => toggleFeature('autoHistory', !prefs.autoHistory)}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-toolbar">
          <button
            type="button"
            class="lb-btn"
            aria-disabled={busyKey !== null || p.history.phase === 'loading' ? 'true' : undefined}
            onClick={() => void runAsync('history:more', (acts) => acts.loadMoreHistory(20))}
          >
            {p.history.phase === 'loading' ? '补楼中…' : '分批补一页（20 条）'}
          </button>
          <span class="lb-badge lb-num">
            最近已补 {p.history.loaded} 条 · 批量 {p.history.batch || '—'}
          </span>
        </div>

        {p.history.reason ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span>补楼状态：{formatHistoryReason(p.history.reason)}</span>
          </div>
        ) : null}

        <div class="lb-divider" />

        <div class="lb-card-head">
          <div>
            <div class="lb-row-name">SillyTavern 原生首屏加载量</div>
            <p class="lb-card-desc">
              默认只读展示，不偷偷改写。仅在你主动点击「应用首屏条数」时执行一次受控设置；发现外部修改立即放权。
            </p>
          </div>
          <span class="lb-badge lb-num" data-tone="accent">
            当前：{formatTruncation(state.hostTruncation)}
          </span>
        </div>

        <div class="lb-banner" data-tone="info">
          <span class="lb-banner-title">宿主原生路径</span>
          <span>{state.hostTruncationGuide}</span>
        </div>

        <div class="lb-toolbar">
          <input
            type="number"
            min={5}
            max={1000}
            step={5}
            class="lb-input lb-num"
            aria-label="下次加载起首屏条数"
            aria-invalid={!truncValid}
            value={truncInput}
            onInput={(e) => setTruncInput((e.target as HTMLInputElement).value)}
          />
          <button
            type="button"
            class="lb-btn"
            disabled={!truncValid}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() =>
              void runAsync('trunc:apply', (acts) => acts.applyHostTruncation(parsedTrunc))
            }
          >
            下次加载起设为 N
          </button>
          <button
            type="button"
            class="lb-btn"
            disabled={p.truncation.phase !== 'owned'}
            aria-disabled={busyKey !== null ? 'true' : undefined}
            onClick={() => void runAsync('trunc:release', (acts) => acts.releaseHostTruncation())}
          >
            归还原值
          </button>
        </div>

        <div class="lb-row-top">
          <span class="lb-badge" data-tone={p.truncation.phase === 'owned' ? 'success' : 'default'}>
            {p.truncation.phase === 'owned'
              ? '托管中'
              : p.truncation.phase === 'released'
                ? '已释放托管'
                : p.truncation.phase === 'blocked'
                  ? '已退让'
                  : '未托管'}
          </span>
          {p.truncation.previous !== null ? (
            <span class="lb-badge lb-num">原值 {p.truncation.previous}</span>
          ) : null}
          {p.truncation.applied !== null ? (
            <span class="lb-badge lb-num">已设 {p.truncation.applied}</span>
          ) : null}
          {p.truncation.revision > 0 ? (
            <span class="lb-badge lb-num">修订 #{p.truncation.revision}</span>
          ) : null}
        </div>

        {p.truncation.reason ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span>首屏托管说明：{formatTruncationReason(p.truncation.reason)}</span>
          </div>
        ) : null}
      </section>

      {/* 6. 外观主题（变色龙四态实底主题） */}
      <section class="lb-card" aria-label="面板外观主题设置">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">面板外观主题（变色龙实底引擎）</h2>
            <p class="lb-card-desc">
              默认采样酒馆主色并混入 100% 不透明实底，所有文字与按钮态均通过 WCAG 4.5:1 对比度校验；换主题不重挂首屏托管。
            </p>
          </div>
          <span class="lb-badge" data-tone="accent">
            {formatThemeMode(prefs.themeMode)}
          </span>
        </div>

        <div class="lb-seg" role="group" aria-label="选择轻舟面板外观主题">
          {THEMES.map((mode) => (
            <button
              key={mode}
              type="button"
              class="lb-seg-btn"
              aria-pressed={prefs.themeMode === mode}
              aria-disabled={busyKey !== null ? 'true' : undefined}
              onClick={() => void runAsync(`theme:${mode}`, (acts) => acts.setThemeMode(mode))}
            >
              {formatThemeMode(mode)}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
