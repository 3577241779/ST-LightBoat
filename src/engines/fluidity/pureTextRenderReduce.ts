import { LIGHTBOAT_LIMITS as L } from '../../types/contract';
import type { HostMessage } from '../../adapters/stHost';
import { record } from '../../kernel/results';

export interface LayoutRevision {
  readonly render: number;
  readonly fonts: number;
  readonly theme: number;
  readonly layout: number;
}
export interface HeightEntry {
  readonly swipeKey: unknown;
  readonly contentVersion: unknown;
  readonly containerWidthPx: number;
  readonly typographyVersion: number;
  readonly heightPx: number;
  readonly node: HTMLElement;
  readonly revision?: LayoutRevision;
}
function displayText(key: HostMessage) {
  const value = record(key.extra) ? key.extra['display_text'] : undefined;
  return typeof value === 'string' ? value : undefined;
}
type Sizes = {
  nodeToken: number;
  swipe: string | number | undefined;
  content: string;
  display: string | undefined;
  typography: number;
  revision: LayoutRevision | undefined;
  samples: { width: number; height: number }[];
};
function matches(r: LayoutRevision | undefined, other: LayoutRevision | undefined) {
  return (
    r?.render === other?.render &&
    r?.theme === other?.theme &&
    r?.fonts === other?.fonts &&
    r?.layout === other?.layout
  );
}
/** 消息只持有标量快照和同一代次最多两个宽度。节点自身是独立弱键。 */
export class HeightCache {
  private cache = new WeakMap<HostMessage, Sizes>();
  private nodes = new WeakMap<HTMLElement, number>();
  private serial = 0;
  put(key: HostMessage, entry: HeightEntry) {
    const {
      swipeKey,
      contentVersion: content,
      node,
      revision,
      containerWidthPx: width,
      heightPx: height,
    } = entry;
    if (
      !(height > 0 && Number.isFinite(height) && width > 0 && Number.isFinite(width)) ||
      !(typeof swipeKey === 'number' || typeof swipeKey === 'string' || swipeKey === undefined) ||
      typeof content !== 'string' ||
      key.mes !== content ||
      swipeKey !== key.swipe_id
    ) {
      this.cache.delete(key);
      return;
    }
    const nodeToken = this.nodes.get(node) ?? ++this.serial;
    this.nodes.set(node, nodeToken);
    const prev = this.valid(key, node, entry.typographyVersion, revision);
    const samples = prev?.samples.filter((s) => s.width !== width).slice(-1) ?? [];
    samples.push({ width, height });
    this.cache.set(key, {
      nodeToken,
      swipe: swipeKey,
      content,
      display: displayText(key),
      typography: entry.typographyVersion,
      revision: revision && { ...revision },
      samples,
    });
  }
  private valid(key: HostMessage, node: HTMLElement, version: number, revision?: LayoutRevision) {
    const e = this.cache.get(key);
    return e &&
      e.nodeToken === this.nodes.get(node) &&
      e.swipe === key.swipe_id &&
      e.content === key.mes &&
      e.display === displayText(key) &&
      e.typography === version &&
      matches(e.revision, revision)
      ? e
      : undefined;
  }
  lookup(key: HostMessage, node: HTMLElement, width: number, version: number, revision?: LayoutRevision) {
    return this.valid(key, node, version, revision)?.samples.find((s) => s.width === width)?.height ?? null;
  }
  reset() {
    this.cache = new WeakMap();
    this.nodes = new WeakMap();
  }
}

const knownShell =
  '.mesAvatarWrapper,.avatar,.mes_block,.ch_name,.ch_name_block,.mes_buttons,.mes_edit_buttons,.mes_reasoning_details,.mes_media_wrapper,.mesIDDisplay,.mes_timer,.tokenCounterDisplay,.swipe_left,.swipe_right,.swipeRightBlock,.swipe_left_block,.swipes-counter,.mes_bias,.mes_text,.mes_bookmark,.mes_progress,.mes_img_container';
const unsafe =
  'iframe,object,embed,textarea,select,video,audio,canvas,svg,table,form,[contenteditable]:not([contenteditable=false])';
const interactive = 'button,details,summary,a,[tabindex],[role],img,picture,pre,code';
export type Reason =
  'interactiveOrMedia' | 'editingOrFocusedOrSelected' | 'foreignContainment' | 'unsupportedOrUnknown';
