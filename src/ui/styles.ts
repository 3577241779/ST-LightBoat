/**
 * 轻舟 Shadow DOM 专属样式表：
 * - 零外部依赖、44px 触控底线、刘海安全区、防透明高对比不透明兜底
 * - 单一视口坐标系（仅 .lb-overlay 使用 fixed + 变换补偿；二级遮罩采用 absolute inset:0 杜绝双倍偏移）
 * - rev4 冻结桌面尺寸上限 820px × 80dvh；360px 窄屏与低高度（<=440px）全字段自动断行与整框单滚动
 */

export const LIGHTBOAT_SHADOW_CSS = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Roboto, sans-serif;
  color: var(--lb-text, #f1f5f9);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.lb-num {
  font-variant-numeric: tabular-nums;
}

.lb-vp-probe {
  position: fixed;
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
  visibility: hidden;
  pointer-events: none;
  z-index: -1;
}

.lb-overlay {
  position: fixed;
  top: var(--lb-top, 0px);
  left: var(--lb-left, 0px);
  width: var(--lb-vw, 100vw);
  height: var(--lb-vh, 100dvh);
  transform: scale(var(--lb-inv-sx, 1), var(--lb-inv-sy, 1));
  transform-origin: 0 0;
  z-index: 2147483000;
  background: var(--lb-backdrop, rgba(5, 9, 18, 0.72));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px))
    max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  overflow: hidden;
  animation: lb-fade-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lb-overlay[data-mode="compact"] {
  padding: 0;
  align-items: stretch;
  justify-content: stretch;
}

/* rev4 冻结桌面上限：max 820px × 80dvh */
.lb-shell {
  width: min(820px, 100%);
  height: min(760px, 80dvh, 100%);
  max-width: 100%;
  max-height: 100%;
  background: var(--lb-surface, #111622);
  color: var(--lb-text, #f1f5f9);
  border: 1px solid var(--lb-border, #334155);
  border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  animation: lb-rise-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lb-overlay[data-mode="compact"] .lb-shell {
  width: 100%;
  height: 100%;
  border-radius: 0;
  border: none;
  box-shadow: none;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  padding-left: env(safe-area-inset-left, 0px);
  padding-right: env(safe-area-inset-right, 0px);
}

:host([data-reduced-motion="1"]) .lb-overlay,
:host([data-reduced-motion="1"]) .lb-shell,
:host([data-reduced-motion="1"]) .lb-dialog,
:host([data-reduced-motion="1"]) * {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .lb-overlay,
  .lb-shell,
  .lb-dialog,
  * {
    animation: none !important;
    transition: none !important;
  }
}

@keyframes lb-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes lb-rise-in {
  from { opacity: 0; transform: translateY(8px) scale(0.99); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Header */
.lb-header {
  flex-shrink: 0;
  min-height: 54px;
  padding: 6px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
}

.lb-overlay[data-narrow="1"] .lb-header {
  padding: 6px 8px;
  gap: 6px;
}

.lb-overlay[data-narrow="1"] .lb-ver,
.lb-overlay[data-narrow="1"] .lb-desktop-only,
.lb-overlay[data-mode="compact"] .lb-desktop-only {
  display: none;
}

.lb-overlay[data-narrow="1"] .lb-header-actions .lb-btn {
  padding: 0 10px;
  font-size: 12.5px;
}

.lb-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.lb-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--lb-text);
  white-space: nowrap;
}

.lb-ver {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--lb-accent-soft);
  color: var(--lb-accent);
}

.lb-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Tabs */
.lb-tabs {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-surface);
}

.lb-tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--lb-muted);
  min-height: 46px;
  padding: 0 6px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transition: color 140ms ease, background 140ms ease;
}

.lb-tab:hover {
  color: var(--lb-text);
  background: var(--lb-card-alt);
}

.lb-tab[aria-selected="true"] {
  color: var(--lb-accent);
}

.lb-tab[aria-selected="true"]:hover {
  color: var(--lb-accent);
  background: var(--lb-card-alt);
}

.lb-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  left: 16%;
  right: 16%;
  bottom: 0;
  height: 2.5px;
  border-radius: 2px 2px 0 0;
  background: var(--lb-accent);
}

