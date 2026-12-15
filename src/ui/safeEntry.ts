/**
 * ?qz_safe=1 冷启动极简恢复入口（零 Preact、零业务模块导入、零 IDB/聊天读取）。
 * 仅在 URL 命中强制安全直通时由 src/index.ts 动态加载。
 */
import type { SafeModeRecoveryActions } from '../types/contract';
import { LIGHTBOAT_META } from '../types/contract';

const ENTRY_CARD_ID = `${LIGHTBOAT_META.prefix}-entry-card`;
const OWNER_ATTR = `data-${LIGHTBOAT_META.prefix}-owner`;

export function mountColdSafeRecoveryCard(
  actions: SafeModeRecoveryActions,
  doc: Document = document,
): () => void {
  const container = doc.getElementById('extensions_settings2') ?? doc.getElementById('extensions_settings');
  if (!container) return () => {};

  const existing = doc.getElementById(ENTRY_CARD_ID);
  if (existing && existing.getAttribute(OWNER_ATTR) !== '1') {
    // 撞名且非轻舟所有节点，跳过不接管（R6）
    return () => {};
  }
  if (existing) existing.remove();

  const host = doc.createElement('div');
  host.id = ENTRY_CARD_ID;
  host.setAttribute(OWNER_ATTR, '1');

  const shadow = host.attachShadow({ mode: 'open' });
  const style = doc.createElement('style');
  style.textContent = `
    :host { display: block; margin: 8px 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .card {
      background: rgba(24, 30, 46, 0.96);
      color: #f1f5f9;
      border: 1px solid rgba(251, 191, 36, 0.55);
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13px;
      line-height: 1.5;
    }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .title { font-weight: 700; font-size: 14px; color: #fbbf24; }
    .desc { color: #cbd5e1; margin: 0; }
  `;

  const card = doc.createElement('div');
  card.className = 'card';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', `${LIGHTBOAT_META.displayName} 安全直通恢复入口`);

  const head = doc.createElement('div');
  head.className = 'head';

  const title = doc.createElement('span');
  title.className = 'title';
  title.textContent = `🛡️ ${LIGHTBOAT_META.displayName} v${LIGHTBOAT_META.version} · URL 强制安全直通`;

  const desc = doc.createElement('p');
  desc.className = 'desc';
  desc.textContent = actions.getRecoveryInstructions();

  head.appendChild(title);
  card.appendChild(head);
  card.appendChild(desc);
  shadow.appendChild(style);
  shadow.appendChild(card);

  container.appendChild(host);

  return () => {
    if (host.getAttribute(OWNER_ATTR) === '1' && host.isConnected) {
      host.remove();
    }
  };
}
