import { describe, it, expect, vi } from 'vitest';
import { fixture, ready, state, business, msg, deferred } from './helpers';

describe('05 资格、变化与正文防泄露', () => {
  it.each([24, 25, 26])('N=25 统计临界值 M=%s', (m) => {
    const f = fixture();
    f.chat.splice(0, f.chat.length, ...Array.from({ length: m + 1 }, (_, i) => msg(i)));
    const c = f.create();
    expect(state(c).context.eligibilityStats).toMatchObject({
      eligibleCountM: m,
      firstSegmentCountC: Math.max(m - 25, 0),
    });
    c.destroy();
  });
  it('COMMENT 两种系统标志、工具及关联、候选不确定都排除', () => {
    const f = fixture();
    f.chat[1]!.extra = { type: 'COMMENT' };
    f.chat[3]!.extra = { type: 'COMMENT' };
    f.chat[5]!.extra = { tool_invocations: [{}] };
    f.chat[8]!.swipes = ['other'];
    const { c } = f.setup();
    // 仅 #2、#7 可计数
    expect(state(c).context.eligibilityStats?.eligibleCountM).toBe(2);
    c.destroy();
  });
  it.each(['replace', 'keep', 'N', 'ABA', 'mutate', 'swipe', 'classify'])('%s 不复活旧授权', async (kind) => {
    const f = fixture(),
      { a, c } = f.setup();
    a.openBatchHidePreview();
    const old = ready(c);
    if (kind === 'replace') f.chat[1] = { ...f.chat[1] };
    if (kind === 'keep') f.chat[8]!.is_system = true;
    if (kind === 'N') {
      a.setKeepRecentInput('2');
      a.setKeepRecentInput('3');
    }
    if (kind === 'ABA') {
      f.ctx.chatId = 'B';
      f.emit('session');
      f.ctx.chatId = 'file A';
      f.emit('session');
    }
    if (kind === 'mutate') f.chat[1]!.mes = 'changed';
    if (kind === 'swipe') f.chat[1]!.swipe_id = 1;
    if (kind === 'classify') f.chat[1]!.extra = { type: 'COMMENT' };
    await a.confirmHide(old);
    expect(f.execute).not.toHaveBeenCalled();
    expect(state(c).context.submission.status).toBe('idle');
    c.destroy();
  });
  it('群聊可搜不可藏，标记变更立即撤旧结果，数字只定位无泄露', () => {
    const f = fixture();
    f.ctx.groupId = 'g';
    f.chat[2]!.mes = 'PRIVATE_TEXT';
    f.chat[3]!.mes = 'PRIVATE_TEXT';
    f.chat[4]!.mes = 'PRIVATE_TEXT';
    f.chat[4]!.extra = { type: 'COMMENT' };
    const { c, a } = f.setup();
    expect(a.openBatchHidePreview().ok).toBe(false);
    a.setNavigatorQuery('PRIVATE');
    expect(state(c).context.navigator.totalMatched).toBe(1);
    f.chat[2]!.is_system = true;
    f.emit('messages');
    expect(state(c).context.navigator.totalMatched).toBe(0);
    a.setNavigatorQuery('4');
    expect(state(c).context.navigator.items[0]).not.toHaveProperty('snippet');
    expect(JSON.stringify(state(c))).not.toContain('PRIVATE_TEXT');
    expect(f.execute).not.toHaveBeenCalled();
    c.destroy();
  });
  it('分片扫描丢弃旧查询，200 截断，翻页不丢失原索引', async () => {
    const f = fixture();
    f.chat.splice(0, f.chat.length, ...Array.from({ length: 350 }, (_, i) => msg(i)));
    const c = f.create(),
      a = business(c);
    a.setNavigatorQuery('missing');
    a.setNavigatorQuery('正文');
    await vi.waitFor(() => expect(state(c).context.navigator.busy).toBe(false));
    const n = state(c).context.navigator;
    expect([n.truncated, n.totalMatched, n.items.length, n.items[0]?.originalIndex]).toEqual([
      true,
      200,
      25,
      349,
    ]);
    a.setNavigatorPage(8);
    expect(state(c).context.navigator.items.at(-1)?.originalIndex).toBe(150);
    c.destroy();
  });
});
describe('08 只读体检', () => {
  it('取扫描完成时间，卸载订阅、筛选和重新订阅不刷新时间，直到下一轮成功', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);
    const pending = deferred<StorageEstimate>();
    const c = fixture().create({
      storage: {
        origin: () => 'https://test',
        storage: () => localStorage,
        estimate: () => pending.promise,
      },
    });
    const a = business(c);
    const times: (number | null)[] = [];
    const watch = () => c.subscribe((s) => {
      if (s.mode === 'normal') times.push(s.cleaner.scannedAtMs);
    });
    const unsubscribe = watch();
    expect(times.at(-1)).toBeNull();
    const scan = a.rescanStorageCheckup();
    expect(state(c).cleaner).toMatchObject({ scanStatus: 'scanning', scannedAtMs: null });
    clock.mockReturnValue(2000);
    pending.resolve({ usage: 22 });
    await scan;
    expect(times.at(-1)).toBe(2000);
    unsubscribe();
    clock.mockReturnValue(3000);
    a.setStorageSearchQuery('theme');
    times.length = 0;
    const stop = watch();
    expect(times.at(-1)).toBe(2000);
    const rescan = a.rescanStorageCheckup();
    expect(state(c).cleaner).toMatchObject({ scanStatus: 'scanning', scannedAtMs: 2000 });
    clock.mockReturnValue(4000);
    await rescan;
    expect(state(c).cleaner).toMatchObject({ scanStatus: 'ready', scannedAtMs: 4000 });
    stop();
    c.destroy();
  });
  it('站点估值不可用仍可完成本机扫描，后续读取失败不能伪造新时间', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);
    let denied = false;
    const c = fixture().create({
      storage: {
        origin: () => 'https://test',
        storage: () => {
          if (denied) throw new DOMException('blocked', 'SecurityError');
          return localStorage;
        },
      },
    });
    const a = business(c);
    await a.rescanStorageCheckup();
    expect(state(c).cleaner).toMatchObject({ scanStatus: 'ready', scannedAtMs: 1000 });
    denied = true;
    clock.mockReturnValue(2000);
    await a.rescanStorageCheckup();
    expect(state(c).cleaner).toMatchObject({ scanStatus: 'error', scannedAtMs: 1000 });
    c.destroy();
  });
  it('安全异常不报零，错误对象和日志均无原值', async () => {
    const f = fixture(),
      spy = vi.spyOn(console, 'error');
    const c = f.create({
      storage: {
        origin: () => 'https://test',
        storage: () => {
          throw new DOMException('SECRET_RAW', 'SecurityError');
        },
        estimate: async () => ({ usage: 99 }),
      },
    });
    const a = business(c),
      result = await a.rescanStorageCheckup();
    expect(state(c).cleaner).toMatchObject({
      localStorageMetric: { status: 'error' },
      scannedAtMs: null,
      totalItemsCount: null,
      siteEstimateMetric: { usageBytes: 99 },
    });
    expect(JSON.stringify([state(c), result, spy.mock.calls])).not.toContain('SECRET_RAW');
    c.destroy();
  });
  it('估值独立、按键名筛选，无 Storage 写动作或原文流入快照', async () => {
    const f = fixture(),
      get = vi.fn(() => 'PRIVATE_RAW');
    const c = f.create({
      storage: {
        origin: () => 'https://test',
        storage: () => ({ length: 2, key: (i) => ['draft', 'theme'][i]!, getItem: get }),
        estimate: async () => ({ usage: 999, quota: 2222 }),
      },
    });
    const a = business(c);
    expect(get).not.toHaveBeenCalled();
    await a.rescanStorageCheckup();
    a.setStorageSearchQuery('theme');
    const s = state(c);
    expect(s.cleaner.filteredItems).toHaveLength(1);
    expect(s.cleaner.localStorageMetric).toEqual({ status: 'ready', keyCount: 2, approxTextBytes: 64 });
    expect(s.cleaner.siteEstimateMetric).toMatchObject({ usageBytes: 999, quotaBytes: 2222 });
    expect(JSON.stringify(s)).not.toContain('PRIVATE_RAW');
    expect(Object.keys(a).filter((x) => /storage|checkup/i.test(x))).toEqual([
      'rescanStorageCheckup',
      'setStorageSearchQuery',
    ]);
    expect(get).toHaveBeenCalledTimes(2);
    c.destroy();
  });
  it('晚到的第一轮站点评估不覆盖新结果', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);
    const f = fixture(),
      late = deferred<StorageEstimate>();
    const estimate = vi
      .fn(async () => ({ usage: 22 }))
      .mockImplementationOnce(async () => ({ usage: (await late.promise).usage ?? 0 }));
    const c = f.create({ storage: { origin: () => 'https://test', storage: () => localStorage, estimate } });
    const first = business(c).rescanStorageCheckup();
    clock.mockReturnValue(2000);
    await business(c).rescanStorageCheckup();
    clock.mockReturnValue(3000);
    late.resolve({ usage: 11 });
    await first;
    expect(state(c).cleaner.siteEstimateMetric).toMatchObject({ usageBytes: 22 });
    expect(state(c).cleaner.scannedAtMs).toBe(2000);
    c.destroy();
  });
});
