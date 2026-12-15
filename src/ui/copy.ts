import type {
  AccountIdentity,
  AvatarState,
  FontRegistrationStatus,
  GlyphEvidence,
  HideSubmissionOutcome,
  HostPreferenceState,
  HostTruncationInfo,
  LightBoatError,
  LightBoatErrorCode,
  OverviewMetric,
  OverviewState,
  PeerCapability,
  PeerEvidence,
  PeerId,
  PersistenceStatus,
  ProfilePersistence,
  PromptBucket,
  ReadingPreset,
  SingleHideBlockedReason,
  StorageSuspectedCategory,
  TrialCapability,
  TrialState,
} from '../types/contract';
import type { ModuleId, ModulePhase, ModuleReason, PerfPreset, ThemeMode } from '../types/perfPorts';
import type { HistoryState, TruncationState } from '../types/historyPorts';
import type { MotionReason } from '../types/motionPorts';

const ERROR_TEXT: Record<LightBoatErrorCode, string> = {
  unsupported: '你的浏览器或当前环境暂不支持这个功能，已自动跳过。',
  access_denied: '现在无法执行这个操作。请先确认相关总开关已打开、账户已正常登录。',
  config_unknown_version: '发现一份更新版本的轻舟设置，为了不弄坏它，本页只读不保存。请把轻舟升级到最新版。',
  config_unreadable: '轻舟设置读取失败，本页只读不保存，原设置不会被覆盖。可刷新页面重试。',
  in_keep_set: '这条在“保留最新 N 条”范围内，不会被隐藏。想隐藏它，请把保留条数调小。',
  excluded_in_batch: '你已在本次预览里取消勾选这条，它这次不会被隐藏。',
  invalid_input: '填写的内容不在允许范围内，请按输入框旁的提示修改。',
  busy: '上一个操作还没做完，请稍等几秒再点。',
  stale_expired: '聊天内容或状态刚刚有变化，这次操作已失效。请刷新或重新点击预览。',
  restore_failed: '没能确认“首次显示条数”已改回原值，请到酒馆「用户设置 → 聊天」里核对。',
  ownership_conflict: '另一个插件正在管这块功能或设置已被其他位置改过，轻舟已主动让开，避免互相覆盖。',
  file_missing: '找不到这个字体文件，可能已被删除或清理。请重新上传。',
  decode_failed: '这个字体文件打不开，可能已损坏。请换一个有效的 .woff2 / .ttf / .otf 文件。',
  quota_exceeded: '浏览器存储空间不足，存不下这个文件。可以到「存储」页清理后再试。',
  tx_aborted: '保存被浏览器中断了，列表与数据保持原状。请再试一次。',
  user_cancelled: '已取消。',
  command_unverified: '暂时无法确认酒馆的隐藏功能可用，现在只能看预览、不能执行隐藏。可刷新页面重试。',
  command_unavailable: '当前酒馆环境未提供原生隐藏功能，只能看预览。',
  command_ownership_conflict: '酒馆的隐藏功能已被其他插件改动，为了不隐藏错消息，轻舟仅提供预览。',
  confirmation_consumed: '这次确认已经用过了。要继续，请重新点「预览」。',
  parse_rejected: '酒馆没有接受这次隐藏请求，聊天没有变化。请刷新后重试。',
  dispatched_outcome_unknown: '隐藏请求已发出，但不确定是否成功。请先翻看聊天确认，刷新页面后才能继续隐藏。',
  unknown_error: '出了点意外，操作可能没完成。请检查当前聊天和设置。',
};

const BLOCKED_REASON_TEXT: Record<SingleHideBlockedReason, string> = {
  group_readonly: '群聊只能查找，不能隐藏',
  in_keep_set: '在保留范围内',
  invalid_n: '请先填好保留条数',
  pinned: '已钉住，不会被隐藏',
  excluded_in_batch: '本次已取消勾选',
  command_unverified: '隐藏功能未就绪，只能预览',
  command_unavailable: '酒馆不支持隐藏',
  command_ownership_conflict: '被其他插件占用，只能预览',
  submission_busy: '正在隐藏，请稍候',
  host_not_idle: '正在生成或编辑，稍后再试',
  ineligible: '这类消息不能隐藏',
};