/* Scroll body */
.lb-body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lb-tabpanel {
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lb-overlay[data-mode="compact"] .lb-body {
  padding: 12px;
  gap: 12px;
}

/* Footer */
.lb-footer {
  flex-shrink: 0;
  min-height: 36px;
  padding: 6px 14px;
  border-top: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-muted);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-overlay[data-short="1"] .lb-footer {
  display: none;
}

/* Cards */
.lb-card {
  min-width: 0;
  max-width: 100%;
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-card-head {
  min-width: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lb-card-head > div {
  min-width: 0;
  flex: 1 1 200px;
}

.lb-card-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-card-desc {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--lb-muted);
  line-height: 1.5;
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Metrics grid */
.lb-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  min-width: 0;
}

.lb-metric {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.lb-metric-label {
  font-size: 11.5px;
  color: var(--lb-muted);
  overflow-wrap: anywhere;
}

.lb-metric-val {
  font-size: 16px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-metric-sub {
  font-size: 11.5px;
  color: var(--lb-text-2);
  overflow-wrap: anywhere;
}

/* Banners */
.lb-banner {
  min-width: 0;
  max-width: 100%;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12.5px;
  line-height: 1.5;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text-2);
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-banner[data-tone="info"] {
  background: var(--lb-accent-soft);
  border-color: var(--lb-accent);
  color: var(--lb-text);
}

.lb-banner[data-tone="success"] {
  background: var(--lb-success-soft);
  border-color: var(--lb-success);
  color: var(--lb-text);
}

.lb-banner[data-tone="warn"] {
  background: var(--lb-warn-soft);
  border-color: var(--lb-warn);
  color: var(--lb-text);
}

.lb-banner[data-tone="danger"] {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-text);
}

.lb-banner-title {
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
}

/* Badges */
.lb-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text-2);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-badge[data-tone="accent"] {
  background: var(--lb-accent-soft);
  border-color: transparent;
  color: var(--lb-accent);
}

.lb-badge[data-tone="success"] {
  background: var(--lb-success-soft);
  border-color: transparent;
  color: var(--lb-success);
}

.lb-badge[data-tone="warn"] {
  background: var(--lb-warn-soft);
  border-color: transparent;
  color: var(--lb-warn);
}

.lb-badge[data-tone="danger"] {
  background: var(--lb-danger-soft);
  border-color: transparent;
  color: var(--lb-danger);
}

/* Controls — strict >= 44px touch target */
.lb-btn {
  appearance: none;
  min-height: 44px;
  min-width: 44px;
  max-width: 100%;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  transition: background 120ms ease, border-color 120ms ease, opacity 120ms ease;
}

.lb-btn:not([data-variant="primary"]):not([data-variant="danger"]):not([data-variant="ghost"]):hover:not(:disabled) {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
  color: var(--lb-text);
}

.lb-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.lb-btn[data-variant="primary"] {
  background: var(--lb-accent);
  border-color: var(--lb-accent);
  color: var(--lb-accent-text);
}

.lb-btn[data-variant="primary"]:hover:not(:disabled),
.lb-btn[data-variant="primary"]:active:not(:disabled) {
  background: var(--lb-accent-hover, var(--lb-accent));
  border-color: var(--lb-accent-hover, var(--lb-accent));
  color: var(--lb-accent-text);
}

.lb-btn[data-variant="danger"] {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-danger);
}

.lb-btn[data-variant="danger"]:hover:not(:disabled),
.lb-btn[data-variant="danger"]:active:not(:disabled) {
  background: var(--lb-danger-soft);
  border-color: var(--lb-danger);
  color: var(--lb-text);
}

.lb-btn[data-variant="ghost"] {
  background: transparent;
  border-color: transparent;
}

.lb-btn[data-variant="ghost"]:hover:not(:disabled) {
  background: var(--lb-card-alt);
  border-color: var(--lb-border);
}

.lb-btn[data-applied="1"] {
  background: var(--lb-success-soft);
  border-color: var(--lb-success);
  color: var(--lb-success);
}

/* Health hero & disclosure details (v0.5 OverviewTab) */
.lb-health-hero {
  border-radius: 12px;
  padding: 12px 14px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.lb-health-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 200px;
}

.lb-health-pill {
  min-width: 72px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  color: var(--lb-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lb-details {
  margin-top: 2px;
}

.lb-details summary {
  cursor: pointer;
  min-height: 44px;
  padding: 6px 2px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lb-accent);
  user-select: none;
  box-sizing: border-box;
}

.lb-details-body {
  margin-top: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--lb-card);
  border: 1px dashed var(--lb-border);
  font-size: 12px;
  color: var(--lb-text-2);
  line-height: 1.5;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-adv-box {
  background: var(--lb-card);
  border: 1px solid var(--lb-border);
  border-radius: 12px;
  overflow: hidden;
}

.lb-adv-box > summary {
  min-height: 48px;
  padding: 12px 16px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  color: var(--lb-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-adv-content {
  padding: 12px 16px 14px;
  border-top: 1px solid var(--lb-border);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-btn:focus-visible,
.lb-tab:focus-visible,
.lb-input:focus-visible,
.lb-select:focus-visible,
.lb-switch:focus-visible,
.lb-seg-btn:focus-visible,
.lb-dialog-title:focus-visible {
  outline: 2px solid var(--lb-accent);
  outline-offset: 2px;
}

/* Toggle switch (>=44px tap wrapper) */
.lb-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  min-width: 0;
}

.lb-switch-row > div {
  min-width: 0;
  flex: 1 1 auto;
}

.lb-switch {
  appearance: none;
  position: relative;
  min-width: 52px;
  min-height: 44px;
  padding: 9px 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lb-switch:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.lb-switch-track {
  width: 46px;
  height: 26px;
  border-radius: 999px;
  background: var(--lb-switch-track-off, var(--lb-border));
  position: relative;
  transition: background 150ms ease;
}

.lb-switch[aria-checked="true"] .lb-switch-track {
  background: var(--lb-accent);
}

.lb-switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--lb-switch-thumb-off, #ffffff);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 150ms ease, background 150ms ease;
}

.lb-switch[aria-checked="true"] .lb-switch-thumb {
  background: var(--lb-switch-thumb-on, var(--lb-accent-text, #062033));
  transform: translateX(20px);
}

.lb-btn[aria-disabled="true"],
.lb-switch[aria-disabled="true"],
.lb-seg-btn[aria-disabled="true"],
.lb-preset-card[aria-disabled="true"] {
  opacity: 0.52;
  cursor: wait;
}

/* Inputs & Form Grid */
.lb-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  min-width: 0;
}

.lb-overlay[data-mode="compact"] .lb-form-grid {
  grid-template-columns: minmax(0, 1fr);
}

.lb-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
}

.lb-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--lb-text-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}

.lb-hint {
  font-size: 11.5px;
  color: var(--lb-muted);
  font-weight: 400;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-input,
.lb-select {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-input);
  color: var(--lb-text);
  font-size: 14px;
  font-family: inherit;
}

.lb-select:disabled,
.lb-input:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.lb-input[aria-invalid="true"] {
  border-color: var(--lb-danger);
}

.lb-toolbar {
  display: flex;
  align-items: stretch;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}

.lb-toolbar > .lb-input {
  flex: 1 1 200px;
}

/* Segmented control */
.lb-seg {
  display: inline-flex;
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 2px;
  gap: 2px;
  max-width: 100%;
  flex-wrap: wrap;
}

.lb-seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--lb-muted);
  min-height: 44px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.lb-seg-btn[aria-pressed="true"] {
  background: var(--lb-accent-soft);
  color: var(--lb-accent);
}

/* Rows / Lists */
.lb-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.lb-row {
  min-width: 0;
  max-width: 100%;
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.lb-row-main {
  flex: 1 1 200px;
  min-width: 0;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lb-row-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
  max-width: 100%;
}

.lb-row-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--lb-text);
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.lb-row-key {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-all;
}

.lb-row-snippet {
  font-size: 12.5px;
  color: var(--lb-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.lb-row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

/* Pagination */
.lb-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-pager-info {
  font-size: 12.5px;
  color: var(--lb-muted);
}

/* Typography Preview */
.lb-preview-box {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 10px;
  padding: 14px 16px;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* M1a 性能档位、模块健康条与高对比无障碍增强 */
.lb-preset-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.lb-overlay[data-narrow="1"] .lb-preset-grid {
  grid-template-columns: minmax(0, 1fr);
}

.lb-preset-card {
  appearance: none;
  text-align: left;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  color: var(--lb-text);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-family: inherit;
  transition: border-color 120ms ease, background 120ms ease;
}

.lb-preset-card:hover:not(:disabled) {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
}

.lb-preset-card[aria-pressed="true"] {
  border-color: var(--lb-accent);
  background: var(--lb-accent-soft);
  box-shadow: inset 0 0 0 1px var(--lb-accent);
}

.lb-preset-card:focus-visible {
  outline: 2px solid var(--lb-accent);
  outline-offset: 2px;
}

.lb-preset-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--lb-text);
}

.lb-preset-sub {
  font-size: 11.5px;
  color: var(--lb-text-2);
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.lb-mod-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
  min-width: 0;
}

.lb-mod-pill {
  background: var(--lb-card-alt);
  border: 1px solid var(--lb-border);
  border-radius: 8px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.lb-divider {
  height: 1px;
  background: var(--lb-border);
  opacity: 0.45;
  margin: 2px 0;
}

:host([data-theme-mode="high-contrast"]) .lb-btn:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-tab:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-input:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-select:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-switch:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-seg-btn:focus-visible,
:host([data-theme-mode="high-contrast"]) .lb-preset-card:focus-visible {
  outline: 3px solid var(--lb-accent);
  outline-offset: 2px;
}

@media (forced-colors: active) {
  .lb-shell,
  .lb-card,
  .lb-btn,
  .lb-preset-card,
  .lb-seg,
  .lb-badge,
  .lb-banner {
    forced-color-adjust: auto;
    border: 1px solid ButtonText;
  }
  .lb-btn:focus-visible,
  .lb-preset-card:focus-visible,
  .lb-tab:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}

/* Secondary modal (Confirm / Hide Preview) — relative to .lb-overlay single coordinate system */
.lb-dialog-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 50;
  background: rgba(3, 6, 14, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(12px, env(safe-area-inset-top, 0px)) max(12px, env(safe-area-inset-right, 0px))
    max(12px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  overflow: hidden;
}

.lb-dialog {
  width: min(560px, 100%);
  max-width: 100%;
  max-height: 100%;
  background: var(--lb-surface);
  color: var(--lb-text);
  border: 1px solid var(--lb-border);
  border-radius: 14px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  animation: lb-rise-in 150ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* 低高度视口（含软键盘弹出 <= 440px）：切整框单滚动，保留四向安全区，绝不裁切确认/取消按钮 */
.lb-overlay[data-short="1"] .lb-dialog-backdrop {
  align-items: flex-start;
  padding: max(6px, env(safe-area-inset-top, 0px)) max(6px, env(safe-area-inset-right, 0px))
    max(6px, env(safe-area-inset-bottom, 0px)) max(6px, env(safe-area-inset-left, 0px));
}

.lb-overlay[data-short="1"] .lb-dialog {
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.lb-overlay[data-short="1"] .lb-dialog-body {
  overflow-y: visible;
  flex: 0 0 auto;
}

.lb-dialog-head {
  flex-shrink: 0;
  padding: 12px 16px;
  border-bottom: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.lb-dialog-head > div {
  min-width: 0;
  flex: 1 1 auto;
}

.lb-dialog-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--lb-text);
  overflow-wrap: anywhere;
  word-break: break-word;
  outline: none;
}

.lb-dialog-body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lb-dialog-foot {
  flex-shrink: 0;
  padding: 12px 16px;
  border-top: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.lb-dialog-btns {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

.lb-check-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--lb-border);
  background: var(--lb-card-alt);
  cursor: pointer;
  min-height: 44px;
  min-width: 0;
  max-width: 100%;
}

.lb-check-row input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-top: 2px;
  accent-color: var(--lb-accent);
  flex-shrink: 0;
}

.lb-empty {
  text-align: center;
  padding: 24px 12px;
  color: var(--lb-muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.lb-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
`;
