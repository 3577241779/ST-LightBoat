import type { PerfActions, PerfState } from './perfPorts';
export type {
  PerfState,
  PerfPreset,
  PerfModuleState,
  PerfActions,
  ThemeMode,
  PerfFeature,
  EntryService,
  EntrySummary,
  NextPreferences,
} from './perfPorts';
/**
 * 轻舟 (ST-LightBoat) v0.5.0 — Headless 核心与 UI 强类型契约（K1–K8 + 终审边界补充）
 *
 * 铁律：
 * 1. 本文件只定义纯类型、共享常量边界与公开/受控内部接口，不包含任何运行期副作用代码。
 * 2. 公开状态（LightBoatState）严禁暴露：可变宿主数组、DOM 实例、字体二进制、Storage 原始键值、命令解析器。
 * 3. UI 独占 Shadow DOM、视口事件（resize/visualViewport/orientationchange）、桌面/紧凑断点与焦点锁；
 *    核心负责纯逻辑决策、资格/代次校验与状态快照；唯一受控适配层负责所有宿主交互。
 * 4. Tab 4 扫描只读。写入/导出另需一次性预览票据，原文仅进入显式导出返回值。
 */

// ============================================================================
// 0. 共享常量、命名空间与数值边界（K4 / K6 两端唯一真相源）
// ============================================================================

export const LIGHTBOAT_META = Object.freeze({
  displayName: '轻舟',
  extensionName: 'ST-LightBoat',
  version: '0.5.0',
  schemaVersion: 1,
  prefix: 'st-lightboat',
  settingsKey: 'st_lightboat',
  fontDbName: 'st_lightboat_fonts',
  fontDbVersion: 1,
  safeModeQueryParam: 'qz_safe',
  hostTruncationGuidePath: '用户设置 → 聊天/消息处理 → 要加载 # 条消息',
  hideConfirmDisclaimer:
    '将调用一次 ST 原生隐藏。执行期间请勿切聊或使用其他自动改写聊天的扩展。并发改楼可能使目标错位，等待保存时切聊可能改变保存目标。无法确认跨端保存。',
  storageScopeNote:
    '键名与估算值归属当前浏览器站点，可能由多个扩展或多个 SillyTavern 账户共享；两项估值口径不同，切勿相加。',
} as const);

export const LIGHTBOAT_LIMITS = Object.freeze({
  /** Tab 2 页面临时 N 的默认值与合法范围 */
  defaultKeepRecentN: 25,
  minKeepRecentN: 1,
  maxKeepRecentN: 100_000,

  /** Tab 2 导航分页与检索限制 */
  navigatorPageSize: 25,
  searchMaxResults: 200,
  searchChunkSize: 100,
  messageSnippetMaxChars: 80,

  /** Tab 1 尾部固定保护楼数 */
  tailProtectedMountedCount: 4,

  /** Tab 3 字体与排版硬上下界（K6 两端共用） */
  fontSizeMinPx: 10,
  fontSizeMaxPx: 36,
  lineHeightMin: 1.0,
  lineHeightMax: 3.0,
  fontFileMaxBytes: 30 * 1024 * 1024, // 30 MiB
  fontAllowedExtensions: Object.freeze(['.woff2', '.woff', '.ttf', '.otf'] as const),
  previewTextMaxChars: 200,
  defaultPreviewText:
    '轻舟已过万重山。这是一段用于核对正文字体、字号与行高的固定纯文本样例，仅作用于合格普通正文段落，不会干预状态栏或交互卡片。',
} as const);

export type AllowedFontFormat = 'woff2' | 'woff' | 'ttf' | 'otf';

// ============================================================================
// 1. 不透明品牌标识与分域代次类型（K1 / K2）
// ============================================================================

declare const brandSymbol: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brandSymbol]: Name };

/** 单调递增的轻舟实例代次（切直通/销毁递增） */
export type InstanceGeneration = Brand<number, 'InstanceGeneration'>;
/** LightBoatState 的单调递增修订号（K8） */
export type StateRevision = Brand<number, 'StateRevision'>;
/** 经宿主核验后的本地账户分区标识（绝非多账户失败时回退的 default-user） */
export type VerifiedAccountKey = Brand<string, 'VerifiedAccountKey'>;
/** 聊天加载代次（每次加载/切换/重载递增，防 A→B→A 复用） */
export type ChatLoadEpoch = Brand<number, 'ChatLoadEpoch'>;
/** 预览修订号（每次资格/排除/N/目标变化递增） */
export type PreviewRevision = Brand<number, 'PreviewRevision'>;
/** 一次性不透明隐藏确认令牌：仅由核心在可确认预览态签发，UI 无法伪造（K1） */
export type HideConfirmationToken = Brand<symbol, 'HideConfirmationToken'>;
/** 全页唯一隐藏提交通道的在途占用标识 */
export type HideSubmissionId = Brand<string, 'HideSubmissionId'>;
/** 导航行不透明引用：仅可用于申请单楼预览或已挂载定位，不具备直接写入权（K1） */
export type MessageRowToken = Brand<symbol, 'MessageRowToken'>;
/** 查询代次（防过期异步检索结果覆盖新查询） */
export type QueryGeneration = Brand<number, 'QueryGeneration'>;
/** 本地字体文件唯一标识 */
export type FontId = Brand<string, 'FontId'>;
/** 字体加载请求代次（防 A→B→停用 或 删后晚到 复活旧面） */
export type FontRequestGeneration = Brand<number, 'FontRequestGeneration'>;
/** 存储体检扫描代次 */
export type StorageScanGeneration = Brand<number, 'StorageScanGeneration'>;

