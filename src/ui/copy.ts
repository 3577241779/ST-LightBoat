import type {
  AccountIdentity,
  FontRegistrationStatus,
  GlyphEvidence,
  HideSubmissionOutcome,
  HostPreferenceState,
  HostTruncationInfo,
  LightBoatError,
  LightBoatErrorCode,
  PersistenceStatus,
  PromptBucket,
  ReadingPreset,
  SingleHideBlockedReason,
  StorageSuspectedCategory,
} from '../types/contract';
import type { ModuleId, ModulePhase, ModuleReason, PerfPreset, ThemeMode } from '../types/perfPorts';
import type { HistoryState, TruncationState } from '../types/historyPorts';
import type { MotionReason } from '../types/motionPorts';

const ERROR_TEXT: Record<LightBoatErrorCode, string> = {
  unsupported: '当前浏览器或宿主环境不支持此项能力。',
  access_denied: '操作被拒绝，或当前处于只读/无权限状态。',
  config_unknown_version: '检测到未知版本的轻舟配置，已切换为只读保护，不会覆盖原配置。',
  config_unreadable: '无法读取轻舟配置，已切换为只读保护，不会覆盖原配置。',
  in_keep_set: '该楼层位于最近 N 条保留区内，受保护不可隐藏。',
  excluded_in_batch: '该楼层已在本次预览中被临时排除。',
  invalid_input: '输入值无效或超出允许范围，请核对后重试。',
  busy: '当前已有操作正在进行，请等待完成后再试。',
  stale_expired: '会话、楼层状态或预览已过期，请重新生成预览后再操作。',
  restore_failed: '未能确认宿主首屏条数已恢复，请在宿主设置中核对。',
  ownership_conflict: '检测到页面节点或资源归属冲突，已安全跳过以防干扰其他扩展。',
  file_missing: '本地字体库中找不到对应文件，可能已被删除或清理。',
  decode_failed: '字体文件解码失败，请确认文件完整且为有效字体格式。',
  quota_exceeded: '浏览器存储空间不足，无法写入该本地字体文件。',
  tx_aborted: '本地数据库事务被中止，列表与数据保持原状。',
  user_cancelled: '操作已取消。',
  command_unverified: '未能核验原生 /hide 命令，仅保留只读预览。',
  command_unavailable: '当前环境未提供原生 /hide 执行入口，已保留只读预览。',
  command_ownership_conflict: '检测到原生 /hide 命令已被其他扩展覆盖或归属无法核验，已停用隐藏提交，仅保留只读预览。',
  confirmation_consumed: '本次一次性确认已消费，如需继续请重新生成预览。',
  parse_rejected: '已调用原生命令，但宿主解析器拒绝了本次命令。',
  dispatched_outcome_unknown: '已发出调用但结果未知，请先核对当前聊天；本页已保守锁定隐藏提交。',
  unknown_error: '执行过程中发生异常，请核对当前状态。',
};

const BLOCKED_REASON_TEXT: Record<SingleHideBlockedReason, string> = {
  group_readonly: '群聊仅支持查找与定位',
  in_keep_set: '位于最近 N 条保留区内',
  invalid_n: '请先输入有效的正整数 N',
  pinned: '已钉选保护',
  excluded_in_batch: '已在本次预览中排除',
  command_unverified: '原生 /hide 尚未核验，仅可预览',
  command_unavailable: '未检测到原生 /hide 命令',
  command_ownership_conflict: '原生 /hide 归属冲突，仅只读',
  submission_busy: '已有隐藏操作处理中',
  host_not_idle: '聊天忙碌、编辑或流式生成中',
  ineligible: '非合格普通消息',
};

const CATEGORY_TEXT: Record<StorageSuspectedCategory, string> = {
  suspected_native_core: '疑似酒馆原生',
  suspected_log_or_debug: '疑似日志/调试',
  suspected_draft_or_temp: '疑似草稿/临时',
  suspected_snapshot_or_backup: '疑似快照/备份',
  suspected_theme_or_style: '疑似主题/样式',
  suspected_extension_data: '疑似扩展数据',
  suspected_unknown: '疑似未归类',
};

const FONT_STATUS_TEXT: Record<FontRegistrationStatus, string> = {
  unselected: '未选择（跟随主题）',
  loading: '加载中…',
  registered: '已注册生效',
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
  if (evidence === 'verified_glyphs') return '已测得多组字形差异';
  if (evidence === 'registered_unverified') return '已注册，宽度证据不足';
  if (evidence === 'fallback_suspected') return '疑似回退';
  return '未测';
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
  residual: '边界残差',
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
  if (account.status === 'single_user_verified') return '单账户模式（已核验）';
  if (account.status === 'multi_user_verified') return '多账户模式（已核验当前账户）';
  if (account.reason === 'unverified_default_fallback') {
    return '多账户身份加载失败（拒绝采信回退默认账户），本地字体库已安全锁定';
  }
  if (account.reason === 'multi_user_load_failed') {
    return '多账户身份未就绪，本地字体库已安全锁定';
  }
  return '宿主账户状态不可用，本地字体库已安全锁定';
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
        title: '持久安全直通已生效',
        detail: '当前从宿主配置读取到持久安全直通标记，轻舟已停用全部业务观察器、减绘与字体注册。',
      };
    case 'save_requested_debounced':
      return {
        tone: 'warn',
        title: '本页已进入安全直通（已请求宿主防抖保存）',
        detail: '本页全部业务已立即停止，并已调用宿主防抖保存；不承诺已落盘，刷新页面后请核对是否保留。',
      };
    case 'save_rejected_page_only':
      return {
        tone: 'danger',
        title: '安全直通仅在本页生效（宿主保存被拒）',
        detail: '本页全部业务已立即停止，但写入宿主设置失败；刷新页面后不会保留此标记，如需强制直通请在网址附加 ?qz_safe=1。',
      };
  }
}

