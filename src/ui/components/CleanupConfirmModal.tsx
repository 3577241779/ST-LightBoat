import { useEffect, useRef } from 'preact/hooks';
import type { CleanupPreview, CleanupToken } from '../../types/contract';

export interface CleanupConfirmModalProps {
  readonly preview: CleanupPreview;
  readonly busy: boolean;
  readonly onCancel: (token: CleanupToken) => void;
  readonly onConfirm: (token: CleanupToken, conflict?: 'overwrite' | 'skip') => void;
}

function kindMeta(kind: CleanupPreview['kind']): {
  readonly title: string;
  readonly tone: 'info' | 'warn' | 'danger';
  readonly risk: string;
  readonly primaryLabel: string;
} {
  switch (kind) {
    case 'recycle':
      return {
        title: '确认移入安全回收站（SafeVault）',
        tone: 'warn',
        risk: '分类仅为启发式提示，并非垃圾证明。确认后将先完整写入本地 SafeVault 并往返核对 SHA-256 与原文，全部核对通过后才从 LocalStorage 移除；任何校验失败整批不删。',
        primaryLabel: '确认备份并清理',
      };
    case 'restore':
      return {
        title: '确认从回收站还原键值',
        tone: 'info',
        risk: '将校验 SafeVault 备份完整性并写回 LocalStorage，原备份条目继续保留。若目标键已存在新值，可选择覆盖（先备份被替换值）或跳过。',
        primaryLabel: '确认还原',
      };
    case 'purge':
      return {
        title: '确认永久删除回收站记录',
        tone: 'danger',
        risk: '此操作将从同站 SafeVault 永久删除所选备份条目且不可撤销；如需长期留存请先导出站外备份。',
        primaryLabel: '确认永久删除',
      };
    case 'clear_bucket':
      return {
        title: '确认清理 CacheStorage 缓存桶（不可逆）',
        tone: 'danger',
        risk: '缓存桶清理不进入回收站、无法从 SafeVault 恢复。提交前将再次复核桶内容校验和，请暂停其他标签页对该站点的缓存写入。',
        primaryLabel: '确认清理缓存桶',
      };
    case 'export':
      return {
        title: '确认准备站外备份导出载荷',
        tone: 'info',
        risk: '导出包包含明文键值，请妥善保管且勿公开分享。生成载荷本身不等于已保存到站外，请在下一步执行下载或分享。',
        primaryLabel: '准备导出载荷',
      };
    case 'import':
      return {
        title: '确认导入备份至回收站',
        tone: 'warn',
        risk: '导入会校验格式、站点、账户与逐条校验和，并仅写入 SafeVault（不会直接覆盖 LocalStorage；需在回收站另行发起还原）。请只导入你自己可信的备份。',
        primaryLabel: '确认导入回收站',
      };
  }
}

export function CleanupConfirmModal(props: CleanupConfirmModalProps) {
  const { preview, busy, onCancel, onConfirm } = props;
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const submittedRef = useRef(false);

  const meta = kindMeta(preview.kind);

  useEffect(() => {
    submittedRef.current = false;
    cancelRef.current?.focus();
  }, [preview.token]);

  const submitOnce = (conflict?: 'overwrite' | 'skip') => {
    if (busy || submittedRef.current) return;
    submittedRef.current = true;
    onConfirm(preview.token, conflict);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (!busy) onCancel(preview.token);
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

  const shownNames = preview.names.slice(0, 30);
  const extraCount = preview.names.length - shownNames.length;

  return (
    <div
      class="lb-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) {
          onCancel(preview.token);
        }
      }}
    >
      <div
        ref={dialogRef}
        class="lb-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="lb-cleanup-confirm-title"
        onKeyDown={handleKeyDown}
      >
        <div class="lb-dialog-head">
          <div>
            <h2 id="lb-cleanup-confirm-title" class="lb-dialog-title" tabIndex={-1}>
              {meta.title}
            </h2>
            <p class="lb-card-desc">
              站点：{preview.origin || '当前站点'} · 涉及条目数：<span class="lb-num">{preview.entries}</span>
            </p>
          </div>
          <button
            type="button"
            class="lb-btn"
            data-variant="ghost"
            aria-label="关闭清理确认弹窗"
            disabled={busy}
            onClick={() => onCancel(preview.token)}
          >
            ✕
          </button>
        </div>

        <div class="lb-dialog-body">
          <div class="lb-banner" data-tone={meta.tone}>
            <span class="lb-banner-title">操作范围与风险说明</span>
            <span>{meta.risk}</span>
          </div>

          {preview.kind === 'restore' && preview.conflict ? (
            <div class="lb-banner" data-tone="warn" role="status">
              <span class="lb-banner-title">检测到同名键值冲突</span>
              <span>
                当前 LocalStorage 中已存在该键。选择「覆盖恢复」会先将现有值备份入 SafeVault 再写入；选择「跳过冲突」则保留现有值不动。
              </span>
            </div>
          ) : null}

          {shownNames.length > 0 ? (
            <div class="lb-list" role="list" aria-label="本次受影响名称清单">
              {shownNames.map((name, idx) => (
                <div key={`${name}:${idx}`} class="lb-row" role="listitem">
                  <span class="lb-row-key">{name}</span>
                </div>
              ))}
              {extraCount > 0 ? (
                <div class="lb-hint lb-num">……以及其余 {extraCount} 项（本批共 {preview.entries} 项）</div>
              ) : null}
            </div>
          ) : null}

          {busy ? (
            <div class="lb-banner" data-tone="info" role="status">
              正在执行并核对事务完整性，请勿关闭页面…
            </div>
          ) : null}
        </div>

        <div class="lb-dialog-foot">
          <button
            ref={cancelRef}
            type="button"
            class="lb-btn"
            disabled={busy}
            onClick={() => onCancel(preview.token)}
          >
            取消
          </button>

          {preview.kind === 'restore' && preview.conflict ? (
            <>
              <button
                type="button"
                class="lb-btn"
                disabled={busy}
                onClick={() => submitOnce('skip')}
              >
                跳过冲突
              </button>
              <button
                type="button"
                class="lb-btn"
                data-variant="danger"
                disabled={busy}
                onClick={() => submitOnce('overwrite')}
              >
                {busy ? '处理中…' : '覆盖恢复（先备份现值）'}
              </button>
            </>
          ) : (
            <button
              type="button"
              class="lb-btn"
              data-variant={meta.tone === 'danger' ? 'danger' : 'primary'}
              disabled={busy}
              onClick={() => submitOnce(undefined)}
            >
              {busy ? '处理中…' : meta.primaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