// ============================================================================
// 2. 统一错误与中止分类（K7 + 终审 §三 补充）
// ============================================================================

export type LightBoatErrorCode =
  | 'unsupported'
  | 'access_denied'
  | 'config_unknown_version'
  | 'config_unreadable'
  | 'in_keep_set'
  | 'excluded_in_batch'
  | 'invalid_input'
  | 'busy'
  | 'stale_expired'
  | 'ownership_conflict'
  | 'restore_failed'
  | 'file_missing'
  | 'decode_failed'
  | 'quota_exceeded'
  | 'tx_aborted'
  | 'user_cancelled'
  | 'command_unavailable'
  | 'command_unverified'
  | 'command_ownership_conflict'
  | 'confirmation_consumed'
  | 'parse_rejected'
  | 'dispatched_outcome_unknown'
  | 'unknown_error';

export type LightBoatErrorScope =
  | 'runtime'
  | 'account'
  | 'config'
  | 'fluidity'
  | 'context'
  | 'typography'
  | 'cleaner'
  | 'telemetry';

/** 严禁在 message 或任何字段中携带聊天全文、Storage 键值原文或字体二进制（K7） */
export interface LightBoatError {
  readonly code: LightBoatErrorCode;
  readonly scope: LightBoatErrorScope;
  readonly message: LightBoatErrorCode;
  readonly retryable: false;
  readonly readonlyFallback: boolean;
}

export type ActionResult<T = void> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: LightBoatError };

// ============================================================================
// 3. 生命周期、账户与会话身份（K2）
// ============================================================================

export type RuntimeMode =
  | 'cold_checking'
  | 'url_forced_safe'
  | 'persisted_safe'
  | 'normal'
  | 'config_safe'
  | 'draining'
  | 'destroyed';

/**
 * 账户身份分区（ST 1.19.1 public/scripts/user.js 反例防护）：
 * 多账户开启且加载失败时严禁把回退字符串 default-user 标为已验证。
 */
export type AccountIdentity =
  | {
      readonly status: 'single_user_verified';
      readonly accountKey: VerifiedAccountKey;
    }
  | {
      readonly status: 'multi_user_verified';
      readonly accountKey: VerifiedAccountKey;
    }
  | {
      readonly status: 'unknown';
      readonly reason: 'multi_user_load_failed' | 'unverified_default_fallback' | 'host_unavailable';
    };

export type ChatSessionIdentity =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'single';
      readonly entityId: string;
      readonly chatFile: string;
      readonly loadEpoch: ChatLoadEpoch;
    }
  | {
      readonly kind: 'group';
      readonly groupId: string;
      readonly chatFile: string;
      readonly loadEpoch: ChatLoadEpoch;
    };

export interface ChatSessionSummary {
  readonly kind: 'single';
  readonly entityLabel: string;
  readonly chatFile: string;
  readonly loadEpoch: ChatLoadEpoch;
}

// ============================================================================
// 4. 自有偏好与配置状态（K4）
// ============================================================================

/**
 * 仅存轻舟自身已知版本的通用偏好（归属 ST extension_settings 作用域）。
 * 注意：Tab 2 的 N 为页面临时值，严禁写入本结构。
 */
export interface LightBoatPreferences {
  readonly schemaVersion: typeof LIGHTBOAT_META.schemaVersion;
  readonly persistedSafeMode: boolean;
  readonly fluidityEnabled: boolean;
  readonly typographyEnabled: boolean;
  /** 仅在已验证账户下生效的本机字体选择 */
  readonly selectedFontId: FontId | null;
  readonly fontSizePx: number | null;
  readonly lineHeight: number | null;
}

export type HostPreferenceState =
  | {
      readonly status: 'known_writable';
      readonly preferences: LightBoatPreferences;
      /** 持久保存失败时如实标记仅本页生效（R6） */
      readonly pageOnlyFallback: boolean;
      readonly lastSaveError: LightBoatError | null;
    }
  | {
      readonly status: 'unknown_version_readonly';
      readonly detectedVersion: number | null;
      readonly preferences: LightBoatPreferences;
    }
  | {
      readonly status: 'unreadable_readonly';
      readonly error: LightBoatError;
      readonly preferences: LightBoatPreferences;
    };

// ============================================================================
// 5. Tab 1：流畅减绘（K5）
// ============================================================================

export type HostTruncationInfo =
  | { readonly status: 'paginated'; readonly count: number }
  | { readonly status: 'unlimited_zero' }
  | { readonly status: 'unavailable' };

export interface FluiditySkipBreakdown {
  readonly interactiveOrMedia: number;
  readonly tailProtected: number;
  readonly editingOrFocusedOrSelected: number;
  readonly foreignContainment: number;
  readonly unsupportedOrUnknown: number;
}

export interface FluidityState extends RenderState {
  readonly perf: PerfState;
}
export interface RenderState {
  readonly userEnabled: boolean;
  readonly hostTruncation: HostTruncationInfo;
  readonly hostTruncationGuide: string;
  readonly browserSupported: boolean;
  /** 流式生成期或缺失结束信号时的主动退让状态 */
  readonly streamingDeferred: boolean;
  readonly mountedEligibleCount: number;
  readonly activelyManagedCount: number;
  readonly skipped: FluiditySkipBreakdown;
  /** 因回归/异常被自动停用时的事实说明 */
  readonly disabledReason: LightBoatError | null;
}

