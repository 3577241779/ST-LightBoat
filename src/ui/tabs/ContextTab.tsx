import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type {
  ChatScopeToken,
  CoexistenceState,
  ContextState,
  LightBoatBusinessActions,
  MessageRowToken,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS } from '../../types/contract';
import {
  formatBlockedReason,
  formatError,
  formatErrorCode,
  formatPeerName,
  formatSubmissionOutcome,
} from '../copy';

export interface ContextTabProps {
  readonly state: ContextState;
  readonly coexistence: CoexistenceState;
  readonly getActions: () => LightBoatBusinessActions | null;
  readonly onRecoverLostFocus?: () => void;
  readonly onRequestClearPins?: (input: {
    readonly scope: ChatScopeToken;
    readonly pinCount: number;
    readonly protectedCount: number;
  }) => void;
  readonly onRequestAutoStepAuth?: (input: {
    readonly scope: ChatScopeToken;
    readonly keep: number;
    readonly threshold: number;
  }) => void;
}

function parsePositiveInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (
    !Number.isSafeInteger(n) ||
    n < LIGHTBOAT_LIMITS.minKeepRecentN ||
    n > LIGHTBOAT_LIMITS.maxKeepRecentN
  ) {
    return null;
  }
  return n;
}

export function ContextTab(props: ContextTabProps) {
  const { state, coexistence, getActions, onRecoverLostFocus, onRequestClearPins, onRequestAutoStepAuth } = props;
  const autoHideBlocker = coexistence.blocked.autoHide;
  const {
    session,
    eligibilityStats,
    preview,
    submission,
    navigator: nav,
    commandStatus,
    archive,
    unhideCommandStatus,
  } = state;

  const sessionKey = session.kind === 'none' ? 'none' : `${session.kind}:${session.loadEpoch}`;

  const [searchDraft, setSearchDraft] = useState(nav.query);
  const [locateNotice, setLocateNotice] = useState<string | null>(null);
  const [keepInput, setKeepInput] = useState(String(archive.profile.keep));
  const [thresholdInput, setThresholdInput] = useState(String(archive.profile.threshold));
  const [archiveBusy, setArchiveBusy] = useState(false);

  const compCleanupRef = useRef<(() => void) | null>(null);
  const composingRef = useRef(false);
  const compStartSessionRef = useRef<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const getActionsRef = useRef(getActions);
  const sessionKeyRef = useRef(sessionKey);
  const inputSeqRef = useRef(0);
  const lastDispatchedValRef = useRef<string | null>(null);
  const prevQueryRef = useRef(nav.query);
  const prevSessionKeyRef = useRef(sessionKey);
  const recoverFocusRef = useRef(onRecoverLostFocus);
  const mountedRef = useRef(true);

  getActionsRef.current = getActions;
  sessionKeyRef.current = sessionKey;
  recoverFocusRef.current = onRecoverLostFocus;

  const clearDebounce = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  // 切入 Tab 2 时主动复核一次当前上下文（P0-03 未挂载静默修改兜底）
  useEffect(() => {
    mountedRef.current = true;
    getActionsRef.current()?.refreshContextSnapshot();
    return () => {
      mountedRef.current = false;
      clearDebounce();
    };
  }, []);

  // 会话切换（含 503 失败或重载）换掉已聚焦 keyed 输入框时，布局期立即核查是否掉焦回 BODY 并补焦（P1-04）
  useLayoutEffect(() => {
    if (prevSessionKeyRef.current !== sessionKey) {
      prevSessionKeyRef.current = sessionKey;
      clearDebounce();
      inputSeqRef.current++;
      lastDispatchedValRef.current = null;
      composingRef.current = false;
      compStartSessionRef.current = null;
      setLocateNotice(null);
      setKeepInput(String(archive.profile.keep));
      setThresholdInput(String(archive.profile.threshold));
      if (prevQueryRef.current !== nav.query) {
        prevQueryRef.current = nav.query;
      }
      setSearchDraft(nav.query);
      recoverFocusRef.current?.();
    }
  }, [sessionKey, nav.query, archive.profile.keep, archive.profile.threshold]);

  // 仅在非组合态且外部 query 真实变化时同步草稿（P1-05）
  useEffect(() => {
    if (prevQueryRef.current !== nav.query) {
      prevQueryRef.current = nav.query;
      if (!composingRef.current) {
        setSearchDraft(nav.query);
      }
    }
  }, [nav.query]);

  const scheduleSearch = useCallback((val: string) => {
    clearDebounce();
    const capturedSession = sessionKeyRef.current;
    const capturedSeq = ++inputSeqRef.current;
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      if (
        composingRef.current ||
        sessionKeyRef.current !== capturedSession ||
        inputSeqRef.current !== capturedSeq
      ) {
        return;
      }
      lastDispatchedValRef.current = val;
      getActionsRef.current()?.setNavigatorQuery(val);
    }, 200);
  }, []);

  const bindSearchInput = useCallback(
    (el: HTMLInputElement | null) => {
      compCleanupRef.current?.();
      compCleanupRef.current = null;
      if (!el) return;
      const boundSession = sessionKeyRef.current;
      const onStart = () => {
        if (!el.isConnected || sessionKeyRef.current !== boundSession) return;
        composingRef.current = true;
        compStartSessionRef.current = boundSession;
        clearDebounce();
        inputSeqRef.current++;
      };
      const onEnd = () => {
        const startedIn = compStartSessionRef.current;
        composingRef.current = false;
        compStartSessionRef.current = null;
        if (!el.isConnected || sessionKeyRef.current !== boundSession) return;
        if (startedIn !== null && startedIn !== sessionKeyRef.current) return;
        const val = el.value;
        setSearchDraft(val);
        scheduleSearch(val);
      };
      el.addEventListener('compositionstart', onStart);
      el.addEventListener('compositionend', onEnd);
      compCleanupRef.current = () => {
        el.removeEventListener('compositionstart', onStart);
        el.removeEventListener('compositionend', onEnd);
      };
    },
    [scheduleSearch],
  );

  const totalPages = Math.max(1, Math.ceil(nav.totalMatched / nav.pageSize));
  const isSingle = session.kind === 'single';
  const isGroup = session.kind === 'group';
  const isSubmissionBusy = submission.status === 'prechecking' || submission.status === 'in_flight';
  const isLockedUnknown = submission.status === 'locked_unknown';

  const canOpenBatch =
    isSingle &&
    state.validKeepRecentN !== null &&
    eligibilityStats !== null &&
    eligibilityStats.firstSegmentCountC > 0 &&
    !isSubmissionBusy &&
    !isLockedUnknown;

  const parsedRuleKeep = parsePositiveInt(keepInput);
  const parsedRuleThreshold = parsePositiveInt(thresholdInput);
  const ruleInputsValid = parsedRuleKeep !== null && parsedRuleThreshold !== null;

  const runArchiveAction = async (
    fn: (acts: LightBoatBusinessActions) => Promise<{ readonly ok: boolean; readonly error?: Parameters<typeof formatError>[0] }>,
    okMsg?: string,
  ) => {
    if (archiveBusy) return;
    const acts = getActionsRef.current();
    if (!acts) return;
    setArchiveBusy(true);
    setLocateNotice(null);
    try {
      const res = await fn(acts);
      if (!mountedRef.current) return;
      if (!res.ok) setLocateNotice(formatError(res.error));
      else if (okMsg) setLocateNotice(okMsg);
    } finally {
      if (mountedRef.current) setArchiveBusy(false);
    }
  };

  const handleLocate = async (originalIndex: number) => {
    if (session.kind === 'none') return;
    const acts = getActionsRef.current();
    if (!acts) return;
    setLocateNotice(null);
    const res = await acts.locateMountedMessage({
      queryGeneration: nav.queryGeneration,
      originalIndex,
      chatLoadEpoch: session.loadEpoch,
    });
    if (!mountedRef.current) return;
    if (!res.ok) {
      setLocateNotice(formatError(res.error));
      return;
    }
    if (res.data.located) {
      setLocateNotice(`已定位至第 #${originalIndex} 楼。`);
      return;
    }
    if (res.data.reason === 'unmounted') {
      const gap = res.data.unmountedApproxGap;
      setLocateNotice(
        gap !== undefined
          ? `#${originalIndex} 尚未挂载到当前页面（距已挂载区约差 ${gap} 条），请使用酒馆原生「加载更多」后再定位。`
          : `#${originalIndex} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`,
      );
    }
  };

  const handleSingleHide = (rowToken: MessageRowToken, originalIndex: number) => {
    if (session.kind !== 'single') return;
    const acts = getActionsRef.current();
    if (!acts) return;
    const res = acts.requestSingleHidePreview({
      rowToken,
      originalIndex,
      chatLoadEpoch: session.loadEpoch,
    });
    if (!res.ok) setLocateNotice(formatError(res.error));
  };

  const handleTogglePin = (rowToken: MessageRowToken, originalIndex: number) => {
    if (session.kind !== 'single') return;
    const epoch = session.loadEpoch;
    void runArchiveAction((acts) =>
      acts.togglePinMessage({ originalIndex, rowToken, chatLoadEpoch: epoch }),
    );
  };

  const handleSingleUnhide = (restoreRowToken: MessageRowToken, originalIndex: number) => {
    if (session.kind !== 'single') return;
    const acts = getActionsRef.current();
    if (!acts) return;
    const res = acts.requestSingleUnhidePreview({
      originalIndex,
      rowToken: restoreRowToken,
      chatLoadEpoch: session.loadEpoch,
    });
    if (!res.ok) setLocateNotice(formatError(res.error));
  };

  const handleReminderPreview = () => {
    const acts = getActionsRef.current();
    if (!acts) return;
    acts.setKeepRecentInput(String(archive.profile.keep));
    const res = acts.openBatchHidePreview();
    if (!res.ok) setLocateNotice(formatError(res.error));
  };

  const outcomeView =
    submission.status === 'idle' && submission.lastOutcome
      ? formatSubmissionOutcome(submission.lastOutcome)
      : submission.status === 'locked_unknown'
        ? formatSubmissionOutcome(submission.lastOutcome)
        : null;

  return (
    <>
      {/* 1. 手动藏楼预览与归档提醒 */}
      <section class="lb-card" aria-label="藏楼整理控制">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">藏楼整理</h2>
            <p class="lb-card-desc">
              仅统计当前单聊明确可见的普通消息（固定跳过 #0、已钉选楼层、已隐藏/系统与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。
            </p>
          </div>
          {isGroup ? (
            <span class="lb-badge" data-tone="warn">
              群聊只读
            </span>
          ) : isSingle ? (
            <span class="lb-badge" data-tone={commandStatus.status === 'verified_native' ? 'success' : 'warn'}>
              {commandStatus.status === 'verified_native' ? '原生 /hide 已核验' : '仅只读预览'}
            </span>
          ) : (
            <span class="lb-badge">未打开聊天</span>
          )}
        </div>

        {autoHideBlocker ? (
          <div class="lb-banner" data-tone="warn" role="status">
            <span class="lb-banner-title">已为「{formatPeerName(autoHideBlocker)}」让出自动藏楼</span>
            <span>
              检测到「{formatPeerName(autoHideBlocker)}」已启用，为避免两边重复藏楼，轻舟已自动关闭本页的自动藏楼；你仍可手动预览和整理。
            </span>
          </div>
        ) : null}

        {isSingle && archive.reminderCount > 0 ? (
          <div class="lb-banner" data-tone="info" role="status">
            <span class="lb-banner-title">
              归档提醒：共有 {archive.reminderCount} 条较老未隐藏楼层可整理（按保留 {archive.profile.keep} 条计，已跳过 #0 与已钉选）
            </span>
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                data-variant="primary"
                disabled={isSubmissionBusy || isLockedUnknown}
                onClick={handleReminderPreview}
              >
                按保留 {archive.profile.keep} 条预览归档
              </button>
            </div>
          </div>
        ) : null}

        {commandStatus.status === 'unavailable' || commandStatus.status === 'ownership_conflict' ? (
          <div class="lb-banner" data-tone="warn">
            {formatError(commandStatus.error)}
          </div>
        ) : commandStatus.status === 'unverified' ? (
          <div class="lb-banner" data-tone="warn">
            尚未核验 ST 1.19.1 原生 /hide 命令，当前仅开放只读预览，不执行隐藏提交。
          </div>
        ) : null}

        {isSubmissionBusy ? (
          <div class="lb-banner" data-tone="info">
            <span class="lb-banner-title">处理中…</span>
            <span>正在校验或调用原生命令，执行期间请勿切换聊天或运行其他自动改楼扩展。</span>
          </div>
        ) : null}

        {outcomeView ? (
          <div class="lb-banner" data-tone={outcomeView.tone}>
            <span class="lb-banner-title">{outcomeView.title}</span>
            <span>{outcomeView.detail}</span>
          </div>
        ) : null}

        {preview.status === 'expired' ? (
          <div class="lb-banner" data-tone="warn">
            上一次预览已过期（{preview.reason === 'confirmation_consumed' ? '一次性确认已消费' : '聊天状态已变化'}
            ），请重新点击预览。
          </div>
        ) : null}

        {session.kind === 'none' ? (
          <div class="lb-empty">请先在 SillyTavern 中打开一段单聊或群聊。</div>
        ) : isGroup ? (
          <div class="lb-banner" data-tone="warn">
            群聊只支持查找和定位已显示的消息，不支持隐藏、取消隐藏或自动藏楼。
          </div>
        ) : (
          <>
            <div class="lb-metrics">
              <div class="lb-metric">
                <span class="lb-metric-label">合格可见普通消息 (M)</span>
                <span class="lb-metric-val lb-num">{eligibilityStats ? eligibilityStats.eligibleCountM : '—'}</span>
                <span class="lb-metric-sub">
                  {eligibilityStats?.indexZeroPresent ? '首项 #0 单列不计入' : '不含特殊/系统项'}
                </span>
              </div>
              <div class="lb-metric">
                <span class="lb-metric-label">较老待整理总数</span>
                <span class="lb-metric-val lb-num">{eligibilityStats ? eligibilityStats.olderTotalCount : '—'}</span>
                <span class="lb-metric-sub lb-num">已钉选保护 {archive.protectedCount} 楼</span>
              </div>
              <div class="lb-metric">
                <span class="lb-metric-label">最早连续安全段 (C)</span>
                <span class="lb-metric-val lb-num">
                  {eligibilityStats ? eligibilityStats.firstSegmentCountC : '—'}
                </span>
                <span class="lb-metric-sub lb-num">
                  {eligibilityStats && eligibilityStats.unshownOlderCount > 0
                    ? `另有后续段 ${eligibilityStats.unshownOlderCount} 条`
                    : '无后续分段'}
                </span>
              </div>
            </div>

            <div class="lb-toolbar" style={{ alignItems: 'flex-end' }}>
              <div class="lb-field" style={{ flex: '1 1 180px' }}>
                <label class="lb-label" for="lb-keep-n">
                  <span>保留最近 N 条（本页临时）</span>
                  <span class="lb-hint lb-num">
                    {LIGHTBOAT_LIMITS.minKeepRecentN}–{LIGHTBOAT_LIMITS.maxKeepRecentN}
                  </span>
                </label>
                <input
                  id="lb-keep-n"
                  type="text"
                  inputMode="numeric"
                  class="lb-input lb-num"
                  value={state.keepRecentInput}
                  aria-invalid={state.validKeepRecentN === null}
                  onInput={(e) => getActionsRef.current()?.setKeepRecentInput((e.currentTarget as HTMLInputElement).value)}
                />
              </div>

              <button
                type="button"
                class="lb-btn"
                data-variant="primary"
                disabled={!canOpenBatch}
                onClick={() => {
                  const res = getActionsRef.current()?.openBatchHidePreview();
                  if (res && !res.ok) setLocateNotice(formatError(res.error));
                }}
              >
                预览拟隐藏项
              </button>
            </div>

            {state.validKeepRecentN === null ? (
              <div class="lb-banner" data-tone="danger">
                请输入 {LIGHTBOAT_LIMITS.minKeepRecentN} 至 {LIGHTBOAT_LIMITS.maxKeepRecentN} 之间的正整数。
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* 2. 钉选保护与自动藏楼策略（单聊专属） */}
      {isSingle ? (
        <section class="lb-card" aria-label="钉选保护与自动藏楼策略">
          <div class="lb-card-head">
            <div>
              <h2 class="lb-card-title">重要楼层固定与自动藏楼</h2>
              <p class="lb-card-desc">
                批量和自动藏楼会跳过与固定记录匹配的消息，楼号变化不影响识别。编辑消息后请重新核对。自动藏楼只对当前单聊生效。
              </p>
            </div>
            <div class="lb-row-top">
              <span
                class="lb-badge"
                data-tone={
                  archive.autoFuse
                    ? 'danger'
                    : archive.profile.mode === 'auto_step'
                      ? 'success'
                      : 'accent'
                }
              >
                {archive.autoFuse
                  ? '本页自动藏楼已暂停退让'
                  : archive.profile.mode === 'auto_step'
                    ? '本聊：自动藏楼（已授权）'
                    : '本聊：手动提醒'}
              </span>
              <span class="lb-badge">{archive.hasOverride ? '本聊独立规则' : '继承账户默认'}</span>
              {archive.pending ? <span class="lb-badge" data-tone="warn">自动藏楼等待空闲…</span> : null}
              {archive.saving ? <span class="lb-badge">保存请求中…</span> : null}
            </div>
          </div>

          {archive.autoFuse ? (
            <div class="lb-banner" data-tone="danger" role="status">
              <span class="lb-banner-title">本页自动藏楼已暂停退让</span>
              <span>
                原因：{formatErrorCode(archive.autoFuse)}。本页不再自动派发 /hide，请核对聊天后手动处理或切回手动提醒。
              </span>
            </div>
          ) : null}

          {!archive.writable ? (
            <div class="lb-banner" data-tone="warn" role="status">
              当前账户未核验或配置为只读保护，固定保护与归档策略设置已锁定。
            </div>
          ) : null}

          <div class="lb-metrics">
            <div class="lb-metric">
              <span class="lb-metric-label">本聊固定记录 / 命中楼数</span>
              <span class="lb-metric-val lb-num">
                {archive.pinCount} 条 / {archive.protectedCount} 楼
              </span>
              <span class="lb-metric-sub">编辑正文或切换分支可能改变指纹命中</span>
            </div>
            <div class="lb-metric">
              <span class="lb-metric-label">账户默认模板（仅手动）</span>
              <span class="lb-metric-val lb-num">
                保留 {archive.defaults.keep} · 提醒 ≥{archive.defaults.threshold}
              </span>
              <span class="lb-metric-sub">
                {archive.lastAutoStage ? `上次自动藏楼阶段：${archive.lastAutoStage}` : '尚未触发自动藏楼'}
              </span>
            </div>
          </div>

          <div class="lb-form-grid">
            <div class="lb-field">
              <label class="lb-label" for="lb-archive-keep">
                <span>策略保留最近 N 条</span>
              </label>
              <input
                id="lb-archive-keep"
                type="text"
                inputMode="numeric"
                class="lb-input lb-num"
                aria-invalid={parsedRuleKeep === null}
                value={keepInput}
                onInput={(e) => setKeepInput((e.currentTarget as HTMLInputElement).value)}
              />
            </div>
            <div class="lb-field">
              <label class="lb-label" for="lb-archive-threshold">
                <span>提醒阈值（仅控制手动提醒）</span>
              </label>
              <input
                id="lb-archive-threshold"
                type="text"
                inputMode="numeric"
                class="lb-input lb-num"
                aria-invalid={parsedRuleThreshold === null}
                value={thresholdInput}
                onInput={(e) => setThresholdInput((e.currentTarget as HTMLInputElement).value)}
              />
            </div>
          </div>

          <div class="lb-toolbar">
            <button
              type="button"
              class="lb-btn"
              disabled={!archive.writable || !ruleInputsValid || archiveBusy}
              onClick={() => {
                if (parsedRuleKeep === null || parsedRuleThreshold === null) return;
                void runArchiveAction(
                  (acts) =>
                    acts.setArchiveDefaults({
                      keep: parsedRuleKeep,
                      threshold: parsedRuleThreshold,
                    }),
                  '已更新账户默认手动提醒模板（已请求酒馆自动保存）。',
                );
              }}
            >
              设为账户默认
            </button>

            <button
              type="button"
              class="lb-btn"
              disabled={!archive.writable || !archive.scope || !ruleInputsValid || archiveBusy}
              onClick={() => {
                const scope = archive.scope;
                if (!scope || parsedRuleKeep === null || parsedRuleThreshold === null) return;
                void runArchiveAction(
                  (acts) =>
                    acts.setChatArchive({
                      scope,
                      mode: 'manual_remind',
                      keep: parsedRuleKeep,
                      threshold: parsedRuleThreshold,
                    }),
                  '已将当前单聊设为「手动提醒」模式。',
                );
              }}
            >
              设为本聊手动提醒
            </button>

            <button
              type="button"
              class="lb-btn"
              data-variant="primary"
              disabled={
                !archive.writable ||
                !archive.scope ||
                !ruleInputsValid ||
                archiveBusy ||
                commandStatus.status !== 'verified_native'
              }
              onClick={() => {
                const scope = archive.scope;
                if (!scope || parsedRuleKeep === null || parsedRuleThreshold === null) return;
                onRequestAutoStepAuth?.({
                  scope,
                  keep: parsedRuleKeep,
                  threshold: parsedRuleThreshold,
                });
              }}
            >
              开启本聊自动藏楼…
            </button>

            {archive.hasOverride ? (
              <button
                type="button"
                class="lb-btn"
                disabled={!archive.writable || !archive.scope || archiveBusy}
                onClick={() => {
                  const scope = archive.scope;
                  if (!scope) return;
                  void runArchiveAction(
                    (acts) => acts.setChatArchive({ scope, mode: 'inherit' }),
                    '已恢复继承账户默认手动模板。',
                  );
                }}
              >
                恢复继承默认
              </button>
            ) : null}

            <button
              type="button"
              class="lb-btn"
              data-variant="danger"
              disabled={!archive.writable || !archive.scope || archive.pinCount === 0 || archiveBusy}
              onClick={() => {
                const scope = archive.scope;
                if (!scope) return;
                onRequestClearPins?.({
                  scope,
                  pinCount: archive.pinCount,
                  protectedCount: archive.protectedCount,
                });
              }}
            >
              清空本聊固定保护
            </button>
          </div>
        </section>
      ) : null}

      {/* 3. 当前聊天导航、单楼固定与安全解藏 */}
      <section class="lb-card" aria-label="当前聊天导航与查找">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">当前聊天导航（每页 {nav.pageSize} 条）</h2>
            <p class="lb-card-desc">仅检索合格可见正文与原索引号；隐藏或系统消息仅显编号与状态，绝不泄露正文摘要。</p>
          </div>
          {nav.truncated ? (
            <span class="lb-badge lb-num" data-tone="warn">
              结果已截断至前 {LIGHTBOAT_LIMITS.searchMaxResults} 条
            </span>
          ) : null}
        </div>

        <div class="lb-field">
          <label class="lb-label" for="lb-nav-search">
            <span>搜索当前聊天（可见正文或纯数字楼层号）</span>
          </label>
          <div class="lb-toolbar">
            <input
              key={sessionKey}
              ref={bindSearchInput}
              id="lb-nav-search"
              type="search"
              class="lb-input"
              placeholder="输入关键词，或输入纯数字楼层号…"
              value={searchDraft}
              onInput={(e) => {
                const target = e.currentTarget as HTMLInputElement;
                if (!target.isConnected) return;
                const val = target.value;
                setSearchDraft(val);
                if (!composingRef.current && !(e as InputEvent).isComposing) {
                  if (val !== lastDispatchedValRef.current || debounceTimerRef.current !== null) {
                    scheduleSearch(val);
                  }
                }
              }}
            />

            <div class="lb-seg" role="group" aria-label="楼层筛选">
              <button
                type="button"
                class="lb-seg-btn"
                aria-pressed={nav.filter === 'all'}
                onClick={() => getActionsRef.current()?.setNavigatorFilter('all')}
              >
                全部
              </button>
              <button
                type="button"
                class="lb-seg-btn"
                aria-pressed={nav.filter === 'hidden_or_system'}
                onClick={() => getActionsRef.current()?.setNavigatorFilter('hidden_or_system')}
              >
                隐藏或系统标记
              </button>
            </div>
          </div>
        </div>

        {nav.filter === 'hidden_or_system' && isSingle ? (
          <div class="lb-toolbar">
            <span
              class="lb-badge"
              data-tone={unhideCommandStatus.status === 'verified_native' ? 'success' : 'warn'}
            >
              {unhideCommandStatus.status === 'verified_native' ? '原生 /unhide 已核验' : '解藏仅只读预览'}
            </span>
            <button
              type="button"
              class="lb-btn"
              disabled={!archive.scope || isSubmissionBusy || isLockedUnknown}
              onClick={() => {
                const scope = archive.scope;
                if (!scope) return;
                const res = getActionsRef.current()?.openBatchUnhidePreview(scope);
                if (res && !res.ok) setLocateNotice(formatError(res.error));
              }}
            >
              批量预览解藏最早一段
            </button>
          </div>
        ) : null}

        {locateNotice ? (
          <div class="lb-banner" data-tone="info" role="status">
            {locateNotice}
          </div>
        ) : null}

        {nav.error ? (
          <div class="lb-banner" data-tone="danger">
            {formatError(nav.error)}
          </div>
        ) : null}

        {nav.items.length === 0 ? (
          <div class="lb-empty">{nav.busy ? '检索中…' : '当前筛选下没有匹配楼层。'}</div>
        ) : (
          <div class="lb-list" role="list">
            {nav.items.map((row) =>
              row.kind === 'eligible_visible' ? (
                <div key={row.originalIndex} class="lb-row" role="listitem">
                  <div class="lb-row-main">
                    <div class="lb-row-top">
                      <span class="lb-badge lb-num" data-tone="accent">
                        #{row.originalIndex}
                      </span>
                      <span class="lb-row-name">{row.authorName}</span>
                      {row.pinned ? (
                        <span class="lb-badge" data-tone="success">
                          📌 已钉选
                        </span>
                      ) : null}
                      {!row.isMounted ? <span class="lb-badge">未挂载</span> : null}
                      {row.singleHideBlockedReason ? (
                        <span class="lb-badge" data-tone="warn">
                          {formatBlockedReason(row.singleHideBlockedReason)}
                        </span>
                      ) : null}
                    </div>
                    <div class="lb-row-snippet">{row.snippet || '（空文本）'}</div>
                  </div>
                  <div class="lb-row-actions">
                    <button
                      type="button"
                      class="lb-btn"
                      onClick={() => void handleLocate(row.originalIndex)}
                    >
                      定位
                    </button>
                    {row.canPin ? (
                      <button
                        type="button"
                        class="lb-btn"
                        aria-pressed={row.pinned}
                        disabled={archiveBusy}
                        onClick={() => handleTogglePin(row.rowToken, row.originalIndex)}
                      >
                        {row.pinned ? '取消钉选' : '📌 钉选'}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      class="lb-btn"
                      disabled={!row.canRequestSingleHide}
                      title={formatBlockedReason(row.singleHideBlockedReason)}
                      onClick={() => handleSingleHide(row.rowToken, row.originalIndex)}
                    >
                      {row.canRequestSingleHide && row.singleHideBlockedReason !== null ? '预览' : '隐藏'}
                    </button>
                  </div>
                </div>
              ) : (
                <div key={row.originalIndex} class="lb-row" role="listitem" style={{ opacity: 0.85 }}>
                  <div class="lb-row-main">
                    <div class="lb-row-top">
                      <span class="lb-badge lb-num">#{row.originalIndex}</span>
                      <span class="lb-badge" data-tone="warn">
                        {row.isIndexZero ? '首项 #0 · ' : ''}
                        {row.statusLabel}
                      </span>
                      {!row.isMounted ? <span class="lb-badge">未挂载</span> : null}
                    </div>
                  </div>
                  <div class="lb-row-actions">
                    <button
                      type="button"
                      class="lb-btn"
                      onClick={() => void handleLocate(row.originalIndex)}
                    >
                      定位
                    </button>
                    {row.restoreRowToken ? (
                      <button
                        type="button"
                        class="lb-btn"
                        disabled={isSubmissionBusy || isLockedUnknown}
                        onClick={() => handleSingleUnhide(row.restoreRowToken!, row.originalIndex)}
                      >
                        预览解藏
                      </button>
                    ) : null}
                  </div>
                </div>
              ),
            )}
          </div>
        )}

        <div class="lb-pager">
          <button
            type="button"
            class="lb-btn"
            disabled={nav.page <= 1}
            onClick={() => getActionsRef.current()?.setNavigatorPage(nav.page - 1)}
          >
            上一页
          </button>
          <span class="lb-pager-info lb-num">
            第 {nav.page} / {totalPages} 页 · 共 {nav.totalMatched} 条
          </span>
          <button
            type="button"
            class="lb-btn"
            disabled={nav.page >= totalPages}
            onClick={() => getActionsRef.current()?.setNavigatorPage(nav.page + 1)}
          >
            下一页
          </button>
        </div>
      </section>
    </>
  );
}
