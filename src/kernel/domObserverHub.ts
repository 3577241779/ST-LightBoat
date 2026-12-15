import { attempt } from './results';

type Policy = 'classification' | 'layout' | 'peerClass';
type Listener = (records: readonly MutationRecord[]) => void;
type Resize = (entry: ResizeObserverEntry) => void;
type Group = { observer: MutationObserver; listeners: Set<Listener> };
const noop = () => {};

function classification(record: MutationRecord, root: HTMLElement) {
  if (record.type === 'attributes') {
    const el = record.target;
    return (
      (record.attributeName === 'is_system' || record.attributeName === 'mesid') &&
      el instanceof Element &&
      el.parentNode === root &&
      el.matches('.mes') &&
      record.oldValue !== el.getAttribute(record.attributeName)
    );
  }
  return (
    record.target === root &&
    ([...record.removedNodes].some((node) => node instanceof Element) ||
      [...record.addedNodes].some((node) => node instanceof Element && node.matches('.mes')))
  );
}

/** 每个 chat 根按分类和布局分开。安全分类永不随流式降频。 */
export class DomObserverHub {
  private groups = new Map<HTMLElement, Map<Policy, Group>>();
  private sizes = new Map<Element, Set<Resize>>();
  private ro: ResizeObserver | undefined;
  private dead = false;
  watch(root: HTMLElement, policy: Policy, listen: Listener): () => void {
    if (
      this.dead ||
      root.id !== 'chat' ||
      !root.isConnected ||
      root.closest('#bg_tabs,template') ||
      root === root.ownerDocument.body ||
      root === root.ownerDocument.documentElement ||
      typeof MutationObserver === 'undefined'
    )
      return noop;
    const groups = this.groups.get(root) ?? new Map<Policy, Group>();
    let group = groups.get(policy);
    if (!group) {
      const listeners = new Set<Listener>();
      const observer = new MutationObserver((records) => {
        if (this.dead) return;
        const relevant =
          policy === 'classification' ? records.filter((r) => classification(r, root)) : records;
        if (!relevant.length) return;
        for (const cb of [...listeners]) if (listeners.has(cb)) attempt(() => cb(relevant), undefined);
      });
      const options: MutationObserverInit =
        policy === 'classification'
          ? {
              childList: true,
              subtree: true,
              attributes: true,
              attributeOldValue: true,
              attributeFilter: ['is_system', 'mesid'],
            }
          : policy === 'peerClass'
            ? {
                subtree: true,
                attributes: true,
                attributeOldValue: true,
                attributeFilter: ['class'],
              }
            : {
                childList: true,
                subtree: true,
                attributes: true,
                attributeOldValue: true,
                characterData: true,
              };
      observer.observe(root, options);
      group = { observer, listeners };
      groups.set(policy, group);
      this.groups.set(root, groups);
    }
    const listener: Listener = (rs) => listen(rs);
    group.listeners.add(listener);
    return () => {
      if (!group.listeners.delete(listener) || group.listeners.size) return;
      group.observer.disconnect();
      groups.delete(policy);
      if (!groups.size) this.groups.delete(root);
    };
  }

  measure(node: Element, listener: Resize): () => void {
    if (
      this.dead ||
      typeof ResizeObserver === 'undefined' ||
      !node.isConnected ||
      node.closest('#bg_tabs,template') ||
      !node.closest('#chat')
    )
      return noop;
    if (!this.ro) {
      const observer = new ResizeObserver((entries) => {
        if (this.dead || this.ro !== observer) return;
        for (const e of entries) {
          const listeners = this.sizes.get(e.target);
          if (listeners)
            for (const cb of [...listeners]) if (listeners.has(cb)) attempt(() => cb(e), undefined);
        }
      });
      this.ro = observer;
    }
    let bucket = this.sizes.get(node);
    if (!bucket) {
      this.ro.observe(node, { box: 'border-box' });
      bucket = new Set<Resize>();
      this.sizes.set(node, bucket);
    }
    const cb: Resize = (entry) => listener(entry);
    bucket.add(cb);
    return () => {
      if (this.dead || !bucket.delete(cb) || bucket.size) return;
      this.ro?.unobserve(node);
      this.sizes.delete(node);
      if (!this.sizes.size) {
        this.ro?.disconnect();
        this.ro = undefined;
      }
    };
  }
  destroy() {
    this.dead = true;
    for (const policies of this.groups.values())
      for (const g of policies.values()) {
        g.listeners.clear();
        g.observer.disconnect();
      }
    this.groups.clear();
    this.sizes.clear();
    this.ro?.disconnect();
    this.ro = undefined;
  }
}
