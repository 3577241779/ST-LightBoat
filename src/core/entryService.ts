import type { LightBoatController } from '../types/contract';
import type { EntryService, RestoreTarget } from '../types/perfPorts';
import { fail } from '../kernel/results';

interface Panel {
  open(target?: RestoreTarget): void;
  isOpen?(): boolean;
  close(): void;
  destroy(): void;
}

export function createEntryService(
  controller: LightBoatController,
  load: () => Promise<Panel>,
): EntryService & { destroy(): void } {
  let instance: Panel | undefined, opening: Promise<boolean> | undefined;
  let dead = false,
    version = 0;
  const unsubscribers = new Set<() => void>();
  const alive = () => !dead && controller.mode === 'normal';
  const closePanel = () => {
    ++version;
    opening = undefined;
    instance?.close();
  };
  const stop = controller.subscribe((state) => {
    if (state.mode !== 'normal') closePanel();
  });
  return {
    openPanel(target) {
      if (!alive()) return Promise.resolve(false);
      if (opening) return opening;
      const stamp = ++version;
      const fresh = () => alive() && version === stamp;
      const run = async () => {
        if (!instance) {
          const panel = await load();
          if (!fresh()) {
            panel.destroy();
            return false;
          }
          instance = panel;
        }
        if (!fresh()) return false;
        instance.open(target);
        return fresh() && (instance.isOpen?.() ?? true);
      };
      const pending = run()
        .catch(() => false)
        .finally(() => {
          if (opening === pending) opening = undefined;
        });
      if (fresh()) opening = pending;
      return pending;
    },
    closePanel,
    async enterSafeMode() {
      if (!alive()) return fail('runtime', 'stale_expired');
      closePanel();
      const actions = controller.actions;
      return actions.kind === 'business'
        ? actions.setPersistedSafeMode(true)
        : fail('runtime', 'stale_expired');
    },
    subscribeEntrySummary(fn) {
      if (dead) return () => {};
      const unsubscribe = controller.subscribe((s) => {
        if (dead) return;
        const perf = s.mode === 'normal' ? s.fluidity.perf : null;
        fn(
          Object.freeze({
            mode: s.mode,
            archiveReminderCount: s.mode === 'normal' ? s.context.archive.reminderCount : 0,
            generation: s.instanceGeneration,
            preset: perf?.preferences.perfPreset ?? null,
            themeMode: perf?.preferences.themeMode ?? 'auto',
            degraded:
              !perf ||
              Object.values(perf.modules).some((m) => m.requested && !!m.reason) ||
              !!perf.cards.reason ||
              !!perf.stream.reason ||
              !!perf.effects.reason ||
              perf.persistenceStatus === 'save_rejected_page_only',
          }),
        );
      });
      if (dead) unsubscribe();
      else unsubscribers.add(unsubscribe);
      return () => {
        if (unsubscribers.delete(unsubscribe)) unsubscribe();
      };
    },
    destroy() {
      if (dead) return;
      dead = true;
      version++;
      stop();
      for (const off of unsubscribers) off();
      unsubscribers.clear();
      instance?.destroy();
      instance = undefined;
      opening = undefined;
    },
  };
}
