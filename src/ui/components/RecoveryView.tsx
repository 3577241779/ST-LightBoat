import { useState } from 'preact/hooks';
import type {
  LightBoatActions,
  RecoveryState,
} from '../../types/contract';
import { formatError, formatPersistenceStatus } from '../copy';

export interface RecoveryViewProps {
  readonly state: RecoveryState;
  readonly actions: LightBoatActions;
}

export function RecoveryView(props: RecoveryViewProps) {
  const { state, actions } = props;
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ readonly tone: 'success' | 'warn' | 'danger'; readonly text: string } | null>(
    null,
  );

  const persistedInfo =
    state.mode === 'persisted_safe' ? formatPersistenceStatus(state.persistenceStatus) : null;

  const title =
    state.mode === 'url_forced_safe'
      ? 'URL 强制安全直通已生效'
      : persistedInfo
        ? persistedInfo.title
        : state.mode === 'config_safe'
          ? '配置只读安全保护已生效'
          : '轻舟实例已销毁';

  const subtitle = persistedInfo
    ? persistedInfo.detail
    : '所有轻舟业务观察器、减绘样式与本地字体注册均已停止，不会改动宿主文件或聊天内容。';

  const instructions =
    actions.kind === 'url_forced_safe_only' || actions.kind === 'persisted_recovery'
      ? actions.getRecoveryInstructions()
      : '请刷新页面后重新进入。';

  const handleExitPersisted = async () => {
    if (actions.kind !== 'persisted_recovery' || busy) return;
    setBusy(true);
    setFeedback(null);
    const res = await actions.exitAndReloadRequired();
    setBusy(false);
    if (res.ok && res.persistenceStatus === 'save_requested_debounced') {
      setFeedback({
        tone: 'warn',
        text: '已清除本页直通标记并请求宿主防抖保存（不承诺已落盘），请手动刷新页面后核对是否已恢复正常模式。',
      });
    } else if (!res.ok) {
      setFeedback({
        tone: 'danger',
        text: `清除持久直通标记失败（宿主保存被拒，仍停留在恢复视图）：${formatError(res.error)}`,
      });
    }
  };

  return (
    <div class="lb-card">
      <div class="lb-card-head">
        <div>
          <h2 class="lb-card-title">🛡️ {title}</h2>
          <p class="lb-card-desc">{subtitle}</p>
        </div>
        <span class="lb-badge" data-tone={persistedInfo?.tone ?? 'warn'}>
          {state.mode}
        </span>
      </div>

      <div class="lb-banner" data-tone={persistedInfo?.tone ?? 'warn'}>
        <span class="lb-banner-title">恢复指引</span>
        <span>{instructions}</span>
      </div>

      {state.error ? (
        <div class="lb-banner" data-tone="danger">
          <span class="lb-banner-title">触发原因</span>
          <span>{formatError(state.error)}</span>
        </div>
      ) : null}

      {actions.kind === 'persisted_recovery' ? (
        <div class="lb-toolbar">
          <button
            type="button"
            class="lb-btn"
            data-variant="primary"
            disabled={busy}
            onClick={() => void handleExitPersisted()}
          >
            {busy ? '正在请求退出…' : '退出安全直通（需手动重载核对）'}
          </button>
        </div>
      ) : null}

      {feedback ? (
        <div class="lb-banner" data-tone={feedback.tone}>
          {feedback.text}
        </div>
      ) : null}
    </div>
  );
}