// ============================================================================
// 6. Tab 2：藏楼整理与只读导航（K1 / K3 / P0-α / P0-β / 终审 §三）
// ============================================================================

/** 正安全整数闭区间：1 <= start <= end < chatLength */
export interface ClosedIndexRange {
  readonly start: number;
  readonly end: number;
}

export interface HideEligibilityStats {
  readonly eligibleCountM: number;
  readonly keepRecentN: number;
  readonly olderTotalCount: number;
  readonly excludedCount: number;
  /** 批量模式最早连续安全段条数（单楼预览绝不改写此值） */
  readonly firstSegmentCountC: number;
  readonly unshownOlderCount: number;
  readonly indexZeroPresent: boolean;
}

export interface SingleHideRange extends ClosedIndexRange {
  readonly [brandSymbol]: 'checked_single_range';
}

export interface HidePreviewItem {
  readonly originalIndex: number;
  readonly authorName: string;
  readonly snippet: string;
}

/**
 * 预览态严格判别联合（K1 / P0-α）：
 * 仅 ready_batch 与 ready_single 持有一次性不透明 confirmationToken，
 * 且 batch 与 single 目标字段互斥，类型层面禁止混用。
 */
export type HidePreviewState =
  | { readonly status: 'no_chat' }
  | { readonly status: 'idle' }
  | {
      readonly status: 'readonly_preview';
      readonly mode: 'batch' | 'single';
      readonly previewRevision: PreviewRevision;
      readonly stats: HideEligibilityStats;
      readonly targetRange: ClosedIndexRange;
      readonly items: readonly HidePreviewItem[];
      readonly error: LightBoatError;
      readonly confirmationToken?: never;
    }
  | { readonly status: 'group_readonly' }
  | { readonly status: 'invalid_n'; readonly reason: 'invalid_input' }
  | { readonly status: 'unavailable'; readonly error: LightBoatError }
  | {
      readonly status: 'no_candidates';
      readonly previewRevision: PreviewRevision;
      readonly stats: HideEligibilityStats;
      readonly reason: 'no_candidates';
    }
  | {
      readonly status: 'expired';
      readonly expiredRevision: PreviewRevision;
      readonly reason: 'stale_expired' | 'confirmation_consumed';
    }
  | {
      readonly status: 'ready_batch';
      readonly mode: 'batch';
      readonly previewRevision: PreviewRevision;
      readonly confirmationToken: HideConfirmationToken;
      readonly sessionSummary: ChatSessionSummary;
      readonly stats: HideEligibilityStats;
      readonly targetRange: ClosedIndexRange;
      readonly item?: never;
      readonly targetIndex?: never;
      readonly targetCount: number;
      readonly items: readonly HidePreviewItem[];
      readonly excludedOriginalIndices: readonly number[];
      readonly disclaimerText: string;
    }
  | {
      readonly status: 'ready_single';
      readonly mode: 'single';
      readonly previewRevision: PreviewRevision;
      readonly confirmationToken: HideConfirmationToken;
      readonly sessionSummary: ChatSessionSummary;
      readonly stats: HideEligibilityStats;
      readonly targetIndex: number;
      /** 恒满足 start === end === targetIndex */
      readonly targetRange: SingleHideRange;
      readonly items?: never;
      readonly targetCount: 1;
      readonly item: HidePreviewItem;
      readonly disclaimerText: string;
    };

export type HideTargetSummary =
  | { readonly mode: 'single'; readonly targetRange: SingleHideRange; readonly targetCount: 1 }
  | { readonly mode: 'batch'; readonly targetRange: ClosedIndexRange; readonly targetCount: number };

/**
 * 原生 /hide 与 /unhide 共享提交通道结果分级（P0-β + 终审 §三 边界 1 & 2）：
 * - 严禁出现 persisted/savedToDisk 成功分支；
 * - ① 调用执行器前失败（not_invoked）：executorInvoked === false，立即销毁确认并释放占位；
 * - ② 已调用执行器（submitted / parse_rejected / aborted / thrown / outcome_unknown）：
 *   executorInvoked === true，按实际次数记账；无法确认结束时保留占位直至原调用明确结束。
 */
export type HideSubmissionOutcome =
  | {
      readonly stage: 'not_invoked';
      readonly executorInvoked: false;
      readonly error: LightBoatError;
    }
  | (HideTargetSummary & {
      readonly stage: 'submitted';
      readonly executorInvoked: true;
      readonly message: '已提交原生 /hide，保存状态以宿主为准' | '已提交原生 /unhide，保存状态以宿主为准';
    })
  | {
      readonly stage: 'parse_rejected';
      readonly executorInvoked: true;
      readonly error: LightBoatError;
    }
  | {
      readonly stage: 'aborted';
      readonly executorInvoked: true;
      readonly error: LightBoatError;
    }
  | {
      readonly stage: 'thrown';
      readonly executorInvoked: true;
      readonly error: LightBoatError;
    }
  | {
      readonly stage: 'outcome_unknown';
      readonly executorInvoked: true;
      readonly error: LightBoatError;
      readonly message: '结果未知，请核对当前聊天';
    };

