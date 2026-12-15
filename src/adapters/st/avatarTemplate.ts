import { avatarOccupied as occupied } from './coexistence';
import { watchAvatarNodes } from './peerObservers';
import { avatarTemplate, avatarWrapper, scopedElement } from './roots';

export interface AvatarState {
  readonly requested: boolean;
  readonly effective: boolean;
  /** New lazy character images observed in the current list, not a count of avoided HTTP requests. */
  readonly processedCount: number;
  readonly reason:
    | 'off'
    | 'waiting'
    | 'not_yet_rendered'
    | 'peer_active'
    | 'unsupported'
    | 'ownership_lost'
    | 'load_failed'
    | 'applied';
}

function avatarImage(doc: Document) {
  const template = avatarTemplate(doc);
  if (
    !template ||
    template.querySelectorAll('.character_select').length !== 1 ||
    template.querySelectorAll('img').length !== 1
  )
    return null;
  const image = template.querySelector<HTMLImageElement>(
    ':scope > .character_select.entity_block[chid=""] > .avatar > img[src=""]:not([srcset])',
  );
  return image?.isConnected && image.ownerDocument === doc ? image : null;
}

type LeaseWatch = ReturnType<typeof watchAvatarNodes>;
const off: AvatarState = { requested: false, effective: false, processedCount: 0, reason: 'off' };

/** Borrow only the native clone source. Never claim existing or detached clones for writes. */
export class AvatarTemplate {
  private owner: HTMLImageElement | null = null;
  private lost = new WeakSet<HTMLImageElement>();
  private images = new Set<HTMLImageElement>();
  private preceding = new WeakSet<Element>();
  private failed = false;
  private watch: LeaseWatch | null = null;
  private dead = false;
  private current: AvatarState = off;

  constructor(
    private readonly doc: Document,
    private readonly onChange: () => void,
  ) {}
  get state(): AvatarState {
    return this.current;
  }

  private acquire(image: HTMLImageElement) {
    if (
      this.dead ||
      this.owner ||
      this.lost.has(image) ||
      avatarImage(this.doc) !== image ||
      image.hasAttribute('loading') ||
      occupied(this.doc)
    )
      return false;
    image.setAttribute('loading', 'lazy');
    this.owner = image;
    return true;
  }

  private withdraw() {
    const image = this.owner;
    this.owner = null;
    this.images.clear();
    if (image && image.getAttribute('loading') === 'lazy' && !this.lost.has(image))
      image.removeAttribute('loading');
  }

  private consume(records: MutationRecord[]) {
    for (const change of records) {
      // Losing ownership includes an external write of the same value.
      if (this.owner && change.target === this.owner && change.attributeName === 'loading')
        this.lost.add(this.owner);
      if (!this.owner || change.target !== this.watch?.list) continue;
      for (const node of change.addedNodes) {
        if (
          !(node instanceof HTMLElement) ||
          this.preceding.has(node) ||
          !node.matches('.character_select[data-chid]') ||
          node.id !== 'CharID' + node.getAttribute('data-chid')
        )
          continue;
        const image = node.querySelector<HTMLImageElement>(
          ':scope > .avatar > img[loading="lazy"][src^="/thumbnail?type=avatar&file="]:not([srcset])',
        );
        if (image) this.images.add(image);
      }
    }
    if (records.length) {
      for (const image of this.images)
        if (
          !image.isConnected ||
          !this.watch?.list?.contains(image) ||
          image.getAttribute('loading') !== 'lazy'
        )
          this.images.delete(image);
    }
  }

  private disconnect() {
    if (!this.watch) return;
    this.watch.list?.removeEventListener('error', this.onError, true);
    this.consume(this.watch.drain());
    this.watch.disconnect();
    this.watch = null;
  }

  // An error cannot be attributed reliably to the browser's lazy loader.
  // Stop lending the template for this activation, never rewrite a clone or retry its URL.
  private onError = (event: Event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !this.watch || !this.owner) return;
    const queued = this.watch.drain();
    if (queued.length) {
      this.consume(queued);
      this.onChange();
    }
    if (
      !this.images.has(image) ||
      !this.owner ||
      this.owner !== avatarImage(this.doc) ||
      this.lost.has(this.owner) ||
      !image.matches('[loading="lazy"][src^="/thumbnail?type=avatar&file="]:not([srcset])')
    )
      return;
    this.failed = true;
    this.disconnect();
    this.withdraw();
    this.onChange();
  };

  private listen() {
    if (this.watch) return;
    const lease = watchAvatarNodes(this.doc, (records) => {
      if (this.dead || this.watch !== lease) return;
      this.consume(records);
      this.onChange();
    });
    this.watch = lease;
    if (this.owner && lease.list) {
      this.preceding = new WeakSet(lease.list.children);
      lease.list.addEventListener('error', this.onError, true);
    }
  }

  refresh(requested: boolean, blocked: boolean): AvatarState {
    if (!requested || this.dead) {
      this.release();
      return this.state;
    }
    const report = (reason: AvatarState['reason']): AvatarState =>
      (this.current = { requested, effective: !!this.owner, processedCount: this.images.size, reason });
    if (this.failed) return report('load_failed');
    try {
      if (this.doc !== globalThis.document || typeof MutationObserver === 'undefined') {
        this.release();
        return report('unsupported');
      }
      if (this.watch) this.consume(this.watch.drain());
      const image = avatarImage(this.doc);
      if (
        this.watch &&
        (this.watch.template !== avatarTemplate(this.doc) ||
          this.watch.wrapper !== avatarWrapper(this.doc) ||
          this.watch.list !== scopedElement(this.doc, 'rm_print_characters_block'))
      ) {
        this.disconnect();
        this.images.clear();
      }
      if (
        this.owner &&
        (image !== this.owner || this.lost.has(this.owner) || this.owner.getAttribute('loading') !== 'lazy')
      ) {
        this.disconnect();
        this.withdraw();
      }
      if (blocked || occupied(this.doc)) {
        this.release();
        return report('peer_active');
      }
      if (!image) {
        this.listen();
        return report('waiting');
      }
      if (!('loading' in this.doc.createElement('img')) || Object.hasOwn(image, 'loading')) {
        this.release();
        return report('unsupported');
      }
      if (!this.owner) {
        this.disconnect();
        if (!this.acquire(image)) {
          this.listen();
          return report('ownership_lost');
        }
      }
      this.listen();
      return report(this.images.size ? 'applied' : 'not_yet_rendered');
    } catch {
      this.release();
      return report('unsupported');
    }
  }

  release() {
    this.failed = false;
    this.disconnect();
    this.withdraw();
    this.current = off;
  }

  destroy() {
    this.dead = true;
    this.release();
  }
}
