import { useEffect, useRef } from 'preact/hooks';

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly note?: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly tone?: 'primary' | 'danger';
  readonly busy?: boolean;
  readonly onConfirm: () => void | Promise<void>;
  readonly onCancel: () => void;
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

export function ConfirmDialog(props: ConfirmDialogProps) {
  const {
    open,
    title,
    description,
    note,
    confirmLabel,
    cancelLabel = '取消',
    tone = 'primary',
    busy = false,
    onConfirm,
    onCancel,
  } = props;

  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const target = (!busy ? closeBtnRef.current : null) ?? titleRef.current ?? dialogRef.current;
    target?.focus();
  }, [open, busy]);

  if (!open) return null;

  const onKeyDown = (e: KeyboardEvent) => {
    // 阻断向宿主冒泡，保留输入法默认按键
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      if (!busy) onCancel();
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const list = getFocusableElements(dialogRef.current);
      if (list.length === 0) {
        // 忙态所有按钮禁用时把焦点锁在可聚焦标题上，绝不掉回宿主 BODY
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

  return (
    <div
      class="lb-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        class="lb-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="lb-confirm-title"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <div class="lb-dialog-head">
          <div>
            <h3 ref={titleRef} id="lb-confirm-title" class="lb-dialog-title" tabIndex={-1}>
              {title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            class="lb-btn"
            data-variant="ghost"
            aria-label="关闭确认框"
            disabled={busy}
            onClick={onCancel}
          >
            ✕
          </button>
        </div>

        <div class="lb-dialog-body">
          <p class="lb-card-desc" style={{ margin: 0, color: 'var(--lb-text)' }}>
            {description}
          </p>
          {note ? (
            <div class="lb-banner" data-tone={tone === 'danger' ? 'danger' : 'warn'}>
              {note}
            </div>
          ) : null}
        </div>

        <div class="lb-dialog-foot">
          <div class="lb-dialog-btns">
            <button type="button" class="lb-btn" disabled={busy} onClick={onCancel}>
              {cancelLabel}
            </button>
            <button
              type="button"
              class="lb-btn"
              data-variant={tone === 'danger' ? 'danger' : 'primary'}
              disabled={busy}
              onClick={() => void onConfirm()}
            >
              {busy ? '处理中…' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