/** 全页唯一隐藏提交位占用状态（跨入口互斥，独立于 UI 面板开关/重挂生命周期） */
export type HideSubmissionState =
  | {
      readonly status: 'idle';
      readonly lastOutcome: Exclude<HideSubmissionOutcome, { stage: 'outcome_unknown' }> | null;
    }
  | {
      readonly status: 'prechecking';
      readonly submissionId: HideSubmissionId;
      readonly ownerInstanceGeneration: InstanceGeneration;
    }
  | (HideTargetSummary & {
      readonly status: 'in_flight';
      readonly submissionId: HideSubmissionId;
      readonly ownerInstanceGeneration: InstanceGeneration;
    })
  | {
      /** 无法确认原调用是否已结束：保持锁定，禁止自动再发或被新请求覆盖释放 */
      readonly status: 'locked_unknown';
      readonly submissionId: HideSubmissionId;
      readonly ownerInstanceGeneration: InstanceGeneration;
      readonly lastOutcome: Extract<HideSubmissionOutcome, { stage: 'outcome_unknown' }>;
    };

export type SingleHideBlockedReason =
  | 'group_readonly'
  | 'pinned'
  | 'in_keep_set'
  | 'invalid_n'
  | 'excluded_in_batch'
  | 'command_unverified'
  | 'command_unavailable'
  | 'command_ownership_conflict'
  | 'submission_busy'
  | 'host_not_idle'
  | 'ineligible';

export type NavigatorFilter = 'all' | 'hidden_or_system';

/**
 * 导航行严格区分可见普通消息 vs 隐藏/系统/特殊消息（K3）：
 * 非普通可见消息在类型层面不包含 snippet / authorName，杜绝摘要泄露。
 */
export type NavigatorMessageRow =
  | {
      readonly kind: 'eligible_visible';
      readonly originalIndex: number;
      readonly rowToken: MessageRowToken;
      readonly authorName: string;
      readonly snippet: string;
      readonly isMounted: boolean;
      readonly pinned: boolean;
      readonly canPin: boolean;
      /** 仅表示可以发起预览，单楼提交权只看 ready_single 的一次性令牌。 */
      readonly canRequestSingleHide: boolean;
      readonly singleHideBlockedReason: SingleHideBlockedReason | null;
    }
  | {
      readonly kind: 'non_eligible_or_hidden';
      readonly originalIndex: number;
      readonly snippet?: never;
      readonly authorName?: never;
      readonly rowToken?: never;
      readonly restoreRowToken?: MessageRowToken;
      readonly statusLabel: '隐藏或系统' | '特殊或未知';
      readonly isMounted: boolean;
      readonly isIndexZero: boolean;
      readonly canRequestSingleHide: false;
    };

export interface ChatNavigatorState {
  readonly query: string;
  readonly queryGeneration: QueryGeneration;
  readonly filter: NavigatorFilter;
  readonly page: number;
  readonly pageSize: typeof LIGHTBOAT_LIMITS.navigatorPageSize;
  readonly totalMatched: number;
  readonly truncated: boolean;
  readonly busy: boolean;
  readonly items: readonly NavigatorMessageRow[];
  readonly error: LightBoatError | null;
}

export type NativeHideCommandStatus =
  | { readonly status: 'verified_native' }
  | { readonly status: 'unavailable'; readonly error: LightBoatError }
  | { readonly status: 'ownership_conflict'; readonly error: LightBoatError }
  | { readonly status: 'unverified'; readonly reason: 'missing_baseline' };

export interface ContextState {
  readonly archive: ArchiveState;
  readonly unhidePreview: UnhidePreview;
  readonly unhideCommandStatus: NativeHideCommandStatus;
  readonly session: ChatSessionIdentity;
  /** 页面临时输入原文本与解析后的有效正安全整数（不写宿主设置） */
  readonly keepRecentInput: string;
  readonly validKeepRecentN: number | null;
  readonly commandStatus: NativeHideCommandStatus;
  readonly eligibilityStats: HideEligibilityStats | null;
  readonly preview: HidePreviewState;
  readonly submission: HideSubmissionState;
  readonly navigator: ChatNavigatorState;
}

// ============================================================================
// 7. Tab 3：安心字体（K6）
// ============================================================================

export type FontRegistrationStatus = 'unselected' | 'loading' | 'registered' | 'file_missing' | 'load_failed';

export type FontLibraryTxStatus =
  | { readonly status: 'idle' }
  | { readonly status: 'uploading'; readonly fileName: string }
  | { readonly status: 'deleting'; readonly fontId: FontId }
  | { readonly status: 'succeeded'; readonly action: 'upload' | 'delete'; readonly fontId: FontId }
  | { readonly status: 'failed'; readonly action: 'upload' | 'delete'; readonly error: LightBoatError };

/** 严禁在公开状态中携带 Blob / ArrayBuffer 二进制内容（K8） */
export interface LocalFontSummary {
  readonly id: FontId;
  readonly displayName: string;
  readonly internalFamily: string;
  readonly format: AllowedFontFormat;
  readonly sizeBytes: number;
  readonly createdAtMs: number;
}

export type GlyphEvidence = 'verified_glyphs' | 'registered_unverified' | 'fallback_suspected';
export type FontBinding =
  | { readonly kind: 'system'; readonly stack: 'sans' | 'serif' | 'mono' }
  | { readonly kind: 'local'; readonly id: FontId };
