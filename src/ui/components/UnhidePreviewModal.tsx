import { useEffect, useRef } from 'preact/hooks';
import type {
  HideSubmissionState,
  PreviewRevision,
  UnhidePreview,
  UnhideToken,
} from '../../types/contract';
import { formatError } from '../copy';

export interface UnhidePreviewModalProps {
  readonly preview: Exclude<UnhidePreview, { status: 'idle' }>;
  readonly submission: HideSubmissionState;
  readonly isActivationBlockedByHeldKey: () => boolean;
  readonly onCancel: (rev: PreviewRevision) => void;
  readonly onConfirm: (token: UnhideToken, rev: PreviewRevision) => void;
}

export function UnhidePreviewModal(props: UnhidePreviewModalProps) {
  const { preview, submission, isActivationBlockedByHeldKey, onCancel, onConfirm } = props;
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const confirmedThisRevRef = useRef(false);

  const isBusy = submission.status === 'prechecking' || submission.status === 'in_flight';
  const isLocked = submission.status === 'locked_unknown';
  const canConfirm = preview.status === 'ready' && !isBusy && !isLocked;

  useEffect(() => {
    confirmedThisRevRef.current = false;
    (cancelBtnRef.current ?? titleRef.current)?.focus();
  }, [preview.previewRevision]);

  const handleConfirmClick = (e: MouseEvent) => {
    if (!canConfirm || preview.status !== 'ready') return;
    if (confirmedThisRevRef.current) return;
    if (e.detail === 0 && isActivationBlockedByHeldKey()) {
      e.preventDefault();
      return;
    }
    confirmedThisRevRef.current = true;
    onConfirm(preview.confirmationToken, preview.previewRevision);
  };

  const handleConfirmKeyDown = (e: KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || isActivationBlockedByHeldKey())) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (!isBusy) onCancel(preview.previewRevision);
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = (dialogRef.current.getRootNode() as Document | ShadowRoot).activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      class="lb-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onCancel(preview.previewRevision);
        }
      }}
    >
      <div
        ref={dialogRef}
        class="lb-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lb-unhide-title"
        onKeyDown={handleKeyDown}
      >
        <div class="lb-dialog-head">
          <div>
            <h2 ref={titleRef} id="lb-unhide-title" class="lb-dialog-title" tabIndex={-1}>
              {preview.status === 'readonly'
                ? '拟解藏范围（只读预览）'
                : preview.mode === 'single'
                  ? '确认单楼解藏'
                  : '确认批量解藏（最早连续段）'}
            </h2>
            <p class="lb-card-desc">
              会话文件：{preview.chatFile || '当前单聊'} · 代次 #{preview.loadEpoch} · 范围{' '}
              <span class="lb-num">
                #{preview.targetRange.start}–#{preview.targetRange.end}
              </span>{' '}
              （共 {preview.targetCount} 条）
            </p>
          </div>
          <button
            type="button"
            class="lb-btn"
            data-variant="ghost"
            aria-label="关闭解藏预览弹窗"
            disabled={isBusy}
            onClick={() => onCancel(preview.previewRevision)}
          >
            ✕
          </button>
        </div>

        <div class="lb-dialog-body">
          <div class="lb-banner" data-tone={preview.status === 'readonly' ? 'warn' : 'info'}>
            <span class="lb-banner-title">
              {preview.status === 'readonly' ? '只读提示（不可提交）' : '解藏安全声明'}
            </span>
            <span>
              {preview.status === 'readonly'
                ? formatError(preview.error)
                : '解藏会重新纳入上下文，执行期间不要切聊或改楼，保存结果以宿主为准。隐藏内容正文不会在预览中展示。'}
            </span>
          </div>

          {isBusy ? (
            <div class="lb-banner" data-tone="info" role="status">
              正在调用原生 /unhide，请勿切换聊天或关闭页面…
            </div>
          ) : null}
        </div>

        <div class="lb-dialog-foot">
          <button
            ref={cancelBtnRef}
            type="button"
            class="lb-btn"
            disabled={isBusy}
            onClick={() => onCancel(preview.previewRevision)}
          >
            取消
          </button>
          {preview.status === 'ready' ? (
            <button
              key={`unhide-confirm-${preview.previewRevision}`}
              type="button"
              class="lb-btn"
              data-variant="primary"
              data-unhide-rev={preview.previewRevision}
              disabled={!canConfirm}
              onKeyDown={handleConfirmKeyDown}
              onClick={handleConfirmClick}
            >
              {isBusy
                ? '解藏提交中…'
                : `确认解藏 #${preview.targetRange.start}–#${preview.targetRange.end}`}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
