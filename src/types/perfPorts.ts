import type { HistoryPort, HistoryState, TruncationPort, TruncationState } from './historyPorts';
import type { CardPort, CardState, EffectsPort, EffectsState, StreamPort, StreamState } from './motionPorts';
import type { ActionResult, InstanceGeneration, LightBoatState, PersistenceStatus } from './contract';

export interface Stamp {
  readonly documentEpoch: number;
  readonly accountEpoch: number;
  readonly loadEpoch: number;
  readonly moduleEpoch: number;
  readonly configRev: number;
}
export type ThemeMode = 'auto' | 'dark' | 'warm' | 'high-contrast';
export type PerfPreset = 'conservative' | 'balanced' | 'aggressive';
export interface PerfSwitches {
  readonly autoHistory: boolean;
  readonly streamGuard: boolean;
  readonly coverCards: boolean;
  readonly cooperate: boolean;
  readonly releaseMedia: boolean;
  readonly foldCode: boolean;
  readonly reduceBlur: boolean;
  readonly reduceShadows: boolean;
}
export type PerfFeature = keyof PerfSwitches;
export interface NextPreferences extends PerfSwitches {
  readonly schemaVersion: 2;
  readonly themeMode: ThemeMode;
  readonly perfPreset: PerfPreset;
  readonly keep: number;
}
export interface PerfPorts {
  history: HistoryPort;
  truncation: TruncationPort;
  stream: StreamPort;
  cards: CardPort;
  effects: EffectsPort;
}
export type ModuleId = keyof PerfPorts;
export type ModulePhase = 'off' | 'loading' | 'mounting' | 'active' | 'draining' | 'faulted';
export type ModuleReason =
  | 'unsupported'
  | 'owner_conflict'
  | 'ambiguous_root'
  | 'unverified_account'
  | 'loading_chat'
  | 'stale'
  | 'mount_failed'
  | 'cleanup_failed'
  | 'dependency'
  | 'not_authorized';
export interface PerfModuleState {
  readonly requested: boolean;
  readonly phase: ModulePhase;
  readonly reason: ModuleReason | null;
}
export interface PerfState {
  readonly preferences: NextPreferences;
  readonly persistenceStatus: PersistenceStatus;
  readonly modules: Readonly<Record<ModuleId, PerfModuleState>>;
  readonly history: Readonly<HistoryState>;
  readonly truncation: Readonly<TruncationState>;
  readonly stream: Readonly<StreamState>;
  readonly cards: Readonly<CardState>;
  readonly effects: Readonly<EffectsState>;
}

export interface PerfActions {
  setThemeMode(mode: ThemeMode): Promise<ActionResult>;
  setPerfPreset(preset: PerfPreset): Promise<ActionResult>;
  setPerfFeature(feature: PerfFeature, enabled: boolean): Promise<ActionResult>;
  setCardKeep(count: number): Promise<ActionResult>;
  loadMoreHistory(count: number): Promise<ActionResult>;
  applyHostTruncation(count: number): Promise<ActionResult>;
  releaseHostTruncation(): Promise<ActionResult>;
  followChat(): ActionResult;
}
export interface EntrySummary {
  readonly archiveReminderCount: number;
  readonly mode: LightBoatState['mode'];
  readonly generation: InstanceGeneration;
  readonly preset: PerfPreset | null;
  readonly themeMode: ThemeMode;
  readonly degraded: boolean;
}
export type RestoreTarget = HTMLElement | (() => HTMLElement | null) | null;
export interface EntryService {
  openPanel(target?: RestoreTarget): Promise<boolean>;
  closePanel(): void;
  enterSafeMode(): Promise<ActionResult>;
  subscribeEntrySummary(fn: (state: EntrySummary) => void): () => void;
}