export type LayerSlot = 'global' | 'body' | 'dialogue' | 'cjk' | 'latin' | 'digits' | 'custom';
type FontLayer = { readonly enabled: boolean; readonly font: FontBinding };
export interface TypographyLayers {
  readonly global: FontLayer;
  /** null follows selectedFontId, including the existing host fallback. */
  readonly body: { readonly enabled: boolean; readonly font: FontBinding | null };
  readonly dialogue: FontLayer & { readonly bold: boolean };
  readonly unicode: {
    readonly enabled: boolean;
    readonly cjk: FontBinding;
    readonly latin: FontBinding;
    readonly digits: FontBinding;
  };
  readonly custom: FontLayer & { readonly open: string; readonly close: string };
}
export type ReadingPreset = 'default' | 'novel' | 'soft_eye' | 'compact_mobile';
export interface ReadingOptions {
  readonly preset: ReadingPreset;
  readonly gapEm: number | null;
  readonly indent: boolean;
  readonly maxWidthPx: number | null;
  readonly compactAvatar: boolean;
  readonly hideTimestamp: boolean;
  readonly softBorder: boolean;
}
export type ReadingPatch = Partial<Omit<ReadingOptions, 'preset'>>;
export interface TypographyState {
  readonly layers: TypographyLayers;
  readonly reading: ReadingOptions;
  readonly glyphEvidence: GlyphEvidence | null;
  readonly layerEvidence: Readonly<Partial<Record<LayerSlot, GlyphEvidence>>>;
  readonly userEnabled: boolean;
  readonly account: AccountIdentity;
  /** 请求目标字体 vs 当前真实生效字体（B 失败时保留 A，K6） */
  readonly requestedFontId: FontId | null;
  readonly appliedFontId: FontId | null;
  readonly loadGeneration: FontRequestGeneration;
  readonly registrationStatus: FontRegistrationStatus;
  readonly registrationError: LightBoatError | null;
  readonly txStatus: FontLibraryTxStatus;
  readonly fontSizePx: number | null;
  readonly lineHeight: number | null;
  readonly previewText: string;
  readonly fonts: readonly LocalFontSummary[];
  readonly appliedParagraphCount: number;
  readonly skippedMessageCount: number;
}

// ============================================================================
// 8. Tab 4：存储体检（扫描只读，操作另需凭据）
// ============================================================================

export type StorageSuspectedCategory =
  | 'suspected_native_core'
  | 'suspected_log_or_debug'
  | 'suspected_draft_or_temp'
  | 'suspected_snapshot_or_backup'
  | 'suspected_theme_or_style'
  | 'suspected_extension_data'
  | 'suspected_unknown';

/** 仅含键名、近似文本大小与疑似分类；严禁出现 value 原文或选中字段（K4） */
export interface StorageCheckupItem {
  readonly key: string;
  readonly value?: never;
  readonly selected?: never;
  readonly approxTextBytes: number;
  readonly protected: boolean;
  readonly suspectedCategory: StorageSuspectedCategory;
}

export type LocalStorageMetric =
  | {
      readonly status: 'ready';
      readonly keyCount: number;
      readonly approxTextBytes: number;
    }
  | {
      readonly status: 'unavailable' | 'error';
      readonly error: LightBoatError;
    };

export type SiteStorageEstimateMetric =
  | {
      readonly status: 'ready';
      readonly usageBytes: number;
      readonly quotaBytes: number | null;
    }
  | {
      readonly status: 'unavailable' | 'error';
      readonly error?: LightBoatError;
    };

export interface StorageCheckupState {
  readonly scanStatus: 'idle' | 'scanning' | 'ready' | 'error';
  readonly scanGeneration: StorageScanGeneration;
  /** 最近一次成功扫描的完成时间（Unix 毫秒）。首次成功前为 null，重扫失败时保留上次时间。 */
  readonly scannedAtMs: number | null;
  readonly origin: string | null;
  readonly scopeKnown: boolean;
  readonly scopeNote: string;
  readonly localStorageMetric: LocalStorageMetric;
  readonly siteEstimateMetric: SiteStorageEstimateMetric;
  readonly searchQuery: string;
  readonly totalItemsCount: number | null;
  readonly filteredItems: readonly StorageCheckupItem[];
  readonly lastError: LightBoatError | null;
}

// ============================================================================
// 9. 根状态快照与能力分支动作契约（K1 / K8）
// ============================================================================

