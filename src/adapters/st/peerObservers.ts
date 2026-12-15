import { avatarTemplate, avatarWrapper, scopedElement } from './roots';

export function watchPeerHead(doc: Document, notify: MutationCallback) {
  if (typeof MutationObserver === 'undefined' || !doc.head) return () => {};
  const observer = new MutationObserver(notify);
  observer.observe(doc.head, { childList: true, subtree: true });
  return () => observer.disconnect();
}

export function watchAvatarNodes(doc: Document, notify: (records: MutationRecord[]) => void) {
  const wrapper = avatarWrapper(doc);
  const template = avatarTemplate(doc);
  const list = scopedElement(doc, 'rm_print_characters_block');
  const observer = new MutationObserver(notify);
  try {
    if (wrapper) observer.observe(wrapper, { childList: true });
    if (template)
      observer.observe(template, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'srcset', 'loading', 'class', 'chid', 'id'],
      });
    if (list) observer.observe(list, { childList: true });
  } catch (e) {
    observer.disconnect();
    throw e;
  }
  return {
    list,
    template,
    wrapper,
    drain: () => observer.takeRecords(),
    disconnect: () => observer.disconnect(),
  };
}
