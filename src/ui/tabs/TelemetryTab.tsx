import { useRef, useState } from 'preact/hooks';
import type {
  GenerationSample,
  LightBoatBusinessActions,
  PromptBucket,
  TelemetryState,
} from '../../types/contract';
import { formatBytes, formatError, formatPromptBucket } from '../copy';

export interface TelemetryTabProps {
  readonly state: TelemetryState;
  readonly getActions: () => LightBoatBusinessActions | null;
}

const BUCKET_ORDER: readonly PromptBucket[] = [
  'system',
  'worldInfo',
  'character',
  'history',
  'lastInput',
  'residual',
];

function formatClock(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function formatRate(val: number | null, unit: string): string {
  if (val === null || !Number.isFinite(val)) return '—';
  return `${val.toFixed(1)} ${unit}`;
}

function formatDelta(n: number): string {
  if (n > 0) return `+${n}`;
  return String(n);
}

function formatRoundStatus(status: GenerationSample['status']): {
  readonly text: string;
  readonly tone: 'success' | 'warn' | 'danger';
} {
  if (status === 'ended') return { text: '已结束', tone: 'success' };
  if (status === 'stopped') return { text: '已停止', tone: 'warn' };
  return { text: '已中断', tone: 'danger' };
}

function formatPromptSource(source: GenerationSample['source']): string {
  if (source === 'chat') return 'Chat 对话补全';
  if (source === 'text') return 'Text 文本补全';
  return '未知来源';
}

export function TelemetryTab(props: TelemetryTabProps) {
  const { state, getActions } = props;
  const getActionsRef = useRef(getActions);
  getActionsRef.current = getActions;

  const [selectedRoundId, setSelectedRoundId] = useState<number | null>(null);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [trafficError, setTrafficError] = useState<string | null>(null);

  const selectedRound: GenerationSample | null =
    state.rounds.find((r) => r.id === selectedRoundId) ?? state.rounds[0] ?? null;

  const toggleTelemetry = () => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setTelemetryError(null);
    const res = acts.setTelemetryEnabled(!state.enabled);
    if (!res.ok) {
      setTelemetryError(
        res.error.code === 'unsupported'
          ? '当前酒馆未提供可观察的生成事件，记录保持关闭。'
          : formatError(res.error),
      );
    }
  };

  const toggleTraffic = () => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setTrafficError(null);
    const res = acts.setTrafficEnabled(!state.trafficEnabled);
    if (!res.ok) {
      setTrafficError(
        res.error.code === 'ownership_conflict' || res.error.code === 'unsupported'
          ? '暂时无法记录请求，你的请求照常发送。'
          : formatError(res.error),
      );
    }
  };

  const handleClear = () => {
    setTelemetryError(null);
    setTrafficError(null);
    setSelectedRoundId(null);
    getActionsRef.current()?.clearTelemetry();
  };

  return (
    <>
      {/* 1. 生成速度与提示词组成 */}
      <section class="lb-card" aria-label="生成速度与提示词组成">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">生成速度与提示词组成</h2>
            <p class="lb-card-desc">
              只在旁边查看，不会额外发请求，也不保存聊天或提示词原文。默认关闭，关闭即清空本组记录。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="开启生成速度与提示词统计"
            aria-checked={state.enabled}
            onClick={toggleTelemetry}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-toolbar">
          <span class="lb-badge lb-num" data-tone={state.enabled ? 'accent' : undefined}>
            已记录 {state.rounds.length} / 20 轮
          </span>
          {state.active ? (
            <span class="lb-badge lb-num" data-tone="warn" role="status">
              生成中 #{state.active.id} · 首字等待 {formatMs(state.active.ttftMs)}
            </span>
          ) : null}
          <button
            type="button"
            class="lb-btn"
            disabled={state.rounds.length === 0 && state.traffic.length === 0 && !state.active}
            onClick={handleClear}
          >
            清空记录
          </button>
        </div>

        {telemetryError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            {telemetryError}
          </div>
        ) : null}

        {selectedRound ? (
          <>
            <div class="lb-metrics">
              <div class="lb-metric">
                <span class="lb-metric-label">首字等待时间</span>
                <span class="lb-metric-val lb-num">{formatMs(selectedRound.ttftMs)}</span>
                <span class="lb-metric-sub lb-num">
                  总耗时 {formatMs(selectedRound.durationMs)} · #{selectedRound.id}
                </span>
              </div>
              <div class="lb-metric">
                <span class="lb-metric-label">生成速度（估算）</span>
                <span class="lb-metric-val lb-num">
                  {formatRate(selectedRound.estimatedTokensPerSecond, 'Token/秒（估算）')}
                </span>
                <span class="lb-metric-sub lb-num">
                  {formatRate(selectedRound.charsPerSecond, '字/秒')} ·{' '}
                  {selectedRound.chars !== null ? `${selectedRound.chars} 字符` : '字符未知'}
                </span>
              </div>
            </div>

            <div class="lb-card-head" style={{ marginTop: '4px' }}>
              <div>
                <h3 class="lb-card-title" style={{ fontSize: '13.5px' }}>
                  提示词组成估算与上轮变化（{formatPromptSource(selectedRound.source)}）
                </h3>
                <p class="lb-card-desc">
                  这是本地粗略估算，不代表实际计费或服务端真实分词结果。
                </p>
              </div>
              {selectedRound.total ? (
                <span class="lb-badge lb-num" data-tone="accent">
                  总计约 {selectedRound.total.estimatedTokens} Token（估算，{selectedRound.total.chars} 字符）
                </span>
              ) : (
                <span class="lb-badge">本次未收到提示词信息</span>
              )}
            </div>

            {selectedRound.partial ? (
              <div class="lb-banner" data-tone="warn">
                只识别了一部分，系统提示里可能混有角色卡和世界书内容。
              </div>
            ) : null}

            {selectedRound.buckets ? (
              <div class="lb-list" role="list" aria-label="提示词组成明细">
                {BUCKET_ORDER.map((bucket) => {
                  const m = selectedRound.buckets![bucket];
                  const d = selectedRound.diff ? selectedRound.diff[bucket] : null;
                  return (
                    <div key={bucket} class="lb-row" role="listitem">
                      <div class="lb-row-main">
                        <div class="lb-row-top">
                          <span class="lb-row-name">{formatPromptBucket(bucket)}</span>
                          {bucket === 'residual' ? (
                            <span class="lb-badge">总量减其余五项（可为负）</span>
                          ) : null}
                        </div>
                      </div>
                      <div class="lb-row-actions">
                        <span class="lb-badge lb-num">
                          {m.chars} 字符 · 约 {m.estimatedTokens} Token（估算）
                        </span>
                        <span
                          class="lb-badge lb-num"
                          data-tone={
                            d === null
                              ? undefined
                              : d.estimatedTokens > 0
                                ? 'warn'
                                : d.estimatedTokens < 0
                                  ? 'success'
                                  : undefined
                          }
                        >
                          {d ? `比上次 ${formatDelta(d.estimatedTokens)}` : '比上次 —'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div class="lb-empty">本轮未收到可拆分的提示词信息（比上次：—）。</div>
            )}

            {state.rounds.length > 1 ? (
              <div class="lb-field">
                <span class="lb-label">最近生成轮次（点击切换查看分桶）</span>
                <div class="lb-list" role="list">
                  {state.rounds.map((r) => {
                    const st = formatRoundStatus(r.status);
                    const isCurrent = selectedRound.id === r.id;
                    return (
                      <div
                        key={r.id}
                        class="lb-row"
                        role="listitem"
                        style={isCurrent ? { borderColor: 'var(--lb-accent)' } : undefined}
                      >
                        <div class="lb-row-main">
                          <div class="lb-row-top">
                            <span class="lb-badge lb-num" data-tone={isCurrent ? 'accent' : undefined}>
                              #{r.id}
                            </span>
                            <span class="lb-badge" data-tone={st.tone}>
                              {st.text}
                            </span>
                            <span class="lb-hint lb-num">{formatClock(r.startedAtMs)}</span>
                            <span class="lb-hint lb-num">
                              TTFT {formatMs(r.ttftMs)} · 耗时 {formatMs(r.durationMs)}
                            </span>
                          </div>
                        </div>
                        <div class="lb-row-actions">
                          <button
                            type="button"
                            class="lb-btn"
                            aria-pressed={isCurrent}
                            onClick={() => setSelectedRoundId(r.id)}
                          >
                            {isCurrent ? '查看中' : '查看'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <div class="lb-empty">
            {state.enabled
              ? '遥测已开启，等待下一次生成事件（事件缺失时不推断服务端成功）。'
              : '生成遥测当前处于关闭状态，开启后将只读记录 TTFT、估算吞吐与 Prompt 分桶。'}
          </div>
        )}
      </section>

      {/* 2. 请求记录（默认关闭） */}
      <section class="lb-card" aria-label="请求记录">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">请求记录（默认关闭）</h2>
            <p class="lb-card-desc">
              关闭时完全不碰网络请求；开启后只记请求地址、耗时和大小（最多 50 条），不记内容和密钥，不承诺抓全或精确流量。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="开启请求记录"
            aria-checked={state.trafficEnabled}
            onClick={toggleTraffic}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-banner" data-tone="info">
          <span class="lb-banner-title">和其他插件一起用时</span>
          <span>
            如果其他插件也在记录请求，轻舟关闭时只停掉自己，不会影响它们；耗时只算到开始返回为止。
          </span>
        </div>

        {trafficError ? (
          <div class="lb-banner" data-tone="warn" role="alert">
            {trafficError}
          </div>
        ) : null}

        {state.traffic.length === 0 ? (
          <div class="lb-empty">
            {state.trafficEnabled
              ? '已开启请求记录，等待当前页面的请求完成。'
              : '请求记录已关闭，当前完全不介入网络请求。'}
          </div>
        ) : (
          <div class="lb-list" role="list" aria-label="脱敏流量元数据列表">
            {state.traffic.map((item) => (
              <div key={item.id} class="lb-row" role="listitem">
                <div class="lb-row-main">
                  <div class="lb-row-top">
                    <span class="lb-badge lb-num" data-tone="accent">
                      {item.method}
                    </span>
                    <span class="lb-badge lb-num" data-tone={item.ok ? 'success' : 'danger'}>
                      {item.status !== null ? item.status : '网络异常'}
                    </span>
                    {item.isStream ? (
                      <span class="lb-badge" data-tone="warn">
                        流式响应
                      </span>
                    ) : null}
                    <span class="lb-row-name lb-num">{item.pathname}</span>
                  </div>
                  <div class="lb-hint lb-num">
                    {formatClock(item.startedAtMs)} · 耗时 {formatMs(item.durationMs)} · 请求约{' '}
                    {item.reqBytesApprox !== null ? formatBytes(item.reqBytesApprox) : '—'} · 响应约{' '}
                    {item.resBytesApprox !== null ? formatBytes(item.resBytesApprox) : '—'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