import type { AvatarPolicy, SavedReading } from '../kernel/profileV3';
import type { ProfilePersistence } from '../core/profileService';
import type { AvatarState } from '../adapters/st/avatarTemplate';
import type { OverviewState } from '../engines/diagnostics/overview';
import type { CoexistenceState } from '../adapters/st/coexistence';
export type { CoexistenceState, OverviewState };
export type { OverviewMetric, Prescription, Recommendation } from '../engines/diagnostics/overview';
export type { PeerId, PeerEvidence, PeerCapability } from '../adapters/st/coexistence';
export type TrialCapability = 'fluidity' | 'streamGuard' | 'coverCards' | 'foldCode';
export interface TrialState {
  readonly phase: 'idle' | 'trying' | 'keeping';
  readonly offered: boolean;
  readonly requested: boolean;
  readonly effective: boolean;
  readonly processedCount: number;
  readonly reason:
    | 'benchmark_failed'
    | 'peer_active'
    | 'off'
    | 'active'
    | 'pending'
    | import('./perfPorts').ModuleReason;
}
export type { AvatarPolicy, SavedReading, AvatarState, ProfilePersistence };
export interface ProfileStatus {
  readonly installation: 'unknown' | 'existing' | 'unconfirmed';
  readonly persistence: ProfilePersistence;
  readonly revision: number | null;
  readonly avatarPolicy: AvatarPolicy;
  readonly defaultsRevision: number;
  readonly onboardingVersion: number;
  readonly missingFont: boolean;
  readonly reading: SavedReading;
  readonly avatar: AvatarState;
}
export interface BusinessState {
  readonly profileStatus: ProfileStatus;
  readonly overview: OverviewState;
  readonly coexistence: CoexistenceState;
  readonly trials: Readonly<Record<TrialCapability, TrialState>>;
  readonly revision: StateRevision;
  readonly instanceGeneration: InstanceGeneration;
  readonly mode: 'normal';
  readonly urlForcedSafe: false;
  readonly account: AccountIdentity;
  readonly preferences: HostPreferenceState;
  readonly fluidity: FluidityState;
  readonly context: ContextState;
  readonly typography: TypographyState;
  readonly telemetry: TelemetryState;
  readonly cleaner: StorageCheckupState & CleanupState;
}

/**
 * URL 强制直通态（?qz_safe=1）下唯一允许暴露的动作集（K1）：
 * 从类型层面彻底杜绝任何业务写方法、隐藏动作、字体事务或存储扫描调用。
 */
export interface SafeModeRecoveryActions {
  readonly kind: 'url_forced_safe_only';
  /** 读取恢复指引文本，不触碰任何宿主业务状态 */
  getRecoveryInstructions(): string;
}

/**
 * 正常模式下的完整公开意图接口（K1 / K8）：
 * - Tab 4 原扫描仍只读，受控操作统一经 CleanupActions 预览与一次消费。
 * - Tab 2 不接受裸起止索引、命令字符串或布尔确认，仅接受不透明 confirmationToken。
 */
export interface LightBoatBusinessActions
  extends PerfActions,
    ArchiveActions,
    CleanupActions,
    TelemetryActions {
  readonly kind: 'business';
  retryProfileSave(): Promise<ActionResult>;
  setAvatarPolicy(value: AvatarPolicy): Promise<ActionResult>;
  disableFirstRunDefaults(): Promise<ActionResult>;
  refreshOverview(): Promise<ActionResult>;
  cancelOverview(): void;
  startTrial(capability: TrialCapability): Promise<ActionResult>;
  revertTrial(capability: TrialCapability): Promise<ActionResult>;
  keepTrial(capability: TrialCapability): Promise<ActionResult>;

  // --- 全局与安全直通 ---
  setPersistedSafeMode(enabled: boolean): Promise<ActionResult>;
  resetOwnPreferences(): Promise<ActionResult>;

  // --- Tab 1：流畅减绘 ---
  setFluidityEnabled(enabled: boolean): Promise<ActionResult>;
  refreshHostTruncation(): void;

  // --- Tab 2：藏楼整理与只读导航 ---
  /** 面板打开或返回藏楼时复核当前数据，不写入宿主。 */
  refreshContextSnapshot(): void;
  setKeepRecentInput(rawInput: string): void;
  openBatchHidePreview(): ActionResult<PreviewRevision>;
  requestSingleHidePreview(input: {
    readonly rowToken: MessageRowToken;
    readonly originalIndex: number;
    readonly chatLoadEpoch: ChatLoadEpoch;
  }): ActionResult<PreviewRevision>;
  toggleBatchExcludeIndex(input: {
    readonly previewRevision: PreviewRevision;
    readonly originalIndex: number;
  }): ActionResult<PreviewRevision>;
  cancelHidePreview(revision: PreviewRevision): void;
  /**
   * 唯一受控隐藏确认入口（K1 / P0-β）：
   * 必须提供当前就绪预览签发的一次性 confirmationToken 与匹配 previewRevision；
   * 执行端同步独占消费与互斥，复核失败且未调用执行器时立即释放占位。
   */
  confirmHide(input: {
    readonly start?: never;
    readonly end?: never;
    readonly command?: never;
    readonly confirmed?: never;
    readonly confirmationToken: HideConfirmationToken;
    readonly previewRevision: PreviewRevision;
  }): Promise<ActionResult<HideSubmissionOutcome>>;

  // Tab 2 导航与单次定位
  setNavigatorQuery(query: string): void;
  setNavigatorFilter(filter: NavigatorFilter): void;
  setNavigatorPage(page: number): void;
  locateMountedMessage(input: {
    readonly queryGeneration: QueryGeneration;
    readonly originalIndex: number;
    readonly chatLoadEpoch: ChatLoadEpoch;
  }): Promise<
    ActionResult<{
      readonly located: boolean;
      readonly unmountedApproxGap?: number;
      readonly reason?: 'unmounted' | 'cancelled_by_user' | 'stale';
    }>
  >;

  // --- Tab 3：安心字体 ---
  setTypographyLayers(layers: TypographyLayers): Promise<ActionResult>;
  setReadingPreset(preset: ReadingPreset): ActionResult;
  setReadingOptions(patch: ReadingPatch): ActionResult;
  setTypographyEnabled(enabled: boolean): Promise<ActionResult>;
  selectBodyFont(fontId: FontId | null): Promise<ActionResult>;
  setFontSizePx(rawPx: number | null): Promise<ActionResult>;
  setLineHeight(rawLineHeight: number | null): Promise<ActionResult>;
  resetTypographyStyle(): Promise<ActionResult>;
  uploadLocalFont(file: File): Promise<ActionResult<LocalFontSummary>>;
  deleteLocalFont(fontId: FontId): Promise<ActionResult>;

  // --- Tab 4：存储体检（纯只读） ---
  rescanStorageCheckup(): Promise<ActionResult>;
  setStorageSearchQuery(query: string): void;
}

