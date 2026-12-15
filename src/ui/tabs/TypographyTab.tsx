import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  FontBinding,
  FontId,
  InstanceGeneration,
  LightBoatBusinessActions,
  LocalFontSummary,
  ReadingPreset,
  TypographyLayers,
  TypographyState,
} from '../../types/contract';
import { LIGHTBOAT_LIMITS } from '../../types/contract';
import {
  formatAccountStatus,
  formatBytes,
  formatError,
  formatFontStatus,
  formatGlyphEvidence,
  formatReadingPreset,
} from '../copy';

export interface TypographyTabProps {
  readonly state: TypographyState;
  readonly instanceGeneration: InstanceGeneration;
  readonly getActions: () => LightBoatBusinessActions | null;
  readonly onRequestDeleteFont: (font: LocalFontSummary, boundInLayers: boolean) => void;
}

const READING_PRESETS: readonly { readonly id: ReadingPreset; readonly desc: string }[] = [
  { id: 'default', desc: '撤除阅读调整，恢复宿主默认' },
  { id: 'novel', desc: '段距 1.2em · 首行缩进 · 宽 720px' },
  { id: 'soft_eye', desc: '段距 1.45em · 宽 680px（不改宿主配色）' },
  { id: 'compact_mobile', desc: '段距 0.55em · 紧凑手机排布' },
];

function encodeBinding(b: FontBinding | null): string {
  if (!b) return '';
  if (b.kind === 'system') return `system:${b.stack}`;
  return `local:${b.id}`;
}

function decodeBinding(raw: string, allowNull: boolean): FontBinding | null {
  if (!raw && allowNull) return null;
  if (raw === 'system:sans' || raw === 'system:serif' || raw === 'system:mono') {
    return { kind: 'system', stack: raw.slice(7) as 'sans' | 'serif' | 'mono' };
  }
  if (raw.startsWith('local:')) {
    return { kind: 'local', id: raw.slice(6) as FontId };
  }
  return allowNull ? null : { kind: 'system', stack: 'sans' };
}

function cloneLayers(l: TypographyLayers): TypographyLayers {
  return {
    global: { enabled: l.global.enabled, font: { ...l.global.font } },
    body: { enabled: l.body.enabled, font: l.body.font ? { ...l.body.font } : null },
    dialogue: { enabled: l.dialogue.enabled, font: { ...l.dialogue.font }, bold: l.dialogue.bold },
    unicode: {
      enabled: l.unicode.enabled,
      cjk: { ...l.unicode.cjk },
      latin: { ...l.unicode.latin },
      digits: { ...l.unicode.digits },
    },
    custom: {
      enabled: l.custom.enabled,
      font: { ...l.custom.font },
      open: l.custom.open,
      close: l.custom.close,
    },
  };
}

function isFontBoundInLayers(layers: TypographyLayers, fontId: FontId): boolean {
  const bindings: Array<FontBinding | null> = [
    layers.global.font,
    layers.body.font,
    layers.dialogue.font,
    layers.unicode.cjk,
    layers.unicode.latin,
    layers.unicode.digits,
    layers.custom.font,
  ];
  return bindings.some((b) => b !== null && b.kind === 'local' && b.id === fontId);
}

