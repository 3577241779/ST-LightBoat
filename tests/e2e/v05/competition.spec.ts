import { buildSync } from 'esbuild';
import { expect, test } from '../m1/fixtures';
import type { AvatarTemplate } from '../../../src/adapters/st/avatarTemplate';

// Run from the repo root on an explicitly disposable ST 1.19.1, with a serial
// Playwright config selecting this directory and Edge + WebKit projects.
test('A3 native avatar page · five paired runs, redraw/cleanup and receiver identity', async ({
  page,
  launch,
}) => {
  test.setTimeout(120_000);
  await launch('native');
  const content = buildSync({
    entryPoints: ['src/adapters/st/avatarTemplate.ts'],
    globalName: 'lbA3',
    write: false,
    bundle: true,
    format: 'iife',
    target: 'es2022',
  }).outputFiles[0]!.text;
  await page.addScriptTag({ content });
  const calls = new Set<string>();
  await page.route('**/thumbnail?*', (route) => {
    const file = new URL(route.request().url()).searchParams.get('file');
    if (!file?.startsWith('labA3-')) return route.fallback();
    calls.add(file);
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="red"/></svg>',
    });
  });
  await page.evaluate(async () => {
    const path = '/script.js';
    const script = await import(path);
    const jq = Reflect.get(window, 'jQuery');
    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
    jq('#rightNavDrawerIcon')[0].click();
    await wait(500);
    jq('#rm_button_characters')[0].click();
    await wait(500);
    const list = document.getElementById('rm_print_characters_block')!;
    const image = document.querySelector<HTMLImageElement>('#character_template .character_select img')!;
    const source = structuredClone(script.characters[0]);
    Reflect.get(window, 'SillyTavern').getContext().accountStorage.setItem('Characters_PerPage', 100);
    const checkObjects: object[] = [
      Node.prototype,
      Element.prototype,
      HTMLElement.prototype,
      HTMLImageElement.prototype,
      Document.prototype,
      EventTarget.prototype,
      jq.fn,
    ];
    const before = checkObjects.map((obj) => Object.getOwnPropertyDescriptors(obj));
    const unchanged = () =>
      checkObjects.every((obj, i) => {
        const bag = before[i]!;
        return (
          Reflect.ownKeys(obj).length === Reflect.ownKeys(bag).length &&
          Reflect.ownKeys(bag).every((k) => {
            const old = Reflect.get(bag, k);
            const cur = Object.getOwnPropertyDescriptor(obj, k);
            return (
              cur &&
              Object.is(cur.value, old.value) &&
              old.get === cur.get &&
              old.set === cur.set &&
              old.writable === cur.writable &&
              old.configurable === cur.configurable &&
              old.enumerable === cur.enumerable
            );
          })
        );
      });
    const getImages = () =>
      Array.from(list.querySelectorAll<HTMLImageElement>('.character_select > .avatar > img'));
    const next = () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
    const visible = (el: HTMLImageElement) => {
      const rect = el.getBoundingClientRect(),
        box = list.getBoundingClientRect();
      return rect.top < box.bottom && rect.bottom > box.top && rect.width > 0;
    };
    const Controller = Reflect.get(window, 'lbA3').AvatarTemplate;
    const result = async (arm: number, enabled: boolean) => {
      list.scrollTop = 0;
      const rows = [...list.children];
      const instance: AvatarTemplate = new Controller(document, () => instance.refresh(enabled, false));
      instance.refresh(enabled, false);
      const intact = rows.length === list.childElementCount && rows.every((x, i) => x === list.children[i]);
      const prefix = 'labA3-' + arm + '-';
      for (let i = 0; i < 100; i++) {
        const copy = structuredClone(source);
        Object.assign(copy, {
          name: 'Role' + ('00' + i).slice(-3),
          avatar: prefix + i + '.png',
          fav: false,
          tags: [],
        });
        script.characters[i] = copy;
      }
      const seen = new Map<HTMLImageElement, number>();
      let failures = 0;
      const loads = (event: Event) => {
        const el = event.target;
        if (!(el instanceof HTMLImageElement) || !el.src.includes(prefix)) return;
        if (event.type === 'error') failures++;
        else seen.set(el, performance.now());
      };
      list.addEventListener('load', loads, true);
      list.addEventListener('error', loads, true);
      const start = performance.now();
      await script.printCharacters(true);
      await next();
      const first = getImages().filter(visible);
      await wait(1100);
      const done = first.filter((el) => el.naturalWidth > 0 && seen.has(el));
      const ms = Math.max(...done.map((el) => seen.get(el)!)) - start;
      const processed = instance.state.processedCount;
      const finish = async () => {
        for (let y = 0; y < list.scrollHeight; y += Math.max(300, list.clientHeight * 0.75)) {
          list.scrollTop = y;
          await next();
        }
        list.scrollTop = list.scrollHeight;
        await wait(750);
        list.removeEventListener('load', loads, true);
        list.removeEventListener('error', loads, true);
        const complete = getImages().filter((el) => el.naturalWidth > 0 && seen.has(el)).length;
        const prototypeOK = unchanged();
        instance.destroy();
        return { complete, failures, prototypeOK, released: !image.hasAttribute('loading') && unchanged() };
      };
      Reflect.set(window, 'a3Finish', finish);
      return { intact, processed, visible: first.length, ready: done.length, ms: Math.round(ms * 100) / 100 };
    };
    Reflect.set(window, 'a3Result', result);
  });
  const data = [];
  for (let i = 0; i < 10; i++) {
    const enabled = [1, 2].includes(i % 4);
    calls.clear();
    const initial = await page.evaluate(({ i, enabled }) => Reflect.get(window, 'a3Result')(i, enabled), {
      i,
      enabled,
    });
    const count = calls.size;
    const end = await page.evaluate(() => Reflect.get(window, 'a3Finish')());
    const row = { i, enabled, count, total: calls.size, ...initial, ...end };
    console.log(JSON.stringify(row));
    data.push(row);
    expect(row).toMatchObject({
      total: 100,
      failures: 0,
      intact: true,
      released: true,
      prototypeOK: true,
      complete: 100,
      processed: enabled ? 100 : 0,
      ready: row.visible,
    });
    expect(row.visible).toBeGreaterThan(0);
  }
  const times = [],
    reductions = [];
  for (let i = 0; i < data.length; i += 2) {
    const [a, b] = data[i].enabled ? [data[i + 1], data[i]] : [data[i], data[i + 1]];
    expect(a.visible).toBe(b.visible);
    times.push((100 * (b.ms - a.ms)) / a.ms);
    reductions.push((100 * (a.count - b.count)) / a.count);
  }
  const median = (x: number[]) => [...x].sort((a, b) => a - b)[2]!;
  console.log(
    JSON.stringify({ times, reductions, medianCost: median(times), medianSaving: median(reductions) }),
  );
  expect(median(reductions)).toBeGreaterThanOrEqual(30);
  expect(median(times)).toBeLessThanOrEqual(5);
});