const CATEGORY_TEXT: Record<StorageSuspectedCategory, string> = {
  suspected_native_core: '可能是酒馆自带',
  suspected_log_or_debug: '可能是日志',
  suspected_draft_or_temp: '可能是草稿',
  suspected_snapshot_or_backup: '可能是旧备份',
  suspected_theme_or_style: '可能是主题',
  suspected_extension_data: '可能是插件数据',
  suspected_unknown: '未知用途',
};

const FONT_STATUS_TEXT: Record<FontRegistrationStatus, string> = {
  unselected: '跟随酒馆主题',
  loading: '加载中…',
  registered: '已生效',
  file_missing: '文件缺失',
  load_failed: '加载失败',
};

export function formatErrorCode(code: LightBoatErrorCode): string {
  return ERROR_TEXT[code];
}

export function formatError(err: LightBoatError | null | undefined): string {
  if (!err) return '';
  return ERROR_TEXT[err.code];
}

export function formatBlockedReason(reason: SingleHideBlockedReason | null): string {
  if (!reason) return '';
  return BLOCKED_REASON_TEXT[reason];
}

export function formatStorageCategory(cat: StorageSuspectedCategory): string {
  return CATEGORY_TEXT[cat];
}

export function formatFontStatus(status: FontRegistrationStatus): string {
  return FONT_STATUS_TEXT[status];
}

export function formatGlyphEvidence(evidence: GlyphEvidence | null | undefined): string {
  if (evidence === 'verified_glyphs') return '已确认生效';
  if (evidence === 'registered_unverified') return '已加载，效果待确认';
  if (evidence === 'fallback_suspected') return '可能没生效';
  return '未检测';
}

const READING_PRESET_TEXT: Record<ReadingPreset, string> = {
  default: '原版默认',
  novel: '网文沉浸',
  soft_eye: '护眼柔和',
  compact_mobile: '紧凑手机',
};

export function formatReadingPreset(preset: ReadingPreset): string {
  return READING_PRESET_TEXT[preset];
}

const PROMPT_BUCKET_TEXT: Record<PromptBucket, string> = {
  system: '系统提示',
  worldInfo: '世界书',
  character: '角色卡',
  history: '历史对话',
  lastInput: '末条输入',
  residual: '其他（无法归类）',
};

