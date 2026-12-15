import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type {
  ContextState,
  LightBoatBusinessActions,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS } from '../../types/contract';
import {
  formatBlockedReason,
  formatError,
  formatSubmissionOutcome,
} from '../copy';

export interface ContextTabProps {
  readonly state: ContextState;
  readonly actions: LightBoatBusinessActions;
  readonly onRecoverLostFocus?: () => void;
}

export function ContextTab(props: ContextTabProps) {
  const { state, actions, onRecoverLostFocus } = props;
  const { session, eligibilityStats, preview, submission, navigator: nav, commandStatus } = state;

  const sessionKey = session.kind === 'none' ? 'none' : `${session.kind}:${session.loadEpoch}`;

  const [searchDraft, setSearchDraft] = useState(nav.query);
  const [locateNotice, setLocateNotice] = useState<string | null>(null);
  const compCleanupRef = useRef<(() => void) | null>(null);
  const composingRef = useRef(false);
  const compStartSessionRef = useRef<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const actionsRef = useRef(actions);
  const sessionKeyRef = useRef(sessionKey);
  const inputSeqRef = useRef(0);
  const lastDispatchedValRef = useRef<string | null>(null);
  const prevQueryRef = useRef(nav.query);
  const prevSessionKeyRef = useRef(sessionKey);
  const recoverFocusRef = useRef(onRecoverLostFocus);

  actionsRef.current = actions;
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
    actionsRef.current.refreshContextSnapshot();
    return () => clearDebounce();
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
      if (prevQueryRef.current !== nav.query) {
        prevQueryRef.current = nav.query;
      }
      setSearchDraft(nav.query);
      recoverFocusRef.current?.();
    }
  }, [sessionKey, nav.query]);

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
      actionsRef.current.setNavigatorQuery(val);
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
        // 组合开始立即取消旧定时器，防旧防抖回调在组合期倒灌覆盖中文草稿（P1-05）
        clearDebounce();
        inputSeqRef.current++;
      };
      const onEnd = () => {
        const startedIn = compStartSessionRef.current;
        composingRef.current = false;
        compStartSessionRef.current = null;
        // 迟到的 compositionend 若归属旧会话或节点已断连，一律丢弃，绝不污染新会话（P1-05）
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

  const handleLocate = async (originalIndex: number) => {
    if (session.kind === 'none') return;
    setLocateNotice(null);
    const res = await actions.locateMountedMessage({
      queryGeneration: nav.queryGeneration,
      originalIndex,
      chatLoadEpoch: session.loadEpoch,
    });
    if (!res.ok) {
      setLocateNotice(formatError(res.error));
      return;
    }
    if (res.data.located) {
      setLocateNotice(`已定位至第 #${originalIndex} 楼。`);
      return;
    }
    // 区分未挂载 vs 用户手势取消 vs 过期（P2-05）
    if (res.data.reason === 'unmounted') {
      const gap = res.data.unmountedApproxGap;
      setLocateNotice(
        gap !== undefined
          ? `#${originalIndex} 尚未挂载到当前页面（距已挂载区约差 ${gap} 条），请使用酒馆原生「加载更多」后再定位。`
          : `#${originalIndex} 尚未挂载到当前页面，请使用酒馆原生「加载更多」后再定位。`,
      );
    }
  };

  const handleSingleHide = (
    rowToken: Parameters<LightBoatBusinessActions['requestSingleHidePreview']>[0]['rowToken'],
    originalIndex: number,
  ) => {
    if (session.kind !== 'single') return;
    const res = actions.requestSingleHidePreview({
      rowToken,
      originalIndex,
      chatLoadEpoch: session.loadEpoch,
    });
    if (!res.ok) {
      setLocateNotice(formatError(res.error));
    }
  };

  const outcomeView =
    submission.status === 'idle' && submission.lastOutcome
      ? formatSubmissionOutcome(submission.lastOutcome)
      : submission.status === 'locked_unknown'
        ? formatSubmissionOutcome(submission.lastOutcome)
        : null;

  return (
    <>
      <section class="lb-card" aria-label="藏楼整理控制">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">藏楼整理</h2>
            <p class="lb-card-desc">
              仅统计当前单聊明确可见的普通消息（固定跳过 #0、已隐藏/系统、特殊类型与工具关联项）；保留最近 N 条，仅预览并确认最早一段连续范围。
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
            <span>正在校验或调用原生 /hide，执行期间请勿切换聊天或运行其他自动改楼扩展。</span>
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
            v0.1 群聊仅支持下方查找与已挂载楼层定位，不提供群聊隐藏写入。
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
                  onInput={(e) => actions.setKeepRecentInput((e.currentTarget as HTMLInputElement).value)}
                />
              </div>

              <button
                type="button"
                class="lb-btn"
                data-variant="primary"
                disabled={!canOpenBatch}
                onClick={() => {
                  const res = actions.openBatchHidePreview();
                  if (!res.ok) setLocateNotice(formatError(res.error));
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
                onClick={() => actions.setNavigatorFilter('all')}
              >
                全部
              </button>
              <button
                type="button"
                class="lb-seg-btn"
                aria-pressed={nav.filter === 'hidden_or_system'}
                onClick={() => actions.setNavigatorFilter('hidden_or_system')}
              >
                隐藏或系统标记
              </button>
            </div>
          </div>
        </div>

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
                <div key={row.originalIndex} class="lb-row" role="listitem" style={{ opacity: 0.82 }}>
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
            onClick={() => actions.setNavigatorPage(nav.page - 1)}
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
            onClick={() => actions.setNavigatorPage(nav.page + 1)}
          >
            下一页
          </button>
        </div>
      </section>
    </>
  );
}