export function formatPreferenceBanner(pref: HostPreferenceState): string | null {
  if (pref.status === 'known_writable') {
    if (pref.pageOnlyFallback) {
      return '偏好写入宿主设置失败，当前改动仅本页临时生效。';
    }
    return null;
  }
  if (pref.status === 'unknown_version_readonly') {
    return `检测到未知配置版本（${pref.detectedVersion ?? '未知'}），已切换只读，不会覆盖原配置。`;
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
        detail: `${outcome.mode === 'single' ? '单楼' : '批量'}范围 #${outcome.targetRange.start}–#${outcome.targetRange.end}（共 ${outcome.targetCount} 条）。`,
      };
    case 'not_invoked':
      return {
        tone: 'warn',
        title: '未调用原生命令（已释放占位）',
        detail: formatError(outcome.error),
      };
    case 'parse_rejected':
      return {
        tone: 'danger',
        title: '已调用执行器，但宿主解析被拒',
        detail: formatError(outcome.error),
      };
    case 'aborted':
      return {
        tone: 'warn',
        title: '已调用执行器，执行被中止',
        detail: formatError(outcome.error),
      };
    case 'thrown':
      return {
        tone: 'danger',
        title: '已调用执行器，但执行发生异常',
        detail: formatError(outcome.error),
      };
    case 'outcome_unknown':
      return {
        tone: 'danger',
        title: outcome.message,
        detail: '本页已保守锁定隐藏提交，请核对当前聊天后再刷新页面。',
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
  history: '自适应补楼',
  truncation: '首屏托管',
  stream: '流式防抢滚',
  cards: '历史卡片',
  effects: '局部特效',
};

const MODULE_PHASE_TEXT: Record<ModulePhase, string> = {
  off: '未启用',
  loading: '加载中',
  mounting: '挂载中',
  active: '已挂载',
  draining: '退出中',
  faulted: '异常',
};

const MODULE_REASON_TEXT: Record<ModuleReason, string> = {
  unsupported: '当前宿主或浏览器不支持',
  owner_conflict: '检测到其他扩展或写者冲突，已自动退让',
  ambiguous_root: '检测到重复同 ID 根节点，已禁用依赖全局 ID 的增强',
  unverified_account: '多账户身份未就绪，已安全锁定',
  loading_chat: '聊天加载中，等待稳定',
  stale: '会话或代次已更新',
  mount_failed: '模块挂载失败，已安全回退',
  cleanup_failed: '卸载清理异常，该模块已熔断',
  dependency: '前置依赖未开启',
  not_authorized: '尚未显式授权',
};

const HISTORY_REASON_TEXT: Record<Exclude<HistoryState['reason'], null>, string> = {
  busy: '已有补楼任务进行中',
  stale: '聊天或视图已变更，已放弃本轮',
  owner_conflict: '检测到其他补楼优化插件，已自动退让',
  unsupported: '当前宿主未暴露安全补楼入口',
  external: '检测到外部补楼操作，已立即让权',
  user: '检测到用户新滚动意图，已暂停自动补楼',
  host_error: '宿主补楼调用发生异常',
  exhausted: '已加载到最早一条消息',
};

const TRUNCATION_REASON_TEXT: Record<Exclude<TruncationState['reason'], null>, string> = {
  owner_conflict: '检测到其他限楼插件或外部归属冲突，已退让',
  invalid_count: '请输入 5–1000 且步长为 5 的有效整数',
  unsupported: '当前页面未找到可校验的首屏条数控件',
  external: '检测到宿主或外部修改了首屏条数，已放权不拉锯',
  host_error: '写入宿主首屏设置时发生异常',
  stale: '账户或会话已切换，原托管记录失效',
};

const MOTION_REASON_TEXT: Record<MotionReason, string> = {
  unsupported: '当前环境或对象不满足安全准入条件',
  owner_conflict: '检测到其他写者或插件接管，已退让',
  stale: '代次或目标已过期',
  busy: '当前正忙',
  restore_failed: '部分卡片恢复未确认，已保留可见后备并熔断同类',
  protocol_failed: '协作卡未返回有效暂停确认（ACK）',
  oscillation: '检测到连续抢滚往返，本轮已自动熔断',
  background: '页面切入后台或失焦，已安全退让',
  media_failed: '静态媒体校验未通过，保持原图不释放',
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

export function formatModuleReason(reason: ModuleReason): string {
  return MODULE_REASON_TEXT[reason];
}

export function formatHistoryReason(reason: Exclude<HistoryState['reason'], null>): string {
  return HISTORY_REASON_TEXT[reason];
}

export function formatTruncationReason(reason: Exclude<TruncationState['reason'], null>): string {
  return TRUNCATION_REASON_TEXT[reason];
}

export function formatMotionReason(reason: MotionReason): string {
  return MOTION_REASON_TEXT[reason];
}
