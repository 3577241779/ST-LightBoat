import { webcrypto } from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createShadowPanelHost } from '../src/ui/shadowHost';
import { ENTRY_CARD_ID, mountLightBoatEntries, OWNER_ATTR, WAND_ITEM_ID } from '../src/ui/mount';
import { mountColdSafeRecoveryCard } from '../src/ui/safeEntry';
import {
  DARK_THEME,
  HIGH_CONTRAST_THEME,
  LIGHT_THEME,
  verifyThemeContrast,
  WARM_THEME,
} from '../src/ui/themeChameleon';
import {
  contrastRatio,
  measureViewport,
  parseCssColor,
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
    expect(shadow.getElementById('lb-font-library')!.textContent).toContain('已从本机字体库删除该字体');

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

  it('11.14 v0.3.0 UI 回归：Tab 2 钉选/自动步进授权/解藏预览 + Tab 4 回收站预览与切页废票', async () => {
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

      // 1. Tab 2：钉选可见楼层 -> 显示 📌 已钉选，再点「开启本聊自动步进…」弹出显式授权框并确认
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
        (b) => b.textContent?.includes('开启本聊自动步进'),
      )!;
      autoBtn.click();
      await flush(20);
      expect(shadow.querySelector('.lb-dialog')?.textContent).toContain('显式授权本聊开启自动步进藏楼');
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
      await flush(25);

      expect(state(c).cleaner.preview?.kind).toBe('recycle');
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
    expect(typoPanel.textContent).toContain('字形证据：未测');
    typoPanel.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="启用安心字体"]')!.click();
    await flush(25);
    expect(state(c).typography.userEnabled).toBe(true);

    const dialogueCb = Array.from(typoPanel.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).find((el) =>
      el.parentElement?.textContent?.includes('L3 对话引号'),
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

    // 3. Tab 5：默认双开关均为关且 window.fetch 未被修改；开启后观测到完整轮次并支持清空，关闭流量后原引用完整归还
    shadow.getElementById('lb-tab-telemetry')!.click();
    await flush(25);
    const telePanel = shadow.getElementById('lb-panel-telemetry')!;
    const teleSwitch = telePanel.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="启用生成与 Prompt 遥测"]')!;
    const trafficSwitch = telePanel.querySelector<HTMLButtonElement>('button[role="switch"][aria-label="启用流量元数据透视"]')!;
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
    expect(telePanel.textContent).toContain('已记录 1 / 20 轮');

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
});
