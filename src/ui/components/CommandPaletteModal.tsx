import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

export interface PaletteCommand {
  readonly id: string;
  readonly title: string;
  readonly group: string;
  readonly hint: string;
  readonly keywords: string;
  readonly run: () => void;
}

export interface CommandPaletteModalProps {
  readonly commands: readonly PaletteCommand[];
  readonly onClose: () => void;
}

export function CommandPaletteModal(props: CommandPaletteModalProps) {
  const { commands, onClose } = props;
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);

  useEffect(() => {
    const input = inputRef.current;
    input?.focus();
    if (!input) return;
    const onStart = () => {
      composingRef.current = true;
    };
    const onEnd = () => {
      composingRef.current = false;
    };
    input.addEventListener('compositionstart', onStart);
    input.addEventListener('compositionend', onEnd);
    return () => {
      input.removeEventListener('compositionstart', onStart);
      input.removeEventListener('compositionend', onEnd);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q),
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (cmd: PaletteCommand | undefined) => {
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const handleDialogKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229 || composingRef.current) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length > 0) {
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const root = dialogRef.current.getRootNode() as Document | ShadowRoot;
        const active = root.activeElement;
        if (e.shiftKey && (active === first || active === dialogRef.current || active === null)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i + 1) % filtered.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
      return;
    }
    // 防止在关闭按钮或命令项上长按 Enter / Space 重复触发；普通非重复按键沿用按钮原生激活
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
    }
  };

  const handleInputKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || e.keyCode === 229 || composingRef.current) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      execute(filtered[activeIndex]);
    }
  };

  return (
    <div
      class="lb-dialog-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        class="lb-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lb-palette-title"
        onKeyDown={handleDialogKeyDown}
      >
        <div class="lb-dialog-head">
          <div>
            <h2 id="lb-palette-title" class="lb-dialog-title">
              快捷命令面板
            </h2>
            <p class="lb-card-desc">
              仅导航与安全动作触发；藏楼与存储清理均严格进入现有预览确认流程，绝不绕过令牌。
            </p>
          </div>
          <button
            type="button"
            class="lb-btn"
            data-variant="ghost"
            aria-label="关闭快捷命令面板"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div class="lb-dialog-body">
          <input
            ref={inputRef}
            id="lb-palette-input"
            type="search"
            class="lb-input"
            placeholder="输入关键词筛选（如：极速 / 网文 / 藏楼 / 回收站 / 高级诊断）"
            value={query}
            aria-label="搜索快捷命令"
            onKeyDown={handleInputKeyDown}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />

          {filtered.length === 0 ? (
            <div class="lb-empty">未找到匹配的快捷命令。</div>
          ) : (
            <div class="lb-list" role="listbox" aria-label="快捷命令列表">
              {filtered.map((cmd, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    class="lb-row"
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      cursor: 'pointer',
                      borderColor: selected ? 'var(--lb-accent)' : undefined,
                      background: selected ? 'var(--lb-accent-soft)' : undefined,
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => execute(cmd)}
                  >
                    <div class="lb-row-main">
                      <div class="lb-row-top">
                        <span class="lb-badge" data-tone={selected ? 'accent' : undefined}>
                          {cmd.group}
                        </span>
                        <span class="lb-row-name">{cmd.title}</span>
                      </div>
                      <span class="lb-hint">{cmd.hint}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div class="lb-dialog-foot">
          <span class="lb-hint">↑↓ 选择 · Enter 执行 · Esc 关闭</span>
          <button type="button" class="lb-btn" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
