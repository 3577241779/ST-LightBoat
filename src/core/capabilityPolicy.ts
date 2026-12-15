import type { CoexistenceState } from '../adapters/st/coexistence';
import type { LightBoatPreferences, TypographyState, TrialCapability, TrialState } from '../types/contract';
import type { NextPreferences, PerfState } from '../types/perfPorts';
import { readingPreset } from '../engines/typography/safeLayers';

const trialIds = ['streamGuard', 'coverCards', 'foldCode'] as const;
export type Candidate = (typeof trialIds)[number];
export const candidate = (key: unknown): key is Candidate => trialIds.some((v) => key === v);
export type Blocks = CoexistenceState['blocked'];

export function countsFor(peers: CoexistenceState) {
  const list = Object.values(peers.peers);
  if (list.every((p) => p.status === 'unknown')) return null;
  return {
    detected: list.filter((p) => p.status !== 'unknown').length,
    enabled: list.filter((p) => p.status === 'active' || p.status === 'enabled').length,
    yielded: Object.keys(peers.blocked).length,
  };
}

// Never feed a trial or peer mask back into the object passed to saveNext.
export function overlay(prefs: NextPreferences, key: Candidate | null, blocked: Blocks) {
  const merged = key ? enableOne(prefs, key) : prefs;
  if (!blocked.autoHistory && !blocked.foldCode) return merged;
  return {
    ...merged,
    autoHistory: merged.autoHistory && !blocked.autoHistory,
    foldCode: merged.foldCode && !blocked.foldCode,
  };
}
export function enableOne(p: NextPreferences, key: Candidate): NextPreferences {
  return key === 'coverCards'
    ? { ...p, coverCards: true, perfPreset: p.perfPreset === 'conservative' ? 'balanced' : p.perfPreset }
    : { ...p, [key]: true };
}
export function effectiveLayout(base: LightBoatPreferences, typo: TypographyState, blocked: Blocks) {
  if (!blocked.typography && !blocked.reading && !blocked.dialogue && !blocked.fluidity)
    return { prefs: base, typography: typo };
  const layers = typo.layers;
  return {
    prefs: { ...base, fluidityEnabled: base.fluidityEnabled && !blocked.fluidity },
    typography: {
      ...typo,
      layers: {
        ...layers,
        ...(blocked.typography
          ? {
              body: { ...layers.body, enabled: false },
              global: { ...layers.global, enabled: false },
              unicode: { ...layers.unicode, enabled: false },
            }
          : {}),
        ...(blocked.dialogue ? { dialogue: { ...layers.dialogue, enabled: false } } : {}),
      },
      ...(blocked.reading ? { reading: readingPreset('default')! } : {}),
    },
  };
}
export function trialState(
  perf: PerfState,
  active: Candidate | null,
  saving: boolean,
  blocked: Blocks,
  offers: readonly string[],
  userEnabled: boolean,
  applied: number,
): Readonly<Record<TrialCapability, TrialState>> {
  function item(id: Candidate): TrialState {
    const stream = id === 'streamGuard',
      cards = id === 'coverCards';
    const module = perf.modules[stream ? 'stream' : cards ? 'cards' : 'effects'];
    const requested = active === id || perf.preferences[id];
    const conflict = (id === 'foldCode' && !!blocked.foldCode) || module.reason === 'owner_conflict';
    const effective = requested && !conflict && module.phase === 'active';
    return {
      phase: active === id ? (saving ? 'keeping' : 'trying') : 'idle',
      requested,
      effective,
      processedCount: effective
        ? stream
          ? perf.stream.blockedWrites
          : cards
            ? perf.cards.covered
            : perf.effects.folded
        : 0,
      reason: conflict
        ? 'peer_active'
        : !requested
          ? 'off'
          : effective
            ? 'active'
            : (module.reason ?? 'pending'),
      offered: !active && !requested && !conflict && offers.includes(id),
    };
  }
  return {
    fluidity: {
      phase: 'idle',
      requested: userEnabled,
      effective: userEnabled && !blocked.fluidity && applied > 0,
      processedCount: blocked.fluidity ? 0 : applied,
      reason: blocked.fluidity ? 'peer_active' : 'benchmark_failed',
      offered: false,
    },
    streamGuard: item('streamGuard'),
    coverCards: item('coverCards'),
    foldCode: item('foldCode'),
  };
}