export function formatPromptBucket(bucket: PromptBucket): string {
  return PROMPT_BUCKET_TEXT[bucket];
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KiB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MiB`;
  return `${(mb / 1024).toFixed(2)} GiB`;
}

export function formatTruncation(info: HostTruncationInfo): string {
  if (info.status === 'paginated') return `${info.count} 条`;
  if (info.status === 'unlimited_zero') return '不按条数分页（值为 0）';
  return '不可用';
}

export function formatAccountStatus(account: AccountIdentity): string {
  if (account.status === 'single_user_verified') return '单账户模式（已就绪）';
  if (account.status === 'multi_user_verified') return '多账户模式（当前账户已就绪）';
  if (account.reason === 'unverified_default_fallback') {
    return '多账户身份加载失败，为防串号已暂时锁定本地字体库';
  }
  if (account.reason === 'multi_user_load_failed') {
    return '多账户身份未就绪，本地字体库已暂时锁定';
  }
  return '账户状态不可用，本地字体库已暂时锁定';
}

export function formatPersistenceStatus(status: PersistenceStatus): {
  readonly tone: 'warn' | 'danger';
  readonly title: string;
  readonly detail: string;
} {
  switch (status) {
    case 'loaded_from_host':
      return {
        tone: 'warn',
        title: '轻舟已暂停（刷新仍生效）',
        detail: '当前读取到暂停标记，轻舟已停用全部优化与字体调整，不会改动聊天和酒馆文件。',
      };
    case 'save_requested_debounced':
      return {
        tone: 'warn',
        title: '轻舟已在本页暂停（已请求酒馆保存）',
        detail: '本页功能已全部停止并已请求保存；无法证明已写入磁盘，刷新页面后请核对是否保留。',
      };
    case 'save_rejected_page_only':
      return {
        tone: 'danger',
        title: '轻舟已暂停（仅在本页生效，保存被拒）',
        detail: '本页功能已停止，但酒馆没能保存暂停标记；刷新后会恢复，如需强制暂停请在网址后加 ?qz_safe=1。',
      };
  }
}

export function formatPreferenceBanner(pref: HostPreferenceState): string | null {
  if (pref.status === 'known_writable') {
    if (pref.pageOnlyFallback) {
      return '设置没能保存进酒馆，当前改动只在刷新前生效。';
    }
    return null;
  }
  if (pref.status === 'unknown_version_readonly') {
    return `发现一份更新版本的轻舟设置（版本 ${pref.detectedVersion ?? '未知'}），本页只读不保存，不会覆盖原设置。`;
  }
  return formatError(pref.error);
}

export function formatSubmissionOutcome(outcome: HideSubmissionOutcome): {
  readonly tone: 'success' | 'warn' | 'danger';
  readonly title: string;
  readonly detail: string;
} {
  switch (outcome.stage) {
    case 'submitted':
      return {
        tone: 'success',
        title: outcome.message,
        detail: `${outcome.mode === 'single' ? '单条' : '批量'}范围 #${outcome.targetRange.start}–#${outcome.targetRange.end}（共 ${outcome.targetCount} 条）。`,
      };
    case 'not_invoked':
      return {
        tone: 'warn',
        title: '未执行隐藏（聊天无变化）',
        detail: formatError(outcome.error),
      };
    case 'parse_rejected':
      return {
        tone: 'danger',
        title: '酒馆没有接受这次隐藏请求',
        detail: formatError(outcome.error),
      };
    case 'aborted':
      return {
        tone: 'warn',
        title: '隐藏操作已中止',
        detail: formatError(outcome.error),
      };
    case 'thrown':
      return {
        tone: 'danger',
        title: '隐藏过程出现异常',
        detail: formatError(outcome.error),
      };
    case 'outcome_unknown':
      return {
        tone: 'danger',
        title: outcome.message,
        detail: '不确定是否成功，为安全起见已锁定隐藏操作。请先检查当前聊天后再刷新页面。',
      };
  }
}

const PRESET_TEXT: Record<PerfPreset, string> = {
  conservative: '保守',
  balanced: '均衡',
  aggressive: '极速',
};

const THEME_TEXT: Record<ThemeMode, string> = {
  auto: '跟随酒馆',
  dark: '极夜深色',
  warm: '温润羊皮纸',
  'high-contrast': '高对比',
};

const MODULE_LABEL: Record<ModuleId, string> = {
  history: '自动加载更早消息',
  truncation: '首次显示条数',
  stream: '生成时不抢滚动',
  cards: '旧消息卡片折叠',
  effects: '减少特效卡顿',
};

const MODULE_PHASE_TEXT: Record<ModulePhase, string> = {
  off: '未开启',
  loading: '准备中',
  mounting: '准备中',
  active: '运行中',
  draining: '正在关闭',
  faulted: '已暂停',
};

const MODULE_REASON_TEXT: Record<ModuleReason, string> = {
  unsupported: '当前浏览器或环境暂不支持',
  owner_conflict: '另一个插件正在管这块，已自动让开',
  ambiguous_root: '页面结构异常，这项已暂停以免出错',
  unverified_account: '账户还没加载好，暂时锁定',
  loading_chat: '聊天加载中，等待稳定',
  stale: '聊天已切换，已重新开始',
  mount_failed: '启动这项时出错，已安全恢复',
  cleanup_failed: '这项关闭时出错，已停用',
  dependency: '需要先开启前置项',
  not_authorized: '需要你手动开启',
};

const HISTORY_REASON_TEXT: Record<Exclude<HistoryState['reason'], null>, string> = {
  busy: '正在加载更早消息',
  stale: '聊天或视图已变化，已跳过本轮',
  owner_conflict: '检测到其他自动加载插件，已自动让开',
  unsupported: '当前酒馆未提供安全加载入口',
  external: '你手动加载了消息，自动加载已让开',
  user: '检测到你的新滚动操作，已暂停自动加载',
  host_error: '酒馆加载消息时出错',
  exhausted: '已经加载到最早一条消息',
};

