import { webcrypto } from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createShadowPanelHost } from '../src/ui/shadowHost';
import { ENTRY_CARD_ID, mountLightBoatEntries, OWNER_ATTR, WAND_ITEM_ID } from '../src/ui/mount';
import { mountColdSafeRecoveryCard } from '../src/ui/safeEntry';
import {
  DARK_THEME,
  HIGH_CONTRAST_THEME,
  LIGHT_THEME,
  resolveChameleonTheme,
  verifyThemeContrast,
  WARM_THEME,
} from '../src/ui/themeChameleon';
import {
  contrastRatio,
  measureViewport,
  parseCssColor,
  resolveCommandPaletteEligible,
  resolveHostTheme,
  resolveLayoutMode,
  subscribeViewport,
} from '../src/ui/viewport';
import { LIGHTBOAT_SHADOW_CSS } from '../src/ui/styles';
import { startLightBoat } from '../src/index';
import { business, deferred, fixture, font, msg, state, upload } from './helpers';

const flush = async (ms = 0) => {
  await new Promise((r) => setTimeout(r, ms));
};

describe('UI 视口断点、探针与 #custom-style 监听及主题 WCAG 对比度', () => {
  it('11.1 断点函数与样式表规则校验（820×80dvh 上限、absolute 二级遮罩、短屏安全区、自动断行）', () => {
    expect(resolveLayoutMode(820, 780)).toBe('compact');
    expect(resolveLayoutMode(820, 740)).toBe('desktop');
    expect(resolveLayoutMode(819, 600)).toBe('compact');
    expect(resolveLayoutMode(390, 844)).toBe('compact');
    expect(resolveLayoutMode(360, 640)).toBe('compact');
    expect(resolveLayoutMode(1280, 800)).toBe('desktop');
    expect(resolveLayoutMode(1024, 0)).toBe('compact');

    expect(LIGHTBOAT_SHADOW_CSS).toContain('width: min(820px, 100%)');
    expect(LIGHTBOAT_SHADOW_CSS).toContain('height: min(760px, 80dvh, 100%)');
    expect(LIGHTBOAT_SHADOW_CSS).toMatch(/\.lb-dialog-backdrop\s*\{[^}]*position:\s*absolute;/);
    expect(LIGHTBOAT_SHADOW_CSS).toMatch(
      /\.lb-overlay\[data-short="1"\]\s*\.lb-dialog-backdrop\s*\{[^}]*env\(safe-area-inset-top/,
    );
    expect(LIGHTBOAT_SHADOW_CSS).toContain('overflow-wrap: anywhere');
  });

  it('11.2 主题探测与配色对比度校验：#bg1 渐变与 #999999 兜底 + 主按钮默认与悬停均 >= 4.5:1（P1-08）', () => {
    const fakeDoc = document.implementation.createHTMLDocument();
    fakeDoc.body.innerHTML='<div id="bg_tabs"><div id="bg1"></div></div>';
    const bg1 = fakeDoc.createElement('div');
    bg1.id = 'bg1';
    fakeDoc.body.appendChild(bg1);

    const fakeWinBg1Gray = {
      getComputedStyle: (el: Element) => {
        if (el === fakeDoc.documentElement) {
          return {
            getPropertyValue: (k: string) =>
              k === '--SmartThemeBlurTintColor' ? '#999999' : '#f1f5f9',
          };
        }
        if (el === bg1) {
          return { backgroundColor: 'transparent', backgroundImage: 'linear-gradient(#222, #444)' };
        }
        return { backgroundColor: 'rgb(153, 153, 153)', backgroundImage: 'none' };
      },
    } as unknown as Window;

    const resDark = resolveHostTheme(fakeWinBg1Gray, fakeDoc);
    expect(resDark.fallbackApplied).toBe(true);
    expect(resDark.surfaceBg).toBe('#111622');

    const darkCard = parseCssColor(resDark.cardBg)!;
    expect(contrastRatio(parseCssColor(resDark.textPrimary)!, darkCard)).toBeGreaterThanOrEqual(7.0);
    expect(contrastRatio(parseCssColor(resDark.textMuted)!, darkCard)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(parseCssColor(resDark.accent)!, darkCard)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(parseCssColor(resDark.accentText)!, parseCssColor(resDark.accent)!),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(parseCssColor(resDark.accentText)!, parseCssColor(resDark.accentHover)!),
    ).toBeGreaterThanOrEqual(4.5);

    expect(LIGHTBOAT_SHADOW_CSS).toContain(
      '.lb-btn:not([data-variant="primary"]):not([data-variant="danger"]):not([data-variant="ghost"]):hover:not(:disabled)',
    );
    expect(LIGHTBOAT_SHADOW_CSS).toContain('background: var(--lb-accent-hover, var(--lb-accent))');
  });

  it('重复背景树伪造带 owner 的同名面板，打开、关闭都不能删掉它',()=>{
    const f=fixture(), c=f.create();
    const fake=document.createElement('div');
    fake.id='bg_tabs';
    fake.innerHTML='<div id="st-lightboat-modal-host" data-st-lightboat-owner="1"></div>';
    document.body.prepend(fake);
    const decoy=fake.firstElementChild!;
    const panel=createShadowPanelHost(c,window,document);
    try{
      panel.open();
      expect(panel.isOpen()).toBe(true);
      expect(document.querySelector('body > #st-lightboat-modal-host')?.shadowRoot).toBeTruthy();
      panel.close();
      expect(fake.firstElementChild).toBe(decoy);
    } finally {panel.destroy();fake.remove();c.destroy();}
  });

  it('11.3 模拟探针测量与动态监听：覆盖 html style 变更及 #custom-style 已存在/后创建/替换/清空（P1-06）', async () => {
    const d = document.implementation.createHTMLDocument();
    const probe = d.createElement('div');
    d.body.appendChild(probe);

    const mockProbe = (left: number, top: number, width: number, height: number) => {
      vi.spyOn(probe, 'getBoundingClientRect').mockReturnValue({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({}),
      });
    };

    const mkWin = (vv?: { width: number; height: number; offsetLeft: number; offsetTop: number }) =>
      ({
        innerWidth: 360,
        innerHeight: 640,
        visualViewport: vv,
        getComputedStyle: () => ({ transform: 'none' }),
        matchMedia: () => ({ matches: false }),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        requestAnimationFrame: (fn: FrameRequestCallback) => {
          fn(0);
          return 1;
        },
        cancelAnimationFrame: vi.fn(),
      }) as unknown as Window;

    mockProbe(14, 39, 100, 100);
    const mStacked = measureViewport(mkWin(), d, probe);
    expect(mStacked.offsetLeft).toBe(-14);
    expect(mStacked.offsetTop).toBe(-39);

    mockProbe(27, 0, 85, 85);
    const mScale = measureViewport(mkWin(), d, probe);
    expect(Math.round(27 + mScale.offsetLeft * 0.85)).toBe(0);
    expect(Math.round(mScale.width * mScale.invScaleX * 0.85)).toBe(360);
    expect(Math.round(44 * mScale.invScaleX * 0.85)).toBe(44);

    mockProbe(0, 0, 100, 100);
    const updates: Array<{ left: number; top: number }> = [];
    const unsub = subscribeViewport(
      (m) => updates.push({ left: m.offsetLeft, top: m.offsetTop }),
      mkWin(),
      d,
      probe,
    );

    // 0. 直接修改 html style 属性（不发 resize）
    mockProbe(6, 18, 100, 100);
    d.documentElement.setAttribute('style', 'transform: translate(6px, 18px)');
    await flush(15);
    expect(updates.at(-1)).toEqual({ left: -6, top: -18 });

    // 1. #custom-style 后创建并写入 CSS（不发 resize）
    const styleEl = d.createElement('style');
    styleEl.id = 'custom-style';
    mockProbe(8, 32, 100, 100);
    d.head.appendChild(styleEl);
    await flush(15);
    expect(updates.at(-1)).toEqual({ left: -8, top: -32 });

    // 2. 已存在 #custom-style 更新 innerHTML（不发 resize）
    mockProbe(16, 40, 100, 100);
    styleEl.textContent = 'html { transform: translate(16px, 40px) !important; }';
    await flush(15);
    expect(updates.at(-1)).toEqual({ left: -16, top: -40 });

    // 3. 整节点替换 #custom-style（不发 resize）
    const styleEl2 = d.createElement('style');
    styleEl2.id = 'custom-style';
    styleEl2.textContent = 'html { transform: translate(4px, 12px) !important; }';
    mockProbe(4, 12, 100, 100);
    styleEl.replaceWith(styleEl2);
    await flush(15);
    expect(updates.at(-1)).toEqual({ left: -4, top: -12 });

    // 4. 清空 #custom-style（不发 resize）
    mockProbe(0, 0, 100, 100);
    styleEl2.textContent = '';
    await flush(15);
    expect(updates.at(-1)).toEqual({ left: 0, top: 0 });

    unsub();
  });
});

describe('Shadow DOM 焦点恢复、三版跨修订手势、迟到 IME 与四页交互', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('11.4 忙态 inert 与同根补焦 + 切聊换框掉焦瞬间恢复与 BODY 兜底拦截 Ctrl+Enter（P1-04）', async () => {
    const f = fixture();
    const saveGate = deferred<void>();
    const c = f.create({ document });
    business(c).setKeepRecentInput('3');

    const wandBtn = document.createElement('button');
    wandBtn.id = 'extensionsMenuButton';
    document.body.appendChild(wandBtn);
    const wandMenu = document.createElement('div');
    wandMenu.id = 'extensionsMenu';
    document.body.appendChild(wandMenu);

    const hostKeySpy = vi.fn();
    window.addEventListener('keydown', hostKeySpy);

    const panel = createShadowPanelHost(c, window, document);
    const entries = mountLightBoatEntries({ controller: c, panel, doc: document, win: window });

    document.getElementById(WAND_ITEM_ID)!.click();
    wandMenu.style.display = 'none';
    await flush(20);

    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    // 1. 忙态二级框：inert + 同根后层程序取焦立即拉回 #lb-confirm-title
    await business(c).setFluidityEnabled(true);
    await flush(10);
    f.ctx.saveSettingsDebounced = () => saveGate.promise;

    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('恢复默认') || b.textContent?.includes('默认'))!
      .click();
    await flush(20);

    const shell = shadow.querySelector<HTMLDivElement & { inert?: boolean }>('.lb-shell')!;
    expect(shell.inert).toBe(true);

    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent === '确认重置')!
      .click();
    await flush(20);

    const backTab = shadow.getElementById('lb-tab-cleaner')!;
    backTab.focus();
    backTab.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
    await flush(10);
    expect(shadow.activeElement?.id).toBe('lb-confirm-title');

    saveGate.resolve(undefined);
    await flush(25);
    expect(shell.inert).toBe(false);

    // 2. 切到 Tab 2 聚焦搜索框，模拟 503/重载触发 session 变更重建 keyed input：焦点不得停留在 BODY
    shadow.getElementById('lb-tab-context')!.click();
    await flush(20);
    const searchInput = shadow.getElementById('lb-nav-search') as HTMLInputElement;
    searchInput.focus();
    expect(shadow.activeElement).toBe(searchInput);

    f.emit('session');
    await flush(20);
    expect(document.activeElement).toBe(document.getElementById('st-lightboat-modal-host'));
    expect(shadow.activeElement?.getAttribute('aria-label')).toBe('关闭轻舟面板');

    // 3. 即使程序强行将焦点清空至 BODY，窗口捕获兜底仍拦截 Ctrl+Enter 与 Tab 且不冒泡至宿主监听
    (shadow.activeElement as HTMLElement | null)?.blur?.();
    expect(document.activeElement).toBe(document.body);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }),
    );
    expect(hostKeySpy).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.getElementById('st-lightboat-modal-host'));

    (shadow.activeElement as HTMLElement | null)?.blur?.();
    expect(document.activeElement).toBe(document.body);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    );
    expect(hostKeySpy).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.getElementById('st-lightboat-modal-host'));

    // Esc 收起主面板，魔棒隐藏时还焦至 #extensionsMenuButton
    shadow
      .querySelector<HTMLElement>('.lb-overlay')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await flush(20);
    expect(panel.isOpen()).toBe(false);
    expect(document.activeElement).toBe(wandBtn);

    window.removeEventListener('keydown', hostKeySpy);
    entries.unmount();
    panel.destroy();
    c.destroy();
  });

  it('11.5 P0-04 三版跨修订（rev1 #1-2 -> rev2 #2-2 -> rev3 #4-5）按住 Space 松手与 repeat 均为 0 次，新点 1 次', async () => {
    const f = fixture();
    const c = f.create({ document });
    business(c).setKeepRecentInput('3');

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(20);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    shadow.getElementById('lb-tab-context')!.click();
    await flush(20);
    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('预览拟隐藏项'))!
      .click();
    await flush(20);

    const btnRev1 = shadow.querySelector<HTMLButtonElement>('button[data-preview-rev]')!;
    expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('#1–#2');
    btnRev1.focus();
    btnRev1.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }));

    // 第一次排除：独立断言中间态 rev2 范围为 #2–#2
    shadow.querySelector<HTMLInputElement>('.lb-check-row input[type="checkbox"]')!.click();
    await flush(20);
    const btnRev2 = shadow.querySelector<HTMLButtonElement>('button[data-preview-rev]')!;
    expect(btnRev2).not.toBe(btnRev1);
    expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('#2–#2');

    // 第二次排除：进入 rev3 范围 #4–#5
    shadow.querySelector<HTMLInputElement>('.lb-check-row input[type="checkbox"]')!.click();
    await flush(20);
    const btnRev3 = shadow.querySelector<HTMLButtonElement>('button[data-preview-rev]')!;
    expect(btnRev3).not.toBe(btnRev2);
    expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('#4–#5');

    // 松开 Space + 紧随 click 被跨修订锁拦截（0 次）
    btnRev3.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, composed: true }));
    btnRev3.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 0 }));
    await flush(20);
    expect(f.execute).toHaveBeenCalledTimes(0);

    // Enter 长按 repeat -> 0 次
    btnRev3.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, composed: true }),
    );
    await flush(10);
    expect(f.execute).toHaveBeenCalledTimes(0);

    // 明确新点击 rev3 -> 精确提交 /hide 4-5 一次
    btnRev3.click();
    await flush(20);
    expect(f.execute).toHaveBeenCalledTimes(1);
    expect(f.execute.mock.calls[0]?.[0]).toBe('/hide 4-5');

    panel.destroy();
    c.destroy();
  });

  it('11.6 P1-05 切聊后旧输入框迟到 compositionend 不污染新聊；新聊首次中文组合命中对应行', async () => {
    const f = fixture();
    const c = f.create({ document });
    business(c).setKeepRecentInput('3');

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(20);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    shadow.getElementById('lb-tab-context')!.click();
    await flush(20);

    const oldInput = shadow.getElementById('lb-nav-search') as HTMLInputElement;
    oldInput.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    oldInput.value = '旧组合词';
    oldInput.dispatchEvent(new Event('input', { bubbles: true }));

    f.ctx.chatId = 'file B';
    f.emit('session');
    await flush(40);

    const newInput = shadow.getElementById('lb-nav-search') as HTMLInputElement;
    expect(newInput).not.toBe(oldInput);
    oldInput.dispatchEvent(new Event('compositionend', { bubbles: true }));
    await flush(260);
    expect(state(c).context.navigator.query).toBe('');
    expect(state(c).context.navigator.totalMatched).toBe(9);

    newInput.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    newInput.value = '正文 7';
    newInput.dispatchEvent(new Event('input', { bubbles: true }));
    newInput.dispatchEvent(new Event('compositionend', { bubbles: true }));
    await flush(260);
    expect(state(c).context.navigator.query).toBe('正文 7');
    expect(state(c).context.navigator.items.map((r) => r.originalIndex)).toEqual([7]);

    panel.destroy();
    c.destroy();
  });

  it('11.7 P2-03/04/05：未核验基线单楼只读预览、60 楼批量预览首屏 25 行、Tab 方向键切换', async () => {
    const f = fixture();
    f.chat.length = 0;
    for (let i = 0; i < 60; i++) f.chat.push(msg(i));

    const { native: _omit, ...hostNoBaseline } = f.host;
    const c = f.create({ host: hostNoBaseline, document });
    business(c).setKeepRecentInput('5');

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(20);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    const tabFluidity = shadow.getElementById('lb-tab-fluidity')!;
    tabFluidity.focus();
    tabFluidity.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flush(20);
    expect(shadow.getElementById('lb-tab-context')?.getAttribute('aria-selected')).toBe('true');

    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('预览拟隐藏项'))!
      .click();
    await flush(20);
    expect(shadow.querySelectorAll('.lb-dialog .lb-row').length).toBe(25);
    expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('本次共 54 条');

    shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭预览弹窗"]')!.click();
    await flush(20);

    const searchInput = shadow.getElementById('lb-nav-search') as HTMLInputElement;
    searchInput.value = '5';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(260);

    const rowPreviewBtn = Array.from(
      shadow.querySelectorAll<HTMLButtonElement>('.lb-row-actions button'),
    ).find((b) => b.textContent?.trim() === '预览')!;
    expect(rowPreviewBtn.disabled).toBe(false);
    rowPreviewBtn.click();
    await flush(20);
    expect(state(c).context.preview.status).toBe('readonly_preview');

    panel.destroy();
    c.destroy();
  });

  it('11.8 P1-09 安心字体：先成功上传 -> 坏文件报错在 #lb-font-library -> 切页/重开不复活旧成功 -> 删除成功替换旧错', async () => {
    const f = fixture();
    const c = f.create({ document });
    const idA = await upload(c, 'Good');

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(20);
    let shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    shadow.getElementById('lb-tab-typography')!.click();
    await flush(20);

    // 1. 先确认可见成功提示与合法 fontFamily（不含 inherit）
    const libSection = shadow.getElementById('lb-font-library')!;
    expect(libSection.querySelector('.lb-banner[data-tone="success"]')).not.toBeNull();
    expect((shadow.getElementById('lb-body-font') as HTMLSelectElement).disabled).toBe(true);

    await business(c).setTypographyEnabled(true);
    await business(c).selectBodyFont(idA);
    await flush(20);
    const previewBox = shadow.querySelector<HTMLElement>('.lb-preview-box')!;
    expect(previewBox.style.fontFamily).toContain('st-lightboat-font');
    expect(previewBox.style.fontFamily).not.toContain('inherit');

    // 2. 通过文件选择器上传扩展名合法但仅 2 字节的 bad.woff2（预检拒绝 invalid_input）与解码损坏的 corrupt.woff2（decode_failed）
    const fileInput = libSection.querySelector<HTMLInputElement>('input[type="file"]')!;
    const badWoff2 = new File(['xx'], 'bad.woff2');
    Object.defineProperty(fileInput, 'files', { value: [badWoff2], configurable: true });
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    await flush(30);

    expect(state(c).typography.txStatus).toMatchObject({
      status: 'failed',
      action: 'upload',
      error: { code: 'invalid_input' },
    });
    expect(libSection.querySelector('[role="alert"]')).not.toBeNull();
    expect(libSection.querySelector('.lb-banner[data-tone="success"]')).toBeNull();

    // 2b. 再测合法后缀且 >= 4 字节但解码失败的 corrupt.woff2（decode_failed）
    f.decodeFont.mockRejectedValueOnce(new Error('invalid sfnt'));
    const corruptWoff2 = new File(['wOF2corrupt'], 'corrupt.woff2');
    Object.defineProperty(fileInput, 'files', { value: [corruptWoff2], configurable: true });
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    await flush(30);
    expect(state(c).typography.txStatus).toMatchObject({
      status: 'failed',
      action: 'upload',
      error: { code: 'decode_failed' },
    });

    // 3. 切出到 Tab 1 再返回 Tab 3：严禁复活旧上传成功
    shadow.getElementById('lb-tab-fluidity')!.click();
    await flush(15);
    shadow.getElementById('lb-tab-typography')!.click();
    await flush(20);
    expect(shadow.getElementById('lb-font-library')!.querySelector('[role="alert"]')).not.toBeNull();
    expect(shadow.getElementById('lb-font-library')!.querySelector('.lb-banner[data-tone="success"]')).toBeNull();

    // 4. 关闭主面板再重开：同样严禁复活旧上传成功
    panel.close();
    panel.open();
    await flush(20);
    shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;
    shadow.getElementById('lb-tab-typography')!.click();
    await flush(20);
    expect(shadow.getElementById('lb-font-library')!.querySelector('[role="alert"]')).not.toBeNull();
    expect(shadow.getElementById('lb-font-library')!.querySelector('.lb-banner[data-tone="success"]')).toBeNull();

    // 5. 实际删除 Good.woff2：旧上传失败立即消失，显示删除成功
    Array.from(shadow.getElementById('lb-font-library')!.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '删除')!
      .click();
    await flush(20);
    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '确认删除')!
      .click();
    await flush(30);
    expect(shadow.getElementById('lb-font-library')!.querySelector('[role="alert"]')).toBeNull();
    expect(shadow.getElementById('lb-font-library')!.textContent).toContain('已从我的字体库删除该字体');

    // 确认普通好文件测试 helper 仍可用
    expect(font('ok').name).toBe('ok.woff2');
    panel.destroy();
    c.destroy();
  });

  it('11.9 P2-02 存储体检：精确对照核心 scannedAtMs、切 Tab 不丢、重扫失败保留上次时间且不伪报 0 键', async () => {
    const f = fixture();
    let failStorage = false;
    const map = new Map<string, string>([['st_sentinel_key', 'SECRET_VALUE_MUST_NOT_LEAK']]);
    const toggleStorage = {
      get length() {
        if (failStorage) throw new Error('blocked');
        return map.size;
      },
      key: (i: number) => [...map.keys()][i] ?? null,
      getItem: (k: string) => map.get(k) ?? null,
    } as unknown as Storage;

    const c = f.create({
      document,
      storage: { origin: () => 'https://test.local', storage: () => toggleStorage },
    });

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(20);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    shadow.getElementById('lb-tab-cleaner')!.click();
    await vi.waitFor(() => expect(typeof state(c).cleaner.scannedAtMs).toBe('number'));
    await flush(20);

    const firstMs = state(c).cleaner.scannedAtMs;
    expect(typeof firstMs).toBe('number');
    const pad = (n: number) => String(n).padStart(2, '0');
    const d1 = new Date(firstMs!);
    const expectedClock = `${pad(d1.getHours())}:${pad(d1.getMinutes())}:${pad(d1.getSeconds())}`;

    const firstText = shadow.getElementById('lb-panel-cleaner')!.textContent ?? '';
    expect(firstText).toContain(`快照时间：${expectedClock}`);
    expect(firstText).toContain('st_sentinel_key');
    expect(firstText).not.toContain('SECRET_VALUE_MUST_NOT_LEAK');

    // 切出再返回：严格保持相同核心 scannedAtMs 与展示时间
    shadow.getElementById('lb-tab-fluidity')!.click();
    await flush(15);
    shadow.getElementById('lb-tab-cleaner')!.click();
    await flush(20);
    expect(state(c).cleaner.scannedAtMs).toBe(firstMs);
    expect(shadow.getElementById('lb-panel-cleaner')!.textContent).toContain(`快照时间：${expectedClock}`);

    // 手动重扫失败：报错“读取受限”、不伪报“共 0 个键”、明确标注“上次成功扫描”
    failStorage = true;
    Array.from(shadow.getElementById('lb-panel-cleaner')!.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '重新扫描')!
      .click();
    await flush(30);
    const errText = shadow.getElementById('lb-panel-cleaner')!.textContent ?? '';
    expect(errText).toContain('读取受限');
    expect(errText).not.toContain('共 0 个键');
    expect(errText).toContain(`上次成功扫描：${expectedClock}`);

    panel.destroy();
    c.destroy();
  });
});

