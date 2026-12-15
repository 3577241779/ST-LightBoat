import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { test, expect } from './fixtures';
import { assertBudget, type Attribution } from '../../architecture/budget';

for (const mode of ['url', 'persisted', 'corrupt', 'normal'] as const) {
  test('冷路径 ' + mode, async ({ launch, page }, info) => {
    const network = await launch(mode);
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    const graph = JSON.parse(readFileSync('node_modules/.cache/lightboat-build.json', 'utf8')) as Record<
      string,
      Attribution
    >;
    const scripts = () =>
      network.requests.filter((x) => x.endsWith('.js')).map((x) => x.slice('dist/'.length));
    const modules = () => scripts().flatMap((file) => graph[file]!.modules);
    const panel = () => modules().some((m) => m.includes('preact/') || m.endsWith('/shadowHost.ts'));
    expect(panel()).toBe(false);
    expect(network.requests.filter((n) => n === 'manifest.json')).toHaveLength(1);
    expect(network.errors).toEqual([]);
    const initial = [...scripts()];
    const bytes = (file: string) => gzipSync(readFileSync('dist/' + file)).length;
    let size = 0;
    if (mode === 'normal') {
      expect(modules()).toContain('src/core/createController.ts');
      size = Array.from(new Set(initial)).reduce((sum, key) => sum + bytes(key), 0);
      await page.locator('#st-lightboat-wand-item').dispatchEvent('click');
      await expect(page.locator('#lb-tab-context')).toBeVisible();
      expect(panel()).toBe(true);
    } else {
      size = assertBudget(initial, graph, bytes, mode === 'url' ? 'url' : 'persisted');
      if (mode === 'url') expect(initial.length).toBeLessThanOrEqual(4);
      expect(modules()).not.toContain('src/core/createController.ts');
      await expect(page.locator('#st-lightboat-wand-item')).toHaveCount(0);
      await expect(page.getByText(/退出直通（需重载）/)).toHaveCount(mode === 'persisted' ? 1 : 0);
    }
    await info.attach('cold.json', {
      body: JSON.stringify({ mode, size, initial, ...network }),
      contentType: 'application/json',
    });
  });
}
