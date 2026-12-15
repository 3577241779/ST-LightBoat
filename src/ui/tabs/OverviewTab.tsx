import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  AvatarPolicy,
  CoexistenceState,
  InstanceGeneration,
  LightBoatBusinessActions,
  OverviewMetric,
  OverviewState,
  PeerId,
  ProfileStatus,
  TelemetryState,
  TrialCapability,
  TrialState,
} from '../../types/contract';
import {
  formatAvatarReason,
  formatBytes,
  formatConnectionCategory,
  formatError,
  formatOverviewReason,
  formatPeerCapability,
  formatPeerName,
  formatPeerStatus,
  formatProfilePersistence,
  formatTrialCapability,
  formatTrialReason,
} from '../copy';
import { TelemetryTab } from './TelemetryTab';

export type OverviewNavTarget = 'fluidity' | 'context' | 'typography' | 'cleaner';

export interface OverviewTabProps {
  readonly overview: OverviewState;
  readonly profileStatus: ProfileStatus;
  readonly coexistence: CoexistenceState;
  readonly trials: Readonly<Record<TrialCapability, TrialState>>;
  readonly telemetry: TelemetryState;
  readonly instanceGeneration: InstanceGeneration;
  readonly sessionKey: string;
  readonly advancedOpen: boolean;
  readonly advancedFocusSeq: number;
  readonly onToggleAdvanced: (open: boolean) => void;
  readonly onNavigateTab: (tab: OverviewNavTarget) => void;
  readonly getActions: () => LightBoatBusinessActions | null;
}

const PEER_ORDER: readonly PeerId[] = [
  'baibai',
  'cocktail',
  'cocktailPlus',
  'hide',
  'ny',
  'traffic',
];

