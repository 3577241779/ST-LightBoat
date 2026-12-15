import type { HostContext } from '../stHost';
import { chatRoot, scopedElement } from './roots';
import { watchPeerHead } from './peerObservers';

const identities = {
  baibai: ['柏宝箱', '柏柏', '1.2.1', 'dist/index.js?ver=1.2.1'],
  cocktail: ['鸡尾酒', 'Limerence', '0.1.17', 'index.js'],
  cocktailPlus: ['鸡尾酒+', 'Limerence', '0.1.24', 'dist/index.js'],
  hide: ['隐藏助手', 'uhhhh15', '4.5.2', 'index.js'],
  ny: ['Ny字体管理器', 'Ny', '1.2.0', 'index.js'],
  traffic: ['请求透视镜 (Traffic Inspector)', 'NorocosA', '1.1.11', 'index.js'],
} as const;
export type PeerId = keyof typeof identities;
export type PeerCapability =
  | 'fluidity'
  | 'autoHistory'
  | 'foldCode'
  | 'avatar'
  | 'typography'
  | 'dialogue'
  | 'reading'
  | 'traffic'
  | 'autoHide'
  | 'sendWindow'
  | 'regexRefresh'
  | 'regexDrag'
  | 'presetDrag'
  | 'worldDrag'
  | 'worldSelect'
  | 'css'
  | 'compression'
  | 'characterPrefetch'
  | 'highlight';
export interface PeerEvidence {
  readonly status: 'unknown' | 'disabled' | 'enabled' | 'active';
  readonly active: readonly PeerCapability[];
}
export interface CoexistenceState {
  readonly peers: Readonly<Record<PeerId, PeerEvidence>>;
  readonly blocked: Readonly<Partial<Record<PeerCapability, PeerId>>>;
}