describe('设置卡直通、魔棒单项降级与启动前冻结中止', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('11.10 P1-10 设置卡独立安全直通与保存失败诚实文案', async () => {
    const f = fixture();
    f.save.mockImplementation(() => {
      throw new Error('disk denied');
    });
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);

    const settings = document.createElement('div');
    settings.id = 'extensions_settings2';
    const button = document.createElement('div');
    button.id = 'extensions-settings-button';
    const block = document.createElement('div');
    block.id = 'rm_extensions_block';
    button.append(block);
    block.append(settings);
    document.body.appendChild(button);

    const mounted = mountLightBoatEntries({ controller: c, panel, doc: document, win: window });
    const drawer = document.getElementById(ENTRY_CARD_ID)!;
    expect(drawer.shadowRoot).toBeNull();
    expect(drawer.classList.contains('inline-drawer')).toBe(true);
    expect(drawer.querySelector('.inline-drawer-toggle.inline-drawer-header')).not.toBeNull();
    expect(drawer.querySelector('.inline-drawer-icon')?.classList.contains('down')).toBe(true);

    Array.from(drawer.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '安全直通')!
      .click();
    Array.from(drawer.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '确认进入安全直通')!
      .click();
    await flush(20);

    expect(c.mode).toBe('persisted_safe');
    expect(drawer.querySelector('.inline-drawer-icon')?.classList.contains('up')).toBe(true);
    expect((drawer.querySelector('.inline-drawer-content') as HTMLElement).style.display).toBe('block');
    expect(drawer.textContent).toContain('仅在本页生效');
    expect(drawer.textContent).not.toContain('持久安全直通已生效');

    mounted.unmount();
    panel.destroy();
    c.destroy();
  });

  it('11.11 P1-11 魔棒拒绝 appendChild 时设置抽屉仍可打开面板；首次等待前冻结不误挂且旧清理不删新实例', async () => {
    const f = fixture();
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);

    const settings = document.createElement('div');
    settings.id = 'extensions_settings2';
    const button = document.createElement('div');
    button.id = 'extensions-settings-button';
    const block = document.createElement('div');
    block.id = 'rm_extensions_block';
    button.append(block);
    block.append(settings);
    document.body.appendChild(button);

    const badWand = document.createElement('div');
    badWand.id = 'extensionsMenu';
    vi.spyOn(badWand, 'appendChild').mockImplementation(() => {
      throw new Error('wand append blocked');
    });
    document.body.appendChild(badWand);

    const mounted = mountLightBoatEntries({ controller: c, panel, doc: document, win: window });
    expect(mounted.settingsCardMounted).toBe(true);
    expect(mounted.wandItemMounted).toBe(false);

    const drawer = document.getElementById(ENTRY_CARD_ID)!;
    Array.from(drawer.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '打开轻舟面板')!
      .click();
    await flush(20);
    expect(panel.isOpen()).toBe(true);

    mounted.unmount();
    panel.destroy();
    c.destroy();

    const task = startLightBoat(document, window, '');
    const hideEv = new Event('pagehide');
    Object.defineProperty(hideEv, 'persisted', { value: true });
    window.dispatchEvent(hideEv);

    const staleCleanup = await task;
    await flush(30);
    expect(document.getElementById(ENTRY_CARD_ID)).toBeNull();

    const showEv = new Event('pageshow');
    Object.defineProperty(showEv, 'persisted', { value: true });
    window.dispatchEvent(showEv);
    await flush(50);
    expect(document.getElementById(ENTRY_CARD_ID)?.getAttribute(OWNER_ATTR)).toBe('1');

    staleCleanup();
    expect(document.getElementById(ENTRY_CARD_ID)?.getAttribute(OWNER_ATTR)).toBe('1');

    const finalHide = new Event('pagehide');
    Object.defineProperty(finalHide, 'persisted', { value: false });
    window.dispatchEvent(finalHide);
    expect(document.getElementById(ENTRY_CARD_ID)).toBeNull();
  });

  it('11.12 A2 原生抽屉 Enter 防双击、冷壳自动展开、变色龙四态对比度与 FluidityTab 档位联动', async () => {
    // 1. 变色龙内置四态 + 暖棕羊皮纸宿主自动混合全部通过 WCAG 4.5:1 / 3:1
    expect(verifyThemeContrast(DARK_THEME)).toBe(true);
    expect(verifyThemeContrast(WARM_THEME)).toBe(true);
    expect(verifyThemeContrast(LIGHT_THEME)).toBe(true);
    expect(verifyThemeContrast(HIGH_CONTRAST_THEME)).toBe(true);

    const warmDoc = document.implementation.createHTMLDocument();
    const warmWin = {
      getComputedStyle: (el: Element) => {
        if (el === warmDoc.documentElement) {
          return {
            getPropertyValue: (k: string) =>
              k === '--SmartThemeBlurTintColor'
                ? 'rgba(204, 178, 144, 0.85)'
                : k === '--SmartThemeBodyColor'
                  ? '#2b1e12'
                  : k === '--SmartThemeQuoteColor'
                    ? '#8a5220'
                    : '',
          };
        }
        return { backgroundColor: 'rgb(218, 198, 170)', backgroundImage: 'none', getPropertyValue: () => '' };
      },
    } as unknown as Window;

    const autoWarm = resolveHostTheme(warmWin, warmDoc, 'auto');
    expect(autoWarm.tone).toBe('light');
    expect(autoWarm.fallbackApplied).toBe(false);
    expect(verifyThemeContrast(autoWarm)).toBe(true);
    expect(autoWarm.surfaceBg).not.toBe('#ffffff');
    expect(autoWarm.surfaceBg).not.toBe('#f8fafc');

    // 2. 模拟 ST keyboard.js 对 document 监听 Enter 调 .click()：自有 menu_button 局部阻断冒泡，绝不 0->2
    const settings = document.createElement('div');
    settings.id = 'extensions_settings2';
    const topBtn = document.createElement('div');
    topBtn.id = 'extensions-settings-button';
    const block = document.createElement('div');
    block.id = 'rm_extensions_block';
    topBtn.append(block);
    block.append(settings);
    document.body.appendChild(topBtn);

    const stKeyboardSpy = vi.fn();
    const onDocEnter = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target as HTMLElement | null)?.classList?.contains('menu_button')) {
        stKeyboardSpy();
      }
    };
    document.addEventListener('keydown', onDocEnter);

    const f = fixture();
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    const mounted = mountLightBoatEntries({ controller: c, panel, doc: document, win: window });

    const openBtn = Array.from(document.getElementById(ENTRY_CARD_ID)!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '打开轻舟面板',
    )!;
    const enterEv = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    openBtn.dispatchEvent(enterEv);
    expect(stKeyboardSpy).not.toHaveBeenCalled();

    const repeatEv = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    openBtn.dispatchEvent(repeatEv);
    expect(repeatEv.defaultPrevented).toBe(true);

    // 3. 打开主面板，验证 FluidityTab 切档（均衡 -> 极速）、releaseMedia 不自动勾选、主题实时同步
    openBtn.click();
    await flush(25);
    const hostEl = document.getElementById('st-lightboat-modal-host')!;
    const shadow = hostEl.shadowRoot!;

    shadow.getElementById('lb-tab-fluidity')!.click();
    await flush(20);

    Array.from(shadow.querySelectorAll<HTMLButtonElement>('.lb-preset-card'))
      .find((b) => b.textContent?.includes('极速'))!
      .click();
    await flush(30);
    expect(state(c).fluidity.perf.preferences.perfPreset).toBe('aggressive');
    expect(state(c).fluidity.perf.preferences.coverCards).toBe(true);
    expect(state(c).fluidity.perf.preferences.releaseMedia).toBe(false);

    Array.from(shadow.querySelectorAll<HTMLButtonElement>('.lb-seg-btn'))
      .find((b) => b.textContent?.trim() === '温润羊皮纸')!
      .click();
    await flush(30);
    expect(state(c).fluidity.perf.preferences.themeMode).toBe('warm');
    expect(hostEl.getAttribute('data-theme-mode')).toBe('warm');
    expect(hostEl.style.getPropertyValue('--lb-surface')).toBe(WARM_THEME.surfaceBg);

    document.removeEventListener('keydown', onDocEnter);
    mounted.unmount();
    panel.destroy();
    c.destroy();

    // 4. 冷启动原生抽屉自动展开（无 shadowRoot、up 图标、display:block）
    const unmountCold = mountColdSafeRecoveryCard(
      { kind: 'url_forced_safe_only', getRecoveryInstructions: () => '强制直通提示' },
      document,
    );
    const coldDrawer = document.getElementById(ENTRY_CARD_ID)!;
    expect(coldDrawer.shadowRoot).toBeNull();
    expect(coldDrawer.classList.contains('inline-drawer')).toBe(true);
    expect(coldDrawer.querySelector('.inline-drawer-icon')?.classList.contains('up')).toBe(true);
    expect((coldDrawer.querySelector('.inline-drawer-content') as HTMLElement).style.display).toBe('block');
    expect((coldDrawer.querySelector('.inline-drawer-header') as HTMLElement).style.minHeight).toBe('44px');
    unmountCold();
    expect(document.getElementById(ENTRY_CARD_ID)).toBeNull();
  });

  it('11.13 Round 3 UI 返工回归：P1-03/04/05/06/07/08 与 P2-01 全闭环验证', async () => {
    // P1-06：#d4d4d4 自动无图底必须通过 accent/surface >= 4.5，且暗色/高对比开关圆点对轨道均 >= 3.0
    const grayDoc = document.implementation.createHTMLDocument();
    const grayWin = {
      getComputedStyle: (el: Element) => {
        if (el === grayDoc.documentElement) {
          return {
            getPropertyValue: (k: string) =>
              k === '--SmartThemeBlurTintColor' ? '#d4d4d4' : k === '--SmartThemeBodyColor' ? '#111111' : '',
          };
        }
        return { backgroundColor: 'rgb(212, 212, 212)', backgroundImage: 'none', getPropertyValue: () => '' };
      },
    } as unknown as Window;
    const grayTheme = resolveHostTheme(grayWin, grayDoc, 'auto');
    expect(verifyThemeContrast(grayTheme)).toBe(true);
    expect(
      contrastRatio(parseCssColor(grayTheme.accent)!, parseCssColor(grayTheme.surfaceBg)!),
    ).toBeGreaterThanOrEqual(4.5);

    for (const palette of [DARK_THEME, WARM_THEME, LIGHT_THEME, HIGH_CONTRAST_THEME]) {
      expect(verifyThemeContrast(palette)).toBe(true);
      expect(
        contrastRatio(parseCssColor(palette.switchThumbOn)!, parseCssColor(palette.accent)!),
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(parseCssColor(palette.switchThumbOff)!, parseCssColor(palette.switchTrackOff)!),
      ).toBeGreaterThanOrEqual(3.0);
    }

    // 搭设顶栏 + 扩展抽屉 + 魔棒容器
    const topBtn = document.createElement('div');
    topBtn.id = 'extensions-settings-button';
    const topToggle = document.createElement('div');
    topToggle.className = 'drawer-toggle';
    const topIcon = document.createElement('div');
    topIcon.className = 'drawer-icon';
    topIcon.tabIndex = 0;
    topToggle.append(topIcon);
    const block = document.createElement('div');
    block.id = 'rm_extensions_block';
    const settings = document.createElement('div');
    settings.id = 'extensions_settings2';
    block.append(settings);
    topBtn.append(topToggle, block);
    const wandMenu = document.createElement('div');
    wandMenu.id = 'extensionsMenu';
    document.body.append(topBtn, wandMenu);

    const f = fixture();
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    const mounted = mountLightBoatEntries({ controller: c, panel, doc: document, win: window });

    const drawer = document.getElementById(ENTRY_CARD_ID)!;
    const header = drawer.querySelector<HTMLElement>('.inline-drawer-header')!;
    const icon = drawer.querySelector<HTMLElement>('.inline-drawer-icon')!;
    const safeBtn = Array.from(drawer.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '安全直通',
    )!;
    const openBtn = Array.from(drawer.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '打开轻舟面板',
    )!;

    // P1-07：局部样式保证抽屉标题 >=44px
    expect(drawer.querySelector('style')?.textContent).toContain('min-block-size: 44px');

    // P1-03：图标长按 repeat 不二次冒泡；首击交宿主翻转后 aria-expanded 同步；isComposing Enter 不误开确认栏
    let hostToggleCount = 0;
    const onDocKey = (e: KeyboardEvent) => {
      if (e.target === icon && e.key === 'Enter') {
        hostToggleCount++;
        icon.classList.toggle('down');
        icon.classList.toggle('up');
      } else if (e.target === safeBtn && e.key === 'Enter') {
        safeBtn.click();
      }
    };
    document.addEventListener('keydown', onDocKey);

    icon.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    icon.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true }),
    );
    await flush(10);
    expect(hostToggleCount).toBe(1);
    expect(header.getAttribute('aria-expanded')).toBe('true');
    // 真实可信点击在宿主 document 委托前可能已有微任务检查点。
    header.click();
    await Promise.resolve();
    icon.classList.replace('up', 'down');
    await flush(10);
    expect(header.getAttribute('aria-expanded')).toBe('false');
    expect(icon.getAttribute('aria-expanded')).toBe('false');

    safeBtn.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }),
    );
    await flush(10);
    expect(drawer.querySelector('.st-lb-drawer-confirm')?.getAttribute('data-open')).toBeNull();
    document.removeEventListener('keydown', onDocKey);

    // P2-01：状态内容未变时折叠抽屉零冗余 DOM 变更
    let domWrites = 0;
    const mo = new MutationObserver((records) => {
      domWrites += records.length;
    });
    mo.observe(drawer, { childList: true, subtree: true, characterData: true });
    business(c).refreshContextSnapshot();
    business(c).refreshHostTruncation();
    await flush(15);
    expect(domWrites).toBe(0);
    mo.disconnect();

    // P1-04（1）：打开面板，隐藏扩展抽屉块模拟鼠标操作后 ST 自动收起抽屉，按 Esc 还焦至顶栏开关而非 BODY
    openBtn.click();
    await flush(25);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    // P1-04（2）：异步切档期按钮用 aria-disabled 不失焦（焦点停留在点击的按钮上而非 BODY）
    shadow.getElementById('lb-tab-fluidity')!.click();
    await flush(20);
    const slowSave = deferred<void>();
    f.ctx.saveSettingsDebounced = () => slowSave.promise;
    const aggressiveBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('.lb-preset-card')).find(
      (b) => b.textContent?.includes('极速'),
    )!;
    aggressiveBtn.focus();
    aggressiveBtn.click();
    await flush(15);
    expect(aggressiveBtn.disabled).toBe(false);
    expect(shadow.activeElement).toBe(aggressiveBtn);
    slowSave.resolve(undefined);
    await flush(25);

    // P1-08：未托管时点击恢复默认明确说明当前未托管宿主首屏加载量
    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('恢复默认') || b.textContent?.includes('默认'))!
      .click();
    await flush(20);
    expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('当前未托管宿主首屏加载量');
    Array.from(shadow.querySelectorAll('button'))
      .find((b) => b.textContent === '取消')!
      .click();
    await flush(15);

    block.style.display = 'none';
    shadow
      .querySelector<HTMLElement>('.lb-overlay')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await flush(20);
    expect(panel.isOpen()).toBe(false);
    expect(document.activeElement).toBe(topIcon);

    // P1-05：页内进入持久直通后，隐藏/禁用打开按钮、撤除魔棒菜单项并转焦恢复入口
    block.style.display = '';
    safeBtn.click();
    Array.from(drawer.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === '确认进入安全直通')!
      .click();
    await flush(25);
    expect(c.mode).toBe('persisted_safe');
    expect(openBtn.hidden).toBe(true);
    expect(openBtn.disabled).toBe(true);
    expect(document.getElementById(WAND_ITEM_ID)).toBeNull();
    expect(document.activeElement).toBe(safeBtn);

    mounted.unmount();
    panel.destroy();
    c.destroy();
  });

  it('11.14 v0.3.0 UI 回归：Tab 2 钉选/自动藏楼授权/解藏预览 + Tab 4 回收站预览与切页废票', async () => {
    vi.stubGlobal('crypto', webcrypto);
    localStorage.setItem('old_plugin_cache_v1', 'cached-payload-secret');
    localStorage.setItem('st_lightboat', '{"schemaVersion":1}');
    try {
      const f = fixture();
      const c = f.create({ document });

      const panel = createShadowPanelHost(c, window, document);
      panel.open();
      await flush(25);
      const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

      // 1. Tab 2：钉选可见楼层 -> 显示 📌 已钉选，再点「开启本聊自动藏楼…」弹出显式授权框并确认
      shadow.getElementById('lb-tab-context')!.click();
      await flush(25);

      const pinBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('#lb-panel-context button')).find(
        (b) => b.textContent?.trim() === '📌 钉选',
      )!;
      pinBtn.click();
      await flush(25);
      expect(state(c).context.archive.pinCount).toBe(1);
      expect(shadow.getElementById('lb-panel-context')!.textContent).toContain('📌 已钉选');

      const autoBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('#lb-panel-context button')).find(
        (b) => b.textContent?.includes('开启本聊自动藏楼'),
      )!;
      autoBtn.click();
      await flush(20);
      expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('确认开启本聊自动藏楼');
      Array.from(shadow.querySelectorAll<HTMLButtonElement>('.lb-dialog button'))
        .find((b) => b.textContent?.includes('我已了解，授权开启'))!
        .click();
      await flush(25);
      expect(state(c).context.archive.profile.mode).toBe('auto_step');

      // 切到「隐藏或系统标记」筛选并打开 /unhide 单楼解藏预览（fixture 默认 #3 为隐藏/系统楼），再按 Esc 取消
      const hiddenFilterBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('#lb-panel-context button')).find(
        (b) => b.textContent?.includes('隐藏或系统标记'),
      )!;
      hiddenFilterBtn.click();
      await flush(25);
      const unhidePreviewBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('#lb-panel-context button')).find(
        (b) => b.textContent?.trim() === '预览解藏',
      )!;
      unhidePreviewBtn.click();
      await flush(25);
      expect(state(c).context.unhidePreview.status).toBe('readonly');
      expect(shadow.querySelector('.lb-dialog[role="dialog"]')?.textContent).toContain('拟解藏范围');
      shadow
        .querySelector<HTMLElement>('.lb-dialog[role="dialog"]')!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
      await flush(20);
      expect(state(c).context.unhidePreview.status).toBe('idle');

      // 2. Tab 4：常显回收站边界提示，勾选非受保护键并触发回收预览，按 Esc 立即废止挂起票据
      shadow.getElementById('lb-tab-cleaner')!.click();
      await vi.waitFor(() => expect(state(c).cleaner.scanStatus).toBe('ready'));
      await flush(25);

      const cleanerPanel = shadow.getElementById('lb-panel-cleaner')!;
      expect(cleanerPanel.textContent).toContain('回收站位于同站 IndexedDB');
      expect(cleanerPanel.textContent).not.toContain('cached-payload-secret');

      const checkbox = cleanerPanel.querySelector<HTMLInputElement>(
        'input[type="checkbox"][aria-label*="old_plugin_cache_v1"]',
      )!;
      expect(checkbox).not.toBeNull();
      checkbox.click();
      await flush(15);

      const recycleBtn = Array.from(cleanerPanel.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
        b.textContent?.includes('备份并移入回收站'),
      )!;
      expect(recycleBtn.disabled).toBe(false);
      recycleBtn.click();
      await vi.waitFor(() => {
        expect(state(c).cleaner.preview?.kind).toBe('recycle');
        expect(state(c).cleaner.busy).toBe(false);
      });
      await flush(20);
      expect(shadow.querySelector('[role="alertdialog"]')?.textContent).toContain('old_plugin_cache_v1');

      shadow
        .querySelector<HTMLElement>('[role="alertdialog"]')!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
      await flush(20);
      expect(state(c).cleaner.preview).toBeNull();

      panel.destroy();
      c.destroy();
    } finally {
      localStorage.removeItem('old_plugin_cache_v1');
      localStorage.removeItem('st_lightboat');
      vi.unstubAllGlobals();
    }
  });

  it('11.15 v0.4.0 UI 回归：Tab 3 五层排版/阅读预设 + Tab 5 遥测与按需流量开关 + 面板内 Ctrl+K 命令面板', async () => {
    const f = fixture();
    const bus = new Map<string, Set<(...xs: unknown[]) => void>>();
    const evtNames = [
      'GENERATION_STARTED',
      'STREAM_TOKEN_RECEIVED',
      'GENERATION_ENDED',
      'GENERATION_STOPPED',
      'CHAT_COMPLETION_PROMPT_READY',
      'GENERATE_BEFORE_COMBINE_PROMPTS',
      'GENERATE_AFTER_COMBINE_PROMPTS',
    ];
    f.ctx.eventTypes = Object.fromEntries(evtNames.map((k) => [k, k]));
    f.ctx.eventSource = {
      on(k, cb) {
        if (!bus.has(k)) bus.set(k, new Set());
        bus.get(k)!.add(cb);
      },
      removeListener(k, cb) {
        bus.get(k)?.delete(cb);
      },
    };
    const emit = (k: string, ...args: unknown[]) => {
      for (const cb of [...(bus.get(k) ?? [])]) cb(...args);
    };
    const c = f.create({ document });
    const origFetch = window.fetch;

    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(25);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    // 1. Tab 3：开启安心字体总开关 -> 切换 L3 对话引号层 -> 应用「网文沉浸」预设
    shadow.getElementById('lb-tab-typography')!.click();
    await flush(25);

    const typoPanel = shadow.getElementById('lb-panel-typography')!;
    expect(typoPanel.textContent).toContain('字体状态：未检测');
    typoPanel.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="启用安心字体"]')!.click();
    await flush(25);
    expect(state(c).typography.userEnabled).toBe(true);

    const dialogueCb = Array.from(typoPanel.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).find((el) =>
      el.parentElement?.textContent?.includes('对话（引号内文字）'),
    )!;
    dialogueCb.click();
    await flush(25);
    expect(state(c).typography.layers.dialogue.enabled).toBe(true);

    const novelBtn = Array.from(typoPanel.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === '网文沉浸',
    )!;
    novelBtn.click();
    await flush(20);
    expect(state(c).typography.reading.preset).toBe('novel');
    expect(state(c).typography.reading.gapEm).toBe(1.2);
    expect(state(c).typography.reading.indent).toBe(true);

    // 2. 聚焦输入框时按 Ctrl+K 不得误开命令面板
    const fontSizeInput = shadow.getElementById('lb-font-size') as HTMLInputElement;
    fontSizeInput.focus();
    fontSizeInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
    await flush(15);
    expect(shadow.getElementById('lb-palette-input')).toBeNull();

    // 3. 总览页「高级诊断」折叠区：展开不自动开启遥测或流量；开启后观测完整轮次，关闭流量后原引用完整归还
    shadow.getElementById('lb-tab-overview')!.click();
    await flush(25);
    const advDetails = shadow.getElementById('lb-overview-advanced') as HTMLDetailsElement;
    expect(advDetails).not.toBeNull();
    advDetails.querySelector('summary')!.click();
    await flush(20);
    const teleSwitch = advDetails.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="开启生成速度与提示词统计"]')!;
    const trafficSwitch = advDetails.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="开启请求记录"]')!;
    expect(teleSwitch.getAttribute('aria-checked')).toBe('false');
    expect(trafficSwitch.getAttribute('aria-checked')).toBe('false');
    expect(window.fetch).toBe(origFetch);

    teleSwitch.click();
    await flush(20);
    expect(state(c).telemetry.enabled).toBe(true);
    expect(teleSwitch.getAttribute('aria-checked')).toBe('true');

    emit('GENERATION_STARTED', 'normal', {}, false);
    emit('STREAM_TOKEN_RECEIVED', '测试输出文本');
    emit('GENERATION_ENDED', 1);
    await flush(25);
    expect(state(c).telemetry.rounds.length).toBe(1);
    expect(advDetails.textContent).toContain('已记录 1 / 20 轮');

    trafficSwitch.click();
    await flush(20);
    expect(state(c).telemetry.trafficEnabled).toBe(true);

    trafficSwitch.click();
    await flush(20);
    expect(state(c).telemetry.trafficEnabled).toBe(false);
    expect(window.fetch).toBe(origFetch);

    // 4. 面板非输入态按 Ctrl+K 呼出快捷命令面板，筛选并回车切换至藏楼整理页
    const closeBtn = shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭轻舟面板"]')!;
    closeBtn.focus();
    closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
    await flush(20);
    const paletteInput = shadow.getElementById('lb-palette-input') as HTMLInputElement;
    expect(paletteInput).not.toBeNull();
    paletteInput.value = '藏楼';
    paletteInput.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(15);
    paletteInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await flush(20);
    expect(shadow.getElementById('lb-palette-input')).toBeNull();
    expect(shadow.getElementById('lb-tab-context')?.getAttribute('aria-selected')).toBe('true');

    panel.destroy();
    c.destroy();
  });

  it('11.16 v0.5.0-rc A6 总览主流程：5 Tab 首屏、原生头像模板真借用与释放、保存降级重试、单主按钮与默认撤销守卫', async () => {
    // JSDOM 无原生 img.loading 属性，补齐分离探测节点支持以便验证原生模板真借用
    const createEl = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((name: string, opts?: ElementCreationOptions) => {
      const node = createEl(name, opts);
      return name === 'img' ? Object.assign(node, { loading: 'eager' }) : node;
    });
    // 构造符合 ST 1.19.1 原生条件的唯一模板节点，验证真实借用与释放
    const wrapper = document.createElement('div');
    wrapper.setAttribute('name', 'templatesAndPopupsWrapper');
    const tpl = document.createElement('div');
    tpl.id = 'character_template';
    tpl.className = 'template_element';
    tpl.innerHTML = '<div class="character_select entity_block" chid=""><div class="avatar"><img src="" /></div></div>';
    wrapper.appendChild(tpl);
    document.body.appendChild(wrapper);
    const tplImg = tpl.querySelector<HTMLImageElement>('img')!;

    const f = fixture();
    let failSave = true;
    f.ctx.saveSettingsDebounced = () => {
      if (failSave) throw new Error('save rejected');
    };
    const c = f.create({ document });
    const origFetch = window.fetch;

    const panel = createShadowPanelHost(c, window, document);
    try {
      panel.open();
      await flush(40);
      const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

      // 1. 默认落在「总览」，5 Tab 顺序严格为 总览/流畅/藏楼/阅读/存储，独立遥测 Tab 已移除
      const tabs = Array.from(shadow.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
      expect(tabs.map((t) => t.id)).toEqual([
        'lb-tab-overview',
        'lb-tab-fluidity',
        'lb-tab-context',
        'lb-tab-typography',
        'lb-tab-cleaner',
      ]);
      expect(tabs.map((t) => t.textContent?.trim())).toEqual(['总览', '流畅', '藏楼', '阅读', '存储']);
      expect(shadow.getElementById('lb-tab-telemetry')).toBeNull();
      expect(shadow.getElementById('lb-tab-overview')?.getAttribute('aria-selected')).toBe('true');

      // 2. 首装仅保留 1 颗「开启头像按需加载」主按钮；未生效时不显示「关闭本次默认优化」
      const overviewPanel = shadow.getElementById('lb-panel-overview')!;
      expect(overviewPanel.textContent).toContain('数据不足');
      expect(overviewPanel.textContent).not.toContain('/ 5 MB');
      expect(overviewPanel.querySelectorAll('[role="listitem"]').length).toBe(8);
      const metrics = overviewPanel.querySelectorAll('[role="listitem"]');
      expect(metrics[3]?.textContent).toContain('激活：未知');
      expect(metrics[5]?.textContent).toContain('未扫描');
      expect(metrics[0]?.querySelector('button[data-variant="primary"]')).toBeNull();
      const openAvatarButtons = Array.from(overviewPanel.querySelectorAll<HTMLButtonElement>('button')).filter(
        (b) => b.textContent?.trim() === '开启头像按需加载',
      );
      expect(openAvatarButtons.length).toBe(1);
      expect(overviewPanel.textContent).not.toContain('关闭本次默认优化');
      expect(tplImg.getAttribute('loading')).toBeNull();

      // 3. 点击开启 -> 原生模板真实写入 loading="lazy" 且 avatar.effective === true；保存失败时显示「重试保存」
      openAvatarButtons[0]!.click();
      await flush(30);
      expect(state(c).profileStatus.avatarPolicy).toBe('on');
      expect(state(c).profileStatus.avatar.effective).toBe(true);
      expect(tplImg.getAttribute('loading')).toBe('lazy');
      expect(state(c).profileStatus.persistence).toBe('page_only');
      expect(overviewPanel.textContent).toContain('重试保存');
      // 手动开启（policy === 'on'）绝不误显示「关闭本次默认优化」
      expect(overviewPanel.textContent).not.toContain('关闭本次默认优化');

      // 4. 恢复保存可用，在「阅读」页点「重试保存」恢复持久化状态
      failSave = false;
      shadow.getElementById('lb-tab-typography')!.click();
      await flush(25);
      const typoPanel = shadow.getElementById('lb-panel-typography')!;
      expect(typoPanel.textContent).toContain('仅本页生效');
      const retryBtn = Array.from(typoPanel.querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => b.textContent?.trim() === '重试保存',
      )!;
      retryBtn.click();
      await flush(30);
      expect(state(c).profileStatus.persistence).toBe('requested');

      // 5. 命令面板「展开总览『高级诊断』」深链回总览并展开、滚动并聚焦摘要，但不自动开启遥测或改写 window.fetch
      const closeBtn = shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭轻舟面板"]')!;
      closeBtn.focus();
      closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
      await flush(20);
      const paletteInput = shadow.getElementById('lb-palette-input') as HTMLInputElement;
      expect(paletteInput).not.toBeNull();
      paletteInput.value = '高级诊断';
      paletteInput.dispatchEvent(new Event('input', { bubbles: true }));
      await flush(15);
      paletteInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
      await flush(40);
      expect(shadow.getElementById('lb-tab-overview')?.getAttribute('aria-selected')).toBe('true');
      const advDetails = shadow.getElementById('lb-overview-advanced') as HTMLDetailsElement;
      expect(advDetails.open).toBe(true);
      expect(shadow.activeElement).toBe(advDetails.querySelector('summary'));
      expect(state(c).telemetry.enabled).toBe(false);
      expect(state(c).telemetry.trafficEnabled).toBe(false);
      expect(window.fetch).toBe(origFetch);

      // 手动切回总览不得重放上一条命令、把焦点吸回页底。
      shadow.getElementById('lb-tab-fluidity')!.click();
      await flush(35);
      const overviewTab = shadow.getElementById('lb-tab-overview')!;
      overviewTab.focus();
      overviewTab.click();
      await flush(60);
      expect(shadow.activeElement).toBe(overviewTab);

      // 6. 关闭头像按需加载 -> 释放原生模板 loading 属性且 effective 回到 false
      const closeAvatarBtn = Array.from(shadow.getElementById('lb-panel-overview')!.querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => b.textContent?.trim() === '关闭头像按需加载',
      )!;
      closeAvatarBtn.click();
      await flush(30);
      expect(state(c).profileStatus.avatarPolicy).toBe('off');
      expect(state(c).profileStatus.avatar.effective).toBe(false);
      expect(tplImg.getAttribute('loading')).toBeNull();
    } finally {
      panel.destroy();
      c.destroy();
      wrapper.remove();
      vi.restoreAllMocks();
    }
  });

  it('11.17 P1-02 命令面板关闭按钮 Enter 不误执行首条命令，且 IME/长按 Enter 被拦截', async () => {
    const f = fixture();
    let saves = 0;
    f.ctx.saveSettingsDebounced = () => {
      saves += 1;
    };
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(25);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    const openViaShortcut = async () => {
      const closeBtn = shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭轻舟面板"]')!;
      closeBtn.focus();
      closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
      await flush(20);
    };

    // 1. 搜「极速」后焦点移至右上角关闭按钮并按 Enter + 原生激活，必须 0 偏好写入且档位不变
    await openViaShortcut();
    const input1 = shadow.getElementById('lb-palette-input') as HTMLInputElement;
    input1.value = '极速';
    input1.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(15);
    const beforePreset = state(c).fluidity.perf.preferences.perfPreset;
    const beforeFold = state(c).fluidity.perf.preferences.foldCode;
    const paletteClose = shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭快捷命令面板"]')!;
    paletteClose.focus();
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true });
    paletteClose.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    paletteClose.click();
    await flush(25);
    expect(shadow.getElementById('lb-palette-input')).toBeNull();
    expect(state(c).fluidity.perf.preferences.perfPreset).toBe(beforePreset);
    expect(state(c).fluidity.perf.preferences.foldCode).toBe(beforeFold);
    expect(saves).toBe(0);

    // 2. 搜索框组合输入态（IME）和长按 repeat Enter 不得执行命令
    await openViaShortcut();
    const input2 = shadow.getElementById('lb-palette-input') as HTMLInputElement;
    input2.value = '极速';
    input2.dispatchEvent(new Event('input', { bubbles: true }));
    await flush(15);
    input2.dispatchEvent(new Event('compositionstart', { bubbles: true }));
    input2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    await flush(15);
    expect(shadow.getElementById('lb-palette-input')).not.toBeNull();
    expect(state(c).fluidity.perf.preferences.perfPreset).toBe(beforePreset);
    input2.dispatchEvent(new Event('compositionend', { bubbles: true }));
    input2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, composed: true }));
    await flush(15);
    expect(shadow.getElementById('lb-palette-input')).not.toBeNull();
    expect(state(c).fluidity.perf.preferences.perfPreset).toBe(beforePreset);

    panel.destroy();
    c.destroy();
  });

  it('11.18 P1-03/04 缩窄即时解冻主面板且回宽不复活；按钮旁路、dialog[open] 与 844×390 横屏触屏均被拦截', async () => {
    // 准入谓词边界断言
    expect(resolveCommandPaletteEligible(1280, 800)).toBe(true);
    expect(resolveCommandPaletteEligible(844, 390)).toBe(false);
    expect(resolveCommandPaletteEligible(820, 780)).toBe(false);
    expect(resolveCommandPaletteEligible(1280, 800, { coarsePointer: true, canHover: false, anyFinePointer: false })).toBe(false);
    expect(resolveCommandPaletteEligible(1280, 800, { coarsePointer: true, canHover: true, anyFinePointer: true })).toBe(true);

    const prevW = window.innerWidth;
    const prevH = window.innerHeight;
    const setViewport = async (w: number, h: number) => {
      Object.defineProperty(window, 'innerWidth', { value: w, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: h, configurable: true });
      window.dispatchEvent(new Event('resize'));
      await flush(40);
    };

    try {
      await setViewport(1280, 800);
      const f = fixture();
      const c = f.create({ document });
      const panel = createShadowPanelHost(c, window, document);
      panel.open();
      await flush(30);
      const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;
      const shell = shadow.querySelector<HTMLDivElement & { inert?: boolean }>('.lb-shell')!;

      // 1. 宿主存在打开的 <dialog open> 时，Ctrl+K 与点击「⌘ 命令」按钮都不得打开命令面板
      const hostDialog = document.createElement('dialog');
      hostDialog.setAttribute('open', '');
      document.body.appendChild(hostDialog);
      const cmdBtn = shadow.querySelector<HTMLButtonElement>('.lb-desktop-only')!;
      expect(cmdBtn).not.toBeNull();
      cmdBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();
      cmdBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      cmdBtn.click();
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();
      hostDialog.remove();

      // 2. 聚焦输入框后点击「⌘ 命令」按钮（或处于组合输入态点击）不得绕过拦截
      shadow.getElementById('lb-tab-context')!.click();
      await flush(25);
      const navSearch = shadow.getElementById('lb-nav-search') as HTMLInputElement;
      navSearch.focus();
      cmdBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      cmdBtn.click();
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();

      navSearch.dispatchEvent(new Event('compositionstart', { bubbles: true }));
      cmdBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      cmdBtn.click();
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();
      navSearch.dispatchEvent(new Event('compositionend', { bubbles: true }));

      // 3. 桌面态打开命令面板 -> 缩窄到 360×640：立刻清除 inert 并关闭命令框，可正常点流畅页；回宽 1280×800 不得复活
      const closeBtn = shadow.querySelector<HTMLButtonElement>('button[aria-label="关闭轻舟面板"]')!;
      closeBtn.focus();
      cmdBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      cmdBtn.click();
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).not.toBeNull();
      expect(shell.inert).toBe(true);

      // 输入法组合中缩窄会卸载输入框，浏览器可不派发 compositionend。
      shadow.getElementById('lb-palette-input')!.dispatchEvent(new Event('compositionstart', { bubbles: true }));
      await setViewport(360, 640);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();
      expect(shell.inert).toBe(false);
      shadow.getElementById('lb-tab-fluidity')!.click();
      await flush(20);
      expect(shadow.getElementById('lb-tab-fluidity')?.getAttribute('aria-selected')).toBe('true');

      await setViewport(1280, 800);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();
      expect(shell.inert).toBe(false);
      closeBtn.focus();
      closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
      await flush(25);
      const reopened = shadow.getElementById('lb-palette-input');
      expect(reopened).not.toBeNull();
      reopened!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await flush(25);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();

      // 4. 手机横屏 844×390 不显示「⌘ 命令」且拦截 Ctrl+K
      await setViewport(844, 390);
      expect(shadow.querySelector('.lb-desktop-only')).toBeNull();
      closeBtn.focus();
      closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, composed: true }));
      await flush(20);
      expect(shadow.getElementById('lb-palette-input')).toBeNull();

      panel.destroy();
      c.destroy();
    } finally {
      await setViewport(prevW, prevH);
    }
  });

  it('11.19 P1-05/10 收起高级诊断 Tab/Shift+Tab 正确环绕 summary 且排除折叠后代；自定义浅暖主题全对比度 >= 4.5:1', async () => {
    // 1. P1-10：精确复测自定义浅暖主题（rgb(234,220,215) + rgb(66,174,170)，无背景图）
    const customTheme = resolveChameleonTheme(
      {
        blurTint: parseCssColor('rgb(234, 220, 215)'),
        bodyBg: null,
        bodyText: parseCssColor('rgb(30, 30, 30)'),
        quote: parseCssColor('rgb(66, 174, 170)'),
        em: null,
        border: null,
        shadow: null,
        hasBgLayerImage: false,
      },
      'auto',
    );
    expect(verifyThemeContrast(customTheme)).toBe(true);
    expect(contrastRatio(parseCssColor(customTheme.accent)!, parseCssColor(customTheme.cardAltBg)!)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(parseCssColor(customTheme.accent)!, parseCssColor(customTheme.surfaceBg)!)).toBeGreaterThanOrEqual(4.5);
    expect(LIGHTBOAT_SHADOW_CSS).toMatch(/\.lb-details summary\s*\{[^}]*min-height:\s*44px;/);

    // 2. P1-05：收起 #lb-overview-advanced 后，首按钮 Shift+Tab 落到高级诊断 summary，末 summary 按 Tab 回首按钮
    const f = fixture();
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(30);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;
    const advDetails = shadow.getElementById('lb-overview-advanced') as HTMLDetailsElement;
    const advSummary = advDetails.querySelector('summary')!;
    expect(advDetails.open).toBe(false);

    const firstHeaderBtn = shadow.querySelector<HTMLButtonElement>('.lb-header-actions button')!;
    firstHeaderBtn.focus();
    firstHeaderBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, composed: true }));
    await flush(15);
    expect(shadow.activeElement).toBe(advSummary);

    advSummary.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }));
    await flush(15);
    expect(shadow.activeElement).toBe(firstHeaderBtn);

    panel.destroy();
    c.destroy();
  });

  it('11.20 P1-07 只读未来版本锁定阅读页编辑，避免页面样式与只读状态失配', async () => {
    const f = fixture();
    f.ctx.extensionSettings!['st_lightboat_profile_v3'] = {
      schemaVersion: 99,
      accounts: {},
    };
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(30);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;

    expect(state(c).profileStatus.persistence).toBe('readonly');
    shadow.getElementById('lb-tab-typography')!.click();
    await flush(25);
    const typoPanel = shadow.getElementById('lb-panel-typography')!;
    typoPanel.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="启用安心字体"]')!.click();
    await flush(25);

    const novelBtn = Array.from(typoPanel.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === '网文沉浸',
    )!;
    expect(novelBtn.disabled).toBe(true);
    const dialogueCb = Array.from(typoPanel.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).find((el) =>
      el.parentElement?.textContent?.includes('对话（引号内文字）'),
    )!;
    expect(dialogueCb.disabled).toBe(true);
    expect(typoPanel.textContent).toContain('只读或冲突保护状态');
    expect(document.querySelector('style[data-lb-typography]')?.textContent ?? '').not.toContain('720px');

    panel.destroy();
    c.destroy();
  });

  async function cardOffer() {
    document.body.innerHTML =
      '<div id="sheld"><div id="chat"><div class="mes" mesid="1"><div class="mes_block"><div class="mes_text">' +
      '<div class="TH-render"><iframe srcdoc="" id="TH-message--demo"></iframe></div></div></div></div></div></div>';
    const f = fixture();
    const c = f.create({ document });
    const panel = createShadowPanelHost(c, window, document);
    panel.open();
    await flush(60);
    const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;
    const button = (label: string) =>
      Array.from(shadow.querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
    const finishScan = async () => {
      for (let i = 0; i < 100 && f.queue.size; i++) f.tick();
      await flush(50);
    };
    return { f, c, panel, shadow, button, finishScan };
  }

  it('11.21 试用中拒绝命令切换长期档位，换聊后清空试用和命令回执', async () => {
    const { f, c, panel, shadow, button, finishScan } = await cardOffer();
    try {
      await finishScan();
      button('试用旧卡片折叠')!.click();
      await vi.waitFor(() => expect(state(c).trials.coverCards.phase).toBe('trying'));
      await flush(75);
      expect(shadow.textContent).toContain('已开启「旧卡片视觉折叠」');
      shadow.querySelector<HTMLButtonElement>('.lb-desktop-only')!.click();
      await flush(40);
      const input = shadow.querySelector<HTMLInputElement>('#lb-palette-input')!;
      input.value = '极速';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await flush(25);
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
      await flush(70);
      expect(shadow.textContent).toContain('试用后再切长期档位');
      expect(state(c).fluidity.perf.preferences.perfPreset).toBe('conservative');
      f.ctx.chatId = 'different chat';
      f.emit('session');
      f.emit('loaded');
      await flush(80);
      expect(state(c).trials.coverCards.phase).toBe('idle');
      expect(button('撤销')).toBeUndefined();
      expect(shadow.textContent).not.toContain('已开启「旧卡片视觉折叠」');
      expect(shadow.textContent).not.toContain('试用后再切长期档位');
      expect(f.save).not.toHaveBeenCalled();
    } finally {
      panel.destroy();
      c.destroy();
    }
  });

  it('11.22 目标消失后单次重采完成，不重复激活、不残留进行中提示', async () => {
    const { f, c, panel, shadow, button, finishScan } = await cardOffer();
    try {
      await finishScan();
      expect(state(c).trials.coverCards.offered).toBe(true);
      document.querySelector('.TH-render')!.remove();
      button('试用旧卡片折叠')!.click();
      await flush(45);
      expect(state(c).overview.status).toBe('scanning');
      expect(button('试用旧卡片折叠')?.disabled).not.toBe(false);
      await finishScan();
      expect(state(c).overview.status).toBe('ready');
      expect(state(c).trials.coverCards).toMatchObject({ phase: 'idle', offered: false });
      expect(button('试用旧卡片折叠')).toBeUndefined();
      expect(shadow.textContent).toContain('页面条件已变化');
      expect(shadow.textContent).not.toContain('正在自动重新检查');
      expect(f.save).not.toHaveBeenCalled();
    } finally {
      panel.destroy();
      c.destroy();
    }
  });

  it('11.23 Ny 清单、偏好与有效样式同时存在才提示分区让权，撤走样式即解除', async () => {
    const f = fixture();
    document.body.innerHTML = '<div id="sheld"><div id="chat"><div class="mes"><div class="mes_text"><p>A</p></div></div></div></div>';
    f.ctx.extensionSettings!['Ny-font-manager'] = {};
    const extensions = {
      extensionNames: ['third-party/Ny-font-manager'],
      findExtension: (name: string) => ({ name, enabled: true }),
      getExtensionManifest: () => ({ author: 'Ny', display_name: 'Ny字体管理器', version: '1.2.0', js: 'index.js' }),
    };
    const c = f.create({ document, host: { ...f.host, extensions } });
    const panel = createShadowPanelHost(c, window, document);
    const style = document.createElement('style');
    try {
      panel.open();
      await flush(45);
      const shadow = document.getElementById('st-lightboat-modal-host')!.shadowRoot!;
      shadow.getElementById('lb-tab-typography')!.click();
      await flush(30);
      expect(shadow.textContent).not.toContain('Ny 字体管理器接管');
      style.id = 'nytw-reading-style';
      style.textContent = '#chat .mes_text p{margin-top:5px}';
      document.head.append(style);
      await vi.waitFor(() => expect(shadow.textContent).toContain('Ny 字体管理器接管'));
      expect(state(c).coexistence.blocked.reading).toBe('ny');
      expect(state(c).coexistence.blocked.typography).toBeUndefined();
      style.remove();
      await vi.waitFor(() => expect(shadow.textContent).not.toContain('Ny 字体管理器接管'));
      expect(state(c).coexistence.blocked.reading).toBeUndefined();
    } finally {
      panel.destroy();
      c.destroy();
      style.remove();
    }
  });
});
