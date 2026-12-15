import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  CoexistenceState,
  FontBinding,
  FontId,
  InstanceGeneration,
  LightBoatBusinessActions,
  LocalFontSummary,
  ProfileStatus,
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
  formatPeerCapability,
  formatPeerName,
  formatProfilePersistence,
  formatReadingPreset,
} from '../copy';

export interface TypographyTabProps {
  readonly state: TypographyState;
  readonly profileStatus: ProfileStatus;
  readonly coexistence: CoexistenceState;
  readonly instanceGeneration: InstanceGeneration;
  readonly getActions: () => LightBoatBusinessActions | null;
  readonly onRequestDeleteFont: (font: LocalFontSummary, boundInLayers: boolean) => void;
}

const READING_PRESETS: readonly { readonly id: ReadingPreset; readonly desc: string }[] = [
  { id: 'default', desc: '撤除阅读调整，恢复酒馆默认' },
  { id: 'novel', desc: '段距 1.2em · 首行缩进 · 宽 720px' },
  { id: 'soft_eye', desc: '段距 1.45em · 宽 680px（不改酒馆配色）' },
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
  const { state, profileStatus, coexistence, instanceGeneration, getActions, onRequestDeleteFont } = props;
  // 按 A6 接线规范 §1.5：编辑期望配置读 profileStatus.reading，绝不拿回退后的有效层整包覆盖缺失字体绑定
  const desiredLayers = profileStatus.reading.layers;
  const desiredReading = profileStatus.reading.options;
  const profileWritable = profileStatus.persistence !== 'readonly' && profileStatus.persistence !== 'conflict';
  const canEditReading = state.userEnabled && profileWritable;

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
  const [retryingSave, setRetryingSave] = useState(false);

  const [customOpenDraft, setCustomOpenDraft] = useState(desiredLayers.custom.open);
  const [customCloseDraft, setCustomCloseDraft] = useState(desiredLayers.custom.close);
  const [gapDraft, setGapDraft] = useState(desiredReading.gapEm !== null ? String(desiredReading.gapEm) : '');
  const [maxWidthDraft, setMaxWidthDraft] = useState(
    desiredReading.maxWidthPx !== null ? String(desiredReading.maxWidthPx) : '',
  );

  const prevSizeRef = useRef(state.fontSizePx);
  const prevLhRef = useRef(state.lineHeight);
  const prevTxRef = useRef(state.txStatus);
  const prevCustomRef = useRef(`${desiredLayers.custom.open}\0${desiredLayers.custom.close}`);
  const prevReadingRef = useRef(`${desiredReading.gapEm}\0${desiredReading.maxWidthPx}`);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setStyleError(null);
    setLayerError(null);
    setReadingError(null);
    setPrecheckError(null);
  }, [instanceGeneration]);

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
    const sig = `${desiredLayers.custom.open}\0${desiredLayers.custom.close}`;
    if (prevCustomRef.current !== sig) {
      prevCustomRef.current = sig;
      setCustomOpenDraft(desiredLayers.custom.open);
      setCustomCloseDraft(desiredLayers.custom.close);
    }
  }, [desiredLayers.custom.open, desiredLayers.custom.close]);

  useEffect(() => {
    const sig = `${desiredReading.gapEm}\0${desiredReading.maxWidthPx}`;
    if (prevReadingRef.current !== sig) {
      prevReadingRef.current = sig;
      setGapDraft(desiredReading.gapEm !== null ? String(desiredReading.gapEm) : '');
      setMaxWidthDraft(desiredReading.maxWidthPx !== null ? String(desiredReading.maxWidthPx) : '');
    }
  }, [desiredReading.gapEm, desiredReading.maxWidthPx]);

  const accountReady = state.account.status !== 'unknown';
  const appliedFont = state.fonts.find((f) => f.id === state.appliedFontId) ?? null;
  const requestedFont = state.fonts.find((f) => f.id === state.requestedFontId) ?? null;
  const persistenceInfo = formatProfilePersistence(profileStatus.persistence);

  const typoBlocked = (['typography', 'dialogue', 'reading'] as const)
    .map((cap) => (coexistence.blocked[cap] ? [cap, coexistence.blocked[cap]!] as const : null))
    .filter((x): x is readonly ['typography' | 'dialogue' | 'reading', NonNullable<CoexistenceState['blocked']['typography']>] => x !== null);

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
      selectEl.value = state.requestedFontId ?? '';
    }
  };

  const submitLayers = async (mutator: (draft: TypographyLayers) => TypographyLayers) => {
    if (!profileWritable) {
      setLayerError(persistenceInfo.detail);
      return;
    }
    const acts = getActionsRef.current();
    if (!acts) return;
    const startGen = genRef.current;
    setLayerError(null);
    setLayerBusy(true);
    const next = mutator(cloneLayers(desiredLayers));
    const res = await acts.setTypographyLayers(next);
    if (!mountedRef.current || genRef.current !== startGen) return;
    setLayerBusy(false);
    if (!res.ok && res.error.code !== 'stale_expired') {
      setLayerError(
        res.error.code === 'invalid_input'
          ? '自定义符号不符合要求（前后各填 1–16 个标点或符号，不能用 < > \\），已保留之前的设置。'
          : formatError(res.error),
      );
      setCustomOpenDraft(desiredLayers.custom.open);
      setCustomCloseDraft(desiredLayers.custom.close);
    }
  };

  const applyPreset = (preset: ReadingPreset) => {
    if (!profileWritable) {
      setReadingError(persistenceInfo.detail);
      return;
    }
    const acts = getActionsRef.current();
    if (!acts) return;
    setReadingError(null);
    const res = acts.setReadingPreset(preset);
    if (!res.ok) setReadingError(formatError(res.error));
  };

  const patchReading = (patch: Parameters<LightBoatBusinessActions['setReadingOptions']>[0]) => {
    if (!profileWritable) {
      setReadingError(persistenceInfo.detail);
      return;
    }
    const acts = getActionsRef.current();
    if (!acts) return;
    setReadingError(null);
    const res = acts.setReadingOptions(patch);
    if (!res.ok) {
      setReadingError(formatError(res.error));
      setGapDraft(desiredReading.gapEm !== null ? String(desiredReading.gapEm) : '');
      setMaxWidthDraft(desiredReading.maxWidthPx !== null ? String(desiredReading.maxWidthPx) : '');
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
      setReadingError('段落间距需在 0.4–2.0 em 之间，留空跟随酒馆。');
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
      setReadingError('最大阅读宽需在 560–960 px 之间，留空跟随酒馆。');
      return;
    }
    patchReading({ maxWidthPx: n });
  };

  const renderBindingOptions = (allowNull: boolean, current: FontBinding | null) => {
    const missingLocalId =
      current && current.kind === 'local' && !state.fonts.some((f) => f.id === current.id)
        ? current.id
        : null;
    return (
      <>
        {allowNull ? <option value="">跟随上方正文字体</option> : null}
        <option value="system:sans">系统无衬线</option>
        <option value="system:serif">系统衬线</option>
        <option value="system:mono">系统等宽</option>
        {missingLocalId ? (
          <option value={`local:${missingLocalId}`}>（已缺失的本地字体，当前使用备用）</option>
        ) : null}
        {state.fonts.map((f) => (
          <option key={f.id} value={`local:${f.id}`}>
            本地：{f.displayName} ({f.format.toUpperCase()})
          </option>
        ))}
      </>
    );
  };

  const statusTone =
    state.registrationStatus === 'registered'
      ? 'success'
      : state.registrationStatus === 'loading'
        ? 'accent'
        : state.registrationStatus === 'unselected'
          ? undefined
          : 'danger';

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
      {/* 1. 主控开关 + 持久化状态 + 原正文字体 + 字号行高 */}
      <section class="lb-card" aria-label="阅读排版与字体总开关">
        <div class="lb-switch-row">
          <div>
            <h2 class="lb-card-title">开启阅读排版与字体</h2>
            <p class="lb-card-desc">
              只改普通聊天文字，不会动图标、代码、表格或互动卡片。关闭后马上恢复原样，设置会按当前账户自动请求保存。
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
            已调整 {state.appliedParagraphCount} 段文字
          </span>
          <span class="lb-badge lb-num">安全跳过 {state.skippedMessageCount} 条</span>
          <span class="lb-badge" data-tone={statusTone}>
            {formatFontStatus(state.registrationStatus)}
          </span>
          <span class="lb-badge">字体状态：{formatGlyphEvidence(state.glyphEvidence)}</span>
          <span class="lb-badge" data-tone={persistenceInfo.tone}>
            保存：{persistenceInfo.label}
          </span>
        </div>

        <div
          class="lb-banner"
          data-tone={
            profileStatus.persistence === 'conflict'
              ? 'danger'
              : profileStatus.persistence === 'page_only' || profileStatus.persistence === 'readonly'
                ? 'warn'
                : 'success'
          }
        >
          <span>{persistenceInfo.detail}</span>
          {profileStatus.persistence === 'page_only' ? (
            <div class="lb-toolbar">
              <button
                type="button"
                class="lb-btn"
                disabled={retryingSave}
                onClick={async () => {
                  const acts = getActionsRef.current();
                  if (!acts || retryingSave) return;
                  setRetryingSave(true);
                  const res = await acts.retryProfileSave();
                  if (!mountedRef.current) return;
                  setRetryingSave(false);
                  if (!res.ok) setStyleError(formatError(res.error));
                }}
              >
                {retryingSave ? '正在重试…' : '重试保存'}
              </button>
            </div>
          ) : null}
        </div>

        {profileStatus.missingFont ? (
          <div class="lb-banner" data-tone="warn" role="status">
            部分已选的本地字体不可用，当前正使用备用字体（原绑定已保留；如需改用其他字体请在下方重新选择，重新上传文件会生成新编号，也需重新绑定）。
          </div>
        ) : null}

        {typoBlocked.length > 0 ? (
          <div class="lb-banner" data-tone="info" role="status">
            {typoBlocked
              .map(([cap, peer]) => `「${formatPeerCapability(cap)}」已由${formatPeerName(peer)}接管，轻舟已自动让开`)
              .join('；')}
          </div>
        ) : null}

        <div class="lb-field">
          <label class="lb-label" for="lb-body-font">
            <span>正文字体（我的字体）</span>
            <span class="lb-hint">
              当前生效：{state.userEnabled && appliedFont ? appliedFont.displayName : '跟随酒馆主题'}
            </span>
          </label>
          <select
            id="lb-body-font"
            class="lb-select"
            value={state.requestedFontId ?? ''}
            disabled={!accountReady || !state.userEnabled}
            onChange={(e) => void handleSelectFont(e)}
          >
            <option value="">跟随酒馆主题</option>
            {state.fonts.map((font) => (
              <option key={font.id} value={font.id}>
                {font.displayName} ({font.format.toUpperCase()} · {formatBytes(font.sizeBytes)})
              </option>
            ))}
          </select>
          {!state.userEnabled ? (
            <span class="lb-hint">请先打开上方总开关，再调整字体、分区字体和阅读预设。</span>
          ) : null}
        </div>

        {state.registrationError ? (
          <div class="lb-banner" data-tone="danger">
            <span class="lb-banner-title">
              {appliedFont && requestedFont && appliedFont.id !== requestedFont.id
                ? `切换到「${requestedFont.displayName}」失败，仍保留「${appliedFont.displayName}」`
                : '字体加载未成功'}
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
            <span>纯文字预览</span>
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

      {/* 2. 分区字体（按当前账户保存） */}
      <section class="lb-card" aria-label="分区字体设置">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">分区字体（按账户保存）</h2>
            <p class="lb-card-desc">
              对话与自定义符号字体只在消息生成完后生效；正在生成、编辑或带卡片的消息会自动跳过。
            </p>
          </div>
          {layerBusy ? <span class="lb-badge" data-tone="accent">应用中…</span> : null}
        </div>

        {!profileWritable ? (
          <div class="lb-banner" data-tone="warn" role="status">
            当前配置处于只读或冲突保护状态，分区字体编辑已禁用（不会改动页面排版，也不会覆盖原配置）。
          </div>
        ) : null}

        {layerError ? (
          <div class="lb-banner" data-tone="danger" role="alert">
            {layerError}
          </div>
        ) : null}

        <div class="lb-list" role="list">
          {/* 1. 标题与名字 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={desiredLayers.global.enabled}
                    disabled={!canEditReading || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        global: { ...d.global, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">标题与名字</span>
                </label>
                {desiredLayers.global.font.kind === 'local' ? (
                  <span class="lb-badge">状态：{formatGlyphEvidence(state.layerEvidence.global)}</span>
                ) : null}
              </div>
              <span class="lb-hint">只改标题、角色名和聊天文字，不改按钮和图标。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="标题与名字字体"
                class="lb-select"
                value={encodeBinding(desiredLayers.global.font)}
                disabled={!canEditReading || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({ ...d, global: { ...d.global, font: nextFont } }));
                }}
              >
                {renderBindingOptions(false, desiredLayers.global.font)}
              </select>
            </div>
          </div>

          {/* 2. 聊天正文 */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={desiredLayers.body.enabled}
                    disabled={!canEditReading || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        body: { ...d.body, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">聊天正文</span>
                </label>
                {desiredLayers.body.font?.kind === 'local' ? (
                  <span class="lb-badge">状态：{formatGlyphEvidence(state.layerEvidence.body)}</span>
                ) : null}
              </div>
              <span class="lb-hint">默认开启，字号和行高只在这里生效。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="聊天正文字体绑定"
                class="lb-select"
                value={encodeBinding(desiredLayers.body.font)}
                disabled={!canEditReading || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, true);
                  void submitLayers((d) => ({ ...d, body: { ...d.body, font: nextFont } }));
                }}
              >
                {renderBindingOptions(true, desiredLayers.body.font)}
              </select>
            </div>
          </div>

          {/* 3. 对话（引号内文字） */}
          <div class="lb-row" role="listitem">
            <div class="lb-row-main">
              <div class="lb-row-top">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={desiredLayers.dialogue.enabled}
                    disabled={!canEditReading || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        dialogue: { ...d.dialogue, enabled: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  <span class="lb-row-name">对话（引号内文字）</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                  <input
                    type="checkbox"
                    checked={desiredLayers.dialogue.bold}
                    disabled={!canEditReading || layerBusy}
                    onChange={(e) =>
                      void submitLayers((d) => ({
                        ...d,
                        dialogue: { ...d.dialogue, bold: (e.currentTarget as HTMLInputElement).checked },
                      }))
                    }
                  />
                  加粗
                </label>
                {desiredLayers.dialogue.font.kind === 'local' ? (
                  <span class="lb-badge">状态：{formatGlyphEvidence(state.layerEvidence.dialogue)}</span>
                ) : null}
              </div>
              <span class="lb-hint">支持 “” ‘’ 「」 『』 «»；特别长的段落会自动跳过。</span>
            </div>
            <div class="lb-row-actions">
              <select
                aria-label="对话引号字体"
                class="lb-select"
                value={encodeBinding(desiredLayers.dialogue.font)}
                disabled={!canEditReading || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({ ...d, dialogue: { ...d.dialogue, font: nextFont } }));
                }}
              >
                {renderBindingOptions(false, desiredLayers.dialogue.font)}
              </select>
            </div>
          </div>

          {/* 4. 中英数字分开设置 */}
          <div class="lb-row" role="listitem" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div class="lb-row-top">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={desiredLayers.unicode.enabled}
                  disabled={!canEditReading || layerBusy}
                  onChange={(e) =>
                    void submitLayers((d) => ({
                      ...d,
                      unicode: { ...d.unicode, enabled: (e.currentTarget as HTMLInputElement).checked },
                    }))
                  }
                />
                <span class="lb-row-name">中英数字分开设置</span>
              </label>
              <span class="lb-hint">中文、英文和数字分别指定字体，不拆分段落。</span>
            </div>
            <div class="lb-form-grid" style={{ marginTop: '6px' }}>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-cjk">
                  <span>中文</span>
                  {desiredLayers.unicode.cjk.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.cjk)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-cjk"
                  class="lb-select"
                  value={encodeBinding(desiredLayers.unicode.cjk)}
                  disabled={!canEditReading || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, cjk: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false, desiredLayers.unicode.cjk)}
                </select>
              </div>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-latin">
                  <span>英文</span>
                  {desiredLayers.unicode.latin.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.latin)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-latin"
                  class="lb-select"
                  value={encodeBinding(desiredLayers.unicode.latin)}
                  disabled={!canEditReading || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, latin: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false, desiredLayers.unicode.latin)}
                </select>
              </div>
              <div class="lb-field">
                <label class="lb-label" for="lb-u-digits">
                  <span>数字与标点</span>
                  {desiredLayers.unicode.digits.kind === 'local' ? (
                    <span class="lb-hint">{formatGlyphEvidence(state.layerEvidence.digits)}</span>
                  ) : null}
                </label>
                <select
                  id="lb-u-digits"
                  class="lb-select"
                  value={encodeBinding(desiredLayers.unicode.digits)}
                  disabled={!canEditReading || layerBusy}
                  onChange={(e) => {
                    const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                    void submitLayers((d) => ({ ...d, unicode: { ...d.unicode, digits: nextFont } }));
                  }}
                >
                  {renderBindingOptions(false, desiredLayers.unicode.digits)}
                </select>
              </div>
            </div>
          </div>

          {/* 5. 自定义符号 */}
          <div class="lb-row" role="listitem" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div class="lb-row-top">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={desiredLayers.custom.enabled}
                  disabled={!canEditReading || layerBusy}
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
                <span class="lb-row-name">自定义符号（如【】或 *）</span>
              </label>
              {desiredLayers.custom.font.kind === 'local' ? (
                <span class="lb-badge">状态：{formatGlyphEvidence(state.layerEvidence.custom)}</span>
              ) : null}
            </div>
            <div class="lb-toolbar" style={{ marginTop: '6px' }}>
              <input
                type="text"
                class="lb-input lb-num"
                aria-label="自定义起始符号"
                placeholder="起始符（如 【）"
                maxLength={16}
                style={{ width: '110px', flex: '0 0 auto' }}
                value={customOpenDraft}
                disabled={!canEditReading || layerBusy}
                onInput={(e) => setCustomOpenDraft((e.currentTarget as HTMLInputElement).value)}
              />
              <input
                type="text"
                class="lb-input lb-num"
                aria-label="自定义结束符号"
                placeholder="结束符（如 】）"
                maxLength={16}
                style={{ width: '110px', flex: '0 0 auto' }}
                value={customCloseDraft}
                disabled={!canEditReading || layerBusy}
                onInput={(e) => setCustomCloseDraft((e.currentTarget as HTMLInputElement).value)}
              />
              <select
                aria-label="自定义符号字体"
                class="lb-select"
                style={{ flex: '1 1 140px' }}
                value={encodeBinding(desiredLayers.custom.font)}
                disabled={!canEditReading || layerBusy}
                onChange={(e) => {
                  const nextFont = decodeBinding((e.currentTarget as HTMLSelectElement).value, false)!;
                  void submitLayers((d) => ({
                    ...d,
                    custom: { ...d.custom, font: nextFont, open: customOpenDraft, close: customCloseDraft },
                  }));
                }}
              >
                {renderBindingOptions(false, desiredLayers.custom.font)}
              </select>
              <button
                type="button"
                class="lb-btn"
                disabled={!canEditReading || layerBusy}
                onClick={() =>
                  void submitLayers((d) => ({
                    ...d,
                    custom: { ...d.custom, open: customOpenDraft, close: customCloseDraft },
                  }))
                }
              >
                应用符号
              </button>
            </div>
            <span class="lb-hint">前后各填 1–16 个标点或符号，不能用 &lt; &gt; \。</span>
          </div>
        </div>
      </section>

      {/* 3. 沉浸阅读预设（按账户保存） */}
      <section class="lb-card" aria-label="沉浸阅读模式与预设">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">沉浸阅读（按账户保存）</h2>
            <p class="lb-card-desc">
              只调整间距和排布，不删除任何内容，也不改酒馆原本配色；关闭上方总开关即恢复原样。
            </p>
          </div>
          <span class="lb-badge" data-tone={desiredReading.preset !== 'default' ? 'accent' : undefined}>
            基准预设：{formatReadingPreset(desiredReading.preset)}
          </span>
        </div>

        {!profileWritable ? (
          <div class="lb-banner" data-tone="warn" role="status">
            当前配置处于只读或冲突保护状态，沉浸阅读编辑已禁用（页面排布与配置均保持原样）。
          </div>
        ) : null}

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
              data-variant={desiredReading.preset === p.id ? 'primary' : undefined}
              aria-pressed={desiredReading.preset === p.id}
              title={p.desc}
              disabled={!canEditReading}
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
              <span class="lb-hint lb-num">0.4–2.0，留空跟随酒馆</span>
            </label>
            <input
              id="lb-reading-gap"
              type="number"
              inputMode="decimal"
              min={0.4}
              max={2}
              step="0.05"
              class="lb-input lb-num"
              placeholder="跟随酒馆"
              value={gapDraft}
              disabled={!canEditReading}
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
              <span class="lb-hint lb-num">560–960，留空跟随酒馆</span>
            </label>
            <input
              id="lb-reading-width"
              type="number"
              inputMode="numeric"
              min={560}
              max={960}
              step="10"
              class="lb-input lb-num"
              placeholder="跟随酒馆"
              value={maxWidthDraft}
              disabled={!canEditReading}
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
              checked={desiredReading.indent}
              disabled={!canEditReading}
              onChange={(e) => patchReading({ indent: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>首行缩进 2em</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={desiredReading.compactAvatar}
              disabled={!canEditReading}
              onChange={(e) => patchReading({ compactAvatar: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>紧凑头像</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={desiredReading.hideTimestamp}
              disabled={!canEditReading}
              onChange={(e) => patchReading({ hideTimestamp: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>隐藏非必要时间戳</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={desiredReading.softBorder}
              disabled={!canEditReading}
              onChange={(e) => patchReading({ softBorder: (e.currentTarget as HTMLInputElement).checked })}
            />
            <span>弱化消息边框</span>
          </label>
        </div>
      </section>

      {/* 4. 我的字体库（保留 #lb-font-library 与既有回归不变量） */}
      <section id="lb-font-library" class="lb-card" aria-label="我的字体库">
        <div class="lb-card-head">
          <div>
            <h2 class="lb-card-title">我的字体（只存当前账户）</h2>
            <p class="lb-card-desc">
              支持 {LIGHTBOAT_LIMITS.fontAllowedExtensions.join(' / ')}，单个不超过 30 MiB，关闭总开关后立刻释放占用。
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
              {state.txStatus.status === 'uploading' ? '上传中…' : '上传字体'}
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
            <span class="lb-banner-title">字体操作未受理</span>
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
              ? '字体已上传，打开上方总开关后即可在下拉菜单中选用。'
              : '已从我的字体库删除该字体。'}
          </div>
        ) : null}

        {state.fonts.length === 0 ? (
          <div class="lb-empty">当前账户尚未上传字体文件。</div>
        ) : (
          <div class="lb-list" role="list">
            {state.fonts.map((font) => {
              const boundInLayers = isFontBoundInLayers(desiredLayers, font.id);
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
                          分区已选用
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
