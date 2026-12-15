import { lstatSync, mkdirSync, readdirSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { defineConfig } from 'vitest/config';

// This Windows host can return from fs.rmSync({ recursive: true }) without deleting
// stale chunks under the non-ASCII checkout. Never recurse over this shared outDir.
// Only unlink obsolete regular files produced by this project's known name/hash schema.
const generated = new Set([
  'bootstrap1191',
  'contract',
  'copy',
  'createController',
  'index',
  'mount',
  'safeEntry',
  'shadowHost',
  'stHost',
  'viewport',
  'cardBridge',
  'effectsBridge',
  'effects',
  'historyBridge',
  'longChatEngine',
  'nextPreferences',
  'preflight',
  'results',
  'roots',
  'streamingBridge',
  'truncationBridge',
]);

function pruneChunks(out: string | undefined, current: ReadonlySet<string>) {
  if (!out || resolve(out) !== resolve('dist')) return;
  const root = realpathSync(process.cwd());
  const chunks = resolve(root, 'dist/chunks');
  if (realpathSync(chunks) !== chunks || lstatSync(chunks).isSymbolicLink()) throw Error('Unsafe chunk path');
  for (const entry of readdirSync(chunks, { withFileTypes: true })) {
    if (!entry.isFile() || current.has('chunks/' + entry.name)) continue;
    const name = /^([A-Za-z0-9_]+)-[\w-]{8}\.js$/.exec(entry.name)?.[1];
    if (name && generated.has(name)) unlinkSync(resolve(chunks, entry.name));
  }
}

export default defineConfig({
  // 只给本机/CI 的 10.3 门禁生成 Rollup 模块归因，不能污染安装包。
  plugins: [
    {
      name: 'lightboat:chunk-audit',
      apply: 'build',
      enforce: 'post',
      writeBundle(options, bundle) {
        const audit = Object.fromEntries(
          Object.entries(bundle).flatMap(([file, chunk]) => {
            if (chunk.type !== 'chunk') return [];
            return [
              [
                file,
                {
                  sha256: createHash('sha256').update(chunk.code).digest('hex'),
                  modules: Object.keys(chunk.modules).map((id) =>
                    id.startsWith('\0') ? id : relative(process.cwd(), id).replaceAll('\\', '/'),
                  ),
                  imports: chunk.imports,
                  dynamic: chunk.dynamicImports,
                },
              ],
            ];
          }),
        );
        pruneChunks(options.dir, new Set(Object.keys(bundle)));
        mkdirSync('node_modules/.cache', { recursive: true });
        writeFileSync('node_modules/.cache/lightboat-build.json', JSON.stringify(audit, null, 2));
      },
    },
  ],
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: false,
    cssCodeSplit: true,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      output: {
        // Keep dynamic chunks split so ?qz_safe=1 cold-start never loads business chunks.
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
});
