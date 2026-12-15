export type Attribution = {
  modules: string[];
  sha256: string;
  imports: string[];
  dynamic: string[];
};

/** 初次运行时只计算实际发起的静态路径。持久安全分支在 URL 分支之后另计。 */
export function assertBudget(
  entries: string[],
  audit: Record<string, Attribution>,
  bytes: (key: string) => number,
  path: 'url' | 'persisted' = 'url',
) {
  const closure = new Set(entries);
  if (path === 'url' && closure.size > 4) throw Error('BUDGET:count ' + closure.size);
  const allow = new Set([
    'src/index.ts',
    'src/kernel/safeMode.ts',
    'src/ui/safeEntry.ts',
    'src/adapters/st/roots.ts',
  ]);
  if (path === 'persisted') {
    allow.add('src/adapters/st/preflight.ts');
    allow.add('src/kernel/nextPreferences.ts');
  }
  let weight = 0;
  for (const file of closure) {
    const proof = audit[file];
    if (!proof) throw Error('BUDGET:missing ' + file);
    for (const module of proof.modules) {
      if (!allow.has(module)) throw Error('BUDGET:module ' + module + ' in ' + file);
    }
    for (const imported of proof.imports) {
      if (!closure.has(imported)) throw Error('BUDGET:edge ' + file + ' → ' + imported);
    }
    weight += bytes(file);
  }
  for (const required of allow) {
    if (![...closure].some((f) => audit[f]?.modules.includes(required)))
      throw Error('BUDGET:absent ' + required);
  }
  if (path === 'url' && weight >= 5120) throw Error('BUDGET:gzip ' + weight);
  return weight;
}