export type RecoveryMode = Exclude<RuntimeMode, 'normal' | 'cold_checking' | 'draining'>;
export type PersistenceStatus = 'loaded_from_host' | 'save_requested_debounced' | 'save_rejected_page_only';
export type ExitRecoveryResult =
  | { readonly ok: true; readonly data: undefined; readonly persistenceStatus: 'save_requested_debounced' }
  | {
      readonly ok: false;
      readonly error: LightBoatError;
      readonly persistenceStatus: 'save_rejected_page_only';
    };
export type RecoveryState = {
  readonly revision: StateRevision;
  readonly instanceGeneration: InstanceGeneration;
  readonly error: LightBoatError | null;
} & (
  | { readonly mode: 'url_forced_safe'; readonly urlForcedSafe: true }
  | {
      readonly mode: 'persisted_safe';
      readonly urlForcedSafe: false;
      readonly persistenceStatus: PersistenceStatus;
    }
  | {
      readonly mode: Exclude<RecoveryMode, 'url_forced_safe' | 'persisted_safe'>;
      readonly urlForcedSafe: false;
    }
);
export type LightBoatState = BusinessState | RecoveryState;
export interface PersistedRecoveryActions {
  readonly kind: 'persisted_recovery';
  getRecoveryInstructions(): string;
  /** 仅清除已知版本的持久直通标记，用户重载后才恢复业务 */
  exitAndReloadRequired(): Promise<ExitRecoveryResult>;
}
export type LightBoatActions = SafeModeRecoveryActions | PersistedRecoveryActions | LightBoatBusinessActions;
export type LightBoatStateListener = (state: LightBoatState) => void;
export interface ControllerLifecycle {
  getState(): LightBoatState;
  subscribe(listener: LightBoatStateListener): () => void;
  destroy(): void;
}
/** 每次取 actions 都反映当前模式。历史方法本身也必须复核实例是否仍在运行。 */
export type LightBoatController = ControllerLifecycle &
  (
    | { readonly mode: 'normal'; readonly actions: LightBoatBusinessActions }
    | { readonly mode: 'persisted_safe'; readonly actions: PersistedRecoveryActions }
    | {
        readonly mode: 'url_forced_safe' | 'config_safe' | 'destroyed';
        readonly actions: SafeModeRecoveryActions;
      }
  );

export type ArchiveMode = 'manual_remind' | 'auto_step';
export type ChatScopeToken = Brand<symbol, 'ChatScopeToken'>;
export type UnhideToken = Brand<symbol, 'UnhideToken'>;
export interface ArchiveProfile {
  readonly mode: ArchiveMode;
  readonly keep: number;
  readonly threshold: number;
}
export interface ArchiveState {
  readonly scope: ChatScopeToken | null;
  readonly defaults: ArchiveProfile;
  readonly profile: ArchiveProfile;
  readonly hasOverride: boolean;
  readonly pinCount: number;
  readonly protectedCount: number;
  readonly archivableCount: number;
  readonly reminderCount: number;
  readonly pending: boolean;
  readonly saving: boolean;
  readonly writable: boolean;
  readonly autoFuse: LightBoatErrorCode | null;
  readonly lastAutoStage: HideSubmissionOutcome['stage'] | null;
}
export type RowIntent = {
  readonly originalIndex: number;
  readonly rowToken: MessageRowToken;
  readonly chatLoadEpoch: ChatLoadEpoch;
};
export type UnhidePreview =
  | { readonly status: 'idle' }
  | ({
      readonly previewRevision: PreviewRevision;
      readonly targetRange: ClosedIndexRange;
      readonly mode: 'batch' | 'single';
      readonly targetCount: number;
      readonly chatFile: string;
      readonly loadEpoch: ChatLoadEpoch;
    } & (
      | { readonly status: 'ready'; readonly confirmationToken: UnhideToken }
      | { readonly status: 'readonly'; readonly error: LightBoatError }
    ));
export interface ArchiveActions {
  togglePinMessage(input: RowIntent): Promise<ActionResult>;
  clearChatPins(scope: ChatScopeToken): Promise<ActionResult>;
  setArchiveDefaults(input: { readonly keep: number; readonly threshold: number }): Promise<ActionResult>;
  setChatArchive(
    input: { readonly scope: ChatScopeToken } & (
      | { readonly mode: 'inherit' }
      | { readonly mode: 'manual_remind'; readonly keep: number; readonly threshold: number }
      | {
          readonly mode: 'auto_step';
          readonly keep: number;
          readonly threshold: number;
          readonly authorized: true;
        }
    ),
  ): Promise<ActionResult>;
  requestSingleUnhidePreview(input: RowIntent): ActionResult<PreviewRevision>;
  openBatchUnhidePreview(scope: ChatScopeToken): ActionResult<PreviewRevision>;
  cancelUnhidePreview(rev: PreviewRevision): void;
  confirmUnhide(input: {
    readonly confirmationToken: UnhideToken;
    readonly previewRevision: PreviewRevision;
    readonly start?: never;
    readonly end?: never;
  }): Promise<ActionResult<HideSubmissionOutcome>>;
}

