import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  FontId,
  LightBoatBusinessActions,
  LocalFontSummary,
  TypographyState,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS } from '../../types/contract';
import {
  formatAccountStatus,
  formatBytes,
  formatError,
  formatFontStatus,
} from '../copy';

export interface TypographyTabProps {
  readonly state: TypographyState;
  readonly actions: LightBoatBusinessActions;
  readonly onRequestDeleteFont: (font: LocalFontSummary) => void;
}

export function TypographyTab(props: TypographyTabProps) {
  const { state, actions, onRequestDeleteFont } = props;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sizeInput, setSizeInput] = useState(state.fontSizePx !== null ? String(state.fontSizePx) : '');
  const [lhInput, setLhInput] = useState(state.lineHeight !== null ? String(state.lineHeight) : '');
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [lhError, setLhError] = useState<string | null>(null);
  const [styleError, setStyleError] = useState<string | null>(null);
  const [precheckError, setPrecheckError] = useState<string | null>(null);
  const [busyToggle, setBusyToggle] = useState(false);

  const prevSizeRef = useRef(state.fontSizePx);
  const prevLhRef = useRef(state.lineHeight);
  const prevTxRef = useRef(state.txStatus);

  // 核心事务状态变化（如新上传或删除完成）自动清除局部准入提示，绝不让旧提示压过最新核心状态（P1-09）
  useEffect(() => {
    if (prevTxRef.current !== state.txStatus) {
      prevTxRef.current = state.txStatus;
      setPrecheckError(null);
    }
  }, [state.txStatus]);

  useEffect(() => {
    if (prevSizeRef.current !== state.fontSizePx) {
      prevSizeRef.current = state.fontSizePx;
      setSizeInput(state.fontSizePx !== null ? String(state.fontSizePx) : '');
      setSizeError(null);
    }
  }, [state.fontSizePx]);

  useEffect(() => {
    if (prevLhRef.current !== state.lineHeight) {
      prevLhRef.current = state.lineHeight;
      setLhInput(state.lineHeight !== null ? String(state.lineHeight) : '');
      setLhError(null);
    }
  }, [state.lineHeight]);

  const accountReady = state.account.status !== 'unknown';
  const appliedFont = state.fonts.find((f) => f.id === state.appliedFontId) ?? null;
  const requestedFont = state.fonts.find((f) => f.id === state.requestedFontId) ?? null;

  const commitFontSize = async (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      setSizeError(null);
      setStyleError(null);
      const res = await actions.setFontSizePx(null);
      if (!res.ok) setSizeError(formatError(res.error));
      return;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < LIGHTBOAT_LIMITS.fontSizeMinPx || num > LIGHTBOAT_LIMITS.fontSizeMaxPx) {
      setSizeError(`字号需在 ${LIGHTBOAT_LIMITS.fontSizeMinPx}–${LIGHTBOAT_LIMITS.fontSizeMaxPx} px 之间`);
      return;
    }
    setSizeError(null);
    setStyleError(null);
    const res = await actions.setFontSizePx(num);
    if (!res.ok) setSizeError(formatError(res.error));
  };

  const commitLineHeight = async (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      setLhError(null);
      setStyleError(null);
      const res = await actions.setLineHeight(null);
      if (!res.ok) setLhError(formatError(res.error));
      return;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < LIGHTBOAT_LIMITS.lineHeightMin || num > LIGHTBOAT_LIMITS.lineHeightMax) {
      setLhError(`行高需在 ${LIGHTBOAT_LIMITS.lineHeightMin}–${LIGHTBOAT_LIMITS.lineHeightMax} 之间`);
      return;
    }
    setLhError(null);
    setStyleError(null);
    const res = await actions.setLineHeight(num);
    if (!res.ok) setLhError(formatError(res.error));
  };

  const handleFileChange = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setPrecheckError(null);
    const res = await actions.uploadLocalFont(file);
    // 仅当核心因账户未就绪或忙态拒绝且未覆写 txStatus 时展示临时准入提示；其余失败统一由核心 txStatus 驱动
    if (!res.ok && (res.error.code === 'access_denied' || res.error.code === 'busy')) {
      setPrecheckError(`上传「${file.name}」未受理：${formatError(res.error)}`);
    }
  };

  const handleSelectFont = async (e: Event) => {
    const selectEl = e.currentTarget as HTMLSelectElement;
    const val = selectEl.value;
    setStyleError(null);
    const res = await actions.selectBodyFont(val ? (val as FontId) : null);
    if (!res.ok) {
      setStyleError(formatError(res.error));
      // 失败后将下拉值回滚到当前真实请求/生效值，避免 DOM 与状态分裂（P1-09）
      selectEl.value = state.requestedFontId ?? '';
    }
  };

  const statusTone =
    state.registrationStatus === 'registered'
      ? 'success'
      : state.registrationStatus === 'loading'
        ? 'accent'
        : state.registrationStatus === 'unselected'
          ? undefined
          : 'danger';

  // 合法 CSS font-family（严禁拼入 inherit，否则整条声明被浏览器丢弃，P1-09）
  const previewStyle: Record<string, string> = {};
  if (state.userEnabled && appliedFont) {
    previewStyle['fontFamily'] = `"${appliedFont.internalFamily}", system-ui, -apple-system, sans-serif`;
  }
  if (state.userEnabled && state.fontSizePx !== null) {
    previewStyle['fontSize'] = `${state.fontSizePx}px`;
  }
  if (state.userEnabled && state.lineHeight !== null) {
    previewStyle['lineHeight'] = String(state.lineHeight);
  }

  return (
    <>
      <section class="lb-card" aria-label="安心字体主控与排版">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">启用安心字体</h2>
            <p class="lb-card-desc">
              仅作用于通过安全白名单核验的普通正文段落，绝不覆盖全局按钮、代码、表格、SVG 或互动卡片。
            </p>
          </div>
          <button
            type="button"
            class="lb-switch"
            role="switch"
            aria-label="启用安心字体"
            aria-checked={state.userEnabled}
            disabled={busyToggle}
            onClick={async () => {
              if (busyToggle) return;
              setBusyToggle(true);
              setStyleError(null);
              const res = await actions.setTypographyEnabled(!state.userEnabled);
              if (!res.ok) setStyleError(formatError(res.error));
              setBusyToggle(false);
            }}
          >
            <span class="lb-switch-track">
              <span class="lb-switch-thumb" />
            </span>
          </button>
        </div>

        <div class="lb-row-top">
          <span class="lb-badge lb-num" data-tone="accent">
            已应用段落 {state.appliedParagraphCount}
          </span>
          <span class="lb-badge lb-num">安全跳过楼层 {state.skippedMessageCount}</span>
          <span class="lb-badge" data-tone={statusTone}>
            {formatFontStatus(state.registrationStatus)}
          </span>
        </div>

        <div class="lb-field">
          <label class="lb-label" for="lb-body-font">
            <span>正文字体（本机上传）</span>
            <span class="lb-hint">
              当前生效：{state.userEnabled && appliedFont ? appliedFont.displayName : '跟随主题'}
            </span>
          </label>
          <select
            id="lb-body-font"
            class="lb-select"
            value={state.requestedFontId ?? ''}
            disabled={!accountReady || !state.userEnabled}
            onChange={(e) => void handleSelectFont(e)}
          >
            <option value="">跟随主题</option>
            {state.fonts.map((font) => (
              <option key={font.id} value={font.id}>
                {font.displayName} ({font.format.toUpperCase()} · {formatBytes(font.sizeBytes)})
              </option>
            ))}
          </select>
          {!state.userEnabled ? (
            <span class="lb-hint">请先开启上方「启用安心字体」开关，再选择正文字体。</span>
          ) : null}
        </div>

        {state.registrationError ? (
          <div class="lb-banner" data-tone="danger">
            <span class="lb-banner-title">
              {appliedFont && requestedFont && appliedFont.id !== requestedFont.id
                ? `切换至「${requestedFont.displayName}」失败，当前仍保持「${appliedFont.displayName}」生效`
                : '字体注册未完成'}
            </span>
            <span>{formatError(state.registrationError)}</span>
          </div>
        ) : null}

        {styleError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            <span class="lb-banner-title">排版操作未成功</span>
            <span>{styleError}</span>
          </div>
        ) : null}

        <div class="lb-form-grid">
          <div class="lb-field">
            <label class="lb-label" for="lb-font-size">
              <span>正文字号 (px)</span>
              <span class="lb-hint lb-num">
                {LIGHTBOAT_LIMITS.fontSizeMinPx}–{LIGHTBOAT_LIMITS.fontSizeMaxPx}，留空跟随主题
              </span>
            </label>
            <input
              id="lb-font-size"
              type="number"
              inputMode="decimal"
              min={LIGHTBOAT_LIMITS.fontSizeMinPx}
              max={LIGHTBOAT_LIMITS.fontSizeMaxPx}
              step="0.5"
              class="lb-input lb-num"
              placeholder="跟随主题"
              value={sizeInput}
              aria-invalid={sizeError !== null}
              onInput={(e) => setSizeInput((e.currentTarget as HTMLInputElement).value)}
              onBlur={() => void commitFontSize(sizeInput)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void commitFontSize(sizeInput);
              }}
            />
            {sizeError ? (
              <span class="lb-hint" style={{ color: 'var(--lb-danger)' }}>
                {sizeError}
              </span>
            ) : null}
          </div>

          <div class="lb-field">
            <label class="lb-label" for="lb-line-height">
              <span>正文行高 (倍)</span>
              <span class="lb-hint lb-num">
                {LIGHTBOAT_LIMITS.lineHeightMin}–{LIGHTBOAT_LIMITS.lineHeightMax}，留空跟随主题
              </span>
            </label>
            <input
              id="lb-line-height"
              type="number"
              inputMode="decimal"
              min={LIGHTBOAT_LIMITS.lineHeightMin}
              max={LIGHTBOAT_LIMITS.lineHeightMax}
              step="0.05"
              class="lb-input lb-num"
              placeholder="跟随主题"
              value={lhInput}
              aria-invalid={lhError !== null}
              onInput={(e) => setLhInput((e.currentTarget as HTMLInputElement).value)}
              onBlur={() => void commitLineHeight(lhInput)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void commitLineHeight(lhInput);
              }}
            />
            {lhError ? (
              <span class="lb-hint" style={{ color: 'var(--lb-danger)' }}>
                {lhError}
              </span>
            ) : null}
          </div>
        </div>

        <div class="lb-field">
          <div class="lb-label">
            <span>纯文本样例预览</span>
            <button
              type="button"
              class="lb-btn"
              onClick={async () => {
                setStyleError(null);
                const res = await actions.resetTypographyStyle();
                if (!res.ok) setStyleError(formatError(res.error));
              }}
            >
              重置排版
            </button>
          </div>
          <div class="lb-preview-box" style={previewStyle}>
            {state.previewText}
          </div>
        </div>
      </section>

      <section id="lb-font-library" class="lb-card" aria-label="本机字体库">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">本机字体库（仅存当前账户分区）</h2>
            <p class="lb-card-desc">
              支持 {LIGHTBOAT_LIMITS.fontAllowedExtensions.join(' / ')}，单文件上限 30 MiB，按需注册、关闭即撤引用。
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={LIGHTBOAT_LIMITS.fontAllowedExtensions.join(',')}
              class="lb-sr-only"
              tabIndex={-1}
              onChange={(e) => void handleFileChange(e)}
            />
            <button
              type="button"
              class="lb-btn"
              data-variant="primary"
              disabled={!accountReady || state.txStatus.status === 'uploading' || state.txStatus.status === 'deleting'}
              onClick={() => fileInputRef.current?.click()}
            >
              {state.txStatus.status === 'uploading' ? '上传校验中…' : '上传本地字体'}
            </button>
          </div>
        </div>

        {!accountReady ? (
          <div class="lb-banner" data-tone="warn">
            {formatAccountStatus(state.account)}
          </div>
        ) : null}

        {precheckError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            <span class="lb-banner-title">字体库操作未受理</span>
            <span>{precheckError}</span>
          </div>
        ) : state.txStatus.status === 'failed' ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            <span class="lb-banner-title">
              {state.txStatus.action === 'upload' ? '上传字体失败' : '删除字体失败'}
            </span>
            <span>{formatError(state.txStatus.error)}</span>
          </div>
        ) : state.txStatus.status === 'succeeded' ? (
          <div class="lb-banner" data-tone="success">
            {state.txStatus.action === 'upload'
              ? '字体已通过校验并写入本机字体库，开启「启用安心字体」后即可在上方下拉中选择使用。'
              : '已从本机字体库删除该字体。'}
          </div>
        ) : null}

        {state.fonts.length === 0 ? (
          <div class="lb-empty">当前账户尚未上传本机字体文件。</div>
        ) : (
          <div class="lb-list" role="list">
            {state.fonts.map((font) => (
              <div key={font.id} class="lb-row" role="listitem">
                <div class="lb-row-main">
                  <div class="lb-row-top">
                    <span class="lb-row-name">{font.displayName}</span>
                    <span class="lb-badge">{font.format.toUpperCase()}</span>
                    <span class="lb-badge lb-num">{formatBytes(font.sizeBytes)}</span>
                    {state.appliedFontId === font.id && state.userEnabled ? (
                      <span class="lb-badge" data-tone="success">
                        当前生效
                      </span>
                    ) : null}
                  </div>
                </div>
                <div class="lb-row-actions">
                  <button
                    type="button"
                    class="lb-btn"
                    data-variant="danger"
                    disabled={!accountReady || state.txStatus.status === 'deleting'}
                    onClick={() => onRequestDeleteFont(font)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