const TRUNCATION_REASON_TEXT: Record<Exclude<TruncationState['reason'], null>, string> = {
  owner_conflict: '其他插件在管显示条数，已让开',
  invalid_count: '请输入 5–1000 且为 5 的倍数的整数',
  unsupported: '当前页面未找到显示条数设置框',
  external: '显示条数被手动改过，轻舟不再干预',
  host_error: '修改酒馆显示条数时出错',
  stale: '账户或聊天已切换，原设置不再生效',
};

const MOTION_REASON_TEXT: Record<MotionReason, string> = {
  unsupported: '当前环境或内容暂不满足安全条件',
  owner_conflict: '其他插件在管这块，已自动让开',
  stale: '内容已变化，本次跳过',
  busy: '当前正忙',
  restore_failed: '有卡片没能确认恢复，已保留原样并暂停这项',
  protocol_failed: '这张卡片不支持暂停，已跳过',
  media_failed: '部分媒体未能暂停，已保留原样并跳过',
  oscillation: '检测到滚动来回拉扯，已暂停保护',
  background: '页面切到后台，已暂时让开',
};

export function formatPerfPreset(preset: PerfPreset): string {
  return PRESET_TEXT[preset];
}

export function formatThemeMode(mode: ThemeMode): string {
  return THEME_TEXT[mode];
}

export function formatModuleLabel(id: ModuleId): string {
  return MODULE_LABEL[id];
}

export function formatModulePhase(phase: ModulePhase): string {
  return MODULE_PHASE_TEXT[phase];
}

export function formatModuleReason(reason: ModuleReason | null): string {
  return reason ? MODULE_REASON_TEXT[reason] : '';
}

export function formatHistoryReason(reason: HistoryState['reason']): string {
  return reason ? HISTORY_REASON_TEXT[reason] : '';
}

export function formatTruncationReason(reason: TruncationState['reason']): string {
  return reason ? TRUNCATION_REASON_TEXT[reason] : '';
}

export function formatMotionReason(reason: MotionReason | null): string {
  return reason ? MOTION_REASON_TEXT[reason] : '';
}

// ============================================================================
// v0.5 新增：配置持久化、头像试点、6 插件共存、总览诊断与试用文案
// ============================================================================

export function formatProfilePersistence(p: ProfilePersistence): {
  readonly tone: 'default' | 'accent' | 'success' | 'warn' | 'danger';
  readonly label: string;
  readonly detail: string;
} {
  switch (p) {
    case 'loaded':
      return {
        tone: 'default',
        label: '已读取',
        detail: '当前账户设置已读取（修改后将向酒馆请求保存；是否落盘以刷新后核对为准）。',
      };
    case 'saving':
      return {
        tone: 'accent',
        label: '正在保存…',
        detail: '正在向酒馆请求保存当前账户设置…',
      };
    case 'requested':
      return {
        tone: 'success',
        label: '已请求保存',
        detail: '已请求酒馆保存（是否写入磁盘以酒馆实际保存为准，刷新后可核对）。',
      };
    case 'page_only':
      return {
        tone: 'warn',
        label: '仅本页生效',
        detail: '酒馆拒绝或未完成本次保存，刷新后会恢复；可点「重试保存」。',
      };
    case 'conflict':
      return {
        tone: 'danger',
        label: '检测到外部改动',
        detail: '其他位置修改了这份设置，轻舟已停止写入以免覆盖，请刷新页面核对。',
      };
    case 'readonly':
      return {
        tone: 'warn',
        label: '只读锁定',
        detail: '当前账户或设置版本无法确认，新增写入（头像设置、阅读持久化、试用保留）已锁定。',
      };
  }
}

const PEER_NAME: Record<PeerId, string> = {
  baibai: '柏宝箱',
  cocktail: '鸡尾酒',
  cocktailPlus: '鸡尾酒+',
  hide: '隐藏助手',
  ny: 'Ny 字体管理器',
  traffic: '请求透视镜',
};