function formatClock(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatMetricValue(m: OverviewMetric, suffix: string): string {
  if (m.status === 'unknown' || m.value === null) return '未知';
  if (m.unit === 'bytes') return formatBytes(m.value);
  return `${m.value} ${suffix}`;
}

function metricTone(m: OverviewMetric): 'default' | 'accent' | 'warn' {
  if (m.status === 'unknown' || m.status === 'stale' || m.status === 'partial') return 'warn';
  return 'accent';
}

export function OverviewTab(props: OverviewTabProps) {
  const {
    overview,
    profileStatus,
    coexistence,
    trials,
    telemetry,
    instanceGeneration,
    sessionKey,
    advancedOpen,
    advancedFocusSeq,
    onToggleAdvanced,
    onNavigateTab,
    getActions,
  } = props;

  const getActionsRef = useRef(getActions);
  const genRef = useRef(instanceGeneration);
  const sessionRef = useRef(sessionKey);
  const mountedRef = useRef(true);
  const advDetailsRef = useRef<HTMLDetailsElement>(null);
  const advSummaryRef = useRef<HTMLElement>(null);
  const lastFocusSeqRef = useRef(0);
  getActionsRef.current = getActions;
  genRef.current = instanceGeneration;
  sessionRef.current = sessionKey;

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    readonly tone: 'info' | 'warn' | 'danger';
    readonly text: string;
    readonly trialCap?: Exclude<TrialCapability, 'fluidity'>;
  } | null>(null);
  const [staleCaps, setStaleCaps] = useState<Partial<Record<Exclude<TrialCapability, 'fluidity'>, boolean>>>({});
  const [dismissedHint, setDismissedHint] = useState(false);

  // 切聊或实例切换时立即丢弃旧会话通知与过期试用标记（P1-11）
  useEffect(() => {
    setNotice(null);
    setStaleCaps({});
  }, [sessionKey, instanceGeneration]);

  // 试用已退出或失效时立刻撤除过时的试用提示（P1-11）
  useEffect(() => {
    if (notice?.trialCap && trials[notice.trialCap].phase === 'idle') {
      setNotice(null);
    }
  }, [notice, trials]);

  // 命令面板深链至「高级诊断」：展开后立即把焦点落到摘要（避免空焦帧），并在布局帧滚入可见区（P2-1）
  useEffect(() => {
    if (advancedFocusSeq > 0 && advancedFocusSeq !== lastFocusSeqRef.current && advancedOpen) {
      lastFocusSeqRef.current = advancedFocusSeq;
      const scrollAndFocus = () => {
        const summary = advSummaryRef.current;
        if (!summary || !summary.isConnected) return;
        if (typeof summary.scrollIntoView === 'function') {
          summary.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        }
        summary.focus();
      };
      scrollAndFocus();
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        const id = window.requestAnimationFrame(scrollAndFocus);
        return () => window.cancelAnimationFrame(id);
      }
    }
  }, [advancedFocusSeq, advancedOpen]);

  // 先展示已发布快照，再按需发起分帧刷新；切离或卸载时取消未完成采样
  useEffect(() => {
    mountedRef.current = true;
    const startGen = genRef.current;
    const acts = getActionsRef.current();
    if (acts) {
      void acts.refreshOverview().then((res) => {
        if (!mountedRef.current || genRef.current !== startGen) return;
        if (!res.ok && res.error.code !== 'stale_expired') {
          setNotice({ tone: 'warn', text: formatError(res.error) });
        }
      });
    }
    return () => {
      mountedRef.current = false;
      getActionsRef.current()?.cancelOverview();
    };
  }, [instanceGeneration]);

  const runAsync = async (
    key: string,
    fn: (acts: LightBoatBusinessActions) => Promise<{ readonly ok: boolean; readonly error?: Parameters<typeof formatError>[0] }>,
    okText?: string,
    trialCap?: Exclude<TrialCapability, 'fluidity'>,
  ) => {
    if (busyKey !== null) return;
    const acts = getActionsRef.current();
    if (!acts) return;
    const startGen = genRef.current;
    const startSession = sessionRef.current;
    setBusyKey(key);
    setNotice(null);
    try {
      const res = await fn(acts);
      if (!mountedRef.current || genRef.current !== startGen || sessionRef.current !== startSession) return;
      if (!res.ok) {
        if (res.error?.code === 'stale_expired' && trialCap) {
          // 同会话内试用资格已失效：禁用陈旧入口并自动重采一次，仅重采不重试动作（P1-11）
          setStaleCaps((prev) => ({ ...prev, [trialCap]: true }));
          const progress = {
            tone: 'warn' as const,
            text: `「${formatTrialCapability(trialCap)}」的页面条件已变化，未开启试用；正在自动重新检查页面现状…`,
          };
          setNotice(progress);
          void acts.refreshOverview().then((scan) => {
            if (!mountedRef.current || genRef.current !== startGen || sessionRef.current !== startSession) return;
            setNotice((current) => current === progress ? {
              tone: 'warn',
              text: `「${formatTrialCapability(trialCap)}」的页面条件已变化，未开启试用。${scan.ok ? '已重新检查页面现状。' : '请刷新诊断后再试。'}`,
            } : current);
            setStaleCaps((prev) => {
              const next = { ...prev };
              delete next[trialCap];
              return next;
            });
          });
          return;
        }
        if (res.error?.code !== 'stale_expired') {
          setNotice({ tone: 'danger', text: formatError(res.error) });
        }
      } else if (okText) {
        setNotice(trialCap ? { tone: 'info', text: okText, trialCap } : { tone: 'info', text: okText });
      }
    } finally {
      if (mountedRef.current && genRef.current === startGen) {
        setBusyKey(null);
      }
    }
  };

  const persistenceInfo = formatProfilePersistence(profileStatus.persistence);
  const profileWritable = profileStatus.persistence !== 'readonly' && profileStatus.persistence !== 'conflict';
  const avatar = profileStatus.avatar;
  const avatarBlocker = coexistence.blocked.avatar;
  // 仅当默认自动项集合确实处于生效状态时显示「关闭本次默认优化」（P2-3）
  const hasActiveDefault =
    profileStatus.defaultsRevision > 0 && profileStatus.avatarPolicy === 'inherit' && avatar.effective;

  const setAvatar = (policy: AvatarPolicy, msg: string) =>
    void runAsync(`avatar:${policy}`, (acts) => acts.setAvatarPolicy(policy), msg);

  const activeTrialCaps = (['coverCards', 'streamGuard', 'foldCode'] as const).filter(
    (cap) => trials[cap].phase !== 'idle',
  );

  const renderTrialControls = (cap: Exclude<TrialCapability, 'fluidity'>, startLabel: string) => {
    const t = trials[cap];
    const isStale = Boolean(staleCaps[cap]);
    const isBusy = busyKey !== null || t.phase === 'keeping';
    if (t.phase === 'trying' || t.phase === 'keeping') {
      return (
        <div class="lb-toolbar">
          <span class="lb-badge lb-num" data-tone={t.effective ? 'success' : 'warn'}>
            {t.phase === 'keeping'
              ? '正在保留…'
              : t.effective
                ? `试用中（已处理 ${t.processedCount}）`
                : `试用已申请（${formatTrialReason(t.reason)}）`}
          </span>
          <button
            type="button"
            class="lb-btn"
            disabled={isBusy}
            onClick={() =>
              void runAsync(`revert:${cap}`, (acts) => acts.revertTrial(cap), `已撤销「${formatTrialCapability(cap)}」试用。`)
            }
          >
            撤销
          </button>
          <button
            type="button"
            class="lb-btn"
            data-variant="primary"
            disabled={isBusy || !profileWritable}
            onClick={() =>
              void runAsync(
                `keep:${cap}`,
                (acts) => acts.keepTrial(cap),
                `已将「${formatTrialCapability(cap)}」写入长期设置并请求保存（刷新后可核对）。`,
              )
            }
          >
            保留
          </button>
        </div>
      );
    }
    if (!t.offered) return null;
    return (
      <button
        type="button"
        class="lb-btn"
        data-variant="primary"
        disabled={isBusy || isStale || !profileWritable}
        onClick={() =>
          void runAsync(
            `trial:${cap}`,
            (acts) => acts.startTrial(cap),
            `已开启「${formatTrialCapability(cap)}」本页试用（不会自动写入长期设置）。`,
            cap,
          )
        }
      >
        {isStale ? '条件已变…' : startLabel}
      </button>
    );
  };

  const blockedEntries = Object.entries(coexistence.blocked) as Array<
    [keyof CoexistenceState['blocked'], PeerId]
  >;

  return (
    <>
      {/* 1. 首卡：唯一试点（角色头像按需加载）与账户设置状态 */}
      <section class="lb-card" aria-label="角色头像按需加载试点与设置状态">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">角色列表头像按需加载（试点）</h2>
            <p class="lb-card-desc">
              仅在角色列表下次渲染时让屏幕外未见头像按需加载，不改聊天内容、不重绘已有头像，随时可关。
            </p>
          </div>
          <div class="lb-row-top">
            <span class="lb-badge" data-tone={avatar.effective ? 'success' : avatar.reason === 'load_failed' ? 'danger' : 'default'}>
              {avatar.effective ? '已接入模板' : avatar.requested ? '等待生效' : '未开启'}
            </span>
            <span class="lb-badge" data-tone={persistenceInfo.tone}>
              {persistenceInfo.label}
            </span>
          </div>
        </div>

        {!dismissedHint && profileStatus.installation === 'unconfirmed' && profileStatus.avatarPolicy === 'inherit' ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span class="lb-banner-title">尚未读取到本账户的历史偏好</span>
            <span>
              轻舟不会静默开启优化。你可以点击下方主按钮开启「头像按需加载」，其余长聊与卡片优化默认关闭，命中现象时可在下方按需试用。
            </span>
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                disabled={busyKey !== null}
                onClick={() => setDismissedHint(true)}
              >
                知道了
              </button>
            </div>
          </div>
        ) : null}

        <div class="lb-metrics">
          <div class="lb-metric">
            <span class="lb-metric-label">你的意愿 / 实际借用</span>
            <span class="lb-metric-val">
              {avatar.requested ? '已开启' : '关闭'} · {avatar.effective ? '已借用' : '未借用'}
            </span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">本轮已处理新头像</span>
            <span class="lb-metric-val lb-num">{avatar.processedCount}</span>
            <span class="lb-metric-sub">仅统计新克隆数，不换算节省请求</span>
          </div>
          <div class="lb-metric">
            <span class="lb-metric-label">已让给其他插件</span>
            <span class="lb-metric-val">{avatarBlocker ? formatPeerName(avatarBlocker) : '无'}</span>
          </div>
        </div>

        <div class="lb-banner" data-tone={avatar.reason === 'load_failed' ? 'danger' : 'info'}>
          <span>当前状态：{formatAvatarReason(avatar, avatarBlocker)}</span>
        </div>

        <div class="lb-toolbar">
          {profileStatus.avatarPolicy !== 'on' ? (
            <button
              type="button"
              class="lb-btn"
              data-variant="primary"
              disabled={!profileWritable || busyKey !== null}
              onClick={() => setAvatar('on', '已开启角色头像按需加载（已请求保存）。')}
            >
              开启头像按需加载
            </button>
          ) : (
            <button
              type="button"
              class="lb-btn"
              disabled={!profileWritable || busyKey !== null}
              onClick={() => setAvatar('off', '已关闭角色头像按需加载并撤销模板借用。')}
            >
              关闭头像按需加载
            </button>
          )}

          {hasActiveDefault ? (
            <button
              type="button"
              class="lb-btn"
              data-variant="danger"
              disabled={!profileWritable || busyKey !== null}
              onClick={() =>
                void runAsync(
                  'disable-defaults',
                  (acts) => acts.disableFirstRunDefaults(),
                  '已关闭本次默认优化，不影响你的手动设置。',
                )
              }
            >
              关闭本次默认优化
            </button>
          ) : null}

          {profileStatus.persistence === 'page_only' ? (
            <button
              type="button"
              class="lb-btn"
              disabled={busyKey !== null}
              onClick={() =>
                void runAsync('retry-save', (acts) => acts.retryProfileSave(), '已重新向酒馆请求保存设置。')
              }
            >
              重试保存
            </button>
          ) : null}
        </div>

        {profileStatus.persistence === 'conflict' || profileStatus.persistence === 'readonly' || profileStatus.persistence === 'page_only' ? (
          <div class="lb-banner" data-tone={persistenceInfo.tone === 'danger' ? 'danger' : 'warn'} role="status">
            <span>{persistenceInfo.detail}</span>
          </div>
        ) : null}

        {activeTrialCaps.length > 0 ? (
          <div class="lb-banner" data-tone="accent" role="status">
            <span class="lb-banner-title">
              当前有 {activeTrialCaps.length} 项本页试用生效中（不会自动写入长期设置）
            </span>
            <span>
              {activeTrialCaps.map((cap) => `「${formatTrialCapability(cap)}」`).join('、')}可在对应诊断行随时点击「撤销」或「保留」。
            </span>
          </div>
        ) : null}

        {notice ? (
          <div class="lb-banner" data-tone={notice.tone} role="status">
            {notice.text}
          </div>
        ) : null}
      </section>

      {/* 2. 健康分级卡（诚实显示「数据不足」） */}
      <div class="lb-health-hero" role="region" aria-label="页面流畅度状态">
        <div class="lb-health-main">
          <span class="lb-health-pill">数据不足</span>
          <div>
            <div class="lb-card-title">尚未采集到连续滚动样本，暂不做流畅度分级</div>
            <p class="lb-card-desc">
              规模大不等于一定卡顿；下方只读展示当前可核实的页面规模、插件共存情况与可撤销试用入口。
            </p>
          </div>
        </div>
        <button
          type="button"
          class="lb-btn"
          disabled={overview.status === 'scanning' || busyKey !== null}
          onClick={() =>
            void runAsync('refresh-overview', (acts) => acts.refreshOverview())
          }
        >
          {overview.status === 'scanning' ? '采样中…' : '刷新诊断'}
        </button>
      </div>

      {/* 3. 流式防抢滚按需试用横幅（仅当本轮真实观测到滚动上移时提供） */}
      {trials.streamGuard.offered || trials.streamGuard.phase !== 'idle' ? (
        <section class="lb-card" aria-label="生成时不抢滚动试用">
          <div class="lb-card-head">
            <div>
              <h2 class="lb-card-title">检测到生成时上翻阅读</h2>
              <p class="lb-card-desc">
                可先在本页试用「生成时不抢滚动」，不自动写入长期设置，随时可一键撤销。
              </p>
            </div>
            {renderTrialControls('streamGuard', '试用防抢滚动')}
          </div>
        </section>
      ) : null}

      {/* 4. 八项只读诊断 */}
      <section class="lb-card" aria-label="页面现状与按需试用">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">页面现状与按需试用</h2>
            <p class="lb-card-desc">
              以下均为只读计数（不触发全盘扫描，不读取隐私正文）；无法确认或缺少事件时明确标“未知”，绝不画成 0。
            </p>
          </div>
          <span class="lb-badge">
            {overview.status === 'scanning'
              ? '采样中…'
              : overview.status === 'ready'
                ? '已更新'
                : overview.status === 'stale'
                  ? '结果已旧'
                  : '待刷新'}
          </span>
        </div>

        <div class="lb-list" role="list">
          {/* 1) 已显示消息数 + 长代码试用 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">已显示消息数</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.mountedRows)}>
                  {formatMetricValue(overview.mountedRows, '条')}
                </span>
                {overview.mountedRows.dataCount !== null ? (
                  <span class="lb-badge lb-num">总数据 {overview.mountedRows.dataCount} 条</span>
                ) : null}
                {overview.mountedRows.longCodeRows !== null && overview.mountedRows.longCodeRows > 0 ? (
                  <span class="lb-badge lb-num">长代码 {overview.mountedRows.longCodeRows} 条</span>
                ) : null}
              </div>
              <span class="lb-hint">
                {overview.mountedRows.reason
                  ? formatOverviewReason(overview.mountedRows.reason)
                  : '只统计当前真实聊天窗口中的顶层消息，排除模板与重复容器。'}
              </span>
              <details class="lb-details">
                <summary>详情</summary>
                <div class="lb-details-body">
                  采样时间：{formatClock(overview.mountedRows.measuredAtMs)}。纯文字离屏减负在本版本实测未达标，默认关闭且不提供试用（可在「流畅」页按需手动开启）。
                </div>
              </details>
            </div>
            <div class="lb-row-actions">
              {renderTrialControls('foldCode', '试用折叠长代码')}
              <button type="button" class="lb-btn" onClick={() => onNavigateTab('fluidity')}>
                去流畅页
              </button>
            </div>
          </div>

          {/* 2) 含小窗口 / 状态栏的消息 + 卡片折叠试用 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">含小窗口的消息（不代表在运行脚本）</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.cards)}>
                  {overview.cards.iframeRows !== null ? `${overview.cards.iframeRows} 条` : '未知'}
                </span>
                {overview.cards.thRows !== null ? (
                  <span class="lb-badge lb-num">酒馆助手容器 {overview.cards.thRows} 条</span>
                ) : null}
              </div>
              <span class="lb-hint">
                {overview.cards.reason
                  ? formatOverviewReason(overview.cards.reason)
                  : '按消息去重统计，不进入跨域小窗口，也不代表活跃脚本或内存占用。'}
              </span>
              <details class="lb-details">
                <summary>详情</summary>
                <div class="lb-details-body">
                  采样时间：{formatClock(overview.cards.measuredAtMs)}。视觉折叠只收起远离屏幕的旧卡片，不销毁节点、不丢表单数据，可随时撤销。
                </div>
              </details>
            </div>
            <div class="lb-row-actions">{renderTrialControls('coverCards', '试用旧卡片折叠')}</div>
          </div>

          {/* 3) 显示正则 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">显示正则</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.regex)}>
                  {formatMetricValue(overview.regex, '条生效')}
                </span>
                {overview.regex.fenced !== null ? (
                  <span class="lb-badge lb-num">含代码块特征 {overview.regex.fenced} 条</span>
                ) : null}
              </div>
              <span class="lb-hint">
                {overview.regex.reason
                  ? formatOverviewReason(overview.regex.reason)
                  : '只读统计全局、局部与预设域中启用的规则，不执行规则，也不直接断言耗时。'}
              </span>
              <details class="lb-details">
                <summary>详情</summary>
                <div class="lb-details-body">
                  全局：{overview.regex.domains.global ? `${overview.regex.domains.global.enabled}/${overview.regex.domains.global.configured}` : '未知'} ·
                  局部：{overview.regex.domains.scoped ? `${overview.regex.domains.scoped.enabled}/${overview.regex.domains.scoped.configured}` : '未知'} ·
                  预设：{overview.regex.domains.preset ? `${overview.regex.domains.preset.enabled}/${overview.regex.domains.preset.configured}` : '未知'}
                  {overview.regex.markdownOnly !== null ? ` · 仅显示生效 ${overview.regex.markdownOnly} 条` : ''}
                </div>
              </details>
            </div>
          </div>

          {/* 4) 世界书 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">最近一次加载的世界书候选条目</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.worldInfo)}>
                  {formatMetricValue(overview.worldInfo, '条')}
                </span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.worldInfo.activated)}>
                  激活：{formatMetricValue(overview.worldInfo.activated, '条')}
                </span>
              </div>
              <span class="lb-hint">
                {overview.worldInfo.reason
                  ? formatOverviewReason(overview.worldInfo.reason)
                  : '按世界书与条目编号去重统计最近一次真实生成轮，绝不主动触发扫描或模拟生成。'}
              </span>
            </div>
            <div class="lb-row-actions">
              <button type="button" class="lb-btn" onClick={() => onNavigateTab('context')}>
                去藏楼
              </button>
            </div>
          </div>

          {/* 5) 自定义 CSS */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">自定义 CSS 大小</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.css)}>
                  {formatMetricValue(overview.css, '')}
                </span>
                {overview.css.editing ? (
                  <span class="lb-badge" data-tone="warn">
                    正在编辑
                  </span>
                ) : null}
              </div>
              <span class="lb-hint">
                {overview.css.reason
                  ? formatOverviewReason(overview.css.reason)
                  : '仅统计已提交的自定义样式字节数，不修改样式框内容，也不读取外部样式表。'}
              </span>
            </div>
          </div>

          {/* 6) 本地存储 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">本地存储</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.storage)}>
                  {overview.storage.value !== null
                    ? `约 ${formatBytes(overview.storage.value)}`
                    : '未扫描'}
                </span>
                {overview.storage.measuredAtMs !== null ? (
                  <span class="lb-badge lb-num">上次扫描 {formatClock(overview.storage.measuredAtMs)}</span>
                ) : null}
              </div>
              <span class="lb-hint">
                {overview.storage.siteUsageBytes !== null
                  ? `本站总占用估算 ${formatBytes(overview.storage.siteUsageBytes)}${overview.storage.siteQuotaBytes !== null ? `（站点配额估算 ${formatBytes(overview.storage.siteQuotaBytes)}）` : ''}；两项口径不同不相加。`
                  : '打开面板不会自动全盘扫描；需要查看或安全清理请点右侧前往「存储」页。'}
              </span>
            </div>
            <div class="lb-row-actions">
              <button type="button" class="lb-btn" onClick={() => onNavigateTab('cleaner')}>
                去扫描
              </button>
            </div>
          </div>

          {/* 7) 连接方式与原生保存压缩引导 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">连接方式</span>
                <span class="lb-badge">{formatConnectionCategory(overview.connection.category)}</span>
                <span class="lb-badge" data-tone="warn">
                  酒馆自带保存压缩：未知
                </span>
              </div>
              <span class="lb-hint">
                仅做地址类型提示，不存主机名也不外探（代理或隧道下无法判断公网或网速）。
              </span>
              <details class="lb-details">
                <summary>查看酒馆自带保存压缩说明</summary>
                <div class="lb-details-body">
                  SillyTavern 1.19.1 服务端 config.yaml 内置 requestCompression 开关（默认关闭，适用 256 KiB–8 MiB 聊天保存），可按需在服务端配置开启；轻舟不自行改写正式保存请求体。
                </div>
              </details>
            </div>
          </div>

          {/* 8) 其他优化插件与共存退让 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <span class="lb-row-name">其他优化插件</span>
                <span class="lb-badge lb-num" data-tone={metricTone(overview.plugins)}>
                  {overview.plugins.value !== null ? `可确认 ${overview.plugins.value} 款` : '无法确认'}
                </span>
                {blockedEntries.length > 0 ? (
                  <span class="lb-badge lb-num" data-tone="warn">
                    已让开 {blockedEntries.length} 项重叠功能
                  </span>
                ) : null}
              </div>
              <span class="lb-hint">
                {blockedEntries.length > 0
                  ? blockedEntries
                      .map(([cap, peer]) => `「${formatPeerCapability(cap)}」已由${formatPeerName(peer)}接管`)
                      .join('；')
                  : '暂未发现正在接管重叠能力的其他插件（检测不到一律标“无法确认”，不会为诊断读取网络请求）。'}
              </span>
              <details class="lb-details">
                <summary>查看 6 款主流插件识别状态</summary>
                <div class="lb-details-body">
                  {PEER_ORDER.map((id) => {
                    const p = coexistence.peers[id];
                    const caps = p.active.length > 0 ? `（接管：${p.active.map(formatPeerCapability).join('、')}）` : '';
                    return (
                      <div key={id}>
                        {formatPeerName(id)}：{formatPeerStatus(p.status)}
                        {caps}
                      </div>
                    );
                  })}
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 底部可折叠「高级诊断」（展开不自动开启遥测或流量记录） */}
      <details
        ref={advDetailsRef}
        id="lb-overview-advanced"
        class="lb-adv-box"
        open={advancedOpen}
        onToggle={(e) => {
          const det = e.currentTarget as HTMLDetailsElement;
          const nextOpen = det.open;
          onToggleAdvanced(nextOpen);
          if (!nextOpen) {
            const root = det.getRootNode() as Document | ShadowRoot;
            const active = root.activeElement;
            if (!active || (det.contains(active) && active !== advSummaryRef.current)) {
              advSummaryRef.current?.focus();
            }
          }
        }}
      >
        <summary ref={advSummaryRef}>
          <span>高级诊断（生成速度 · 提示词组成 · 请求记录）</span>
          <span class="lb-badge" data-tone={telemetry.enabled || telemetry.trafficEnabled ? 'accent' : 'default'}>
            {telemetry.enabled || telemetry.trafficEnabled ? '有项目开启' : '默认关闭'}
          </span>
        </summary>
        <div class="lb-adv-content">
          <TelemetryTab state={telemetry} getActions={getActions} />
        </div>
      </details>
    </>
  );
}
