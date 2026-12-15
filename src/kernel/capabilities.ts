import type { ModuleId, ModuleReason, NextPreferences } from '../types/perfPorts';

export interface Capabilities {
  readonly account: boolean;
  readonly loaded: boolean;
  readonly mounted: boolean;
  readonly unique: boolean;
  readonly competing: boolean;
  readonly history: boolean;
  readonly stream: boolean;
  readonly controls: boolean;
}
export const moduleIds = [
  'history',
  'truncation',
  'stream',
  'cards',
  'effects',
] as const satisfies readonly ModuleId[];
export function reasonFor(id: ModuleId, c: Capabilities): ModuleReason | null {
  if (!c.account) return 'unverified_account';
  if (id === 'truncation') return c.controls ? null : 'unsupported';
  if (!c.loaded) return 'loading_chat';
  if (!c.mounted) return 'ambiguous_root';
  if (id === 'stream' || id === 'history') {
    if (!c.unique) return 'ambiguous_root';
    if (c.competing) return 'owner_conflict';
    if (!c[id]) return 'unsupported';
  }
  return null;
}
export function requested(p: NextPreferences, manual: boolean, manage: boolean): Record<ModuleId, boolean> {
  return {
    history: manual || p.autoHistory,
    truncation: manage,
    stream: p.streamGuard,
    cards: p.coverCards,
    effects: p.foldCode || p.reduceBlur || p.reduceShadows,
  };
}
