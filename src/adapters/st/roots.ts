/** 锚点只从当前 Document 的真实宿主子树取得。隐藏的扩展抽屉合法，不以尺寸判归属。 */
function live(doc: Document, node: HTMLElement): boolean {
  return (
    node.ownerDocument === doc && node.isConnected && !node.closest('#bg_tabs,template,.template_element')
  );
}

function candidates(doc: Document, selector: string, parent: ParentNode = doc) {
  return Array.from(parent.querySelectorAll<HTMLElement>(selector)).filter((node) => live(doc, node));
}

export function settingsRoot(doc: Document): HTMLElement | null {
  const blocks = candidates(doc, '#extensions-settings-button > #rm_extensions_block');
  if (blocks.length !== 1) return null;
  const second = candidates(doc, '#extensions_settings2', blocks[0]);
  const cols = second.length ? second : candidates(doc, '#extensions_settings', blocks[0]);
  return cols.length === 1 ? cols[0]! : null;
}

export function chatRoot(doc: Document): HTMLElement | null {
  const roots = candidates(doc, 'body > #sheld > #chat');
  if (roots.length === 1) return roots[0]!;
  // 独立 HTMLDocument 可嵌入纯展示聊天。该路径不授予单例写权限。
  if (!doc.defaultView && !doc.querySelector('#sheld')) return uniqueElement(doc, 'chat');
  return null;
}

export function uniqueElement(doc: Document, id: string): HTMLElement | null {
  if (!/^[\w-]+$/.test(id)) return null;
  const all = doc.querySelectorAll<HTMLElement>('#' + id);
  return all.length === 1 && live(doc, all[0]!) ? all[0]! : null;
}

export function uniqueChat(doc: Document, jq: unknown): HTMLElement | null {
  const root = chatRoot(doc);
  return root &&
    root.matches('body > #sheld > #chat') &&
    uniqueElement(doc, 'chat') === root &&
    doc.getElementById('chat') === root &&
    jq &&
    typeof jq === 'object' &&
    Reflect.get(jq, 'length') === 1 &&
    Reflect.get(jq, '0') === root
    ? root
    : null;
}

export function scopedElement(doc: Document, id: string): HTMLElement | null {
  if (!/^[\w-]+$/.test(id)) return null;
  const found = candidates(doc, '#' + id);
  return found.length === 1 ? found[0]! : null;
}

/** 只监听 ST 背景副本及聊天、原生模板容器的直属增删。 */
export function watchRoots(doc: Document, onChange: () => void): () => void {
  if (typeof MutationObserver === 'undefined') return () => {};
  const seen = new Set<HTMLElement>();
  const observer = new MutationObserver((records) => {
    if (
      records.some(
        (change) =>
          change.target !== doc.body ||
          [...change.addedNodes, ...change.removedNodes].some(
            (node) =>
              node instanceof Element &&
              (node.matches('#bg_tabs,#sheld,#chat,div[name="templatesAndPopupsWrapper"]') ||
                node.querySelector('#bg_tabs,#sheld,#chat')),
          ),
      )
    )
      onChange();
  });
  // 背景容器本身也可能延迟创建。只订阅直属增删，不追踪全页子树。
  if (doc.body) observer.observe(doc.body, { childList: true });
  for (const node of [doc.getElementById('bg_tabs'), chatRoot(doc)?.parentElement]) {
    if (
      !node ||
      !node.isConnected ||
      node.ownerDocument !== doc ||
      node === doc.body ||
      node === doc.documentElement ||
      seen.has(node)
    )
      continue;
    seen.add(node);
    observer.observe(node, { childList: true, subtree: node.id === 'bg_tabs' });
  }
  return () => {
    observer.disconnect();
    seen.clear();
  };
}

/** Native character templates themselves use .template_element; regular live anchors must not. */
export function avatarWrapper(doc: Document) {
  const [only, duplicate] = candidates(doc, 'body > div[name="templatesAndPopupsWrapper"]');
  return only && !duplicate ? only : null;
}

export function avatarTemplate(doc: Document) {
  const roots = Array.from(doc.querySelectorAll<HTMLElement>('#character_template')).filter(
    (el) => el.isConnected && el.ownerDocument === doc && !el.closest('#bg_tabs,template'),
  );
  const node = roots[0];
  return roots.length === 1 &&
    node?.matches('div.template_element') &&
    node.parentElement === avatarWrapper(doc)
    ? node
    : null;
}