export function formatPeerName(id: PeerId): string {
  return PEER_NAME[id];
}

const PEER_STATUS_TEXT: Record<PeerEvidence['status'], string> = {
  unknown: '无法确认',
  disabled: '已禁用',
  enabled: '已启用',
  active: '正在接管',
};

export function formatPeerStatus(status: PeerEvidence['status']): string {
  return PEER_STATUS_TEXT[status];
}

const PEER_CAP_TEXT: Record<PeerCapability, string> = {
  fluidity: '长聊渲染',
  autoHistory: '自动加载更早消息',
  foldCode: '折叠长代码块',
  avatar: '角色头像按需加载',
  typography: '正文字体',
  dialogue: '对话引号字体',
  reading: '阅读排版',
  traffic: '请求记录',
  autoHide: '自动隐藏',
  sendWindow: '发送窗口裁剪',
  regexRefresh: '正则刷新',
  regexDrag: '正则拖拽',
  presetDrag: '预设拖拽',
  worldDrag: '世界书拖拽',
  worldSelect: '世界书选项',
  css: '自定义样式',
  compression: '保存压缩',
  characterPrefetch: '角色预加载',
  highlight: '代码高亮',
};

export function formatPeerCapability(cap: PeerCapability): string {
  return PEER_CAP_TEXT[cap];
}

export function formatAvatarReason(avatar: AvatarState, blocker?: PeerId): string {
  switch (avatar.reason) {
    case 'off':
      return '未开启';
    case 'waiting':
      return '等待聊天或角色列表模板就绪';
    case 'not_yet_rendered':
      return '已接入，等待下次角色列表渲染（不会重绘已有头像）';
    case 'applied':
      return `当前已处理 ${avatar.processedCount} 张新渲染头像（不换算为节省的请求数）`;
    case 'peer_active':
      return blocker
        ? `已让给「${formatPeerName(blocker)}」接管`
        : '已让给其他头像加载功能接管';
    case 'unsupported':
      return '当前环境不支持原生图片按需加载';
    case 'ownership_lost':
      return '角色模板已被其他功能改动，已主动让开';
    case 'load_failed':
      return '观察到新头像加载失败，已自动撤回（请检查后手动关闭再开启）';
  }
}

const TRIAL_CAP_TEXT: Record<TrialCapability, string> = {
  fluidity: '长聊纯文字减负',
  streamGuard: '生成时不抢滚动',
  coverCards: '旧卡片视觉折叠',
  foldCode: '长代码块折叠',
};

export function formatTrialCapability(cap: TrialCapability): string {
  return TRIAL_CAP_TEXT[cap];
}

export function formatTrialReason(reason: TrialState['reason']): string {
  switch (reason) {
    case 'off':
      return '未开启';
    case 'pending':
      return '准备中';
    case 'active':
      return '生效中';
    case 'peer_active':
      return '已由其他插件接管';
    case 'benchmark_failed':
      return '当前版本实测未达标，暂不开放试用';
    default:
      return MODULE_REASON_TEXT[reason];
  }
}

export function formatOverviewReason(reason: OverviewMetric['reason']): string {
  switch (reason) {
    case null:
      return '';
    case 'not_sampled':
      return '尚未采样';
    case 'unavailable':
      return '当前环境不可读取';
    case 'ambiguous':
      return '页面存在重复容器，仅部分可确认';
    case 'scope_changed':
      return '聊天或账户已切换，结果已旧';
    case 'missing_event':
      return '本轮尚未收到酒馆事件（不误报为 0）';
    case 'partial_evidence':
      return '部分范围不可读取，仅为已确认部分';
    case 'editing':
      return '样式框正在编辑（含未保存内容）';
    case 'previous_scan':
      return '来自上一次存储扫描';
    case 'guidance_only':
      return '仅作地址与配置引导，不代表实测网速';
  }
}

export function formatConnectionCategory(cat: OverviewState['connection']['category']): string {
  if (cat === 'local') return '本机地址';
  if (cat === 'private_hint') return '私网地址提示';
  return '其他或未知';
}
