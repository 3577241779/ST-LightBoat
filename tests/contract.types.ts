import type {
  VerifiedAccountKey,
  LightBoatBusinessActions,
  LightBoatError,
  HidePreviewState,
  HideSubmissionState,
  HideSubmissionOutcome,
  NavigatorMessageRow,
  LightBoatController,
  StorageCheckupItem,
} from '../src/types/contract';
declare const actions: LightBoatBusinessActions;
declare const old: Extract<HidePreviewState, { status: 'ready_single' }>;
declare const unknown: Extract<HideSubmissionOutcome, { stage: 'outcome_unknown' }>;
declare const controller: LightBoatController;
declare const hidden: Extract<NavigatorMessageRow, { kind: 'non_eligible_or_hidden' }>;
declare const key: StorageCheckupItem;

const forged = {
  confirmationToken: old.confirmationToken,
  previewRevision: old.previewRevision,
  start: 1,
  end: 8,
};
// @ts-expect-error 合法确认也不允许附带另一组目标
actions.confirmHide(forged);
// @ts-expect-error 裸范围
actions.confirmHide({ start: 1, end: 3 });
// @ts-expect-error 命令文本
actions.confirmHide('/hide 1-3');
// @ts-expect-error 布尔值不能签发授权
actions.confirmHide(true);
// @ts-expect-error 业务调用不应能读出确认令牌字符串
const text: string = old.confirmationToken;
const leak: LightBoatError = {
  code: 'access_denied',
  scope: 'cleaner',
  // @ts-expect-error 错误不允许夹带原值
  message: 'raw storage value',
  retryable: false,
  readonlyFallback: true,
};
// @ts-expect-error 结果未知不能进入空闲
const idle: HideSubmissionState = { status: 'idle', lastOutcome: unknown };
const leakedRow = { ...hidden, snippet: 'full text' };
// @ts-expect-error 隐藏行不可附加摘要
const row: NavigatorMessageRow = leakedRow;
const leakedKey = { ...key, value: 'private' };
// @ts-expect-error 体检行不得含原值
const item: StorageCheckupItem = leakedKey;
// @ts-expect-error 字体 ID 禁止普通字符串
actions.selectBodyFont('default-user');
// @ts-expect-error 直通控制器不允许配业务动作
const unsafe: LightBoatController = { ...controller, mode: 'url_forced_safe', actions };

declare const submitted: Extract<HideSubmissionOutcome, { stage: 'submitted'; mode: 'single' }>;
// @ts-expect-error 已提交单楼不能声称提交两条
const double: HideSubmissionOutcome = { ...submitted, targetCount: 2 };
// @ts-expect-error 无账户证据的回退字符串没有权限
const partition: VerifiedAccountKey = 'default-user';
if (controller.mode === 'url_forced_safe') {
  // @ts-expect-error 强制直通无提交动作
  controller.actions.confirmHide(old);
}
// @ts-expect-error 单楼范围不能由外部裸数字拼接
const single: typeof old = { ...old, targetRange: { start: 1, end: 2 } };

import type { PerfState, EntryService } from '../src/types/perfPorts';
declare const perf: PerfState;
declare const entry: EntryService;
// @ts-expect-error 不能构造下一阶段面板写命令
actions.setPerfFeature('regexBatch', true);
// @ts-expect-error 子能力必须接收布尔值
actions.setPerfFeature('releaseMedia', 1);
// @ts-expect-error 不接收残留 schema 的整包写回
actions.setPerfPreset({ perfPreset: 'balanced', releaseMedia: true });
// @ts-expect-error 不允许宿主或命令句柄出现在入口摘要
entry.subscribeEntrySummary((s) => s.executeSlashCommandsWithOptions('/hide 1-2'));
// @ts-expect-error 卡片状态不可泄露消息或原节点
perf.cards.messageHandle;
// @ts-expect-error 状态是只读快照
perf.preferences.keep = 0;
// @ts-expect-error 旁键主题不能持久化任意 CSS
actions.setThemeMode('url(unknown)');
// @ts-expect-error 非法首屏输入
actions.applyHostTruncation('10');
// @ts-expect-error 入口本身不含任何隐藏授权
entry.confirmHide(old);

declare const archiveToken: import('../src/types/contract').ChatScopeToken;
declare const vaultToken: import('../src/types/contract').CleanupToken;
// @ts-expect-error 自动设置不得默认授权
actions.setChatArchive({ mode: 'auto_step', scope: archiveToken, keep: 8, threshold: 2 });
// @ts-expect-error 删除请求必须绑定真实扫描代次
actions.previewCleanup({ kind: 'recycle', keys: ['a'] });
// @ts-expect-error 不同用途的确认票不可混用
actions.confirmUnhide({ confirmationToken: vaultToken, previewRevision: old.previewRevision });
// @ts-expect-error 不接受裸键提交
actions.confirmCleanup('log');
// @ts-expect-error 未授权 IndexedDB 删库
actions.previewCleanup({ kind: 'delete_db', name: 'st_lightboat_fonts' });
declare const metaRow: import('../src/types/contract').VaultMeta;
// @ts-expect-error 禁止在公开回收站元数据夹带原文
const leakedVault: typeof metaRow = { ...metaRow, rawValue: 'raw' };

declare const snapshot: import('../src/types/contract').TelemetryState;
// @ts-expect-error 流量状态不含原始 URL
snapshot.traffic[0]!.url;
// @ts-expect-error 上下文只能读统计
snapshot.rounds[0]!.prompt;
// @ts-expect-error 禁止任意 CSS 输入
actions.setReadingOptions({ maxWidthPx: 'url(...)' });
// @ts-expect-error 旁路无正文开关
actions.setTrafficEnabled({ body: true });
// @ts-expect-error 不允许用任意 CSS 作为系统字体
const unsafeBinding: import('../src/types/contract').FontBinding = { kind: 'system', stack: 'url(foo)' };
