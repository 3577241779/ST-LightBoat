import type {
  AccountIdentity,
  FontRegistrationStatus,
  HideSubmissionOutcome,
  HostPreferenceState,
  HostTruncationInfo,
  LightBoatError,
  LightBoatErrorCode,
  PersistenceStatus,
  SingleHideBlockedReason,
  StorageSuspectedCategory,
} from '../types/contract';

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
