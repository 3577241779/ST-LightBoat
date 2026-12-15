import type { LightBoatController, SafeModeRecoveryActions } from '../types/contract';
import type { ControllerOptions } from '../core/createController';

export function forced(search: string) {
  return new URLSearchParams(search).getAll('qz_safe').includes('1');
}
export const recovery: SafeModeRecoveryActions = Object.freeze({
  kind: 'url_forced_safe_only',
  getRecoveryInstructions: () =>
    '移除 qz_safe=1 后重载。若配置不可读或版本未知，请检查宿主配置，轻舟不会覆盖它。',
});
/** index.ts 只静态导入本模块。URL 命中时连 options 工厂都不调用。 */
export async function bootLightBoat(
  options: () => ControllerOptions | Promise<ControllerOptions>,
  search = location.search,
  current: () => boolean = () => true,
): Promise<LightBoatController | SafeModeRecoveryActions> {
  if (forced(search) || forced(globalThis.location?.search ?? '')) return recovery;
  if (!current()) return recovery;
  const deps = await options();
  if (!current()) return recovery;
  const { createController } = await import('../core/createController');
  if (!current()) return recovery;
  return createController({ ...deps, search });
}
