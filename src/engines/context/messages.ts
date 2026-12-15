import type { DataView, HostMessage } from '../../adapters/stHost';
import { record } from '../../kernel/results';
import { LIGHTBOAT_LIMITS as L } from '../../types/contract';

export function snippet(text: string) {
  return text
    .slice(0, 320)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, L.messageSnippetMaxChars);
}
function tools(m: HostMessage) {
  const extra = m.extra;
  return record(extra) && ('tool_invocations' in extra || 'tool_call_id' in extra || 'tool_calls' in extra);
}
export function inspectMessage(m: HostMessage | undefined, restoring = false) {
  const hidden = m?.is_system === true || m?.is_hidden === true;
  const x = m?.extra;
  const swipes = m?.swipes,
    id = m?.swipe_id;
  const candidate = Array.isArray(swipes)
    ? typeof id === 'number' &&
      Number.isSafeInteger(id) &&
      id >= 0 &&
      id < swipes.length &&
      swipes[id] === m?.mes
    : swipes === undefined && (id === undefined || id === 0);
  const ordinary =
    !!m &&
    (restoring ? m.is_system === true : m.is_system === false || m.is_system === undefined) &&
    (m.is_hidden === undefined || m.is_hidden === false) &&
    typeof m.is_user === 'boolean' &&
    typeof m.mes === 'string' &&
    !!m.mes.trim() &&
    (x === undefined || (record(x) && x['type'] == null && !tools(m))) &&
    candidate;
  return { ordinary, hidden };
}
/** 区分可读正文与可作为隐藏目标的正文，工具邻楼及 #0 只读。 */
export function classify(messages: readonly HostMessage[], i: number) {
  const { ordinary, hidden } = inspectMessage(messages[i]);
  if (hidden) return 'hidden';
  if (!ordinary) return 'special';
  const before = messages[i - 1],
    after = messages[i + 1];
  return i > 0 && !(before && tools(before)) && !(after && tools(after)) ? 'eligible' : 'visible';
}
export function eligible(messages: readonly HostMessage[], i: number) {
  return classify(messages, i) === 'eligible';
}
/** 原生 /unhide 会清除 is_system，严拒 #0、工具、特殊消息和另有隐藏标记的行。 */
export function restorable(messages: readonly HostMessage[], i: number) {
  const m = messages[i],
    before = messages[i - 1],
    after = messages[i + 1];
  // ST 1.19.1 system-messages.js 的默认系统项不一定有 extra.type。
  const extra = m?.extra;
  return (
    i > 0 &&
    m?.is_system === true &&
    m.name !== 'SillyTavern System' &&
    !(
      record(extra) &&
      (extra['swipeable'] === false || extra['uses_system_ui'] === true || extra['isSmallSys'] === true)
    ) &&
    inspectMessage(m, true).ordinary &&
    !(before && tools(before)) &&
    !(after && tools(after))
  );
}
export function sameSession(a: DataView, b: DataView) {
  const x = a.session,
    y = b.session;
  const accountEqual =
    a.account.status === 'unknown'
      ? b.account.status === 'unknown'
      : b.account.status !== 'unknown' && a.account.accountKey === b.account.accountKey;
  return (
    accountEqual &&
    x.kind === y.kind &&
    (x.kind === 'none' ||
      (y.kind !== 'none' &&
        x.chatFile === y.chatFile &&
        x.loadEpoch === y.loadEpoch &&
        (x.kind === 'single'
          ? y.kind === 'single' && x.entityId === y.entityId
          : y.kind === 'group' && x.groupId === y.groupId)))
  );
}
/** 存字符串引用而非拼接全文或序列化聊天；即使对象被原地编辑也能识别。 */
export function stamp(m: HostMessage) {
  const e = record(m?.extra) ? m.extra : undefined;
  const id = typeof m?.swipe_id === 'number' ? m.swipe_id : 0;
  return [
    m,
    m?.mes,
    m?.name,
    m?.is_system,
    m?.is_hidden,
    m?.is_user,
    m?.swipe_id,
    m?.swipes,
    Array.isArray(m?.swipes) ? m.swipes[id] : undefined,
    Array.isArray(m?.swipe_info) ? m.swipe_info[id] : undefined,
    e,
    e?.['type'],
    e?.['swipeable'],
    e?.['uses_system_ui'],
    e?.['isSmallSys'],
    e?.['tool_invocations'],
    m && tools(m),
    inspectMessage(m).ordinary,
  ];
}
export function sameStamp(a: readonly unknown[], b: readonly unknown[]) {
  return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}