const ids = Object.keys(identities) as PeerId[];
function object(value: unknown): value is object {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
// Never invoke an extension's getter or fall back to an inherited marker.
function data(source: unknown, key: string): unknown {
  if (!source || (typeof source !== 'object' && typeof source !== 'function')) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  if (descriptor && !Object.hasOwn(descriptor, 'value')) throw Error('ambiguous');
  return descriptor?.value;
}

function registry(extensions: unknown): Partial<Record<PeerId, PeerEvidence['status']>> {
  const names = data(extensions, 'extensionNames');
  const find = data(extensions, 'findExtension');
  const manifest = data(extensions, 'getExtensionManifest');
  if (
    !Array.isArray(names) ||
    names.length > 512 ||
    typeof find !== 'function' ||
    typeof manifest !== 'function'
  )
    return {};
  const result: Partial<Record<PeerId, PeerEvidence['status']>> = {};
  for (let i = 0; i < names.length; i++) {
    const name = data(names, String(i));
    if (typeof name !== 'string' || !name.startsWith('third-party/')) continue;
    const info: unknown = manifest(name);
    const id = ids.find((k) => identities[k][0] === data(info, 'display_name'));
    if (!id) continue;
    const [, author, version, js] = identities[id];
    const extension: unknown = find(name);
    const enabled = data(extension, 'enabled');
    result[id] =
      result[id] ||
      data(extension, 'name') !== name ||
      typeof enabled !== 'boolean' ||
      data(info, 'author') !== author ||
      data(info, 'version') !== version ||
      data(info, 'js') !== js ||
      (id === 'hide' && data(info, 'generate_interceptor') !== 'HideHelper_interceptGeneration')
        ? 'unknown'
        : enabled
          ? 'enabled'
          : 'disabled';
  }
  return result;
}

function avatarMarker(view: unknown) {
  const state = data(
    data(view, '__baiBaiToolkitExtensionInstalled'),
    '__baiBaiToolkitCharacterListAvatarLazyLoad',
  );
  return (
    data(state, 'enabled') === true &&
    [data(state, 'patchedAppend'), data(state, 'patchedNativeAppend')].some(
      (v) => typeof v === 'function' && data(v, '__baiBaiToolkitCharacterListAvatarLazyLoadPatched') === true,
    )
  );
}
export function avatarOccupied(doc: Document): boolean {
  try {
    // Owner conflict protection does not attribute an unidentified patch to a specific extension.
    return (
      avatarMarker(doc.defaultView) ||
      !!doc.head?.querySelector('style#bai_bai_toolkit_character_list_avatar_lazy_load_style') ||
      !!scopedElement(doc, 'rm_print_characters_block')?.querySelector(
        '.bai-bai-toolkit-lazy-avatar-pending,.bai-bai-toolkit-lazy-avatar-shell',
      )
    );
  } catch {
    return true;
  }
}

function baiBai(doc: Document, settings: unknown, mark: (key: PeerCapability) => void) {
  const owner = data(doc.defaultView, '__baiBaiToolkitExtensionInstalled');
  if (!object(owner) || !object(settings)) return;
  const chat = chatRoot(doc);
  if (
    data(settings, 'longChatDomRenderOptimizationEnabled') === true &&
    chat?.classList.contains('bai-bai-toolkit-long-chat-render-optimized') &&
    chat.querySelector(':scope > .mes.bai-bai-toolkit-long-chat-contained')
  )
    mark('fluidity');
  const methods = data(data(doc.defaultView, 'jQuery'), 'fn');
  const append = data(methods, 'append');
  const select2 = data(methods, 'select2');
  const avatar = data(owner, '__baiBaiToolkitCharacterListAvatarLazyLoad');
  if (
    data(settings, 'characterListAvatarLazyLoadEnabled') === true &&
    data(avatar, 'enabled') === true &&
    typeof append === 'function' &&
    append === data(avatar, 'patchedAppend') &&
    data(append, '__baiBaiToolkitCharacterListAvatarLazyLoadPatched') === true
  )
    mark('avatar');
  const input = scopedElement(doc, 'customCSS');
  if (
    input?.tagName === 'TEXTAREA' &&
    data(settings, 'customCssInputOptimizationEnabled') === true &&
    data(data(owner, '__baiBaiToolkitCustomCssInputOptimized'), 'input') === input
  )
    mark('css');
  const drag = data(owner, '__baiBaiToolkitPresetDragPatch');
  const patched = data(drag, 'patched');
  if (
    data(settings, 'presetDragOptimizationEnabled') === true &&
    typeof patched === 'function' &&
    patched === data(data(drag, 'manager'), 'makeDraggable') &&
    data(patched, '__baiBaiToolkitPresetDragPatched') === true
  )
    mark('presetDrag');
  if (
    data(settings, 'worldInfoDrawerOptimizationEnabled') === true &&
    data(owner, '__baiBaiToolkitWorldInfoLazySelect2Patched') === true &&
    typeof select2 === 'function' &&
    data(select2, '__baiBaiToolkitWorldInfoLazySelect2Patched') === true
  )
    mark('worldSelect');
  const gzip = '__baiBaiToolkitSaveRequestGzipFetchPatched';
  const wrapped = data(data(doc.defaultView, gzip), 'wrappedFetch');
  if (
    data(settings, 'saveRequestGzipEnabled') === true &&
    typeof wrapped === 'function' &&
    data(wrapped, gzip) === true
  )
    mark('compression');
}

function cocktail(doc: Document, bag: unknown, mark: (key: PeerCapability) => void) {
  const view = doc.defaultView;
  const isOn = (key: string) => data(data(bag, key), 'enabled') === true;
  if (data(view, '__cocktailPanelLoaded') !== true) return;
  if (data(view, '__stRegexRefreshOptimizerLoaded') === true && isOn('st-regex-refresh-optimizer'))
    mark('regexRefresh');
  if (data(view, '__stChatRenderOptimizerLoaded') === true && isOn('st-chat-render-optimizer')) {
    const config = data(bag, 'st-chat-render-optimizer');
    if (data(config, 'enablePagedRender') === true || data(config, 'autoLoadMore') === true)
      mark('autoHistory');
    if (data(config, 'hideCodeBlocks') === true) mark('foldCode');
    if (data(config, 'disableCodeHighlight') === true) mark('highlight');
  }
  if (
    data(view, '__stWorldInfoDragOptimizerLoaded') === true &&
    isOn('st-worldinfo-drag-optimizer') &&
    doc.body.classList.contains('st-wido-enabled')
  )
    mark('worldDrag');
  if (
    data(view, '__stRegexDragOptimizerLoaded') === true &&
    isOn('st-regex-drag-optimizer') &&
    doc.body.classList.contains('st-rdo-enabled')
  )
    mark('regexDrag');
  if (
    isOn('st-preset-drag-optimizer') &&
    data(data(bag, 'st-preset-drag-optimizer'), 'promptDragEnabled') === true &&
    doc.body.classList.contains('st-pdo-drag-enabled') &&
    doc.body.classList.contains('st-pdo-enabled')
  )
    mark('presetDrag');
}

function hideHelper(doc: Document, ctx: HostContext, config: unknown, mark: (key: PeerCapability) => void) {
  if (
    typeof data(doc.defaultView, 'HideHelper_interceptGeneration') !== 'function' ||
    data(config, 'enabled') !== true ||
    (data(config, 'autoHideEnabled') ?? true) !== true
  )
    return;
  const group = data(ctx, 'groupId');
  const id = data(ctx, 'characterId');
  const avatar =
    typeof id === 'string' || typeof id === 'number'
      ? data(data(data(ctx, 'characters'), String(id)), 'avatar')
      : undefined;
  const entity =
    typeof group === 'string' || typeof group === 'number'
      ? 'group-' + group
      : typeof avatar === 'string'
        ? 'character-' + avatar
        : null;
  const rule =
    data(config, 'useGlobalSettings') === true
      ? data(config, 'globalHideSettings')
      : entity && data(data(config, 'settings_by_entity'), entity);
  const keep = data(rule, 'hideLastN');
  if (
    data(rule, 'userConfigured') === true &&
    typeof keep === 'number' &&
    Number.isSafeInteger(keep) &&
    keep > 0
  ) {
    mark('autoHide');
    mark('sendWindow');
  }
}

// Read only inline CSSOM from two known <style>s. @font-face, @import and unrelated
// animation rules do not establish ownership of a chat paragraph or a dialogue.
function ny(doc: Document, mark: (key: PeerCapability) => void) {
  const root = chatRoot(doc);
  if (!root) return;
  const dialogue = !!root.querySelector(
    '.mes_text :is(.Ny-font-manager,.custom-Ny-font-manager,.ny-dialogue,.custom-ny-dialogue,q)',
  );
  for (const id of ['nytw-font-style', 'nytw-reading-style']) {
    const element = scopedElement(doc, id);
    if (
      !(element instanceof HTMLStyleElement) ||
      !doc.head.contains(element) ||
      element.media ||
      element.sheet?.disabled
    )
      continue;
    const rules = element.sheet?.cssRules;
    if (!rules) continue;
    for (let i = 0; i < Math.min(256, rules.length); i++) {
      const rule = rules[i];
      if (!(rule instanceof CSSStyleRule) || rule.selectorText.length > 2048) continue;
      const body = rule.selectorText.split(',').map((s) => s.trim());
      const style = rule.style;
      const font = [
        'font-family',
        'font-size',
        'font-style',
        'font-weight',
        'letter-spacing',
        'line-height',
      ].some((k) => style.getPropertyValue(k));
      const layout = ['margin-top', 'margin-bottom', 'text-indent', 'padding-left'].some((k) =>
        style.getPropertyValue(k),
      );
      if (body.some((sel) => /^#chat \.mes_text(?: (?:p|li|blockquote))?$/.test(sel))) {
        if (font) mark('typography');
        if (layout) mark('reading');
      }
      if (
        dialogue &&
        (font || layout) &&
        body.some((sel) => /^#chat \.mes_text (?:q|\.(?:custom-)?(?:Ny-font-manager|ny-dialogue))$/.test(sel))
      )
        mark('dialogue');
    }
  }
}

function inspect(
  doc: Document,
  ctx: HostContext,
  peer: PeerId,
  trafficMarker: boolean,
): readonly PeerCapability[] {
  const bag = data(ctx, 'extensionSettings');
  const view = doc.defaultView;
  const found = new Set<PeerCapability>();
  const mark = (cap: PeerCapability) => found.add(cap);
  switch (peer) {
    case 'baibai':
      baiBai(doc, data(bag, 'baiBaiToolkit'), mark);
      break;
    case 'cocktail':
      cocktail(doc, bag, mark);
      break;
    case 'cocktailPlus': {
      // A fetch observer or SW preference alone does not prove request rewriting.
      if (
        data(view, '__cocktailPlusLoaded') !== true ||
        data(view, '__cocktailPlusFetchObserverInstalled') !== true ||
        data(data(view, '__cocktailPlusEarlyBridge'), 'patchedFetch') !== true
      )
        break;
      if (data(data(bag, 'cocktail-plus'), 'autoWarm') === true) mark('characterPrefetch');
      break;
    }
    case 'hide':
      hideHelper(doc, ctx, data(bag, 'hide'), mark);
      break;
    case 'ny':
      if (object(data(bag, 'Ny-font-manager'))) ny(doc, mark);
      break;
    case 'traffic':
      if (trafficMarker === true && data(data(bag, 'st_traffic_inspector'), 'enabled') === true)
        mark('traffic');
  }
  return [...found];
}

export function detectCoexistence(
  doc: Document,
  ctx: HostContext,
  extensions: unknown,
  trafficMarker = false,
): CoexistenceState {
  const peers = {} as Record<PeerId, PeerEvidence>;
  const blocked: Partial<Record<PeerCapability, PeerId>> = {};
  let known: ReturnType<typeof registry> = {};
  try {
    if (doc === globalThis.document && doc.defaultView) known = registry(extensions);
  } catch {
    // A manifest changed while the registry was being read. No partial claims.
  }
  for (const id of ids) {
    const status = known[id] ?? 'unknown';
    try {
      const active = status === 'enabled' ? inspect(doc, ctx, id, trafficMarker) : [];
      peers[id] = { status: active.length ? 'active' : status, active };
      for (const cap of active) blocked[cap] ??= id;
    } catch {
      peers[id] = { status: 'unknown', active: [] };
    }
  }
  return { peers, blocked };
}

export function peerClassChanged(root: HTMLElement, records: readonly MutationRecord[]) {
  return records.some((change) => {
    const node = change.target;
    if (!(node instanceof Element) || (node !== root && node.parentElement !== root)) return false;
    const marker =
      node === root ? 'bai-bai-toolkit-long-chat-render-optimized' : 'bai-bai-toolkit-long-chat-contained';
    return node.classList.contains(marker) !== (change.oldValue ?? '').split(/\s+/).includes(marker);
  });
}
export function watchPeerSignals(doc: Document, onChange: () => void) {
  const ids = new Set([
    'nytw-font-style',
    'nytw-reading-style',
    'bai_bai_toolkit_character_list_avatar_lazy_load_style',
    'bai_bai_toolkit_long_chat_dom_render_style',
  ]);
  const ours = (node: Node) => node instanceof HTMLStyleElement && ids.has(node.id);
  return watchPeerHead(doc, (records) => {
    if (records.some((r) => ours(r.target) || [...r.addedNodes, ...r.removedNodes].some(ours))) onChange();
  });
}