export function TypographyTab(props: TypographyTabProps) {
  const { state, instanceGeneration, getActions, onRequestDeleteFont } = props;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const getActionsRef = useRef(getActions);
  const genRef = useRef(instanceGeneration);
  const mountedRef = useRef(true);
  getActionsRef.current = getActions;
  genRef.current = instanceGeneration;

  const [sizeInput, setSizeInput] = useState(state.fontSizePx !== null ? String(state.fontSizePx) : '');
  const [lhInput, setLhInput] = useState(state.lineHeight !== null ? String(state.lineHeight) : '');
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [lhError, setLhError] = useState<string | null>(null);
  const [styleError, setStyleError] = useState<string | null>(null);
  const [layerError, setLayerError] = useState<string | null>(null);
  const [layerBusy, setLayerBusy] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [precheckError, setPrecheckError] = useState<string | null>(null);
  const [busyToggle, setBusyToggle] = useState(false);

  const [customOpenDraft, setCustomOpenDraft] = useState(state.layers.custom.open);
  const [customCloseDraft, setCustomCloseDraft] = useState(state.layers.custom.close);
  const [gapDraft, setGapDraft] = useState(state.reading.gapEm !== null ? String(state.reading.gapEm) : '');
  const [maxWidthDraft, setMaxWidthDraft] = useState(
    state.reading.maxWidthPx !== null ? String(state.reading.maxWidthPx) : '',
  );

  const prevSizeRef = useRef(state.fontSizePx);
  const prevLhRef = useRef(state.lineHeight);
  const prevTxRef = useRef(state.txStatus);
  const prevCustomRef = useRef(`${state.layers.custom.open}\0${state.layers.custom.close}`);
  const prevReadingRef = useRef(`${state.reading.gapEm}\0${state.reading.maxWidthPx}`);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 实例代次变更时清掉本地残留错误草稿
  useEffect(() => {
    setStyleError(null);
    setLayerError(null);
    setReadingError(null);
    setPrecheckError(null);
  }, [instanceGeneration]);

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

  useEffect(() => {
    const sig = `${state.layers.custom.open}\0${state.layers.custom.close}`;
    if (prevCustomRef.current !== sig) {
      prevCustomRef.current = sig;
      setCustomOpenDraft(state.layers.custom.open);
      setCustomCloseDraft(state.layers.custom.close);
    }
  }, [state.layers.custom.open, state.layers.custom.close]);

  useEffect(() => {
    const sig = `${state.reading.gapEm}\0${state.reading.maxWidthPx}`;
    if (prevReadingRef.current !== sig) {
      prevReadingRef.current = sig;
      setGapDraft(state.reading.gapEm !== null ? String(state.reading.gapEm) : '');
      setMaxWidthDraft(state.reading.maxWidthPx !== null ? String(state.reading.maxWidthPx) : '');
    }
  }, [state.reading.gapEm, state.reading.maxWidthPx]);

  const accountReady = state.account.status !== 'unknown';
  const appliedFont = state.fonts.find((f) => f.id === state.appliedFontId) ?? null;
  const requestedFont = state.fonts.find((f) => f.id === state.requestedFontId) ?? null;

  const commitFontSize = async (raw: string) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    const trimmed = raw.trim();
    if (trimmed === '') {
      setSizeError(null);
      setStyleError(null);
      const res = await acts.setFontSizePx(null);
      if (!mountedRef.current) return;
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
    const res = await acts.setFontSizePx(num);
    if (!mountedRef.current) return;
    if (!res.ok) setSizeError(formatError(res.error));
  };

  const commitLineHeight = async (raw: string) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    const trimmed = raw.trim();
    if (trimmed === '') {
      setLhError(null);
      setStyleError(null);
      const res = await acts.setLineHeight(null);
      if (!mountedRef.current) return;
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
    const res = await acts.setLineHeight(num);
    if (!mountedRef.current) return;
    if (!res.ok) setLhError(formatError(res.error));
  };

  const handleFileChange = async (e: Event) => {
    const acts = getActionsRef.current();
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !acts) return;
    setPrecheckError(null);
    const res = await acts.uploadLocalFont(file);
    if (!mountedRef.current) return;
    // 仅当核心因账户未就绪或忙态拒绝且未覆写 txStatus 时展示临时准入提示；其余失败统一由核心 txStatus 驱动
    if (!res.ok && (res.error.code === 'access_denied' || res.error.code === 'busy')) {
      setPrecheckError(`上传「${file.name}」未受理：${formatError(res.error)}`);
    }
  };

  const handleSelectFont = async (e: Event) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    const selectEl = e.currentTarget as HTMLSelectElement;
    const val = selectEl.value;
    setStyleError(null);
    const res = await acts.selectBodyFont(val ? (val as FontId) : null);
    if (!mountedRef.current) return;
    if (!res.ok) {
      setStyleError(formatError(res.error));
      // 失败后将下拉值回滚到当前真实请求/生效值，避免 DOM 与状态分裂（P1-09）
      selectEl.value = state.requestedFontId ?? '';
    }
  };

  const submitLayers = async (mutator: (draft: TypographyLayers) => TypographyLayers) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    const startGen = genRef.current;
    setLayerError(null);
    setLayerBusy(true);
    const next = mutator(cloneLayers(state.layers));
    const res = await acts.setTypographyLayers(next);
    if (!mountedRef.current || genRef.current !== startGen) return;
    setLayerBusy(false);
    if (!res.ok && res.error.code !== 'stale_expired') {
      setLayerError(
        res.error.code === 'invalid_input'
          ? '分层参数无效（自定义界定符两端需 1–16 个 Unicode 标点/符号，禁止 < > \\），已保留上一套生效配置。'
          : formatError(res.error),
      );
      setCustomOpenDraft(state.layers.custom.open);
      setCustomCloseDraft(state.layers.custom.close);
    }
  };

  const applyPreset = (preset: ReadingPreset) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setReadingError(null);
    const res = acts.setReadingPreset(preset);
    if (!res.ok) setReadingError(formatError(res.error));
  };

  const patchReading = (patch: Parameters<LightBoatBusinessActions['setReadingOptions']>[0]) => {
    const acts = getActionsRef.current();
    if (!acts) return;
    setReadingError(null);
    const res = acts.setReadingOptions(patch);
    if (!res.ok) {
      setReadingError(formatError(res.error));
      setGapDraft(state.reading.gapEm !== null ? String(state.reading.gapEm) : '');
      setMaxWidthDraft(state.reading.maxWidthPx !== null ? String(state.reading.maxWidthPx) : '');
    }
  };

  const commitGap = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      patchReading({ gapEm: null });
      return;
    }
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 0.4 || n > 2) {
      setReadingError('段落间距需在 0.4–2.0 em 之间，留空跟随宿主。');
      return;
    }
    patchReading({ gapEm: n });
  };

  const commitMaxWidth = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      patchReading({ maxWidthPx: null });
      return;
    }
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 560 || n > 960) {
      setReadingError('最大阅读宽需在 560–960 px 之间，留空跟随宿主。');
      return;
    }
    patchReading({ maxWidthPx: n });
  };

  const renderBindingOptions = (allowNull: boolean) => (
    <>
      {allowNull ? <option value="">跟随上方正文字体</option> : null}
      <option value="system:sans">系统无衬线 (Sans)</option>
      <option value="system:serif">系统衬线 (Serif)</option>
      <option value="system:mono">系统等宽 (Mono)</option>
      {state.fonts.map((f) => (
        <option key={f.id} value={`local:${f.id}`}>
          本地：{f.displayName} ({f.format.toUpperCase()})
        </option>
      ))}
    </>
  );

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
      {/* 1. 主控开关 + 原正文字体 + 字号行高 */}
      <section class="lb-card" aria-label="安心字体主控与排版">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">启用安心字体与沉浸排版</h2>
            <p class="lb-card-desc">
              仅作用于通过安全白名单核验的普通正文段落，绝不覆盖图标、代码、表格、SVG 或互动卡片；关闭后立即撤除高级层与阅读样式。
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
              const acts = getActionsRef.current();
              if (busyToggle || !acts) return;
              setBusyToggle(true);
              setStyleError(null);
              const res = await acts.setTypographyEnabled(!state.userEnabled);
              if (!mountedRef.current) return;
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
            正文样式段落 {state.appliedParagraphCount}
          </span>
          <span class="lb-badge lb-num">安全跳过楼层 {state.skippedMessageCount}</span>
          <span class="lb-badge" data-tone={statusTone}>
            {formatFontStatus(state.registrationStatus)}
          </span>
          <span class="lb-badge">字形证据：{formatGlyphEvidence(state.glyphEvidence)}</span>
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
            <span class="lb-hint">请先开启上方「启用安心字体」开关，再配置正文字体、五层排版与沉浸阅读。</span>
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
                const acts = getActionsRef.current();
                if (!acts) return;
                setStyleError(null);
                const res = await acts.resetTypographyStyle();
                if (!mountedRef.current) return;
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

      {/* 2. 5 层安全字体栈（本页内存状态） */}
      <section class="lb-card" aria-label="五层安全字体排版">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">五层安全字体栈（本页生效）</h2>
            <p class="lb-card-desc">
              L3 对话与 L5 自定义仅处理终态无选区的纯文本单段，流式生成、编辑、混排与互动卡自动保守退让，撤回零残留。
            </p>
          </div>
          {layerBusy ? <span class="lb-badge" data-tone="accent">应用中…</span> : null}
        </div>

        {layerError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            {layerError}
          </div>
        ) : null}

        <div class="lb-list" role="list">
          {/* L1 全局安全回退 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={state.layers.global.enabled}
                    disabled={!state.userEnabled || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        global: { ...d.global, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">L1 界面安全回退</span>
                </label>
                {state.layers.global.font.kind === 'local' ? (
                  <span class="lb-badge">证据：{formatGlyphEvidence(state.layerEvidence.global)}</span>
                ) : null}
              </div>
              <span class="lb-hint">仅匹配安全标题、作者名与合格正文，不替换全部界面或图标字体。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="L1 界面回退字体"
                class="lb-select"
                value={encodeBinding(state.layers.global.font)}
                disabled={!state.userEnabled || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({ ...d, global: { ...d.global, font: nextFont } }));
                }}
              >
                {renderBindingOptions(false)}
              </select>
            </div>
          </div>

          {/* L2 合格正文 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={state.layers.body.enabled}
                    disabled={!state.userEnabled || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        body: { ...d.body, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">L2 合格普通正文</span>
                </label>
                {state.layers.body.font?.kind === 'local' ? (
                  <span class="lb-badge">证据：{formatGlyphEvidence(state.layerEvidence.body)}</span>
                ) : null}
              </div>
              <span class="lb-hint">默认唯一开启层；字号与行高仅在正文层开启时生效。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="L2 正文字体绑定"
                class="lb-select"
                value={encodeBinding(state.layers.body.font)}
                disabled={!state.userEnabled || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, true);
                  void submitLayers((d) => ({ ...d, body: { ...d.body, font: nextFont } }));
                }}
              >
                {renderBindingOptions(true)}
              </select>
            </div>
          </div>

          {/* L3 对话引号 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={state.layers.dialogue.enabled}
                    disabled={!state.userEnabled || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        dialogue: { ...d.dialogue, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">L3 对话引号（“” ‘’ 「」 『』 «»）</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                  <input
                    type="checkbox"
                    checked={state.layers.dialogue.bold}
                    disabled={!state.userEnabled || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        dialogue: { ...d.dialogue, bold: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  加粗 (600)
                </label>
                {state.layers.dialogue.font.kind === 'local' ? (
                  <span class="lb-badge">证据：{formatGlyphEvidence(state.layerEvidence.dialogue)}</span>
                ) : null}
              </div>
              <span class="lb-hint">含界定符，不跨段不嵌套，单段超 16,384 字符或 96 处匹配自动退让。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="L3 对话引号字体"
                class="lb-select"
                value={encodeBinding(state.layers.dialogue.font)}
                disabled={!state.userEnabled || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({ ...d, dialogue: { ...d.dialogue, font: nextFont } }));
                }}
              >
                {renderBindingOptions(false)}
              </select>
            </div>
          </div>

          {/* L4 Unicode 多语种分槽 */}
          <div class="lb-row" role="listitem" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div class="lb-row-top">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={state.layers.unicode.enabled}
                  disabled={!state.userEnabled || layerBusy}
                  onChange={(e) =>
                    void submitLayers((d) => ({
                      ...d,
                      unicode: { ...d.unicode, enabled: (e.currentTarget as HTMLInputElement).checked },
                    }))
                  }
                />
                <span class="lb-row-name">L4 Unicode 多语种分字栈</span>
              </label>
              <span class="lb-hint">按 CJK / 拉丁 / 数字与标点优先于正文栈，零额外 DOM 切分。</span>
            </div>
            <div class="lb-form-grid" style={{ marginTop: '6px' }}>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-cjk">
                  <span>中文 CJK</span>
                  {state.layers.unicode.cjk.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.cjk)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-cjk"
                  class="lb-select"
                  value={encodeBinding(state.layers.unicode.cjk)}
                  disabled={!state.userEnabled || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, cjk: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false)}
                </select>
              </div>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-latin">
                  <span>拉丁 Latin</span>
                  {state.layers.unicode.latin.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.latin)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-latin"
                  class="lb-select"
                  value={encodeBinding(state.layers.unicode.latin)}
                  disabled={!state.userEnabled || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, latin: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false)}
                </select>
              </div>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-digits">
                  <span>数字与标点 Digits</span>
                  {state.layers.unicode.digits.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.digits)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-digits"
                  class="lb-select"
                  value={encodeBinding(state.layers.unicode.digits)}
                  disabled={!state.userEnabled || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, digits: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false)}
                </select>
              </div>
            </div>
          </div>

          {/* L5 自定义成对界定符 */}
          <div class="lb-row" role="listitem" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div class="lb-row-top">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={state.layers.custom.enabled}
                  disabled={!state.userEnabled || layerBusy}
                  onChange={(e) =>
                    void submitLayers((d) => ({
                      ...d,
                      custom: {
                        ...d.custom,
                        enabled: (e.currentTarget as HTMLInputElement).checked,
                        open: customOpenDraft,
                        close: customCloseDraft,
                      },
                    }))
                  }
                />
                <span class="lb-row-name">L5 自定义界定符（字面匹配，无正则）</span>
              </label>
              {state.layers.custom.font.kind === 'local' ? (
                <span class="lb-badge">证据：{formatGlyphEvidence(state.layerEvidence.custom)}</span>
              ) : null}
            </div>
            <div class="lb-toolbar" style={{ marginTop: '6px' }}>
              <input
                type="text"
                class="lb-input lb-num"
                aria-label="自定义起始界定符"
                placeholder="起始符（如 【 或 *）"
                maxLength={16}
                style={{ width: '110px', flex: '0 0 auto' }}
                value={customOpenDraft}
                disabled={!state.userEnabled || layerBusy}
                onInput={(e) => setCustomOpenDraft((e.currentTarget as HTMLInputElement).value)}
              />
              <input
                type="text"
                class="lb-input lb-num"
                aria-label="自定义结束界定符"
                placeholder="结束符（如 】 或 *）"
                maxLength={16}
                style={{ width: '110px', flex: '0 0 auto' }}
                value={customCloseDraft}
                disabled={!state.userEnabled || layerBusy}
                onInput={(e) => setCustomCloseDraft((e.currentTarget as HTMLInputElement).value)}
              />
              <select
                aria-label="L5 自定义界定符字体"
                class="lb-select"
                style={{ flex: '1 1 140px' }}
                value={encodeBinding(state.layers.custom.font)}
                disabled={!state.userEnabled || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({
                    ...d,
                    custom: { ...d.custom, font: nextFont, open: customOpenDraft, close: customCloseDraft },
                  }));
                }}
              >
                {renderBindingOptions(false)}
              </select>
              <button
                type="button"
                class="lb-btn"
                disabled={!state.userEnabled || layerBusy}
                onClick={() =>
                  void submitLayers((d) => ({
                    ...d,
                    custom: { ...d.custom, open: customOpenDraft, close: customCloseDraft },
                  }))
                }
              >
                应用界定符
              </button>
            </div>
            <span class="lb-hint">两端各 1–16 个 Unicode 标点或符号，禁止 &lt; &gt; \，同起点自定义优先于引号。</span>
          </div>
        </div>
      </section>

      {/* 3. 网文级沉浸阅读与细项微调 */}
      <section class="lb-card" aria-label="沉浸阅读模式与预设">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">沉浸阅读模式（本页生效）</h2>
            <p class="lb-card-desc">
              仅施加轻舟自有样式类，绝不删除宿主 DOM，也不覆盖宿主配色；关闭安心字体总开关即撤除。
            </p>
          </div>
          <span class="lb-badge" data-tone={state.reading.preset !== 'default' ? 'accent' : undefined}>
            基准预设：{formatReadingPreset(state.reading.preset)}
          </span>
        </div>

        {readingError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            {readingError}
          </div>
        ) : null}

        <div class="lb-toolbar" role="group" aria-label="沉浸阅读预设">
          {READING_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              class="lb-btn"
              data-variant={state.reading.preset === p.id ? 'primary' : undefined}
              aria-pressed={state.reading.preset === p.id}
              title={p.desc}
              disabled={!state.userEnabled}
              onClick={() => applyPreset(p.id)}
            >
              {formatReadingPreset(p.id)}
            </button>
          ))}
        </div>

        <div class="lb-form-grid">
          <div class="lb-field">
            <label class="lb-label" for="lb-reading-gap">
              <span>段落间距 (em)</span>
              <span class="lb-hint lb-num">0.4–2.0，留空跟随宿主</span>
            </label>
            <input
              id="lb-reading-gap"
              type="number"
              inputMode="decimal"
              min={0.4}
              max={2}
              step="0.05"
              class="lb-input lb-num"
              placeholder="跟随宿主"
              value={gapDraft}
              disabled={!state.userEnabled}
              onInput={(e) => setGapDraft((e.currentTarget as HTMLInputElement).value)}
              onBlur={() => commitGap(gapDraft)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitGap(gapDraft);
              }}
            />
          </div>

          <div class="lb-field">
            <label class="lb-label" for="lb-reading-width">
              <span>最大阅读宽 (px)</span>
              <span class="lb-hint lb-num">560–960，留空跟随宿主</span>
            </label>
            <input
              id="lb-reading-width"
              type="number"
              inputMode="numeric"
              min={560}
              max={960}
              step="10"
              class="lb-input lb-num"
              placeholder="跟随宿主"
              value={maxWidthDraft}
              disabled={!state.userEnabled}
              onInput={(e) => setMaxWidthDraft((e.currentTarget as HTMLInputElement).value)}
              onBlur={() => commitMaxWidth(maxWidthDraft)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitMaxWidth(maxWidthDraft);
              }}
            />
          </div>
        </div>

        <div class="lb-toolbar">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.reading.indent}
              disabled={!state.userEnabled}
              onChange={(e) => patchReading({ indent: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>首行缩进 2em</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.reading.compactAvatar}
              disabled={!state.userEnabled}
              onChange={(e) => patchReading({ compactAvatar: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>紧凑头像</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.reading.hideTimestamp}
              disabled={!state.userEnabled}
              onChange={(e) => patchReading({ hideTimestamp: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>隐藏非必要时间戳</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={state.reading.softBorder}
              disabled={!state.userEnabled}
              onChange={(e) => patchReading({ softBorder: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>弱化消息边框</span>
          </label>
        </div>
      </section>

      {/* 4. 本机字体库（保留 #lb-font-library 与既有回归不变量） */}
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
            {state.fonts.map((font) => {
              const boundInLayers = isFontBoundInLayers(state.layers, font.id);
              return (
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
                      {boundInLayers ? (
                        <span class="lb-badge" data-tone="accent">
                          分层已绑定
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
                      onClick={() => onRequestDeleteFont(font, boundInLayers)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
