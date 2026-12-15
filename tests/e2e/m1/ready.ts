import type { Page } from '@playwright/test';

/** 1.19.1 在 APP_READY 监听器全部结束后才登记粘性事件。 */
export async function waitForStReady(page: Page) {
  await page.waitForLoadState('load', { timeout: 60_000 });
  await page.waitForFunction(
    () => {
      const st = Reflect.get(window, 'SillyTavern');
      if (typeof st?.getContext !== 'function') return false;
      try {
        const ctx = st.getContext();
        const ready = ctx?.eventTypes?.APP_READY;
        return typeof ready === 'string' && ready.length > 0 && ctx?.characters?.length > 0 &&
          ctx.eventSource?.autoFireLastArgs?.has(ready) === true;
      } catch (error) {
        // WebKit 可先看到 getContext，再完成其依赖模块的初始化。
        if (error instanceof ReferenceError) return false;
        throw error;
      }
    },
    undefined,
    { timeout: 45_000, polling: 100 },
  );
}