export type Inspection = { reason: Reason } | { body: HTMLElement; paragraphs: HTMLElement[] };
export function inspectShell(
  row: HTMLElement,
  focused: boolean,
  foreign: boolean,
  owned?: (node: Element) => boolean,
  hiddenCheckbox?: (node: Element) => boolean,
  ownedHeight?: (node: Element) => boolean,
): Inspection {
  const unknown = { reason: 'unsupportedOrUnknown' } as const;
  const mixed = { reason: 'interactiveOrMedia' } as const;
  if (
    focused ||
    row.matches('.editing, .mes_editing') ||
    row.querySelector('.edit_textarea, [contenteditable=true]')
  )
    return { reason: 'editingOrFocusedOrSelected' };
  const cardMarkers =
    '[class*="th-render" i],[data-th-render],[data-helper],[data-widget],[data-mvu],[data-tavern-helper]';
  if (row.matches(cardMarkers) || row.querySelector(cardMarkers)) return mixed;
  if (foreign) return { reason: 'foreignContainment' };
  const bodies = row.querySelectorAll<HTMLElement>('.mes_text');
  const body = bodies[0];
  if (!row.matches('.mes') || bodies.length !== 1 || !body || !body.textContent?.trim()) return unknown;
  if (
    Array.from(body.attributes).some(
      (attr) =>
        attr.name !== 'class' &&
        attr.name !== 'style' &&
        !(attr.name === 'data-lb-height-src' && ownedHeight?.(body)),
    ) ||
    Array.from(body.classList).some((name) => name !== 'mes_text' && name !== 'st-lightboat-cv-skip')
  )
    return unknown;
  if (
    body.parentElement?.parentElement !== row ||
    !body.parentElement.matches('div.mes_block') ||
    !body.matches('div.mes_text') ||
    body.matches(interactive) ||
    row.querySelector(unsafe) ||
    body.querySelector(interactive) ||
    body.querySelector('input')
  )
    return mixed;
  const block = body.parentElement;
  const empty = (el: Element) => !el.childElementCount && !el.textContent?.trim();
  const boxes = row.querySelectorAll('input');
  const placeholders = row.querySelectorAll('.for_checkbox');
  if (boxes.length || placeholders.length) {
    const box = boxes[0],
      space = placeholders[0];
    if (
      boxes.length !== 1 ||
      placeholders.length !== 1 ||
      !space ||
      !box ||
      space.parentElement !== row ||
      !space.matches('div.for_checkbox') ||
      !empty(space) ||
      space.nextElementSibling !== box ||
      box.parentElement !== row ||
      !box.matches('input.del_checkbox[type="checkbox"]') ||
      box.checked ||
      !hiddenCheckbox?.(box)
    )
      return mixed;
  }
  for (const node of row.querySelectorAll('*')) {
    if (node.localName.includes('-') || node.shadowRoot || node.matches('[data-helper],[data-widget]'))
      return unknown;
    if (body.contains(node)) {
      if (node.matches('p > span[data-lb-typo-layer]') && owned?.(node)) continue;
      if (
        node !== body &&
        (!node.matches('p,br,em,strong,b,i,s,del') || (node.attributes.length > 0 && !owned?.(node)))
      )
        return mixed;
      continue;
    }
    if (node.matches('input,.for_checkbox')) continue;
    if (node.matches('.mes_file_wrapper')) {
      if (!node.matches('div') || node.parentElement !== block || !empty(node) || node.matches(interactive))
        return mixed;
      continue;
    }
    if (node.matches('.swipe_left,.swipe_right')) {
      const parent = node.parentElement;
      if (
        !node.matches('div') ||
        !empty(node) ||
        (node.hasAttribute('role') && node.getAttribute('role') !== 'button') ||
        (node.matches('.swipe_left')
          ? parent !== row
          : !parent?.matches('div.swipeRightBlock') || parent.parentElement !== row)
      )
        return mixed;
      continue;
    }
    if (node.matches('img') && !node.closest('.avatar,.mesAvatarWrapper')) return mixed;
    if (node.matches('details') && !node.matches('.mes_reasoning_details')) return mixed;
    if (
      node.matches('.mes_reasoning_details') &&
      (node.hasAttribute('open') || node.querySelector('.mes_reasoning')?.textContent?.trim())
    )
      return mixed;
    if (
      node.matches('.mes_media_wrapper,.mes_img_container,.mes_reasoning') &&
      (node.childElementCount || node.textContent?.trim())
    )
      return mixed;
    if (
      node.matches('button,a,[role=button]') &&
      !node.closest('.mes_buttons,.mes_edit_buttons,.mes_reasoning_summary,.swipeRightBlock')
    )
      return mixed;
    if (
      !node.matches(knownShell) &&
      !node.closest(
        '.mesAvatarWrapper,.avatar,.mes_buttons,.mes_edit_buttons,.ch_name,.mes_reasoning_details,.swipeRightBlock,.swipe_left,.swipe_right',
      )
    )
      return unknown;
  }
  const blocks = Array.from(body.children);
  const pure =
    blocks.length > 0 &&
    blocks.every(
      (n) =>
        n.matches('p') &&
        Array.from(n.children).every((child) => child.matches('span[data-lb-typo-layer]') && owned?.(child)),
    ) &&
    !Array.from(body.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim());
  return { body, paragraphs: pure ? Array.from(body.querySelectorAll<HTMLElement>(':scope > p')) : [] };
}
export function reduceEligible(index: number, count: number, far: boolean, height: number | null) {
  return index < count - L.tailProtectedMountedCount && far && height !== null && height > 0;
}
