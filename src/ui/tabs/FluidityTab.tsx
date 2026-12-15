import { useEffect, useState } from 'preact/hooks';
import type { FluidityState, LightBoatBusinessActions } from '../../types/contract';
import { formatError, formatTruncation } from '../copy';

export interface FluidityTabProps {
  readonly state: FluidityState;
  readonly actions: LightBoatBusinessActions;
}

export function FluidityTab(props: FluidityTabProps) {
  const { state, actions } = props;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    actions.refreshHostTruncation();
  }, [actions]);

  const totalSkipped =
    state.skipped.interactiveOrMedia +
    state.skipped.tailProtected +
    state.skipped.editingOrFocusedOrSelected +
    state.skipped.foreignContainment +
    state.skipped.unsupportedOrUnknown;

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    await actions.setFluidityEnabled(!state.userEnabled);
    setBusy(false);
  };

  return (
    <>
      <section class="lb-card" aria-label="宿主首屏加载参考">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">SillyTavern 原生首屏加载量（只读）</h2>
            <p class="lb-card-desc">轻舟不写入、不守护、不覆盖宿主设置。如需调整首屏条数，请前往宿主原生设置。</p>
          </div>
          <span class="lb-badge lb-num" data-tone="accent">
            {formatTruncation(state.hostTruncation)}
          </span>
        </div>
        <div class="lb-banner" data-tone="info">
          <span class="lb-banner-title">宿主原生路径</span>
          <span>{state.hostTruncationGuide}</span>
        </div>
      </section>

      <section class="lb-card" aria-label="历史纯文本减绘设置">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">启用历史纯文本减绘</h2>
            <p class="lb-card-desc">
              仅对远离视口、非末 4 条且经核验为纯文本的历史楼层正文施加离屏减绘；含互动卡片、iframe、媒体或编辑中的楼层自动跳过。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="启用历史纯文本减绘"
            aria-checked={state.userEnabled}
            disabled={busy || !state.browserSupported}
            onClick={() => void handleToggle()}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-row-top">
          <span class="lb-badge" data-tone={state.browserSupported ? 'success' : 'warn'}>
            {state.browserSupported ? '浏览器支持 content-visibility' : '当前内核不支持'}
          </span>
          {state.streamingDeferred ? (
            <span class="lb-badge" data-tone="warn">
              流式生成期主动退让中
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

        <p class="lb-card-desc" style={{ margin: 0 }}>
          说明：含互动卡片、状态栏或 iframe 的楼层均自动跳过（跳过绘制不会停止页面脚本或释放 JS 堆）。
        </p>
      </section>
    </>
  );
}
