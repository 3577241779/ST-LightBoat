import { it, describe, expect, vi } from 'vitest';
import { fixture, font, upload, state, deferred } from './helpers';
import type { FaceHandle } from '../src/engines/typography/bodyTypography';

describe('07 字体与账户', () => {
  it.each([null, { handle: 'default-user' }])('多账户身份加载失败 %j 不开库不访问字体', async (current) => {
    const f = fixture(),
      valid = f.create(),
      id = await upload(valid, 'sample');
    valid.destroy();
    f.openFonts.mockClear();
    f.decodeFont.mockClear();
    f.account.currentUser = current;
    const { a, c } = f.setup();
    await a.setTypographyEnabled(true);
    expect((await a.selectBodyFont(id)).ok).toBe(false);
    expect((await a.deleteLocalFont(id)).ok).toBe(false);
    expect((await a.uploadLocalFont(font('test'))).ok).toBe(false);
    expect(f.openFonts).not.toHaveBeenCalled();
    expect(f.decodeFont).not.toHaveBeenCalled();
    expect(state(c).typography.fonts).toEqual([]);
    c.destroy();
  });
  it('A 成功 B 失败保留 A，状态不夹带解码异常原文', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    const A = await upload(c, 'A'),
      B = await upload(c, 'B');
    await a.setTypographyEnabled(true);
    await a.selectBodyFont(A);
    f.decodeFont.mockRejectedValueOnce(new Error('binary dump'));
    await a.selectBodyFont(B);
    expect(state(c).typography).toMatchObject({
      requestedFontId: B,
      appliedFontId: A,
      registrationStatus: 'load_failed',
    });
    expect([...f.faces]).toEqual(['st-lightboat-font-' + A]);
    expect(JSON.stringify(state(c))).not.toContain('binary dump');
    c.destroy();
  });
  it.each(['disable', 'delete', 'account', 'destroy'])('加载晚到不能覆盖 %s', async (what) => {
    const f = fixture(),
      { c, a } = f.setup(),
      late = deferred<FaceHandle>();
    const A = await upload(c, 'A'),
      B = await upload(c, 'B');
    await a.setTypographyEnabled(true);
    await a.selectBodyFont(A);
    f.decodeFont.mockImplementationOnce(() => late.promise);
    const selecting = a.selectBodyFont(B);
    await vi.waitFor(() => expect(f.decodeFont).toHaveBeenCalledTimes(4));
    if (what === 'disable') await a.setTypographyEnabled(false);
    if (what === 'delete') await a.deleteLocalFont(A);
    if (what === 'account') {
      f.account.currentUser = { handle: 'other' };
      f.emit('account');
    }
    if (what === 'destroy') c.destroy();
    late.resolve(f.handle('STALE_FACE'));
    expect((await selecting).ok).toBe(false);
    expect(f.faces.size).toBe(0);
    if (what === 'delete') {
      expect(state(c).typography.appliedFontId).toBeNull();
      expect(f.records.has(A)).toBe(false);
    }
    c.destroy();
  });
  it('上传与删除请求失败都不得修改列表', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    const abort = new DOMException('private', 'AbortError');
    vi.mocked(f.db.add).mockRejectedValueOnce(abort);
    expect((await a.uploadLocalFont(font('broken'))).ok).toBe(false);
    expect(state(c).typography.fonts).toHaveLength(0);
    const id = await upload(c, 'A');
    await a.setTypographyEnabled(true);
    await a.selectBodyFont(id);
    vi.mocked(f.db.remove).mockRejectedValueOnce(abort);
    expect((await a.deleteLocalFont(id)).ok).toBe(false);
    expect(state(c).typography.fonts[0]?.id).toBe(id);
    expect(state(c).typography.appliedFontId).toBe(id);
    expect(f.faces.size).toBe(1);
    c.destroy();
  });
  it('事务待提交期间切直通，关闭连接且不接收旧事务写回', async () => {
    const f = fixture(),
      { c, a } = f.setup(),
      tx = deferred<void>();
    vi.mocked(f.db.add).mockReturnValueOnce(tx.promise);
    const adding = a.uploadLocalFont(font('slow'));
    await vi.waitFor(() => expect(f.db.add).toHaveBeenCalledTimes(1));
    expect(state(c).typography.fonts).toHaveLength(0);
    await a.setPersistedSafeMode(true);
    expect(f.db.close).toHaveBeenCalledOnce();
    const s = c.getState();
    tx.resolve();
    expect((await adding).ok).toBe(false);
    expect(c.getState()).toBe(s);
    c.destroy();
  });
  it('格式后缀合法但无法解码，不能发起 IDB 写入', async () => {
    const f = fixture(),
      { a, c } = f.setup();
    f.decodeFont.mockRejectedValueOnce(new Error('bad bytes'));
    expect(await a.uploadLocalFont(font('bad'))).toMatchObject({
      ok: false,
      error: { code: 'decode_failed' },
    });
    expect(f.db.add).not.toHaveBeenCalled();
    expect(f.faces.size).toBe(0);
    c.destroy();
  });
  it('超大、非法后缀和非有限排版值在 I/O 前被拒绝', async () => {
    const f = fixture(),
      { c, a } = f.setup();
    class Oversize extends File {
      override get size() {
        return 30 * 1024 * 1024 + 1;
      }
    }
    for (const file of [new Oversize(['test'], 'big.ttf'), new File(['test'], 'a.ttf.exe')])
      expect((await a.uploadLocalFont(file)).ok).toBe(false);
    for (const x of [9, 37, NaN, Infinity]) expect((await a.setFontSizePx(x)).ok).toBe(false);
    for (const x of [0.99, 3.1, NaN]) expect((await a.setLineHeight(x)).ok).toBe(false);
    expect(f.decodeFont).not.toHaveBeenCalled();
    expect(f.save).not.toHaveBeenCalled();
    c.destroy();
  });
});