export type CheckupDomain = 'databases' | 'buckets' | 'vault' | 'dom';
export type ScanPhase = 'idle' | 'scanning' | 'ready' | 'blocked' | 'timeout' | 'error';
export interface DatabaseEstimate {
  readonly name: string;
  readonly protected: boolean;
  readonly method: 'sample' | 'protected' | 'unavailable';
  readonly sampleCount: number;
  readonly approximateBytes: number | null;
}
export interface BucketEstimate {
  readonly name: string;
  readonly phase: ScanPhase;
  readonly entries: number | null;
  readonly knownBytes: number | null;
  readonly unknownCount: number;
}
export interface VaultMeta {
  readonly id: string;
  readonly key: string;
  readonly rawValue?: never;
  readonly digest?: never;
  readonly value?: never;
  readonly category: StorageSuspectedCategory;
  readonly origin: string;
  readonly deletedAtMs: number;
  readonly approxTextBytes: number;
  readonly source: 'cleanup' | 'overwrite' | 'import';
}
export type CleanupRequest =
  | {
      readonly kind: 'recycle';
      readonly keys: readonly string[];
      readonly scanGeneration: StorageScanGeneration;
    }
  | { readonly kind: 'restore'; readonly id: string }
  | { readonly kind: 'purge'; readonly ids: readonly string[] }
  | { readonly kind: 'clear_bucket'; readonly name: string }
  | { readonly kind: 'import'; readonly json: string }
  | { readonly kind: 'export'; readonly ids: readonly string[] | 'all' };
export type CleanupToken = Brand<symbol, 'CleanupToken'>;
export interface CleanupPreview {
  readonly token: CleanupToken;
  readonly kind: CleanupRequest['kind'];
  readonly names: readonly string[];
  readonly conflict: boolean;
  readonly origin: string;
  readonly entries: number;
}
export interface CleanupReceipt {
  readonly kind: CleanupRequest['kind'];
  readonly completed: number;
  readonly requested: number;
  readonly failed: LightBoatErrorCode | null;
  readonly backedUp: number;
  readonly skipped: boolean;
}
export interface PortableBackup {
  readonly fileName: string;
  readonly mime: 'application/octet-stream';
  readonly json: string;
}
export interface CleanupState {
  readonly phases: Readonly<Record<CheckupDomain, ScanPhase>>;
  readonly databases: readonly DatabaseEstimate[];
  readonly buckets: readonly BucketEstimate[];
  readonly vault: readonly VaultMeta[];
  readonly dom: {
    readonly chatRows: number | null;
    readonly images: number;
    readonly frames: number;
    readonly covered: number | null;
  } | null;
  readonly busy: boolean;
  readonly preview: CleanupPreview | null;
  readonly lastReceipt: CleanupReceipt | null;
}
export interface CleanupActions {
  inspectDomain(domain: CheckupDomain): Promise<ActionResult>;
  measureBucket(name: string): Promise<ActionResult>;
  previewCleanup(request: CleanupRequest): Promise<ActionResult<CleanupPreview>>;
  cancelCleanup(token: CleanupToken): void;
  confirmCleanup(
    token: CleanupToken,
    conflict?: 'overwrite' | 'skip',
  ): Promise<ActionResult<CleanupReceipt & { readonly export?: PortableBackup }>>;
}

/** 诊断数据只在本页内存中存在。字符统一按 JS UTF-16 单元，Token 仅为本地估算。 */
export type PromptBucket = 'system' | 'worldInfo' | 'character' | 'history' | 'lastInput' | 'residual';
export interface PromptMeasure {
  readonly chars: number;
  readonly estimatedTokens: number;
}
export type PromptBuckets = Readonly<Record<PromptBucket, PromptMeasure>>;
export interface GenerationSample {
  readonly id: number;
  readonly startedAtMs: number;
  readonly ttftMs: number | null;
  readonly durationMs: number;
  readonly status: 'ended' | 'stopped' | 'interrupted';
  readonly chars: number | null;
  readonly charsPerSecond: number | null;
  readonly estimatedTokensPerSecond: number | null;
  readonly source: 'text' | 'chat' | 'unknown';
  readonly partial: boolean;
  readonly total: PromptMeasure | null;
  readonly buckets: PromptBuckets | null;
  readonly diff: PromptBuckets | null;
  readonly usage: null;
}
export interface TrafficSample {
  readonly id: number;
  readonly method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' | 'OPTIONS' | 'HEAD' | 'OTHER';
  readonly pathname: string;
  readonly status: number | null;
  readonly ok: boolean;
  readonly durationMs: number;
  readonly reqBytesApprox: number | null;
  readonly resBytesApprox: number | null;
  readonly isStream: boolean;
  readonly startedAtMs: number;
}
export interface TelemetryState {
  readonly enabled: boolean;
  readonly active: {
    readonly id: number;
    readonly startedAtMs: number;
    readonly ttftMs: number | null;
  } | null;
  readonly rounds: readonly GenerationSample[];
  readonly trafficEnabled: boolean;
  readonly traffic: readonly TrafficSample[];
}
export interface TelemetryActions {
  setTelemetryEnabled(enabled: boolean): ActionResult;
  setTrafficEnabled(enabled: boolean): ActionResult;
  clearTelemetry(): void;
}
