import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  HideConfirmationToken,
  HidePreviewState,
  HideSubmissionState,
  PreviewRevision,
} from '../../types/contract';
import { formatError } from '../copy';

const PREVIEW_PAGE_SIZE = 25;

export interface HidePreviewModalProps {
  readonly preview: HidePreviewState;
  readonly submission: HideSubmissionState;
  readonly isActivationBlockedByHeldKey?: () => boolean;
  readonly onToggleExclude: (previewRevision: PreviewRevision, originalIndex: number) => void;
  readonly onCancel: (previewRevision: PreviewRevision) => void;
  readonly onCloseOnly: () => void;
  readonly onConfirm: (confirmationToken: HideConfirmationToken, previewRevision: PreviewRevision) => void;
}

export type OpenHidePreviewState = Extract<
  HidePreviewState,
  { readonly status: 'ready_batch' | 'ready_single' | 'readonly_preview' }
>;

export function isHidePreviewModalOpen(preview: HidePreviewState): preview is OpenHidePreviewState {
  return (
    preview.status === 'ready_batch' ||
    preview.status === 'ready_single' ||
    preview.status === 'readonly_preview'
  );
}

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  const selector = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0,
  );
}

export function HidePreviewModal(props: HidePreviewModalProps) {
  const {
    preview,
    submission,
    isActivationBlockedByHeldKey,
    onToggleExclude,
    onCancel,
    onCloseOnly,
    onConfirm,
  } = props;

  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const armedGestureRef = useRef<{ readonly rev: PreviewRevision; readonly btn: HTMLButtonElement } | null>(
    null,
  );
  const [page, setPage] = useState(1);

  const open = isHidePreviewModalOpen(preview);
  const rev = open ? preview.previewRevision : null;

  // 每个新 previewRevision 强制把焦点移回非提交目标（关闭按钮）并作废旧手势（P0-04）
  useEffect(() => {
    armedGestureRef.current = null;
    setPage(1);
    if (!open) return;
    (closeBtnRef.current ?? titleRef.current ?? dialogRef.current)?.focus();
  }, [open, rev]);

  if (!isHidePreviewModalOpen(preview)) return null;

  const isInFlight = submission.status === 'prechecking' || submission.status === 'in_flight';
  const isLockedUnknown = submission.status === 'locked_unknown';
  const canConfirm =
    (preview.status === 'ready_batch' || preview.status === 'ready_single') &&
    !isInFlight &&
    !isLockedUnknown;

  const handleClose = () => {
    armedGestureRef.current = null;
    // 派发进行中关闭界面仅关闭界面，绝不假称取消命令（P0-β）
    if (isInFlight) {
      onCloseOnly();
      return;
    }
    onCancel(preview.previewRevision);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const list = getFocusableElements(dialogRef.current);
      if (list.length === 0) {
        e.preventDefault();
        (titleRef.current ?? dialogRef.current).focus();
        return;
      }
      const first = list[0]!;
      const last = list[list.length - 1]!;
      const active = (dialogRef.current.getRootNode() as Document | ShadowRoot).activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current || active === titleRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const title =
    preview.status === 'ready_batch'
      ? '确认批量隐藏（最早连续段）'
      : preview.status === 'ready_single'
        ? `确认单楼隐藏（#${preview.targetIndex}）`
        : preview.mode === 'single'
          ? '单楼隐藏只读预览'
          : '批量隐藏只读预览';

  const allItems = preview.status === 'ready_single' ? [preview.item] : preview.items;
  const totalCount = preview.status === 'ready_single' ? 1 : allItems.length;
  const totalPages = Math.max(1, Math.ceil(allItems.length / PREVIEW_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = allItems.slice((safePage - 1) * PREVIEW_PAGE_SIZE, safePage * PREVIEW_PAGE_SIZE);

  const rangeText = `#${preview.targetRange.start}–#${preview.targetRange.end}`;
  const sessionLabel =
    preview.status === 'ready_batch' || preview.status === 'ready_single'
      ? `${preview.sessionSummary.entityLabel} · ${preview.sessionSummary.chatFile}`
      : '当前单聊';

  const handleConfirmClick = (e: MouseEvent) => {
    if (!canConfirm) return;
    if (preview.status !== 'ready_batch' && preview.status !== 'ready_single') return;

    // 跨修订按下旧键再松开时一律拒绝消费新修订令牌（P0-04）
    if (isActivationBlockedByHeldKey?.()) {
      armedGestureRef.current = null;
      return;
    }

    const armed = armedGestureRef.current;
    armedGestureRef.current = null;
    const btn = e.currentTarget as HTMLButtonElement;
    if (armed !== null && (armed.rev !== preview.previewRevision || armed.btn !== btn)) {
      return;
    }

    onConfirm(preview.confirmationToken, preview.previewRevision);
  };

  return (
    <div
      class="lb-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        class="lb-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lb-hide-preview-title"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <div class="lb-dialog-head">
          <div>
            <h3 ref={titleRef} id="lb-hide-preview-title" class="lb-dialog-title" tabIndex={-1}>
              {title}
            </h3>
            <p class="lb-card-desc lb-num" style={{ margin: '2px 0 0' }}>
              会话：{sessionLabel} · 冻结范围 {rangeText} · 本次共 {totalCount} 条
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            class="lb-btn"
            data-variant="ghost"
            aria-label="关闭预览弹窗"
            onClick={handleClose}
          >
            ✕
          </button>
        </div>

        <div class="lb-dialog-body">
          {preview.status === 'readonly_preview' ? (
            <div class="lb-banner" data-tone="warn">
              <span class="lb-banner-title">当前仅提供只读预览（已禁用隐藏提交）</span>
              <span>{formatError(preview.error)}</span>
            </div>
          ) : null}

          {preview.status === 'ready_batch' && preview.stats.unshownOlderCount > 0 ? (
            <div class="lb-banner" data-tone="info">
              <span class="lb-num">
                较老合格消息共 {preview.stats.olderTotalCount} 条；本次仅针对最早连续段 {rangeText}（{totalCount}{' '}
                条），其余 {preview.stats.unshownOlderCount} 条需待后续分批处理。
              </span>
            </div>
          ) : null}

          {totalPages > 1 ? (
            <div class="lb-pager">
              <button
                type="button"
                class="lb-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </button>
              <span class="lb-pager-info lb-num">
                清单第 {safePage} / {totalPages} 页（共 {totalCount} 条，确认针对整段 {rangeText}）
              </span>
              <button
                type="button"
                class="lb-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
              </button>
            </div>
          ) : null}

          {preview.status === 'ready_batch' ? (
            <div class="lb-list" role="list" aria-label="本次拟隐藏消息清单">
              {pageItems.map((item) => (
                <label key={item.originalIndex} class="lb-check-row">
                  <input
                    type="checkbox"
                    checked
                    disabled={isInFlight}
                    aria-label={`包含第 ${item.originalIndex} 楼，取消勾选将在本次排除`}
                    onChange={() => {
                      armedGestureRef.current = null;
                      onToggleExclude(preview.previewRevision, item.originalIndex);
                    }}
                  />
                  <div class="lb-row-main">
                    <div class="lb-row-top">
                      <span class="lb-badge lb-num" data-tone="accent">
                        #{item.originalIndex}
                      </span>
                      <span class="lb-row-name">{item.authorName}</span>
                    </div>
                    <div class="lb-row-snippet">{item.snippet || '（空文本）'}</div>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div class="lb-list" role="list" aria-label="预览消息清单">
              {pageItems.map((item) => (
                <div key={item.originalIndex} class="lb-row">
                  <div class="lb-row-main">
                    <div class="lb-row-top">
                      <span class="lb-badge lb-num" data-tone="accent">
                        #{item.originalIndex}
                      </span>
                      <span class="lb-row-name">{item.authorName}</span>
                    </div>
                    <div class="lb-row-snippet">{item.snippet || '（空文本）'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div class="lb-dialog-foot">
          {preview.status === 'ready_batch' || preview.status === 'ready_single' ? (
            <div class="lb-banner" data-tone="warn">
              {preview.disclaimerText}
            </div>
          ) : null}

          {isLockedUnknown ? (
            <div class="lb-banner" data-tone="danger">
              上一次隐藏调用结果未知，本页已保守锁定隐藏提交，请核对当前聊天后刷新页面。
            </div>
          ) : null}

          <div class="lb-dialog-btns">
            <button type="button" class="lb-btn" onClick={handleClose}>
              {isInFlight ? '关闭界面（不取消已派发命令）' : '取消'}
            </button>
            {preview.status === 'ready_batch' || preview.status === 'ready_single' ? (
              <button
                key={`confirm-${preview.previewRevision}`}
                type="button"
                class="lb-btn"
                data-variant="primary"
                data-preview-rev={String(preview.previewRevision)}
                disabled={!canConfirm}
                onPointerDown={(e) => {
                  armedGestureRef.current = {
                    rev: preview.previewRevision,
                    btn: e.currentTarget as HTMLButtonElement,
                  };
                }}
                onMouseDown={(e) => {
                  armedGestureRef.current = {
                    rev: preview.previewRevision,
                    btn: e.currentTarget as HTMLButtonElement,
                  };
                }}
                onPointerCancel={() => {
                  armedGestureRef.current = null;
                }}
                onBlur={() => {
                  armedGestureRef.current = null;
                }}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    if (e.repeat) {
                      e.preventDefault();
                      e.stopPropagation();
                      return;
                    }
                    armedGestureRef.current = {
                      rev: preview.previewRevision,
                      btn: e.currentTarget as HTMLButtonElement,
                    };
                  }
                }}
                onClick={handleConfirmClick}
              >
                {isInFlight ? '处理中…' : `确认隐藏 (${totalCount} 条)`}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
