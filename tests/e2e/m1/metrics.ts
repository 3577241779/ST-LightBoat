import type { Page } from '@playwright/test';
import { summarize } from './baseline';

// 必须在导航前用独立空白文档标定，不能把高负载下的掉帧当作刷新周期。
export async function calibrateIdle(page: Page) {
  return page.evaluate(async () => {
    if (location.href !== 'about:blank' || document.hidden) throw Error('invalid idle page');
    const frame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
    const gaps: number[] = [];
    let prev = await frame();
    for (let i = 0; i < 27; i++) {
      const t = await frame();
      if (i >= 2) gaps.push(t - prev);
      prev = t;
    }
    const refreshMs = [...gaps].sort((a,b) => a-b)[12]!;
    if (!(refreshMs > 0) || document.hidden) throw Error('invalid foreground refresh');
    return { refreshMs, gaps };
  });
}

export async function sampleScroll(page: Page, idleMs: number, milliseconds = 4000, span = 0) {
  const result = await page.evaluate(async ({duration, refreshMs, fixed}) => {
    const chat = document.querySelector<HTMLElement>('body > #sheld > #chat');
    if (!chat || document.hidden || chat.scrollHeight <= chat.clientHeight)
      throw Error('fixture not scrollable');
    const frames: number[] = [],
      long: number[] = [];
    const supported = PerformanceObserver.supportedEntryTypes.includes('longtask');
    const observer = supported
      ? new PerformanceObserver((list) => long.push(...list.getEntries().map((x) => x.duration)))
      : null;
    const top = fixed ? 1000 : 0;
    // 等行程只对齐驱动轨迹，单独报告两帧之间发生的宿主/锚定补偿。
    let distance = 0, adjustment = 0, previous = chat.scrollTop;
    const originalAnchor = chat.style.overflowAnchor;
    if (fixed) chat.style.overflowAnchor = 'none';
    const move = (progress: number) => {
      const max = chat.scrollHeight - chat.clientHeight;
      if (fixed && max < top + fixed) throw Error('short equal-distance fixture');
      const target = Math.round(top + (fixed || max) * progress);
      if (fixed) adjustment += Math.abs(chat.scrollTop - previous);
      chat.scrollTop = target;
      const reached = chat.scrollTop;
      if (fixed && Math.abs(target - reached) > 1) throw Error('unreachable scroll target');
      distance += Math.abs(reached - previous);
      previous = reached;
    };
    if (fixed && chat.scrollHeight - chat.clientHeight < top + fixed) {
      chat.style.overflowAnchor = originalAnchor;
      throw Error('short equal-distance fixture');
    }
    let changes = 0;
    const changesObserver = new MutationObserver((records) => {
      changes += records.length;
    });
    changesObserver.observe(chat, { subtree: true, childList: true, attributes: true });
    try {
      move(1);
      distance = adjustment = 0;
      const first = await new Promise<number>((done) => requestAnimationFrame(done));
      let last = first, turned = false;
      observer?.observe({ type: 'longtask' });
      while (last - first < duration) {
        const now = await new Promise<number>((done) => requestAnimationFrame(done));
        if (document.hidden) throw Error('background sample');
        frames.push(now - last);
        last = now;
        const progress = Math.min(1, (now - first) / duration);
        if (fixed && progress >= 0.5 && !turned) {
          move(0);
          turned = true;
        }
        move(Math.abs(2 * progress - 1));
      }
      long.push(...(observer?.takeRecords() ?? []).map((x) => x.duration));
      return {
        frames,
        refreshMs,
        changes,
        distance, adjustment, elapsedMs: last - first,
        above33: frames.filter(t => t >= 1000 / 30).length / frames.length,
        above50: frames.filter(t => t >= 50).length / frames.length,
        overTwoFrames: frames.filter((dt) => dt > 2 * refreshMs).length / frames.length,
        longTaskWorstMs: supported ? Math.max(0, ...long) : null,
        longTaskMs: supported ? long.reduce((sum, v) => sum + v, 0) : null,
        nodes: chat.querySelectorAll('*').length,
        rows: chat.querySelectorAll(':scope > .mes').length,
        iframeElements: chat.querySelectorAll('iframe').length,
        covers: chat.querySelectorAll('[data-st-lightboat-cover]').length,
      };
    } finally {
      if (fixed) chat.style.overflowAnchor = originalAnchor;
      observer?.disconnect();
      changesObserver.disconnect();
    }
  }, {duration: milliseconds,refreshMs: idleMs,fixed:span});
  return { ...result, intervalMs: summarize(result.frames) };
}
